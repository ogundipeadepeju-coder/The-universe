import * as THREE from 'three';
import type { AvatarRig } from './AvatarBuilder.ts';

function dampRot(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.damp(current, target, lambda, dt);
}

export function updateAvatarAnimation(rig: AvatarRig, dt: number): void {
  rig.animTime += dt;
  const t = rig.animTime;
  const anim = rig.currentAnim;
  const isFemale = rig.config.gender === 'female';
  const k = 12;

  // Target joint angles
  let bodyY = 0;
  let torsoRx = 0;
  let torsoRy = 0;
  let torsoRz = 0;
  let headRx = 0;
  let headRy = 0;
  let lArmRx = 0;
  let lArmRz = isFemale ? 0.08 : 0.14;
  let rArmRx = 0;
  let rArmRz = isFemale ? -0.08 : -0.14;
  let lForeRx = -0.1;
  let rForeRx = -0.1;
  let lLegRx = 0;
  let rLegRx = 0;
  let lShinRx = 0;
  let rShinRx = 0;

  switch (anim) {
    case 'idle': {
      bodyY = Math.sin(t * 2.1) * 0.012;
      torsoRz = Math.sin(t * 1.1) * (isFemale ? 0.032 : 0.015);
      headRy = Math.sin(t * 0.7) * 0.08;
      lArmRx = Math.sin(t * 2.1) * 0.04;
      rArmRx = -Math.sin(t * 2.1) * 0.04;
      break;
    }
    case 'walk': {
      const f = t * 7.2;
      bodyY = Math.abs(Math.sin(f)) * 0.04;
      torsoRx = 0.06;
      torsoRy = Math.sin(f) * 0.09;
      lLegRx = Math.sin(f) * 0.56;
      rLegRx = -Math.sin(f) * 0.56;
      lShinRx = Math.max(0, -Math.cos(f)) * 0.5;
      rShinRx = Math.max(0, Math.cos(f)) * 0.5;
      lArmRx = -Math.sin(f) * 0.45;
      rArmRx = Math.sin(f) * 0.45;
      lForeRx = -0.25;
      rForeRx = -0.25;
      break;
    }
    case 'run': {
      const f = t * 12.2;
      bodyY = Math.abs(Math.sin(f)) * 0.085;
      torsoRx = 0.2;
      torsoRy = Math.sin(f) * 0.14;
      lLegRx = Math.sin(f) * 0.96;
      rLegRx = -Math.sin(f) * 0.96;
      lShinRx = Math.max(0, -Math.cos(f)) * 0.95;
      rShinRx = Math.max(0, Math.cos(f)) * 0.95;
      lArmRx = -Math.sin(f) * 0.9;
      rArmRx = Math.sin(f) * 0.9;
      lForeRx = -0.85;
      rForeRx = -0.85;
      break;
    }
    case 'jump': {
      lLegRx = -0.45;
      rLegRx = 0.28;
      lShinRx = 0.65;
      rShinRx = 0.35;
      lArmRx = -0.9;
      rArmRx = -0.9;
      lArmRz = 0.38;
      rArmRz = -0.38;
      break;
    }
    case 'sit':
    case 'lounge': {
      bodyY = -0.36;
      torsoRx = anim === 'lounge' ? -0.18 : 0.04;
      lLegRx = -1.48;
      rLegRx = -1.48;
      lShinRx = 1.42;
      rShinRx = 1.42;
      lArmRx = -0.42;
      rArmRx = -0.42;
      lForeRx = -0.4;
      rForeRx = -0.4;
      break;
    }
    case 'drive': {
      bodyY = -0.32;
      torsoRx = 0.08;
      lLegRx = -1.3;
      rLegRx = -1.3;
      lShinRx = 1.05;
      rShinRx = 1.05;
      // Hands forward holding the steering wheel
      lArmRx = -1.05;
      rArmRx = -1.05;
      lArmRz = -0.16;
      rArmRz = 0.16;
      lForeRx = -0.35;
      rForeRx = -0.35;
      break;
    }
    case 'wave': {
      rig.emoteOnceTimer += dt;
      rArmRx = -2.35;
      rArmRz = -0.38 + Math.sin(t * 11) * 0.34;
      rForeRx = -0.45;
      headRy = Math.sin(t * 4) * 0.12;
      if (rig.emoteOnceTimer > 2.2) rig.currentAnim = 'idle';
      break;
    }
    case 'dance': {
      const f = t * 6.8;
      bodyY = Math.abs(Math.sin(f)) * 0.08;
      torsoRy = Math.sin(f * 0.5) * 0.28;
      torsoRz = Math.sin(f) * 0.12;
      lArmRx = -0.9 + Math.sin(f) * 0.45;
      rArmRx = -0.9 - Math.sin(f) * 0.45;
      lArmRz = 0.55;
      rArmRz = -0.55;
      lLegRx = Math.sin(f) * 0.28;
      rLegRx = -Math.sin(f) * 0.28;
      break;
    }
    case 'zanku': {
      // Energetic Nigerian Zanku / Legwork dance
      const f = t * 9.2;
      bodyY = Math.abs(Math.sin(f)) * 0.11;
      torsoRx = 0.14;
      torsoRy = Math.sin(f * 0.5) * 0.35;
      lLegRx = Math.sin(f) * 0.72;
      rLegRx = -Math.sin(f) * 0.72;
      lShinRx = Math.max(0, Math.sin(f)) * 0.85;
      rShinRx = Math.max(0, -Math.sin(f)) * 0.85;
      lArmRx = -0.85 + Math.cos(f) * 0.55;
      rArmRx = -0.85 - Math.cos(f) * 0.55;
      lForeRx = -1.0;
      rForeRx = -1.0;
      break;
    }
    case 'cheer': {
      rig.emoteOnceTimer += dt;
      bodyY = Math.abs(Math.sin(t * 9)) * 0.14;
      lArmRx = -2.6;
      rArmRx = -2.6;
      lArmRz = 0.35 + Math.sin(t * 10) * 0.18;
      rArmRz = -0.35 - Math.sin(t * 10) * 0.18;
      if (rig.emoteOnceTimer > 2.2) rig.currentAnim = 'idle';
      break;
    }
    case 'laugh': {
      rig.emoteOnceTimer += dt;
      torsoRx = -0.14 + Math.sin(t * 14) * 0.07;
      headRx = -0.22;
      lArmRx = -0.5;
      rArmRx = -0.5;
      if (rig.emoteOnceTimer > 2.0) rig.currentAnim = 'idle';
      break;
    }
    case 'clap': {
      const c = Math.abs(Math.sin(t * 8.5));
      lArmRx = -1.1;
      rArmRx = -1.1;
      lArmRz = -0.35 + c * 0.25;
      rArmRz = 0.35 - c * 0.25;
      lForeRx = -0.7;
      rForeRx = -0.7;
      break;
    }
    case 'think': {
      rArmRx = -1.35;
      rForeRx = -1.25;
      headRx = 0.14;
      headRy = -0.18;
      break;
    }
    case 'bow': {
      rig.emoteOnceTimer += dt;
      torsoRx = 0.72;
      lArmRx = 0.25;
      rArmRx = 0.25;
      headRx = 0.22;
      if (rig.emoteOnceTimer > 2.0) rig.currentAnim = 'idle';
      break;
    }
    case 'workout': {
      const sq = (Math.sin(t * 4.5) + 1) * 0.5;
      bodyY = -sq * 0.26;
      lLegRx = -sq * 0.9;
      rLegRx = -sq * 0.9;
      lShinRx = sq * 1.1;
      rShinRx = sq * 1.1;
      lArmRx = -sq * 1.35;
      rArmRx = -sq * 1.35;
      break;
    }
  }

  rig.bodyGroup.position.y = dampRot(rig.bodyGroup.position.y, bodyY, k, dt);
  rig.torsoGroup.rotation.x = dampRot(rig.torsoGroup.rotation.x, torsoRx, k, dt);
  rig.torsoGroup.rotation.y = dampRot(rig.torsoGroup.rotation.y, torsoRy, k, dt);
  rig.torsoGroup.rotation.z = dampRot(rig.torsoGroup.rotation.z, torsoRz, k, dt);
  rig.headGroup.rotation.x = dampRot(rig.headGroup.rotation.x, headRx, k, dt);
  rig.headGroup.rotation.y = dampRot(rig.headGroup.rotation.y, headRy, k, dt);
  rig.leftArm.rotation.x = dampRot(rig.leftArm.rotation.x, lArmRx, k, dt);
  rig.leftArm.rotation.z = dampRot(rig.leftArm.rotation.z, lArmRz, k, dt);
  rig.rightArm.rotation.x = dampRot(rig.rightArm.rotation.x, rArmRx, k, dt);
  rig.rightArm.rotation.z = dampRot(rig.rightArm.rotation.z, rArmRz, k, dt);
  rig.leftForearm.rotation.x = dampRot(rig.leftForearm.rotation.x, lForeRx, k, dt);
  rig.rightForearm.rotation.x = dampRot(rig.rightForearm.rotation.x, rForeRx, k, dt);
  rig.leftLeg.rotation.x = dampRot(rig.leftLeg.rotation.x, lLegRx, k, dt);
  rig.rightLeg.rotation.x = dampRot(rig.rightLeg.rotation.x, rLegRx, k, dt);
  rig.leftShin.rotation.x = dampRot(rig.leftShin.rotation.x, lShinRx, k, dt);
  rig.rightShin.rotation.x = dampRot(rig.rightShin.rotation.x, rShinRx, k, dt);

  // Voice lip-sync mouth movement
  const mouthOpen =
    rig.speakingLevel > 0.05
      ? 1 + Math.min(2.4, rig.speakingLevel * 4.5) * (0.65 + Math.abs(Math.sin(t * 22)) * 0.5)
      : 1;
  rig.mouthMesh.scale.set(mouthOpen, 1, 1);
}
