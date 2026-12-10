import * as THREE from 'three';
import { LAND_CATALOG, type LandBuildRecord, type WildAnimalSpecies } from '../shared/types.ts';
import {
  animateAnimalRig,
  createWildAnimalRig,
  type AnimalRig,
} from './AnimalBuilder.ts';
import {
  createPoliceCruiserMesh,
  createVehicleMesh,
  type VehicleRig,
} from './VehicleBuilder.ts';
import {
  createBrickWallTexture,
  createCompoundPaverTexture,
  createDealershipFacadeTexture,
  createLawnGrassTexture,
  createRoofShingleTexture,
  createSignboardTexture,
  createTravertineWallTexture,
  createWoodCladdingTexture,
} from './ProceduralTextures.ts';
import type { ObstacleBox } from './WorldBuilder.ts';

export interface NpcRadarDot {
  x: number;
  z: number;
  kind: 'police' | 'gangster';
}

export interface ContinentHandle {
  update: (
    dt: number,
    elapsed: number,
    playerX: number,
    playerZ: number,
    playerSpeedKmh: number,
    wantedLevel: number,
    insideHome: boolean,
  ) => {
    nearestGangsterDist: number;
    nearestPoliceDist: number;
    policeCaughtPlayer: boolean;
    speedingNearPolice: boolean;
  };
  bustNearestGangster: (playerX: number, playerZ: number) => boolean;
  syncLandBuilds: (builds: Record<string, LandBuildRecord>) => void;
  getRadarDots: () => NpcRadarDot[];
  dispose: () => void;
}

interface HumanoidNpc {
  id: number;
  kind: 'police' | 'gangster';
  root: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  homeX: number;
  homeZ: number;
  targetX: number;
  targetZ: number;
  speed: number;
  phase: number;
  bustedUntil: number;
}

interface PatrolCruiser {
  rig: VehicleRig;
  waypoints: Array<[number, number]>;
  wpIdx: number;
  speed: number;
}

interface ZooAnimal {
  rig: AnimalRig;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  targetX: number;
  targetZ: number;
  speed: number;
  waitTimer: number;
}

function buildHumanoidNpc(
  kind: 'police' | 'gangster',
  shadowTex: THREE.Texture,
  tg: <T extends THREE.BufferGeometry>(g: T) => T,
  tm: <T extends THREE.Material>(m: T) => T,
): Omit<HumanoidNpc, 'id' | 'homeX' | 'homeZ' | 'targetX' | 'targetZ' | 'speed' | 'phase' | 'bustedUntil'> {
  const root = new THREE.Group();
  const isPolice = kind === 'police';

  const skinMat = tm(
    new THREE.MeshStandardMaterial({
      color: isPolice ? '#8c5535' : '#6d3e26',
      roughness: 0.72,
    }),
  );
  const topMat = tm(
    new THREE.MeshStandardMaterial({
      color: isPolice ? '#1e3a8a' : '#111827',
      roughness: 0.65,
    }),
  );
  const pantsMat = tm(
    new THREE.MeshStandardMaterial({
      color: isPolice ? '#0f172a' : '#1f2937',
      roughness: 0.78,
    }),
  );
  const accentMat = tm(
    new THREE.MeshStandardMaterial({
      color: isPolice ? '#facc15' : '#dc2626',
      metalness: isPolice ? 0.8 : 0.15,
      roughness: 0.3,
    }),
  );
  const shoeMat = tm(new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.7 }));

  // Torso
  const torso = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.24, 0.36, 6, 12)), topMat);
  torso.scale.set(1.06, 1, 0.72);
  torso.position.y = 1.18;
  torso.castShadow = true;
  root.add(torso);

  // Badge (police) or gold chain + red bandana (gangster)
  if (isPolice) {
    const vest = new THREE.Mesh(tg(new THREE.BoxGeometry(0.42, 0.34, 0.3)), pantsMat);
    vest.position.set(0, 1.2, 0.02);
    root.add(vest);
    const badge = new THREE.Mesh(tg(new THREE.OctahedronGeometry(0.055, 0)), accentMat);
    badge.position.set(0.11, 1.28, 0.18);
    root.add(badge);
  } else {
    const bandana = new THREE.Mesh(tg(new THREE.TorusGeometry(0.16, 0.045, 6, 14)), accentMat);
    bandana.rotation.x = Math.PI / 2;
    bandana.position.set(0, 1.48, 0.02);
    root.add(bandana);
    const chain = new THREE.Mesh(
      tg(new THREE.TorusGeometry(0.14, 0.022, 6, 14)),
      tm(new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.92, roughness: 0.18 })),
    );
    chain.rotation.x = Math.PI * 0.35;
    chain.position.set(0, 1.32, 0.14);
    root.add(chain);
  }

  // Head
  const head = new THREE.Mesh(tg(new THREE.SphereGeometry(0.19, 14, 12)), skinMat);
  head.position.y = 1.66;
  head.castShadow = true;
  root.add(head);

  // Peaked police cap or gangster red cap + dark shades
  const cap = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(0.2, 0.19, 0.11, 14)),
    isPolice ? topMat : accentMat,
  );
  cap.position.set(0, 1.81, 0);
  root.add(cap);
  const brim = new THREE.Mesh(tg(new THREE.BoxGeometry(0.28, 0.028, 0.18)), shoeMat);
  brim.position.set(0, 1.76, 0.15);
  root.add(brim);

  if (isPolice) {
    const capEmblem = new THREE.Mesh(tg(new THREE.SphereGeometry(0.032, 8, 8)), accentMat);
    capEmblem.position.set(0, 1.82, 0.19);
    root.add(capEmblem);
  } else {
    const shades = new THREE.Mesh(tg(new THREE.BoxGeometry(0.28, 0.06, 0.06)), shoeMat);
    shades.position.set(0, 1.67, 0.17);
    root.add(shades);
  }

  // Overhead crisp role marker ring
  const roleOrb = new THREE.Mesh(
    tg(new THREE.OctahedronGeometry(0.11, 0)),
    tm(
      new THREE.MeshStandardMaterial({
        color: isPolice ? '#3b82f6' : '#ef4444',
        emissive: isPolice ? '#2563eb' : '#dc2626',
        emissiveIntensity: 1.5,
      }),
    ),
  );
  roleOrb.position.y = 2.25;
  root.add(roleOrb);

  // Arms
  const makeArm = (sx: number) => {
    const p = new THREE.Group();
    p.position.set(sx * 0.31, 1.38, 0);
    const arm = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.075, 0.44, 5, 8)), topMat);
    arm.position.y = -0.26;
    p.add(arm);
    const hand = new THREE.Mesh(tg(new THREE.SphereGeometry(0.065, 8, 8)), skinMat);
    hand.position.y = -0.52;
    p.add(hand);
    root.add(p);
    return p;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs
  const makeLeg = (sx: number) => {
    const p = new THREE.Group();
    p.position.set(sx * 0.13, 0.84, 0);
    const leg = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.095, 0.56, 5, 8)), pantsMat);
    leg.position.y = -0.36;
    leg.castShadow = true;
    p.add(leg);
    const shoe = new THREE.Mesh(tg(new THREE.BoxGeometry(0.16, 0.1, 0.28)), shoeMat);
    shoe.position.set(0, -0.76, 0.06);
    p.add(shoe);
    root.add(p);
    return p;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const shadow = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(0.95, 0.95)),
    tm(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      }),
    ),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  return { kind, root, leftLeg, rightLeg, leftArm, rightArm };
}

export function buildContinentExpansion(
  scene: THREE.Scene,
  shadowTex: THREE.Texture,
  roadMat: THREE.Material,
  roadCrossMat: THREE.Material,
  towerTexBlue: THREE.Texture,
  towerTexSlate: THREE.Texture,
  towerTexTeal: THREE.Texture,
  obstacles: ObstacleBox[],
): ContinentHandle {
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const disposers: Array<() => void> = [];

  const tg = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const tm = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };
  const tt = <T extends THREE.Texture>(t: T): T => {
    texs.push(t);
    return t;
  };
  const addObs = (cx: number, cz: number, w: number, d: number) => {
    obstacles.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
    });
  };

  // === 1. DISTANT COASTAL MOUNTAIN RANGES (framing the 2400x2400 continent) ===
  const mtnMat = tm(new THREE.MeshStandardMaterial({ color: '#3b6452', roughness: 0.95 }));
  const mtnDesertMat = tm(new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.94 }));
  const mtnSpots: Array<[number, number, number, number, boolean]> = [
    [-1460, -1380, 340, 185, false],
    [-460, -1520, 380, 210, true],
    [480, -1510, 380, 195, true],
    [1460, -1340, 340, 175, false],
    [1560, -240, 360, 165, false],
    [1510, 880, 340, 160, false],
    [480, 1560, 380, 180, false],
    [-580, 1540, 360, 185, false],
    [-1520, 780, 350, 175, false],
    [-1540, -340, 360, 190, false],
  ];
  for (const [mx, mz, mr, mh, isDesert] of mtnSpots) {
    const mtn = new THREE.Mesh(
      tg(new THREE.ConeGeometry(mr, mh, 12)),
      isDesert ? mtnDesertMat : mtnMat,
    );
    mtn.position.set(mx, mh * 0.36 - 2, mz);
    scene.add(mtn);
  }

  // Sandy coastal beaches around the 2400x2400 continent rim
  const sandMat = tm(new THREE.MeshStandardMaterial({ color: '#e5cf9c', roughness: 0.94 }));
  const beachConfigs: Array<[number, number, number, number]> = [
    [0, -1180, 2410, 44],
    [0, 1180, 2410, 44],
    [-1180, 0, 44, 2410],
    [1180, 0, 44, 2410],
  ];
  for (const [bx, bz, bw, bd] of beachConfigs) {
    const b = new THREE.Mesh(tg(new THREE.BoxGeometry(bw, 0.25, bd)), sandMat);
    b.position.set(bx, -0.08, bz);
    scene.add(b);
  }

  // === 2. CONTINENT BIOME GROUND ZONES (2400x2400 Scale) ===
  // Sahara North Highlands desert floor
  const desertFloor = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(1340, 740)),
    tm(new THREE.MeshStandardMaterial({ color: '#deb878', roughness: 0.95 })),
  );
  desertFloor.rotation.x = -Math.PI / 2;
  desertFloor.position.set(410, 0.025, -750);
  desertFloor.receiveShadow = true;
  scene.add(desertFloor);

  // National Wildlife Zoo & Deep Safari Reserve rich green biome
  const safariFloor = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(860, 1150)),
    tm(new THREE.MeshStandardMaterial({ color: '#2b5932', roughness: 0.95 })),
  );
  safariFloor.rotation.x = -Math.PI / 2;
  safariFloor.position.set(-690, 0.024, -545);
  safariFloor.receiveShadow = true;
  scene.add(safariFloor);

  // Aso Royal Kingdom red-earth heritage floor
  const asoFloor = new THREE.Mesh(
    tg(new THREE.CircleGeometry(305, 36)),
    tm(new THREE.MeshStandardMaterial({ color: '#9c623e', roughness: 0.95 })),
  );
  asoFloor.rotation.x = -Math.PI / 2;
  asoFloor.position.set(-310, 0.024, 305);
  asoFloor.receiveShadow = true;
  scene.add(asoFloor);

  // Mushin Shadow Quarter urban asphalt floor
  const mushinFloor = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(380, 460)),
    tm(new THREE.MeshStandardMaterial({ color: '#2b303a', roughness: 0.92 })),
  );
  mushinFloor.rotation.x = -Math.PI / 2;
  mushinFloor.position.set(0, 0.024, 515);
  mushinFloor.receiveShadow = true;
  scene.add(mushinFloor);

  // Port Harcourt Industrial Docks concrete apron
  const portFloor = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(680, 680)),
    tm(new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.9 })),
  );
  portFloor.rotation.x = -Math.PI / 2;
  portFloor.position.set(602, 0.024, 600);
  portFloor.receiveShadow = true;
  scene.add(portFloor);

  // === 3. INTERCONTINENTAL 4-LANE EXPRESSWAY NETWORK ===
  const addHighway = (cx: number, cz: number, w: number, l: number, rotate90 = false) => {
    const m = new THREE.Mesh(
      tg(new THREE.PlaneGeometry(rotate90 ? l : w, rotate90 ? w : l)),
      rotate90 ? roadCrossMat : roadMat,
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(cx, 0.055, cz);
    m.receiveShadow = true;
    scene.add(m);
  };

  // Cross-continental grand expressways spanning all ±1145m
  addHighway(0, -645, 16, 1000, false);
  addHighway(0, 645, 16, 1000, false);
  addHighway(-645, 0, 16, 1000, true);
  addHighway(645, 0, 16, 1000, true);

  // Inner Continental Ring Expressway at ±260m
  addHighway(0, -260, 16, 536, true);
  addHighway(0, 260, 16, 536, true);
  addHighway(-260, 0, 16, 536, false);
  addHighway(260, 0, 16, 536, false);

  // Mid Continental Ring Expressway at ±480m
  addHighway(0, -480, 14, 974, true);
  addHighway(0, 480, 14, 974, true);
  addHighway(-480, 0, 14, 974, false);
  addHighway(480, 0, 14, 974, false);

  // Outer Coastal Super-Highway Ring at ±880m (for 440 km/h hypercar sprints!)
  addHighway(0, -880, 16, 1776, true);
  addHighway(0, 880, 16, 1776, true);
  addHighway(-880, 0, 16, 1776, false);
  addHighway(880, 0, 16, 1776, false);

  // Highway overhead gantry toll arches
  const gantryMat = tm(new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.35 }));
  const addGantry = (x: number, z: number, rotY: number, title: string, sub: string) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    for (const sx of [-9.5, 9.5]) {
      const col = new THREE.Mesh(tg(new THREE.BoxGeometry(0.9, 8.2, 0.9)), gantryMat);
      col.position.set(sx, 4.1, 0);
      g.add(col);
    }
    const beam = new THREE.Mesh(tg(new THREE.BoxGeometry(20, 1.3, 1.0)), gantryMat);
    beam.position.set(0, 7.8, 0);
    g.add(beam);
    const sTex = tt(createSignboardTexture(title, sub, '#064e3b', '#34d399'));
    const sign = new THREE.Mesh(
      tg(new THREE.PlaneGeometry(13, 2.2)),
      tm(new THREE.MeshBasicMaterial({ map: sTex, side: THREE.DoubleSide })),
    );
    sign.position.set(0, 7.8, 0.56);
    g.add(sign);
    scene.add(g);
  };

  addGantry(0, -210, 0, 'SAHARA EXPRESSWAY', 'North Highlands · Oasis · Mesas');
  addGantry(0, 210, Math.PI, 'SOUTH FEDERAL ROUTE', 'Police HQ · Mushin · Port Docks');
  addGantry(-195, -42, Math.PI / 2, 'NATIONAL WILDLIFE ZOO', 'Safari Enclosures & Deep Forest');
  addGantry(215, 0, -Math.PI / 2, 'EAST ATLANTIC CORRIDOR', 'Ikoyi · Banana Island · Port');
  addGantry(0, -560, 0, 'OUTER SAHARA SUPER-RING', '880m Continental Expressway');
  addGantry(560, 0, -Math.PI / 2, 'EKO ATLANTIC PENINSULA', 'Mega Estates & Coastal Highway');

  // Shared architectural & compound textures for continent districts
  const travertineTex = tt(createTravertineWallTexture('#efe9de', '#c5bca9', 4));
  const stuccoTex = tt(createTravertineWallTexture('#f8fafc', '#cbd5e1', 4));
  const brickTex = tt(createBrickWallTexture('#7c3f2c', '#cbd5e1', 4));
  const roofSlateTex = tt(createRoofShingleTexture('#1e293b', 4));
  const roofClayTex = tt(createRoofShingleTexture('#7c2d12', 4));
  const woodCladTex = tt(createWoodCladdingTexture(4));
  const dealershipTex = tt(createDealershipFacadeTexture('#f59e0b', 4));
  const compoundPaverTex = tt(createCompoundPaverTexture(4));
  const lawnGrassTex = tt(createLawnGrassTexture(4));

  // === 4. FEDERAL POLICE HEADQUARTERS (x: 0, z: 165) ===
  const hqGroup = new THREE.Group();
  hqGroup.position.set(0, 0, 165);
  const hqWhite = tm(new THREE.MeshStandardMaterial({ map: travertineTex, color: '#e2e8f0', roughness: 0.48 }));
  const hqBlue = tm(new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.35, metalness: 0.45 }));
  const hqSteel = tm(new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.8, roughness: 0.25 }));
  const hqGlass = tm(
    new THREE.MeshPhysicalMaterial({ map: towerTexBlue, color: '#bfdbfe', roughness: 0.1, metalness: 0.45, clearcoat: 1.0 }),
  );

  const hqPlinth = new THREE.Mesh(tg(new THREE.BoxGeometry(38, 0.7, 22)), hqBlue);
  hqPlinth.position.set(0, 0.35, -14);
  const hqBase = new THREE.Mesh(tg(new THREE.BoxGeometry(34, 14, 18)), hqWhite);
  hqBase.position.set(0, 7.5, -14);
  hqBase.castShadow = true;
  hqBase.receiveShadow = true;
  hqGroup.add(hqPlinth, hqBase);
  addObs(0, 151, 35, 19);

  // Exterior Architectural Concrete Pilaster Fins
  for (let fx = -15; fx <= 15; fx += 6) {
    const fin = new THREE.Mesh(tg(new THREE.BoxGeometry(0.85, 14.4, 18.8)), hqWhite);
    fin.position.set(fx, 7.5, -14);
    hqGroup.add(fin);
  }

  const hqCrown = new THREE.Mesh(tg(new THREE.BoxGeometry(36, 2.4, 19.6)), hqBlue);
  hqCrown.position.set(0, 15.3, -14);
  const hqCanopy = new THREE.Mesh(tg(new THREE.BoxGeometry(16, 0.55, 4.2)), hqSteel);
  hqCanopy.position.set(0, 4.4, -3.4);
  hqGroup.add(hqCrown, hqCanopy);

  const hqGlassFront = new THREE.Mesh(tg(new THREE.BoxGeometry(27, 9.6, 0.45)), hqGlass);
  hqGlassFront.position.set(0, 7.8, -4.85);
  hqGroup.add(hqGlassFront);

  // Roof Helipad + H Marking + Radar Comms Mast
  const heliPad = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(6.5, 6.5, 0.3, 28)),
    tm(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 })),
  );
  heliPad.position.set(0, 16.65, -14);
  const heliRing = new THREE.Mesh(
    tg(new THREE.RingGeometry(4.6, 5.1, 28)),
    tm(new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })),
  );
  heliRing.rotation.x = -Math.PI / 2;
  heliRing.position.set(0, 16.82, -14);
  const hqMast = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.12, 0.32, 7.5, 10)), hqSteel);
  hqMast.position.set(-13, 20.2, -18);
  hqGroup.add(heliPad, heliRing, hqMast);

  const hqSignTex = tt(createSignboardTexture('FEDERAL POLICE HQ', 'Emergency Response · Rapid Intercept', '#0f172a', '#60a5fa'));
  const hqSign = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(18, 3.2)),
    tm(new THREE.MeshBasicMaterial({ map: hqSignTex, side: THREE.DoubleSide })),
  );
  hqSign.position.set(0, 15.3, -4.05);
  hqGroup.add(hqSign);

  // Two parked interceptors outside Police HQ
  for (const px of [-11, 11]) {
    const parked = createPoliceCruiserMesh();
    parked.root.position.set(px, 0, 164);
    parked.root.rotation.y = Math.PI * 0.15 * (px < 0 ? 1 : -1);
    scene.add(parked.root);
    disposers.push(parked.dispose);
  }
  scene.add(hqGroup);

  // === 5. MUSHIN SHADOW QUARTER — GANGSTER TURF (Brick Warehouses & Industrial Yards) ===
  const brickMat = tm(new THREE.MeshStandardMaterial({ map: brickTex, color: '#94a3b8', roughness: 0.88 }));
  const rustMat = tm(new THREE.MeshStandardMaterial({ map: brickTex, color: '#d97706', roughness: 0.85 }));
  const warehouseTrimMat = tm(new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.65, metalness: 0.4 }));
  const shutterMat = tm(new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.55, roughness: 0.45 }));
  const gangBlocks: Array<[number, number, number, number, number, boolean]> = [
    [-82, 342, 26, 11, 18, false],
    [76, 352, 28, 13, 20, true],
    [-92, 428, 32, 12, 22, true],
    [82, 434, 24, 15, 18, false],
    [-18, 456, 36, 10, 16, false],
  ];
  for (const [gx, gz, gw, gh, gd, isRust] of gangBlocks) {
    const b = new THREE.Mesh(
      tg(new THREE.BoxGeometry(gw, gh, gd)),
      isRust ? rustMat : brickMat,
    );
    b.position.set(gx, gh / 2, gz);
    b.castShadow = true;
    b.receiveShadow = true;
    // Industrial Roof Parapet, Loading Shutter Bay, & Rooftop HVAC Ducts
    const parapet = new THREE.Mesh(tg(new THREE.BoxGeometry(gw + 0.6, 0.75, gd + 0.6)), warehouseTrimMat);
    parapet.position.set(gx, gh + 0.35, gz);
    const shutter = new THREE.Mesh(tg(new THREE.BoxGeometry(gw * 0.38, 4.2, 0.35)), shutterMat);
    shutter.position.set(gx, 2.1, gz - gd / 2 - 0.05);
    const hvac = new THREE.Mesh(tg(new THREE.BoxGeometry(4.2, 1.8, 3.6)), shutterMat);
    hvac.position.set(gx - gw * 0.22, gh + 1.5, gz);
    scene.add(b, parapet, shutter, hvac);
    addObs(gx, gz, gw, gd);
  }
  const gangSignTex = tt(createSignboardTexture('SHADOW QUARTER', 'High Risk · Gangster Territory', '#450a0a', '#f87171'));
  const gangSign = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(16, 3.2)),
    tm(new THREE.MeshBasicMaterial({ map: gangSignTex, side: THREE.DoubleSide })),
  );
  gangSign.position.set(-82, 12.6, 332);
  scene.add(gangSign);

  // Parked matte-black syndicate muscle cars
  for (const [cx, cz, ry] of [
    [-46, 356, 0.8],
    [44, 388, -1.1],
    [-40, 430, 0.4],
  ] as Array<[number, number, number]>) {
    const gCar = createVehicleMesh('mercedes-gt', '#111116');
    gCar.root.position.set(cx, 0, cz);
    gCar.root.rotation.y = ry;
    scene.add(gCar.root);
    disposers.push(gCar.dispose);
  }

  // === 6. NATIONAL WILDLIFE ZOO ENCLOSURES & PROFESSIONAL SCULPTED ANIMALS ===
  const fencePostMat = tm(new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.88 }));
  const fenceRailMat = tm(new THREE.MeshStandardMaterial({ color: '#855834', roughness: 0.85 }));
  const pondMat = tm(
    new THREE.MeshPhysicalMaterial({
      color: '#0e7490',
      roughness: 0.12,
      clearcoat: 0.9,
    }),
  );
  const zooAnimals: ZooAnimal[] = [];

  const buildZooEnclosure = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    title: string,
    sub: string,
    speciesList: WildAnimalSpecies[],
  ) => {
    const hw = w / 2;
    const hd = d / 2;

    // Ground pad inside enclosure
    const pad = new THREE.Mesh(
      tg(new THREE.PlaneGeometry(w - 1, d - 1)),
      tm(new THREE.MeshStandardMaterial({ color: '#4d7c3f', roughness: 0.95 })),
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(cx, 0.04, cz);
    pad.receiveShadow = true;
    scene.add(pad);

    // Timber viewing perimeter rails (leaves clear sightlines to animals!)
    const railLong = tg(new THREE.BoxGeometry(w, 0.14, 0.14));
    const railSide = tg(new THREE.BoxGeometry(0.14, 0.14, d));
    for (const ry of [0.75, 1.35]) {
      const rN = new THREE.Mesh(railLong, fenceRailMat);
      rN.position.set(cx, ry, cz - hd);
      scene.add(rN);
      const rS = new THREE.Mesh(railLong, fenceRailMat);
      rS.position.set(cx, ry, cz + hd);
      scene.add(rS);
      const rW = new THREE.Mesh(railSide, fenceRailMat);
      rW.position.set(cx - hw, ry, cz);
      scene.add(rW);
      const rE = new THREE.Mesh(railSide, fenceRailMat);
      rE.position.set(cx + hw, ry, cz);
      scene.add(rE);
    }

    // Corner & mid fence posts
    const postGeo = tg(new THREE.CylinderGeometry(0.16, 0.18, 1.75, 8));
    for (const px of [cx - hw, cx, cx + hw]) {
      for (const pz of [cz - hd, cz + hd]) {
        const post = new THREE.Mesh(postGeo, fencePostMat);
        post.position.set(px, 0.87, pz);
        scene.add(post);
      }
    }

    // Drinking pond inside enclosure
    const pond = new THREE.Mesh(tg(new THREE.CircleGeometry(Math.min(w, d) * 0.16, 20)), pondMat);
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(cx - hw * 0.32, 0.06, cz - hd * 0.25);
    scene.add(pond);

    // Shade shelter pavilion
    const roof = new THREE.Mesh(tg(new THREE.ConeGeometry(4.2, 1.8, 6)), fencePostMat);
    roof.position.set(cx + hw * 0.34, 4.4, cz - hd * 0.26);
    scene.add(roof);
    const col = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.28, 0.34, 3.8, 8)), fenceRailMat);
    col.position.set(cx + hw * 0.34, 1.9, cz - hd * 0.26);
    scene.add(col);

    // Informative Zoo Signboard facing the avenue
    const sTex = tt(createSignboardTexture(title, sub, '#14532d', '#fde68a'));
    const board = new THREE.Mesh(
      tg(new THREE.PlaneGeometry(6.8, 1.8)),
      tm(new THREE.MeshBasicMaterial({ map: sTex, side: THREE.DoubleSide })),
    );
    board.position.set(cx, 2.35, cz + hd + 0.25);
    scene.add(board);

    // Spawn upgraded organic animals inside enclosure
    speciesList.forEach((sp, i) => {
      const rig = createWildAnimalRig(sp, shadowTex);
      const ax = cx + (i - (speciesList.length - 1) * 0.5) * 7.5;
      const az = cz + (i % 2 === 0 ? 4 : -4);
      rig.root.position.set(ax, 0, az);
      rig.root.rotation.y = Math.random() * Math.PI * 2;
      scene.add(rig.root);
      disposers.push(rig.dispose);
      zooAnimals.push({
        rig,
        minX: cx - hw + 4,
        maxX: cx + hw - 4,
        minZ: cz - hd + 4,
        maxZ: cz + hd - 4,
        targetX: ax,
        targetZ: az,
        speed: sp === 'elephant' ? 1.5 : sp === 'giraffe' ? 1.8 : 2.4,
        waitTimer: Math.random() * 2,
      });
    });
  };

  buildZooEnclosure(
    -285,
    -115,
    56,
    44,
    'LION PRIDE PADDOCK',
    'Panthera leo · African Apex Predator',
    ['lion', 'lion', 'leopard'],
  );
  buildZooEnclosure(
    -355,
    -185,
    58,
    46,
    'GIRAFFE & ZEBRA SAVANNAH',
    'Giraffa camelopardalis · Equus quagga',
    ['giraffe', 'giraffe', 'zebra', 'zebra'],
  );
  buildZooEnclosure(
    -375,
    -275,
    64,
    50,
    'AFRICAN ELEPHANT BASIN',
    'Loxodonta africana · Sanctuary Herd',
    ['elephant', 'elephant', 'antelope'],
  );
  buildZooEnclosure(
    -445,
    -355,
    58,
    46,
    'GORILLA & LEOPARD SANCTUARY',
    'Cross River Silverback Reserve',
    ['gorilla', 'gorilla', 'leopard'],
  );

  // Additional free-roaming deep safari animals
  const freeSpecies: Array<[WildAnimalSpecies, number, number]> = [
    ['zebra', -315, -395],
    ['zebra', -340, -415],
    ['antelope', -485, -165],
    ['antelope', -465, -135],
    ['elephant', -465, -235],
    ['giraffe', -290, -295],
    ['lion', -495, -420],
    ['gorilla', -505, -295],
  ];
  for (const [sp, fx, fz] of freeSpecies) {
    const rig = createWildAnimalRig(sp, shadowTex);
    rig.root.position.set(fx, 0, fz);
    scene.add(rig.root);
    disposers.push(rig.dispose);
    zooAnimals.push({
      rig,
      minX: fx - 28,
      maxX: fx + 28,
      minZ: fz - 28,
      maxZ: fz + 28,
      targetX: fx,
      targetZ: fz,
      speed: sp === 'elephant' ? 1.6 : 2.8,
      waitTimer: Math.random() * 2.5,
    });
  }

  // Large watering hole in deep safari
  const bigHole = new THREE.Mesh(tg(new THREE.CircleGeometry(24, 28)), pondMat);
  bigHole.rotation.x = -Math.PI / 2;
  bigHole.position.set(-420, 0.05, -220);
  scene.add(bigHole);

  // Instanced Deep Forest Trees (360 trees, zero extra draw calls!)
  const trunkGeo = tg(new THREE.CylinderGeometry(0.32, 0.52, 4.8, 7));
  const crownGeo = tg(new THREE.ConeGeometry(3.4, 8.2, 8));
  const trunkMat = tm(new THREE.MeshStandardMaterial({ color: '#4a3222', roughness: 0.94 }));
  const crownMat = tm(new THREE.MeshStandardMaterial({ color: '#1b5e2e', roughness: 0.9 }));

  const treePositions: Array<[number, number, number]> = [];
  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 540; i++) {
    const tx = -1095 + rand() * 885;
    const tz = -1085 + rand() * 1105;
    // Skip highway corridors & central zoo enclosure footprints
    if (Math.abs(tx + 260) < 20 || Math.abs(tx + 480) < 20 || Math.abs(tx + 880) < 20) continue;
    if (Math.abs(tz + 260) < 20 || Math.abs(tz + 480) < 20 || Math.abs(tz + 880) < 20 || Math.abs(tz) < 20) continue;
    if (tx > -320 && tx < -250 && tz > -145 && tz < -85) continue;
    if (tx > -390 && tx < -320 && tz > -215 && tz < -155) continue;
    if (tx > -412 && tx < -338 && tz > -306 && tz < -244) continue;
    if (tx > -480 && tx < -410 && tz > -384 && tz < -326) continue;
    if (Math.hypot(tx + 420, tz + 220) < 28) continue;
    treePositions.push([tx, tz, 0.85 + rand() * 0.8]);
  }
  const trunksInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
  const crownsInst = new THREE.InstancedMesh(crownGeo, crownMat, treePositions.length);
  const dummy = new THREE.Object3D();
  treePositions.forEach(([tx, tz, sc], idx) => {
    dummy.position.set(tx, 2.4 * sc, tz);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.y = rand() * Math.PI * 2;
    dummy.updateMatrix();
    trunksInst.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(tx, 6.8 * sc, tz);
    dummy.updateMatrix();
    crownsInst.setMatrixAt(idx, dummy.matrix);
  });
  trunksInst.instanceMatrix.needsUpdate = true;
  crownsInst.instanceMatrix.needsUpdate = true;
  trunksInst.computeBoundingSphere();
  crownsInst.computeBoundingSphere();
  scene.add(trunksInst, crownsInst);

  // === 7. SAHARA NORTH HIGHLANDS — RED MESAS & EMERALD OASIS ===
  const mesaMat = tm(new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.94 }));
  const mesaTopMat = tm(new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.92 }));
  const mesas: Array<[number, number, number, number]> = [
    [-110, -420, 32, 26],
    [-40, -520, 42, 34],
    [225, -415, 38, 28],
    [355, -510, 44, 36],
    [455, -410, 30, 22],
  ];
  for (const [mx, mz, mr, mh] of mesas) {
    const base = new THREE.Mesh(tg(new THREE.CylinderGeometry(mr * 0.72, mr, mh, 9)), mesaMat);
    base.position.set(mx, mh / 2, mz);
    scene.add(base);
    const cap = new THREE.Mesh(tg(new THREE.CylinderGeometry(mr * 0.75, mr * 0.72, 2.4, 9)), mesaTopMat);
    cap.position.set(mx, mh + 1.2, mz);
    scene.add(cap);
    addObs(mx, mz, mr * 1.4, mr * 1.4);
  }

  // Emerald Oasis pond & ring of desert palms
  const oasisWater = new THREE.Mesh(
    tg(new THREE.CircleGeometry(28, 28)),
    tm(new THREE.MeshPhysicalMaterial({ color: '#06b6d4', roughness: 0.1, clearcoat: 1.0 })),
  );
  oasisWater.rotation.x = -Math.PI / 2;
  oasisWater.position.set(125, 0.06, -455);
  scene.add(oasisWater);

  // === 8. PORT HARCOURT INDUSTRIAL DOCKS ===
  const containerColors = ['#dc2626', '#2563eb', '#d97706', '#059669', '#475569'];
  const contGeo = tg(new THREE.BoxGeometry(10, 3.2, 3.2));
  containerColors.forEach((hex, ci) => {
    const cMat = tm(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.65, metalness: 0.25 }));
    for (let k = 0; k < 4; k++) {
      const cx = 310 + ci * 28 + (k % 2) * 11;
      const cz = 325 + Math.floor(k / 2) * 48;
      const c = new THREE.Mesh(contGeo, cMat);
      c.position.set(cx, 1.6, cz);
      c.castShadow = true;
      scene.add(c);
      addObs(cx, cz, 10, 3.2);
    }
  });

  // Tall yellow Dock Gantry Cranes + Oil Refinery Storage Tanks
  const craneMat = tm(new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.55, roughness: 0.4 }));
  for (const cz of [355, 435]) {
    const leg1 = new THREE.Mesh(tg(new THREE.BoxGeometry(1.4, 28, 1.4)), craneMat);
    leg1.position.set(485, 14, cz - 6);
    const leg2 = new THREE.Mesh(tg(new THREE.BoxGeometry(1.4, 28, 1.4)), craneMat);
    leg2.position.set(485, 14, cz + 6);
    const boom = new THREE.Mesh(tg(new THREE.BoxGeometry(42, 2.2, 4.5)), craneMat);
    boom.position.set(492, 26, cz);
    scene.add(leg1, leg2, boom);
  }
  const tankMat = tm(new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.5, roughness: 0.35 }));
  for (const [tx, tz] of [
    [350, 445],
    [386, 445],
    [422, 445],
  ]) {
    const tank = new THREE.Mesh(tg(new THREE.CylinderGeometry(12, 12, 15, 20)), tankMat);
    tank.position.set(tx, 7.5, tz);
    scene.add(tank);
    addObs(tx, tz, 24, 24);
  }

  // === 9. OUTER ASO ROYAL PALACE & SATELLITE SKYSCRAPERS ===
  const palaceMat = tm(new THREE.MeshStandardMaterial({ map: travertineTex, color: '#d97706', roughness: 0.75 }));
  const goldMat = tm(new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.82, roughness: 0.2 }));
  const grandPalaceSteps = new THREE.Mesh(tg(new THREE.BoxGeometry(46, 1.0, 32)), palaceMat);
  grandPalaceSteps.position.set(-295, 0.5, 295);
  const grandPalace = new THREE.Mesh(tg(new THREE.BoxGeometry(42, 13, 28)), palaceMat);
  grandPalace.position.set(-295, 7.2, 295);
  grandPalace.castShadow = true;
  const grandPalaceCornice = new THREE.Mesh(tg(new THREE.BoxGeometry(44.5, 1.2, 30.5)), goldMat);
  grandPalaceCornice.position.set(-295, 14.0, 295);
  const palaceDrum = new THREE.Mesh(tg(new THREE.CylinderGeometry(11, 11.6, 2.5, 24)), palaceMat);
  palaceDrum.position.set(-295, 15.8, 295);
  const palaceDome = new THREE.Mesh(tg(new THREE.SphereGeometry(10.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2)), goldMat);
  palaceDome.position.set(-295, 17.0, 295);
  const palaceSpire = new THREE.Mesh(tg(new THREE.ConeGeometry(0.9, 4.2, 12)), goldMat);
  palaceSpire.position.set(-295, 28.8, 295);
  scene.add(grandPalaceSteps, grandPalace, grandPalaceCornice, palaceDrum, palaceDome, palaceSpire);
  addObs(-295, 295, 42, 28);

  // Satellite Skyline Towers across Lekki, Ikoyi & Banana Island (with Granite Podiums, Setbacks & Spires)
  const towerMats = [
    tm(new THREE.MeshPhysicalMaterial({ map: towerTexBlue, metalness: 0.52, roughness: 0.16, clearcoat: 0.85 })),
    tm(new THREE.MeshPhysicalMaterial({ map: towerTexSlate, metalness: 0.52, roughness: 0.16, clearcoat: 0.85 })),
    tm(new THREE.MeshPhysicalMaterial({ map: towerTexTeal, metalness: 0.52, roughness: 0.16, clearcoat: 0.85 })),
  ];
  const podiumMat = tm(new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.42, metalness: 0.25 }));
  const spireSteelMat = tm(new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.22 }));
  const outerTowers: Array<[number, number, number, number, number]> = [
    [205, -165, 24, 68, 24],
    [245, -185, 20, 84, 22],
    [340, -210, 24, 72, 24],
    [390, -260, 22, 62, 22],
    [220, 140, 24, 58, 22],
    [335, 95, 26, 66, 24],
    [365, -75, 22, 54, 22],
    [-190, 185, 22, 48, 20],
  ];
  outerTowers.forEach(([tx, tz, tw, th, td], idx) => {
    const pod = new THREE.Mesh(tg(new THREE.BoxGeometry(tw + 2.2, 6.2, td + 2.2)), podiumMat);
    pod.position.set(tx, 3.1, tz);
    const tMesh = new THREE.Mesh(
      tg(new THREE.BoxGeometry(tw, th * 0.78, td)),
      towerMats[idx % towerMats.length],
    );
    tMesh.position.set(tx, 6.2 + th * 0.39, tz);
    tMesh.castShadow = true;
    const tCrown = new THREE.Mesh(
      tg(new THREE.BoxGeometry(tw * 0.8, th * 0.22, td * 0.8)),
      towerMats[idx % towerMats.length],
    );
    tCrown.position.set(tx, 6.2 + th * 0.89, tz);
    const parapet = new THREE.Mesh(tg(new THREE.BoxGeometry(tw * 0.84, 1.1, td * 0.84)), podiumMat);
    parapet.position.set(tx, 6.2 + th + 0.55, tz);
    const spire = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.1, 0.45, 11, 10)), spireSteelMat);
    spire.position.set(tx, 6.2 + th + 6.5, tz);
    scene.add(pod, tMesh, tCrown, parapet, spire);
    addObs(tx, tz, tw + 2.2, td + 2.2);
  });

  // === 9B. 960+ REALISTIC GPU-INSTANCED VILLAS WITH HUGE COMPOUNDS, CORPORATE TOWERS & CAR DEALERSHIPS ===
  // Modern Villa Multi-Part Geometries with Huge Gated Compound Yards!
  const homeCompoundGeo = tg(new THREE.BoxGeometry(23.5, 0.14, 21.5));
  const homeDriveGeo = tg(new THREE.BoxGeometry(5.8, 0.18, 9.6));
  const homeWallBackGeo = tg(new THREE.BoxGeometry(23.5, 1.85, 0.42));
  const homeWallSideGeo = tg(new THREE.BoxGeometry(0.42, 1.85, 21.5));
  const homeTerraceGeo = tg(new THREE.BoxGeometry(12.2, 0.36, 10.6));
  const homeBodyGeo = tg(new THREE.BoxGeometry(10.0, 3.5, 8.2));
  const homeUpperGeo = tg(new THREE.BoxGeometry(7.8, 2.8, 6.6));
  const homeRoofGeo = tg(new THREE.ConeGeometry(7.8, 2.2, 4));
  homeRoofGeo.rotateY(Math.PI / 4);
  const homeGlassGeo = tg(new THREE.BoxGeometry(6.2, 2.15, 8.38));
  const homeDoorGeo = tg(new THREE.BoxGeometry(1.6, 2.35, 8.42));
  const homeGarageGeo = tg(new THREE.BoxGeometry(3.4, 2.2, 8.36));
  const homeBalconyGeo = tg(new THREE.BoxGeometry(7.2, 0.8, 0.14));

  const homeCompoundLawnMat = tm(new THREE.MeshStandardMaterial({ map: lawnGrassTex, roughness: 0.88 }));
  const homeDriveMat = tm(new THREE.MeshStandardMaterial({ map: compoundPaverTex, color: '#cbd5e1', roughness: 0.74 }));
  const homeCompWallMat = tm(new THREE.MeshStandardMaterial({ map: stuccoTex, color: '#f1f5f9', roughness: 0.64 }));
  const homeTerraceMat = tm(new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.78 }));
  const homeBodyMat = tm(new THREE.MeshStandardMaterial({ map: stuccoTex, color: '#ffffff', roughness: 0.58 }));
  const homeUpperMat = tm(new THREE.MeshStandardMaterial({ map: woodCladTex, color: '#f5efe6', roughness: 0.54 }));
  const homeRoofMat = tm(new THREE.MeshStandardMaterial({ map: roofSlateTex, roughness: 0.52, metalness: 0.2 }));
  const homeGlassMat = tm(
    new THREE.MeshPhysicalMaterial({ color: '#0b192c', roughness: 0.08, metalness: 0.48, clearcoat: 1.0 }),
  );
  const homeDoorMat = tm(new THREE.MeshStandardMaterial({ map: woodCladTex, color: '#78350f', roughness: 0.48 }));
  const homeGarageMat = tm(new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.55, roughness: 0.38 }));
  const homeBalconyMat = tm(
    new THREE.MeshPhysicalMaterial({ color: '#bae6fd', roughness: 0.1, transparent: true, opacity: 0.58, clearcoat: 0.9 }),
  );

  // Corporate Tower Multi-Part Geometries (5 layers)
  const corpPodiumGeo = tg(new THREE.BoxGeometry(14.6, 4.6, 14.6));
  const corpTowerGeo = tg(new THREE.BoxGeometry(12.2, 19.5, 12.2));
  const corpSetbackGeo = tg(new THREE.BoxGeometry(9.6, 5.8, 9.6));
  const corpCanopyGeo = tg(new THREE.BoxGeometry(7.2, 0.35, 3.4));
  const corpSpireGeo = tg(new THREE.CylinderGeometry(0.08, 0.32, 7.2, 8));

  // Car Company Showroom Multi-Part Geometries (6 layers)
  const showPlinthGeo = tg(new THREE.BoxGeometry(18.0, 0.4, 14.0));
  const showGlassGeo = tg(new THREE.BoxGeometry(15.2, 5.6, 9.8));
  const showCanopyGeo = tg(new THREE.BoxGeometry(16.6, 0.52, 12.4));
  const showBandGeo = tg(new THREE.BoxGeometry(16.8, 0.48, 12.6));
  const showServiceGeo = tg(new THREE.BoxGeometry(15.2, 4.4, 4.0));
  const showPylonGeo = tg(new THREE.BoxGeometry(1.15, 7.8, 1.45));

  const showGlassMat = tm(
    new THREE.MeshPhysicalMaterial({
      map: dealershipTex,
      roughness: 0.08,
      metalness: 0.55,
      clearcoat: 1.0,
    }),
  );
  const showCanopyMat = tm(new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.72, roughness: 0.25 }));
  const showBandMat = tm(
    new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#334155', emissiveIntensity: 0.4, roughness: 0.22 }),
  );
  const showServiceMat = tm(new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.55, metalness: 0.35 }));

  const instDummy = new THREE.Object3D();
  const isClearLot = (x: number, z: number): boolean => {
    // Keep CBD, all 5 huge home compounds, highways, Zoo, Police HQ, Oasis & all 6 huge LAND_CATALOG estates clear
    if (Math.abs(x) < 195 && Math.abs(z) < 195) return false;
    if (Math.abs(x) < 26 || Math.abs(z) < 26) return false;
    if (Math.abs(Math.abs(x) - 260) < 24 || Math.abs(Math.abs(z) - 260) < 24) return false;
    if (Math.abs(Math.abs(x) - 480) < 24 || Math.abs(Math.abs(z) - 480) < 24) return false;
    if (Math.abs(Math.abs(x) - 880) < 24 || Math.abs(Math.abs(z) - 880) < 24) return false;
    if (x < -175 && z < 35) return false; // National Zoo & Deep Safari reserve
    if (Math.hypot(x - 125, z + 455) < 46) return false; // Sahara Oasis
    if (Math.hypot(x, z - 165) < 44) return false; // Police HQ
    if (Math.hypot(x + 295, z - 295) < 48) return false; // Grand Aso Palace
    if (x > 1015 && z > -320 && z < 230) return false; // Eko Private Airport Runway & Superyacht Marina
    for (const land of LAND_CATALOG) {
      if (Math.abs(x - land.x) < land.width / 2 + 18 && Math.abs(z - land.z) < land.depth / 2 + 18) {
        return false;
      }
    }
    return true;
  };

  const homeLots: Array<[number, number, number, number]> = [];
  const corpLots: Array<[number, number, number]> = [];
  const carCoLots: Array<[number, number, number]> = [];

  // Place spacious gated compounds & commercial blocks across the 2400x2400 continent!
  for (let gx = -1050; gx <= 1050; gx += 30) {
    for (let gz = -1050; gz <= 1050; gz += 30) {
      if (!isClearLot(gx, gz)) continue;
      const r = rand();
      const jx = gx + (rand() - 0.5) * 4.5;
      const jz = gz + (rand() - 0.5) * 4.5;
      const rot = Math.floor(rand() * 4) * (Math.PI / 2);
      if (r < 0.7 && homeLots.length < 960) {
        homeLots.push([jx, jz, rot, 0.9 + rand() * 0.6]);
      } else if (r < 0.87 && corpLots.length < 260) {
        corpLots.push([jx, jz, 0.82 + rand() * 1.45]);
      } else if (carCoLots.length < 180) {
        carCoLots.push([jx, jz, rot]);
      }
    }
  }

  // Instanced Multi-Part Modern Villas WITH Huge Gated Compound Yards (up to 960)
  if (homeLots.length > 0) {
    const hComp = new THREE.InstancedMesh(homeCompoundGeo, homeCompoundLawnMat, homeLots.length);
    const hDrive = new THREE.InstancedMesh(homeDriveGeo, homeDriveMat, homeLots.length);
    const hWallB = new THREE.InstancedMesh(homeWallBackGeo, homeCompWallMat, homeLots.length);
    const hWallL = new THREE.InstancedMesh(homeWallSideGeo, homeCompWallMat, homeLots.length);
    const hWallR = new THREE.InstancedMesh(homeWallSideGeo, homeCompWallMat, homeLots.length);
    const hTerr = new THREE.InstancedMesh(homeTerraceGeo, homeTerraceMat, homeLots.length);
    const hb = new THREE.InstancedMesh(homeBodyGeo, homeBodyMat, homeLots.length);
    const hu = new THREE.InstancedMesh(homeUpperGeo, homeUpperMat, homeLots.length);
    const hr = new THREE.InstancedMesh(homeRoofGeo, homeRoofMat, homeLots.length);
    const hg = new THREE.InstancedMesh(homeGlassGeo, homeGlassMat, homeLots.length);
    const hd = new THREE.InstancedMesh(homeDoorGeo, homeDoorMat, homeLots.length);
    const hgar = new THREE.InstancedMesh(homeGarageGeo, homeGarageMat, homeLots.length);
    const hbal = new THREE.InstancedMesh(homeBalconyGeo, homeBalconyMat, homeLots.length);

    const tint = new THREE.Color();
    const wallPalette = ['#f8fafc', '#f5efe6', '#e7e5e4', '#e0f2fe', '#fef3c7', '#f1f5f9'];
    const roofPalette = ['#1e293b', '#334155', '#7c2d12', '#27272a'];

    homeLots.forEach(([x, z, rot, sy], i) => {
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      const localOffset = (lx: number, lz: number): [number, number] => [
        x + lx * cosR + lz * sinR,
        z - lx * sinR + lz * cosR,
      ];

      // Huge compound green lawn yard centered on lot
      instDummy.position.set(x, 0.07, z);
      instDummy.rotation.set(0, rot, 0);
      instDummy.scale.set(1, 1, 1);
      instDummy.updateMatrix();
      hComp.setMatrixAt(i, instDummy.matrix);

      // Paved driveway apron leading from front of compound to villa garage
      const [drx, drz] = localOffset(1.6, 5.4);
      instDummy.position.set(drx, 0.09, drz);
      instDummy.updateMatrix();
      hDrive.setMatrixAt(i, instDummy.matrix);

      // Back, Left & Right compound security walls
      const [wbx, wbz] = localOffset(0, -10.5);
      instDummy.position.set(wbx, 0.92, wbz);
      instDummy.updateMatrix();
      hWallB.setMatrixAt(i, instDummy.matrix);

      const [wlx, wlz] = localOffset(-11.5, 0);
      instDummy.position.set(wlx, 0.92, wlz);
      instDummy.updateMatrix();
      hWallL.setMatrixAt(i, instDummy.matrix);

      const [wrx, wrz] = localOffset(11.5, 0);
      instDummy.position.set(wrx, 0.92, wrz);
      instDummy.updateMatrix();
      hWallR.setMatrixAt(i, instDummy.matrix);

      // Set villa back inside its compound (-3.4m local Z) so front yard looks spacious!
      const [vx, vz] = localOffset(0, -3.4);

      instDummy.position.set(vx, 0.18, vz);
      instDummy.updateMatrix();
      hTerr.setMatrixAt(i, instDummy.matrix);

      instDummy.position.set(vx, 0.36 + 1.75 * sy, vz);
      instDummy.scale.set(1, sy, 1);
      instDummy.updateMatrix();
      hb.setMatrixAt(i, instDummy.matrix);
      hb.setColorAt(i, tint.set(wallPalette[i % wallPalette.length]));

      const [ux, uz] = localOffset(0.5, -3.75);
      instDummy.position.set(ux, 0.36 + 3.5 * sy + 1.4 * sy, uz);
      instDummy.scale.set(1, sy, 1);
      instDummy.updateMatrix();
      hu.setMatrixAt(i, instDummy.matrix);
      hu.setColorAt(i, tint.set(wallPalette[(i + 2) % wallPalette.length]));

      instDummy.position.set(ux, 0.36 + 6.3 * sy + 1.05, uz);
      instDummy.scale.set(1, 1, 1);
      instDummy.updateMatrix();
      hr.setMatrixAt(i, instDummy.matrix);
      hr.setColorAt(i, tint.set(roofPalette[i % roofPalette.length]));

      instDummy.position.set(vx, 0.36 + 2.2 * sy, vz);
      instDummy.scale.set(1, sy, 1);
      instDummy.updateMatrix();
      hg.setMatrixAt(i, instDummy.matrix);

      const [dx, dz] = localOffset(-2.5, -3.4);
      instDummy.position.set(dx, 0.36 + 1.18, dz);
      instDummy.scale.set(1, 1, 1);
      instDummy.updateMatrix();
      hd.setMatrixAt(i, instDummy.matrix);

      const [gx, gz] = localOffset(2.2, -3.4);
      instDummy.position.set(gx, 0.36 + 1.1, gz);
      instDummy.scale.set(1, 1, 1);
      instDummy.updateMatrix();
      hgar.setMatrixAt(i, instDummy.matrix);

      const [bx, bz] = localOffset(0.4, 0.4);
      instDummy.position.set(bx, 0.36 + 3.65 * sy, bz);
      instDummy.scale.set(1, 1, 1);
      instDummy.updateMatrix();
      hbal.setMatrixAt(i, instDummy.matrix);
    });
    if (hb.instanceColor) hb.instanceColor.needsUpdate = true;
    if (hu.instanceColor) hu.instanceColor.needsUpdate = true;
    if (hr.instanceColor) hr.instanceColor.needsUpdate = true;
    [hComp, hDrive, hWallB, hWallL, hWallR, hTerr, hb, hu, hr, hg, hd, hgar, hbal].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
    });
    scene.add(hComp, hDrive, hWallB, hWallL, hWallR, hTerr, hb, hu, hr, hg, hd, hgar, hbal);
  }

  // Instanced Multi-Part Corporate Company Sites (up to 220)
  if (corpLots.length > 0) {
    const cp = new THREE.InstancedMesh(corpPodiumGeo, podiumMat, corpLots.length);
    const ct = new THREE.InstancedMesh(corpTowerGeo, towerMats[0], corpLots.length);
    const cs = new THREE.InstancedMesh(corpSetbackGeo, towerMats[1], corpLots.length);
    const cc = new THREE.InstancedMesh(corpCanopyGeo, spireSteelMat, corpLots.length);
    const csp = new THREE.InstancedMesh(corpSpireGeo, spireSteelMat, corpLots.length);

    corpLots.forEach(([x, z, sy], i) => {
      const rot = (i % 4) * (Math.PI / 2);
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      const sx = 0.9 + (i % 3) * 0.16;
      const sz = 0.9 + ((i + 1) % 3) * 0.16;

      instDummy.position.set(x, 2.2, z);
      instDummy.rotation.set(0, rot, 0);
      instDummy.scale.set(sx, 1, sz);
      instDummy.updateMatrix();
      cp.setMatrixAt(i, instDummy.matrix);

      instDummy.position.set(x, 4.4 + 9.0 * sy, z);
      instDummy.scale.set(sx, sy, sz);
      instDummy.updateMatrix();
      ct.setMatrixAt(i, instDummy.matrix);

      instDummy.position.set(x, 4.4 + 18.0 * sy + 2.7 * sy, z);
      instDummy.scale.set(sx, sy, sz);
      instDummy.updateMatrix();
      cs.setMatrixAt(i, instDummy.matrix);

      instDummy.position.set(x + 6.8 * sz * sinR, 3.8, z + 6.8 * sz * cosR);
      instDummy.scale.set(1, 1, 1);
      instDummy.updateMatrix();
      cc.setMatrixAt(i, instDummy.matrix);

      instDummy.position.set(x, 4.4 + 23.4 * sy + 3.4, z);
      instDummy.scale.set(1, 1, 1);
      instDummy.updateMatrix();
      csp.setMatrixAt(i, instDummy.matrix);
    });
    [cp, ct, cs, cc, csp].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
    });
    scene.add(cp, ct, cs, cc, csp);
  }

  // Instanced Multi-Part Car Company Dealerships & Showrooms (up to 160)
  if (carCoLots.length > 0) {
    const sp = new THREE.InstancedMesh(showPlinthGeo, homeTerraceMat, carCoLots.length);
    const sr = new THREE.InstancedMesh(showGlassGeo, showGlassMat, carCoLots.length);
    const sc = new THREE.InstancedMesh(showCanopyGeo, showCanopyMat, carCoLots.length);
    const sb = new THREE.InstancedMesh(showBandGeo, showBandMat, carCoLots.length);
    const ssv = new THREE.InstancedMesh(showServiceGeo, showServiceMat, carCoLots.length);
    const spy = new THREE.InstancedMesh(showPylonGeo, showCanopyMat, carCoLots.length);

    const tint = new THREE.Color();
    const brandPalette = ['#f59e0b', '#0284c7', '#ef4444', '#10b981', '#e2e8f0'];

    carCoLots.forEach(([x, z, rot], i) => {
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      const lo = (lx: number, lz: number): [number, number] => [
        x + lx * cosR + lz * sinR,
        z - lx * sinR + lz * cosR,
      ];

      instDummy.position.set(x, 0.2, z);
      instDummy.rotation.set(0, rot, 0);
      instDummy.scale.set(1, 1, 1);
      instDummy.updateMatrix();
      sp.setMatrixAt(i, instDummy.matrix);

      instDummy.position.set(x, 3.1, z);
      instDummy.updateMatrix();
      sr.setMatrixAt(i, instDummy.matrix);

      const [cx, cz] = lo(0, 0.8);
      instDummy.position.set(cx, 6.05, cz);
      instDummy.updateMatrix();
      sc.setMatrixAt(i, instDummy.matrix);

      instDummy.position.set(cx, 5.75, cz);
      instDummy.updateMatrix();
      sb.setMatrixAt(i, instDummy.matrix);
      sb.setColorAt(i, tint.set(brandPalette[i % brandPalette.length]));

      const [sx2, sz2] = lo(0, -4.6);
      instDummy.position.set(sx2, 2.3, sz2);
      instDummy.updateMatrix();
      ssv.setMatrixAt(i, instDummy.matrix);

      const [px, pz] = lo(7.4, 5.2);
      instDummy.position.set(px, 3.8, pz);
      instDummy.updateMatrix();
      spy.setMatrixAt(i, instDummy.matrix);
    });
    if (sb.instanceColor) sb.instanceColor.needsUpdate = true;
    [sp, sr, sc, sb, ssv, spy].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
    });
    scene.add(sp, sr, sc, sb, ssv, spy);
  }

  // === 9C. DYNAMIC PLAYER-BUILT HOUSES & COMPANIES ON OWNED LAND ===
  const customBuildMap = new Map<string, { sig: string; group: THREE.Group; dispose: () => void }>();

  const syncLandBuilds = (builds: Record<string, LandBuildRecord>) => {
    const activeKeys = new Set(Object.keys(builds));
    for (const [k, existing] of customBuildMap.entries()) {
      if (!activeKeys.has(k)) {
        scene.remove(existing.group);
        existing.dispose();
        customBuildMap.delete(k);
      }
    }

    for (const [plotId, rec] of Object.entries(builds)) {
      const sig = `${rec.type}|${rec.customName}|${rec.ownerName}|${rec.x}|${rec.z}`;
      const prev = customBuildMap.get(plotId);
      if (prev && prev.sig === sig) continue;
      if (prev) {
        scene.remove(prev.group);
        prev.dispose();
        customBuildMap.delete(plotId);
      }

      const bGroup = new THREE.Group();
      bGroup.position.set(rec.x, 0, rec.z);
      const localGeos: THREE.BufferGeometry[] = [];
      const localMats: THREE.Material[] = [];
      const localTexs: THREE.Texture[] = [];
      const localDisposers: Array<() => void> = [];

      const ltg = <T extends THREE.BufferGeometry>(g: T): T => {
        localGeos.push(g);
        return g;
      };
      const ltm = <T extends THREE.Material>(m: T): T => {
        localMats.push(m);
        return m;
      };

      // Massive Landscaped Compound Lawn + Stone Motor Court inside Player's Huge Land
      const compoundLawn = new THREE.Mesh(
        ltg(new THREE.BoxGeometry(64, 0.14, 56)),
        ltm(new THREE.MeshStandardMaterial({ map: lawnGrassTex, roughness: 0.88 })),
      );
      compoundLawn.position.y = 0.07;
      compoundLawn.receiveShadow = true;
      bGroup.add(compoundLawn);

      const pad = new THREE.Mesh(
        ltg(new THREE.BoxGeometry(30, 0.34, 26)),
        ltm(new THREE.MeshStandardMaterial({ map: travertineTex, color: '#e2e8f0', roughness: 0.72 })),
      );
      pad.position.set(0, 0.17, 0);
      pad.receiveShadow = true;
      bGroup.add(pad);

      const motorCourt = new THREE.Mesh(
        ltg(new THREE.BoxGeometry(14, 0.2, 18)),
        ltm(new THREE.MeshStandardMaterial({ map: compoundPaverTex, color: '#cbd5e1', roughness: 0.75 })),
      );
      motorCourt.position.set(0, 0.1, 19);
      motorCourt.receiveShadow = true;
      bGroup.add(motorCourt);

      const darkTrimMat = ltm(new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.38, metalness: 0.35 }));
      const archGlassMat = ltm(
        new THREE.MeshPhysicalMaterial({ color: '#0b192c', roughness: 0.06, metalness: 0.45, clearcoat: 1.0 }),
      );

      let signY = 9.2;
      let signBg = '#064e3b';
      let signFg = '#34d399';
      let subLabel = `${rec.ownerName}'s Estate`;

      if (rec.type === 'house') {
        const wallMat = ltm(new THREE.MeshStandardMaterial({ map: stuccoTex, color: '#ffffff', roughness: 0.55 }));
        const woodMat = ltm(new THREE.MeshStandardMaterial({ map: woodCladTex, roughness: 0.52 }));
        const roofMat = ltm(new THREE.MeshStandardMaterial({ map: roofSlateTex, roughness: 0.5 }));

        const lower = new THREE.Mesh(ltg(new THREE.BoxGeometry(15, 4.4, 11.4)), wallMat);
        lower.position.set(0, 2.58, 0);
        lower.castShadow = true;
        const lowerWood = new THREE.Mesh(ltg(new THREE.BoxGeometry(5.2, 4.3, 11.6)), woodMat);
        lowerWood.position.set(-4.6, 2.58, 0);
        const garage = new THREE.Mesh(ltg(new THREE.BoxGeometry(4.2, 2.5, 0.3)), showServiceMat);
        garage.position.set(4.6, 1.62, 5.72);
        const upper = new THREE.Mesh(ltg(new THREE.BoxGeometry(12.2, 3.8, 9.6)), wallMat);
        upper.position.set(1.0, 6.65, -0.4);
        upper.castShadow = true;
        const upperGlass = new THREE.Mesh(ltg(new THREE.BoxGeometry(8.8, 2.5, 9.75)), archGlassMat);
        upperGlass.position.set(1.0, 6.75, -0.4);
        const hipRoof = new THREE.Mesh(ltg(new THREE.BoxGeometry(13.6, 0.48, 11.0)), roofMat);
        hipRoof.position.set(1.0, 8.78, -0.4);
        const balc = new THREE.Mesh(ltg(new THREE.BoxGeometry(9.6, 0.9, 0.14)), homeBalconyMat);
        balc.position.set(1.0, 5.2, 4.6);

        const poolCoping = new THREE.Mesh(
          ltg(new THREE.BoxGeometry(8.6, 0.3, 4.8)),
          ltm(new THREE.MeshStandardMaterial({ map: travertineTex, roughness: 0.5 })),
        );
        poolCoping.position.set(-4.5, 0.38, 7.6);
        const pool = new THREE.Mesh(
          ltg(new THREE.BoxGeometry(7.8, 0.28, 4.0)),
          ltm(new THREE.MeshPhysicalMaterial({ color: '#06b6d4', roughness: 0.08, clearcoat: 1.0 })),
        );
        pool.position.set(-4.5, 0.44, 7.6);
        bGroup.add(lower, lowerWood, garage, upper, upperGlass, hipRoof, balc, poolCoping, pool);
        signY = 10.6;
        subLabel = `Luxury Villa · ${rec.ownerName}`;
      } else if (rec.type === 'tech-company') {
        const lobby = new THREE.Mesh(ltg(new THREE.BoxGeometry(15.6, 4.8, 13.6)), darkTrimMat);
        lobby.position.set(0, 2.75, 0);
        const lobbyGlass = new THREE.Mesh(ltg(new THREE.BoxGeometry(11.4, 3.6, 13.8)), archGlassMat);
        lobbyGlass.position.set(0, 2.2, 0);
        const canopy = new THREE.Mesh(ltg(new THREE.BoxGeometry(8.6, 0.35, 3.2)), spireSteelMat);
        canopy.position.set(0, 4.2, 7.2);
        const tower = new THREE.Mesh(ltg(new THREE.BoxGeometry(14, 21, 12)), towerMats[0]);
        tower.position.set(0, 15.6, 0);
        tower.castShadow = true;
        const setback = new THREE.Mesh(ltg(new THREE.BoxGeometry(10.8, 6.2, 9.4)), towerMats[1]);
        setback.position.set(0, 29.2, 0);
        const crown = new THREE.Mesh(
          ltg(new THREE.BoxGeometry(11.4, 0.8, 10.0)),
          ltm(new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0284c7', emissiveIntensity: 0.85 })),
        );
        crown.position.set(0, 32.6, 0);
        const mast = new THREE.Mesh(ltg(new THREE.CylinderGeometry(0.1, 0.35, 7.5, 10)), spireSteelMat);
        mast.position.set(0, 36.5, 0);
        bGroup.add(lobby, lobbyGlass, canopy, tower, setback, crown, mast);
        signY = 34.5;
        signBg = '#0c4a6e';
        signFg = '#38bdf8';
        subLabel = `Corporate HQ · ${rec.ownerName}`;
      } else if (rec.type === 'mall') {
        const facadeMat = ltm(new THREE.MeshStandardMaterial({ map: travertineTex, color: '#f8fafc', roughness: 0.42 }));
        const body = new THREE.Mesh(ltg(new THREE.BoxGeometry(19.6, 10.4, 15.4)), facadeMat);
        body.position.set(0, 5.55, 0);
        body.castShadow = true;
        const glassAtrium = new THREE.Mesh(ltg(new THREE.BoxGeometry(15.5, 7.2, 15.6)), archGlassMat);
        glassAtrium.position.set(0, 4.5, 0);
        const roofSkylight = new THREE.Mesh(
          ltg(new THREE.CylinderGeometry(5.6, 6.2, 2.2, 18)),
          homeBalconyMat,
        );
        roofSkylight.position.set(0, 11.8, 0);
        const band = new THREE.Mesh(
          ltg(new THREE.BoxGeometry(20.2, 1.1, 16.0)),
          ltm(new THREE.MeshStandardMaterial({ color: '#9333ea', emissive: '#7e22ce', emissiveIntensity: 0.65 })),
        );
        band.position.set(0, 10.6, 0);
        const marquee = new THREE.Mesh(ltg(new THREE.BoxGeometry(11, 0.4, 3.2)), spireSteelMat);
        marquee.position.set(0, 4.4, 8.6);
        bGroup.add(body, glassAtrium, roofSkylight, band, marquee);
        signY = 13.8;
        signBg = '#3b0764';
        signFg = '#d8b4fe';
        subLabel = `Grand Mall · ${rec.ownerName}`;
      } else {
        // car-company flagship dealership with full glass curtain facade & display Bugatti!
        const hall = new THREE.Mesh(ltg(new THREE.BoxGeometry(18.4, 7.6, 13.2)), showGlassMat);
        hall.position.set(0, 4.15, -1.6);
        hall.castShadow = true;
        const canopy = new THREE.Mesh(ltg(new THREE.BoxGeometry(19.6, 0.75, 16.2)), darkTrimMat);
        canopy.position.set(0, 8.15, -0.4);
        const trim = new THREE.Mesh(
          ltg(new THREE.BoxGeometry(19.8, 0.35, 16.4)),
          ltm(new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#d97706', emissiveIntensity: 0.8 })),
        );
        trim.position.set(0, 7.75, -0.4);
        const turntable = new THREE.Mesh(ltg(new THREE.CylinderGeometry(3.2, 3.4, 0.22, 24)), darkTrimMat);
        turntable.position.set(0, 0.45, 7.4);
        const demoCar = createVehicleMesh('bugatti-chiron', '#f59e0b', shadowTex);
        demoCar.root.position.set(0, 0.56, 7.4);
        demoCar.root.rotation.y = Math.PI * 0.18;
        bGroup.add(hall, canopy, trim, turntable, demoCar.root);
        localDisposers.push(demoCar.dispose);
        signY = 10.5;
        signBg = '#451a03';
        signFg = '#fbbf24';
        subLabel = `Car Company · ${rec.ownerName}`;
      }

      const sTex = createSignboardTexture(rec.customName.toUpperCase(), subLabel, signBg, signFg);
      localTexs.push(sTex);
      const sign = new THREE.Mesh(
        ltg(new THREE.PlaneGeometry(13, 2.8)),
        ltm(new THREE.MeshBasicMaterial({ map: sTex, side: THREE.DoubleSide })),
      );
      sign.position.set(0, signY, 6.8);
      bGroup.add(sign);

      scene.add(bGroup);
      customBuildMap.set(plotId, {
        sig,
        group: bGroup,
        dispose: () => {
          localDisposers.forEach((fn) => fn());
          localGeos.forEach((g) => g.dispose());
          localMats.forEach((m) => m.dispose());
          localTexs.forEach((t) => t.dispose());
        },
      });
    }
  };
  disposers.push(() => {
    for (const entry of customBuildMap.values()) {
      scene.remove(entry.group);
      entry.dispose();
    }
    customBuildMap.clear();
  });

  // === 10. ANIMATED POLICE OFFICERS, PATROL CRUISERS & GANGSTERS ===
  const npcs: HumanoidNpc[] = [];
  let nextNpcId = 1;

  const policeSpawns: Array<[number, number]> = [
    [-6, 174],
    [6, 174],
    [-18, 168],
    [18, 168],
    [14, 42],
    [-14, 42],
    [0, -90],
    [120, 14],
    [-120, 14],
    [255, 195],
  ];
  for (const [px, pz] of policeSpawns) {
    const body = buildHumanoidNpc('police', shadowTex, tg, tm);
    body.root.position.set(px, 0, pz);
    scene.add(body.root);
    npcs.push({
      id: nextNpcId++,
      ...body,
      homeX: px,
      homeZ: pz,
      targetX: px,
      targetZ: pz,
      speed: 2.3,
      phase: Math.random() * Math.PI * 2,
      bustedUntil: 0,
    });
  }

  const gangsterSpawns: Array<[number, number]> = [
    [-35, 340],
    [22, 348],
    [-55, 385],
    [40, 392],
    [-12, 412],
    [65, 425],
    [-70, 445],
    [15, 465],
    [295, 345],
    [355, 365],
    [415, 385],
    [-145, 340],
    [-195, 395],
    [145, 370],
  ];
  for (const [gx, gz] of gangsterSpawns) {
    const body = buildHumanoidNpc('gangster', shadowTex, tg, tm);
    body.root.position.set(gx, 0, gz);
    scene.add(body.root);
    npcs.push({
      id: nextNpcId++,
      ...body,
      homeX: gx,
      homeZ: gz,
      targetX: gx,
      targetZ: gz,
      speed: 2.9,
      phase: Math.random() * Math.PI * 2,
      bustedUntil: 0,
    });
  }

  // 6 Federal Police Patrol Cruisers roaming the intercontinental expressways
  const cruisers: PatrolCruiser[] = [];
  const cruiserRoutes: Array<Array<[number, number]>> = [
    [
      [256, -256],
      [256, 256],
      [-256, 256],
      [-256, -256],
    ],
    [
      [-264, 264],
      [264, 264],
      [264, -264],
      [-264, -264],
    ],
    [
      [4, -440],
      [4, 440],
    ],
    [
      [-440, 4],
      [440, 4],
    ],
    [
      [476, -476],
      [476, 476],
      [-476, 476],
      [-476, -476],
    ],
    [
      [876, -876],
      [876, 876],
      [-876, 876],
      [-876, -876],
    ],
    [
      [-60, 260],
      [60, 260],
      [60, 330],
      [-60, 330],
    ],
  ];
  for (const route of cruiserRoutes) {
    const rig = createPoliceCruiserMesh();
    rig.root.position.set(route[0][0], 0, route[0][1]);
    scene.add(rig.root);
    disposers.push(rig.dispose);
    cruisers.push({
      rig,
      waypoints: route,
      wpIdx: 1 % route.length,
      speed: 20,
    });
  }

  let clockNow = 0;

  return {
    update: (dt, elapsed, playerX, playerZ, playerSpeedKmh, wantedLevel, insideHome) => {
      clockNow = elapsed;
      const step = Math.min(dt, 0.05);

      // 1. Update Zoo & Deep Safari Animals
      for (const a of zooAnimals) {
        const dx = a.targetX - a.rig.root.position.x;
        const dz = a.targetZ - a.rig.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 1.2) {
          a.waitTimer -= step;
          animateAnimalRig(a.rig, 0, step);
          if (a.waitTimer <= 0) {
            a.targetX = a.minX + Math.random() * (a.maxX - a.minX);
            a.targetZ = a.minZ + Math.random() * (a.maxZ - a.minZ);
            a.waitTimer = 1.6 + Math.random() * 3.5;
          }
        } else {
          const mv = Math.min(dist, a.speed * step);
          a.rig.root.position.x += (dx / dist) * mv;
          a.rig.root.position.z += (dz / dist) * mv;
          const targetYaw = Math.atan2(dx, dz);
          let diff = targetYaw - a.rig.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          a.rig.root.rotation.y += diff * (1 - Math.exp(-5 * step));
          animateAnimalRig(a.rig, a.speed, step);
        }
      }

      // 2. Update Police Officers & Gangster NPCs
      let nearestGangsterDist = Infinity;
      let nearestPoliceDist = Infinity;
      let policeCaughtPlayer = false;

      for (const npc of npcs) {
        if (npc.bustedUntil > elapsed) {
          npc.root.visible = false;
          continue;
        }
        npc.root.visible = true;

        const dToPlayer = insideHome
          ? Infinity
          : Math.hypot(playerX - npc.root.position.x, playerZ - npc.root.position.z);

        if (npc.kind === 'gangster' && dToPlayer < nearestGangsterDist) {
          nearestGangsterDist = dToPlayer;
        }
        if (npc.kind === 'police' && dToPlayer < nearestPoliceDist) {
          nearestPoliceDist = dToPlayer;
        }

        let chaseSpeed = npc.speed;
        if (npc.kind === 'gangster' && dToPlayer < 26 && dToPlayer > 2.4) {
          // Gangsters aggressively approach nearby players in their turf
          npc.targetX = playerX;
          npc.targetZ = playerZ;
          chaseSpeed = 4.6;
        } else if (npc.kind === 'police' && wantedLevel > 0 && dToPlayer < 65) {
          npc.targetX = playerX;
          npc.targetZ = playerZ;
          chaseSpeed = 5.4;
          if (dToPlayer < 2.8 && playerSpeedKmh < 25) policeCaughtPlayer = true;
        } else {
          const dT = Math.hypot(
            npc.targetX - npc.root.position.x,
            npc.targetZ - npc.root.position.z,
          );
          if (dT < 1.2) {
            npc.targetX = npc.homeX + (Math.random() - 0.5) * 24;
            npc.targetZ = npc.homeZ + (Math.random() - 0.5) * 24;
          }
        }

        const dx = npc.targetX - npc.root.position.x;
        const dz = npc.targetZ - npc.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.35) {
          const mv = Math.min(dist, chaseSpeed * step);
          npc.root.position.x += (dx / dist) * mv;
          npc.root.position.z += (dz / dist) * mv;
          const desiredRot = Math.atan2(dx, dz);
          let diff = desiredRot - npc.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          npc.root.rotation.y += diff * (1 - Math.exp(-7 * step));

          npc.phase += step * chaseSpeed * 2.7;
          const swing = Math.sin(npc.phase) * 0.55;
          npc.leftLeg.rotation.x = swing;
          npc.rightLeg.rotation.x = -swing;
          npc.leftArm.rotation.x = -swing * 0.8;
          npc.rightArm.rotation.x = swing * 0.8;
        }
      }

      // 3. Update Federal Police Patrol Cruisers + Flashing Lightbars
      const flash = Math.floor(elapsed * 7) % 2 === 0;
      let speedingNearPolice = false;
      for (const c of cruisers) {
        if (c.rig.lightbarRed && c.rig.lightbarBlue) {
          c.rig.lightbarRed.emissiveIntensity = flash ? 4.2 : 0.25;
          c.rig.lightbarBlue.emissiveIntensity = flash ? 0.25 : 4.2;
        }

        const distP = insideHome
          ? Infinity
          : Math.hypot(playerX - c.rig.root.position.x, playerZ - c.rig.root.position.z);
        if (distP < nearestPoliceDist) nearestPoliceDist = distP;
        if (distP < 36 && playerSpeedKmh > 235) speedingNearPolice = true;

        let tx = c.waypoints[c.wpIdx][0];
        let tz = c.waypoints[c.wpIdx][1];
        let spd = c.speed;

        // If player is wanted and within pursuit range, chase smoothly!
        if (!insideHome && wantedLevel > 0 && distP < 240) {
          tx = playerX;
          tz = playerZ;
          spd = 26 + wantedLevel * 3.5;
          if (distP < 5.5 && playerSpeedKmh < 30) policeCaughtPlayer = true;
        }

        const dx = tx - c.rig.root.position.x;
        const dz = tz - c.rig.root.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 6 && wantedLevel === 0) {
          c.wpIdx = (c.wpIdx + 1) % c.waypoints.length;
        } else if (dist > 3.2) {
          const mv = Math.min(dist, spd * step);
          c.rig.root.position.x += (dx / dist) * mv;
          c.rig.root.position.z += (dz / dist) * mv;
          const desiredYaw = Math.atan2(dx, dz);
          let diff = desiredYaw - c.rig.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          c.rig.root.rotation.y += diff * (1 - Math.exp(-4.5 * step));
          for (const w of c.rig.wheels) w.rotation.x += mv / 0.37;
        }
      }

      return {
        nearestGangsterDist,
        nearestPoliceDist,
        policeCaughtPlayer,
        speedingNearPolice,
      };
    },

    bustNearestGangster: (playerX, playerZ) => {
      let best: HumanoidNpc | null = null;
      let bestDist = 7.5;
      for (const npc of npcs) {
        if (npc.kind !== 'gangster' || npc.bustedUntil > clockNow) continue;
        const d = Math.hypot(playerX - npc.root.position.x, playerZ - npc.root.position.z);
        if (d < bestDist) {
          bestDist = d;
          best = npc;
        }
      }
      if (!best) return false;
      best.bustedUntil = clockNow + 25;
      best.root.visible = false;
      best.root.position.set(best.homeX, 0, best.homeZ);
      return true;
    },

    syncLandBuilds,

    getRadarDots: () => {
      const dots: NpcRadarDot[] = [];
      for (const npc of npcs) {
        if (npc.bustedUntil > clockNow) continue;
        dots.push({ x: npc.root.position.x, z: npc.root.position.z, kind: npc.kind });
      }
      for (const c of cruisers) {
        dots.push({ x: c.rig.root.position.x, z: c.rig.root.position.z, kind: 'police' });
      }
      return dots;
    },

    dispose: () => {
      disposers.forEach((fn) => fn());
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    },
  };
}
