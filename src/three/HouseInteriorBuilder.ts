import * as THREE from 'three';
import {
  DEFAULT_HOME_INTERIOR,
  INTERIOR_LIGHT_OPTIONS,
  type HomeCatalogItem,
  type HomeInteriorDesign,
  type InteriorDecorKind,
} from '../shared/types.ts';
import {
  createMarbleFloorTexture,
  createSignboardTexture,
  createTravertineWallTexture,
  createWoodCladdingTexture,
  createWoodFloorTexture,
} from './ProceduralTextures.ts';

export const INTERIOR_ORIGIN_X = 3200;
export const INTERIOR_ORIGIN_Z = 3200;
export const INTERIOR_HALF_W = 10.5;
export const INTERIOR_HALF_D = 8.2;

export interface InteriorSeat {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  label: string;
}

export interface HouseInteriorHandle {
  group: THREE.Group;
  spawnPos: { x: number; z: number; rotY: number };
  exitDoorPos: { x: number; z: number };
  seats: InteriorSeat[];
  setHomeTheme: (home: HomeCatalogItem, ownerName: string) => void;
  applyDesign: (design: HomeInteriorDesign) => void;
  dispose: () => void;
}

function buildDecorPiece(
  kind: InteriorDecorKind,
  mats: {
    gold: THREE.Material;
    darkWood: THREE.Material;
    marble: THREE.Material;
    sofa: THREE.Material;
    accent: THREE.Material;
    chrome: THREE.Material;
    leaf: THREE.Material;
  },
  geos: THREE.BufferGeometry[],
  localMats: THREE.Material[],
): THREE.Group {
  const g = new THREE.Group();
  const tg = <T extends THREE.BufferGeometry>(geo: T): T => {
    geos.push(geo);
    return geo;
  };
  const tm = <T extends THREE.Material>(mat: T): T => {
    localMats.push(mat);
    return mat;
  };

  switch (kind) {
    case 'grand-piano': {
      const ebony = tm(new THREE.MeshPhysicalMaterial({ color: '#09090b', roughness: 0.08, clearcoat: 1.0 }));
      const ivory = tm(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 }));
      const body = new THREE.Mesh(tg(new THREE.BoxGeometry(1.7, 0.28, 2.2)), ebony);
      body.position.set(0, 0.78, 0);
      const tail = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.78, 0.78, 0.28, 24)), ebony);
      tail.position.set(0, 0.78, -0.78);
      const lid = new THREE.Mesh(tg(new THREE.BoxGeometry(1.65, 0.05, 2.0)), ebony);
      lid.position.set(-0.22, 1.24, -0.25);
      lid.rotation.z = 0.42;
      const keys = new THREE.Mesh(tg(new THREE.BoxGeometry(1.52, 0.06, 0.28)), ivory);
      keys.position.set(0, 0.88, 1.04);
      const bench = new THREE.Mesh(tg(new THREE.BoxGeometry(1.05, 0.48, 0.44)), ebony);
      bench.position.set(0, 0.24, 1.56);
      g.add(body, tail, lid, keys, bench);
      for (const [lx, lz] of [[-0.72, 0.9], [0.72, 0.9], [0, -1.25]]) {
        const leg = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.06, 0.04, 0.72, 10)), ebony);
        leg.position.set(lx, 0.36, lz);
        g.add(leg);
      }
      break;
    }

    case 'indoor-pool': {
      const waterMat = tm(
        new THREE.MeshPhysicalMaterial({
          color: '#06b6d4',
          emissive: '#0891b2',
          emissiveIntensity: 0.22,
          roughness: 0.06,
          clearcoat: 1.0,
        }),
      );
      const rim = new THREE.Mesh(tg(new THREE.BoxGeometry(3.8, 0.42, 2.8)), mats.marble);
      rim.position.y = 0.21;
      const water = new THREE.Mesh(tg(new THREE.BoxGeometry(3.35, 0.36, 2.35)), waterMat);
      water.position.y = 0.26;
      const rail1 = new THREE.Mesh(tg(new THREE.TorusGeometry(0.28, 0.03, 8, 18, Math.PI)), mats.gold);
      rail1.position.set(1.55, 0.56, -0.35);
      const rail2 = rail1.clone();
      rail2.position.z = 0.35;
      g.add(rim, water, rail1, rail2);
      break;
    }

    case 'cinema-wall': {
      const spkMat = tm(new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.35, metalness: 0.4 }));
      const glow = tm(new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.9 }));
      const backboard = new THREE.Mesh(tg(new THREE.BoxGeometry(0.22, 3.1, 4.4)), mats.darkWood);
      backboard.position.set(0, 1.55, 0);
      const screen = new THREE.Mesh(tg(new THREE.BoxGeometry(0.08, 2.1, 3.6)), glow);
      screen.position.set(0.14, 1.75, 0);
      g.add(backboard, screen);
      for (const sz of [-2.0, 2.0]) {
        const tower = new THREE.Mesh(tg(new THREE.BoxGeometry(0.45, 1.55, 0.48)), spkMat);
        tower.position.set(0.22, 0.78, sz);
        const cone = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 16)), mats.gold);
        cone.rotation.z = Math.PI / 2;
        cone.position.set(0.45, 1.0, sz);
        g.add(tower, cone);
      }
      break;
    }

    case 'billiard-table': {
      const felt = tm(new THREE.MeshStandardMaterial({ color: '#047857', roughness: 0.85 }));
      const bed = new THREE.Mesh(tg(new THREE.BoxGeometry(2.6, 0.14, 1.45)), mats.darkWood);
      bed.position.y = 0.78;
      const surface = new THREE.Mesh(tg(new THREE.BoxGeometry(2.36, 0.05, 1.22)), felt);
      surface.position.y = 0.86;
      g.add(bed, surface);
      for (const [lx, lz] of [[-1.1, -0.55], [1.1, -0.55], [-1.1, 0.55], [1.1, 0.55]]) {
        const leg = new THREE.Mesh(tg(new THREE.BoxGeometry(0.14, 0.74, 0.14)), mats.darkWood);
        leg.position.set(lx, 0.37, lz);
        g.add(leg);
      }
      const ball = new THREE.Mesh(tg(new THREE.SphereGeometry(0.05, 10, 8)), mats.gold);
      ball.position.set(0.35, 0.92, 0);
      g.add(ball);
      break;
    }

    case 'home-bar': {
      const amberGlow = tm(new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 0.75 }));
      const counter = new THREE.Mesh(tg(new THREE.BoxGeometry(3.2, 1.05, 0.85)), mats.darkWood);
      counter.position.set(0, 0.525, 0);
      const top = new THREE.Mesh(tg(new THREE.BoxGeometry(3.38, 0.08, 1.02)), mats.marble);
      top.position.set(0, 1.06, 0);
      const strip = new THREE.Mesh(tg(new THREE.BoxGeometry(3.1, 0.06, 0.04)), amberGlow);
      strip.position.set(0, 0.94, 0.44);
      g.add(counter, top, strip);
      for (const bx of [-0.9, -0.3, 0.3, 0.9]) {
        const bottle = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 10)), amberGlow);
        bottle.position.set(bx, 1.27, -0.15);
        g.add(bottle);
      }
      break;
    }

    case 'marble-fireplace': {
      const ember = tm(
        new THREE.MeshStandardMaterial({
          color: '#fb923c',
          emissive: '#ea580c',
          emissiveIntensity: 1.8,
          roughness: 0.2,
        }),
      );
      const hearth = new THREE.Mesh(tg(new THREE.BoxGeometry(0.95, 3.4, 2.5)), mats.marble);
      hearth.position.y = 1.7;
      const firebox = new THREE.Mesh(
        tg(new THREE.BoxGeometry(0.55, 0.95, 1.6)),
        tm(new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.9 })),
      );
      firebox.position.set(0.24, 0.62, 0);
      const flame = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.14, 0.9, 6, 12)), ember);
      flame.rotation.x = Math.PI / 2;
      flame.position.set(0.32, 0.45, 0);
      g.add(hearth, firebox, flame);
      break;
    }

    case 'modern-sculpture': {
      const plinth = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.45, 0.5, 1.05, 20)), mats.marble);
      plinth.position.y = 0.525;
      const knot = new THREE.Mesh(tg(new THREE.TorusKnotGeometry(0.36, 0.095, 64, 14)), mats.gold);
      knot.position.y = 1.56;
      g.add(plinth, knot);
      break;
    }

    case 'work-studio': {
      const screenGlow = tm(new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.65 }));
      const desk = new THREE.Mesh(tg(new THREE.BoxGeometry(2.2, 0.08, 0.95)), mats.darkWood);
      desk.position.y = 0.78;
      for (const lx of [-0.95, 0.95]) {
        const leg = new THREE.Mesh(tg(new THREE.BoxGeometry(0.08, 0.76, 0.82)), mats.chrome);
        leg.position.set(lx, 0.38, 0);
        g.add(leg);
      }
      const mon = new THREE.Mesh(tg(new THREE.BoxGeometry(1.45, 0.58, 0.06)), screenGlow);
      mon.position.set(0, 1.24, -0.25);
      const chair = new THREE.Mesh(tg(new THREE.BoxGeometry(0.62, 0.95, 0.62)), mats.sofa);
      chair.position.set(0, 0.55, 0.85);
      g.add(desk, mon, chair);
      break;
    }

    case 'gym-treadmill': {
      const metal = tm(new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.3 }));
      const deck = new THREE.Mesh(tg(new THREE.BoxGeometry(0.95, 0.16, 2.05)), metal);
      deck.position.y = 0.12;
      const postL = new THREE.Mesh(tg(new THREE.BoxGeometry(0.08, 1.25, 0.12)), metal);
      postL.position.set(-0.42, 0.7, -0.82);
      const postR = postL.clone();
      postR.position.x = 0.42;
      const consoleBox = new THREE.Mesh(tg(new THREE.BoxGeometry(0.92, 0.25, 0.34)), mats.accent);
      consoleBox.position.set(0, 1.32, -0.78);
      consoleBox.rotation.x = 0.3;
      const rack = new THREE.Mesh(tg(new THREE.BoxGeometry(1.1, 0.78, 0.42)), metal);
      rack.position.set(1.25, 0.39, -0.3);
      g.add(deck, postL, postR, consoleBox, rack);
      break;
    }

    case 'olive-tree': {
      const pot = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.45, 0.32, 0.72, 16)), mats.marble);
      pot.position.y = 0.36;
      const trunk = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.08, 0.13, 1.45, 10)), mats.darkWood);
      trunk.position.y = 1.25;
      const crown1 = new THREE.Mesh(tg(new THREE.SphereGeometry(0.75, 14, 12)), mats.leaf);
      crown1.position.set(0, 2.2, 0);
      const crown2 = new THREE.Mesh(tg(new THREE.SphereGeometry(0.55, 12, 10)), mats.leaf);
      crown2.position.set(0.36, 1.95, 0.22);
      g.add(pot, trunk, crown1, crown2);
      break;
    }

    case 'royal-dining': {
      const table = new THREE.Mesh(tg(new THREE.BoxGeometry(3.1, 0.09, 1.35)), mats.marble);
      table.position.y = 0.78;
      const ped1 = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.22, 0.28, 0.74, 14)), mats.gold);
      ped1.position.set(-0.85, 0.37, 0);
      const ped2 = ped1.clone();
      ped2.position.x = 0.85;
      g.add(table, ped1, ped2);
      for (const cx of [-0.95, 0, 0.95]) {
        for (const cz of [-0.95, 0.95]) {
          const seat = new THREE.Mesh(tg(new THREE.BoxGeometry(0.52, 0.46, 0.5)), mats.sofa);
          seat.position.set(cx, 0.23, cz);
          const back = new THREE.Mesh(tg(new THREE.BoxGeometry(0.52, 0.56, 0.1)), mats.accent);
          back.position.set(cx, 0.68, cz + (cz > 0 ? 0.2 : -0.2));
          g.add(seat, back);
        }
      }
      break;
    }
  }

  return g;
}

export function buildHouseInteriorStage(
  scene: THREE.Scene,
  maxAniso: number,
): HouseInteriorHandle {
  const group = new THREE.Group();
  group.position.set(INTERIOR_ORIGIN_X, 0, INTERIOR_ORIGIN_Z);
  group.visible = false;
  scene.add(group);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];

  const tg = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const tm = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  const marbleTex = createMarbleFloorTexture(maxAniso);
  const woodTex = createWoodFloorTexture(maxAniso);
  const wallPlasterTex = createTravertineWallTexture('#f8fafc', '#e2e8f0', maxAniso);
  const featureWoodTex = createWoodCladdingTexture(maxAniso);
  texs.push(marbleTex, woodTex, wallPlasterTex, featureWoodTex);

  const floorMat = tm(new THREE.MeshStandardMaterial({ map: marbleTex, color: '#f8fafc', roughness: 0.22, metalness: 0.08 }));
  const woodMat = tm(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 }));
  const wallMat = tm(new THREE.MeshStandardMaterial({ map: wallPlasterTex, color: '#f1f5f9', roughness: 0.85 }));
  const ceilingMat = tm(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }));
  const darkWoodMat = tm(new THREE.MeshStandardMaterial({ map: featureWoodTex, color: '#5c3a21', roughness: 0.52 }));
  const sofaMat = tm(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.82 }));
  const accentMat = tm(new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.45 }));
  const goldMat = tm(new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.88, roughness: 0.2 }));
  const chromeMat = tm(new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.92, roughness: 0.14 }));
  const leafMat = tm(new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.7 }));
  const windowSkyMat = tm(new THREE.MeshBasicMaterial({ color: '#7dd3fc' }));
  const chandGlowMat = tm(new THREE.MeshBasicMaterial({ color: '#fef9c3' }));
  const glassMat = tm(
    new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.42,
    }),
  );

  // Main floor
  const floor = new THREE.Mesh(tg(new THREE.BoxGeometry(22, 0.3, 18)), floorMat);
  floor.position.y = -0.15;
  floor.receiveShadow = true;
  group.add(floor);

  // Bedroom hardwood zone (East wing)
  const bedFloor = new THREE.Mesh(tg(new THREE.BoxGeometry(7.6, 0.04, 11.2)), woodMat);
  bedFloor.position.set(6.8, 0.02, -2.5);
  group.add(bedFloor);

  // Walls (High 4.8m ceiling) + Baseboard Skirting & Crown Moldings
  const backWall = new THREE.Mesh(tg(new THREE.BoxGeometry(22, 4.8, 0.35)), wallMat);
  backWall.position.set(0, 2.4, -8.8);
  const leftWall = new THREE.Mesh(tg(new THREE.BoxGeometry(0.35, 4.8, 18)), wallMat);
  leftWall.position.set(-11, 2.4, 0);
  const rightWall = new THREE.Mesh(tg(new THREE.BoxGeometry(0.35, 4.8, 18)), wallMat);
  rightWall.position.set(11, 2.4, 0);

  const frontL = new THREE.Mesh(tg(new THREE.BoxGeometry(8.2, 4.8, 0.35)), wallMat);
  frontL.position.set(-6.9, 2.4, 8.8);
  const frontR = frontL.clone();
  frontR.position.x = 6.9;
  const frontTop = new THREE.Mesh(tg(new THREE.BoxGeometry(5.8, 1.5, 0.35)), wallMat);
  frontTop.position.set(0, 4.05, 8.8);
  group.add(backWall, leftWall, rightWall, frontL, frontR, frontTop);

  // Skirting Baseboards & Ceiling Crown Moldings
  for (const [bx, bz, bw, bd] of [
    [0, -8.6, 21.8, 0.08],
    [-10.8, 0, 0.08, 17.6],
    [10.8, 0, 0.08, 17.6],
  ] as Array<[number, number, number, number]>) {
    const skirt = new THREE.Mesh(tg(new THREE.BoxGeometry(bw, 0.22, bd)), darkWoodMat);
    skirt.position.set(bx, 0.11, bz);
    const crown = new THREE.Mesh(tg(new THREE.BoxGeometry(bw, 0.18, bd)), ceilingMat);
    crown.position.set(bx, 4.7, bz);
    group.add(skirt, crown);
  }

  // Panoramic Window Frame with Vertical Aluminum Mullions
  const windowFrame = new THREE.Mesh(tg(new THREE.BoxGeometry(9.4, 2.9, 0.42)), darkWoodMat);
  windowFrame.position.set(-2.5, 2.5, -8.78);
  const windowSky = new THREE.Mesh(tg(new THREE.PlaneGeometry(8.9, 2.48)), windowSkyMat);
  windowSky.position.set(-2.5, 2.5, -8.56);
  group.add(windowFrame, windowSky);
  for (const mx of [-5.5, -2.5, 0.5]) {
    const mul = new THREE.Mesh(tg(new THREE.BoxGeometry(0.1, 2.52, 0.12)), darkWoodMat);
    mul.position.set(mx, 2.5, -8.54);
    group.add(mul);
  }

  const ceiling = new THREE.Mesh(tg(new THREE.BoxGeometry(22.4, 0.25, 18.4)), ceilingMat);
  ceiling.position.y = 4.9;
  group.add(ceiling);

  // Architectural Coffered Ceiling Beams
  for (const cx of [-6.5, 0, 6.5]) {
    const beam = new THREE.Mesh(tg(new THREE.BoxGeometry(0.32, 0.22, 17.6)), darkWoodMat);
    beam.position.set(cx, 4.72, 0);
    group.add(beam);
  }

  const warmLight1 = new THREE.PointLight('#fff3d6', 28, 28, 1.4);
  warmLight1.position.set(-4, 4.1, 0);
  const warmLight2 = new THREE.PointLight('#fff3d6', 22, 24, 1.4);
  warmLight2.position.set(6, 4.1, -2);
  group.add(warmLight1, warmLight2);

  // Chandelier
  const chandRod = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8)), goldMat);
  chandRod.position.set(-3.5, 4.35, -0.8);
  const chandRing = new THREE.Mesh(tg(new THREE.TorusGeometry(0.95, 0.045, 10, 28)), goldMat);
  chandRing.rotation.x = Math.PI / 2;
  chandRing.position.set(-3.5, 3.85, -0.8);
  const chandGlow = new THREE.Mesh(tg(new THREE.TorusGeometry(0.92, 0.025, 8, 28)), chandGlowMat);
  chandGlow.rotation.x = Math.PI / 2;
  chandGlow.position.set(-3.5, 3.82, -0.8);
  group.add(chandRod, chandRing, chandGlow);

  // === LIVING ROOM (West side) ===
  const rug = new THREE.Mesh(tg(new THREE.BoxGeometry(6.6, 0.03, 4.8)), accentMat);
  rug.position.set(-4.2, 0.02, -0.6);
  group.add(rug);

  const sofaBase1 = new THREE.Mesh(tg(new THREE.BoxGeometry(4.4, 0.5, 1.1)), sofaMat);
  sofaBase1.position.set(-4.2, 0.25, -2.2);
  const sofaBack1 = new THREE.Mesh(tg(new THREE.BoxGeometry(4.4, 0.65, 0.24)), sofaMat);
  sofaBack1.position.set(-4.2, 0.68, -2.65);
  const sofaBase2 = new THREE.Mesh(tg(new THREE.BoxGeometry(1.1, 0.5, 2.8)), sofaMat);
  sofaBase2.position.set(-6.05, 0.25, -0.8);
  const sofaBack2 = new THREE.Mesh(tg(new THREE.BoxGeometry(0.24, 0.65, 2.8)), sofaMat);
  sofaBack2.position.set(-6.5, 0.68, -0.8);
  group.add(sofaBase1, sofaBack1, sofaBase2, sofaBack2);

  for (const px of [-5.2, -4.2, -3.1]) {
    const pillow = new THREE.Mesh(tg(new THREE.BoxGeometry(0.42, 0.32, 0.16)), accentMat);
    pillow.position.set(px, 0.64, -2.42);
    pillow.rotation.z = (px % 2) * 0.1;
    group.add(pillow);
  }

  const ctTop = new THREE.Mesh(tg(new THREE.BoxGeometry(2.1, 0.08, 1.15)), glassMat);
  ctTop.position.set(-4.0, 0.44, -0.4);
  const ctBase = new THREE.Mesh(tg(new THREE.BoxGeometry(1.6, 0.36, 0.72)), goldMat);
  ctBase.position.set(-4.0, 0.2, -0.4);
  group.add(ctTop, ctBase);

  const tvConsole = new THREE.Mesh(tg(new THREE.BoxGeometry(3.8, 0.48, 0.65)), darkWoodMat);
  tvConsole.position.set(-4.0, 0.28, 2.4);
  const tvFrame = new THREE.Mesh(
    tg(new THREE.BoxGeometry(3.1, 1.72, 0.08)),
    tm(new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.2, metalness: 0.5 })),
  );
  tvFrame.position.set(-4.0, 1.55, 2.45);
  const tvScreen = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(2.96, 1.58)),
    tm(new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0284c7', emissiveIntensity: 0.55, roughness: 0.1 })),
  );
  tvScreen.rotation.y = Math.PI;
  tvScreen.position.set(-4.0, 1.55, 2.4);
  group.add(tvConsole, tvFrame, tvScreen);

  // === MODERN KITCHEN ISLAND (North-Center) ===
  const island = new THREE.Mesh(tg(new THREE.BoxGeometry(3.6, 0.95, 1.2)), darkWoodMat);
  island.position.set(1.2, 0.475, -5.2);
  const islandTop = new THREE.Mesh(tg(new THREE.BoxGeometry(3.8, 0.08, 1.38)), floorMat);
  islandTop.position.set(1.2, 0.98, -5.2);
  group.add(island, islandTop);

  for (const sx of [0.1, 1.2, 2.3]) {
    const leg = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.05, 0.16, 0.65, 10)), goldMat);
    leg.position.set(sx, 0.325, -4.1);
    const pad = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 14)), sofaMat);
    pad.position.set(sx, 0.68, -4.1);
    group.add(leg, pad);
  }

  const fridge = new THREE.Mesh(
    tg(new THREE.BoxGeometry(1.15, 2.35, 0.85)),
    tm(new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.78, roughness: 0.22 })),
  );
  fridge.position.set(3.2, 1.175, -8.1);
  group.add(fridge);

  // === MASTER BEDROOM SUITE (East wing) ===
  const divider = new THREE.Mesh(tg(new THREE.BoxGeometry(0.22, 3.6, 5.4)), darkWoodMat);
  divider.position.set(3.3, 1.8, -1.6);
  group.add(divider);

  const bedFrame = new THREE.Mesh(tg(new THREE.BoxGeometry(2.8, 0.42, 3.1)), darkWoodMat);
  bedFrame.position.set(7.4, 0.21, -3.5);
  const mattress = new THREE.Mesh(
    tg(new THREE.BoxGeometry(2.58, 0.34, 2.86)),
    tm(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.9 })),
  );
  mattress.position.set(7.4, 0.56, -3.5);
  const blanket = new THREE.Mesh(tg(new THREE.BoxGeometry(2.64, 0.12, 1.85)), accentMat);
  blanket.position.set(7.4, 0.72, -2.95);
  const headboard = new THREE.Mesh(tg(new THREE.BoxGeometry(3.05, 1.45, 0.2)), sofaMat);
  headboard.position.set(7.4, 0.92, -5.05);
  group.add(bedFrame, mattress, blanket, headboard);

  // Indoor potted palms
  const potMat = tm(new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 }));
  for (const [px, pz] of [
    [-9.5, -7.2],
    [9.4, -7.2],
    [-9.5, 6.8],
    [9.4, 6.8],
  ] as Array<[number, number]>) {
    const pot = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.36, 0.26, 0.65, 12)), potMat);
    pot.position.set(px, 0.325, pz);
    const bush = new THREE.Mesh(tg(new THREE.DodecahedronGeometry(0.68, 1)), leafMat);
    bush.position.set(px, 1.25, pz);
    group.add(pot, bush);
  }

  // Residence Plaque above entry door
  const initSignTex = createSignboardTexture('Luxury Residence', 'Welcome Home', '#0f172a', '#10b981');
  texs.push(initSignTex);
  const signMat = tm(new THREE.MeshBasicMaterial({ map: initSignTex }));
  const signMesh = new THREE.Mesh(tg(new THREE.PlaneGeometry(3.8, 1.05)), signMat);
  signMesh.rotation.y = Math.PI;
  signMesh.position.set(0, 3.85, 8.58);
  group.add(signMesh);

  const door = new THREE.Mesh(tg(new THREE.BoxGeometry(2.4, 2.9, 0.16)), darkWoodMat);
  door.position.set(0, 1.45, 8.75);
  const exitMat = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(2.6, 1.3)),
    tm(new THREE.MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.55 })),
  );
  exitMat.rotation.x = -Math.PI / 2;
  exitMat.position.set(0, 0.03, 7.6);
  group.add(door, exitMat);

  // Dynamic Custom Furniture & Decor Container
  const customDecorGroup = new THREE.Group();
  group.add(customDecorGroup);
  let decorGeos: THREE.BufferGeometry[] = [];
  let decorMats: THREE.Material[] = [];

  const clearCustomDecor = () => {
    while (customDecorGroup.children.length > 0) {
      customDecorGroup.remove(customDecorGroup.children[0]);
    }
    decorGeos.forEach((g) => g.dispose());
    decorMats.forEach((m) => m.dispose());
    decorGeos = [];
    decorMats = [];
  };

  const applyDesign = (design: HomeInteriorDesign) => {
    wallMat.color.set(design.wallColor || '#f1f5f9');
    accentMat.color.set(design.accentColor || '#10b981');
    sofaMat.color.set(design.sofaColor || '#334155');

    // Floor surface switching
    if (design.floorStyle === 'oak' || design.floorStyle === 'dark-walnut') {
      floorMat.map = woodTex;
      floorMat.color.set(design.floorStyle === 'oak' ? '#d4a373' : '#5c3a21');
      floorMat.roughness = 0.5;
      floorMat.metalness = 0.04;
    } else if (design.floorStyle === 'travertine') {
      floorMat.map = marbleTex;
      floorMat.color.set('#e5d5be');
      floorMat.roughness = 0.35;
      floorMat.metalness = 0.05;
    } else if (design.floorStyle === 'onyx') {
      floorMat.map = marbleTex;
      floorMat.color.set('#334155');
      floorMat.roughness = 0.14;
      floorMat.metalness = 0.25;
    } else {
      floorMat.map = marbleTex;
      floorMat.color.set('#ffffff');
      floorMat.roughness = 0.22;
      floorMat.metalness = 0.08;
    }
    floorMat.needsUpdate = true;

    // Lighting Mood & Panoramic Window Sky
    const mood =
      INTERIOR_LIGHT_OPTIONS.find((m) => m.id === design.lightingMood) || INTERIOR_LIGHT_OPTIONS[0];
    warmLight1.color.set(mood.color);
    warmLight1.intensity = mood.intensity;
    warmLight2.color.set(mood.color);
    warmLight2.intensity = mood.intensity * 0.8;
    chandGlowMat.color.set(mood.color);
    windowSkyMat.color.set(mood.sky);

    // Rebuild placed 3D decor pieces
    clearCustomDecor();
    for (const item of design.items || []) {
      const piece = buildDecorPiece(
        item.kind,
        {
          gold: goldMat,
          darkWood: darkWoodMat,
          marble: floorMat,
          sofa: sofaMat,
          accent: accentMat,
          chrome: chromeMat,
          leaf: leafMat,
        },
        decorGeos,
        decorMats,
      );
      piece.position.set(
        THREE.MathUtils.clamp(item.x, -9.8, 9.8),
        0,
        THREE.MathUtils.clamp(item.z, -7.8, 7.8),
      );
      piece.rotation.y = item.rotY || 0;
      customDecorGroup.add(piece);
    }
  };

  applyDesign(DEFAULT_HOME_INTERIOR);

  const seats: InteriorSeat[] = [
    {
      id: 'interior-sofa-1',
      x: INTERIOR_ORIGIN_X - 4.2,
      y: 0.38,
      z: INTERIOR_ORIGIN_Z - 2.0,
      rotY: 0,
      label: 'Living Room Sofa',
    },
    {
      id: 'interior-sofa-2',
      x: INTERIOR_ORIGIN_X - 5.8,
      y: 0.38,
      z: INTERIOR_ORIGIN_Z - 0.8,
      rotY: Math.PI * 0.5,
      label: 'Sectional Lounge',
    },
    {
      id: 'interior-stool-1',
      x: INTERIOR_ORIGIN_X + 1.2,
      y: 0.54,
      z: INTERIOR_ORIGIN_Z - 4.1,
      rotY: Math.PI,
      label: 'Kitchen Bar Stool',
    },
    {
      id: 'interior-bed',
      x: INTERIOR_ORIGIN_X + 7.4,
      y: 0.58,
      z: INTERIOR_ORIGIN_Z - 3.3,
      rotY: 0,
      label: 'Master King Bed',
    },
  ];

  const setHomeTheme = (home: HomeCatalogItem, ownerName: string) => {
    accentMat.color.set(home.interiorAccent);
    const nextTex = createSignboardTexture(
      home.name,
      `Residence of ${ownerName} · ${home.bedrooms} Bed`,
      '#0f172a',
      home.interiorAccent,
    );
    const old = signMat.map;
    signMat.map = nextTex;
    signMat.needsUpdate = true;
    old?.dispose();
  };

  return {
    group,
    spawnPos: {
      x: INTERIOR_ORIGIN_X,
      z: INTERIOR_ORIGIN_Z + 6.2,
      rotY: Math.PI,
    },
    exitDoorPos: {
      x: INTERIOR_ORIGIN_X,
      z: INTERIOR_ORIGIN_Z + 7.6,
    },
    seats,
    setHomeTheme,
    applyDesign,
    dispose: () => {
      clearCustomDecor();
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
      if (signMat.map) signMat.map.dispose();
    },
  };
}
