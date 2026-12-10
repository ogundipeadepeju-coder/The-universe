import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Car,
  Crown,
  Gem,
  Home,
  PawPrint,
  Plane,
  ShieldAlert,
  Target,
  Trees,
  UserRound,
  Users,
} from 'lucide-react';
import {
  DEFAULT_AVATAR_CONFIG,
  DEFAULT_HOME_INTERIOR,
  HOME_CATALOG,
  LIFE_ANIMATIONS,
  MISSION_CATALOG,
  OFFICE_DEFINITIONS,
  STARTING_NAIRA,
  VEHICLE_CATALOG,
  formatNaira,
  type AvatarConfig,
  type ChatEntry,
  type DirectMessageEntry,
  type DirectoryAsset,
  type HomeId,
  type HomeInteriorDesign,
  type LandBuildType,
  type LifeAnimation,
  type MissionId,
  type OfficeElectionState,
  type PlayerState,
  type PoliticalOfficeId,
  type TimeOfDay,
  type VehicleModelId,
  type WalletSyncPayload,
  type WorldInteractiveState,
  type WsServerMessage,
} from './shared/types.ts';
import { MultiplayerClient } from './network/MultiplayerClient.ts';
import { VoiceCommunicator, type VoiceMode } from './audio/VoiceCommunicator.ts';
import { soundEffects } from './audio/SoundEffects.ts';
import {
  PlazaViewport,
  type CameraMode,
  type PlazaViewportHandle,
} from './components/PlazaViewport.tsx';
import { AvatarStudioDrawer } from './components/AvatarStudioDrawer.tsx';
import { BottomControlDock } from './components/BottomControlDock.tsx';
import { VoiceRosterDrawer } from './components/VoiceRosterDrawer.tsx';
import { WorldHubDrawer, type WorldHubTab } from './components/WorldHubDrawer.tsx';
import { ElectionsDrawer } from './components/ElectionsDrawer.tsx';
import { MiniMap } from './components/MiniMap.tsx';
import { InteriorDesignerDrawer } from './components/InteriorDesignerDrawer.tsx';

const AVATAR_STORAGE_KEY = 'naija-horizon-avatar-v3';
const WALLET_STORAGE_KEY = 'naija-horizon-wallet-v3';
const PAINT_STORAGE_KEY = 'naija-horizon-paints-v3';
const DIR_STORAGE_KEY = 'naija-horizon-dir-assets-v1';
const INTERIORS_STORAGE_KEY = 'naija-horizon-interiors-v1';

function createInitialElections(): Record<PoliticalOfficeId, OfficeElectionState> {
  return {
    president: { officeId: 'president', holderId: null, holderName: null, candidates: [], voters: {} },
    governor: { officeId: 'governor', holderId: null, holderName: null, candidates: [], voters: {} },
    senator: { officeId: 'senator', holderId: null, holderName: null, candidates: [], voters: {} },
    chief: { officeId: 'chief', holderId: null, holderName: null, candidates: [], voters: {} },
    king: { officeId: 'king', holderId: null, holderName: null, candidates: [], voters: {} },
  };
}

const INITIAL_WORLD_STATE: WorldInteractiveState = {
  basketball: { x: 32, y: 0.24, z: -34, vx: 0, vy: 0, vz: 0, holderId: null, shotsMade: 0 },
  fountainCoins: 0,
  timeOfDay: 'morning',
  homeOwners: {},
  landOwners: {},
  landBuilds: {},
  homeInteriors: {},
  elections: createInitialElections(),
};

function loadSavedAvatar(): AvatarConfig {
  try {
    const raw = localStorage.getItem(AVATAR_STORAGE_KEY);
    if (!raw) return DEFAULT_AVATAR_CONFIG;
    return { ...DEFAULT_AVATAR_CONFIG, ...(JSON.parse(raw) as Partial<AvatarConfig>) };
  } catch {
    return DEFAULT_AVATAR_CONFIG;
  }
}

function loadSavedWallet(): WalletSyncPayload {
  try {
    const raw = localStorage.getItem(WALLET_STORAGE_KEY);
    if (!raw) {
      return {
        nairaBalance: STARTING_NAIRA,
        ownedHomes: [],
        ownedLands: [],
        ownedVehicles: [],
        ownedPets: [],
        ownedLuxuryIds: [],
        activePetId: null,
        completedMissions: 0,
      };
    }
    const parsed = JSON.parse(raw) as Partial<WalletSyncPayload>;
    return {
      nairaBalance: typeof parsed.nairaBalance === 'number' ? parsed.nairaBalance : STARTING_NAIRA,
      ownedHomes: Array.isArray(parsed.ownedHomes) ? parsed.ownedHomes : [],
      ownedLands: Array.isArray(parsed.ownedLands) ? parsed.ownedLands : [],
      ownedVehicles: Array.isArray(parsed.ownedVehicles) ? parsed.ownedVehicles : [],
      ownedPets: Array.isArray(parsed.ownedPets) ? parsed.ownedPets : [],
      ownedLuxuryIds: Array.isArray(parsed.ownedLuxuryIds) ? parsed.ownedLuxuryIds : [],
      activePetId: parsed.activePetId ?? null,
      completedMissions: typeof parsed.completedMissions === 'number' ? parsed.completedMissions : 0,
    };
  } catch {
    return {
      nairaBalance: STARTING_NAIRA,
      ownedHomes: [],
      ownedLands: [],
      ownedVehicles: [],
      ownedPets: [],
      ownedLuxuryIds: [],
      activePetId: null,
      completedMissions: 0,
    };
  }
}

function loadSavedPaints(): Partial<Record<VehicleModelId, string>> {
  try {
    const raw = localStorage.getItem(PAINT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<Record<VehicleModelId, string>>) : {};
  } catch {
    return {};
  }
}

function loadSavedDirectoryIds(): string[] {
  try {
    const raw = localStorage.getItem(DIR_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function loadSavedInteriors(): Record<string, HomeInteriorDesign> {
  try {
    const raw = localStorage.getItem(INTERIORS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, HomeInteriorDesign>) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const viewportRef = useRef<PlazaViewportHandle | null>(null);
  const clientRef = useRef<MultiplayerClient | null>(null);
  const voiceRef = useRef<VoiceCommunicator | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastSpeedTrapRef = useRef<number>(0);
  const lastArrestRef = useRef<number>(0);

  const [entered, setEntered] = useState(false);
  const [studioOpen, setStudioOpen] = useState(true);
  const [roomCode, setRoomCode] = useState('naija-world');
  const [avatar, setAvatar] = useState<AvatarConfig>(loadSavedAvatar);
  const [wallet, setWallet] = useState<WalletSyncPayload>(loadSavedWallet);
  const [ownedDirectoryIds, setOwnedDirectoryIds] = useState<string[]>(loadSavedDirectoryIds);
  const [vehiclePaints, setVehiclePaints] = useState<Partial<Record<VehicleModelId, string>>>(
    loadSavedPaints,
  );

  const [localPlayerId, setLocalPlayerId] = useState<string | null>(null);
  const [localOfficeTitle, setLocalOfficeTitle] = useState<PoliticalOfficeId | null>(null);
  const [players, setPlayers] = useState<PlayerState[]>([]);
  const [worldState, setWorldState] = useState<WorldInteractiveState>(INITIAL_WORLD_STATE);
  const [chatEntries, setChatEntries] = useState<ChatEntry[]>([]);
  const [directMessages, setDirectMessages] = useState<DirectMessageEntry[]>([]);
  const [unreadDmCount, setUnreadDmCount] = useState(0);

  const [activeVehicleId, setActiveVehicleId] = useState<VehicleModelId | null>(null);
  const [insideHomeId, setInsideHomeId] = useState<HomeId | null>(null);
  const [interiorDesignerOpen, setInteriorDesignerOpen] = useState(false);
  const [savedInteriors, setSavedInteriors] = useState<Record<string, HomeInteriorDesign>>(
    loadSavedInteriors,
  );

  // Escalating Timed Auto-Chaining Mission State
  const [autoChainMissions, setAutoChainMissions] = useState(true);
  const [activeMissionId, setActiveMissionId] = useState<MissionId | null>(null);
  const [activeMissionStep, setActiveMissionStep] = useState(0);
  const [missionTimeLeft, setMissionTimeLeft] = useState<number | null>(null);

  // Police Wanted Stars (0..5)
  const [wantedLevel, setWantedLevel] = useState(0);

  const [hubOpen, setHubOpen] = useState(false);
  const [hubTab, setHubTab] = useState<WorldHubTab>('missions');
  const [electionsOpen, setElectionsOpen] = useState(false);
  const [rosterOpen, setRosterOpen] = useState(false);
  const rosterOpenRef = useRef(false);
  rosterOpenRef.current = rosterOpen;

  const [cameraMode, setCameraMode] = useState<CameraMode>('follow');
  const [voiceMode, setVoiceMode] = useState<VoiceMode>('muted');
  const [localSpeakingLevel, setLocalSpeakingLevel] = useState(0);
  const [localMicEnabled, setLocalMicEnabled] = useState(false);
  const [spatialAudio, setSpatialAudio] = useState(true);
  const [deafened, setDeafened] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [, setPeerTick] = useState(0);

  const [localChatBubble, setLocalChatBubble] = useState<{ text: string; expiresAt: number } | null>(
    null,
  );
  const [nearbyPrompt, setNearbyPrompt] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [proclamationBanner, setProclamationBanner] = useState<string | null>(null);

  const [telemetry, setTelemetry] = useState<{
    x: number;
    z: number;
    rotY: number;
    speedKmh: number;
    altitudeM: number;
    checkpointDist: number | null;
    canBustGangster: boolean;
    npcDots: Array<{ x: number; z: number; kind: 'police' | 'gangster' }>;
  }>({
    x: 0,
    z: 12,
    rotY: Math.PI,
    speedKmh: 0,
    altitudeM: 0,
    checkpointDist: null,
    canBustGangster: false,
    npcDots: [],
  });

  const localPlayerIdRef = useRef<string | null>(null);
  localPlayerIdRef.current = localPlayerId;

  const missionTier = Math.floor(wallet.completedMissions / MISSION_CATALOG.length) + 1;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4000);
  }, []);

  const launchMission = useCallback(
    (missionId: MissionId, tierOverride?: number) => {
      const m = MISSION_CATALOG.find((item) => item.id === missionId);
      if (!m) return;
      const tier = tierOverride ?? missionTier;
      const limit = Math.max(45, m.timeLimitSec - (tier - 1) * 6);
      setActiveMissionId(missionId);
      setActiveMissionStep(0);
      setMissionTimeLeft(limit);
      showToast(
        `Tier ${tier} Mission: ${m.title} (${m.difficulty} · ${limit}s clock)`,
      );
    },
    [missionTier, showToast],
  );

  // Persist avatar, wallet, paints & owned 880+ directory IDs
  useEffect(() => {
    try {
      localStorage.setItem(AVATAR_STORAGE_KEY, JSON.stringify(avatar));
    } catch {
      // ignore
    }
  }, [avatar]);

  useEffect(() => {
    try {
      localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(wallet));
    } catch {
      // ignore
    }
    clientRef.current?.updateWalletCache(wallet);
  }, [wallet]);

  useEffect(() => {
    try {
      localStorage.setItem(PAINT_STORAGE_KEY, JSON.stringify(vehiclePaints));
    } catch {
      // ignore
    }
  }, [vehiclePaints]);

  useEffect(() => {
    try {
      localStorage.setItem(DIR_STORAGE_KEY, JSON.stringify(ownedDirectoryIds));
    } catch {
      // ignore
    }
  }, [ownedDirectoryIds]);

  useEffect(() => {
    try {
      localStorage.setItem(INTERIORS_STORAGE_KEY, JSON.stringify(savedInteriors));
    } catch {
      // ignore
    }
  }, [savedInteriors]);

  // Live 1-second strict mission countdown timer
  useEffect(() => {
    if (!entered || !activeMissionId || missionTimeLeft === null) return;
    if (missionTimeLeft <= 0) {
      setActiveMissionId(null);
      setActiveMissionStep(0);
      setMissionTimeLeft(null);
      showToast('Mission Failed — Time Expired! Use a faster supercar + Shift boost.');
      return;
    }
    const id = window.setTimeout(() => {
      setMissionTimeLeft((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [entered, activeMissionId, missionTimeLeft, showToast]);

  // Connect multiplayer WebSocket + WebRTC VoiceCommunicator
  useEffect(() => {
    const voice = new VoiceCommunicator({
      sendSignal: (msg) => {
        if (msg.type === 'rtc:offer') {
          clientRef.current?.send({ type: 'rtc:offer', toId: msg.toId, sdp: msg.sdp });
        } else if (msg.type === 'rtc:answer') {
          clientRef.current?.send({ type: 'rtc:answer', toId: msg.toId, sdp: msg.sdp });
        } else if (msg.type === 'rtc:ice') {
          clientRef.current?.send({ type: 'rtc:ice', toId: msg.toId, candidate: msg.candidate });
        }
      },
      onVoiceLevel: (level, micActive) => {
        setLocalSpeakingLevel(level);
        setLocalMicEnabled(micActive);
        clientRef.current?.sendVoiceLevel(level, micActive);
      },
      onError: (message) => setVoiceError(message),
      onPeerStatusChange: () => setPeerTick((t) => t + 1),
    });
    voiceRef.current = voice;

    const handleServerMessage = (msg: WsServerMessage) => {
      switch (msg.type) {
        case 'world:init': {
          setLocalPlayerId(msg.playerId);
          localPlayerIdRef.current = msg.playerId;
          voice.setLocalId(msg.playerId);
          setPlayers(msg.players);
          setWorldState({
            ...msg.worldState,
            landBuilds: msg.worldState.landBuilds || {},
            homeInteriors: msg.worldState.homeInteriors || {},
          });
          setChatEntries(msg.chatHistory);

          const me = msg.players.find((p) => p.id === msg.playerId);
          if (me) {
            setLocalOfficeTitle(me.officeTitle);
            setWallet({
              nairaBalance: me.nairaBalance,
              ownedHomes: me.ownedHomes,
              ownedLands: me.ownedLands,
              ownedVehicles: me.ownedVehicles,
              ownedPets: me.ownedPets,
              ownedLuxuryIds: me.ownedLuxuryIds || [],
              activePetId: me.activePetId,
              completedMissions: me.completedMissions,
            });
          }

          voice.syncPeers(msg.players.filter((p) => p.id !== msg.playerId).map((p) => p.id));
          break;
        }
        case 'player:joined': {
          setPlayers((prev) => {
            const exists = prev.some((p) => p.id === msg.player.id);
            const next = exists
              ? prev.map((p) => (p.id === msg.player.id ? msg.player : p))
              : [...prev, msg.player];
            voice.syncPeers(
              next.filter((p) => p.id !== localPlayerIdRef.current).map((p) => p.id),
            );
            return next;
          });
          if (msg.player.id !== localPlayerIdRef.current) {
            showToast(`${msg.player.avatar.name} entered the continent`);
          }
          break;
        }
        case 'player:left': {
          setPlayers((prev) => {
            const next = prev.filter((p) => p.id !== msg.playerId);
            voice.syncPeers(
              next.filter((p) => p.id !== localPlayerIdRef.current).map((p) => p.id),
            );
            return next;
          });
          break;
        }
        case 'player:moved': {
          setPlayers((prev) =>
            prev.map((p) =>
              p.id === msg.playerId
                ? {
                    ...p,
                    x: msg.x,
                    y: msg.y,
                    z: msg.z,
                    rotY: msg.rotY,
                    vx: msg.vx,
                    vz: msg.vz,
                    anim: msg.anim,
                    seatId: msg.seatId,
                    vehicleId: msg.vehicleId,
                    vehicleColor: msg.vehicleColor,
                    activePetId: msg.activePetId,
                    insideHomeId: msg.insideHomeId,
                  }
                : p,
            ),
          );
          break;
        }
        case 'player:avatar_updated': {
          setPlayers((prev) =>
            prev.map((p) => (p.id === msg.playerId ? { ...p, avatar: msg.avatar } : p)),
          );
          break;
        }
        case 'player:emoted': {
          setPlayers((prev) =>
            prev.map((p) => (p.id === msg.playerId ? { ...p, anim: msg.anim } : p)),
          );
          break;
        }
        case 'player:chatted': {
          setChatEntries((prev) => [...prev.slice(-49), msg.entry]);
          setPlayers((prev) =>
            prev.map((p) =>
              p.id === msg.entry.playerId
                ? { ...p, chatMessage: msg.entry.text, chatExpiresAt: msg.expiresAt }
                : p,
            ),
          );
          if (msg.entry.playerId === localPlayerIdRef.current) {
            setLocalChatBubble({ text: msg.entry.text, expiresAt: msg.expiresAt });
          } else {
            soundEffects.playMessagePing();
          }
          break;
        }
        case 'player:dm_received': {
          setDirectMessages((prev) => [...prev.slice(-99), msg.message]);
          const isIncoming = msg.message.fromId !== localPlayerIdRef.current;
          if (isIncoming) {
            if (msg.message.amountNaira) {
              soundEffects.playMoneyTransfer();
              showToast(
                `${msg.message.fromName} sent you ${formatNaira(msg.message.amountNaira)}!`,
              );
            } else {
              soundEffects.playMessagePing();
              showToast(`DM from ${msg.message.fromName}: ${msg.message.text}`);
            }
            if (!rosterOpenRef.current) {
              setUnreadDmCount((c) => c + 1);
            }
          } else if (msg.message.amountNaira) {
            soundEffects.playMoneyTransfer();
          }
          break;
        }
        case 'player:voice': {
          setPlayers((prev) =>
            prev.map((p) =>
              p.id === msg.playerId
                ? { ...p, speakingLevel: msg.speakingLevel, micEnabled: msg.micEnabled }
                : p,
            ),
          );
          break;
        }
        case 'player:economy_updated': {
          setPlayers((prev) =>
            prev.map((p) =>
              p.id === msg.playerId
                ? {
                    ...p,
                    nairaBalance: msg.nairaBalance,
                    ownedHomes: msg.ownedHomes,
                    ownedLands: msg.ownedLands,
                    ownedVehicles: msg.ownedVehicles,
                    ownedPets: msg.ownedPets,
                    ownedLuxuryIds: msg.ownedLuxuryIds || [],
                    activePetId: msg.activePetId,
                    completedMissions: msg.completedMissions,
                    officeTitle: msg.officeTitle,
                  }
                : p,
            ),
          );
          if (msg.playerId === localPlayerIdRef.current) {
            setLocalOfficeTitle(msg.officeTitle);
            setWallet({
              nairaBalance: msg.nairaBalance,
              ownedHomes: msg.ownedHomes,
              ownedLands: msg.ownedLands,
              ownedVehicles: msg.ownedVehicles,
              ownedPets: msg.ownedPets,
              ownedLuxuryIds: msg.ownedLuxuryIds || [],
              activePetId: msg.activePetId,
              completedMissions: msg.completedMissions,
            });
            setActiveVehicleId((curr) =>
              curr && !msg.ownedVehicles.includes(curr) ? null : curr,
            );
            setInsideHomeId((curr) => {
              if (curr && !msg.ownedHomes.includes(curr)) {
                viewportRef.current?.exitHome();
                return null;
              }
              return curr;
            });
            if (msg.toast) {
              showToast(msg.toast);
              soundEffects.playPayday();
            }
          }
          break;
        }
        case 'rtc:offer': {
          voice.handleOffer(msg.fromId, msg.sdp as RTCSessionDescriptionInit).catch(() => {});
          break;
        }
        case 'rtc:answer': {
          voice.handleAnswer(msg.fromId, msg.sdp as RTCSessionDescriptionInit).catch(() => {});
          break;
        }
        case 'rtc:ice': {
          voice.handleIce(msg.fromId, msg.candidate as RTCIceCandidateInit).catch(() => {});
          break;
        }
        case 'world:state_updated': {
          setWorldState({
            ...msg.worldState,
            landBuilds: msg.worldState.landBuilds || {},
            homeInteriors: msg.worldState.homeInteriors || {},
          });
          if (msg.event === 'score') {
            soundEffects.playScoreChime();
            if (msg.message) showToast(msg.message);
          } else if (msg.event === 'fountain_wish') {
            soundEffects.playFountainCoin();
          } else if (msg.event === 'leader_crowned' || msg.event === 'proclamation') {
            soundEffects.playElectionFanfare();
            if (msg.message) {
              setProclamationBanner(msg.message);
              window.setTimeout(() => setProclamationBanner(null), 6500);
            }
          } else if (msg.message) {
            showToast(msg.message);
          }
          break;
        }
      }
    };

    const client = new MultiplayerClient(
      roomCode,
      loadSavedAvatar(),
      loadSavedWallet(),
      handleServerMessage,
      () => {},
    );
    clientRef.current = client;
    client.connect();

    return () => {
      client.dispose();
      voice.dispose();
      clientRef.current = null;
      voiceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBustGangster = useCallback(() => {
    const ok = viewportRef.current?.bustGangster();
    if (ok) {
      clientRef.current?.send({ type: 'action:gangster_bust' });
      soundEffects.playScoreChime();
    }
  }, []);

  // Global keyboard shortcuts (E interact, F bust gangster, G horn, V push-to-talk, 1-9 emotes)
  useEffect(() => {
    const isTyping = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!entered || studioOpen || hubOpen || electionsOpen || isTyping(e.target)) return;
      const key = e.key.toLowerCase();
      if (key === 'e') {
        viewportRef.current?.interactNearby();
      } else if (key === 'f') {
        handleBustGangster();
      } else if (key === 'g' && activeVehicleId) {
        soundEffects.playHorn();
      } else if (key === 'v' && !e.repeat) {
        voiceRef.current?.setPttPressed(true).catch(() => {});
      } else if (key >= '1' && key <= '9') {
        const anim = LIFE_ANIMATIONS.find((a) => a.hotkey === key);
        if (anim) {
          viewportRef.current?.triggerEmote(anim.id);
          clientRef.current?.sendEmote(anim.id);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'v') {
        voiceRef.current?.setPttPressed(false).catch(() => {});
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [entered, studioOpen, hubOpen, electionsOpen, activeVehicleId, handleBustGangster]);

  const activeVehicle = useMemo(
    () => VEHICLE_CATALOG.find((v) => v.id === activeVehicleId) || null,
    [activeVehicleId],
  );

  const activeVehicleColor = useMemo(() => {
    if (!activeVehicle) return '#0284c7';
    return vehiclePaints[activeVehicle.id] || activeVehicle.defaultColor;
  }, [activeVehicle, vehiclePaints]);

  const activeMission = useMemo(
    () => MISSION_CATALOG.find((m) => m.id === activeMissionId) || null,
    [activeMissionId],
  );

  const activeCheckpoint = useMemo(() => {
    if (!activeMission) return null;
    return activeMission.checkpoints[activeMissionStep] || null;
  }, [activeMission, activeMissionStep]);

  const insideHomeName = useMemo(() => {
    if (!insideHomeId) return null;
    return HOME_CATALOG.find((h) => h.id === insideHomeId)?.name || null;
  }, [insideHomeId]);

  const activeInteriorDesign = useMemo<HomeInteriorDesign>(() => {
    if (!insideHomeId) return DEFAULT_HOME_INTERIOR;
    const fromLocal = savedInteriors[insideHomeId];
    const fromWorld = worldState.homeInteriors?.[insideHomeId];
    const homeMeta = HOME_CATALOG.find((h) => h.id === insideHomeId);
    return (
      fromLocal ||
      fromWorld || {
        ...DEFAULT_HOME_INTERIOR,
        accentColor: homeMeta?.interiorAccent || DEFAULT_HOME_INTERIOR.accentColor,
      }
    );
  }, [insideHomeId, savedInteriors, worldState.homeInteriors]);

  const localOfficeDef = useMemo(
    () => OFFICE_DEFINITIONS.find((o) => o.id === localOfficeTitle) || null,
    [localOfficeTitle],
  );

  const handleEnterOrSaveAvatar = () => {
    clientRef.current?.updateAvatar(avatar);
    if (!entered) {
      setEntered(true);
      clientRef.current?.switchRoom(roomCode, avatar, wallet);
      // Automatically queue first mission if auto-chain is enabled
      if (autoChainMissions && !activeMissionId) {
        const firstIdx = wallet.completedMissions % MISSION_CATALOG.length;
        window.setTimeout(() => launchMission(MISSION_CATALOG[firstIdx].id), 1200);
      }
    }
    setStudioOpen(false);
    soundEffects.playUiPop();
  };

  const handleEnterHome = useCallback(
    (homeId: HomeId) => {
      if (!wallet.ownedHomes.includes(homeId)) {
        showToast('Buy this residence first in Homes to walk inside.');
        return;
      }
      setActiveVehicleId(null);
      setInsideHomeId(homeId);
      viewportRef.current?.enterHome(homeId);
      soundEffects.playDoorChime();
    },
    [wallet.ownedHomes, showToast],
  );

  const handleExitHome = useCallback(() => {
    setInsideHomeId(null);
    setInteriorDesignerOpen(false);
    viewportRef.current?.exitHome();
    soundEffects.playDoorChime();
  }, []);

  const handleCheckpointReached = useCallback(() => {
    if (!activeMission) return;
    if (activeMissionStep + 1 < activeMission.checkpoints.length) {
      const nextStep = activeMissionStep + 1;
      setActiveMissionStep(nextStep);
      soundEffects.playScoreChime();
      showToast(
        `Checkpoint ${nextStep}/${activeMission.checkpoints.length} cleared! Next: ${activeMission.checkpoints[nextStep].label}`,
      );
    } else {
      const completedIdx = MISSION_CATALOG.findIndex((m) => m.id === activeMission.id);
      const completedId = activeMission.id;
      setActiveMissionId(null);
      setActiveMissionStep(0);
      setMissionTimeLeft(null);
      clientRef.current?.send({ type: 'mission:complete', missionId: completedId });

      // Immediately chain the next HARDER mission!
      if (autoChainMissions) {
        const nextIdx = (completedIdx + 1) % MISSION_CATALOG.length;
        const nextTier =
          nextIdx === 0 ? missionTier + 1 : missionTier;
        const nextMission = MISSION_CATALOG[nextIdx];
        window.setTimeout(() => {
          launchMission(nextMission.id, nextTier);
        }, 1600);
      }
    }
  }, [activeMission, activeMissionStep, autoChainMissions, missionTier, launchMission, showToast]);

  const handleSpeedingNearPolice = useCallback(() => {
    const now = Date.now();
    if (now - lastSpeedTrapRef.current < 9000) return;
    lastSpeedTrapRef.current = now;
    setWantedLevel((prev) => {
      const next = Math.min(5, prev + 1);
      showToast(`Speeding past Federal Police! Wanted Level: ${'★'.repeat(next)}`);
      return next;
    });
  }, [showToast]);

  const handlePayBail = useCallback(() => {
    if (wantedLevel <= 0) return;
    const fine = wantedLevel * 250000;
    clientRef.current?.send({ type: 'action:pay_bail', amount: fine });
    setWantedLevel(0);
  }, [wantedLevel]);

  const handlePoliceCaught = useCallback(() => {
    const now = Date.now();
    if (now - lastArrestRef.current < 8000 || wantedLevel <= 0) return;
    lastArrestRef.current = now;
    const fine = wantedLevel * 250000;
    clientRef.current?.send({ type: 'action:pay_bail', amount: fine });
    setWantedLevel(0);
    showToast(`Pulled over by Federal Police! Citation paid: ${formatNaira(fine)}`);
  }, [wantedLevel, showToast]);

  const openHub = (tab: WorldHubTab) => {
    setHubTab(tab);
    setHubOpen(true);
    setElectionsOpen(false);
  };

  const remotePlayers = useMemo(
    () => players.filter((p) => p.id !== localPlayerId),
    [players, localPlayerId],
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none font-sans">
      {/* Live 3D Continent Viewport */}
      <PlazaViewport
        ref={viewportRef}
        localPlayerId={localPlayerId}
        localAvatar={avatar}
        localOfficeTitle={localOfficeTitle}
        ownedHomes={wallet.ownedHomes}
        insideHomeId={insideHomeId}
        activeInteriorDesign={activeInteriorDesign}
        activeVehicleId={activeVehicleId}
        activeVehicleColor={activeVehicleColor}
        activePetId={wallet.activePetId}
        activeCheckpoint={activeCheckpoint}
        remotePlayers={remotePlayers}
        worldState={worldState}
        entered={entered}
        studioOpen={studioOpen}
        cameraMode={cameraMode}
        localSpeakingLevel={localSpeakingLevel}
        localMicEnabled={localMicEnabled}
        localChatBubble={localChatBubble}
        wantedLevel={wantedLevel}
        onLocalMove={(payload) => clientRef.current?.sendMove(payload)}
        onTelemetryUpdate={setTelemetry}
        onSpeedingNearPolice={handleSpeedingNearPolice}
        onPoliceCaught={handlePoliceCaught}
        onNearbyPromptChange={setNearbyPrompt}
        onEnterHomeRequest={handleEnterHome}
        onExitHomeRequest={handleExitHome}
        onCheckpointReached={handleCheckpointReached}
        onBasketballGrab={() => clientRef.current?.send({ type: 'world:basketball_grab' })}
        onBasketballShoot={(payload) =>
          clientRef.current?.send({ type: 'world:basketball_shoot', ...payload })
        }
        onFountainWish={() => clientRef.current?.send({ type: 'world:fountain_wish' })}
        onSpatialListenerUpdate={(listener, remotePositions) => {
          voiceRef.current?.updateSpatialAudio(listener, remotePositions);
        }}
      />

      {/* Top Executive Navigation Bar */}
      {entered && (
        <header className="fixed top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          {/* Left: Brand + Naira Balance + Wanted Stars */}
          <div className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/95 border border-white/15 shadow-lg">
            <div className="flex items-center gap-2 pr-2 border-r border-white/12">
              <div className="w-6 h-6 rounded-md bg-emerald-600 flex items-center justify-center text-[11px] font-black text-white">
                NH
              </div>
              <div className="leading-tight hidden md:block">
                <div className="text-xs font-bold text-white tracking-tight whitespace-nowrap">
                  Naija Horizon
                </div>
                {localOfficeDef ? (
                  <div
                    className="text-[10px] font-semibold whitespace-nowrap"
                    style={{ color: localOfficeDef.badgeColor }}
                  >
                    {localOfficeDef.badgeLabel}
                  </div>
                ) : null}
              </div>
            </div>
            <div className="text-xs font-bold text-emerald-300 tabular-nums whitespace-nowrap">
              {formatNaira(wallet.nairaBalance)}
            </div>
            {wantedLevel > 0 && (
              <button
                type="button"
                onClick={handlePayBail}
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-rose-700 hover:bg-rose-600 text-[11px] font-bold text-amber-200 cursor-pointer whitespace-nowrap"
                title="Click to pay police fine & clear Wanted Stars"
              >
                <ShieldAlert className="w-3 h-3" />
                <span>{'★'.repeat(wantedLevel)}</span>
                <span className="text-[10px] text-white/90 ml-0.5">Pay Bail</span>
              </button>
            )}
          </div>

          {/* Right: World Actions */}
          <nav className="pointer-events-auto flex items-center gap-1 overflow-x-auto max-w-full px-1.5 py-1 rounded-xl bg-slate-950/95 border border-white/15 shadow-lg">
            <button
              type="button"
              onClick={() => openHub('missions')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Target className="w-3.5 h-3.5" />
              <span>Missions</span>
            </button>
            <button
              type="button"
              onClick={() => openHub('vehicles')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Car className="w-3.5 h-3.5 text-amber-400" />
              <span>Cars</span>
            </button>
            <button
              type="button"
              onClick={() => openHub('aviation')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plane className="w-3.5 h-3.5 text-sky-400" />
              <span>Jets & Yachts</span>
            </button>
            <button
              type="button"
              onClick={() => openHub('luxury')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gem className="w-3.5 h-3.5 text-amber-300" />
              <span>Luxury Vault</span>
            </button>
            <button
              type="button"
              onClick={() => openHub('homes')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-sky-400" />
              <span>Homes</span>
            </button>
            <button
              type="button"
              onClick={() => openHub('lands')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trees className="w-3.5 h-3.5 text-emerald-400" />
              <span>Build</span>
            </button>
            <button
              type="button"
              onClick={() => openHub('directory')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 text-amber-300" />
              <span>1,500+ Sites</span>
            </button>
            <button
              type="button"
              onClick={() => openHub('pets')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PawPrint className="w-3.5 h-3.5 text-pink-400" />
              <span>Pets</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setElectionsOpen(true);
                setHubOpen(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              <span>Vote</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserRound className="w-3.5 h-3.5 text-slate-300" />
              <span>Avatar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRosterOpen((prev) => {
                  const next = !prev;
                  if (next) setUnreadDmCount(0);
                  return next;
                });
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                rosterOpen
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{players.length}</span>
              {unreadDmCount > 0 && (
                <span className="ml-0.5 px-1.5 rounded bg-rose-600 text-[10px] font-bold text-white">
                  {unreadDmCount}
                </span>
              )}
            </button>
          </nav>
        </header>
      )}

      {/* Proclamation Banner */}
      {entered && proclamationBanner && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 max-w-xl px-4 py-2.5 rounded-xl bg-amber-950/96 border border-amber-400/60 shadow-2xl text-center text-xs font-bold text-amber-200">
          {proclamationBanner}
        </div>
      )}

      {/* Toast Notification */}
      {entered && toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 max-w-md px-4 py-2 rounded-xl bg-slate-950/95 border border-emerald-500/45 shadow-xl text-xs font-semibold text-emerald-200 text-center pointer-events-none">
          {toast}
        </div>
      )}

      {/* Interactive Gangster Bust Prompt */}
      {entered && telemetry.canBustGangster && !studioOpen && !hubOpen && !electionsOpen && (
        <button
          type="button"
          onClick={handleBustGangster}
          className="fixed bottom-38 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 border border-rose-300/60 text-xs font-bold text-white shadow-xl cursor-pointer whitespace-nowrap"
        >
          Press F to Arrest Gangster (+₦750,000 Bounty)
        </button>
      )}

      {/* Interactive Nearby Prompt (Front Doors, Seats, Basketball, Fountain) */}
      {entered && nearbyPrompt && !studioOpen && !hubOpen && !electionsOpen && (
        <button
          type="button"
          onClick={() => viewportRef.current?.interactNearby()}
          className="fixed bottom-28 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl bg-slate-950/94 border border-emerald-400/60 text-xs font-semibold text-white shadow-xl hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          {nearbyPrompt}
        </button>
      )}

      {/* Continental Radar MiniMap */}
      {entered && !studioOpen && (
        <MiniMap
          playerX={telemetry.x}
          playerZ={telemetry.z}
          playerRotY={telemetry.rotY}
          localPlayerId={localPlayerId}
          players={players}
          npcDots={telemetry.npcDots}
          activeCheckpoint={activeCheckpoint}
          insideHomeName={insideHomeName}
        />
      )}

      {/* Bottom HUD Dock */}
      {entered && !studioOpen && (
        <BottomControlDock
          voiceMode={voiceMode}
          speakingLevel={localSpeakingLevel}
          spatialAudio={spatialAudio}
          deafened={deafened}
          voiceError={voiceError}
          cameraMode={cameraMode}
          timeOfDay={worldState.timeOfDay}
          activeVehicle={activeVehicle}
          speedKmh={telemetry.speedKmh}
          altitudeM={telemetry.altitudeM}
          activeMission={activeMission}
          activeMissionStep={activeMissionStep}
          missionTimeLeft={missionTimeLeft}
          missionTier={missionTier}
          checkpointDist={telemetry.checkpointDist}
          insideHomeName={insideHomeName}
          onVoiceModeChange={(mode) => {
            voiceRef.current?.setMode(mode).then((ok) => {
              if (ok) setVoiceMode(mode);
            });
          }}
          onPttChange={(pressed) => {
            voiceRef.current?.setPttPressed(pressed).catch(() => {});
          }}
          onToggleSpatial={() => {
            const next = !spatialAudio;
            setSpatialAudio(next);
            voiceRef.current?.setSpatialEnabled(next);
          }}
          onToggleDeafen={() => {
            const next = !deafened;
            setDeafened(next);
            voiceRef.current?.setDeafened(next);
          }}
          onTriggerEmote={(anim: LifeAnimation) => {
            viewportRef.current?.triggerEmote(anim);
            clientRef.current?.sendEmote(anim);
          }}
          onSendChat={(text) => clientRef.current?.sendChat(text)}
          onCameraModeChange={setCameraMode}
          onResetCamera={() => viewportRef.current?.resetCamera()}
          onTimeOfDayChange={(tod: TimeOfDay) => clientRef.current?.sendTimeOfDay(tod)}
          onTeleport={(x, z, rotY) => {
            if (insideHomeId) {
              setInsideHomeId(null);
              viewportRef.current?.exitHome();
            }
            viewportRef.current?.teleportTo(x, z, rotY);
          }}
          onHonkHorn={() => soundEffects.playHorn()}
          onExitVehicle={() => setActiveVehicleId(null)}
          onWarpToCheckpoint={() => {
            if (!activeCheckpoint) return;
            if (insideHomeId) {
              setInsideHomeId(null);
              viewportRef.current?.exitHome();
            }
            viewportRef.current?.teleportTo(activeCheckpoint.x - 10, activeCheckpoint.z - 10);
          }}
          onCancelMission={() => {
            setActiveMissionId(null);
            setActiveMissionStep(0);
            setMissionTimeLeft(null);
          }}
          onOpenInteriorDesigner={() => setInteriorDesignerOpen((v) => !v)}
          onExitHome={handleExitHome}
        />
      )}

      {/* Citizens, Private DMs & Send Money Drawer */}
      <VoiceRosterDrawer
        open={entered && rosterOpen}
        onClose={() => setRosterOpen(false)}
        roomCode={roomCode}
        localPlayerId={localPlayerId}
        nairaBalance={wallet.nairaBalance}
        players={players}
        chatEntries={chatEntries}
        directMessages={directMessages}
        isPeerMuted={(id) => voiceRef.current?.isPeerMuted(id) ?? false}
        onTogglePeerMute={(id) => {
          voiceRef.current?.togglePeerMute(id);
        }}
        onSendChat={(text) => clientRef.current?.sendChat(text)}
        onSendDirectMessage={(toId, text) => clientRef.current?.sendDirectMessage(toId, text)}
        onSendMoney={(toId, amount, note) => clientRef.current?.sendMoney(toId, amount, note)}
      />

      {/* Continental World Hub */}
      <WorldHubDrawer
        open={entered && hubOpen}
        activeTab={hubTab}
        onTabChange={setHubTab}
        onClose={() => setHubOpen(false)}
        localPlayerId={localPlayerId}
        nairaBalance={wallet.nairaBalance}
        completedMissions={wallet.completedMissions}
        autoChainMissions={autoChainMissions}
        onToggleAutoChain={() => setAutoChainMissions((v) => !v)}
        missionTier={missionTier}
        activeMissionId={activeMissionId}
        activeMissionStep={activeMissionStep}
        ownedVehicles={wallet.ownedVehicles}
        activeVehicleId={activeVehicleId}
        vehiclePaintMap={vehiclePaints}
        ownedHomes={wallet.ownedHomes}
        insideHomeId={insideHomeId}
        ownedLands={wallet.ownedLands}
        ownedDirectoryIds={ownedDirectoryIds}
        ownedPets={wallet.ownedPets}
        ownedLuxuryIds={wallet.ownedLuxuryIds || []}
        activePetId={wallet.activePetId}
        worldState={worldState}
        onStartMission={(missionId) => launchMission(missionId)}
        onCancelMission={() => {
          setActiveMissionId(null);
          setActiveMissionStep(0);
          setMissionTimeLeft(null);
        }}
        onBuyVehicle={(vehicleId) => clientRef.current?.send({ type: 'economy:buy_vehicle', vehicleId })}
        onSellVehicle={(vehicleId) => clientRef.current?.send({ type: 'economy:sell_vehicle', vehicleId })}
        onBuyLuxury={(luxuryId) => clientRef.current?.send({ type: 'economy:buy_luxury', luxuryId })}
        onSellLuxury={(luxuryId) => clientRef.current?.send({ type: 'economy:sell_luxury', luxuryId })}
        onDriveVehicle={(vehicleId, color) => {
          if (insideHomeId) {
            setInsideHomeId(null);
            viewportRef.current?.exitHome();
          }
          setVehiclePaints((prev) => ({ ...prev, [vehicleId]: color }));
          setActiveVehicleId(vehicleId);
          soundEffects.playEngineRev();
        }}
        onExitVehicle={() => setActiveVehicleId(null)}
        onChangeVehiclePaint={(vehicleId, color) => {
          setVehiclePaints((prev) => ({ ...prev, [vehicleId]: color }));
        }}
        onBuyHome={(homeId) => clientRef.current?.send({ type: 'economy:buy_home', homeId })}
        onSellHome={(homeId) => clientRef.current?.send({ type: 'economy:sell_home', homeId })}
        onEnterHome={handleEnterHome}
        onDesignHome={(homeId) => {
          handleEnterHome(homeId);
          setInteriorDesignerOpen(true);
        }}
        onExitHome={handleExitHome}
        onBuyLand={(landId) => clientRef.current?.send({ type: 'economy:buy_land', landId })}
        onSellLand={(landId) => clientRef.current?.send({ type: 'economy:sell_land', landId })}
        onBuildOnLand={(
          plotId: string,
          buildType: LandBuildType,
          customName: string,
          x: number,
          z: number,
        ) => {
          clientRef.current?.send({
            type: 'economy:build_on_land',
            plotId,
            buildType,
            customName,
            x,
            z,
          });
          soundEffects.playScoreChime();
        }}
        onCollectRevenue={() => clientRef.current?.send({ type: 'economy:collect_revenue' })}
        onBuyDirectoryAsset={(asset: DirectoryAsset) => {
          if (ownedDirectoryIds.includes(asset.id) || wallet.nairaBalance < asset.priceNaira) return;
          setOwnedDirectoryIds((prev) => [...prev, asset.id]);
          clientRef.current?.send({
            type: 'economy:buy_directory_asset',
            assetId: asset.id,
            priceNaira: asset.priceNaira,
            label: asset.name,
          });
        }}
        onSellDirectoryAsset={(asset: DirectoryAsset) => {
          if (!ownedDirectoryIds.includes(asset.id)) return;
          setOwnedDirectoryIds((prev) => prev.filter((id) => id !== asset.id));
          clientRef.current?.send({
            type: 'economy:sell_directory_asset',
            assetId: asset.id,
            sellPriceNaira: asset.sellPriceNaira,
            label: asset.name,
          });
        }}
        onBuyPet={(petId) => clientRef.current?.send({ type: 'economy:buy_pet', petId })}
        onSellPet={(petId) => clientRef.current?.send({ type: 'economy:sell_pet', petId })}
        onEquipPet={(petId) => clientRef.current?.send({ type: 'economy:equip_pet', petId })}
        onTeleport={(x, z, rotY) => {
          if (insideHomeId) {
            setInsideHomeId(null);
            viewportRef.current?.exitHome();
          }
          viewportRef.current?.teleportTo(x, z, rotY);
        }}
      />

      {/* Democratic & Traditional Nigerian Elections */}
      <ElectionsDrawer
        open={entered && electionsOpen}
        onClose={() => setElectionsOpen(false)}
        localPlayerId={localPlayerId}
        elections={worldState.elections}
        onRunForOffice={(officeId, slogan) =>
          clientRef.current?.send({ type: 'election:run', officeId, slogan })
        }
        onVote={(officeId, candidateId) =>
          clientRef.current?.send({ type: 'election:vote', officeId, candidateId })
        }
        onConclude={(officeId) =>
          clientRef.current?.send({ type: 'election:conclude', officeId })
        }
        onProclaim={(officeId, text) =>
          clientRef.current?.send({ type: 'election:proclaim', officeId, text })
        }
        onVisitCivicHall={() => {
          if (insideHomeId) {
            setInsideHomeId(null);
            viewportRef.current?.exitHome();
          }
          viewportRef.current?.teleportTo(0, 42, 0);
        }}
      />

      {/* Live 3D House Interior Designer */}
      <InteriorDesignerDrawer
        open={entered && Boolean(insideHomeId) && interiorDesignerOpen}
        homeName={insideHomeName || 'My Luxury Residence'}
        design={activeInteriorDesign}
        onChange={(next) => {
          if (!insideHomeId) return;
          setSavedInteriors((prev) => ({ ...prev, [insideHomeId]: next }));
        }}
        onSave={(design) => {
          if (!insideHomeId) return;
          setSavedInteriors((prev) => ({ ...prev, [insideHomeId]: design }));
          clientRef.current?.send({
            type: 'economy:save_home_interior',
            homeId: insideHomeId,
            design,
          });
          soundEffects.playScoreChime();
          showToast(`Saved custom interior design for ${insideHomeName}!`);
        }}
        onClose={() => setInteriorDesignerOpen(false)}
      />

      {/* Character Selection (5 Girls + 5 Boys) & Avatar Studio */}
      <AvatarStudioDrawer
        open={studioOpen}
        isInitialEntry={!entered}
        avatar={avatar}
        roomCode={roomCode}
        onAvatarChange={setAvatar}
        onRoomCodeChange={setRoomCode}
        onEnterOrSave={handleEnterOrSaveAvatar}
        onClose={() => {
          if (entered) setStudioOpen(false);
        }}
      />
    </div>
  );
}
