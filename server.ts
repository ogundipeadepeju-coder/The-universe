import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import express from 'express';
import dotenv from 'dotenv';
import { WebSocketServer, WebSocket } from 'ws';
import {
  DEFAULT_AVATAR_CONFIG,
  HOME_CATALOG,
  LAND_BUILD_OPTIONS,
  LAND_CATALOG,
  LUXURY_CATALOG,
  MISSION_CATALOG,
  OFFICE_DEFINITIONS,
  PET_CATALOG,
  STARTING_NAIRA,
  VEHICLE_CATALOG,
  type AvatarConfig,
  type ChatEntry,
  type DirectMessageEntry,
  type HomeId,
  type LandId,
  type LifeAnimation,
  type LuxuryItemId,
  type OfficeElectionState,
  type PetSpeciesId,
  type PlayerState,
  type PoliticalOfficeId,
  type RoomSummary,
  type VehicleModelId,
  type WorldInteractiveState,
  type WsClientMessage,
  type WsServerMessage,
} from './src/shared/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Basketball court coordinates (matched to src/three/WorldBuilder.ts)
const COURT_CENTER_X = 32;
const COURT_CENTER_Z = -34;
const HOOP_X = 32;
const HOOP_Y = 3.05;
const HOOP_Z = -40.6;
const BALL_RADIUS = 0.22;

const VALID_ANIMS = new Set<LifeAnimation>([
  'idle',
  'walk',
  'run',
  'jump',
  'sit',
  'lounge',
  'drive',
  'wave',
  'dance',
  'zanku',
  'cheer',
  'laugh',
  'clap',
  'think',
  'bow',
  'workout',
]);
const VALID_VEHICLES = new Set<VehicleModelId>(VEHICLE_CATALOG.map((v) => v.id));
const VALID_HOMES = new Set<HomeId>(HOME_CATALOG.map((h) => h.id));
const VALID_LANDS = new Set<LandId>(LAND_CATALOG.map((l) => l.id));
const VALID_PETS = new Set<PetSpeciesId>(PET_CATALOG.map((p) => p.id));
const VALID_LUXURIES = new Set<LuxuryItemId>(LUXURY_CATALOG.map((l) => l.id));
const VALID_OFFICES = new Set<PoliticalOfficeId>(OFFICE_DEFINITIONS.map((o) => o.id));

interface RoomData {
  players: Map<string, PlayerState>;
  sockets: Map<string, WebSocket>;
  worldState: WorldInteractiveState;
  chatHistory: ChatEntry[];
}

const rooms = new Map<string, RoomData>();

function sanitizeRoomName(raw: string): string {
  const cleaned = String(raw || 'naija-world')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '')
    .slice(0, 32);
  return cleaned || 'naija-world';
}

function clampCoord(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeAvatar(raw: Partial<AvatarConfig> | undefined): AvatarConfig {
  const hex = (val: unknown, fallback: string) =>
    typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val) ? val : fallback;

  const hairStyles = [
    'silk-waves',
    'box-braids',
    'afro-puffs',
    'high-ponytail',
    'chic-bob',
    'skin-fade',
    'waves-taper',
    'locs-fade',
    'curl-top',
    'buzz-cut',
  ] as const;
  const outfitStyles = [
    'ankara-blazer',
    'senator-kaftan',
    'street-hoodie',
    'athleisure',
    'silk-jacket',
    'racing-jacket',
    'royal-agbada',
  ] as const;
  const accessories = [
    'none',
    'glasses',
    'sunglasses',
    'headphones',
    'visor',
    'gold-hoops',
  ] as const;
  const bodyScales = ['petite', 'curvy', 'balanced', 'athletic', 'broad'] as const;

  const name =
    typeof raw?.name === 'string'
      ? raw.name.trim().replace(/\s+/g, ' ').slice(0, 24) || 'Citizen'
      : 'Citizen';

  return {
    presetId:
      typeof raw?.presetId === 'string' ? raw.presetId.slice(0, 32) : DEFAULT_AVATAR_CONFIG.presetId,
    gender: raw?.gender === 'male' ? 'male' : 'female',
    name,
    skinTone: hex(raw?.skinTone, DEFAULT_AVATAR_CONFIG.skinTone),
    hairStyle: hairStyles.includes(raw?.hairStyle as (typeof hairStyles)[number])
      ? (raw!.hairStyle as AvatarConfig['hairStyle'])
      : DEFAULT_AVATAR_CONFIG.hairStyle,
    hairColor: hex(raw?.hairColor, DEFAULT_AVATAR_CONFIG.hairColor),
    outfitStyle: outfitStyles.includes(raw?.outfitStyle as (typeof outfitStyles)[number])
      ? (raw!.outfitStyle as AvatarConfig['outfitStyle'])
      : DEFAULT_AVATAR_CONFIG.outfitStyle,
    topColor: hex(raw?.topColor, DEFAULT_AVATAR_CONFIG.topColor),
    bottomColor: hex(raw?.bottomColor, DEFAULT_AVATAR_CONFIG.bottomColor),
    shoeColor: hex(raw?.shoeColor, DEFAULT_AVATAR_CONFIG.shoeColor),
    accessory: accessories.includes(raw?.accessory as (typeof accessories)[number])
      ? (raw!.accessory as AvatarConfig['accessory'])
      : 'none',
    bodyScale: bodyScales.includes(raw?.bodyScale as (typeof bodyScales)[number])
      ? (raw!.bodyScale as AvatarConfig['bodyScale'])
      : 'balanced',
    accentColor: hex(raw?.accentColor, DEFAULT_AVATAR_CONFIG.accentColor),
  };
}

function createInitialElections(): Record<PoliticalOfficeId, OfficeElectionState> {
  const result = {} as Record<PoliticalOfficeId, OfficeElectionState>;
  for (const def of OFFICE_DEFINITIONS) {
    result[def.id] = {
      officeId: def.id,
      holderId: null,
      holderName: null,
      candidates: [],
      voters: {},
    };
  }
  return result;
}

function getOrCreateRoom(name: string): RoomData {
  let room = rooms.get(name);
  if (!room) {
    room = {
      players: new Map(),
      sockets: new Map(),
      worldState: {
        basketball: {
          x: COURT_CENTER_X + 1,
          y: BALL_RADIUS,
          z: COURT_CENTER_Z + 1,
          vx: 0,
          vy: 0,
          vz: 0,
          holderId: null,
          shotsMade: 0,
        },
        fountainCoins: 24,
        timeOfDay: 'morning',
        homeOwners: {},
        landOwners: {},
        landBuilds: {},
        homeInteriors: {},
        elections: createInitialElections(),
      },
      chatHistory: [],
    };
    rooms.set(name, room);
  }
  return room;
}

function sendJson(ws: WebSocket, msg: WsServerMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

function broadcast(room: RoomData, msg: WsServerMessage, excludeId?: string): void {
  const payload = JSON.stringify(msg);
  for (const [id, sock] of room.sockets.entries()) {
    if (excludeId && id === excludeId) continue;
    if (sock.readyState === WebSocket.OPEN) {
      sock.send(payload);
    }
  }
}

function broadcastEconomy(room: RoomData, player: PlayerState, toast?: string): void {
  broadcast(room, {
    type: 'player:economy_updated',
    playerId: player.id,
    nairaBalance: player.nairaBalance,
    ownedHomes: player.ownedHomes,
    ownedLands: player.ownedLands,
    ownedVehicles: player.ownedVehicles,
    ownedPets: player.ownedPets,
    ownedLuxuryIds: player.ownedLuxuryIds,
    activePetId: player.activePetId,
    completedMissions: player.completedMissions,
    officeTitle: player.officeTitle,
    toast,
  });
}

function syncPlayerOfficeTitle(room: RoomData, playerId: string): PoliticalOfficeId | null {
  const priority: PoliticalOfficeId[] = ['president', 'king', 'governor', 'senator', 'chief'];
  for (const oId of priority) {
    if (room.worldState.elections[oId].holderId === playerId) return oId;
  }
  return null;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size });
  });

  app.get('/api/rooms', (_req, res) => {
    const list: RoomSummary[] = [];
    for (const [name, room] of rooms.entries()) {
      list.push({ room: name, playerCount: room.players.size });
    }
    res.json({ rooms: list });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  // Server-authoritative basketball physics tick
  setInterval(() => {
    const dt = 0.05;
    for (const room of rooms.values()) {
      if (room.players.size === 0) continue;
      const b = room.worldState.basketball;
      if (b.holderId) {
        const holder = room.players.get(b.holderId);
        if (holder) {
          b.x = holder.x + Math.sin(holder.rotY) * 0.55;
          b.y = holder.y + 1.15;
          b.z = holder.z + Math.cos(holder.rotY) * 0.55;
        } else {
          b.holderId = null;
        }
        continue;
      }

      if (b.y > BALL_RADIUS + 0.01 || Math.abs(b.vx) > 0.05 || Math.abs(b.vy) > 0.05 || Math.abs(b.vz) > 0.05) {
        const prevY = b.y;
        b.vy -= 14.5 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;

        // Check hoop score
        if (
          prevY >= HOOP_Y &&
          b.y < HOOP_Y &&
          Math.hypot(b.x - HOOP_X, b.z - HOOP_Z) < 0.72
        ) {
          b.shotsMade += 1;
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'score',
          });
        }

        if (b.y <= BALL_RADIUS) {
          b.y = BALL_RADIUS;
          b.vy = Math.abs(b.vy) > 1.2 ? -b.vy * 0.62 : 0;
          b.vx *= 0.84;
          b.vz *= 0.84;
        }
        broadcast(room, { type: 'world:state_updated', worldState: room.worldState });
      }
    }
  }, 50);

  wss.on('connection', (ws) => {
    let playerId: string | null = null;
    let currentRoomName: string | null = null;

    ws.on('message', (raw) => {
      let msg: WsClientMessage;
      try {
        msg = JSON.parse(String(raw)) as WsClientMessage;
      } catch {
        return;
      }

      if (msg.type === 'player:join') {
        const nextRoomName = sanitizeRoomName(msg.room);
        if (playerId && currentRoomName) {
          const oldRoom = rooms.get(currentRoomName);
          if (oldRoom) {
            oldRoom.players.delete(playerId);
            oldRoom.sockets.delete(playerId);
            broadcast(oldRoom, { type: 'player:left', playerId });
          }
        }

        playerId = playerId || crypto.randomUUID().slice(0, 12);
        currentRoomName = nextRoomName;
        const room = getOrCreateRoom(nextRoomName);
        const avatar = sanitizeAvatar(msg.avatar);

        const w = msg.wallet;
        const nairaBalance = clampCoord(w?.nairaBalance, 0, 100_000_000_000, STARTING_NAIRA);
        const ownedHomes = Array.isArray(w?.ownedHomes)
          ? (w.ownedHomes.filter((id) => VALID_HOMES.has(id)) as HomeId[])
          : [];
        const ownedLands = Array.isArray(w?.ownedLands)
          ? (w.ownedLands.filter((id) => VALID_LANDS.has(id)) as LandId[])
          : [];
        const ownedVehicles = Array.isArray(w?.ownedVehicles)
          ? (w.ownedVehicles.filter((id) => VALID_VEHICLES.has(id)) as VehicleModelId[])
          : [];
        const ownedPets = Array.isArray(w?.ownedPets)
          ? (w.ownedPets.filter((id) => VALID_PETS.has(id)) as PetSpeciesId[])
          : [];
        const ownedLuxuryIds = Array.isArray(w?.ownedLuxuryIds)
          ? (w.ownedLuxuryIds.filter((id) => VALID_LUXURIES.has(id)) as LuxuryItemId[])
          : [];
        const activePetId =
          w?.activePetId && ownedPets.includes(w.activePetId) ? w.activePetId : null;
        const completedMissions = clampCoord(w?.completedMissions, 0, 100000, 0);

        for (const hId of ownedHomes) {
          if (!room.worldState.homeOwners[hId]) {
            room.worldState.homeOwners[hId] = { playerId, ownerName: avatar.name };
          }
        }
        for (const lId of ownedLands) {
          if (!room.worldState.landOwners[lId]) {
            room.worldState.landOwners[lId] = { playerId, ownerName: avatar.name };
          }
        }

        const player: PlayerState = {
          id: playerId,
          room: nextRoomName,
          avatar,
          x: (Math.random() - 0.5) * 6,
          y: 0,
          z: 12 + (Math.random() - 0.5) * 3,
          rotY: Math.PI,
          vx: 0,
          vz: 0,
          anim: 'idle',
          seatId: null,
          vehicleId: null,
          vehicleColor: '#0284c7',
          activePetId,
          insideHomeId: null,
          officeTitle: syncPlayerOfficeTitle(room, playerId),
          nairaBalance,
          ownedHomes,
          ownedLands,
          ownedVehicles,
          ownedPets,
          ownedLuxuryIds,
          completedMissions,
          speakingLevel: 0,
          micEnabled: false,
          chatMessage: null,
          chatExpiresAt: 0,
          joinedAt: Date.now(),
        };

        room.players.set(playerId, player);
        room.sockets.set(playerId, ws);

        sendJson(ws, {
          type: 'world:init',
          playerId,
          room: nextRoomName,
          players: Array.from(room.players.values()),
          worldState: room.worldState,
          chatHistory: room.chatHistory,
        });

        broadcast(room, { type: 'player:joined', player }, playerId);
        return;
      }

      if (!playerId || !currentRoomName) return;
      const room = rooms.get(currentRoomName);
      if (!room) return;
      const player = room.players.get(playerId);
      if (!player) return;

      switch (msg.type) {
        case 'player:move': {
          player.x = clampCoord(msg.x, -2550, 3400, player.x);
          player.y = clampCoord(msg.y, -2, 320, player.y);
          player.z = clampCoord(msg.z, -2550, 3400, player.z);
          player.rotY = clampCoord(msg.rotY, -Math.PI * 8, Math.PI * 8, player.rotY);
          player.vx = clampCoord(msg.vx, -450, 450, 0);
          player.vz = clampCoord(msg.vz, -450, 450, 0);
          player.anim = VALID_ANIMS.has(msg.anim) ? msg.anim : 'idle';
          player.seatId = typeof msg.seatId === 'string' ? msg.seatId.slice(0, 40) : null;
          player.vehicleId =
            msg.vehicleId && VALID_VEHICLES.has(msg.vehicleId) && player.ownedVehicles.includes(msg.vehicleId)
              ? msg.vehicleId
              : null;
          player.vehicleColor =
            typeof msg.vehicleColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(msg.vehicleColor)
              ? msg.vehicleColor
              : player.vehicleColor;
          player.activePetId =
            msg.activePetId && player.ownedPets.includes(msg.activePetId) ? msg.activePetId : null;
          player.insideHomeId =
            msg.insideHomeId && VALID_HOMES.has(msg.insideHomeId) ? msg.insideHomeId : null;

          broadcast(
            room,
            {
              type: 'player:moved',
              playerId,
              x: player.x,
              y: player.y,
              z: player.z,
              rotY: player.rotY,
              vx: player.vx,
              vz: player.vz,
              anim: player.anim,
              seatId: player.seatId,
              vehicleId: player.vehicleId,
              vehicleColor: player.vehicleColor,
              activePetId: player.activePetId,
              insideHomeId: player.insideHomeId,
            },
            playerId,
          );
          break;
        }

        case 'player:avatar': {
          player.avatar = sanitizeAvatar(msg.avatar);
          for (const hId of player.ownedHomes) {
            if (room.worldState.homeOwners[hId]?.playerId === playerId) {
              room.worldState.homeOwners[hId] = { playerId, ownerName: player.avatar.name };
            }
          }
          for (const lId of player.ownedLands) {
            if (room.worldState.landOwners[lId]?.playerId === playerId) {
              room.worldState.landOwners[lId] = { playerId, ownerName: player.avatar.name };
            }
          }
          for (const election of Object.values(room.worldState.elections)) {
            if (election.holderId === playerId) election.holderName = player.avatar.name;
            for (const c of election.candidates) {
              if (c.playerId === playerId) c.playerName = player.avatar.name;
            }
          }
          broadcast(room, { type: 'player:avatar_updated', playerId, avatar: player.avatar }, playerId);
          break;
        }

        case 'player:emote': {
          if (!VALID_ANIMS.has(msg.anim)) break;
          player.anim = msg.anim;
          broadcast(room, { type: 'player:emoted', playerId, anim: msg.anim }, playerId);
          break;
        }

        case 'player:chat': {
          const text = typeof msg.text === 'string' ? msg.text.trim().slice(0, 180) : '';
          if (!text) break;
          const now = Date.now();
          const expiresAt = now + 7000;
          player.chatMessage = text;
          player.chatExpiresAt = expiresAt;
          const officeDef = player.officeTitle
            ? OFFICE_DEFINITIONS.find((o) => o.id === player.officeTitle)
            : undefined;
          const entry: ChatEntry = {
            id: crypto.randomUUID().slice(0, 10),
            playerId,
            playerName: player.avatar.name,
            accentColor: player.avatar.accentColor,
            officeBadge: officeDef?.badgeLabel,
            text,
            timestamp: now,
          };
          room.chatHistory.push(entry);
          if (room.chatHistory.length > 60) room.chatHistory.shift();
          broadcast(room, { type: 'player:chatted', entry, expiresAt });
          break;
        }

        case 'player:dm': {
          const targetPlayer = room.players.get(msg.toId);
          const targetWs = room.sockets.get(msg.toId);
          const text = typeof msg.text === 'string' ? msg.text.trim().slice(0, 240) : '';
          if (!targetPlayer || !targetWs || !text || msg.toId === playerId) break;

          const dm: DirectMessageEntry = {
            id: crypto.randomUUID().slice(0, 10),
            fromId: playerId,
            fromName: player.avatar.name,
            toId: targetPlayer.id,
            toName: targetPlayer.avatar.name,
            text,
            timestamp: Date.now(),
          };
          sendJson(ws, { type: 'player:dm_received', message: dm });
          sendJson(targetWs, { type: 'player:dm_received', message: dm });
          break;
        }

        case 'player:send_money': {
          const targetPlayer = room.players.get(msg.toId);
          const targetWs = room.sockets.get(msg.toId);
          const amount = Math.floor(Number(msg.amount));
          if (
            !targetPlayer ||
            !targetWs ||
            msg.toId === playerId ||
            !Number.isFinite(amount) ||
            amount < 1000 ||
            player.nairaBalance < amount
          ) {
            break;
          }

          player.nairaBalance -= amount;
          targetPlayer.nairaBalance += amount;

          const note =
            typeof msg.note === 'string' && msg.note.trim()
              ? msg.note.trim().slice(0, 100)
              : `Sent ₦${amount.toLocaleString()}`;

          const dm: DirectMessageEntry = {
            id: crypto.randomUUID().slice(0, 10),
            fromId: playerId,
            fromName: player.avatar.name,
            toId: targetPlayer.id,
            toName: targetPlayer.avatar.name,
            text: note,
            amountNaira: amount,
            timestamp: Date.now(),
          };

          broadcastEconomy(
            room,
            player,
            `Sent ₦${amount.toLocaleString()} to ${targetPlayer.avatar.name}`,
          );
          broadcastEconomy(
            room,
            targetPlayer,
            `Received ₦${amount.toLocaleString()} from ${player.avatar.name}!`,
          );
          sendJson(ws, { type: 'player:dm_received', message: dm });
          sendJson(targetWs, { type: 'player:dm_received', message: dm });
          break;
        }

        case 'player:voice_level': {
          player.speakingLevel = clampCoord(msg.speakingLevel, 0, 1, 0);
          player.micEnabled = Boolean(msg.micEnabled);
          broadcast(
            room,
            {
              type: 'player:voice',
              playerId,
              speakingLevel: player.speakingLevel,
              micEnabled: player.micEnabled,
            },
            playerId,
          );
          break;
        }

        case 'rtc:offer':
        case 'rtc:answer':
        case 'rtc:ice': {
          const targetWs = room.sockets.get(msg.toId);
          if (!targetWs) break;
          if (msg.type === 'rtc:offer') {
            sendJson(targetWs, { type: 'rtc:offer', fromId: playerId, sdp: msg.sdp });
          } else if (msg.type === 'rtc:answer') {
            sendJson(targetWs, { type: 'rtc:answer', fromId: playerId, sdp: msg.sdp });
          } else {
            sendJson(targetWs, { type: 'rtc:ice', fromId: playerId, candidate: msg.candidate });
          }
          break;
        }

        case 'mission:complete': {
          const mission = MISSION_CATALOG.find((m) => m.id === msg.missionId);
          if (!mission) break;
          player.nairaBalance += mission.rewardNaira;
          player.completedMissions += 1;
          broadcastEconomy(
            room,
            player,
            `Mission Complete! +₦${mission.rewardNaira.toLocaleString()} (${mission.title})`,
          );
          break;
        }

        case 'action:gangster_bust': {
          const bounty = 750000;
          player.nairaBalance += bounty;
          broadcastEconomy(
            room,
            player,
            `Gangster Arrested! Police Bounty +₦${bounty.toLocaleString()}`,
          );
          break;
        }

        case 'action:pay_bail': {
          const fine = Math.floor(clampCoord(msg.amount, 50000, 5000000, 250000));
          const deducted = Math.min(player.nairaBalance, fine);
          player.nairaBalance -= deducted;
          broadcastEconomy(
            room,
            player,
            `Police fine paid (-₦${deducted.toLocaleString()}). Wanted status cleared!`,
          );
          break;
        }

        case 'economy:build_on_land': {
          const opt = LAND_BUILD_OPTIONS.find((o) => o.type === msg.buildType);
          const plotId = String(msg.plotId || '').slice(0, 48);
          if (!opt || !plotId || player.nairaBalance < opt.costNaira) break;
          const bx = clampCoord(msg.x, -1140, 1140, 0);
          const bz = clampCoord(msg.z, -1140, 1140, 0);
          const customName =
            String(msg.customName || opt.label)
              .trim()
              .slice(0, 32) || opt.label;
          player.nairaBalance -= opt.costNaira;
          room.worldState.landBuilds[plotId] = {
            type: opt.type,
            customName,
            ownerId: playerId,
            ownerName: player.avatar.name,
            x: bx,
            z: bz,
          };
          broadcastEconomy(
            room,
            player,
            `Built ${customName} (${opt.label}) on your land!`,
          );
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'land_bought',
            actorName: player.avatar.name,
            message: `${player.avatar.name} built ${customName} (${opt.label})!`,
          });
          break;
        }

        case 'economy:collect_revenue': {
          let total = 0;
          for (const rec of Object.values(room.worldState.landBuilds)) {
            if (rec.ownerId === playerId) {
              const opt = LAND_BUILD_OPTIONS.find((o) => o.type === rec.type);
              if (opt) total += opt.revenuePerCollect;
            }
          }
          for (const lId of player.ownedLuxuryIds) {
            const item = LUXURY_CATALOG.find((l) => l.id === lId);
            if (item) total += item.dividendPerCollect;
          }
          if (total <= 0) total = 450000;
          player.nairaBalance += total;
          broadcastEconomy(
            room,
            player,
            `Collected Company & Luxury Dividends: +₦${total.toLocaleString()}!`,
          );
          break;
        }

        case 'economy:buy_directory_asset': {
          const price = Math.floor(clampCoord(msg.priceNaira, 100000, 200_000_000, 0));
          if (price <= 0 || player.nairaBalance < price) break;
          player.nairaBalance -= price;
          const label = String(msg.label || 'Estate Asset').slice(0, 48);
          broadcastEconomy(room, player, `Acquired ${label}!`);
          break;
        }

        case 'economy:sell_directory_asset': {
          const payout = Math.floor(clampCoord(msg.sellPriceNaira, 50000, 180_000_000, 0));
          if (payout <= 0) break;
          player.nairaBalance += payout;
          const label = String(msg.label || 'Estate Asset').slice(0, 48);
          broadcastEconomy(room, player, `Sold ${label} for +₦${payout.toLocaleString()}`);
          break;
        }

        case 'economy:save_home_interior': {
          const homeId = String(msg.homeId || '').slice(0, 48);
          if (!homeId || !msg.design) break;
          const hex = (val: unknown, fallback: string) =>
            typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val) ? val : fallback;
          const items = Array.isArray(msg.design.items)
            ? msg.design.items.slice(0, 24).map((it, idx) => ({
                uid: String(it.uid || `item-${idx}`).slice(0, 32),
                kind: it.kind,
                x: clampCoord(it.x, -9.8, 9.8, 0),
                z: clampCoord(it.z, -7.8, 7.8, 0),
                rotY: clampCoord(it.rotY, -Math.PI * 2, Math.PI * 2, 0),
              }))
            : [];
          room.worldState.homeInteriors[homeId] = {
            wallColor: hex(msg.design.wallColor, '#f1f5f9'),
            floorStyle: msg.design.floorStyle || 'marble',
            accentColor: hex(msg.design.accentColor, '#10b981'),
            sofaColor: hex(msg.design.sofaColor, '#334155'),
            lightingMood: msg.design.lightingMood || 'warm-gold',
            items,
          };
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'home_bought',
            actorName: player.avatar.name,
            message: `${player.avatar.name} redesigned their home interior!`,
          });
          break;
        }

        case 'economy:buy_vehicle': {
          const car = VEHICLE_CATALOG.find((v) => v.id === msg.vehicleId);
          if (!car || player.ownedVehicles.includes(car.id) || player.nairaBalance < car.priceNaira) {
            break;
          }
          player.nairaBalance -= car.priceNaira;
          player.ownedVehicles = [...player.ownedVehicles, car.id];
          player.vehicleColor = car.defaultColor;
          const verb =
            car.craftType === 'yacht'
              ? 'Ready to set sail!'
              : car.craftType === 'jet' || car.craftType === 'plane' || car.craftType === 'helicopter'
                ? 'Ready for takeoff!'
                : 'Ready to drive.';
          broadcastEconomy(room, player, `Bought ${car.name}! ${verb}`);
          break;
        }

        case 'economy:sell_vehicle': {
          const car = VEHICLE_CATALOG.find((v) => v.id === msg.vehicleId);
          if (!car || !player.ownedVehicles.includes(car.id)) break;
          player.ownedVehicles = player.ownedVehicles.filter((id) => id !== car.id);
          if (player.vehicleId === car.id) player.vehicleId = null;
          player.nairaBalance += car.sellPriceNaira;
          broadcastEconomy(
            room,
            player,
            `Sold ${car.name} for ₦${car.sellPriceNaira.toLocaleString()}`,
          );
          break;
        }

        case 'economy:buy_luxury': {
          const item = LUXURY_CATALOG.find((l) => l.id === msg.luxuryId);
          if (!item || player.ownedLuxuryIds.includes(item.id) || player.nairaBalance < item.priceNaira) {
            break;
          }
          player.nairaBalance -= item.priceNaira;
          player.ownedLuxuryIds = [...player.ownedLuxuryIds, item.id];
          broadcastEconomy(
            room,
            player,
            `Acquired ${item.name}! (+₦${item.dividendPerCollect.toLocaleString()} per dividend collect)`,
          );
          break;
        }

        case 'economy:sell_luxury': {
          const item = LUXURY_CATALOG.find((l) => l.id === msg.luxuryId);
          if (!item || !player.ownedLuxuryIds.includes(item.id)) break;
          player.ownedLuxuryIds = player.ownedLuxuryIds.filter((id) => id !== item.id);
          player.nairaBalance += item.sellPriceNaira;
          broadcastEconomy(
            room,
            player,
            `Sold ${item.name} for ₦${item.sellPriceNaira.toLocaleString()}`,
          );
          break;
        }

        case 'economy:buy_home': {
          const home = HOME_CATALOG.find((h) => h.id === msg.homeId);
          if (!home || player.ownedHomes.includes(home.id) || player.nairaBalance < home.priceNaira) {
            break;
          }
          player.nairaBalance -= home.priceNaira;
          player.ownedHomes = [...player.ownedHomes, home.id];
          room.worldState.homeOwners[home.id] = { playerId, ownerName: player.avatar.name };
          broadcastEconomy(room, player, `Purchased ${home.name}! You can now enter inside.`);
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'home_bought',
            actorName: player.avatar.name,
            message: `${player.avatar.name} bought ${home.name} in ${home.district}`,
          });
          break;
        }

        case 'economy:sell_home': {
          const home = HOME_CATALOG.find((h) => h.id === msg.homeId);
          if (!home || !player.ownedHomes.includes(home.id)) break;
          player.ownedHomes = player.ownedHomes.filter((id) => id !== home.id);
          player.nairaBalance += home.sellPriceNaira;
          if (room.worldState.homeOwners[home.id]?.playerId === playerId) {
            delete room.worldState.homeOwners[home.id];
          }
          broadcastEconomy(
            room,
            player,
            `Sold ${home.name} for ₦${home.sellPriceNaira.toLocaleString()}`,
          );
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'home_sold',
          });
          break;
        }

        case 'economy:buy_land': {
          const land = LAND_CATALOG.find((l) => l.id === msg.landId);
          if (!land || player.ownedLands.includes(land.id) || player.nairaBalance < land.priceNaira) {
            break;
          }
          player.nairaBalance -= land.priceNaira;
          player.ownedLands = [...player.ownedLands, land.id];
          room.worldState.landOwners[land.id] = { playerId, ownerName: player.avatar.name };
          broadcastEconomy(room, player, `Acquired ${land.name} (${land.sizeLabel})!`);
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'land_bought',
            actorName: player.avatar.name,
            message: `${player.avatar.name} acquired ${land.name}`,
          });
          break;
        }

        case 'economy:sell_land': {
          const land = LAND_CATALOG.find((l) => l.id === msg.landId);
          if (!land || !player.ownedLands.includes(land.id)) break;
          player.ownedLands = player.ownedLands.filter((id) => id !== land.id);
          player.nairaBalance += land.sellPriceNaira;
          if (room.worldState.landOwners[land.id]?.playerId === playerId) {
            delete room.worldState.landOwners[land.id];
          }
          broadcastEconomy(
            room,
            player,
            `Sold ${land.name} for ₦${land.sellPriceNaira.toLocaleString()}`,
          );
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'land_sold',
          });
          break;
        }

        case 'economy:buy_pet': {
          const pet = PET_CATALOG.find((p) => p.id === msg.petId);
          if (!pet || player.ownedPets.includes(pet.id) || player.nairaBalance < pet.priceNaira) {
            break;
          }
          player.nairaBalance -= pet.priceNaira;
          player.ownedPets = [...player.ownedPets, pet.id];
          player.activePetId = pet.id;
          broadcastEconomy(room, player, `Adopted ${pet.name}! Now following you.`);
          break;
        }

        case 'economy:sell_pet': {
          const pet = PET_CATALOG.find((p) => p.id === msg.petId);
          if (!pet || !player.ownedPets.includes(pet.id)) break;
          player.ownedPets = player.ownedPets.filter((id) => id !== pet.id);
          if (player.activePetId === pet.id) player.activePetId = null;
          player.nairaBalance += pet.sellPriceNaira;
          broadcastEconomy(
            room,
            player,
            `Rehomed ${pet.name} for ₦${pet.sellPriceNaira.toLocaleString()}`,
          );
          break;
        }

        case 'economy:equip_pet': {
          if (msg.petId === null) {
            player.activePetId = null;
          } else if (player.ownedPets.includes(msg.petId)) {
            player.activePetId = msg.petId;
          }
          broadcastEconomy(room, player);
          break;
        }

        case 'election:run': {
          if (!VALID_OFFICES.has(msg.officeId)) break;
          const election = room.worldState.elections[msg.officeId];
          const slogan =
            typeof msg.slogan === 'string' && msg.slogan.trim()
              ? msg.slogan.trim().slice(0, 80)
              : 'Unity, Progress & Prosperity';
          const existing = election.candidates.find((c) => c.playerId === playerId);
          if (existing) {
            existing.slogan = slogan;
            existing.playerName = player.avatar.name;
          } else {
            election.candidates.push({
              playerId,
              playerName: player.avatar.name,
              slogan,
              votes: 0,
            });
          }
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'election_updated',
            actorName: player.avatar.name,
            message: `${player.avatar.name} declared candidacy for ${OFFICE_DEFINITIONS.find((o) => o.id === msg.officeId)?.title}`,
          });
          break;
        }

        case 'election:vote': {
          if (!VALID_OFFICES.has(msg.officeId)) break;
          const election = room.worldState.elections[msg.officeId];
          const cand = election.candidates.find((c) => c.playerId === msg.candidateId);
          if (!cand) break;
          const prev = election.voters[playerId];
          if (prev && prev !== msg.candidateId) {
            const old = election.candidates.find((c) => c.playerId === prev);
            if (old && old.votes > 0) old.votes -= 1;
          }
          if (prev !== msg.candidateId) {
            cand.votes += 1;
            election.voters[playerId] = msg.candidateId;
          }
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'election_updated',
          });
          break;
        }

        case 'election:conclude': {
          if (!VALID_OFFICES.has(msg.officeId)) break;
          const election = room.worldState.elections[msg.officeId];
          if (election.candidates.length === 0) break;
          const winner = [...election.candidates].sort((a, b) => b.votes - a.votes)[0];
          const prevHolderId = election.holderId;

          election.holderId = winner.playerId;
          election.holderName = winner.playerName;
          election.candidates = [];
          election.voters = {};

          if (prevHolderId && room.players.has(prevHolderId)) {
            const prevPlayer = room.players.get(prevHolderId)!;
            prevPlayer.officeTitle = syncPlayerOfficeTitle(room, prevHolderId);
            broadcastEconomy(room, prevPlayer);
          }
          const winPlayer = room.players.get(winner.playerId);
          if (winPlayer) {
            winPlayer.officeTitle = syncPlayerOfficeTitle(room, winner.playerId);
            broadcastEconomy(room, winPlayer);
          }
          const officeDef = OFFICE_DEFINITIONS.find((o) => o.id === msg.officeId);
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'leader_crowned',
            actorName: winner.playerName,
            message: `${winner.playerName} elected ${officeDef?.title ?? msg.officeId}!`,
          });
          break;
        }

        case 'election:proclaim': {
          if (!VALID_OFFICES.has(msg.officeId)) break;
          const election = room.worldState.elections[msg.officeId];
          if (election.holderId !== playerId) break;
          const text = typeof msg.text === 'string' ? msg.text.trim().slice(0, 140) : '';
          if (!text) break;
          const officeDef = OFFICE_DEFINITIONS.find((o) => o.id === msg.officeId);
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'proclamation',
            actorName: player.avatar.name,
            message: `${officeDef?.badgeLabel ?? ''} ${player.avatar.name}: "${text}"`,
          });
          break;
        }

        case 'world:basketball_grab': {
          const b = room.worldState.basketball;
          if (!b.holderId) {
            b.holderId = playerId;
            b.vx = b.vy = b.vz = 0;
            broadcast(room, {
              type: 'world:state_updated',
              worldState: room.worldState,
              event: 'basketball_grab',
              actorName: player.avatar.name,
            });
          }
          break;
        }

        case 'world:basketball_shoot': {
          const b = room.worldState.basketball;
          if (b.holderId === playerId || !b.holderId) {
            b.holderId = null;
            b.x = clampCoord(msg.startX, -180, 180, player.x);
            b.y = clampCoord(msg.startY, 0.5, 4, 1.5);
            b.z = clampCoord(msg.startZ, -180, 180, player.z);
            b.vx = clampCoord(msg.vx, -20, 20, 0);
            b.vy = clampCoord(msg.vy, 0, 20, 7);
            b.vz = clampCoord(msg.vz, -20, 20, 0);
            broadcast(room, {
              type: 'world:state_updated',
              worldState: room.worldState,
              event: 'basketball_shoot',
              actorName: player.avatar.name,
            });
          }
          break;
        }

        case 'world:fountain_wish': {
          room.worldState.fountainCoins += 1;
          broadcast(room, {
            type: 'world:state_updated',
            worldState: room.worldState,
            event: 'fountain_wish',
            actorName: player.avatar.name,
          });
          break;
        }

        case 'world:time_of_day': {
          if (msg.timeOfDay === 'morning' || msg.timeOfDay === 'golden' || msg.timeOfDay === 'twilight') {
            room.worldState.timeOfDay = msg.timeOfDay;
            broadcast(room, {
              type: 'world:state_updated',
              worldState: room.worldState,
              event: 'time_changed',
              actorName: player.avatar.name,
            });
          }
          break;
        }
      }
    });

    ws.on('close', () => {
      if (!playerId || !currentRoomName) return;
      const room = rooms.get(currentRoomName);
      if (!room) return;
      room.players.delete(playerId);
      room.sockets.delete(playerId);
      if (room.worldState.basketball.holderId === playerId) {
        room.worldState.basketball.holderId = null;
      }
      for (const election of Object.values(room.worldState.elections)) {
        election.candidates = election.candidates.filter((c) => c.playerId !== playerId);
        if (election.holderId === playerId) {
          election.holderId = null;
          election.holderName = null;
        }
      }
      broadcast(room, { type: 'player:left', playerId });
      if (room.players.size === 0 && currentRoomName !== 'naija-world') {
        rooms.delete(currentRoomName);
      }
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) res.sendFile(indexFile);
      else res.status(404).send('Build output not found');
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Naija Horizon Open World server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
