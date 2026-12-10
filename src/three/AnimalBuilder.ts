import * as THREE from 'three';
import type { PetSpeciesId, WildAnimalSpecies } from '../shared/types.ts';
import { createSpottedFurTexture, createZebraStripeTexture } from './ProceduralTextures.ts';

export interface AnimalRig {
  root: THREE.Group;
  legs: THREE.Object3D[];
  wings: THREE.Object3D[];
  headGroup: THREE.Group;
  tail: THREE.Object3D | null;
  trunk?: THREE.Object3D | null;
  ears?: THREE.Object3D[];
  isBird: boolean;
  phase: number;
  dispose: () => void;
}

export function animateAnimalRig(rig: AnimalRig, speed: number, dt: number): void {
  rig.phase += dt * (speed > 0.2 ? Math.min(13, 4.6 + speed * 1.25) : 1.9);

  if (rig.isBird) {
    const flap = Math.sin(rig.phase * 2.5) * (speed > 0.2 ? 0.8 : 0.4);
    if (rig.wings[0]) rig.wings[0].rotation.z = flap;
    if (rig.wings[1]) rig.wings[1].rotation.z = -flap;
    rig.headGroup.position.y = Math.sin(rig.phase * 1.2) * 0.04;
    return;
  }

  const stride = speed > 0.12 ? Math.min(0.58, 0.2 + speed * 0.075) : 0;
  for (let i = 0; i < rig.legs.length; i++) {
    // Natural diagonal quadruped gait (FL+BR together, FR+BL together)
    const phaseOffset = i === 0 || i === 3 ? 0 : Math.PI;
    rig.legs[i].rotation.x = Math.sin(rig.phase + phaseOffset) * stride;
  }

  if (rig.tail) {
    rig.tail.rotation.y = Math.sin(rig.phase * (speed > 0.2 ? 1.8 : 1.05)) * 0.34;
    rig.tail.rotation.x = -0.35 + Math.cos(rig.phase * 0.9) * 0.08;
  }

  if (rig.trunk) {
    rig.trunk.rotation.x = Math.sin(rig.phase * 0.75) * 0.16;
  }

  if (rig.ears && rig.ears.length === 2) {
    const earFlap = Math.sin(rig.phase * 0.9) * 0.12;
    rig.ears[0].rotation.y = -0.25 + earFlap;
    rig.ears[1].rotation.y = 0.25 - earFlap;
  }

  // Gentle natural breathing & head scan
  rig.headGroup.rotation.x = Math.sin(rig.phase * 0.55) * 0.055;
  rig.headGroup.rotation.y = speed > 0.2 ? 0 : Math.sin(rig.phase * 0.32) * 0.18;
}

/**
 * Generates an organic contoured animal torso using LatheGeometry oriented along Z.
 */
function createOrganicTorso(
  length: number,
  chestR: number,
  waistR: number,
  hipR: number,
  scaleX = 0.85,
  scaleY = 1.0,
): THREE.BufferGeometry {
  const hl = length * 0.5;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -hl),
    new THREE.Vector2(hipR * 0.72, -hl * 0.88),
    new THREE.Vector2(hipR, -hl * 0.55),
    new THREE.Vector2(waistR, -hl * 0.05),
    new THREE.Vector2(chestR * 0.98, hl * 0.45),
    new THREE.Vector2(chestR * 0.85, hl * 0.82),
    new THREE.Vector2(0.01, hl),
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  geo.rotateX(Math.PI / 2);
  geo.scale(scaleX, scaleY, 1);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a professional two-segment sculpted animal leg with paw or hoof.
 */
function buildSculptedLeg(
  legH: number,
  topR: number,
  midR: number,
  botR: number,
  bodyMat: THREE.Material,
  footMat: THREE.Material,
  isHoof: boolean,
  tg: <T extends THREE.BufferGeometry>(g: T) => T,
): THREE.Group {
  const pivot = new THREE.Group();

  // Muscular upper shoulder/thigh
  const upperH = legH * 0.52;
  const upper = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(topR, midR, upperH, 12)),
    bodyMat,
  );
  upper.position.y = -upperH * 0.45;
  upper.castShadow = true;
  pivot.add(upper);

  // Rounded knee/joint cap
  const knee = new THREE.Mesh(tg(new THREE.SphereGeometry(midR * 1.04, 10, 8)), bodyMat);
  knee.position.y = -upperH * 0.92;
  pivot.add(knee);

  // Slender lower shin/canon bone
  const lowerH = legH * 0.5;
  const lower = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(midR * 0.92, botR, lowerH, 12)),
    bodyMat,
  );
  lower.position.y = -upperH * 0.9 - lowerH * 0.48;
  lower.castShadow = true;
  pivot.add(lower);

  // Foot (hoof or paw)
  if (isHoof) {
    const hoof = new THREE.Mesh(
      tg(new THREE.CylinderGeometry(botR * 1.05, botR * 1.32, 0.1, 12)),
      footMat,
    );
    hoof.position.set(0, -legH + 0.04, 0.02);
    pivot.add(hoof);
  } else {
    const paw = new THREE.Mesh(tg(new THREE.SphereGeometry(botR * 1.38, 12, 8)), footMat);
    paw.scale.set(1.05, 0.52, 1.35);
    paw.position.set(0, -legH + botR * 0.45, botR * 0.35);
    pivot.add(paw);
  }

  return pivot;
}

export function createWildAnimalRig(
  species: WildAnimalSpecies,
  shadowTexture: THREE.Texture,
): AnimalRig {
  const root = new THREE.Group();
  const legs: THREE.Object3D[] = [];
  const ears: THREE.Object3D[] = [];
  const headGroup = new THREE.Group();
  let trunkRef: THREE.Object3D | null = null;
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

  const darkEyeMat = tm(
    new THREE.MeshPhysicalMaterial({ color: '#09090b', roughness: 0.05, clearcoat: 1.0 }),
  );
  const eyeGlintMat = tm(
    new THREE.MeshBasicMaterial({ color: '#ffffff' }),
  );
  const noseMat = tm(new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.45 }));
  const hoofMat = tm(new THREE.MeshStandardMaterial({ color: '#1c1917', roughness: 0.6 }));
  const ivoryMat = tm(new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.25 }));

  const addExpressiveEyes = (
    parent: THREE.Object3D,
    xOff: number,
    yOff: number,
    zOff: number,
    r = 0.042,
  ) => {
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(tg(new THREE.SphereGeometry(r, 12, 10)), darkEyeMat);
      eye.position.set(sx * xOff, yOff, zOff);
      parent.add(eye);

      const glint = new THREE.Mesh(tg(new THREE.SphereGeometry(r * 0.28, 6, 6)), eyeGlintMat);
      glint.position.set(sx * (xOff + r * 0.2), yOff + r * 0.32, zOff + r * 0.78);
      parent.add(glint);
    }
  };

  let scale = 1.0;
  let bodyLen = 1.75;
  let legH = 0.85;
  let legSpreadX = 0.3;
  let frontLegZ = 0.56;
  let backLegZ = -0.56;
  let torsoY = 0.95;
  let tail: THREE.Object3D | null = null;
  let bodyMat: THREE.MeshStandardMaterial;

  if (species === 'elephant') {
    scale = 1.38;
    bodyLen = 2.45;
    legH = 1.18;
    legSpreadX = 0.48;
    frontLegZ = 0.72;
    backLegZ = -0.74;
    torsoY = 1.46;

    bodyMat = tm(new THREE.MeshStandardMaterial({ color: '#6b7280', roughness: 0.88 }));
    const padMat = tm(new THREE.MeshStandardMaterial({ color: '#9ca3af', roughness: 0.8 }));

    // Contoured elephant torso with sloped back
    const torso = new THREE.Mesh(
      tg(createOrganicTorso(bodyLen, 0.82, 0.78, 0.72, 0.86, 1.02)),
      bodyMat,
    );
    torso.position.set(0, torsoY, 0);
    torso.castShadow = true;
    torso.receiveShadow = true;
    root.add(torso);

    // Sculpted thick pillar legs with toenail trim
    const legCoords = [
      [-legSpreadX, frontLegZ],
      [legSpreadX, frontLegZ],
      [-legSpreadX, backLegZ],
      [legSpreadX, backLegZ],
    ];
    for (const [lx, lz] of legCoords) {
      const leg = buildSculptedLeg(legH, 0.25, 0.21, 0.19, bodyMat, padMat, true, tg);
      leg.position.set(lx, legH, lz);
      root.add(leg);
      legs.push(leg);
    }

    // Domed sculpted head
    headGroup.position.set(0, torsoY + 0.32, bodyLen * 0.48);
    root.add(headGroup);

    const cranium = new THREE.Mesh(tg(new THREE.SphereGeometry(0.54, 18, 14)), bodyMat);
    cranium.scale.set(0.95, 1.08, 1.05);
    cranium.castShadow = true;
    headGroup.add(cranium);

    addExpressiveEyes(headGroup, 0.36, 0.08, 0.36, 0.048);

    // Wide sculpted African elephant ears
    const earShape = new THREE.Shape();
    earShape.moveTo(0, 0.35);
    earShape.bezierCurveTo(0.45, 0.42, 0.68, 0.05, 0.56, -0.35);
    earShape.bezierCurveTo(0.42, -0.62, 0.12, -0.48, 0, -0.2);
    const earGeo = tg(
      new THREE.ExtrudeGeometry(earShape, {
        depth: 0.04,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 3,
      }),
    );
    for (const sx of [-1, 1]) {
      const earPivot = new THREE.Group();
      earPivot.position.set(sx * 0.44, 0.12, -0.05);
      const earMesh = new THREE.Mesh(earGeo, bodyMat);
      earMesh.scale.x = sx;
      earMesh.castShadow = true;
      earPivot.add(earMesh);
      headGroup.add(earPivot);
      ears.push(earPivot);
    }

    // Smooth curved elephant trunk using TubeGeometry
    const trunkPivot = new THREE.Group();
    trunkPivot.position.set(0, -0.06, 0.48);
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.32, 0.22),
      new THREE.Vector3(0, -0.78, 0.28),
      new THREE.Vector3(0, -1.16, 0.16),
      new THREE.Vector3(0, -1.24, 0.32),
    ]);
    const trunkMesh = new THREE.Mesh(
      tg(new THREE.TubeGeometry(trunkCurve, 18, 0.105, 10, false)),
      bodyMat,
    );
    trunkMesh.castShadow = true;
    trunkPivot.add(trunkMesh);
    headGroup.add(trunkPivot);
    trunkRef = trunkPivot;

    // Curved ivory tusks
    for (const sx of [-1, 1]) {
      const tuskCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 0.22, -0.18, 0.34),
        new THREE.Vector3(sx * 0.3, -0.32, 0.68),
        new THREE.Vector3(sx * 0.26, -0.14, 1.02),
      ]);
      const tusk = new THREE.Mesh(
        tg(new THREE.TubeGeometry(tuskCurve, 12, 0.045, 8, false)),
        ivoryMat,
      );
      tusk.castShadow = true;
      headGroup.add(tusk);
    }

    // Tail with dark tuft
    const tGroup = new THREE.Group();
    tGroup.position.set(0, torsoY - 0.12, -bodyLen * 0.46);
    const tShaft = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.035, 0.02, 0.72, 8)), bodyMat);
    tShaft.position.set(0, -0.34, -0.08);
    tGroup.add(tShaft);
    const tuft = new THREE.Mesh(tg(new THREE.ConeGeometry(0.06, 0.16, 8)), hoofMat);
    tuft.position.set(0, -0.72, -0.1);
    tuft.rotation.x = Math.PI;
    tGroup.add(tuft);
    root.add(tGroup);
    tail = tGroup;
  } else if (species === 'giraffe') {
    scale = 1.15;
    bodyLen = 1.9;
    legH = 1.72;
    legSpreadX = 0.28;
    frontLegZ = 0.62;
    backLegZ = -0.62;
    torsoY = 1.88;

    const spotTex = createSpottedFurTexture('#f59e0b', '#78350f');
    texs.push(spotTex);
    bodyMat = tm(new THREE.MeshStandardMaterial({ map: spotTex, roughness: 0.78 }));
    const maneMat = tm(new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.9 }));

    // Sloped giraffe torso (taller at front shoulders!)
    const torso = new THREE.Mesh(
      tg(createOrganicTorso(bodyLen, 0.56, 0.48, 0.46, 0.76, 1.02)),
      bodyMat,
    );
    torso.position.set(0, torsoY, 0);
    torso.rotation.x = -0.22;
    torso.castShadow = true;
    root.add(torso);

    // Tall slender legs
    const legCoords = [
      [-legSpreadX, frontLegZ, legH + 0.14],
      [legSpreadX, frontLegZ, legH + 0.14],
      [-legSpreadX, backLegZ, legH - 0.08],
      [legSpreadX, backLegZ, legH - 0.08],
    ];
    for (const [lx, lz, lh] of legCoords) {
      const leg = buildSculptedLeg(lh, 0.13, 0.085, 0.065, bodyMat, hoofMat, true, tg);
      leg.position.set(lx, lh, lz);
      root.add(leg);
      legs.push(leg);
    }

    // Long graceful tapered neck + dorsal mane ridge
    const neck = new THREE.Mesh(
      tg(new THREE.CylinderGeometry(0.14, 0.3, 2.15, 14)),
      bodyMat,
    );
    neck.position.set(0, torsoY + 1.05, 0.92);
    neck.rotation.x = 0.28;
    neck.castShadow = true;
    root.add(neck);

    const maneRidge = new THREE.Mesh(
      tg(new THREE.BoxGeometry(0.045, 2.0, 0.09)),
      maneMat,
    );
    maneRidge.position.set(0, torsoY + 1.08, 0.74);
    maneRidge.rotation.x = 0.28;
    root.add(maneRidge);

    headGroup.position.set(0, torsoY + 2.02, 1.24);
    root.add(headGroup);

    const skull = new THREE.Mesh(tg(new THREE.SphereGeometry(0.2, 14, 12)), bodyMat);
    skull.scale.set(0.82, 0.88, 1.25);
    headGroup.add(skull);

    const muzzle = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.085, 0.13, 0.34, 12)), bodyMat);
    muzzle.rotation.x = Math.PI * 0.58;
    muzzle.position.set(0, -0.05, 0.28);
    headGroup.add(muzzle);

    addExpressiveEyes(headGroup, 0.13, 0.05, 0.12, 0.032);

    // Ossicones (horns) + angled ears
    for (const sx of [-1, 1]) {
      const oss = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.02, 0.025, 0.2, 8)), maneMat);
      oss.position.set(sx * 0.075, 0.2, -0.02);
      headGroup.add(oss);
      const knob = new THREE.Mesh(tg(new THREE.SphereGeometry(0.03, 8, 8)), maneMat);
      knob.position.set(sx * 0.075, 0.31, -0.02);
      headGroup.add(knob);

      const ear = new THREE.Mesh(tg(new THREE.ConeGeometry(0.045, 0.18, 8)), bodyMat);
      ear.position.set(sx * 0.18, 0.1, -0.08);
      ear.rotation.z = sx * -1.05;
      headGroup.add(ear);
    }

    const tGroup = new THREE.Group();
    tGroup.position.set(0, torsoY - 0.16, -bodyLen * 0.45);
    const tShaft = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.025, 0.015, 0.78, 8)), bodyMat);
    tShaft.position.set(0, -0.38, -0.04);
    tGroup.add(tShaft);
    const tuft = new THREE.Mesh(tg(new THREE.SphereGeometry(0.055, 8, 8)), maneMat);
    tuft.position.set(0, -0.78, -0.05);
    tGroup.add(tuft);
    root.add(tGroup);
    tail = tGroup;
  } else if (species === 'gorilla') {
    scale = 1.08;
    bodyLen = 1.25;
    torsoY = 0.96;

    bodyMat = tm(new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.88 }));
    const silverMat = tm(new THREE.MeshStandardMaterial({ color: '#9ca3af', roughness: 0.82 }));
    const skinMat = tm(new THREE.MeshStandardMaterial({ color: '#27272a', roughness: 0.65 }));

    // Broad muscular chest & barrel torso tilted upward
    const torso = new THREE.Mesh(
      tg(createOrganicTorso(bodyLen, 0.58, 0.48, 0.46, 1.04, 0.95)),
      bodyMat,
    );
    torso.position.set(0, torsoY, 0);
    torso.rotation.x = -0.58;
    torso.castShadow = true;
    root.add(torso);

    // Silverback saddle highlight
    const saddle = new THREE.Mesh(tg(new THREE.SphereGeometry(0.46, 16, 12)), silverMat);
    saddle.scale.set(1.06, 0.56, 1.08);
    saddle.position.set(0, torsoY + 0.16, -0.08);
    saddle.rotation.x = -0.52;
    root.add(saddle);

    // Long knuckle-walking front arms
    for (const sx of [-0.52, 0.52]) {
      const arm = buildSculptedLeg(1.16, 0.19, 0.16, 0.14, bodyMat, skinMat, false, tg);
      arm.position.set(sx, 1.18, 0.38);
      root.add(arm);
      legs.push(arm);
    }
    // Shorter stout rear legs
    for (const sx of [-0.32, 0.32]) {
      const rLeg = buildSculptedLeg(0.76, 0.19, 0.15, 0.13, bodyMat, skinMat, false, tg);
      rLeg.position.set(sx, 0.76, -0.44);
      root.add(rLeg);
      legs.push(rLeg);
    }

    // Sagittal-crest gorilla head
    headGroup.position.set(0, 1.48, 0.46);
    root.add(headGroup);

    const skull = new THREE.Mesh(tg(new THREE.SphereGeometry(0.28, 16, 14)), bodyMat);
    skull.scale.set(0.95, 1.12, 1.0);
    headGroup.add(skull);

    const brow = new THREE.Mesh(tg(new THREE.BoxGeometry(0.32, 0.08, 0.18)), skinMat);
    brow.position.set(0, 0.05, 0.2);
    headGroup.add(brow);

    const jaw = new THREE.Mesh(tg(new THREE.SphereGeometry(0.17, 12, 10)), skinMat);
    jaw.scale.set(0.92, 0.85, 1.05);
    jaw.position.set(0, -0.1, 0.18);
    headGroup.add(jaw);

    addExpressiveEyes(headGroup, 0.085, 0.02, 0.24, 0.026);
  } else {
    // Lion, Leopard, Zebra, Antelope
    const isCat = species === 'lion' || species === 'leopard';
    const isHooved = !isCat;
    bodyLen = species === 'zebra' ? 1.88 : species === 'lion' ? 1.86 : 1.56;
    legH = species === 'antelope' ? 1.05 : species === 'zebra' ? 1.0 : species === 'lion' ? 0.84 : 0.72;
    legSpreadX = species === 'antelope' ? 0.21 : 0.28;
    frontLegZ = bodyLen * 0.33;
    backLegZ = -bodyLen * 0.33;
    torsoY = legH + (isCat ? 0.22 : 0.28);

    if (species === 'zebra') {
      const zTex = createZebraStripeTexture();
      texs.push(zTex);
      bodyMat = tm(new THREE.MeshStandardMaterial({ map: zTex, roughness: 0.74 }));
    } else if (species === 'leopard') {
      const lTex = createSpottedFurTexture('#e29a2b', '#1c1917');
      texs.push(lTex);
      bodyMat = tm(new THREE.MeshStandardMaterial({ map: lTex, roughness: 0.76 }));
    } else if (species === 'antelope') {
      bodyMat = tm(new THREE.MeshStandardMaterial({ color: '#b47441', roughness: 0.8 }));
    } else {
      bodyMat = tm(new THREE.MeshStandardMaterial({ color: '#d4a14a', roughness: 0.8 }));
    }

    const chestR = species === 'lion' ? 0.42 : species === 'zebra' ? 0.43 : 0.34;
    const waistR = isCat ? chestR * 0.76 : chestR * 0.88;
    const hipR = chestR * 0.92;

    const torso = new THREE.Mesh(
      tg(createOrganicTorso(bodyLen, chestR, waistR, hipR, 0.84, 0.96)),
      bodyMat,
    );
    torso.position.set(0, torsoY, 0);
    torso.castShadow = true;
    torso.receiveShadow = true;
    root.add(torso);

    const topR = isCat ? 0.13 : species === 'zebra' ? 0.125 : 0.095;
    const midR = topR * 0.72;
    const botR = topR * 0.56;
    const legCoords = [
      [-legSpreadX, frontLegZ],
      [legSpreadX, frontLegZ],
      [-legSpreadX, backLegZ],
      [legSpreadX, backLegZ],
    ];
    for (const [lx, lz] of legCoords) {
      const leg = buildSculptedLeg(
        legH,
        topR,
        midR,
        botR,
        bodyMat,
        isHooved ? hoofMat : bodyMat,
        isHooved,
        tg,
      );
      leg.position.set(lx, legH, lz);
      root.add(leg);
      legs.push(leg);
    }

    // Neck + Head
    const neckLen = species === 'zebra' ? 0.78 : species === 'antelope' ? 0.68 : 0.42;
    const neck = new THREE.Mesh(
      tg(new THREE.CylinderGeometry(chestR * 0.48, chestR * 0.68, neckLen, 14)),
      bodyMat,
    );
    neck.position.set(
      0,
      torsoY + (isHooved ? 0.34 : 0.12),
      bodyLen * 0.42 + (isHooved ? 0.1 : 0.04),
    );
    neck.rotation.x = isHooved ? 0.55 : 1.05;
    neck.castShadow = true;
    root.add(neck);

    headGroup.position.set(
      0,
      torsoY + (isHooved ? 0.62 : 0.22),
      bodyLen * 0.48 + (isHooved ? 0.28 : 0.18),
    );
    root.add(headGroup);

    const headR = species === 'lion' ? 0.28 : species === 'zebra' ? 0.23 : 0.2;
    const cranium = new THREE.Mesh(tg(new THREE.SphereGeometry(headR, 16, 12)), bodyMat);
    cranium.scale.set(0.92, 0.9, isHooved ? 1.25 : 1.05);
    cranium.castShadow = true;
    headGroup.add(cranium);

    const muzzleLen = isHooved ? 0.38 : 0.22;
    const muzzle = new THREE.Mesh(
      tg(new THREE.CylinderGeometry(headR * 0.42, headR * 0.64, muzzleLen, 12)),
      species === 'antelope'
        ? tm(new THREE.MeshStandardMaterial({ color: '#f3e8d2', roughness: 0.8 }))
        : bodyMat,
    );
    muzzle.rotation.x = Math.PI * (isHooved ? 0.6 : 0.52);
    muzzle.position.set(0, -headR * 0.22, headR * 0.95);
    headGroup.add(muzzle);

    const nose = new THREE.Mesh(tg(new THREE.SphereGeometry(headR * 0.2, 10, 8)), noseMat);
    nose.position.set(0, -headR * 0.2, headR * 0.95 + muzzleLen * 0.48);
    headGroup.add(nose);

    addExpressiveEyes(headGroup, headR * 0.56, headR * 0.16, headR * 0.64, headR * 0.14);

    // Ears
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(
        tg(
          isCat
            ? new THREE.SphereGeometry(headR * 0.26, 10, 8)
            : new THREE.ConeGeometry(headR * 0.2, headR * 0.72, 8),
        ),
        bodyMat,
      );
      ear.position.set(sx * headR * 0.68, headR * 0.66, -headR * 0.14);
      if (!isCat) ear.rotation.z = sx * -0.45;
      headGroup.add(ear);
    }

    // Species-specific signature detail
    if (species === 'lion') {
      const maneMat = tm(new THREE.MeshStandardMaterial({ color: '#5c2c0c', roughness: 0.95 }));
      const maneCore = new THREE.Mesh(tg(new THREE.SphereGeometry(0.42, 16, 14)), maneMat);
      maneCore.scale.set(1.06, 1.14, 0.82);
      maneCore.position.set(0, 0.02, -0.09);
      maneCore.castShadow = true;
      headGroup.add(maneCore);
      // Layered mane ruff puffs for realistic silhouette
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const puff = new THREE.Mesh(tg(new THREE.DodecahedronGeometry(0.14, 1)), maneMat);
        puff.position.set(Math.cos(ang) * 0.34, Math.sin(ang) * 0.36 + 0.02, -0.1);
        headGroup.add(puff);
      }
    } else if (species === 'zebra') {
      const mane = new THREE.Mesh(
        tg(new THREE.BoxGeometry(0.06, neckLen * 0.95, 0.14)),
        hoofMat,
      );
      mane.position.set(0, torsoY + 0.42, bodyLen * 0.38);
      mane.rotation.x = 0.55;
      root.add(mane);
    } else if (species === 'antelope') {
      // Curved lyre horns
      for (const sx of [-1, 1]) {
        const hCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx * 0.06, headR * 0.7, -0.02),
          new THREE.Vector3(sx * 0.18, headR * 1.65, -0.22),
          new THREE.Vector3(sx * 0.11, headR * 2.45, -0.12),
        ]);
        const horn = new THREE.Mesh(
          tg(new THREE.TubeGeometry(hCurve, 10, 0.022, 8, false)),
          hoofMat,
        );
        headGroup.add(horn);
      }
    }

    // Swaying contoured tail
    const tGroup = new THREE.Group();
    tGroup.position.set(0, torsoY + 0.04, -bodyLen * 0.45);
    const tLen = isCat ? 0.86 : 0.54;
    const tShaft = new THREE.Mesh(
      tg(new THREE.CylinderGeometry(0.036, 0.02, tLen, 8)),
      bodyMat,
    );
    tShaft.position.set(0, -tLen * 0.44, -0.12);
    tShaft.rotation.x = 0.25;
    tGroup.add(tShaft);
    if (species === 'lion' || species === 'zebra') {
      const tuft = new THREE.Mesh(
        tg(new THREE.SphereGeometry(0.065, 8, 8)),
        species === 'lion'
          ? tm(new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.9 }))
          : hoofMat,
      );
      tuft.position.set(0, -tLen * 0.9, -0.22);
      tGroup.add(tuft);
    }
    root.add(tGroup);
    tail = tGroup;
  }

  // Soft contact shadow underneath
  const shadow = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(bodyLen * 1.15, bodyLen * 0.92)),
    tm(
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    ),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  root.scale.setScalar(scale);

  return {
    root,
    legs,
    wings: [],
    headGroup,
    tail,
    trunk: trunkRef,
    ears,
    isBird: false,
    phase: Math.random() * Math.PI * 2,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    },
  };
}

export function createPetCompanionRig(
  species: PetSpeciesId,
  shadowTexture: THREE.Texture,
): AnimalRig {
  const root = new THREE.Group();
  const legs: THREE.Object3D[] = [];
  const wings: THREE.Object3D[] = [];
  const headGroup = new THREE.Group();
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

  const eyeMat = tm(
    new THREE.MeshPhysicalMaterial({ color: '#0f172a', roughness: 0.06, clearcoat: 1.0 }),
  );
  const darkMat = tm(new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 }));

  if (species === 'african-parrot') {
    const bodyMat = tm(new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.72 }));
    const tailMat = tm(new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.65 }));

    const body = new THREE.Mesh(tg(new THREE.SphereGeometry(0.17, 14, 12)), bodyMat);
    body.scale.set(0.82, 0.88, 1.38);
    body.position.set(0, 1.45, 0);
    body.castShadow = true;
    root.add(body);

    headGroup.position.set(0, 1.56, 0.22);
    root.add(headGroup);
    const head = new THREE.Mesh(tg(new THREE.SphereGeometry(0.11, 12, 10)), bodyMat);
    headGroup.add(head);

    const beak = new THREE.Mesh(tg(new THREE.ConeGeometry(0.042, 0.12, 8)), darkMat);
    beak.rotation.x = Math.PI * 0.62;
    beak.position.set(0, -0.02, 0.12);
    headGroup.add(beak);

    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(tg(new THREE.SphereGeometry(0.018, 8, 8)), eyeMat);
      eye.position.set(sx * 0.068, 0.02, 0.068);
      headGroup.add(eye);

      const wingPivot = new THREE.Group();
      wingPivot.position.set(sx * 0.12, 1.48, 0.02);
      const wing = new THREE.Mesh(tg(new THREE.BoxGeometry(0.36, 0.03, 0.2)), bodyMat);
      wing.position.x = sx * 0.18;
      wingPivot.add(wing);
      root.add(wingPivot);
      wings.push(wingPivot);
    }

    const tailMesh = new THREE.Mesh(tg(new THREE.ConeGeometry(0.08, 0.26, 8)), tailMat);
    tailMesh.rotation.x = -Math.PI * 0.55;
    tailMesh.position.set(0, 1.4, -0.26);
    root.add(tailMesh);

    const shadow = new THREE.Mesh(
      tg(new THREE.PlaneGeometry(0.45, 0.45)),
      tm(
        new THREE.MeshBasicMaterial({
          map: shadowTexture,
          transparent: true,
          opacity: 0.25,
          depthWrite: false,
        }),
      ),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    root.add(shadow);

    return {
      root,
      legs,
      wings,
      headGroup,
      tail: tailMesh,
      isBird: true,
      phase: Math.random() * Math.PI * 2,
      dispose: () => {
        geos.forEach((g) => g.dispose());
        mats.forEach((m) => m.dispose());
        texs.forEach((t) => t.dispose());
      },
    };
  }

  let primary = '#d97706';
  let secondary = '#fde68a';
  let bodyLen = 0.7;
  let chestR = 0.19;
  let legH = 0.34;
  let bodyMat: THREE.MeshStandardMaterial;

  if (species === 'persian-cat') {
    primary = '#f8fafc';
    secondary = '#e2e8f0';
    bodyLen = 0.54;
    chestR = 0.15;
    legH = 0.23;
    bodyMat = tm(new THREE.MeshStandardMaterial({ color: primary, roughness: 0.85 }));
  } else if (species === 'german-shepherd') {
    primary = '#92400e';
    secondary = '#1c1917';
    bodyLen = 0.78;
    chestR = 0.2;
    legH = 0.39;
    bodyMat = tm(new THREE.MeshStandardMaterial({ color: primary, roughness: 0.8 }));
  } else if (species === 'siberian-husky') {
    primary = '#475569';
    secondary = '#f8fafc';
    bodyLen = 0.74;
    chestR = 0.2;
    legH = 0.37;
    bodyMat = tm(new THREE.MeshStandardMaterial({ color: primary, roughness: 0.78 }));
  } else if (species === 'capuchin-monkey') {
    primary = '#78350f';
    secondary = '#fed7aa';
    bodyLen = 0.48;
    chestR = 0.14;
    legH = 0.3;
    bodyMat = tm(new THREE.MeshStandardMaterial({ color: primary, roughness: 0.85 }));
  } else if (species === 'lion-cub') {
    primary = '#d4a14a';
    secondary = '#78350f';
    bodyLen = 0.74;
    chestR = 0.21;
    legH = 0.33;
    bodyMat = tm(new THREE.MeshStandardMaterial({ color: primary, roughness: 0.82 }));
  } else if (species === 'white-tiger-cub') {
    primary = '#f8fafc';
    secondary = '#1e293b';
    bodyLen = 0.78;
    chestR = 0.21;
    legH = 0.35;
    const tTex = createZebraStripeTexture();
    texs.push(tTex);
    bodyMat = tm(new THREE.MeshStandardMaterial({ map: tTex, roughness: 0.78 }));
  } else {
    bodyMat = tm(new THREE.MeshStandardMaterial({ color: primary, roughness: 0.82 }));
  }

  const secMat = tm(new THREE.MeshStandardMaterial({ color: secondary, roughness: 0.8 }));

  const torso = new THREE.Mesh(
    tg(createOrganicTorso(bodyLen, chestR, chestR * 0.82, chestR * 0.9, 0.88, 0.96)),
    bodyMat,
  );
  torso.position.set(0, legH + chestR * 0.65, 0);
  torso.castShadow = true;
  root.add(torso);

  const collar = new THREE.Mesh(
    tg(new THREE.TorusGeometry(chestR * 0.66, 0.022, 8, 16)),
    tm(new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.4 })),
  );
  collar.position.set(0, legH + chestR * 0.86, bodyLen * 0.38);
  root.add(collar);

  const legX = chestR * 0.62;
  const legZ = bodyLen * 0.3;
  for (const [lx, lz] of [
    [-legX, legZ],
    [legX, legZ],
    [-legX, -legZ],
    [legX, -legZ],
  ]) {
    const leg = buildSculptedLeg(legH, chestR * 0.28, chestR * 0.22, chestR * 0.18, bodyMat, secMat, false, tg);
    leg.position.set(lx, legH, lz);
    root.add(leg);
    legs.push(leg);
  }

  headGroup.position.set(0, legH + chestR * 1.15, bodyLen * 0.48);
  root.add(headGroup);
  const headR = chestR * 0.88;
  const head = new THREE.Mesh(tg(new THREE.SphereGeometry(headR, 14, 12)), bodyMat);
  head.castShadow = true;
  headGroup.add(head);

  const snout = new THREE.Mesh(tg(new THREE.SphereGeometry(headR * 0.48, 10, 8)), secMat);
  snout.scale.set(0.92, 0.72, 1.18);
  snout.position.set(0, -headR * 0.2, headR * 0.82);
  headGroup.add(snout);

  const nose = new THREE.Mesh(tg(new THREE.SphereGeometry(headR * 0.18, 8, 8)), darkMat);
  nose.position.set(0, -headR * 0.08, headR * 1.24);
  headGroup.add(nose);

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(tg(new THREE.SphereGeometry(headR * 0.16, 8, 8)), eyeMat);
    eye.position.set(sx * headR * 0.48, headR * 0.18, headR * 0.76);
    headGroup.add(eye);

    const ear = new THREE.Mesh(
      tg(new THREE.ConeGeometry(headR * 0.26, headR * 0.56, 8)),
      secMat,
    );
    ear.position.set(sx * headR * 0.58, headR * 0.82, 0);
    ear.rotation.z = sx * -0.26;
    headGroup.add(ear);
  }

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, legH + chestR * 0.75, -bodyLen * 0.44);
  const tailMesh = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(0.032, 0.018, bodyLen * 0.62, 8)),
    secMat,
  );
  tailMesh.position.set(0, 0.1, -bodyLen * 0.22);
  tailMesh.rotation.x = -0.82;
  tailGroup.add(tailMesh);
  root.add(tailGroup);

  const shadow = new THREE.Mesh(
    tg(new THREE.PlaneGeometry(bodyLen * 1.25, bodyLen * 0.95)),
    tm(
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      }),
    ),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  return {
    root,
    legs,
    wings,
    headGroup,
    tail: tailGroup,
    isBird: false,
    phase: Math.random() * Math.PI * 2,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    },
  };
}
