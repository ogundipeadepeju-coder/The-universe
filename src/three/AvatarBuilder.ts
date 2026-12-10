import * as THREE from 'three';
import {
  OFFICE_DEFINITIONS,
  type AvatarConfig,
  type LifeAnimation,
  type PoliticalOfficeId,
} from '../shared/types.ts';
import { createAnkaraTexture, drawNameplateCanvas } from './ProceduralTextures.ts';

export interface AvatarRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  mouthMesh: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  crownGroup: THREE.Group;
  sashGroup: THREE.Group;
  beadsGroup: THREE.Group;
  nameplateSprite: THREE.Sprite;
  nameplateCanvas: HTMLCanvasElement;
  nameplateTexture: THREE.CanvasTexture;
  config: AvatarConfig;
  officeTitle: PoliticalOfficeId | null;
  currentAnim: LifeAnimation;
  animTime: number;
  emoteOnceTimer: number;
  speakingLevel: number;
  micEnabled: boolean;
  chatMessage: string | null;
  chatExpiresAt: number;
  lastNameplateKey: string;
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
}

export function createAvatarRig(
  config: AvatarConfig,
  shadowTexture: THREE.Texture,
  _isLocal = false,
  officeTitle: PoliticalOfficeId | null = null,
): AvatarRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const tg = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const tm = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const isFemale = config.gender === 'female';
  const scaleMap: Record<AvatarConfig['bodyScale'], { w: number; h: number }> = {
    petite: { w: 0.88, h: 0.94 },
    curvy: { w: 1.0, h: 0.98 },
    balanced: { w: 1.0, h: 1.0 },
    athletic: { w: 1.08, h: 1.04 },
    broad: { w: 1.18, h: 1.06 },
  };
  const sc = scaleMap[config.bodyScale] ?? scaleMap.balanced;
  bodyGroup.scale.set(sc.w, sc.h, sc.w * 0.96);

  // Soft contact shadow
  const sh = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(0.95, 0.95)),
    tm(new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, opacity: 0.45, depthWrite: false })),
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.02;
  root.add(sh);

  // Materials
  const skinMat = tm(new THREE.MeshStandardMaterial({ color: config.skinTone, roughness: 0.56 }));
  const hairMat = tm(new THREE.MeshStandardMaterial({ color: config.hairColor, roughness: 0.72 }));
  let topMat: THREE.MeshStandardMaterial;
  if (config.outfitStyle === 'ankara-blazer') {
    const aTex = createAnkaraTexture(config.topColor, config.accentColor);
    textures.push(aTex);
    topMat = tm(new THREE.MeshStandardMaterial({ map: aTex, roughness: 0.62 }));
  } else {
    topMat = tm(new THREE.MeshStandardMaterial({ color: config.topColor, roughness: 0.58 }));
  }
  const bottomMat = tm(new THREE.MeshStandardMaterial({ color: config.bottomColor, roughness: 0.68 }));
  const shoeMat = tm(new THREE.MeshStandardMaterial({ color: config.shoeColor, roughness: 0.35 }));
  const goldMat = tm(new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.9, roughness: 0.18 }));
  const accentMat = tm(new THREE.MeshStandardMaterial({ color: config.accentColor, roughness: 0.45 }));

  // Sculpted LatheGeometry torso (attractive female hourglass vs well-packed V-taper male!)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.88;
  bodyGroup.add(torsoGroup);

  const lathePts = isFemale
    ? [
        new THREE.Vector2(0.01, -0.05),
        new THREE.Vector2(0.17, 0.0),  // Hips
        new THREE.Vector2(0.18, 0.09),
        new THREE.Vector2(0.118, 0.24), // Sculpted waist
        new THREE.Vector2(0.165, 0.4),  // Bust
        new THREE.Vector2(0.145, 0.52), // Shoulders
        new THREE.Vector2(0.065, 0.56), // Neck base
        new THREE.Vector2(0.01, 0.56),
      ]
    : [
        new THREE.Vector2(0.01, -0.05),
        new THREE.Vector2(0.155, 0.0),  // Pelvis
        new THREE.Vector2(0.148, 0.16), // Trim waist
        new THREE.Vector2(0.195, 0.38), // Broad athletic chest
        new THREE.Vector2(0.215, 0.51), // Well-packed shoulders
        new THREE.Vector2(0.08, 0.56),  // Neck base
        new THREE.Vector2(0.01, 0.56),
      ];
  const torsoGeo = tg(new THREE.LatheGeometry(lathePts, 20));
  torsoGeo.scale(1.08, 1, 0.72);
  const torsoMesh = new THREE.Mesh(torsoGeo, topMat);
  torsoMesh.castShadow = true;
  torsoGroup.add(torsoMesh);

  // Outfit accent styling
  if (config.outfitStyle === 'royal-agbada') {
    const drape = new THREE.Mesh(tg(new THREE.BoxGeometry(0.48, 0.5, 0.24)), topMat);
    drape.position.y = 0.26;
    const embroidery = new THREE.Mesh(tg(new THREE.BoxGeometry(0.16, 0.36, 0.26)), goldMat);
    embroidery.position.y = 0.32;
    torsoGroup.add(drape, embroidery);
  } else if (config.outfitStyle === 'senator-kaftan') {
    const placket = new THREE.Mesh(tg(new THREE.BoxGeometry(0.05, 0.34, 0.04)), goldMat);
    placket.position.set(0, 0.34, 0.13);
    torsoGroup.add(placket);
  } else if (config.outfitStyle === 'racing-jacket') {
    const stripe = new THREE.Mesh(tg(new THREE.BoxGeometry(0.32, 0.06, 0.28)), accentMat);
    stripe.position.set(0, 0.35, 0);
    torsoGroup.add(stripe);
  }

  // Neck
  const neck = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.055, 0.064, 0.12, 12)), skinMat);
  neck.position.y = 0.59;
  torsoGroup.add(neck);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.74;
  torsoGroup.add(headGroup);

  const headMesh = new THREE.Mesh(tg(new THREE.SphereGeometry(0.145, 20, 18)), skinMat);
  headMesh.scale.set(0.94, 1.05, 0.96);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Expressive Eyes (sclera + iris + catchlight)
  const whiteMat = tm(new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  const irisMat = tm(new THREE.MeshBasicMaterial({ color: '#1c1917' }));
  for (const s of [-0.048, 0.048]) {
    const sclera = new THREE.Mesh(tg(new THREE.SphereGeometry(0.022, 10, 10)), whiteMat);
    sclera.position.set(s, 0.015, 0.122);
    const iris = new THREE.Mesh(tg(new THREE.SphereGeometry(0.013, 8, 8)), irisMat);
    iris.position.set(s, 0.015, 0.138);
    const brow = new THREE.Mesh(tg(new THREE.BoxGeometry(0.042, 0.01, 0.01)), hairMat);
    brow.position.set(s, 0.048, 0.134);
    headGroup.add(sclera, iris, brow);
  }

  // Sculpted nose & animated lips/mouth (for voice lip-sync)
  const nose = new THREE.Mesh(tg(new THREE.ConeGeometry(0.016, 0.036, 8)), skinMat);
  nose.rotation.x = Math.PI * 0.4;
  nose.position.set(0, -0.01, 0.144);
  headGroup.add(nose);

  const lipMat = tm(
    new THREE.MeshStandardMaterial({
      color: isFemale ? '#be123c' : '#5c2c24',
      roughness: isFemale ? 0.25 : 0.6,
    }),
  );
  const mouthMesh = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.011, 0.032, 4, 8)), lipMat);
  mouthMesh.rotation.z = Math.PI / 2;
  mouthMesh.position.set(0, -0.052, 0.132);
  headGroup.add(mouthMesh);

  // Hairstyles (10 distinct styles)
  const hairCap = new THREE.Mesh(
    tg(new THREE.SphereGeometry(0.156, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    hairMat,
  );
  hairCap.position.y = 0.02;
  headGroup.add(hairCap);

  if (config.hairStyle === 'silk-waves') {
    const backFlow = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.135, 0.22, 8, 14)), hairMat);
    backFlow.position.set(0, -0.09, -0.06);
    headGroup.add(backFlow);
  } else if (config.hairStyle === 'box-braids') {
    for (let i = -3; i <= 3; i++) {
      const braid = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.016, 0.014, 0.34, 6)), hairMat);
      braid.position.set(i * 0.038, -0.1, -0.09 + Math.abs(i) * 0.015);
      headGroup.add(braid);
    }
  } else if (config.hairStyle === 'afro-puffs') {
    for (const s of [-0.14, 0.14]) {
      const puff = new THREE.Mesh(tg(new THREE.SphereGeometry(0.088, 12, 10)), hairMat);
      puff.position.set(s, 0.12, -0.02);
      headGroup.add(puff);
    }
  } else if (config.hairStyle === 'high-ponytail') {
    const tail = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.052, 0.22, 6, 10)), hairMat);
    tail.position.set(0, 0.08, -0.17);
    tail.rotation.x = -0.5;
    headGroup.add(tail);
  } else if (config.hairStyle === 'chic-bob') {
    const bob = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.155, 0.165, 0.16, 16)), hairMat);
    bob.position.set(0, -0.04, -0.03);
    headGroup.add(bob);
  } else if (config.hairStyle === 'locs-fade' || config.hairStyle === 'curl-top') {
    const topVol = new THREE.Mesh(tg(new THREE.DodecahedronGeometry(0.11, 1)), hairMat);
    topVol.scale.set(1.15, 0.65, 1.15);
    topVol.position.set(0, 0.13, 0.01);
    headGroup.add(topVol);
  }

  // Accessories
  const frameMat = tm(new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.7, roughness: 0.2 }));
  if (config.accessory === 'sunglasses' || config.accessory === 'glasses') {
    const lensMat = tm(
      new THREE.MeshStandardMaterial({
        color: config.accessory === 'sunglasses' ? '#09090b' : '#bae6fd',
        metalness: 0.5,
        roughness: 0.1,
        transparent: config.accessory === 'glasses',
        opacity: config.accessory === 'glasses' ? 0.35 : 0.95,
      }),
    );
    for (const s of [-0.048, 0.048]) {
      const lens = new THREE.Mesh(tg(new THREE.BoxGeometry(0.056, 0.034, 0.014)), lensMat);
      lens.position.set(s, 0.016, 0.148);
      headGroup.add(lens);
    }
    const bridge = new THREE.Mesh(tg(new THREE.BoxGeometry(0.04, 0.01, 0.014)), frameMat);
    bridge.position.set(0, 0.018, 0.148);
    headGroup.add(bridge);
  } else if (config.accessory === 'headphones') {
    const band = new THREE.Mesh(tg(new THREE.TorusGeometry(0.165, 0.016, 8, 20, Math.PI)), accentMat);
    band.position.y = 0.02;
    headGroup.add(band);
    for (const s of [-0.16, 0.16]) {
      const cup = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.048, 0.048, 0.035, 12)), frameMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(s, 0.0, 0);
      headGroup.add(cup);
    }
  } else if (config.accessory === 'gold-hoops') {
    for (const s of [-0.14, 0.14]) {
      const hoop = new THREE.Mesh(tg(new THREE.TorusGeometry(0.032, 0.006, 6, 14)), goldMat);
      hoop.rotation.y = Math.PI / 2;
      hoop.position.set(s, -0.035, 0.01);
      headGroup.add(hoop);
    }
  } else if (config.accessory === 'visor') {
    const brim = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 16, 1, false, -1.1, 2.2)), accentMat);
    brim.position.set(0, 0.075, 0.08);
    headGroup.add(brim);
  }

  // 3D Political & Royal Regalia (toggled by updateAvatarOfficeRegalia)
  const crownGroup = new THREE.Group();
  const crownBand = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.135, 0.125, 0.08, 16)), goldMat);
  crownBand.position.y = 0.165;
  crownGroup.add(crownBand);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spike = new THREE.Mesh(tg(new THREE.ConeGeometry(0.028, 0.09, 6)), goldMat);
    spike.position.set(Math.sin(a) * 0.11, 0.23, Math.cos(a) * 0.11);
    crownGroup.add(spike);
  }
  crownGroup.visible = false;
  headGroup.add(crownGroup);

  const sashGroup = new THREE.Group();
  const sash = new THREE.Mesh(
    tg(new THREE.BoxGeometry(0.07, 0.56, 0.29)),
    tm(new THREE.MeshStandardMaterial({ color: '#008751', roughness: 0.4 })),
  );
  sash.position.set(0, 0.28, 0);
  sash.rotation.z = 0.48;
  sashGroup.add(sash);
  sashGroup.visible = false;
  torsoGroup.add(sashGroup);

  const beadsGroup = new THREE.Group();
  const coralMat = tm(new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.25 }));
  const beads = new THREE.Mesh(tg(new THREE.TorusGeometry(0.11, 0.024, 8, 16)), coralMat);
  beads.rotation.x = Math.PI * 0.48;
  beads.position.set(0, 0.5, 0.02);
  beadsGroup.add(beads);
  beadsGroup.visible = false;
  torsoGroup.add(beadsGroup);

  // Articulated Arms & Forearms
  const armR = isFemale ? 0.044 : 0.056;
  const shoulderX = isFemale ? 0.195 : 0.25;
  const buildArm = (side: -1 | 1) => {
    const upperPivot = new THREE.Group();
    upperPivot.position.set(side * shoulderX, 0.47, 0);
    const upper = new THREE.Mesh(tg(new THREE.CapsuleGeometry(armR, 0.2, 6, 10)), topMat);
    upper.position.y = -0.13;
    upper.castShadow = true;
    upperPivot.add(upper);

    const forePivot = new THREE.Group();
    forePivot.position.y = -0.27;
    const fore = new THREE.Mesh(tg(new THREE.CapsuleGeometry(armR * 0.85, 0.18, 6, 10)), skinMat);
    fore.position.y = -0.12;
    const hand = new THREE.Mesh(tg(new THREE.SphereGeometry(armR * 0.88, 8, 8)), skinMat);
    hand.position.y = -0.24;
    forePivot.add(fore, hand);
    upperPivot.add(forePivot);
    torsoGroup.add(upperPivot);
    return { upperPivot, forePivot };
  };
  const lArm = buildArm(-1);
  const rArm = buildArm(1);

  // Articulated Legs & Shins
  const legR = isFemale ? 0.062 : 0.068;
  const hipX = isFemale ? 0.095 : 0.105;
  const buildLeg = (side: -1 | 1) => {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(side * hipX, 0.86, 0);
    const thigh = new THREE.Mesh(tg(new THREE.CapsuleGeometry(legR, 0.32, 6, 10)), bottomMat);
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    hipPivot.add(thigh);

    const shinPivot = new THREE.Group();
    shinPivot.position.y = -0.41;
    const shin = new THREE.Mesh(tg(new THREE.CapsuleGeometry(legR * 0.82, 0.3, 6, 10)), bottomMat);
    shin.position.y = -0.19;
    const shoe = new THREE.Mesh(tg(new THREE.BoxGeometry(0.11, 0.085, 0.22)), shoeMat);
    shoe.position.set(0, -0.39, 0.045);
    shinPivot.add(shin, shoe);
    hipPivot.add(shinPivot);
    bodyGroup.add(hipPivot);
    return { hipPivot, shinPivot };
  };
  const lLeg = buildLeg(-1);
  const rLeg = buildLeg(1);

  // Floating Nameplate Sprite
  const nameplateCanvas = document.createElement('canvas');
  nameplateCanvas.width = 512;
  nameplateCanvas.height = 180;
  const nameplateTexture = new THREE.CanvasTexture(nameplateCanvas);
  nameplateTexture.colorSpace = THREE.SRGBColorSpace;
  textures.push(nameplateTexture);

  const spriteMat = tm(
    new THREE.SpriteMaterial({ map: nameplateTexture, transparent: true, depthTest: false }),
  );
  const nameplateSprite = new THREE.Sprite(spriteMat);
  nameplateSprite.scale.set(2.35, 0.82, 1);
  nameplateSprite.position.y = 2.15 * sc.h;
  root.add(nameplateSprite);

  const rig: AvatarRig = {
    root,
    bodyGroup,
    torsoGroup,
    headGroup,
    mouthMesh,
    leftArm: lArm.upperPivot,
    rightArm: rArm.upperPivot,
    leftForearm: lArm.forePivot,
    rightForearm: rArm.forePivot,
    leftLeg: lLeg.hipPivot,
    rightLeg: rLeg.hipPivot,
    leftShin: lLeg.shinPivot,
    rightShin: rLeg.shinPivot,
    crownGroup,
    sashGroup,
    beadsGroup,
    nameplateSprite,
    nameplateCanvas,
    nameplateTexture,
    config,
    officeTitle,
    currentAnim: 'idle',
    animTime: 0,
    emoteOnceTimer: 0,
    speakingLevel: 0,
    micEnabled: false,
    chatMessage: null,
    chatExpiresAt: 0,
    lastNameplateKey: '',
    geometries,
    materials,
    textures,
  };

  updateAvatarOfficeRegalia(rig, officeTitle);
  updateAvatarNameplate(rig, Date.now());
  return rig;
}

export function updateAvatarOfficeRegalia(
  rig: AvatarRig,
  officeTitle: PoliticalOfficeId | null,
): void {
  rig.officeTitle = officeTitle;
  rig.crownGroup.visible = officeTitle === 'king' || officeTitle === 'chief';
  rig.sashGroup.visible =
    officeTitle === 'president' || officeTitle === 'governor' || officeTitle === 'senator';
  rig.beadsGroup.visible = officeTitle === 'king' || officeTitle === 'chief';
}

export function updateAvatarNameplate(rig: AvatarRig, nowEpoch: number): void {
  const activeChat = rig.chatMessage && rig.chatExpiresAt > nowEpoch ? rig.chatMessage : null;
  const speaking = rig.speakingLevel > 0.06;
  const officeLabel = rig.officeTitle
    ? OFFICE_DEFINITIONS.find((o) => o.id === rig.officeTitle)?.badgeLabel ?? null
    : null;
  const key = `${rig.config.name}|${rig.config.accentColor}|${speaking ? 1 : 0}|${rig.micEnabled ? 1 : 0}|${activeChat ?? ''}|${officeLabel ?? ''}`;
  if (key === rig.lastNameplateKey) return;
  rig.lastNameplateKey = key;

  drawNameplateCanvas(
    rig.nameplateCanvas,
    rig.config.name,
    rig.config.accentColor,
    speaking,
    rig.micEnabled,
    activeChat,
    officeLabel,
  );
  rig.nameplateTexture.needsUpdate = true;
}

export function disposeAvatarRig(rig: AvatarRig): void {
  rig.geometries.forEach((g) => g.dispose());
  rig.materials.forEach((m) => m.dispose());
  rig.textures.forEach((t) => t.dispose());
}
