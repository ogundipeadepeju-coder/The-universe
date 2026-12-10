import * as THREE from 'three';
import {
  HOME_CATALOG,
  LAND_CATALOG,
  type HomeId,
  type LandId,
  type TimeOfDay,
  type WildAnimalSpecies,
  type WorldInteractiveState,
} from '../shared/types.ts';
import {
  createAnkaraTexture,
  createAsphaltRoadTexture,
  createBrickWallTexture,
  createCityGrassTexture,
  createCompoundPaverTexture,
  createContactShadowTexture,
  createCourtTexture,
  createDealershipFacadeTexture,
  createForestGrassTexture,
  createLawnGrassTexture,
  createMarbleFloorTexture,
  createPlazaTileTexture,
  createRoofShingleTexture,
  createSignboardTexture,
  createSkyDomeTexture,
  createSkyscraperWindowTexture,
  createTravertineWallTexture,
  createVillageEarthTexture,
  createWoodCladdingTexture,
} from './ProceduralTextures.ts';
import { createVehicleMesh } from './VehicleBuilder.ts';
import {
  animateAnimalRig,
  createPetCompanionRig,
  createWildAnimalRig,
  type AnimalRig,
} from './AnimalBuilder.ts';
import {
  buildContinentExpansion,
  type ContinentHandle,
} from './ContinentExpansion.ts';

export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface SeatSpot {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  label: string;
}

export interface HomeDoorSpot {
  homeId: HomeId;
  x: number;
  z: number;
  exitX: number;
  exitZ: number;
  exitRotY: number;
}

interface RoamingAnimal {
  rig: AnimalRig;
  species: WildAnimalSpecies;
  homeX: number;
  homeZ: number;
  targetX: number;
  targetZ: number;
  speed: number;
  waitTimer: number;
}

export interface WorldHandles {
  obstacles: ObstacleBox[];
  seats: SeatSpot[];
  homeDoors: HomeDoorSpot[];
  clickableGround: THREE.Mesh;
  basketballMesh: THREE.Mesh;
  hoopPos: THREE.Vector3;
  missionBeacon: THREE.Group;
  continent: ContinentHandle;
  updateHomeSigns: (owners: WorldInteractiveState['homeOwners']) => void;
  updateLandSigns: (owners: WorldInteractiveState['landOwners']) => void;
  updateWorld: (dt: number, elapsed: number, timeOfDay: TimeOfDay) => void;
  dispose: () => void;
}

export const WORLD_BOUND = 1170;
export const COURT_CENTER_X = 32;
export const COURT_CENTER_Z = -34;
export const HOOP_X = 32;
export const HOOP_Y = 3.05;
export const HOOP_Z = -40.6;

export function buildPlazaWorld(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
): WorldHandles {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const obstacles: ObstacleBox[] = [];
  const seats: SeatSpot[] = [];
  const homeDoors: HomeDoorSpot[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const extraDisposers: Array<() => void> = [];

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

  const addBoxObstacle = (cx: number, cz: number, w: number, d: number) => {
    obstacles.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
    });
  };

  // === LIGHTING & ATMOSPHERIC SKY DOME ===
  scene.background = new THREE.Color('#a6d8f5');
  scene.fog = new THREE.Fog('#a6d8f5', 650, 2600);

  const skyTexMorning = tt(createSkyDomeTexture('morning'));
  const skyTexGolden = tt(createSkyDomeTexture('golden'));
  const skyTexNight = tt(createSkyDomeTexture('night'));
  const skyDomeMat = tm(
    new THREE.MeshBasicMaterial({
      map: skyTexMorning,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }),
  );
  const skyDome = new THREE.Mesh(tg(new THREE.SphereGeometry(2800, 32, 20)), skyDomeMat);
  scene.add(skyDome);

  const hemiLight = new THREE.HemisphereLight('#e0f2fe', '#4b6b4f', 1.1);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#fff5de', 2.35);
  sunLight.position.set(110, 140, 85);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.left = -165;
    sunLight.shadow.camera.right = 165;
    sunLight.shadow.camera.top = 165;
    sunLight.shadow.camera.bottom = -165;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 420;
    sunLight.shadow.bias = -0.00045;
    sunLight.shadow.normalBias = 0.02;
    sunLight.shadow.radius = 3;
  }
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight('#bae6fd', 0.6);
  rimLight.position.set(-90, 58, -95);
  scene.add(rimLight);

  // Shared textures
  const shadowTex = tt(createContactShadowTexture());
  const cityGrassTex = tt(createCityGrassTexture(maxAniso));
  const forestGrassTex = tt(createForestGrassTexture(maxAniso));
  const plazaTex = tt(createPlazaTileTexture(maxAniso));
  const villageEarthTex = tt(createVillageEarthTexture(maxAniso));
  const compoundPaverTex = tt(createCompoundPaverTexture(maxAniso));
  const lawnGrassTex = tt(createLawnGrassTexture(maxAniso));
  const courtTex = tt(createCourtTexture(maxAniso));
  const roadTexLong = tt(createAsphaltRoadTexture(maxAniso, 1, 24));
  const roadTexCross = tt(createAsphaltRoadTexture(maxAniso, 1, 24));
  const ankaraTex = tt(createAnkaraTexture('#b91c1c', '#f59e0b'));
  const towerTexBlue = tt(createSkyscraperWindowTexture('#1e3a5f', '#fde68a', maxAniso));
  const towerTexSlate = tt(createSkyscraperWindowTexture('#1e293b', '#e0f2fe', maxAniso));
  const towerTexTeal = tt(createSkyscraperWindowTexture('#134e4a', '#fef08a', maxAniso));
  const travertineTex = tt(createTravertineWallTexture('#efe9de', '#c5bca9', maxAniso));
  const stuccoTex = tt(createTravertineWallTexture('#f8fafc', '#cbd5e1', maxAniso));
  const brickTex = tt(createBrickWallTexture('#85432e', '#cbd5e1', maxAniso));
  const roofSlateTex = tt(createRoofShingleTexture('#1e293b', maxAniso));
  const roofClayTex = tt(createRoofShingleTexture('#7c2d12', maxAniso));
  const woodCladTex = tt(createWoodCladdingTexture(maxAniso));
  const dealershipTex = tt(createDealershipFacadeTexture('#f59e0b', maxAniso));
  const lobbyMarbleTex = tt(createMarbleFloorTexture(maxAniso));

  // === 1. VAST 2400x2400 CONTINENT TERRAIN & SURROUNDING EKO OCEAN ===
  const oceanMat = tm(
    new THREE.MeshPhysicalMaterial({
      color: '#0284c7',
      roughness: 0.14,
      metalness: 0.2,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    }),
  );
  const ocean = new THREE.Mesh(tg(new THREE.PlaneGeometry(5600, 5600)), oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.65;
  scene.add(ocean);

  // Massive continent land mass (2400m x 2400m playable!)
  cityGrassTex.repeat.set(120, 120);
  const mainTerrain = new THREE.Mesh(
    tg(new THREE.BoxGeometry(2400, 0.7, 2400)),
    tm(new THREE.MeshStandardMaterial({ map: cityGrassTex, roughness: 0.92 })),
  );
  mainTerrain.position.y = -0.35;
  mainTerrain.receiveShadow = true;
  scene.add(mainTerrain);

  // Invisible flat clickable ground plane for walk raycasting
  const clickableGround = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(4800, 4800)),
    tm(new THREE.MeshBasicMaterial({ visible: false })),
  );
  clickableGround.rotation.x = -Math.PI / 2;
  clickableGround.position.y = 0.01;
  scene.add(clickableGround);

  // === 2. MULTI-LANE ASPHALT HIGHWAY RING & GRAND BOULEVARDS ===
  const roadMat = tm(new THREE.MeshStandardMaterial({ map: roadTexLong, roughness: 0.85 }));
  const roadCrossMat = tm(new THREE.MeshStandardMaterial({ map: roadTexCross, roughness: 0.85 }));
  const sidewalkMat = tm(new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.82 }));

  const addRoad = (cx: number, cz: number, w: number, l: number, rotate90 = false) => {
    const mesh = new THREE.Mesh(
      tg(new THREE.PlaneGeometry(rotate90 ? l : w, rotate90 ? w : l)),
      rotate90 ? roadCrossMat : roadMat,
    );
    mesh.rotation.x = -Math.PI / 2;
    if (rotate90) mesh.rotation.z = Math.PI / 2;
    mesh.position.set(cx, 0.03, cz);
    mesh.receiveShadow = true;
    scene.add(mesh);
  };

  // Central cross boulevards
  addRoad(0, 0, 13, 300, false); // North-South Grand Avenue
  addRoad(0, 0, 13, 300, true);  // East-West Marina Boulevard

  // Outer 4-way Highway Ring (for Bugatti / Lamborghini high-speed driving!)
  addRoad(0, -82, 12, 236, true);  // North Lagoon Highway
  addRoad(0, 82, 12, 236, true);   // South Marina Ring
  addRoad(82, 0, 12, 176, false);  // East Lekki Highway
  addRoad(-52, 0, 12, 176, false); // West Forest Border Highway

  // Highway intersection caps (prevent seam gaps)
  const capMat = tm(new THREE.MeshStandardMaterial({ color: '#262b33', roughness: 0.86 }));
  for (const ix of [-52, 0, 82]) {
    for (const iz of [-82, 0, 82]) {
      const cap = new THREE.Mesh(tg(new THREE.PlaneGeometry(14, 14)), capMat);
      cap.rotation.x = -Math.PI / 2;
      cap.position.set(ix, 0.035, iz);
      scene.add(cap);
    }
  }

  // === 3. CENTRAL VICTORIA ISLAND / EKO PLAZA & FREEDOM ARCH ===
  const plazaDeck = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(20, 21, 0.14, 32)),
    tm(new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.78 })),
  );
  plazaDeck.position.set(0, 0.07, 0);
  plazaDeck.receiveShadow = true;
  scene.add(plazaDeck);

  // Freedom Fountain in the exact center
  const fRimMat = tm(new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45 }));
  const fOuter = new THREE.Mesh(tg(new THREE.CylinderGeometry(4.2, 4.5, 0.65, 28)), fRimMat);
  fOuter.position.set(0, 0.38, 0);
  const fWater = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(3.75, 3.75, 0.12, 28)),
    tm(new THREE.MeshPhysicalMaterial({ color: '#38bdf8', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.82 })),
  );
  fWater.position.set(0, 0.68, 0);
  const fSpire = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(0.45, 0.85, 2.5, 16)),
    tm(new THREE.MeshStandardMaterial({ color: '#008751', metalness: 0.25, roughness: 0.35 })),
  );
  fSpire.position.set(0, 1.5, 0);
  const fSpray = new THREE.Mesh(
    tg(new THREE.ConeGeometry(1.1, 1.4, 16)),
    tm(new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.55 })),
  );
  fSpray.position.set(0, 2.75, 0);
  scene.add(fOuter, fWater, fSpire, fSpray);
  addBoxObstacle(0, 0, 7.6, 7.6);

  // Freedom Arch (North side of plaza)
  const archGreen = tm(new THREE.MeshStandardMaterial({ color: '#008751', roughness: 0.35, metalness: 0.25 }));
  const archGold = tm(new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.85, roughness: 0.22 }));
  const archMesh = new THREE.Mesh(tg(new THREE.TorusGeometry(9.2, 0.72, 12, 32, Math.PI)), archGreen);
  archMesh.position.set(0, 0.2, -16);
  const archTrim = new THREE.Mesh(tg(new THREE.TorusGeometry(9.2, 0.22, 8, 32, Math.PI)), archGold);
  archTrim.position.set(0, 0.2, -15.3);
  scene.add(archMesh, archTrim);

  // Plaza Benches
  const benchWood = tm(new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.68 }));
  const benchAngles = [0.65, 2.48, -0.65, -2.48];
  benchAngles.forEach((ang, i) => {
    const bx = Math.sin(ang) * 12.2;
    const bz = Math.cos(ang) * 12.2;
    const bg = new THREE.Group();
    bg.position.set(bx, 0.14, bz);
    bg.rotation.y = ang + Math.PI;
    const seatMesh = new THREE.Mesh(tg(new THREE.BoxGeometry(2.6, 0.16, 0.72)), benchWood);
    seatMesh.position.y = 0.45;
    const backMesh = new THREE.Mesh(tg(new THREE.BoxGeometry(2.6, 0.52, 0.12)), benchWood);
    backMesh.position.set(0, 0.76, -0.3);
    bg.add(seatMesh, backMesh);
    scene.add(bg);
    seats.push({ id: `plaza-bench-${i}`, x: bx, y: 0.36, z: bz, rotY: ang + Math.PI, label: 'Plaza Bench' });
  });

  // === 4. DOWNTOWN SKYSCRAPER SKYLINE (Realistic Stepped Curtain-Wall Towers) ===
  const towerTexList = [towerTexBlue, towerTexSlate, towerTexTeal];
  const towers: Array<[number, number, number, number, number, number]> = [
    [-26, -38, 14, 48, 14, 0],
    [-28, -62, 16, 62, 14, 1],
    [24, -60, 15, 56, 15, 2],
    [54, -56, 18, 70, 14, 0],
    [56, -18, 14, 42, 16, 1],
    [58, 52, 16, 52, 14, 2],
    [-26, 62, 15, 44, 14, 1],
    [28, 60, 16, 50, 15, 0],
    [-20, -112, 18, 64, 16, 2],
    [52, -114, 16, 54, 16, 1],
    [-34, 114, 16, 46, 14, 0],
    [62, 114, 18, 58, 16, 2],
  ];
  const graniteMat = tm(new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.42, metalness: 0.25 }));
  const mullionMat = tm(new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.82, roughness: 0.24 }));
  const hvacMat = tm(new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.55, roughness: 0.45 }));
  const crownGlowMat = tm(
    new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#059669', emissiveIntensity: 0.65, roughness: 0.2 }),
  );
  const lobbyGlassMat = tm(
    new THREE.MeshPhysicalMaterial({ color: '#0f172a', roughness: 0.06, metalness: 0.35, clearcoat: 1.0 }),
  );

  for (let idx = 0; idx < towers.length; idx++) {
    const [tx, tz, tw, th, td, texIdx] = towers[idx];
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, 0, tz);

    const tMat = tm(
      new THREE.MeshPhysicalMaterial({
        map: towerTexList[texIdx],
        roughness: 0.16,
        metalness: 0.52,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      }),
    );

    // 1. Stone / Granite Ground Podium & Recessed Glass Lobby
    const podiumH = 5.2;
    const podium = new THREE.Mesh(tg(new THREE.BoxGeometry(tw + 1.4, podiumH, td + 1.4)), graniteMat);
    podium.position.y = podiumH / 2;
    podium.castShadow = true;
    podium.receiveShadow = true;
    tGroup.add(podium);

    const lobbyGlass = new THREE.Mesh(tg(new THREE.BoxGeometry(tw * 0.72, 3.8, td + 1.56)), lobbyGlassMat);
    lobbyGlass.position.y = 2.0;
    tGroup.add(lobbyGlass);

    // Cantilevered Steel Entrance Canopy
    const canopy = new THREE.Mesh(tg(new THREE.BoxGeometry(tw * 0.52, 0.32, 3.2)), mullionMat);
    canopy.position.set(0, 4.1, td / 2 + 1.9);
    tGroup.add(canopy);

    // 2. Main Curtain-Wall Shaft (80% height) + Stepped Upper Executive Setback (20% height)
    const lowerH = th * 0.78;
    const upperH = th * 0.22;
    const body = new THREE.Mesh(tg(new THREE.BoxGeometry(tw, lowerH, td)), tMat);
    body.position.y = podiumH + lowerH / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    tGroup.add(body);

    const setback = new THREE.Mesh(tg(new THREE.BoxGeometry(tw * 0.82, upperH, td * 0.82)), tMat);
    setback.position.y = podiumH + lowerH + upperH / 2;
    setback.castShadow = true;
    tGroup.add(setback);

    // 3. Structural Corner Exoskeleton Fins & Mid-Height Ledge
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const fin = new THREE.Mesh(tg(new THREE.BoxGeometry(0.55, lowerH + 0.6, 0.55)), mullionMat);
        fin.position.set(sx * (tw / 2 + 0.08), podiumH + lowerH / 2, sz * (td / 2 + 0.08));
        tGroup.add(fin);
      }
    }
    const midBand = new THREE.Mesh(tg(new THREE.BoxGeometry(tw + 0.7, 0.65, td + 0.7)), graniteMat);
    midBand.position.y = podiumH + lowerH;
    tGroup.add(midBand);

    // 4. Rooftop Parapet, Mechanical Penthouse, HVAC Chillers & Communications Spire
    const topY = podiumH + th;
    const parapet = new THREE.Mesh(tg(new THREE.BoxGeometry(tw * 0.84, 0.9, td * 0.84)), graniteMat);
    parapet.position.y = topY + 0.45;
    const accentTrim = new THREE.Mesh(tg(new THREE.BoxGeometry(tw * 0.85, 0.28, td * 0.85)), crownGlowMat);
    accentTrim.position.y = topY + 0.92;
    const mechBox = new THREE.Mesh(tg(new THREE.BoxGeometry(tw * 0.42, 2.6, td * 0.42)), hvacMat);
    mechBox.position.y = topY + 1.8;
    const spire = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.08, 0.36, 9.5 + (idx % 3) * 3, 10)), mullionMat);
    spire.position.y = topY + 7.2;
    tGroup.add(parapet, accentTrim, mechBox, spire);

    scene.add(tGroup);
    addBoxObstacle(tx, tz, tw + 1.4, td + 1.4);
  }

  // === 5. NATIONAL CIVIC & ELECTION HALL (0, 0, 56) ===
  const civicGroup = new THREE.Group();
  civicGroup.position.set(0, 0, 56);
  const civicStone = tm(new THREE.MeshStandardMaterial({ map: travertineTex, roughness: 0.55 }));
  const civicSteps = new THREE.Mesh(tg(new THREE.BoxGeometry(28, 0.7, 19)), civicStone);
  civicSteps.position.set(0, 0.35, -0.5);
  const civicBase = new THREE.Mesh(tg(new THREE.BoxGeometry(26, 0.85, 16.5)), civicStone);
  civicBase.position.y = 1.05;
  const civicBody = new THREE.Mesh(tg(new THREE.BoxGeometry(22.5, 9.6, 12.2)), civicStone);
  civicBody.position.set(0, 6.2, 1.2);
  civicBody.castShadow = true;
  civicBody.receiveShadow = true;

  // Recessed Civic Glazing Bays between Classical Columns
  const civicGlass = new THREE.Mesh(tg(new THREE.BoxGeometry(19.2, 6.8, 12.45)), lobbyGlassMat);
  civicGlass.position.set(0, 6.0, 1.2);

  // Architectural Cornice, Entablature, Drum & Ribbed Golden Dome + Lantern
  const civicEntablature = new THREE.Mesh(tg(new THREE.BoxGeometry(25.4, 1.35, 15.6)), archGreen);
  civicEntablature.position.set(0, 11.6, 0.2);
  const civicTrim = new THREE.Mesh(tg(new THREE.BoxGeometry(26.0, 0.38, 16.2)), archGold);
  civicTrim.position.set(0, 12.35, 0.2);
  const civicDrum = new THREE.Mesh(tg(new THREE.CylinderGeometry(6.2, 6.5, 2.2, 24)), civicStone);
  civicDrum.position.set(0, 13.4, 1.2);
  const civicDome = new THREE.Mesh(
    tg(new THREE.SphereGeometry(5.9, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2)),
    archGold,
  );
  civicDome.position.set(0, 14.4, 1.2);
  const domeLantern = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.95, 1.1, 1.8, 12)), civicStone);
  domeLantern.position.set(0, 20.5, 1.2);
  const domeSpire = new THREE.Mesh(tg(new THREE.ConeGeometry(0.55, 2.4, 12)), archGold);
  domeSpire.position.set(0, 22.5, 1.2);
  civicGroup.add(civicSteps, civicBase, civicBody, civicGlass, civicEntablature, civicTrim, civicDrum, civicDome, domeLantern, domeSpire);

  for (let i = -3; i <= 3; i++) {
    const col = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.46, 0.56, 9.6, 16)), civicStone);
    col.position.set(i * 3.15, 6.2, -5.8);
    const colCap = new THREE.Mesh(tg(new THREE.BoxGeometry(1.35, 0.45, 1.35)), civicStone);
    colCap.position.set(i * 3.15, 10.9, -5.8);
    const colBase = colCap.clone();
    colBase.position.y = 1.6;
    civicGroup.add(col, colCap, colBase);
  }
  const civicSign = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(14.5, 2.8)),
    tm(new THREE.MeshBasicMaterial({ map: tt(createSignboardTexture('NATIONAL CIVIC HALL', 'Elections · President · Governor · Senator', '#064e3b', '#facc15')) })),
  );
  civicSign.rotation.y = Math.PI;
  civicSign.position.set(0, 11.6, -7.68);
  civicGroup.add(civicSign);
  scene.add(civicGroup);
  addBoxObstacle(0, 57, 25, 15);

  // === 6. EXOTIC AUTO MALL LUXURY SHOWROOM (-32, 0, 32) ===
  const mallGroup = new THREE.Group();
  mallGroup.position.set(-32, 0, 32);
  const mallFloorMat = tm(new THREE.MeshStandardMaterial({ map: lobbyMarbleTex, color: '#e2e8f0', roughness: 0.22, metalness: 0.1 }));
  const mallPad = new THREE.Mesh(tg(new THREE.BoxGeometry(25, 0.28, 23)), mallFloorMat);
  mallPad.position.y = 0.14;
  mallPad.receiveShadow = true;

  // Architectural Truss Fascia Roof + Recessed Skylight Ribbing
  const mallRoof = new THREE.Mesh(
    tg(new THREE.BoxGeometry(25.2, 0.95, 23.2)),
    tm(new THREE.MeshPhysicalMaterial({ color: '#0f172a', metalness: 0.72, roughness: 0.2, clearcoat: 0.9 })),
  );
  mallRoof.position.y = 6.35;
  const mallFascia = new THREE.Mesh(
    tg(new THREE.BoxGeometry(25.6, 0.26, 23.6)),
    tm(new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#d97706', emissiveIntensity: 0.55 })),
  );
  mallFascia.position.y = 5.85;
  mallGroup.add(mallPad, mallRoof, mallFascia);

  // Side Glass Curtain Walls & Steel Frame Columns (open front/back for drive-in view)
  const mallGlassWallMat = tm(
    new THREE.MeshPhysicalMaterial({
      map: dealershipTex,
      roughness: 0.1,
      metalness: 0.45,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.86,
    }),
  );
  for (const sx of [-11.8, 11.8]) {
    const glassWall = new THREE.Mesh(tg(new THREE.BoxGeometry(0.18, 5.6, 20.6)), mallGlassWallMat);
    glassWall.position.set(sx, 3.05, 0);
    mallGroup.add(glassWall);
  }

  const steelMat = tm(new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 }));
  for (const [px, pz] of [
    [-11.6, -10.5],
    [11.6, -10.5],
    [-11.6, 0],
    [11.6, 0],
    [-11.6, 10.5],
    [11.6, 10.5],
  ] as Array<[number, number]>) {
    const pillar = new THREE.Mesh(tg(new THREE.BoxGeometry(0.55, 6.0, 0.55)), steelMat);
    pillar.position.set(px, 3.15, pz);
    mallGroup.add(pillar);
  }

  const mallSign = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(16, 3.0)),
    tm(new THREE.MeshBasicMaterial({ map: tt(createSignboardTexture('EXOTIC AUTO MALL', '30 Real-Life Hypercars · Supercars · SUVs', '#09090b', '#f59e0b')) })),
  );
  mallSign.position.set(0, 6.35, 11.72);
  const mallSignBack = mallSign.clone();
  mallSignBack.rotation.y = Math.PI;
  mallSignBack.position.z = -11.72;
  mallGroup.add(mallSign, mallSignBack);

  // 4 Live Showcase Supercars on illuminated turntables!
  const showcaseDefs: Array<{ id: 'bugatti-chiron' | 'lambo-veneno' | 'rolls-royce-phantom' | 'lambo-urus'; color: string; x: number; z: number; rot: number }> = [
    { id: 'bugatti-chiron', color: '#0284c7', x: -5.4, z: -4.2, rot: 0.5 },
    { id: 'lambo-veneno', color: '#94a3b8', x: 5.4, z: -4.2, rot: -0.5 },
    { id: 'rolls-royce-phantom', color: '#1e293b', x: -5.4, z: 4.5, rot: 2.5 },
    { id: 'lambo-urus', color: '#eab308', x: 5.4, z: 4.5, rot: -2.5 },
  ];
  const showcaseRigs: THREE.Object3D[] = [];
  for (const sc of showcaseDefs) {
    const pad = new THREE.Mesh(
      tg(new THREE.CylinderGeometry(3.1, 3.35, 0.18, 28)),
      tm(new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.22 })),
    );
    pad.position.set(sc.x, 0.34, sc.z);
    const ring = new THREE.Mesh(
      tg(new THREE.TorusGeometry(3.15, 0.045, 8, 32)),
      tm(new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#d97706', emissiveIntensity: 0.9 })),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(sc.x, 0.42, sc.z);
    mallGroup.add(pad, ring);

    const carRig = createVehicleMesh(sc.id, sc.color, shadowTex);
    carRig.root.position.set(sc.x, 0.44, sc.z);
    carRig.root.rotation.y = sc.rot;
    mallGroup.add(carRig.root);
    showcaseRigs.push(carRig.root);
    extraDisposers.push(carRig.dispose);
  }
  scene.add(mallGroup);

  // === 7. PAWS & EXOTIC PET SHOP (34, 0, 28) ===
  const petShopGroup = new THREE.Group();
  petShopGroup.position.set(34, 0, 28);
  const psBase = new THREE.Mesh(tg(new THREE.BoxGeometry(18.6, 0.28, 16.4)), sidewalkMat);
  psBase.position.y = 0.14;
  const psBrickMat = tm(new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85 }));
  const psWallMat = tm(new THREE.MeshStandardMaterial({ map: stuccoTex, color: '#fdf2f8', roughness: 0.55 }));
  const psBuilding = new THREE.Mesh(tg(new THREE.BoxGeometry(16.4, 5.4, 8.2)), psWallMat);
  psBuilding.position.set(0, 2.95, -3);
  psBuilding.castShadow = true;
  // Brick wainscoting base
  const psWainscot = new THREE.Mesh(tg(new THREE.BoxGeometry(16.6, 1.35, 8.4)), psBrickMat);
  psWainscot.position.set(0, 0.92, -3);
  // Large storefront glass windows + door
  const psDisplayGlass = new THREE.Mesh(tg(new THREE.BoxGeometry(13.2, 2.4, 0.22)), lobbyGlassMat);
  psDisplayGlass.position.set(0, 2.6, 1.12);
  const psDoor = new THREE.Mesh(
    tg(new THREE.BoxGeometry(2.2, 2.7, 0.26)),
    tm(new THREE.MeshStandardMaterial({ map: woodCladTex, roughness: 0.45 })),
  );
  psDoor.position.set(0, 1.6, 1.16);
  // Roof parapet & boutique awning
  const psParapet = new THREE.Mesh(
    tg(new THREE.BoxGeometry(17.0, 0.65, 8.8)),
    tm(new THREE.MeshStandardMaterial({ color: '#831843', roughness: 0.4 })),
  );
  psParapet.position.set(0, 5.95, -3);
  const psAwning = new THREE.Mesh(
    tg(new THREE.BoxGeometry(16.6, 0.36, 3.4)),
    tm(new THREE.MeshStandardMaterial({ color: '#db2777', roughness: 0.42 })),
  );
  psAwning.position.set(0, 4.3, 2.5);
  psAwning.rotation.x = 0.18;
  const psSign = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(13, 2.5)),
    tm(new THREE.MeshBasicMaterial({ map: tt(createSignboardTexture('PAWS & EXOTIC PETS', 'Dogs · Cats · Parrots · Lion & Tiger Cubs', '#831843', '#fbcfe8')) })),
  );
  psSign.position.set(0, 5.55, 1.25);
  petShopGroup.add(psBase, psBuilding, psWainscot, psDisplayGlass, psDoor, psParapet, psAwning, psSign);

  // Preview showcase pets outside the Pet Shop
  const previewPets: AnimalRig[] = [];
  const previewSpecs: Array<{ id: 'golden-retriever' | 'lion-cub' | 'white-tiger-cub' | 'african-parrot'; x: number; z: number }> = [
    { id: 'golden-retriever', x: -5, z: 4.4 },
    { id: 'lion-cub', x: -1.6, z: 4.8 },
    { id: 'white-tiger-cub', x: 2.0, z: 4.7 },
    { id: 'african-parrot', x: 5.2, z: 4.2 },
  ];
  for (const pp of previewSpecs) {
    const pRig = createPetCompanionRig(pp.id, shadowTex);
    pRig.root.position.set(pp.x, 0.28, pp.z);
    petShopGroup.add(pRig.root);
    previewPets.push(pRig);
    extraDisposers.push(pRig.dispose);
  }
  scene.add(petShopGroup);
  addBoxObstacle(34, 25, 16.5, 8.4);

  // === 8. YABA TECH CAFÉ & EKO STREETBALL COURT (East-North) ===
  const courtMesh = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(15, 15)),
    tm(new THREE.MeshStandardMaterial({ map: courtTex, roughness: 0.78 })),
  );
  courtMesh.rotation.x = -Math.PI / 2;
  courtMesh.position.set(COURT_CENTER_X, 0.04, COURT_CENTER_Z);
  scene.add(courtMesh);

  // Basketball hoop pole & backboard
  const pole = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.12, 0.14, 3.6, 10)), steelMat);
  pole.position.set(HOOP_X, 1.8, HOOP_Z - 0.85);
  const board = new THREE.Mesh(
    tg(new THREE.BoxGeometry(1.8, 1.15, 0.08)),
    tm(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2 })),
  );
  board.position.set(HOOP_X, 3.35, HOOP_Z - 0.38);
  const rim = new THREE.Mesh(
    tg(new THREE.TorusGeometry(0.28, 0.03, 8, 18)),
    tm(new THREE.MeshStandardMaterial({ color: '#ea580c', metalness: 0.5, roughness: 0.3 })),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.set(HOOP_X, HOOP_Y, HOOP_Z);
  scene.add(pole, board, rim);

  const basketballMesh = new THREE.Mesh(
    tg(new THREE.SphereGeometry(0.22, 16, 14)),
    tm(new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.6 })),
  );
  basketballMesh.castShadow = true;
  basketballMesh.position.set(COURT_CENTER_X + 1, 0.22, COURT_CENTER_Z + 1);
  scene.add(basketballMesh);

  // === 9. ASO ROYAL HERITAGE VILLAGE & PALACE (South-West: x -120..-58, z 84..148) ===
  const villageGround = new THREE.Mesh(
    tg(new THREE.CircleGeometry(48, 32)),
    tm(new THREE.MeshStandardMaterial({ map: villageEarthTex, roughness: 0.94 })),
  );
  villageGround.rotation.x = -Math.PI / 2;
  villageGround.position.set(-90, 0.02, 114);
  scene.add(villageGround);

  // Royal Palace (Sculpted Heritage Architecture)
  const palaceMat = tm(new THREE.MeshStandardMaterial({ map: travertineTex, color: '#d97706', roughness: 0.68 }));
  const palaceGroup = new THREE.Group();
  palaceGroup.position.set(-90, 0, 128);
  const pSteps = new THREE.Mesh(tg(new THREE.BoxGeometry(26, 0.7, 17)), palaceMat);
  pSteps.position.y = 0.35;
  const pBody = new THREE.Mesh(tg(new THREE.BoxGeometry(22.5, 7.6, 13.2)), palaceMat);
  pBody.position.y = 4.4;
  pBody.castShadow = true;
  pBody.receiveShadow = true;
  const pCornice = new THREE.Mesh(tg(new THREE.BoxGeometry(24.2, 0.75, 14.8)), archGold);
  pCornice.position.y = 8.4;
  const pRoof = new THREE.Mesh(
    tg(new THREE.ConeGeometry(16.5, 5.2, 4)),
    tm(new THREE.MeshStandardMaterial({ map: roofClayTex, roughness: 0.55 })),
  );
  pRoof.rotation.y = Math.PI / 4;
  pRoof.position.y = 11.3;
  const pFinial = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.18, 0.45, 2.2, 12)), archGold);
  pFinial.position.y = 14.5;
  palaceGroup.add(pSteps, pBody, pCornice, pRoof, pFinial);
  // Royal Veranda Buttress Columns
  for (let i = -3; i <= 3; i++) {
    const col = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.38, 0.52, 7.4, 12)), palaceMat);
    col.position.set(i * 3.1, 4.4, -7.2);
    palaceGroup.add(col);
  }
  const pSign = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(13, 2.5)),
    tm(new THREE.MeshBasicMaterial({ map: tt(createSignboardTexture('ASO ROYAL PALACE', 'Seat of the King (Oba) & High Chiefs', '#451a03', '#facc15')) })),
  );
  pSign.rotation.y = Math.PI;
  pSign.position.set(0, 6.4, -7.5);
  palaceGroup.add(pSign);

  // Royal Throne Dais outside palace front
  const throneDais = new THREE.Mesh(tg(new THREE.CylinderGeometry(3.2, 3.6, 0.5, 16)), archGold);
  throneDais.position.set(0, 0.25, -10.5);
  const throneChair = new THREE.Mesh(tg(new THREE.BoxGeometry(1.4, 2.1, 1.1)), archGold);
  throneChair.position.set(0, 1.45, -10.5);
  palaceGroup.add(throneDais, throneChair);
  scene.add(palaceGroup);
  addBoxObstacle(-90, 128, 22.5, 13.5);
  seats.push({ id: 'royal-throne', x: -90, y: 0.85, z: 117.5, rotY: Math.PI, label: 'Royal Oba Throne' });

  // Ankara Market Stalls
  const ankaraMat = tm(new THREE.MeshStandardMaterial({ map: ankaraTex, roughness: 0.75 }));
  for (let i = 0; i < 3; i++) {
    const sx = -112 + i * 9;
    const sz = 100;
    const stall = new THREE.Group();
    stall.position.set(sx, 0, sz);
    const roof = new THREE.Mesh(tg(new THREE.BoxGeometry(5.5, 0.25, 3.8)), ankaraMat);
    roof.position.y = 2.8;
    const counter = new THREE.Mesh(tg(new THREE.BoxGeometry(5.2, 1.0, 1.2)), benchWood);
    counter.position.y = 0.5;
    stall.add(roof, counter);
    scene.add(stall);
    addBoxObstacle(sx, sz, 5.2, 2);
  }

  // === 10. 5 MODERN ENTERABLE LUXURY HOMES — HUGE REAL-LIFE GATED COMPOUNDS ===
  const homeSignMats = new Map<HomeId, THREE.MeshBasicMaterial>();
  const cedarCladMat = tm(new THREE.MeshStandardMaterial({ map: woodCladTex, roughness: 0.58 }));
  const slateRoofMat = tm(new THREE.MeshStandardMaterial({ map: roofSlateTex, roughness: 0.52, metalness: 0.2 }));
  const clayRoofMat = tm(new THREE.MeshStandardMaterial({ map: roofClayTex, roughness: 0.65 }));
  const balconyGlassMat = tm(
    new THREE.MeshPhysicalMaterial({ color: '#bae6fd', roughness: 0.08, transparent: true, opacity: 0.52, clearcoat: 1.0 }),
  );
  const sconceGlowMat = tm(new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#fbbf24', emissiveIntensity: 1.5 }));
  const drivewayMat = tm(new THREE.MeshStandardMaterial({ map: compoundPaverTex, color: '#cbd5e1', roughness: 0.72 }));
  const garageDoorMat = tm(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.55 }));
  const compoundLawnMat = tm(new THREE.MeshStandardMaterial({ map: lawnGrassTex, roughness: 0.88 }));
  const compoundWallMat = tm(new THREE.MeshStandardMaterial({ map: stuccoTex, color: '#f1f5f9', roughness: 0.62 }));
  const wallCopingMat = tm(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.42, metalness: 0.3 }));
  const wroughtIronMat = tm(new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.78, roughness: 0.28 }));
  const compoundPalmLeafMat = tm(new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.75 }));
  const compoundTrunkMat = tm(new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.9 }));

  for (const home of HOME_CATALOG) {
    const hg = new THREE.Group();
    hg.position.set(home.x, 0, home.z);
    hg.rotation.y = home.rotY;

    const isVillage = home.id === 'home-village-bungalow';
    const isMansion = home.id === 'home-banana-mansion' || home.id === 'home-ikoyi-penthouse';
    const hWallMat = tm(
      new THREE.MeshStandardMaterial({
        map: isVillage ? travertineTex : stuccoTex,
        color: isVillage ? '#fed7aa' : '#ffffff',
        roughness: 0.56,
      }),
    );
    const hTrimMat = tm(
      new THREE.MeshStandardMaterial({ color: home.interiorAccent, roughness: 0.32, metalness: 0.35 }),
    );
    const hGlassMat = tm(
      new THREE.MeshPhysicalMaterial({
        color: '#0b192c',
        roughness: 0.06,
        metalness: 0.38,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
    );

    const w = isMansion ? 18.4 : 14.0;
    const d = isMansion ? 13.2 : 10.6;
    const h = isMansion ? 8.8 : 6.0;

    // Massive Real-Life Compound Enclosure Dimensions (38m-52m x 36m-44m!)
    const compW = isMansion ? 48 : home.id === 'home-lekki-villa' ? 42 : 38;
    const compD = isMansion ? 42 : home.id === 'home-lekki-villa' ? 38 : 34;
    const gateW = 9.5;
    const houseZ = -compD * 0.16; // Set villa back inside its compound for a massive front yard!

    // 1. Lush Manicured Compound Lawn + Sweeping Stone Motor Court & Driveway
    const lawn = new THREE.Mesh(tg(new THREE.BoxGeometry(compW - 0.6, 0.12, compD - 0.6)), compoundLawnMat);
    lawn.position.set(0, 0.06, 0);
    lawn.receiveShadow = true;
    hg.add(lawn);

    // Grand interlocking stone driveway from front gate all the way to house motor court
    const mainDrive = new THREE.Mesh(
      tg(new THREE.BoxGeometry(gateW - 1.2, 0.16, compD * 0.56)),
      drivewayMat,
    );
    mainDrive.position.set(0, 0.09, compD * 0.22);
    mainDrive.receiveShadow = true;
    hg.add(mainDrive);

    // Wide motor-court turnaround & patio terrace hugging the house
    const yard = new THREE.Mesh(
      tg(new THREE.BoxGeometry(w + 10.0, 0.24, d + 11.5)),
      tm(new THREE.MeshStandardMaterial({ map: lobbyMarbleTex, color: '#e2e8f0', roughness: 0.62 })),
    );
    yard.position.set(0, 0.12, houseZ + 1.8);
    yard.receiveShadow = true;
    hg.add(yard);

    // Driveway lane connecting motor court to the right garage bay
    const garageApron = new THREE.Mesh(tg(new THREE.BoxGeometry(6.8, 0.2, 8.5)), drivewayMat);
    garageApron.position.set(w * 0.28, 0.11, houseZ + d / 2 + 4.8);
    hg.add(garageApron);

    // 2. Walled Compound Security Perimeter + Open Wrought-Iron Double Gate + Gatehouse
    const wallH = 2.55;
    const addCompoundWall = (wx: number, wz: number, ww: number, wd: number) => {
      const wall = new THREE.Mesh(tg(new THREE.BoxGeometry(ww, wallH, wd)), compoundWallMat);
      wall.position.set(wx, wallH * 0.5 + 0.05, wz);
      wall.castShadow = true;
      wall.receiveShadow = true;
      const coping = new THREE.Mesh(tg(new THREE.BoxGeometry(ww + 0.16, 0.18, wd + 0.16)), wallCopingMat);
      coping.position.set(wx, wallH + 0.12, wz);
      hg.add(wall, coping);
    };

    // Back, Left, Right full compound walls
    addCompoundWall(0, -compD / 2, compW, 0.55);
    addCompoundWall(-compW / 2, 0, 0.55, compD);
    addCompoundWall(compW / 2, 0, 0.55, compD);

    // Front wall wings leaving wide 9.5m driveway gate open
    const wingW = (compW - gateW) / 2;
    addCompoundWall(-(gateW / 2 + wingW / 2), compD / 2, wingW, 0.55);
    addCompoundWall(gateW / 2 + wingW / 2, compD / 2, wingW, 0.55);

    // Monumental Entrance Gate Pillars + Open Iron Gates + Lantern Globes
    for (const side of [-1, 1]) {
      const gx = side * (gateW / 2 + 0.45);
      const pillar = new THREE.Mesh(tg(new THREE.BoxGeometry(1.15, 3.6, 1.15)), graniteMat);
      pillar.position.set(gx, 1.8, compD / 2);
      pillar.castShadow = true;
      const cap = new THREE.Mesh(tg(new THREE.BoxGeometry(1.4, 0.28, 1.4)), wallCopingMat);
      cap.position.set(gx, 3.72, compD / 2);
      const lantern = new THREE.Mesh(tg(new THREE.SphereGeometry(0.28, 12, 10)), sconceGlowMat);
      lantern.position.set(gx, 4.1, compD / 2);
      // Open swung wrought-iron gate leaf folded inward along driveway
      const gateLeaf = new THREE.Mesh(tg(new THREE.BoxGeometry(0.14, 2.35, gateW * 0.46)), wroughtIronMat);
      gateLeaf.position.set(side * (gateW / 2 - 0.12), 1.35, compD / 2 - gateW * 0.24);
      hg.add(pillar, cap, lantern, gateLeaf);
    }

    // Security Gatehouse Kiosk right beside front entrance
    const guardHouse = new THREE.Mesh(tg(new THREE.BoxGeometry(3.2, 2.75, 2.8)), compoundWallMat);
    guardHouse.position.set(-gateW / 2 - 2.6, 1.42, compD / 2 - 1.9);
    guardHouse.castShadow = true;
    const guardRoof = new THREE.Mesh(tg(new THREE.BoxGeometry(3.8, 0.35, 3.4)), slateRoofMat);
    guardRoof.position.set(-gateW / 2 - 2.6, 2.95, compD / 2 - 1.9);
    const guardWin = new THREE.Mesh(tg(new THREE.BoxGeometry(1.6, 1.1, 0.12)), hGlassMat);
    guardWin.position.set(-gateW / 2 - 1.02, 1.65, compD / 2 - 1.9);
    guardWin.rotation.y = Math.PI / 2;
    hg.add(guardHouse, guardRoof, guardWin);

    // Compound Ornamental Palms & Garden Hedges
    for (const [px, pz] of [
      [-compW / 2 + 3.2, compD / 2 - 3.8],
      [compW / 2 - 3.2, compD / 2 - 3.8],
      [-compW / 2 + 3.5, -compD / 2 + 3.5],
      [compW / 2 - 3.5, -compD / 2 + 3.5],
    ] as Array<[number, number]>) {
      const pTr = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.18, 0.28, 5.4, 7)), compoundTrunkMat);
      pTr.position.set(px, 2.7, pz);
      const pLf = new THREE.Mesh(tg(new THREE.ConeGeometry(2.3, 1.9, 7)), compoundPalmLeafMat);
      pLf.position.set(px, 5.6, pz);
      hg.add(pTr, pLf);
    }

    // 3. Villa Building Group placed at houseZ inside compound
    const houseGroup = new THREE.Group();
    houseGroup.position.set(0, 0, houseZ);

    const f1H = h * 0.52;
    const f1 = new THREE.Mesh(tg(new THREE.BoxGeometry(w, f1H, d)), hWallMat);
    f1.position.y = f1H * 0.5 + 0.22;
    f1.castShadow = true;
    f1.receiveShadow = true;
    houseGroup.add(f1);

    const f1Clad = new THREE.Mesh(tg(new THREE.BoxGeometry(w * 0.34, f1H * 0.96, d + 0.18)), cedarCladMat);
    f1Clad.position.set(-w * 0.28, f1H * 0.5 + 0.22, 0);
    houseGroup.add(f1Clad);

    const garageFrame = new THREE.Mesh(tg(new THREE.BoxGeometry(4.1, 2.75, 0.26)), graniteMat);
    garageFrame.position.set(w * 0.28, 1.6, d / 2 + 0.08);
    const garageDoor = new THREE.Mesh(tg(new THREE.BoxGeometry(3.75, 2.45, 0.3)), garageDoorMat);
    garageDoor.position.set(w * 0.28, 1.48, d / 2 + 0.1);
    houseGroup.add(garageFrame, garageDoor);

    const gfWinFrame = new THREE.Mesh(tg(new THREE.BoxGeometry(4.2, 2.6, 0.24)), graniteMat);
    gfWinFrame.position.set(-w * 0.27, 1.85, d / 2 + 0.06);
    const gfWinGlass = new THREE.Mesh(tg(new THREE.BoxGeometry(3.9, 2.3, 0.28)), hGlassMat);
    gfWinGlass.position.set(-w * 0.27, 1.85, d / 2 + 0.08);
    houseGroup.add(gfWinFrame, gfWinGlass);

    if (isVillage) {
      const hipRoof = new THREE.Mesh(tg(new THREE.ConeGeometry(w * 0.78, 3.6, 4)), clayRoofMat);
      hipRoof.rotation.y = Math.PI / 4;
      hipRoof.position.set(0, f1H + 2.0, 0);
      hipRoof.castShadow = true;
      houseGroup.add(hipRoof);
    } else {
      const f2H = h * 0.48;
      const f2 = new THREE.Mesh(tg(new THREE.BoxGeometry(w * 0.9, f2H, d * 0.86)), hWallMat);
      f2.position.set(0.6, f1H + f2H * 0.5 + 0.22, -0.4);
      f2.castShadow = true;
      houseGroup.add(f2);

      const roof = new THREE.Mesh(tg(new THREE.BoxGeometry(w + 1.4, 0.42, d + 1.2)), slateRoofMat);
      roof.position.set(0.5, h + 0.44, -0.2);
      const soffit = new THREE.Mesh(tg(new THREE.BoxGeometry(w + 1.1, 0.12, d + 0.9)), cedarCladMat);
      soffit.position.set(0.5, h + 0.2, -0.2);
      const roofTrim = new THREE.Mesh(tg(new THREE.BoxGeometry(w + 1.5, 0.16, d + 1.3)), hTrimMat);
      roofTrim.position.set(0.5, h + 0.62, -0.2);
      houseGroup.add(roof, soffit, roofTrim);

      const win = new THREE.Mesh(tg(new THREE.BoxGeometry(w * 0.66, f2H * 0.72, 0.24)), hGlassMat);
      win.position.set(0.6, f1H + f2H * 0.5 + 0.22, d * 0.43 - 0.34);
      houseGroup.add(win);
      for (let m = -2; m <= 2; m++) {
        const mul = new THREE.Mesh(tg(new THREE.BoxGeometry(0.12, f2H * 0.74, 0.3)), graniteMat);
        mul.position.set(0.6 + m * (w * 0.15), f1H + f2H * 0.5 + 0.22, d * 0.43 - 0.34);
        houseGroup.add(mul);
      }

      const balcSlab = new THREE.Mesh(tg(new THREE.BoxGeometry(w * 0.72, 0.22, 2.2)), graniteMat);
      balcSlab.position.set(0.2, f1H + 0.25, d * 0.43 + 0.7);
      const balcGlass = new THREE.Mesh(tg(new THREE.BoxGeometry(w * 0.71, 0.95, 0.08)), balconyGlassMat);
      balcGlass.position.set(0.2, f1H + 0.82, d * 0.43 + 1.72);
      const balcRail = new THREE.Mesh(tg(new THREE.BoxGeometry(w * 0.72, 0.07, 0.12)), steelMat);
      balcRail.position.set(0.2, f1H + 1.31, d * 0.43 + 1.72);
      houseGroup.add(balcSlab, balcGlass, balcRail);
    }

    // Entry Portico Canopy, Stone Pillars, Warm Porch Sconces & Double Pivot Door
    const porchCanopy = new THREE.Mesh(tg(new THREE.BoxGeometry(3.8, 0.24, 2.1)), cedarCladMat);
    porchCanopy.position.set(0, 3.25, d / 2 + 0.95);
    houseGroup.add(porchCanopy);
    for (const px of [-1.65, 1.65]) {
      const col = new THREE.Mesh(tg(new THREE.BoxGeometry(0.26, 3.05, 0.26)), graniteMat);
      col.position.set(px, 1.72, d / 2 + 1.75);
      const sconce = new THREE.Mesh(tg(new THREE.BoxGeometry(0.16, 0.34, 0.14)), sconceGlowMat);
      sconce.position.set(px * 0.95, 2.35, d / 2 + 0.12);
      houseGroup.add(col, sconce);
    }

    const doorFrame = new THREE.Mesh(tg(new THREE.BoxGeometry(2.65, 2.85, 0.24)), graniteMat);
    doorFrame.position.set(0, 1.62, d / 2 + 0.06);
    const door = new THREE.Mesh(tg(new THREE.BoxGeometry(2.35, 2.68, 0.26)), cedarCladMat);
    door.position.set(0, 1.56, d / 2 + 0.1);
    houseGroup.add(doorFrame, door);

    const doorGlow = new THREE.Mesh(
      tg(new THREE.RingGeometry(0.95, 1.32, 24)),
      tm(new THREE.MeshBasicMaterial({ color: '#10b981', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })),
    );
    doorGlow.rotation.x = -Math.PI / 2;
    doorGlow.position.set(0, 0.27, d / 2 + 2.35);
    houseGroup.add(doorGlow);
    hg.add(houseGroup);

    // 4. Huge Compound Resort Swimming Pool + Loungers + Garden Gazebo
    const poolX = -compW * 0.28;
    const poolZ = compD * 0.14;
    const poolCoping = new THREE.Mesh(
      tg(new THREE.BoxGeometry(8.8, 0.26, 11.4)),
      tm(new THREE.MeshStandardMaterial({ map: travertineTex, roughness: 0.45 })),
    );
    poolCoping.position.set(poolX, 0.18, poolZ);
    const pool = new THREE.Mesh(
      tg(new THREE.BoxGeometry(7.6, 0.22, 10.2)),
      tm(new THREE.MeshPhysicalMaterial({ color: '#06b6d4', roughness: 0.06, clearcoat: 1.0 })),
    );
    pool.position.set(poolX, 0.24, poolZ);
    hg.add(poolCoping, pool);

    // Outdoor Gazebo Pavilion on right front lawn
    const gazX = compW * 0.29;
    const gazZ = compD * 0.17;
    const gazDeck = new THREE.Mesh(tg(new THREE.BoxGeometry(6.4, 0.2, 6.4)), cedarCladMat);
    gazDeck.position.set(gazX, 0.15, gazZ);
    const gazRoof = new THREE.Mesh(tg(new THREE.ConeGeometry(4.8, 1.8, 4)), slateRoofMat);
    gazRoof.rotation.y = Math.PI / 4;
    gazRoof.position.set(gazX, 3.9, gazZ);
    hg.add(gazDeck, gazRoof);
    for (const [gx, gz] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) {
      const gPost = new THREE.Mesh(tg(new THREE.BoxGeometry(0.22, 3.0, 0.22)), graniteMat);
      gPost.position.set(gazX + gx, 1.65, gazZ + gz);
      hg.add(gPost);
    }

    // Signboard outside front gate
    const sTex = tt(
      createSignboardTexture(
        home.name,
        `FOR SALE · ₦${(home.priceNaira / 1_000_000).toFixed(1)}M`,
        '#0f172a',
        '#f59e0b',
      ),
    );
    const sMat = tm(new THREE.MeshBasicMaterial({ map: sTex }));
    homeSignMats.set(home.id, sMat);
    const sBoard = new THREE.Mesh(tg(new THREE.PlaneGeometry(6.2, 1.75)), sMat);
    sBoard.position.set(gateW / 2 + 4.4, 2.4, compD / 2 + 1.2);
    const sPost = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.11, 0.11, 2.4, 8)), steelMat);
    sPost.position.set(gateW / 2 + 4.4, 1.2, compD / 2 + 1.2);
    hg.add(sBoard, sPost);

    scene.add(hg);

    // Segmented obstacles: villa building + side/back/wing perimeter walls (leaving 9.5m gate + full yard open!)
    const sinR = Math.sin(home.rotY);
    const cosR = Math.cos(home.rotY);
    const rotated90 = Math.abs(Math.abs(sinR) - 1) < 0.2;
    const addLocalObs = (lx: number, lz: number, bw: number, bd: number) => {
      const wx = home.x + lx * cosR + lz * sinR;
      const wz = home.z - lx * sinR + lz * cosR;
      addBoxObstacle(wx, wz, rotated90 ? bd : bw, rotated90 ? bw : bd);
    };
    addLocalObs(0, houseZ, w * 0.96, d * 0.94);
    addLocalObs(0, -compD / 2, compW, 0.7);
    addLocalObs(-compW / 2, 0, 0.7, compD);
    addLocalObs(compW / 2, 0, 0.7, compD);
    addLocalObs(-(gateW / 2 + wingW / 2), compD / 2, wingW, 0.7);
    addLocalObs(gateW / 2 + wingW / 2, compD / 2, wingW, 0.7);

    // Compute world-space door spot at villa portico
    const localDoorZ = houseZ + d / 2 + 2.35;
    homeDoors.push({
      homeId: home.id,
      x: home.x + localDoorZ * sinR,
      z: home.z + localDoorZ * cosR,
      exitX: home.x + (localDoorZ + 2.0) * sinR,
      exitZ: home.z + (localDoorZ + 2.0) * cosR,
      exitRotY: home.rotY,
    });
  }

  // === 11. 6 HUGE, WIDE LAND PLOTS FOR SALE (74m–116m Estates) ===
  const landSignMats = new Map<LandId, THREE.MeshBasicMaterial>();
  const bollardMat = tm(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }));
  const estateWallMat = tm(new THREE.MeshStandardMaterial({ map: travertineTex, color: '#e2e8f0', roughness: 0.65 }));

  for (const land of LAND_CATALOG) {
    const lg = new THREE.Group();
    lg.position.set(land.x, 0, land.z);

    // Lush manicured estate land meadow
    const pad = new THREE.Mesh(
      tg(new THREE.PlaneGeometry(land.width, land.depth)),
      compoundLawnMat,
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.035;
    pad.receiveShadow = true;
    lg.add(pad);

    const hw = land.width / 2;
    const hd = land.depth / 2;
    const gateW = 14.0;
    const wingW = (land.width - gateW) / 2;

    // Wide paved driveway apron entering the land from the south gate
    const entryApron = new THREE.Mesh(tg(new THREE.BoxGeometry(gateW, 0.14, 18)), drivewayMat);
    entryApron.position.set(0, 0.06, hd - 9);
    entryApron.receiveShadow = true;
    lg.add(entryApron);

    // Perimeter low security block walls with concrete pillar piers + open 14m front gate
    const buildLandWall = (wx: number, wz: number, ww: number, wd: number) => {
      const m = new THREE.Mesh(tg(new THREE.BoxGeometry(ww, 1.85, wd)), estateWallMat);
      m.position.set(wx, 0.92, wz);
      m.castShadow = true;
      const cap = new THREE.Mesh(tg(new THREE.BoxGeometry(ww + 0.15, 0.16, wd + 0.15)), wallCopingMat);
      cap.position.set(wx, 1.92, wz);
      lg.add(m, cap);
      addBoxObstacle(land.x + wx, land.z + wz, ww + 0.3, wd + 0.3);
    };

    buildLandWall(0, -hd, land.width, 0.6);
    buildLandWall(-hw, 0, 0.6, land.depth);
    buildLandWall(hw, 0, 0.6, land.depth);
    buildLandWall(-(gateW / 2 + wingW / 2), hd, wingW, 0.6);
    buildLandWall(gateW / 2 + wingW / 2, hd, wingW, 0.6);

    // 4 Monumental Corner Pillars + Floodlight Lamps + Royal Palms
    for (const [cx, cz] of [
      [-hw, -hd],
      [hw, -hd],
      [-hw, hd],
      [hw, hd],
    ] as Array<[number, number]>) {
      const b = new THREE.Mesh(tg(new THREE.BoxGeometry(1.4, 2.8, 1.4)), bollardMat);
      b.position.set(cx, 1.4, cz);
      const lamp = new THREE.Mesh(tg(new THREE.SphereGeometry(0.32, 10, 8)), sconceGlowMat);
      lamp.position.set(cx, 3.0, cz);
      lg.add(b, lamp);
    }
    // Front Entrance Gate Pillars
    for (const gx of [-gateW / 2, gateW / 2]) {
      const gp = new THREE.Mesh(tg(new THREE.BoxGeometry(1.4, 3.8, 1.4)), graniteMat);
      gp.position.set(gx, 1.9, hd);
      const gl = new THREE.Mesh(tg(new THREE.SphereGeometry(0.34, 12, 10)), sconceGlowMat);
      gl.position.set(gx, 4.05, hd);
      lg.add(gp, gl);
    }

    // Giant Real Estate Billboard near front entrance
    const lTex = tt(
      createSignboardTexture(
        land.name,
        `HUGE LAND · ${land.sizeLabel} · ₦${(land.priceNaira / 1_000_000).toFixed(1)}M`,
        '#14532d',
        '#facc15',
      ),
    );
    const lMat = tm(new THREE.MeshBasicMaterial({ map: lTex }));
    landSignMats.set(land.id, lMat);
    const lBoard = new THREE.Mesh(tg(new THREE.PlaneGeometry(13.5, 3.6)), lMat);
    lBoard.position.set(gateW / 2 + 10, 4.8, hd + 1.5);
    const lBoardBack = lBoard.clone();
    lBoardBack.rotation.y = Math.PI;
    const lPost = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.24, 0.28, 4.8, 8)), steelMat);
    lPost.position.set(gateW / 2 + 10, 2.4, hd + 1.5);
    lg.add(lBoard, lBoardBack, lPost);

    scene.add(lg);
  }

  // === 12. LARGE WILD FOREST RESERVE & SAFARI PARK (West/North-West: x -168..-60, z -156..30) ===
  const forestGround = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(116, 194)),
    tm(new THREE.MeshStandardMaterial({ map: forestGrassTex, roughness: 0.96 })),
  );
  forestGround.rotation.x = -Math.PI / 2;
  forestGround.position.set(-116, 0.025, -62);
  forestGround.receiveShadow = true;
  scene.add(forestGround);

  // Safari watering hole & winding river clearing
  const wateringHole = new THREE.Mesh(
    tg(new THREE.CircleGeometry(14, 28)),
    tm(new THREE.MeshPhysicalMaterial({ color: '#0ea5e9', roughness: 0.12, clearcoat: 0.9 })),
  );
  wateringHole.rotation.x = -Math.PI / 2;
  wateringHole.position.set(-124, 0.04, -76);
  scene.add(wateringHole);

  // Wooden Wild Forest Reserve Entrance Gate Arch (-60, 0, -24)
  const logMat = tm(new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.9 }));
  const gateGroup = new THREE.Group();
  gateGroup.position.set(-60, 0, -24);
  gateGroup.rotation.y = Math.PI / 2;
  const gPostL = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.45, 0.55, 7.5, 10)), logMat);
  gPostL.position.set(-5.5, 3.75, 0);
  const gPostR = gPostL.clone();
  gPostR.position.x = 5.5;
  const gBeam = new THREE.Mesh(tg(new THREE.BoxGeometry(13.5, 1.1, 1.1)), logMat);
  gBeam.position.set(0, 7.2, 0);
  const gSign = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(11.5, 2.3)),
    tm(new THREE.MeshBasicMaterial({ map: tt(createSignboardTexture('WILD FOREST RESERVE', 'Caution: Lions · Elephants · Giraffes · Zebras', '#14532d', '#86efac')) })),
  );
  gSign.position.set(0, 7.2, 0.62);
  const gSignBack = gSign.clone();
  gSignBack.rotation.y = Math.PI;
  gSignBack.position.z = -0.62;
  gateGroup.add(gPostL, gPostR, gBeam, gSign, gSignBack);
  scene.add(gateGroup);

  // 220+ Instanced Forest Trees (varied scale, rotation, and lush color tinting!)
  const treeCount = 220;
  const trunkGeo = tg(new THREE.CylinderGeometry(0.32, 0.52, 4.6, 8));
  trunkGeo.translate(0, 2.3, 0);
  const canopyGeo = tg(new THREE.ConeGeometry(2.8, 6.8, 9));
  canopyGeo.translate(0, 6.8, 0);
  const canopyTopGeo = tg(new THREE.ConeGeometry(2.0, 4.8, 9));
  canopyTopGeo.translate(0, 9.8, 0);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, logMat, treeCount);
  const canopyMat = tm(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 }));
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
  const canopyTopInst = new THREE.InstancedMesh(canopyTopGeo, canopyMat, treeCount);

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  const greens = ['#15803d', '#166534', '#1e7e34', '#228b22', '#2e7d32', '#3f6212'];
  let placed = 0;
  for (let i = 0; i < 600 && placed < treeCount; i++) {
    const rx = -168 + ((i * 73.13) % 104);
    const rz = -152 + ((i * 137.71 + Math.floor(i / 7) * 19) % 176);
    // Keep watering hole & entry trail clear
    if (Math.hypot(rx - -124, rz - -76) < 19) continue;
    if (Math.abs(rz - -24) < 7 && rx > -92) continue;
    if (Math.hypot(rx - -94, rz - -122) < 10) continue;

    const sc = 0.82 + ((i * 29) % 45) / 100;
    dummy.position.set(rx, 0, rz);
    dummy.rotation.y = (i * 1.7) % (Math.PI * 2);
    dummy.scale.set(sc, sc * (0.9 + ((i * 13) % 30) / 100), sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(placed, dummy.matrix);
    canopyInst.setMatrixAt(placed, dummy.matrix);
    canopyTopInst.setMatrixAt(placed, dummy.matrix);

    tint.set(greens[i % greens.length]);
    canopyInst.setColorAt(placed, tint);
    tint.offsetHSL(0, 0, 0.05);
    canopyTopInst.setColorAt(placed, tint);
    placed++;
  }
  trunkInst.count = placed;
  canopyInst.count = placed;
  canopyTopInst.count = placed;
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  canopyTopInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  if (canopyTopInst.instanceColor) canopyTopInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  canopyInst.computeBoundingSphere();
  canopyTopInst.computeBoundingSphere();
  scene.add(trunkInst, canopyInst, canopyTopInst);

  // Instanced Safari Rock Outcrops
  const rockGeo = tg(new THREE.DodecahedronGeometry(1.6, 0));
  const rockMat = tm(new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.92 }));
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, 36);
  for (let i = 0; i < 36; i++) {
    const rx = -164 + ((i * 53) % 98);
    const rz = -148 + ((i * 89) % 168);
    const s = 0.7 + (i % 5) * 0.35;
    dummy.position.set(rx, s * 0.5, rz);
    dummy.rotation.set(i * 0.5, i * 1.1, 0);
    dummy.scale.set(s * 1.2, s * 0.75, s);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
  }
  rockInst.instanceMatrix.needsUpdate = true;
  rockInst.computeBoundingSphere();
  scene.add(rockInst);

  // City Boulevard Palm Trees (Realistic Multi-Frond Canopies) + Modern Streetlamps
  const palmCoords: Array<[number, number]> = [];
  for (let p = -120; p <= 120; p += 26) {
    if (Math.abs(p) < 24) continue;
    palmCoords.push([9.5, p], [-9.5, p], [p, 9.5], [p, -9.5]);
  }
  const palmTrunkGeo = tg(new THREE.CylinderGeometry(0.18, 0.34, 6.4, 8));
  palmTrunkGeo.translate(0, 3.2, 0);
  const palmFrondA = tg(new THREE.BoxGeometry(4.4, 0.16, 0.85));
  palmFrondA.translate(0, 6.5, 0);
  const palmFrondB = tg(new THREE.BoxGeometry(0.85, 0.16, 4.4));
  palmFrondB.translate(0, 6.5, 0);
  const palmTopGeo = tg(new THREE.ConeGeometry(1.65, 1.5, 7));
  palmTopGeo.translate(0, 6.9, 0);

  const palmTrunkInst = new THREE.InstancedMesh(palmTrunkGeo, logMat, palmCoords.length);
  const palmLeafMat = tm(new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.72 }));
  const palmFrondAInst = new THREE.InstancedMesh(palmFrondA, palmLeafMat, palmCoords.length);
  const palmFrondBInst = new THREE.InstancedMesh(palmFrondB, palmLeafMat, palmCoords.length);
  const palmTopInst = new THREE.InstancedMesh(palmTopGeo, palmLeafMat, palmCoords.length);
  palmCoords.forEach(([px, pz], idx) => {
    dummy.position.set(px, 0, pz);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.setScalar(0.95 + (idx % 3) * 0.12);
    dummy.updateMatrix();
    palmTrunkInst.setMatrixAt(idx, dummy.matrix);
    palmFrondAInst.setMatrixAt(idx, dummy.matrix);
    palmFrondBInst.setMatrixAt(idx, dummy.matrix);
    palmTopInst.setMatrixAt(idx, dummy.matrix);
  });
  [palmTrunkInst, palmFrondAInst, palmFrondBInst, palmTopInst].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  scene.add(palmTrunkInst, palmFrondAInst, palmFrondBInst, palmTopInst);

  // Boulevard Modern LED Streetlamps
  const lampPoleGeo = tg(new THREE.CylinderGeometry(0.11, 0.16, 6.8, 7));
  lampPoleGeo.translate(0, 3.4, 0);
  const lampArmGeo = tg(new THREE.BoxGeometry(1.8, 0.18, 0.38));
  lampArmGeo.translate(0.7, 6.7, 0);
  const lampGlowGeo = tg(new THREE.BoxGeometry(0.85, 0.14, 0.34));
  lampGlowGeo.translate(1.15, 6.58, 0);
  const lampPoleMat = tm(new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.75, roughness: 0.3 }));
  const lampBulbMat = tm(new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 1.5 }));
  const lampCoords: Array<[number, number, number]> = [];
  for (let p = -140; p <= 140; p += 36) {
    if (Math.abs(p) < 26) continue;
    lampCoords.push([-7.5, p, 0], [7.5, p, Math.PI], [p, -7.5, -Math.PI / 2], [p, 7.5, Math.PI / 2]);
  }
  const lPoleInst = new THREE.InstancedMesh(lampPoleGeo, lampPoleMat, lampCoords.length);
  const lArmInst = new THREE.InstancedMesh(lampArmGeo, lampPoleMat, lampCoords.length);
  const lBulbInst = new THREE.InstancedMesh(lampGlowGeo, lampBulbMat, lampCoords.length);
  lampCoords.forEach(([lx, lz, rot], idx) => {
    dummy.position.set(lx, 0, lz);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lPoleInst.setMatrixAt(idx, dummy.matrix);
    lArmInst.setMatrixAt(idx, dummy.matrix);
    lBulbInst.setMatrixAt(idx, dummy.matrix);
  });
  [lPoleInst, lArmInst, lBulbInst].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  scene.add(lPoleInst, lArmInst, lBulbInst);

  // === 13. 16 ANIMATED ROAMING WILD FOREST ANIMALS ===
  const roamingAnimals: RoamingAnimal[] = [];
  const animalSpawns: Array<{ species: WildAnimalSpecies; x: number; z: number; speed: number }> = [
    { species: 'lion', x: -88, z: -42, speed: 2.4 },
    { species: 'lion', x: -102, z: -54, speed: 2.2 },
    { species: 'elephant', x: -134, z: -64, speed: 1.5 },
    { species: 'elephant', x: -114, z: -90, speed: 1.4 },
    { species: 'giraffe', x: -98, z: -84, speed: 2.0 },
    { species: 'giraffe', x: -112, z: -112, speed: 1.9 },
    { species: 'zebra', x: -138, z: -88, speed: 3.1 },
    { species: 'zebra', x: -146, z: -78, speed: 2.9 },
    { species: 'zebra', x: -82, z: -70, speed: 3.0 },
    { species: 'leopard', x: -124, z: -32, speed: 3.4 },
    { species: 'leopard', x: -148, z: -114, speed: 3.2 },
    { species: 'antelope', x: -78, z: -12, speed: 3.5 },
    { species: 'antelope', x: -106, z: -18, speed: 3.4 },
    { species: 'antelope', x: -94, z: -124, speed: 3.3 },
    { species: 'gorilla', x: -132, z: -128, speed: 1.9 },
    { species: 'gorilla', x: -144, z: -18, speed: 1.8 },
  ];
  for (const sp of animalSpawns) {
    const rig = createWildAnimalRig(sp.species, shadowTex);
    rig.root.position.set(sp.x, 0, sp.z);
    scene.add(rig.root);
    roamingAnimals.push({
      rig,
      species: sp.species,
      homeX: sp.x,
      homeZ: sp.z,
      targetX: sp.x + 8,
      targetZ: sp.z + 6,
      speed: sp.speed,
      waitTimer: Math.random() * 2,
    });
    extraDisposers.push(rig.dispose);
  }

  // === 13B. EKO EXECUTIVE PRIVATE AIRPORT RUNWAY & EKO SUPERYACHT MARINA PIER ===
  const runwayX = 1090;
  const runwayMat = tm(new THREE.MeshStandardMaterial({ color: '#1e2430', roughness: 0.82 }));
  const stripeWhiteMat = tm(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 }));
  const rwyLightMat = tm(
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 2.2 }),
  );
  const runwayDeck = new THREE.Mesh(tg(new THREE.BoxGeometry(28, 0.14, 340)), runwayMat);
  runwayDeck.position.set(runwayX, 0.07, 0);
  runwayDeck.receiveShadow = true;
  scene.add(runwayDeck);

  // Taxiway connecting Outer Coastal Highway (880m) & Apron to Runway
  const apronDeck = new THREE.Mesh(tg(new THREE.BoxGeometry(58, 0.12, 130)), runwayMat);
  apronDeck.position.set(1045, 0.06, 0);
  scene.add(apronDeck);

  for (let rz = -150; rz <= 150; rz += 18) {
    const dash = new THREE.Mesh(tg(new THREE.BoxGeometry(0.9, 0.16, 8)), stripeWhiteMat);
    dash.position.set(runwayX, 0.08, rz);
    scene.add(dash);
    for (const sx of [-13.4, 13.4]) {
      const edgeLamp = new THREE.Mesh(tg(new THREE.SphereGeometry(0.24, 8, 8)), rwyLightMat);
      edgeLamp.position.set(runwayX + sx, 0.22, rz);
      scene.add(edgeLamp);
    }
  }
  for (const tz of [-162, 162]) {
    for (let tx = -10; tx <= 10; tx += 3.2) {
      const bar = new THREE.Mesh(tg(new THREE.BoxGeometry(1.4, 0.16, 9)), stripeWhiteMat);
      bar.position.set(runwayX + tx, 0.08, tz);
      scene.add(bar);
    }
  }

  // Executive Jet Hangar & ATC Control Tower (x = 1035, z = -38 / +52)
  const hangarArch = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(16, 16, 26, 20, 1, false, 0, Math.PI)),
    tm(new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.72, roughness: 0.28 })),
  );
  hangarArch.rotation.z = Math.PI / 2;
  hangarArch.rotation.y = Math.PI / 2;
  hangarArch.position.set(1035, 0.1, -48);
  scene.add(hangarArch);
  addBoxObstacle(1035, -48, 28, 32);

  const atcShaft = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(2.6, 3.8, 28, 12)),
    tm(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 })),
  );
  atcShaft.position.set(1042, 14, 58);
  const atcCab = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(5.6, 4.0, 4.2, 12)),
    tm(new THREE.MeshPhysicalMaterial({ color: '#0f172a', roughness: 0.06, metalness: 0.5, clearcoat: 1 })),
  );
  atcCab.position.set(1042, 29.5, 58);
  const atcRoof = new THREE.Mesh(tg(new THREE.ConeGeometry(5.8, 2.0, 12)), graniteMat);
  atcRoof.position.set(1042, 32.5, 58);
  scene.add(atcShaft, atcCab, atcRoof);
  addBoxObstacle(1042, 58, 9, 9);

  const airportSign = new THREE.Mesh(
    tg(new THREE.BoxGeometry(18, 3.8, 0.5)),
    tm(
      new THREE.MeshStandardMaterial({
        map: tt(createSignboardTexture('EKO EXECUTIVE AIRPORT', 'PRIVATE JETS · RUNWAY 09R', '#0f172a', '#38bdf8')),
      }),
    ),
  );
  airportSign.rotation.y = -Math.PI / 2;
  airportSign.position.set(1030, 5.2, 12);
  scene.add(airportSign);

  // Showcase parked Gulfstream G700 on Runway Apron
  const displayJet = createVehicleMesh('gulfstream-g700', '#f8fafc', shadowTex);
  displayJet.root.position.set(1056, 0, -12);
  displayJet.root.rotation.y = Math.PI * 0.35;
  scene.add(displayJet.root);
  extraDisposers.push(displayJet.dispose);

  // Eko Superyacht Marina Boardwalk & Offshore Pier (x = 1135..1245, z = -260)
  const teakPierMat = tm(new THREE.MeshStandardMaterial({ color: '#926239', roughness: 0.62 }));
  const stoneQuayMat = tm(new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.68 }));
  const marinaQuay = new THREE.Mesh(tg(new THREE.BoxGeometry(45, 1.1, 44)), stoneQuayMat);
  marinaQuay.position.set(1152, 0.45, -260);
  scene.add(marinaQuay);

  const mainJetty = new THREE.Mesh(tg(new THREE.BoxGeometry(72, 0.65, 11)), teakPierMat);
  mainJetty.position.set(1208, 0.55, -260);
  scene.add(mainJetty);

  for (const fz of [-284, -236]) {
    const finger = new THREE.Mesh(tg(new THREE.BoxGeometry(34, 0.55, 4.5)), teakPierMat);
    finger.position.set(1218, 0.52, fz);
    scene.add(finger);
  }
  const marinaSign = new THREE.Mesh(
    tg(new THREE.BoxGeometry(0.5, 3.4, 15)),
    tm(
      new THREE.MeshStandardMaterial({
        map: tt(createSignboardTexture('EKO SUPERYACHT MARINA', 'DEEP-WATER HARBOR PIER', '#0c4a6e', '#fde047')),
      }),
    ),
  );
  marinaSign.position.set(1148, 3.6, -242);
  scene.add(marinaSign);

  // Showcase moored Azimut Superyacht anchored off the pier
  const displayYacht = createVehicleMesh('azimut-38m', '#f8fafc', shadowTex);
  displayYacht.root.position.set(1235, -0.25, -220);
  displayYacht.root.rotation.y = Math.PI * 0.15;
  scene.add(displayYacht.root);
  extraDisposers.push(displayYacht.dispose);

  // === 14. GLOWING 3D MISSION WAYPOINT BEACON ===
  const missionBeacon = new THREE.Group();
  const beam = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(1.15, 1.5, 42, 16, 1, true)),
    tm(
      new THREE.MeshBasicMaterial({
        color: '#10b981',
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    ),
  );
  beam.position.y = 21;
  const ring = new THREE.Mesh(
    tg(new THREE.RingGeometry(2.1, 2.8, 32)),
    tm(new THREE.MeshBasicMaterial({ color: '#34d399', side: THREE.DoubleSide, transparent: true, opacity: 0.88 })),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.14;
  const diamond = new THREE.Mesh(
    tg(new THREE.OctahedronGeometry(0.95, 0)),
    tm(new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#34d399', emissiveIntensity: 1.5 })),
  );
  diamond.position.y = 3.6;
  missionBeacon.add(beam, ring, diamond);
  missionBeacon.visible = false;
  scene.add(missionBeacon);

  // Live signboard updaters
  const updateHomeSigns = (owners: WorldInteractiveState['homeOwners']) => {
    for (const home of HOME_CATALOG) {
      const mat = homeSignMats.get(home.id);
      if (!mat) continue;
      const rec = owners[home.id];
      const nextTex = rec
        ? createSignboardTexture(home.name, `OWNED BY ${rec.ownerName.toUpperCase()}`, '#064e3b', '#34d399')
        : createSignboardTexture(home.name, `FOR SALE · ₦${(home.priceNaira / 1_000_000).toFixed(1)}M`, '#0f172a', '#f59e0b');
      const old = mat.map;
      mat.map = nextTex;
      mat.needsUpdate = true;
      old?.dispose();
    }
  };

  const updateLandSigns = (owners: WorldInteractiveState['landOwners']) => {
    for (const land of LAND_CATALOG) {
      const mat = landSignMats.get(land.id);
      if (!mat) continue;
      const rec = owners[land.id];
      const nextTex = rec
        ? createSignboardTexture(land.name, `PRIVATE LAND · ${rec.ownerName.toUpperCase()}`, '#064e3b', '#34d399')
        : createSignboardTexture(land.name, `LAND FOR SALE · ${land.sizeLabel}`, '#14532d', '#facc15');
      const old = mat.map;
      mat.map = nextTex;
      mat.needsUpdate = true;
      old?.dispose();
    }
  };

  let lastTod: TimeOfDay | null = null;
  const updateWorld = (dt: number, elapsed: number, timeOfDay: TimeOfDay) => {
    // Rotate Exotic Auto Mall showcase supercars gently
    for (let i = 0; i < showcaseRigs.length; i++) {
      showcaseRigs[i].rotation.y += dt * 0.25 * (i % 2 === 0 ? 1 : -1);
    }

    // Animate preview pets at Paws & Exotic Pet Shop
    for (const pRig of previewPets) {
      animateAnimalRig(pRig, 0.05, dt);
    }

    // Animate & wander 16 Wild Forest animals
    for (const animal of roamingAnimals) {
      if (animal.waitTimer > 0) {
        animal.waitTimer -= dt;
        animateAnimalRig(animal.rig, 0, dt);
        continue;
      }
      const pos = animal.rig.root.position;
      const dx = animal.targetX - pos.x;
      const dz = animal.targetZ - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 1.2) {
        animal.waitTimer = 1.5 + Math.random() * 3.0;
        const ang = Math.random() * Math.PI * 2;
        const rad = 6 + Math.random() * 14;
        animal.targetX = THREE.MathUtils.clamp(animal.homeX + Math.cos(ang) * rad, -162, -66);
        animal.targetZ = THREE.MathUtils.clamp(animal.homeZ + Math.sin(ang) * rad, -148, 22);
      } else {
        const step = animal.speed * dt;
        pos.x += (dx / dist) * step;
        pos.z += (dz / dist) * step;
        const targetRot = Math.atan2(dx, dz);
        let diff = targetRot - animal.rig.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        animal.rig.root.rotation.y += diff * (1 - Math.exp(-5 * dt));
        animateAnimalRig(animal.rig, animal.speed, dt);
      }
    }

    // Animate fountain spray & mission beacon
    fSpray.scale.y = 0.88 + Math.sin(elapsed * 5.2) * 0.14;
    if (missionBeacon.visible) {
      diamond.rotation.y = elapsed * 2.2;
      diamond.position.y = 3.6 + Math.sin(elapsed * 3.2) * 0.45;
      ring.rotation.z = elapsed * 1.4;
    }

    // Apply sky dome & atmospheric lighting when timeOfDay changes
    if (timeOfDay !== lastTod) {
      lastTod = timeOfDay;
      if (timeOfDay === 'morning') {
        const sky = new THREE.Color('#a6d8f5');
        scene.background = sky;
        if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(sky);
        skyDomeMat.map = skyTexMorning;
        skyDomeMat.needsUpdate = true;
        sunLight.color.set('#fff5de');
        sunLight.intensity = 2.35;
        sunLight.position.set(110, 140, 85);
        hemiLight.color.set('#e0f2fe');
        hemiLight.groundColor.set('#4b6b4f');
        hemiLight.intensity = 1.1;
      } else if (timeOfDay === 'golden') {
        const sky = new THREE.Color('#f7b277');
        scene.background = sky;
        if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(sky);
        skyDomeMat.map = skyTexGolden;
        skyDomeMat.needsUpdate = true;
        sunLight.color.set('#ffcf87');
        sunLight.intensity = 2.5;
        sunLight.position.set(-140, 48, 85);
        hemiLight.color.set('#fde68a');
        hemiLight.groundColor.set('#5c4033');
        hemiLight.intensity = 0.88;
      } else {
        const sky = new THREE.Color('#0f1b33');
        scene.background = sky;
        if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(sky);
        skyDomeMat.map = skyTexNight;
        skyDomeMat.needsUpdate = true;
        sunLight.color.set('#93c5fd');
        sunLight.intensity = 0.98;
        sunLight.position.set(-75, 100, -85);
        hemiLight.color.set('#334155');
        hemiLight.groundColor.set('#0f172a');
        hemiLight.intensity = 0.68;
      }
    }
  };

  // Build outer continent biomes, landscaped Zoo, Sahara, Port Docks, Police HQ, Gangster Turf & live NPCs
  const continent = buildContinentExpansion(
    scene,
    shadowTex,
    roadMat,
    roadCrossMat,
    towerTexBlue,
    towerTexSlate,
    towerTexTeal,
    obstacles,
  );
  extraDisposers.push(continent.dispose);

  return {
    obstacles,
    seats,
    homeDoors,
    clickableGround,
    basketballMesh,
    hoopPos: new THREE.Vector3(HOOP_X, HOOP_Y, HOOP_Z),
    missionBeacon,
    continent,
    updateHomeSigns,
    updateLandSigns,
    updateWorld,
    dispose: () => {
      extraDisposers.forEach((fn) => fn());
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
      homeSignMats.forEach((m) => m.map?.dispose());
      landSignMats.forEach((m) => m.map?.dispose());
    },
  };
}
