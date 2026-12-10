import * as THREE from 'three';
import type { CraftType, VehicleModelId } from '../shared/types.ts';

export interface VehicleRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Object3D[];
  frontSteerPivots: THREE.Object3D[];
  seatOffset: THREE.Vector3;
  craftType?: CraftType;
  rotors?: THREE.Object3D[];
  landingGear?: THREE.Object3D[];
  lightbarRed?: THREE.MeshStandardMaterial;
  lightbarBlue?: THREE.MeshStandardMaterial;
  dispose: () => void;
}

interface Spec {
  width: number;
  length: number;
  wheelRadius: number;
  wheelWidth: number;
  frontAxleZ: number;
  rearAxleZ: number;
  rideH: number;
  caliperColor: string;
  accentHex: string;
  rimColor: string;
  twoToneTop?: string;
  archetype:
    | 'hyper-mid'
    | 'wedge-v12'
    | 'track-gt'
    | 'grand-tourer'
    | 'limo-saloon'
    | 'sport-suv'
    | 'box-4x4'
    | 'muscle-coupe'
    | 'pickup-truck';
}

const SPECS: Partial<Record<VehicleModelId, Spec>> = {
  'bugatti-chiron': {
    width: 2.06,
    length: 4.62,
    wheelRadius: 0.37,
    wheelWidth: 0.31,
    frontAxleZ: 1.4,
    rearAxleZ: -1.36,
    rideH: 0.16,
    caliperColor: '#ef4444',
    accentHex: '#0b0f19',
    rimColor: '#e2e8f0',
    archetype: 'hyper-mid',
  },
  'pagani-huayra': {
    width: 2.04,
    length: 4.68,
    wheelRadius: 0.36,
    wheelWidth: 0.31,
    frontAxleZ: 1.42,
    rearAxleZ: -1.38,
    rideH: 0.14,
    caliperColor: '#ef4444',
    accentHex: '#18181b',
    rimColor: '#f1f5f9',
    archetype: 'hyper-mid',
  },
  'koenigsegg-jesko': {
    width: 2.06,
    length: 4.74,
    wheelRadius: 0.37,
    wheelWidth: 0.32,
    frontAxleZ: 1.44,
    rearAxleZ: -1.4,
    rideH: 0.13,
    caliperColor: '#f97316',
    accentHex: '#f97316',
    rimColor: '#18181b',
    archetype: 'hyper-mid',
  },
  'mclaren-765lt': {
    width: 2.0,
    length: 4.64,
    wheelRadius: 0.36,
    wheelWidth: 0.3,
    frontAxleZ: 1.38,
    rearAxleZ: -1.36,
    rideH: 0.13,
    caliperColor: '#f97316',
    accentHex: '#111827',
    rimColor: '#27272a',
    archetype: 'hyper-mid',
  },
  'ferrari-sf90': {
    width: 2.02,
    length: 4.7,
    wheelRadius: 0.36,
    wheelWidth: 0.3,
    frontAxleZ: 1.38,
    rearAxleZ: -1.36,
    rideH: 0.14,
    caliperColor: '#facc15',
    accentHex: '#141418',
    rimColor: '#cbd5e1',
    archetype: 'hyper-mid',
  },
  'maserati-mc20': {
    width: 1.98,
    length: 4.66,
    wheelRadius: 0.36,
    wheelWidth: 0.29,
    frontAxleZ: 1.38,
    rearAxleZ: -1.36,
    rideH: 0.14,
    caliperColor: '#0284c7',
    accentHex: '#0f172a',
    rimColor: '#e2e8f0',
    archetype: 'hyper-mid',
  },
  'audi-r8-v10': {
    width: 1.98,
    length: 4.56,
    wheelRadius: 0.36,
    wheelWidth: 0.29,
    frontAxleZ: 1.35,
    rearAxleZ: -1.32,
    rideH: 0.14,
    caliperColor: '#dc2626',
    accentHex: '#18181b',
    rimColor: '#27272a',
    archetype: 'hyper-mid',
  },
  'corvette-z06': {
    width: 2.02,
    length: 4.68,
    wheelRadius: 0.36,
    wheelWidth: 0.3,
    frontAxleZ: 1.38,
    rearAxleZ: -1.35,
    rideH: 0.14,
    caliperColor: '#eab308',
    accentHex: '#111827',
    rimColor: '#1f2937',
    archetype: 'wedge-v12',
  },
  'lambo-aventador': {
    width: 2.1,
    length: 4.82,
    wheelRadius: 0.36,
    wheelWidth: 0.32,
    frontAxleZ: 1.44,
    rearAxleZ: -1.38,
    rideH: 0.13,
    caliperColor: '#facc15',
    accentHex: '#0b0d12',
    rimColor: '#27272a',
    archetype: 'wedge-v12',
  },
  'lambo-veneno': {
    width: 2.14,
    length: 4.98,
    wheelRadius: 0.37,
    wheelWidth: 0.33,
    frontAxleZ: 1.48,
    rearAxleZ: -1.44,
    rideH: 0.12,
    caliperColor: '#ef4444',
    accentHex: '#dc2626',
    rimColor: '#18181b',
    archetype: 'wedge-v12',
  },
  'porsche-gt3rs': {
    width: 1.96,
    length: 4.58,
    wheelRadius: 0.36,
    wheelWidth: 0.29,
    frontAxleZ: 1.32,
    rearAxleZ: -1.3,
    rideH: 0.14,
    caliperColor: '#facc15',
    accentHex: '#dc2626',
    rimColor: '#1f2937',
    archetype: 'track-gt',
  },
  'mercedes-gt': {
    width: 2.02,
    length: 4.76,
    wheelRadius: 0.37,
    wheelWidth: 0.3,
    frontAxleZ: 1.5,
    rearAxleZ: -1.34,
    rideH: 0.14,
    caliperColor: '#f59e0b',
    accentHex: '#111827',
    rimColor: '#27272a',
    archetype: 'track-gt',
  },
  'lexus-lfa': {
    width: 1.94,
    length: 4.56,
    wheelRadius: 0.36,
    wheelWidth: 0.28,
    frontAxleZ: 1.38,
    rearAxleZ: -1.32,
    rideH: 0.14,
    caliperColor: '#facc15',
    accentHex: '#111827',
    rimColor: '#d4d4d8',
    archetype: 'track-gt',
  },
  'toyota-supra-mk5': {
    width: 1.9,
    length: 4.44,
    wheelRadius: 0.35,
    wheelWidth: 0.28,
    frontAxleZ: 1.32,
    rearAxleZ: -1.26,
    rideH: 0.15,
    caliperColor: '#dc2626',
    accentHex: '#0f172a',
    rimColor: '#27272a',
    archetype: 'track-gt',
  },
  'nissan-gtr-r35': {
    width: 1.96,
    length: 4.72,
    wheelRadius: 0.37,
    wheelWidth: 0.29,
    frontAxleZ: 1.44,
    rearAxleZ: -1.38,
    rideH: 0.15,
    caliperColor: '#ef4444',
    accentHex: '#dc2626',
    rimColor: '#18181b',
    archetype: 'grand-tourer',
  },
  'bmw-m8': {
    width: 1.98,
    length: 4.86,
    wheelRadius: 0.37,
    wheelWidth: 0.28,
    frontAxleZ: 1.48,
    rearAxleZ: -1.42,
    rideH: 0.16,
    caliperColor: '#2563eb',
    accentHex: '#0f172a',
    rimColor: '#d1d5db',
    archetype: 'grand-tourer',
  },
  'aston-martin-db12': {
    width: 1.98,
    length: 4.76,
    wheelRadius: 0.37,
    wheelWidth: 0.29,
    frontAxleZ: 1.48,
    rearAxleZ: -1.36,
    rideH: 0.15,
    caliperColor: '#f59e0b',
    accentHex: '#e2e8f0',
    rimColor: '#cbd5e1',
    archetype: 'grand-tourer',
  },
  'bentley-continental': {
    width: 2.02,
    length: 4.88,
    wheelRadius: 0.38,
    wheelWidth: 0.29,
    frontAxleZ: 1.5,
    rearAxleZ: -1.4,
    rideH: 0.17,
    caliperColor: '#ef4444',
    accentHex: '#f1f5f9',
    rimColor: '#e2e8f0',
    archetype: 'grand-tourer',
  },
  'tesla-model-s-plaid': {
    width: 1.98,
    length: 4.98,
    wheelRadius: 0.37,
    wheelWidth: 0.28,
    frontAxleZ: 1.52,
    rearAxleZ: -1.48,
    rideH: 0.17,
    caliperColor: '#dc2626',
    accentHex: '#0f172a',
    rimColor: '#1f2937',
    archetype: 'grand-tourer',
  },
  'ford-mustang-gt': {
    width: 1.96,
    length: 4.82,
    wheelRadius: 0.37,
    wheelWidth: 0.28,
    frontAxleZ: 1.44,
    rearAxleZ: -1.38,
    rideH: 0.17,
    caliperColor: '#dc2626',
    accentHex: '#09090b',
    rimColor: '#27272a',
    archetype: 'muscle-coupe',
  },
  'dodge-hellcat': {
    width: 2.02,
    length: 5.02,
    wheelRadius: 0.38,
    wheelWidth: 0.3,
    frontAxleZ: 1.52,
    rearAxleZ: -1.46,
    rideH: 0.18,
    caliperColor: '#ef4444',
    accentHex: '#0f172a',
    rimColor: '#18181b',
    archetype: 'muscle-coupe',
  },
  'rolls-royce-phantom': {
    width: 2.04,
    length: 5.45,
    wheelRadius: 0.41,
    wheelWidth: 0.28,
    frontAxleZ: 1.72,
    rearAxleZ: -1.68,
    rideH: 0.22,
    caliperColor: '#94a3b8',
    accentHex: '#e2e8f0',
    rimColor: '#f1f5f9',
    twoToneTop: '#cbd5e1',
    archetype: 'limo-saloon',
  },
  'maybach-s680': {
    width: 2.0,
    length: 5.38,
    wheelRadius: 0.4,
    wheelWidth: 0.28,
    frontAxleZ: 1.7,
    rearAxleZ: -1.64,
    rideH: 0.2,
    caliperColor: '#cbd5e1',
    accentHex: '#f1f5f9',
    rimColor: '#f8fafc',
    twoToneTop: '#d6c7b2',
    archetype: 'limo-saloon',
  },
  'lambo-urus': {
    width: 2.08,
    length: 4.96,
    wheelRadius: 0.44,
    wheelWidth: 0.32,
    frontAxleZ: 1.54,
    rearAxleZ: -1.48,
    rideH: 0.28,
    caliperColor: '#ef4444',
    accentHex: '#111827',
    rimColor: '#1f2937',
    archetype: 'sport-suv',
  },
  'range-rover-sv': {
    width: 2.06,
    length: 5.06,
    wheelRadius: 0.45,
    wheelWidth: 0.3,
    frontAxleZ: 1.58,
    rearAxleZ: -1.52,
    rideH: 0.31,
    caliperColor: '#94a3b8',
    accentHex: '#0f172a',
    rimColor: '#d4d4d8',
    twoToneTop: '#0b0f17',
    archetype: 'sport-suv',
  },
  'rolls-royce-cullinan': {
    width: 2.08,
    length: 5.24,
    wheelRadius: 0.45,
    wheelWidth: 0.3,
    frontAxleZ: 1.66,
    rearAxleZ: -1.58,
    rideH: 0.31,
    caliperColor: '#ef4444',
    accentHex: '#e2e8f0',
    rimColor: '#e2e8f0',
    twoToneTop: '#334155',
    archetype: 'sport-suv',
  },
  'cadillac-escalade': {
    width: 2.1,
    length: 5.34,
    wheelRadius: 0.46,
    wheelWidth: 0.31,
    frontAxleZ: 1.68,
    rearAxleZ: -1.62,
    rideH: 0.33,
    caliperColor: '#dc2626',
    accentHex: '#e2e8f0',
    rimColor: '#e2e8f0',
    archetype: 'box-4x4',
  },
  'toyota-landcruiser': {
    width: 2.04,
    length: 5.02,
    wheelRadius: 0.45,
    wheelWidth: 0.31,
    frontAxleZ: 1.56,
    rearAxleZ: -1.48,
    rideH: 0.33,
    caliperColor: '#dc2626',
    accentHex: '#111827',
    rimColor: '#cbd5e1',
    archetype: 'box-4x4',
  },
  'mercedes-g63': {
    width: 2.04,
    length: 4.78,
    wheelRadius: 0.46,
    wheelWidth: 0.31,
    frontAxleZ: 1.48,
    rearAxleZ: -1.4,
    rideH: 0.34,
    caliperColor: '#dc2626',
    accentHex: '#18181b',
    rimColor: '#374151',
    archetype: 'box-4x4',
  },
  'ford-f150-raptor': {
    width: 2.16,
    length: 5.56,
    wheelRadius: 0.49,
    wheelWidth: 0.35,
    frontAxleZ: 1.82,
    rearAxleZ: -1.72,
    rideH: 0.38,
    caliperColor: '#f97316',
    accentHex: '#111827',
    rimColor: '#1f2937',
    archetype: 'pickup-truck',
  },
};

function createCenteredExtrude(
  shape: THREE.Shape,
  width: number,
  bevelThickness = 0.16,
  bevelSize = 0.08,
  bevelSegments = 10,
  curveSegments = 36,
): THREE.BufferGeometry {
  const depth = Math.max(0.1, width - bevelThickness * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments,
  });
  // Shape is drawn in (z, y) coordinates where +X of shape = +Z (front of car)
  geo.translate(0, 0, -depth / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function buildSideProfile(modelId: VehicleModelId, spec: Spec): {
  lower: THREE.Shape;
  cabin: THREE.Shape;
  roof: THREE.Shape;
  cabinWidthFactor: number;
  bevelT: number;
  bevelS: number;
} {
  const hl = spec.length * 0.5;
  const r = spec.rideH;
  const lower = new THREE.Shape();
  const cabin = new THREE.Shape();
  const roof = new THREE.Shape();

  if (spec.archetype === 'pickup-truck') {
    // Crew-cab truck body + sculpted rear cargo bed
    lower.moveTo(-hl + 0.06, r + 0.16);
    lower.lineTo(hl - 0.08, r + 0.12);
    lower.quadraticCurveTo(hl + 0.05, r + 0.4, hl - 0.04, r + 0.88);
    lower.quadraticCurveTo(hl - 0.25, r + 1.0, 0.95, r + 1.02);
    lower.lineTo(0.86, r + 0.98);
    lower.lineTo(-hl + 0.16, r + 0.98);
    lower.quadraticCurveTo(-hl - 0.02, r + 0.86, -hl + 0.06, r + 0.16);

    cabin.moveTo(-0.72, r + 0.92);
    cabin.lineTo(1.06, r + 0.92);
    cabin.quadraticCurveTo(0.75, r + 1.56, 0.48, r + 1.64);
    cabin.lineTo(-0.56, r + 1.64);
    cabin.quadraticCurveTo(-0.72, r + 1.56, -0.72, r + 0.92);

    roof.moveTo(-0.6, r + 1.58);
    roof.quadraticCurveTo(0.0, r + 1.69, 0.52, r + 1.58);
    roof.lineTo(-0.6, r + 1.58);
    return { lower, cabin, roof, cabinWidthFactor: 0.88, bevelT: 0.14, bevelS: 0.065 };
  }

  if (spec.archetype === 'box-4x4') {
    const roofTop = modelId === 'mercedes-g63' ? 1.68 : 1.58;
    lower.moveTo(-hl + 0.08, r + 0.1);
    lower.lineTo(hl - 0.08, r + 0.1);
    lower.quadraticCurveTo(hl + 0.04, r + 0.3, hl - 0.02, r + 0.84);
    lower.quadraticCurveTo(hl - 0.18, r + 0.94, 0.96, r + 0.96);
    lower.lineTo(-hl + 0.14, r + 0.95);
    lower.quadraticCurveTo(-hl, r + 0.84, -hl + 0.08, r + 0.1);

    cabin.moveTo(-hl + 0.18, r + 0.88);
    cabin.lineTo(0.96, r + 0.88);
    cabin.bezierCurveTo(0.8, r + 1.38, 0.65, r + roofTop, 0.42, r + roofTop);
    cabin.lineTo(-hl + 0.36, r + roofTop);
    cabin.bezierCurveTo(-hl + 0.2, r + roofTop, -hl + 0.16, r + 1.32, -hl + 0.18, r + 0.88);

    roof.moveTo(-hl + 0.34, r + roofTop - 0.05);
    roof.quadraticCurveTo(-0.4, r + roofTop + 0.06, 0.44, r + roofTop - 0.05);
    roof.lineTo(-hl + 0.34, r + roofTop - 0.05);
    return { lower, cabin, roof, cabinWidthFactor: 0.88, bevelT: 0.13, bevelS: 0.06 };
  }

  if (spec.archetype === 'sport-suv') {
    lower.moveTo(-hl + 0.04, r + 0.14);
    lower.lineTo(hl - 0.08, r + 0.05);
    lower.bezierCurveTo(hl + 0.06, r + 0.28, hl - 0.06, r + 0.66, hl - 0.35, r + 0.82);
    lower.bezierCurveTo(1.4, r + 0.92, 0.4, r + 0.92, -hl + 0.16, r + 0.94);
    lower.bezierCurveTo(-hl - 0.04, r + 0.78, -hl - 0.02, r + 0.42, -hl + 0.04, r + 0.14);

    const roofY = modelId === 'lambo-urus' ? 1.4 : 1.5;
    cabin.moveTo(-hl + 0.24, r + 0.86);
    cabin.lineTo(1.08, r + 0.82);
    cabin.bezierCurveTo(0.65, r + roofY - 0.04, 0.28, r + roofY, -0.1, r + roofY);
    cabin.lineTo(-1.35, r + roofY - 0.04);
    cabin.bezierCurveTo(-hl + 0.5, r + roofY - 0.1, -hl + 0.32, r + 1.15, -hl + 0.24, r + 0.86);

    roof.moveTo(-1.42, r + roofY - 0.06);
    roof.quadraticCurveTo(-0.55, r + roofY + 0.05, 0.25, r + roofY - 0.04);
    roof.lineTo(-1.42, r + roofY - 0.06);
    return { lower, cabin, roof, cabinWidthFactor: 0.84, bevelT: 0.16, bevelS: 0.075 };
  }

  if (spec.archetype === 'limo-saloon') {
    lower.moveTo(-hl, r + 0.14);
    lower.lineTo(hl - 0.06, r + 0.05);
    lower.bezierCurveTo(hl + 0.05, r + 0.25, hl + 0.02, r + 0.72, hl - 0.16, r + 0.86);
    lower.bezierCurveTo(hl - 0.55, r + 0.94, 1.0, r + 0.92, 0.65, r + 0.92);
    lower.lineTo(-1.68, r + 0.88);
    lower.bezierCurveTo(-hl + 0.22, r + 0.86, -hl + 0.05, r + 0.72, -hl, r + 0.14);

    cabin.moveTo(-1.88, r + 0.84);
    cabin.lineTo(0.84, r + 0.84);
    cabin.bezierCurveTo(0.46, r + 1.34, 0.2, r + 1.42, -0.15, r + 1.42);
    cabin.lineTo(-1.26, r + 1.41);
    cabin.bezierCurveTo(-1.58, r + 1.32, -1.76, r + 1.08, -1.88, r + 0.84);

    roof.moveTo(-1.38, r + 1.36);
    roof.quadraticCurveTo(-0.55, r + 1.46, 0.22, r + 1.37);
    roof.lineTo(-1.38, r + 1.36);
    return { lower, cabin, roof, cabinWidthFactor: 0.82, bevelT: 0.16, bevelS: 0.075 };
  }

  if (spec.archetype === 'muscle-coupe') {
    lower.moveTo(-hl, r + 0.15);
    lower.lineTo(hl - 0.08, r + 0.03);
    lower.bezierCurveTo(hl + 0.04, r + 0.24, hl - 0.04, r + 0.58, hl - 0.34, r + 0.68);
    lower.bezierCurveTo(1.35, r + 0.78, 0.55, r + 0.78, -0.65, r + 0.78);
    lower.bezierCurveTo(-1.55, r + 0.82, -hl + 0.28, r + 0.8, -hl + 0.05, r + 0.68);
    lower.quadraticCurveTo(-hl - 0.02, r + 0.4, -hl, r + 0.15);

    cabin.moveTo(-1.72, r + 0.72);
    cabin.lineTo(0.68, r + 0.7);
    cabin.bezierCurveTo(0.28, r + 1.18, -0.12, r + 1.24, -0.58, r + 1.22);
    cabin.bezierCurveTo(-1.1, r + 1.16, -1.45, r + 0.94, -1.72, r + 0.72);

    roof.moveTo(-0.95, r + 1.16);
    roof.quadraticCurveTo(-0.35, r + 1.26, 0.15, r + 1.17);
    roof.lineTo(-0.95, r + 1.16);
    return { lower, cabin, roof, cabinWidthFactor: 0.8, bevelT: 0.16, bevelS: 0.075 };
  }

  if (spec.archetype === 'grand-tourer') {
    lower.moveTo(-hl, r + 0.14);
    lower.lineTo(hl - 0.08, r + 0.02);
    lower.bezierCurveTo(hl + 0.06, r + 0.22, hl - 0.1, r + 0.52, hl - 0.45, r + 0.62);
    lower.bezierCurveTo(1.45, r + 0.73, 0.55, r + 0.76, -0.65, r + 0.76);
    lower.bezierCurveTo(-1.5, r + 0.78, -hl + 0.3, r + 0.75, -hl + 0.04, r + 0.64);
    lower.quadraticCurveTo(-hl - 0.02, r + 0.38, -hl, r + 0.14);

    cabin.moveTo(-1.7, r + 0.69);
    cabin.lineTo(0.74, r + 0.67);
    cabin.bezierCurveTo(0.32, r + 1.14, -0.1, r + 1.2, -0.62, r + 1.17);
    cabin.bezierCurveTo(-1.14, r + 1.1, -1.46, r + 0.89, -1.7, r + 0.69);

    roof.moveTo(-1.02, r + 1.12);
    roof.quadraticCurveTo(-0.36, r + 1.23, 0.18, r + 1.13);
    roof.lineTo(-1.02, r + 1.12);
    return { lower, cabin, roof, cabinWidthFactor: 0.79, bevelT: 0.17, bevelS: 0.085 };
  }

  if (spec.archetype === 'track-gt') {
    // Sleek Porsche 911 / AMG GT / LFA / Supra fastback curves
    const is911 = modelId === 'porsche-gt3rs';
    lower.moveTo(-hl, r + 0.14);
    lower.lineTo(hl - 0.08, r + 0.01);
    lower.bezierCurveTo(hl + 0.05, r + 0.18, hl - 0.12, r + 0.44, hl - 0.48, r + 0.54);
    lower.bezierCurveTo(1.2, r + 0.65, 0.45, r + 0.7, -0.55, r + 0.7);
    lower.bezierCurveTo(-1.35, r + 0.72, -hl + 0.32, r + 0.68, -hl + 0.04, r + 0.56);
    lower.quadraticCurveTo(-hl - 0.03, r + 0.34, -hl, r + 0.14);

    cabin.moveTo(-1.66, r + 0.62);
    cabin.lineTo(is911 ? 0.92 : 0.55, r + 0.6);
    cabin.bezierCurveTo(is911 ? 0.38 : 0.12, r + 1.09, -0.22, r + 1.14, -0.74, r + 1.08);
    cabin.bezierCurveTo(-1.18, r + 1.0, -1.46, r + 0.8, -1.66, r + 0.62);

    roof.moveTo(-0.98, r + 1.04);
    roof.quadraticCurveTo(-0.32, r + 1.16, 0.25, r + 1.05);
    roof.lineTo(-0.98, r + 1.04);
    return { lower, cabin, roof, cabinWidthFactor: 0.77, bevelT: 0.17, bevelS: 0.085 };
  }

  if (spec.archetype === 'wedge-v12') {
    // Smooth aerodynamic supercar wedge (Aventador / Veneno / Corvette Z06)
    lower.moveTo(-hl, r + 0.14);
    lower.lineTo(hl - 0.04, r + 0.01);
    lower.bezierCurveTo(hl + 0.06, r + 0.1, hl - 0.14, r + 0.26, hl - 0.52, r + 0.38);
    lower.bezierCurveTo(1.2, r + 0.52, 0.35, r + 0.6, -0.75, r + 0.65);
    lower.bezierCurveTo(-1.45, r + 0.68, -hl + 0.24, r + 0.65, -hl + 0.04, r + 0.55);
    lower.quadraticCurveTo(-hl - 0.03, r + 0.34, -hl, r + 0.14);

    cabin.moveTo(-1.26, r + 0.58);
    cabin.lineTo(1.12, r + 0.49);
    cabin.bezierCurveTo(0.62, r + 0.95, 0.18, r + 1.0, -0.32, r + 0.98);
    cabin.bezierCurveTo(-0.78, r + 0.94, -1.04, r + 0.76, -1.26, r + 0.58);

    roof.moveTo(-0.75, r + 0.92);
    roof.quadraticCurveTo(-0.18, r + 1.02, 0.36, r + 0.93);
    roof.lineTo(-0.75, r + 0.92);
    return { lower, cabin, roof, cabinWidthFactor: 0.74, bevelT: 0.14, bevelS: 0.07 };
  }

  // hyper-mid (Bugatti, Pagani, Koenigsegg, McLaren 765LT, Ferrari SF90, Maserati MC20, Audi R8)
  lower.moveTo(-hl, r + 0.14);
  lower.lineTo(hl - 0.1, r + 0.01);
  lower.bezierCurveTo(hl + 0.06, r + 0.12, hl - 0.1, r + 0.36, hl - 0.48, r + 0.47);
  lower.bezierCurveTo(1.25, r + 0.58, 0.45, r + 0.65, -0.55, r + 0.69);
  lower.bezierCurveTo(-1.35, r + 0.73, -hl + 0.34, r + 0.72, -hl + 0.04, r + 0.6);
  lower.quadraticCurveTo(-hl - 0.04, r + 0.38, -hl, r + 0.14);

  cabin.moveTo(-1.14, r + 0.63);
  cabin.lineTo(1.06, r + 0.55);
  cabin.bezierCurveTo(0.6, r + 0.98, 0.14, r + 1.06, -0.34, r + 1.02);
  cabin.bezierCurveTo(-0.76, r + 0.98, -0.98, r + 0.8, -1.14, r + 0.63);

  roof.moveTo(-0.68, r + 0.96);
  roof.quadraticCurveTo(-0.12, r + 1.08, 0.36, r + 0.97);
  roof.lineTo(-0.68, r + 0.96);
  return { lower, cabin, roof, cabinWidthFactor: 0.75, bevelT: 0.18, bevelS: 0.09 };
}

function createRealisticTireGeometry(radius: number, width: number): THREE.BufferGeometry {
  const hw = width * 0.5;
  const rimR = radius * 0.66;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(rimR, -hw * 0.85),
    new THREE.Vector2(radius * 0.86, -hw * 0.98),
    new THREE.Vector2(radius * 0.96, -hw * 0.95),
    new THREE.Vector2(radius, -hw * 0.72),
    new THREE.Vector2(radius, hw * 0.72),
    new THREE.Vector2(radius * 0.96, hw * 0.95),
    new THREE.Vector2(radius * 0.86, hw * 0.98),
    new THREE.Vector2(rimR, hw * 0.85),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  geo.rotateZ(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function getSpecialCraftType(modelId: VehicleModelId): CraftType | null {
  switch (modelId) {
    case 'gulfstream-g700':
    case 'bombardier-global-8000':
    case 'boeing-747-vip':
    case 'concorde-gold':
      return 'jet';
    case 'pilatus-pc12':
    case 'cessna-citation':
      return 'plane';
    case 'airbus-h160':
    case 'sikorsky-s92':
      return 'helicopter';
    case 'azimut-38m':
    case 'benetti-40m':
    case 'lurssen-160m':
      return 'yacht';
    default:
      return null;
  }
}

function buildSpecialCraftMesh(
  modelId: VehicleModelId,
  craftType: CraftType,
  paintColor: string,
  shadowTexture?: THREE.Texture,
): VehicleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const rotors: THREE.Object3D[] = [];
  const landingGear: THREE.Object3D[] = [];
  const wheels: THREE.Object3D[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const tg = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const tm = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  const paintMat = tm(
    new THREE.MeshPhysicalMaterial({
      color: paintColor,
      metalness: modelId === 'concorde-gold' ? 0.85 : 0.45,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.35,
    }),
  );
  const goldTrimMat = tm(
    new THREE.MeshStandardMaterial({
      color: modelId === 'concorde-gold' ? '#f59e0b' : '#eab308',
      metalness: 0.92,
      roughness: 0.14,
    }),
  );
  const darkMetalMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#18181b',
      metalness: 0.72,
      roughness: 0.28,
    }),
  );
  const chromeMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      metalness: 0.96,
      roughness: 0.08,
    }),
  );
  const glassMat = tm(
    new THREE.MeshPhysicalMaterial({
      color: '#071324',
      metalness: 0.45,
      roughness: 0.04,
      clearcoat: 1.0,
      envMapIntensity: 1.6,
    }),
  );
  const navRedMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#ef4444',
      emissiveIntensity: 2.2,
    }),
  );
  const navGreenMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#22c55e',
      emissive: '#22c55e',
      emissiveIntensity: 2.2,
    }),
  );
  const beaconWhiteMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#f8fafc',
      emissiveIntensity: 2.4,
    }),
  );
  const turbineGlowMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#38bdf8',
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),
  );

  // Helper: retracting tricycle landing gear
  const addAircraftGear = (noseZ: number, mainZ: number, mainX: number, deckY: number) => {
    const gear = new THREE.Group();
    const strutMat = chromeMat;
    const tireMat = darkMetalMat;
    const addWheelPair = (x: number, y: number, z: number, r: number) => {
      const strut = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.06, 0.05, Math.max(0.5, deckY - y), 10)), strutMat);
      strut.position.set(x, (deckY + y) * 0.5, z);
      gear.add(strut);
      for (const ox of [-r * 0.55, r * 0.55]) {
        const w = new THREE.Mesh(tg(new THREE.CylinderGeometry(r, r, r * 0.52, 16)), tireMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(x + ox, y, z);
        gear.add(w);
        wheels.push(w);
      }
    };
    addWheelPair(0, 0.26, noseZ, 0.25);
    addWheelPair(-mainX, 0.34, mainZ, 0.33);
    addWheelPair(mainX, 0.34, mainZ, 0.33);
    bodyGroup.add(gear);
    landingGear.push(gear);
  };

  if (craftType === 'yacht') {
    const isMega = modelId === 'lurssen-160m';
    const isMid = modelId === 'benetti-40m';
    const len = isMega ? 27.5 : isMid ? 21.0 : 17.5;
    const beam = isMega ? 6.2 : isMid ? 4.9 : 4.3;
    const hl = len * 0.5;
    const hb = beam * 0.5;

    const teakMat = tm(
      new THREE.MeshStandardMaterial({
        color: '#b47b48',
        roughness: 0.58,
        metalness: 0.08,
      }),
    );
    const navyBootMat = tm(
      new THREE.MeshPhysicalMaterial({
        color: '#0f172a',
        metalness: 0.65,
        roughness: 0.16,
        clearcoat: 0.9,
      }),
    );
    const poolWaterMat = tm(
      new THREE.MeshPhysicalMaterial({
        color: '#06b6d4',
        emissive: '#0284c7',
        emissiveIntensity: 0.65,
        roughness: 0.06,
        clearcoat: 1.0,
      }),
    );

    // Flared Planing / Displacement Superyacht Hull extruded vertically
    const hullShape = new THREE.Shape();
    hullShape.moveTo(0, hl); // Bow point (+Z mapped after rotation)
    hullShape.bezierCurveTo(hb * 0.45, hl * 0.72, hb * 0.95, hl * 0.24, hb, -hl * 0.28);
    hullShape.lineTo(hb * 0.92, -hl + 0.6);
    hullShape.quadraticCurveTo(0, -hl - 0.15, -hb * 0.92, -hl + 0.6);
    hullShape.lineTo(-hb, -hl * 0.28);
    hullShape.bezierCurveTo(-hb * 0.95, hl * 0.24, -hb * 0.45, hl * 0.72, 0, hl);

    const hullH = isMega ? 2.85 : 2.15;
    const hullGeo = tg(
      new THREE.ExtrudeGeometry(hullShape, {
        depth: hullH,
        bevelEnabled: true,
        bevelThickness: 0.28,
        bevelSize: 0.18,
        bevelSegments: 4,
        curveSegments: 24,
      }),
    );
    hullGeo.rotateX(-Math.PI / 2);
    const hullMesh = new THREE.Mesh(hullGeo, paintMat);
    hullMesh.position.y = -0.3;
    hullMesh.castShadow = true;
    bodyGroup.add(hullMesh);

    // Waterline Navy Boot Stripe
    const bootGeo = tg(
      new THREE.ExtrudeGeometry(hullShape, {
        depth: 0.52,
        bevelEnabled: true,
        bevelThickness: 0.12,
        bevelSize: 0.1,
        bevelSegments: 2,
      }),
    );
    bootGeo.rotateX(-Math.PI / 2);
    const bootMesh = new THREE.Mesh(bootGeo, navyBootMat);
    bootMesh.scale.set(1.015, 1, 1.015);
    bootMesh.position.y = -0.35;
    bodyGroup.add(bootMesh);

    // Teak Sun Deck (slightly inset on top of hull)
    const deckGeo = tg(
      new THREE.ExtrudeGeometry(hullShape, {
        depth: 0.14,
        bevelEnabled: false,
        curveSegments: 24,
      }),
    );
    deckGeo.rotateX(-Math.PI / 2);
    const teakDeck = new THREE.Mesh(deckGeo, teakMat);
    teakDeck.scale.set(0.92, 1, 0.94);
    teakDeck.position.y = hullH - 0.08;
    bodyGroup.add(teakDeck);

    // Aft Beach Club Steps + Underwater LED Glow
    const swimDeck = new THREE.Mesh(tg(new THREE.BoxGeometry(beam * 0.86, 0.35, 1.9)), teakMat);
    swimDeck.position.set(0, 0.45, -hl - 0.3);
    bodyGroup.add(swimDeck);
    const transomGlow = new THREE.Mesh(tg(new THREE.BoxGeometry(beam * 0.65, 0.16, 0.14)), turbineGlowMat);
    transomGlow.position.set(0, 0.15, -hl - 1.2);
    bodyGroup.add(transomGlow);

    // Main Superstructure Cabin + Wrap-Around Dark Bridge Glass
    const supLen = len * 0.54;
    const supW = beam * 0.72;
    const supY = hullH + 0.65;
    const mainCabin = new THREE.Mesh(tg(new THREE.BoxGeometry(supW, 1.45, supLen)), paintMat);
    mainCabin.position.set(0, supY, -0.8);
    mainCabin.castShadow = true;
    bodyGroup.add(mainCabin);

    const glassBand = new THREE.Mesh(tg(new THREE.BoxGeometry(supW + 0.14, 0.72, supLen + 0.12)), glassMat);
    glassBand.position.set(0, supY + 0.15, -0.75);
    bodyGroup.add(glassBand);

    // Upper Sky Lounge & Wheelhouse Deck
    const upperW = beam * 0.56;
    const upperLen = supLen * 0.68;
    const upperDeck = new THREE.Mesh(tg(new THREE.BoxGeometry(upperW, 1.25, upperLen)), paintMat);
    upperDeck.position.set(0, supY + 1.32, 0.15);
    bodyGroup.add(upperDeck);

    const bridgeGlass = new THREE.Mesh(tg(new THREE.BoxGeometry(upperW + 0.14, 0.62, upperLen * 0.55)), glassMat);
    bridgeGlass.position.set(0, supY + 1.42, 0.9);
    bodyGroup.add(bridgeGlass);

    // Extra Megayacht Deck + Foredeck Helipad
    if (isMega) {
      const sunLounge = new THREE.Mesh(tg(new THREE.BoxGeometry(beam * 0.42, 1.05, upperLen * 0.62)), paintMat);
      sunLounge.position.set(0, supY + 2.45, -0.1);
      bodyGroup.add(sunLounge);

      const heliPad = new THREE.Mesh(tg(new THREE.CylinderGeometry(2.15, 2.25, 0.14, 24)), darkMetalMat);
      heliPad.position.set(0, hullH + 0.1, hl * 0.52);
      bodyGroup.add(heliPad);
      const heliRing = new THREE.Mesh(tg(new THREE.RingGeometry(1.55, 1.75, 28)), goldTrimMat);
      heliRing.rotation.x = -Math.PI / 2;
      heliRing.position.set(0, hullH + 0.19, hl * 0.52);
      bodyGroup.add(heliRing);
    }

    // Illuminated Aft Infinity Spa Pool
    const poolRim = new THREE.Mesh(tg(new THREE.BoxGeometry(beam * 0.52, 0.42, 2.3)), paintMat);
    poolRim.position.set(0, hullH + 0.18, -hl * 0.66);
    bodyGroup.add(poolRim);
    const poolWater = new THREE.Mesh(tg(new THREE.BoxGeometry(beam * 0.44, 0.12, 1.85)), poolWaterMat);
    poolWater.position.set(0, hullH + 0.38, -hl * 0.66);
    bodyGroup.add(poolWater);

    // Radar Arch Mast, Satellite Domes & Marine Nav Lights
    const radarMast = new THREE.Mesh(tg(new THREE.BoxGeometry(0.45, 2.1, 0.65)), paintMat);
    radarMast.position.set(0, supY + (isMega ? 3.5 : 2.55), -0.45);
    radarMast.rotation.x = -0.25;
    bodyGroup.add(radarMast);
    const radarBar = new THREE.Mesh(tg(new THREE.BoxGeometry(1.5, 0.14, 0.24)), chromeMat);
    radarBar.position.set(0, supY + (isMega ? 4.45 : 3.5), -0.7);
    bodyGroup.add(radarBar);
    for (const sx of [-beam * 0.16, beam * 0.16]) {
      const dome = new THREE.Mesh(tg(new THREE.SphereGeometry(0.42, 16, 12)), chromeMat);
      dome.position.set(sx, supY + (isMega ? 3.25 : 2.15), -1.1);
      bodyGroup.add(dome);
    }
    const portLight = new THREE.Mesh(tg(new THREE.SphereGeometry(0.11, 10, 8)), navRedMat);
    portLight.position.set(upperW * 0.52, supY + 1.5, 1.1);
    const stbdLight = new THREE.Mesh(tg(new THREE.SphereGeometry(0.11, 10, 8)), navGreenMat);
    stbdLight.position.set(-upperW * 0.52, supY + 1.5, 1.1);
    bodyGroup.add(portLight, stbdLight);

    // Stainless Steel Bow Railings
    const bowRail = new THREE.Mesh(tg(new THREE.TorusGeometry(beam * 0.34, 0.035, 8, 18, Math.PI)), chromeMat);
    bowRail.rotation.x = Math.PI / 2;
    bowRail.position.set(0, hullH + 0.42, hl * 0.55);
    bodyGroup.add(bowRail);

    return {
      root,
      bodyGroup,
      wheels,
      frontSteerPivots: [],
      seatOffset: new THREE.Vector3(0, supY + 1.2, 0.6),
      craftType: 'yacht',
      rotors,
      landingGear,
      dispose: () => {
        geos.forEach((g) => g.dispose());
        mats.forEach((m) => m.dispose());
      },
    };
  }

  if (craftType === 'helicopter') {
    const isHeavy = modelId === 'sikorsky-s92';
    const scale = isHeavy ? 1.28 : 1.02;
    const cabinY = 1.45 * scale;

    // Aerodynamic VIP Fuselage Pod
    const pod = new THREE.Mesh(tg(new THREE.SphereGeometry(1.12, 24, 18)), paintMat);
    pod.scale.set(0.95 * scale, 0.92 * scale, 2.35 * scale);
    pod.position.set(0, cabinY, 0.35);
    pod.castShadow = true;
    bodyGroup.add(pod);

    // Tinted Wrap-Around Panoramic Canopy
    const canopy = new THREE.Mesh(tg(new THREE.SphereGeometry(1.06, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62)), glassMat);
    canopy.scale.set(0.9 * scale, 0.78 * scale, 1.65 * scale);
    canopy.position.set(0, cabinY + 0.14 * scale, 1.05 * scale);
    canopy.rotation.x = 0.28;
    bodyGroup.add(canopy);

    // Executive Accent Trim Stripe
    const stripe = new THREE.Mesh(tg(new THREE.BoxGeometry(1.96 * scale, 0.12, 3.6 * scale)), goldTrimMat);
    stripe.position.set(0, cabinY - 0.12, 0.25);
    bodyGroup.add(stripe);

    // Top Twin Turbine Housing & Exhaust Nozzles
    const cowling = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.48 * scale, 2.05 * scale, 8, 16)), darkMetalMat);
    cowling.rotation.x = Math.PI / 2;
    cowling.position.set(0, cabinY + 0.96 * scale, -0.35);
    bodyGroup.add(cowling);

    for (const sx of [-0.36 * scale, 0.36 * scale]) {
      const exhaust = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.16 * scale, 0.2 * scale, 0.65 * scale, 12)), chromeMat);
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(sx, cabinY + 0.92 * scale, -1.65 * scale);
      bodyGroup.add(exhaust);
    }

    // Tail Boom & Swept Fin
    const boom = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.18 * scale, 0.42 * scale, 5.4 * scale, 14)), paintMat);
    boom.rotation.x = Math.PI / 2;
    boom.position.set(0, cabinY + 0.25 * scale, -3.75 * scale);
    bodyGroup.add(boom);

    const tailFin = new THREE.Mesh(tg(new THREE.BoxGeometry(0.12, 1.45 * scale, 0.95 * scale)), paintMat);
    tailFin.position.set(0, cabinY + 0.85 * scale, -6.2 * scale);
    tailFin.rotation.x = -0.38;
    bodyGroup.add(tailFin);

    const hStab = new THREE.Mesh(tg(new THREE.BoxGeometry(2.1 * scale, 0.08, 0.48 * scale)), goldTrimMat);
    hStab.position.set(0, cabinY + 0.28 * scale, -5.6 * scale);
    bodyGroup.add(hStab);

    // Spinning Tail Rotor
    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.18 * scale, cabinY + 1.05 * scale, -6.35 * scale);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(tg(new THREE.BoxGeometry(0.03, 1.05 * scale, 0.1)), darkMetalMat);
      blade.rotation.x = (i * Math.PI) / 2;
      tailRotor.add(blade);
    }
    bodyGroup.add(tailRotor);
    rotors.push(tailRotor);

    // Huge 4-Blade Main Rotor Mast & Composite Blades
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, cabinY + 1.56 * scale, 0.0);
    const mast = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.14 * scale, 0.18 * scale, 0.65 * scale, 14)), chromeMat);
    mast.position.y = -0.22 * scale;
    const hub = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.32 * scale, 0.32 * scale, 0.18 * scale, 16)), darkMetalMat);
    mainRotor.add(mast, hub);
    for (let i = 0; i < 4; i++) {
      const bGroup = new THREE.Group();
      bGroup.rotation.y = (i * Math.PI) / 2;
      const blade = new THREE.Mesh(tg(new THREE.BoxGeometry(4.4 * scale, 0.04, 0.24 * scale)), darkMetalMat);
      blade.position.x = 2.25 * scale;
      const tip = new THREE.Mesh(tg(new THREE.BoxGeometry(0.38 * scale, 0.045, 0.24 * scale)), goldTrimMat);
      tip.position.x = 4.3 * scale;
      bGroup.add(blade, tip);
      mainRotor.add(bGroup);
    }
    bodyGroup.add(mainRotor);
    rotors.push(mainRotor);

    // Landing Skids (H160) or Retractable Gear (S-92)
    if (isHeavy) {
      addAircraftGear(2.1 * scale, -0.5 * scale, 1.15 * scale, cabinY - 0.6);
    } else {
      for (const sx of [-0.92 * scale, 0.92 * scale]) {
        const skid = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.06, 0.06, 4.2 * scale, 10)), darkMetalMat);
        skid.rotation.x = Math.PI / 2;
        skid.position.set(sx, 0.14, 0.25);
        bodyGroup.add(skid);
        for (const sz of [-0.8 * scale, 1.15 * scale]) {
          const leg = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.05, 0.05, 0.85 * scale, 10)), chromeMat);
          leg.position.set(sx * 0.86, 0.5 * scale, sz);
          leg.rotation.z = sx > 0 ? 0.26 : -0.26;
          bodyGroup.add(leg);
        }
      }
    }

    return {
      root,
      bodyGroup,
      wheels,
      frontSteerPivots: [],
      seatOffset: new THREE.Vector3(0, cabinY, 0.5),
      craftType: 'helicopter',
      rotors,
      landingGear,
      dispose: () => {
        geos.forEach((g) => g.dispose());
        mats.forEach((m) => m.dispose());
      },
    };
  }

  // === PRIVATE JETS & TURBOPROP PLANES ===
  const isConcorde = modelId === 'concorde-gold';
  const is747 = modelId === 'boeing-747-vip';
  const isPilatus = modelId === 'pilatus-pc12';
  const fuseRadius = is747 ? 1.55 : isConcorde ? 1.05 : isPilatus ? 0.82 : 1.12;
  const fuseLen = is747 ? 18.5 : isConcorde ? 21.0 : isPilatus ? 10.2 : 14.4;
  const wingSpan = is747 ? 19.6 : isConcorde ? 13.8 : isPilatus ? 13.2 : 15.6;
  const bodyY = is747 ? 2.15 : 1.55;

  // Main Cylindrical Pressurized Fuselage
  const fuselage = new THREE.Mesh(
    tg(new THREE.CapsuleGeometry(fuseRadius, fuseLen * 0.68, 14, 28)),
    paintMat,
  );
  fuselage.rotation.x = Math.PI / 2;
  fuselage.position.set(0, bodyY, 0);
  fuselage.castShadow = true;
  bodyGroup.add(fuselage);

  // Tapered Nose Cone & Tail Cone
  const noseLen = isConcorde ? 4.8 : is747 ? 3.2 : 2.9;
  const noseCone = new THREE.Mesh(
    tg(new THREE.ConeGeometry(fuseRadius * 0.99, noseLen, 24)),
    isConcorde ? goldTrimMat : paintMat,
  );
  noseCone.rotation.x = Math.PI / 2;
  noseCone.position.set(0, bodyY - (isConcorde ? 0.18 : 0.06), fuseLen * 0.34 + noseLen * 0.45);
  bodyGroup.add(noseCone);

  const tailCone = new THREE.Mesh(tg(new THREE.ConeGeometry(fuseRadius * 0.96, 3.6, 22)), paintMat);
  tailCone.rotation.x = -Math.PI / 2;
  tailCone.position.set(0, bodyY + 0.14, -fuseLen * 0.34 - 1.5);
  bodyGroup.add(tailCone);

  // Boeing 747-8 Iconic Upper Deck Hump
  if (is747) {
    const hump = new THREE.Mesh(tg(new THREE.CapsuleGeometry(1.12, 5.2, 10, 20)), paintMat);
    hump.rotation.x = Math.PI / 2;
    hump.position.set(0, bodyY + 1.05, 3.6);
    bodyGroup.add(hump);
  }

  // Livery Accent Cheatline & Panoramic Dark Cockpit Windshield
  const cheatline = new THREE.Mesh(
    tg(new THREE.CylinderGeometry(fuseRadius + 0.02, fuseRadius + 0.02, fuseLen * 0.68, 24, 1, true)),
    goldTrimMat,
  );
  cheatline.rotation.x = Math.PI / 2;
  cheatline.scale.set(1, 1, 0.14);
  cheatline.position.set(0, bodyY, 0);
  bodyGroup.add(cheatline);

  const cockpitGlass = new THREE.Mesh(
    tg(new THREE.SphereGeometry(fuseRadius * 0.78, 18, 12, 0, Math.PI, 0, Math.PI * 0.5)),
    glassMat,
  );
  cockpitGlass.scale.set(1.05, 0.75, 1.45);
  cockpitGlass.position.set(0, bodyY + (is747 ? 1.25 : 0.42), fuseLen * 0.34 + (isConcorde ? 0.65 : 0.55));
  cockpitGlass.rotation.x = 0.42;
  bodyGroup.add(cockpitGlass);

  // Illuminated Cabin Passenger Windows along both flanks
  const winCount = is747 ? 12 : isPilatus ? 5 : 8;
  for (let i = 0; i < winCount; i++) {
    const wz = fuseLen * 0.25 - i * ((fuseLen * 0.52) / Math.max(1, winCount - 1));
    for (const sx of [-1, 1]) {
      const win = new THREE.Mesh(tg(new THREE.BoxGeometry(0.08, 0.26, 0.32)), glassMat);
      win.position.set(sx * (fuseRadius - 0.02), bodyY + 0.18, wz);
      bodyGroup.add(win);
    }
  }

  // Sculpted Swept Wings & Winglets (or Ogival Delta Wing for Concorde)
  if (isConcorde) {
    const deltaShape = new THREE.Shape();
    deltaShape.moveTo(0, 4.4);
    deltaShape.bezierCurveTo(1.6, 1.2, 4.8, -3.5, wingSpan * 0.5, -7.2);
    deltaShape.lineTo(0.8, -7.6);
    deltaShape.lineTo(-0.8, -7.6);
    deltaShape.lineTo(-wingSpan * 0.5, -7.2);
    deltaShape.bezierCurveTo(-4.8, -3.5, -1.6, 1.2, 0, 4.4);
    const deltaGeo = tg(new THREE.ExtrudeGeometry(deltaShape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06 }));
    deltaGeo.rotateX(-Math.PI / 2);
    const deltaWing = new THREE.Mesh(deltaGeo, paintMat);
    deltaWing.position.set(0, bodyY - 0.55, -0.5);
    deltaWing.castShadow = true;
    bodyGroup.add(deltaWing);
  } else {
    for (const side of [-1, 1]) {
      const halfSpan = wingSpan * 0.5;
      const wing = new THREE.Mesh(tg(new THREE.BoxGeometry(halfSpan, 0.18, 2.25)), paintMat);
      wing.position.set(side * (halfSpan * 0.52), bodyY - 0.25, -0.45);
      wing.rotation.y = side * -0.34;
      wing.rotation.z = side * 0.06;
      wing.castShadow = true;
      bodyGroup.add(wing);

      const winglet = new THREE.Mesh(tg(new THREE.BoxGeometry(0.14, 1.05, 0.85)), goldTrimMat);
      winglet.position.set(side * (halfSpan * 0.99), bodyY + 0.28, -1.55);
      winglet.rotation.z = side * -0.28;
      bodyGroup.add(winglet);

      const nav = new THREE.Mesh(tg(new THREE.SphereGeometry(0.1, 8, 8)), side > 0 ? navRedMat : navGreenMat);
      nav.position.set(side * (halfSpan * 1.0), bodyY + 0.78, -1.55);
      bodyGroup.add(nav);
    }
  }

  // Vertical Tail Fin & Horizontal Stabilizers
  const vFinH = is747 ? 3.9 : isConcorde ? 3.1 : 2.5;
  const vFin = new THREE.Mesh(tg(new THREE.BoxGeometry(0.18, vFinH, 2.2)), paintMat);
  vFin.position.set(0, bodyY + vFinH * 0.45 + 0.35, -fuseLen * 0.42);
  vFin.rotation.x = -0.45;
  bodyGroup.add(vFin);

  const finTip = new THREE.Mesh(tg(new THREE.BoxGeometry(0.2, 0.55, 1.4)), goldTrimMat);
  finTip.position.set(0, bodyY + vFinH * 0.86, -fuseLen * 0.46);
  finTip.rotation.x = -0.45;
  bodyGroup.add(finTip);

  if (!isConcorde) {
    const hSpan = is747 ? 6.8 : 4.6;
    const hStab = new THREE.Mesh(tg(new THREE.BoxGeometry(hSpan, 0.12, 1.15)), paintMat);
    hStab.position.set(0, is747 ? bodyY + 0.45 : bodyY + vFinH * 0.82, -fuseLen * 0.45);
    bodyGroup.add(hStab);
  }

  // Propulsion: Propeller (Pilatus) or Twin/Quad Turbofan Jet Nacelles
  if (isPilatus) {
    const propGroup = new THREE.Group();
    propGroup.position.set(0, bodyY - 0.06, fuseLen * 0.34 + noseLen * 0.92);
    const spinner = new THREE.Mesh(tg(new THREE.ConeGeometry(0.26, 0.55, 16)), chromeMat);
    spinner.rotation.x = Math.PI / 2;
    propGroup.add(spinner);
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Mesh(tg(new THREE.BoxGeometry(1.55, 0.14, 0.03)), darkMetalMat);
      b.rotation.z = (i * Math.PI * 2) / 5;
      propGroup.add(b);
    }
    bodyGroup.add(propGroup);
    rotors.push(propGroup);
  } else {
    const addJetPod = (px: number, py: number, pz: number, r: number, l: number) => {
      const pod = new THREE.Mesh(tg(new THREE.CylinderGeometry(r, r * 0.88, l, 18)), chromeMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(px, py, pz);
      bodyGroup.add(pod);
      const core = new THREE.Mesh(tg(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 0.18, 14)), turbineGlowMat);
      core.rotation.x = Math.PI / 2;
      core.position.set(px, py, pz - l * 0.48);
      bodyGroup.add(core);
    };
    if (is747) {
      addJetPod(-3.5, bodyY - 0.82, 0.5, 0.54, 2.8);
      addJetPod(3.5, bodyY - 0.82, 0.5, 0.54, 2.8);
      addJetPod(-6.4, bodyY - 0.58, -0.9, 0.5, 2.6);
      addJetPod(6.4, bodyY - 0.58, -0.9, 0.5, 2.6);
    } else if (isConcorde) {
      addJetPod(-2.3, bodyY - 0.75, -5.2, 0.36, 3.2);
      addJetPod(-1.55, bodyY - 0.75, -5.2, 0.36, 3.2);
      addJetPod(1.55, bodyY - 0.75, -5.2, 0.36, 3.2);
      addJetPod(2.3, bodyY - 0.75, -5.2, 0.36, 3.2);
    } else {
      // Twin rear-fuselage corporate jet nacelles (Gulfstream G700, Global 8000, Cessna Citation)
      addJetPod(-fuseRadius * 1.32, bodyY + 0.34, -fuseLen * 0.25, 0.42, 2.4);
      addJetPod(fuseRadius * 1.32, bodyY + 0.34, -fuseLen * 0.25, 0.42, 2.4);
    }
  }

  const tailStrobe = new THREE.Mesh(tg(new THREE.SphereGeometry(0.11, 8, 8)), beaconWhiteMat);
  tailStrobe.position.set(0, bodyY + vFinH + 0.15, -fuseLen * 0.48);
  bodyGroup.add(tailStrobe);

  // Retractable Tricycle Landing Gear
  addAircraftGear(fuseLen * 0.34, -0.4, 1.9, bodyY - fuseRadius * 0.4);

  if (shadowTexture) {
    const sh = new THREE.Mesh(
      tg(new THREE.PlaneGeometry(wingSpan * 0.75, fuseLen * 0.95)),
      tm(
        new THREE.MeshBasicMaterial({
          map: shadowTexture,
          transparent: true,
          opacity: 0.38,
          depthWrite: false,
        }),
      ),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.03;
    root.add(sh);
  }

  return {
    root,
    bodyGroup,
    wheels,
    frontSteerPivots: [],
    seatOffset: new THREE.Vector3(0, bodyY, fuseLen * 0.22),
    craftType,
    rotors,
    landingGear,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

export function createVehicleMesh(
  modelId: VehicleModelId,
  paintColor: string,
  shadowTexture?: THREE.Texture,
): VehicleRig {
  const specialType = getSpecialCraftType(modelId);
  if (specialType) {
    return buildSpecialCraftMesh(modelId, specialType, paintColor, shadowTexture);
  }
  const spec = SPECS[modelId] || SPECS['bmw-m8']!;
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const wheels: THREE.Object3D[] = [];
  const frontSteerPivots: THREE.Object3D[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const tg = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const tm = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  // Glossy automotive clearcoat paint
  const paintMat = tm(
    new THREE.MeshPhysicalMaterial({
      color: paintColor,
      metalness: 0.84,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.4,
    }),
  );

  const topPaintMat = spec.twoToneTop
    ? tm(
        new THREE.MeshPhysicalMaterial({
          color: spec.twoToneTop,
          metalness: 0.88,
          roughness: 0.1,
          clearcoat: 1.0,
          clearcoatRoughness: 0.03,
        }),
      )
    : paintMat;

  const carbonMat = tm(
    new THREE.MeshPhysicalMaterial({
      color: '#111419',
      metalness: 0.5,
      roughness: 0.3,
      clearcoat: 0.6,
    }),
  );

  const accentMat = tm(
    new THREE.MeshPhysicalMaterial({
      color: spec.accentHex,
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 0.85,
    }),
  );

  const chromeMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      metalness: 0.98,
      roughness: 0.05,
    }),
  );

  // Dark tinted luxury privacy glass — keeps car interior completely sleek & hides any driver shadow
  const glassMat = tm(
    new THREE.MeshPhysicalMaterial({
      color: '#05080f',
      metalness: 0.42,
      roughness: 0.03,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.55,
    }),
  );

  const headlightMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#f8fafc',
      emissiveIntensity: 2.3,
      roughness: 0.08,
    }),
  );

  const taillightMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#dc2626',
      emissive: '#ef4444',
      emissiveIntensity: 2.1,
      roughness: 0.1,
    }),
  );

  const amberMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: '#f59e0b',
      emissiveIntensity: 1.5,
      roughness: 0.15,
    }),
  );

  const tireMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#121316',
      roughness: 0.82,
      metalness: 0.08,
    }),
  );

  const rimMat = tm(
    new THREE.MeshStandardMaterial({
      color: spec.rimColor,
      metalness: 0.95,
      roughness: 0.12,
    }),
  );

  const discMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      metalness: 0.82,
      roughness: 0.34,
    }),
  );

  const caliperMat = tm(
    new THREE.MeshStandardMaterial({
      color: spec.caliperColor,
      metalness: 0.42,
      roughness: 0.25,
    }),
  );

  const wheelWellMat = tm(
    new THREE.MeshStandardMaterial({
      color: '#07080a',
      roughness: 0.95,
    }),
  );

  // 1. Sculpted Smooth Lower Chassis Body (high-segment Bezier curves + rounded 10-step bevels)
  const profile = buildSideProfile(modelId, spec);
  const lowerGeo = tg(
    createCenteredExtrude(
      profile.lower,
      spec.width,
      profile.bevelT,
      profile.bevelS,
      10,
      36,
    ),
  );
  const lowerMesh = new THREE.Mesh(lowerGeo, paintMat);
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  bodyGroup.add(lowerMesh);

  // Smooth sculpted hood dome curve for flagship saloons & grand tourers
  const hl = spec.length * 0.5;
  if (spec.archetype === 'limo-saloon' || spec.archetype === 'grand-tourer') {
    const hoodDome = new THREE.Mesh(
      tg(new THREE.SphereGeometry(spec.width * 0.42, 24, 14)),
      spec.twoToneTop ? topPaintMat : paintMat,
    );
    hoodDome.scale.set(1.0, 0.14, 1.9);
    hoodDome.position.set(
      0,
      spec.rideH + (spec.archetype === 'limo-saloon' ? 0.86 : 0.67),
      hl * 0.52,
    );
    bodyGroup.add(hoodDome);
  }

  // 2. Smooth Tinted Privacy Greenhouse Cabin + Curved Sculpted Roof Dome
  const cabinW = spec.width * profile.cabinWidthFactor;
  const cabinGeo = tg(
    createCenteredExtrude(profile.cabin, cabinW, 0.14, 0.065, 9, 32),
  );
  const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
  cabinMesh.castShadow = true;
  bodyGroup.add(cabinMesh);

  const roofGeo = tg(
    createCenteredExtrude(profile.roof, cabinW * 0.86, 0.11, 0.04, 7, 24),
  );
  const roofMesh = new THREE.Mesh(roofGeo, topPaintMat);
  bodyGroup.add(roofMesh);

  // Toyota Supra signature double-bubble roof contour
  if (modelId === 'toyota-supra-mk5') {
    for (const sx of [-0.28, 0.28]) {
      const bubble = new THREE.Mesh(tg(new THREE.SphereGeometry(0.24, 16, 12)), paintMat);
      bubble.scale.set(1.0, 0.25, 2.2);
      bubble.position.set(sx, spec.rideH + 1.14, -0.25);
      bodyGroup.add(bubble);
    }
  }

  // 3. Smooth Aerodynamic Undertray, Splitters, Side Skirts & Curved Mirrors
  const tray = new THREE.Mesh(
    tg(new THREE.BoxGeometry(spec.width * 0.94, 0.07, spec.length * 0.92)),
    carbonMat,
  );
  tray.position.set(0, spec.rideH + 0.03, 0);
  bodyGroup.add(tray);

  for (const side of [-1, 1]) {
    const skirt = new THREE.Mesh(
      tg(new THREE.CapsuleGeometry(0.045, Math.max(0.8, spec.frontAxleZ - spec.rearAxleZ - spec.wheelRadius * 2.1), 6, 12)),
      modelId === 'lambo-veneno' || modelId === 'koenigsegg-jesko' ? accentMat : carbonMat,
    );
    skirt.rotation.x = Math.PI / 2;
    skirt.position.set(
      side * (spec.width * 0.5 - 0.01),
      spec.rideH + 0.05,
      (spec.frontAxleZ + spec.rearAxleZ) * 0.5,
    );
    bodyGroup.add(skirt);

    // Aerodynamic wing mirrors
    const mirrorZ =
      spec.archetype === 'limo-saloon'
        ? 0.65
        : spec.archetype === 'pickup-truck'
          ? 0.85
          : spec.archetype === 'box-4x4'
            ? 0.72
            : 0.58;
    const mirrorY =
      spec.archetype === 'pickup-truck' || spec.archetype === 'box-4x4' || spec.archetype === 'sport-suv'
        ? spec.rideH + 1.0
        : spec.archetype === 'limo-saloon'
          ? spec.rideH + 0.94
          : spec.rideH + 0.7;
    const mirrorHousing = new THREE.Mesh(tg(new THREE.SphereGeometry(0.088, 16, 12)), paintMat);
    mirrorHousing.scale.set(1.48, 0.64, 0.88);
    mirrorHousing.position.set(side * (spec.width * 0.525), mirrorY, mirrorZ);
    bodyGroup.add(mirrorHousing);
  }

  // Smooth rounded front splitter capsule
  if (spec.archetype !== 'box-4x4' && spec.archetype !== 'pickup-truck') {
    const splitter = new THREE.Mesh(
      tg(new THREE.CapsuleGeometry(0.042, spec.width * 0.86, 6, 14)),
      modelId === 'lambo-veneno' || modelId === 'koenigsegg-jesko' ? accentMat : carbonMat,
    );
    splitter.rotation.z = Math.PI / 2;
    splitter.position.set(0, spec.rideH + 0.035, hl - 0.02);
    bodyGroup.add(splitter);
  }

  // Rear diffuser + sculpted fins
  const diffuser = new THREE.Mesh(
    tg(new THREE.BoxGeometry(spec.width * 0.84, 0.16, 0.24)),
    carbonMat,
  );
  diffuser.position.set(0, spec.rideH + 0.12, -hl + 0.1);
  bodyGroup.add(diffuser);
  for (let i = -2; i <= 2; i++) {
    const fin = new THREE.Mesh(
      tg(new THREE.BoxGeometry(0.028, 0.15, 0.26)),
      modelId === 'lambo-veneno' ? accentMat : carbonMat,
    );
    fin.position.set(i * 0.27, spec.rideH + 0.12, -hl + 0.06);
    bodyGroup.add(fin);
  }

  // 4. Sculpted Wheels + Recessed Dark Wheel Wells + Brembo Calipers + Steering Pivots
  const tireGeo = tg(createRealisticTireGeometry(spec.wheelRadius, spec.wheelWidth));
  const rimBarrelGeo = tg(
    new THREE.CylinderGeometry(
      spec.wheelRadius * 0.68,
      spec.wheelRadius * 0.68,
      spec.wheelWidth * 0.88,
      32,
    ),
  );
  rimBarrelGeo.rotateZ(Math.PI / 2);

  const hubGeo = tg(
    new THREE.CylinderGeometry(
      spec.wheelRadius * 0.16,
      spec.wheelRadius * 0.16,
      spec.wheelWidth * 0.96,
      20,
    ),
  );
  hubGeo.rotateZ(Math.PI / 2);

  const discGeo = tg(
    new THREE.CylinderGeometry(spec.wheelRadius * 0.56, spec.wheelRadius * 0.56, 0.04, 24),
  );
  discGeo.rotateZ(Math.PI / 2);

  const archGeo = tg(
    new THREE.CylinderGeometry(
      spec.wheelRadius * 1.15,
      spec.wheelRadius * 1.15,
      spec.wheelWidth * 1.1,
      28,
      1,
      false,
      0,
      Math.PI,
    ),
  );
  archGeo.rotateZ(Math.PI / 2);

  const flareGeo = tg(
    new THREE.TorusGeometry(spec.wheelRadius * 1.11, 0.052, 12, 28, Math.PI),
  );
  flareGeo.rotateY(Math.PI / 2);

  const positions: Array<{ x: number; z: number; isFront: boolean; side: number }> = [
    { x: -(spec.width * 0.5 - spec.wheelWidth * 0.32), z: spec.frontAxleZ, isFront: true, side: -1 },
    { x: spec.width * 0.5 - spec.wheelWidth * 0.32, z: spec.frontAxleZ, isFront: true, side: 1 },
    { x: -(spec.width * 0.5 - spec.wheelWidth * 0.32), z: spec.rearAxleZ, isFront: false, side: -1 },
    { x: spec.width * 0.5 - spec.wheelWidth * 0.32, z: spec.rearAxleZ, isFront: false, side: 1 },
  ];

  const spokeCount =
    spec.archetype === 'limo-saloon' ? 10 : modelId === 'bugatti-chiron' ? 8 : 5;
  const spokeGeo = tg(
    new THREE.BoxGeometry(0.036, spec.wheelRadius * 1.24, 0.052),
  );

  for (const pos of positions) {
    const arch = new THREE.Mesh(archGeo, wheelWellMat);
    arch.position.set(pos.x * 0.96, spec.wheelRadius * 0.94, pos.z);
    bodyGroup.add(arch);

    const flare = new THREE.Mesh(
      flareGeo,
      spec.archetype === 'box-4x4' || spec.archetype === 'pickup-truck' || modelId === 'lambo-urus'
        ? carbonMat
        : paintMat,
    );
    flare.position.set(pos.side * (spec.width * 0.5 + 0.004), spec.wheelRadius * 0.96, pos.z);
    bodyGroup.add(flare);

    const steerPivot = new THREE.Group();
    steerPivot.position.set(pos.x, spec.wheelRadius, pos.z);
    root.add(steerPivot);
    if (pos.isFront) frontSteerPivots.push(steerPivot);

    const caliper = new THREE.Mesh(
      tg(new THREE.BoxGeometry(0.08, spec.wheelRadius * 0.35, spec.wheelRadius * 0.22)),
      caliperMat,
    );
    caliper.position.set(
      pos.side * 0.03,
      spec.wheelRadius * 0.14,
      pos.isFront ? -spec.wheelRadius * 0.38 : spec.wheelRadius * 0.38,
    );
    steerPivot.add(caliper);

    const wheelSpin = new THREE.Group();
    steerPivot.add(wheelSpin);

    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    wheelSpin.add(tire);

    wheelSpin.add(new THREE.Mesh(rimBarrelGeo, wheelWellMat));
    wheelSpin.add(new THREE.Mesh(discGeo, discMat));
    wheelSpin.add(new THREE.Mesh(hubGeo, rimMat));

    for (let s = 0; s < spokeCount; s++) {
      const sp = new THREE.Mesh(spokeGeo, rimMat);
      sp.position.x = pos.side * (spec.wheelWidth * 0.38);
      sp.rotation.x = (s / spokeCount) * Math.PI;
      wheelSpin.add(sp);
    }

    const lip = new THREE.Mesh(
      tg(new THREE.TorusGeometry(spec.wheelRadius * 0.66, 0.022, 10, 32)),
      rimMat,
    );
    lip.rotation.y = Math.PI / 2;
    lip.position.x = pos.side * (spec.wheelWidth * 0.42);
    wheelSpin.add(lip);

    wheels.push(wheelSpin);
  }

  // 5. Brand-Authentic Real-Life Grilles, Lighting, Aero Wings & Exhaust Signatures
  const addQuadExhaust = (y: number, spread = 0.56, r = 0.052) => {
    const exGeo = tg(new THREE.CylinderGeometry(r, r, 0.2, 16));
    exGeo.rotateX(Math.PI / 2);
    for (const sx of [-1, 1]) {
      for (const ox of [-0.075, 0.075]) {
        const pipe = new THREE.Mesh(exGeo, chromeMat);
        pipe.position.set(sx * spread + ox, y, -hl - 0.01);
        bodyGroup.add(pipe);
      }
    }
  };

  const addSleekWing = (y: number, wFactor = 0.84, depth = 0.28, wingMat = carbonMat) => {
    const wing = new THREE.Mesh(
      tg(new THREE.CapsuleGeometry(0.032, spec.width * wFactor, 6, 16)),
      wingMat,
    );
    wing.rotation.z = Math.PI / 2;
    wing.scale.set(1.0, 1.0, depth / 0.065);
    wing.position.set(0, y, -hl + 0.24);
    bodyGroup.add(wing);
    for (const sx of [-0.42, 0.42]) {
      const strut = new THREE.Mesh(tg(new THREE.BoxGeometry(0.036, 0.26, 0.14)), carbonMat);
      strut.position.set(sx, y - 0.13, -hl + 0.25);
      bodyGroup.add(strut);
    }
    for (const sx of [-1, 1]) {
      const endplate = new THREE.Mesh(
        tg(new THREE.BoxGeometry(0.03, 0.2, depth + 0.06)),
        accentMat,
      );
      endplate.position.set(sx * (spec.width * wFactor * 0.52), y - 0.03, -hl + 0.24);
      bodyGroup.add(endplate);
    }
  };

  // Helper for standard dual sleek LED lights
  const addStandardLights = (hlY: number, hlZ: number, tlY: number, tlZ: number, barTail = false) => {
    for (const side of [-1, 1]) {
      const hlMesh = new THREE.Mesh(
        tg(new THREE.CapsuleGeometry(0.032, 0.34, 6, 12)),
        headlightMat,
      );
      hlMesh.rotation.z = Math.PI / 2;
      hlMesh.rotation.y = side * -0.25;
      hlMesh.position.set(side * 0.66, hlY, hlZ);
      bodyGroup.add(hlMesh);

      if (!barTail) {
        const tlMesh = new THREE.Mesh(
          tg(new THREE.CapsuleGeometry(0.034, 0.42, 6, 12)),
          taillightMat,
        );
        tlMesh.rotation.z = Math.PI / 2;
        tlMesh.position.set(side * 0.62, tlY, tlZ);
        bodyGroup.add(tlMesh);
      }
    }
    if (barTail) {
      const bar = new THREE.Mesh(
        tg(new THREE.CapsuleGeometry(0.028, spec.width * 0.82, 6, 16)),
        taillightMat,
      );
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, tlY, tlZ);
      bodyGroup.add(bar);
    }
  };

  switch (modelId) {
    case 'bugatti-chiron': {
      const horseshoe = new THREE.Mesh(
        tg(new THREE.TorusGeometry(0.24, 0.032, 12, 28, Math.PI * 1.15)),
        chromeMat,
      );
      horseshoe.position.set(0, spec.rideH + 0.25, hl + 0.01);
      horseshoe.rotation.z = -Math.PI * 0.075;
      bodyGroup.add(horseshoe);
      const gMesh = new THREE.Mesh(tg(new THREE.CircleGeometry(0.22, 24)), carbonMat);
      gMesh.position.set(0, spec.rideH + 0.24, hl + 0.005);
      bodyGroup.add(gMesh);

      const cArcGeo = tg(new THREE.TorusGeometry(0.46, 0.025, 10, 32, Math.PI * 1.1));
      cArcGeo.rotateY(Math.PI / 2);
      for (const side of [-1, 1]) {
        const cArc = new THREE.Mesh(cArcGeo, chromeMat);
        cArc.position.set(side * (spec.width * 0.502), spec.rideH + 0.62, -0.2);
        cArc.rotation.x = Math.PI * 0.52;
        bodyGroup.add(cArc);
        for (let k = 0; k < 4; k++) {
          const led = new THREE.Mesh(tg(new THREE.BoxGeometry(0.065, 0.045, 0.04)), headlightMat);
          led.position.set(side * (0.48 + k * 0.088), spec.rideH + 0.36, hl - 0.03);
          bodyGroup.add(led);
        }
      }
      addStandardLights(spec.rideH + 0.36, hl - 0.08, spec.rideH + 0.48, -hl - 0.01, true);
      addSleekWing(spec.rideH + 0.84, 0.78, 0.26);
      addQuadExhaust(spec.rideH + 0.18, 0.44, 0.055);
      break;
    }

    case 'pagani-huayra': {
      // Signature circular 4-pipe central titanium exhaust cluster + sculpted front oval intakes
      const cluster = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 24)), carbonMat);
      cluster.rotation.x = Math.PI / 2;
      cluster.position.set(0, spec.rideH + 0.34, -hl - 0.01);
      bodyGroup.add(cluster);
      const exGeo = tg(new THREE.CylinderGeometry(0.052, 0.052, 0.18, 16));
      exGeo.rotateX(Math.PI / 2);
      for (const [ox, oy] of [[-0.085, 0.08], [0.085, 0.08], [-0.085, -0.075], [0.085, -0.075]]) {
        const pipe = new THREE.Mesh(exGeo, chromeMat);
        pipe.position.set(ox, spec.rideH + 0.34 + oy, -hl - 0.03);
        bodyGroup.add(pipe);
      }
      // Quad round headlights & triple-pod taillights
      for (const side of [-1, 1]) {
        for (const ox of [-0.09, 0.09]) {
          const lamp = new THREE.Mesh(tg(new THREE.SphereGeometry(0.055, 14, 12)), headlightMat);
          lamp.position.set(side * 0.64 + ox, spec.rideH + 0.36, hl - 0.12);
          bodyGroup.add(lamp);
        }
        const tl = new THREE.Mesh(tg(new THREE.SphereGeometry(0.07, 14, 12)), taillightMat);
        tl.position.set(side * 0.68, spec.rideH + 0.46, -hl - 0.01);
        bodyGroup.add(tl);
      }
      addSleekWing(spec.rideH + 0.88, 0.86, 0.28);
      break;
    }

    case 'koenigsegg-jesko': {
      // Twin vertical tail fins + massive active wing + wide splitter blades
      addStandardLights(spec.rideH + 0.34, hl - 0.14, spec.rideH + 0.46, -hl - 0.01, true);
      addSleekWing(spec.rideH + 0.98, 0.92, 0.32);
      for (const sx of [-0.38, 0.38]) {
        const fin = new THREE.Mesh(tg(new THREE.BoxGeometry(0.04, 0.32, 0.92)), carbonMat);
        fin.position.set(sx, spec.rideH + 0.88, -1.65);
        bodyGroup.add(fin);
      }
      const centerEx = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 18)), chromeMat);
      centerEx.rotation.x = Math.PI / 2;
      centerEx.position.set(0, spec.rideH + 0.24, -hl - 0.02);
      bodyGroup.add(centerEx);
      break;
    }

    case 'mclaren-765lt': {
      // Teardrop McLaren profile + eye-socket intakes + 4 top-exit center titanium exhausts + LT wing
      addStandardLights(spec.rideH + 0.34, hl - 0.12, spec.rideH + 0.48, -hl - 0.01, false);
      const exGeo = tg(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 16));
      exGeo.rotateX(Math.PI / 2);
      for (let k = -1.5; k <= 1.5; k += 1) {
        const pipe = new THREE.Mesh(exGeo, chromeMat);
        pipe.position.set(k * 0.13, spec.rideH + 0.56, -hl + 0.08);
        bodyGroup.add(pipe);
      }
      addSleekWing(spec.rideH + 0.9, 0.88, 0.3);
      break;
    }

    case 'porsche-gt3rs': {
      // Classic round frog-eye LED headlights + lightbar + towering DRS swan-neck wing
      for (const side of [-1, 1]) {
        const roundHl = new THREE.Mesh(tg(new THREE.SphereGeometry(0.11, 16, 14)), headlightMat);
        roundHl.scale.set(1.0, 0.82, 0.65);
        roundHl.position.set(side * 0.66, spec.rideH + 0.44, hl - 0.22);
        bodyGroup.add(roundHl);
      }
      const tailbar = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.026, spec.width * 0.84, 6, 16)), taillightMat);
      tailbar.rotation.z = Math.PI / 2;
      tailbar.position.set(0, spec.rideH + 0.48, -hl - 0.005);
      bodyGroup.add(tailbar);
      addSleekWing(spec.rideH + 1.12, 0.94, 0.32);
      const exGeo = tg(new THREE.CylinderGeometry(0.062, 0.062, 0.18, 16));
      exGeo.rotateX(Math.PI / 2);
      for (const ox of [-0.1, 0.1]) {
        const pipe = new THREE.Mesh(exGeo, chromeMat);
        pipe.position.set(ox, spec.rideH + 0.18, -hl - 0.02);
        bodyGroup.add(pipe);
      }
      break;
    }

    case 'audi-r8-v10': {
      // Hexagonal Audi grille + iconic carbon Sideblades behind doors + laser lights
      const grille = new THREE.Mesh(tg(new THREE.BoxGeometry(1.06, 0.24, 0.06)), carbonMat);
      grille.position.set(0, spec.rideH + 0.24, hl - 0.02);
      bodyGroup.add(grille);
      for (const side of [-1, 1]) {
        const blade = new THREE.Mesh(tg(new THREE.BoxGeometry(0.075, 0.56, 0.72)), carbonMat);
        blade.position.set(side * (spec.width * 0.505), spec.rideH + 0.64, -0.78);
        bodyGroup.add(blade);
      }
      addStandardLights(spec.rideH + 0.38, hl - 0.08, spec.rideH + 0.46, -hl - 0.01, false);
      addSleekWing(spec.rideH + 0.86, 0.82, 0.26);
      addQuadExhaust(spec.rideH + 0.2, 0.56, 0.056);
      break;
    }

    case 'nissan-gtr-r35': {
      // Iconic 4 circular glowing ring taillights + V-motion grille + carbon GT wing
      const gBox = new THREE.Mesh(tg(new THREE.BoxGeometry(0.88, 0.28, 0.06)), carbonMat);
      gBox.position.set(0, spec.rideH + 0.32, hl - 0.01);
      bodyGroup.add(gBox);
      for (const side of [-1, 1]) {
        const hlMesh = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.036, 0.32, 6, 12)), headlightMat);
        hlMesh.rotation.z = Math.PI / 2;
        hlMesh.position.set(side * 0.64, spec.rideH + 0.42, hl - 0.08);
        bodyGroup.add(hlMesh);

        for (const [ox, rad] of [[0.54, 0.095], [0.76, 0.078]]) {
          const ring = new THREE.Mesh(tg(new THREE.TorusGeometry(rad, 0.022, 10, 22)), taillightMat);
          ring.position.set(side * ox, spec.rideH + 0.54, -hl - 0.01);
          bodyGroup.add(ring);
        }
      }
      addSleekWing(spec.rideH + 0.92, 0.86, 0.26);
      addQuadExhaust(spec.rideH + 0.18, 0.58, 0.058);
      break;
    }

    case 'lexus-lfa': {
      // Signature triple triangular central exhaust + sleek spindle front + deployable wing
      addStandardLights(spec.rideH + 0.38, hl - 0.08, spec.rideH + 0.48, -hl - 0.01, false);
      const exGeo = tg(new THREE.CylinderGeometry(0.052, 0.052, 0.18, 16));
      exGeo.rotateX(Math.PI / 2);
      for (const [ox, oy] of [[-0.085, 0.05], [0.085, 0.05], [0, -0.04]]) {
        const pipe = new THREE.Mesh(exGeo, chromeMat);
        pipe.position.set(ox, spec.rideH + 0.24 + oy, -hl - 0.02);
        bodyGroup.add(pipe);
      }
      addSleekWing(spec.rideH + 0.86, 0.82, 0.24);
      break;
    }

    case 'dodge-hellcat': {
      // Widebody Dodge quad halo headlights + shaker hood scoop + full-width racetrack tailbar
      const scoop = new THREE.Mesh(tg(new THREE.BoxGeometry(0.62, 0.11, 0.85)), carbonMat);
      scoop.position.set(0, spec.rideH + 0.78, 1.05);
      bodyGroup.add(scoop);
      for (const side of [-1, 1]) {
        for (const ox of [0.56, 0.76]) {
          const halo = new THREE.Mesh(tg(new THREE.TorusGeometry(0.075, 0.018, 8, 20)), headlightMat);
          halo.position.set(side * ox, spec.rideH + 0.42, hl + 0.005);
          bodyGroup.add(halo);
        }
      }
      const tailbar = new THREE.Mesh(tg(new THREE.BoxGeometry(spec.width * 0.86, 0.11, 0.05)), taillightMat);
      tailbar.position.set(0, spec.rideH + 0.54, -hl - 0.005);
      bodyGroup.add(tailbar);
      addQuadExhaust(spec.rideH + 0.18, 0.62, 0.055);
      break;
    }

    case 'ford-mustang-gt': {
      // Signature tri-bar LED headlights + tri-bar sequential taillights
      const gBox = new THREE.Mesh(tg(new THREE.BoxGeometry(1.02, 0.24, 0.06)), carbonMat);
      gBox.position.set(0, spec.rideH + 0.38, hl - 0.01);
      bodyGroup.add(gBox);
      for (const side of [-1, 1]) {
        const hlBar = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.032, 0.34, 6, 12)), headlightMat);
        hlBar.rotation.z = Math.PI / 2;
        hlBar.position.set(side * 0.68, spec.rideH + 0.42, hl - 0.05);
        bodyGroup.add(hlBar);
        for (let t = 0; t < 3; t++) {
          const bar = new THREE.Mesh(tg(new THREE.BoxGeometry(0.06, 0.18, 0.05)), taillightMat);
          bar.position.set(side * (0.48 + t * 0.11), spec.rideH + 0.52, -hl - 0.008);
          bodyGroup.add(bar);
        }
      }
      addQuadExhaust(spec.rideH + 0.18, 0.56, 0.052);
      break;
    }

    case 'ford-f150-raptor': {
      // Widebody off-road truck grille + amber grille marker LEDs + cargo bed liner
      const grille = new THREE.Mesh(tg(new THREE.BoxGeometry(1.42, 0.38, 0.08)), carbonMat);
      grille.position.set(0, spec.rideH + 0.64, hl + 0.005);
      bodyGroup.add(grille);
      for (const ox of [-0.22, 0, 0.22]) {
        const marker = new THREE.Mesh(tg(new THREE.BoxGeometry(0.11, 0.04, 0.06)), amberMat);
        marker.position.set(ox, spec.rideH + 0.84, hl + 0.01);
        bodyGroup.add(marker);
      }
      for (const side of [-1, 1]) {
        const cHl = new THREE.Mesh(tg(new THREE.BoxGeometry(0.18, 0.26, 0.06)), headlightMat);
        cHl.position.set(side * 0.86, spec.rideH + 0.64, hl - 0.02);
        bodyGroup.add(cHl);
        const tl = new THREE.Mesh(tg(new THREE.BoxGeometry(0.14, 0.34, 0.06)), taillightMat);
        tl.position.set(side * 0.92, spec.rideH + 0.66, -hl + 0.04);
        bodyGroup.add(tl);
      }
      const bedLiner = new THREE.Mesh(tg(new THREE.BoxGeometry(spec.width * 0.78, 0.06, 1.8)), carbonMat);
      bedLiner.position.set(0, spec.rideH + 0.96, -hl + 1.05);
      bodyGroup.add(bedLiner);
      addQuadExhaust(spec.rideH + 0.24, 0.64, 0.062);
      break;
    }

    case 'cadillac-escalade': {
      // Massive chrome shield grille + signature tall vertical front/rear LED blades
      const shield = new THREE.Mesh(tg(new THREE.BoxGeometry(1.06, 0.52, 0.07)), chromeMat);
      shield.position.set(0, spec.rideH + 0.56, hl + 0.005);
      bodyGroup.add(shield);
      const core = new THREE.Mesh(tg(new THREE.BoxGeometry(0.96, 0.44, 0.08)), carbonMat);
      core.position.set(0, spec.rideH + 0.56, hl + 0.01);
      bodyGroup.add(core);
      for (const side of [-1, 1]) {
        const fBlade = new THREE.Mesh(tg(new THREE.BoxGeometry(0.08, 0.44, 0.06)), headlightMat);
        fBlade.position.set(side * 0.82, spec.rideH + 0.58, hl - 0.02);
        bodyGroup.add(fBlade);
        const rBlade = new THREE.Mesh(tg(new THREE.BoxGeometry(0.09, 0.82, 0.05)), taillightMat);
        rBlade.position.set(side * 0.92, spec.rideH + 0.96, -hl + 0.04);
        bodyGroup.add(rBlade);
      }
      addQuadExhaust(spec.rideH + 0.22, 0.64, 0.058);
      break;
    }

    case 'rolls-royce-phantom':
    case 'rolls-royce-cullinan':
    case 'maybach-s680': {
      // Stately vertical chrome Pantheon/Maybach grille + hood ornament + chrome coachline
      const gH = modelId === 'rolls-royce-cullinan' ? 0.64 : modelId === 'maybach-s680' ? 0.44 : 0.66;
      const gY = spec.rideH + (modelId === 'rolls-royce-cullinan' ? 0.64 : 0.48);
      const frame = new THREE.Mesh(tg(new THREE.BoxGeometry(0.92, gH, 0.07)), chromeMat);
      frame.position.set(0, gY, hl + 0.005);
      bodyGroup.add(frame);
      const backing = new THREE.Mesh(tg(new THREE.BoxGeometry(0.84, gH - 0.08, 0.06)), carbonMat);
      backing.position.set(0, gY, hl + 0.018);
      bodyGroup.add(backing);
      for (let i = -5; i <= 5; i++) {
        const slat = new THREE.Mesh(tg(new THREE.BoxGeometry(0.022, gH - 0.08, 0.04)), chromeMat);
        slat.position.set(i * 0.072, gY, hl + 0.036);
        bodyGroup.add(slat);
      }
      const statuette = new THREE.Mesh(tg(new THREE.ConeGeometry(0.028, 0.12, 10)), chromeMat);
      statuette.position.set(0, gY + gH * 0.5 + 0.14, hl - 0.06);
      statuette.rotation.x = 0.22;
      bodyGroup.add(statuette);

      for (const side of [-1, 1]) {
        const hlBox = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.042, 0.34, 6, 12)), headlightMat);
        hlBox.rotation.z = Math.PI / 2;
        hlBox.position.set(side * 0.72, gY + 0.1, hl - 0.02);
        bodyGroup.add(hlBox);
        const line = new THREE.Mesh(
          tg(new THREE.BoxGeometry(0.014, 0.018, spec.length * 0.84)),
          chromeMat,
        );
        line.position.set(side * (spec.width * 0.502), spec.rideH + 0.76, 0);
        bodyGroup.add(line);
        const tl = new THREE.Mesh(tg(new THREE.BoxGeometry(0.14, 0.28, 0.05)), taillightMat);
        tl.position.set(side * 0.82, spec.rideH + 0.56, -hl - 0.005);
        bodyGroup.add(tl);
      }
      addQuadExhaust(spec.rideH + 0.18, 0.58, 0.048);
      break;
    }

    case 'bentley-continental': {
      // Chrome matrix grille + quad round crystal oval headlights
      const matrix = new THREE.Mesh(tg(new THREE.BoxGeometry(0.88, 0.32, 0.06)), chromeMat);
      matrix.position.set(0, spec.rideH + 0.38, hl + 0.004);
      bodyGroup.add(matrix);
      for (const side of [-1, 1]) {
        for (const [ox, rad] of [[0.62, 0.085], [0.8, 0.06]]) {
          const lamp = new THREE.Mesh(tg(new THREE.SphereGeometry(rad, 16, 12)), headlightMat);
          lamp.position.set(side * ox, spec.rideH + 0.44, hl - 0.04);
          bodyGroup.add(lamp);
        }
        const ovalTl = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.045, 0.28, 6, 12)), taillightMat);
        ovalTl.rotation.z = Math.PI / 2;
        ovalTl.position.set(side * 0.66, spec.rideH + 0.52, -hl - 0.005);
        bodyGroup.add(ovalTl);
      }
      addQuadExhaust(spec.rideH + 0.18, 0.58, 0.052);
      break;
    }

    case 'lambo-aventador':
    case 'lambo-veneno': {
      const isVen = modelId === 'lambo-veneno';
      for (const side of [-1, 1]) {
        const hlMain = new THREE.Mesh(tg(new THREE.CapsuleGeometry(0.028, 0.38, 6, 12)), headlightMat);
        hlMain.rotation.z = Math.PI / 2;
        hlMain.rotation.y = side * -0.35;
        hlMain.position.set(side * 0.64, spec.rideH + 0.32, hl - 0.16);
        bodyGroup.add(hlMain);
        const sideVent = new THREE.Mesh(tg(new THREE.BoxGeometry(0.08, 0.26, 0.76)), carbonMat);
        sideVent.position.set(side * (spec.width * 0.5 + 0.004), spec.rideH + 0.42, -0.58);
        bodyGroup.add(sideVent);
        const tl = new THREE.Mesh(tg(new THREE.BoxGeometry(0.46, 0.055, 0.06)), taillightMat);
        tl.position.set(side * 0.66, spec.rideH + 0.46, -hl - 0.005);
        bodyGroup.add(tl);
      }
      for (let i = 0; i < 4; i++) {
        const louver = new THREE.Mesh(
          tg(new THREE.BoxGeometry(spec.width * 0.48 - i * 0.04, 0.04, 0.18)),
          carbonMat,
        );
        louver.position.set(0, spec.rideH + 0.72 - i * 0.025, -1.18 - i * 0.24);
        louver.rotation.x = 0.16;
        bodyGroup.add(louver);
      }
      const exGeo = tg(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 8));
      exGeo.rotateX(Math.PI / 2);
      for (const ox of [-0.14, 0, 0.14]) {
        const ex = new THREE.Mesh(exGeo, chromeMat);
        ex.position.set(ox, spec.rideH + 0.24, -hl - 0.02);
        bodyGroup.add(ex);
      }
      addSleekWing(spec.rideH + (isVen ? 1.06 : 0.88), isVen ? 0.96 : 0.86, isVen ? 0.38 : 0.28);
      if (isVen) {
        const sharkFin = new THREE.Mesh(tg(new THREE.BoxGeometry(0.045, 0.34, 1.48)), carbonMat);
        sharkFin.position.set(0, spec.rideH + 0.9, -1.48);
        bodyGroup.add(sharkFin);
      }
      break;
    }

    case 'ferrari-sf90': {
      addStandardLights(spec.rideH + 0.38, hl - 0.12, spec.rideH + 0.48, -hl - 0.005, false);
      const exGeo = tg(new THREE.CylinderGeometry(0.062, 0.062, 0.18, 16));
      exGeo.rotateX(Math.PI / 2);
      for (const ox of [-0.18, 0.18]) {
        const ex = new THREE.Mesh(exGeo, chromeMat);
        ex.position.set(ox, spec.rideH + 0.38, -hl - 0.02);
        bodyGroup.add(ex);
      }
      break;
    }

    case 'bmw-m8': {
      for (const side of [-1, 1]) {
        const kFrame = new THREE.Mesh(tg(new THREE.BoxGeometry(0.38, 0.24, 0.06)), chromeMat);
        kFrame.position.set(side * 0.22, spec.rideH + 0.36, hl + 0.005);
        bodyGroup.add(kFrame);
        const kCore = new THREE.Mesh(tg(new THREE.BoxGeometry(0.33, 0.19, 0.05)), carbonMat);
        kCore.position.set(side * 0.22, spec.rideH + 0.36, hl + 0.018);
        bodyGroup.add(kCore);
      }
      addStandardLights(spec.rideH + 0.42, hl - 0.04, spec.rideH + 0.58, -hl - 0.005, false);
      addQuadExhaust(spec.rideH + 0.18, 0.54, 0.052);
      break;
    }

    case 'mercedes-gt': {
      const gBox = new THREE.Mesh(tg(new THREE.BoxGeometry(0.98, 0.28, 0.06)), carbonMat);
      gBox.position.set(0, spec.rideH + 0.28, hl + 0.004);
      bodyGroup.add(gBox);
      for (let i = -6; i <= 6; i++) {
        const slat = new THREE.Mesh(tg(new THREE.BoxGeometry(0.018, 0.25, 0.03)), chromeMat);
        slat.position.set(i * 0.072, spec.rideH + 0.28, hl + 0.028);
        bodyGroup.add(slat);
      }
      const starRing = new THREE.Mesh(tg(new THREE.TorusGeometry(0.095, 0.016, 8, 22)), chromeMat);
      starRing.position.set(0, spec.rideH + 0.28, hl + 0.042);
      bodyGroup.add(starRing);
      addStandardLights(spec.rideH + 0.42, hl - 0.08, spec.rideH + 0.52, -hl - 0.005, false);
      addSleekWing(spec.rideH + 0.94, 0.88, 0.28);
      addQuadExhaust(spec.rideH + 0.18, 0.55, 0.05);
      break;
    }

    case 'mercedes-g63': {
      const gBox = new THREE.Mesh(tg(new THREE.BoxGeometry(0.92, 0.32, 0.06)), carbonMat);
      gBox.position.set(0, spec.rideH + 0.56, hl + 0.01);
      bodyGroup.add(gBox);
      for (let i = -5; i <= 5; i++) {
        const slat = new THREE.Mesh(tg(new THREE.BoxGeometry(0.02, 0.29, 0.03)), chromeMat);
        slat.position.set(i * 0.075, spec.rideH + 0.56, hl + 0.032);
        bodyGroup.add(slat);
      }
      const ring = new THREE.Mesh(tg(new THREE.TorusGeometry(0.11, 0.018, 8, 22)), chromeMat);
      ring.position.set(0, spec.rideH + 0.56, hl + 0.048);
      bodyGroup.add(ring);
      for (const side of [-1, 1]) {
        const roundHl = new THREE.Mesh(tg(new THREE.TorusGeometry(0.11, 0.022, 8, 22)), headlightMat);
        roundHl.position.set(side * 0.68, spec.rideH + 0.56, hl + 0.02);
        bodyGroup.add(roundHl);
        const ind = new THREE.Mesh(tg(new THREE.BoxGeometry(0.07, 0.055, 0.14)), amberMat);
        ind.position.set(side * 0.82, spec.rideH + 0.95, hl - 0.36);
        bodyGroup.add(ind);
        const tl = new THREE.Mesh(tg(new THREE.BoxGeometry(0.28, 0.09, 0.05)), taillightMat);
        tl.position.set(side * 0.72, spec.rideH + 0.42, -hl + 0.06);
        bodyGroup.add(tl);
      }
      const spare = new THREE.Mesh(tg(new THREE.CylinderGeometry(0.4, 0.4, 0.24, 28)), paintMat);
      spare.rotation.x = Math.PI / 2;
      spare.position.set(0, spec.rideH + 0.78, -hl - 0.06);
      bodyGroup.add(spare);
      break;
    }

    default: {
      // Aston Martin DB12, Maserati MC20, Urus, Range Rover SV, Land Cruiser 300, Tesla Plaid, Corvette Z06, Supra
      const hlY = spec.archetype === 'sport-suv' || spec.archetype === 'box-4x4' ? spec.rideH + 0.64 : spec.rideH + 0.4;
      const tlY = spec.archetype === 'sport-suv' || spec.archetype === 'box-4x4' ? spec.rideH + 0.78 : spec.rideH + 0.52;
      addStandardLights(
        hlY,
        hl - 0.06,
        tlY,
        -hl - 0.005,
        modelId === 'tesla-model-s-plaid' || modelId === 'aston-martin-db12',
      );
      if (modelId === 'aston-martin-db12' || modelId === 'maserati-mc20' || modelId === 'toyota-landcruiser') {
        const gMat = modelId === 'toyota-landcruiser' ? chromeMat : carbonMat;
        const gMesh = new THREE.Mesh(tg(new THREE.BoxGeometry(1.1, 0.26, 0.06)), gMat);
        gMesh.position.set(0, hlY - 0.12, hl + 0.005);
        bodyGroup.add(gMesh);
      }
      if (modelId !== 'tesla-model-s-plaid') {
        addQuadExhaust(spec.rideH + 0.18, modelId === 'corvette-z06' ? 0.18 : 0.56, 0.05);
      }
      break;
    }
  }

  if (shadowTexture) {
    const sh = new THREE.Mesh(
      tg(new THREE.PlaneGeometry(spec.width * 1.45, spec.length * 1.25)),
      tm(
        new THREE.MeshBasicMaterial({
          map: shadowTexture,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
        }),
      ),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.025;
    root.add(sh);
  }

  return {
    root,
    bodyGroup,
    wheels,
    frontSteerPivots,
    seatOffset: new THREE.Vector3(0, spec.rideH + 0.45, -0.05),
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

export function createPoliceCruiserMesh(): VehicleRig {
  const rig = createVehicleMesh('bmw-m8', '#0f172a');
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const whiteMat = new THREE.MeshPhysicalMaterial({
    color: '#f8fafc',
    metalness: 0.25,
    roughness: 0.2,
    clearcoat: 0.95,
  });
  const redLight = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#ef4444',
    emissiveIntensity: 3.2,
    roughness: 0.1,
  });
  const blueLight = new THREE.MeshStandardMaterial({
    color: '#3b82f6',
    emissive: '#3b82f6',
    emissiveIntensity: 3.2,
    roughness: 0.1,
  });
  const barBaseMat = new THREE.MeshStandardMaterial({
    color: '#111827',
    metalness: 0.6,
    roughness: 0.35,
  });
  mats.push(whiteMat, redLight, blueLight, barBaseMat);

  const doorGeo = new THREE.CapsuleGeometry(0.22, 1.32, 6, 12);
  doorGeo.rotateX(Math.PI / 2);
  geos.push(doorGeo);
  for (const side of [-1, 1]) {
    const doorPanel = new THREE.Mesh(doorGeo, whiteMat);
    doorPanel.scale.set(0.18, 0.9, 1.0);
    doorPanel.position.set(side * 0.97, 0.56, -0.05);
    rig.bodyGroup.add(doorPanel);
  }

  const bumperGeo = new THREE.BoxGeometry(1.18, 0.34, 0.14);
  geos.push(bumperGeo);
  const bumper = new THREE.Mesh(bumperGeo, barBaseMat);
  bumper.position.set(0, 0.44, 2.48);
  rig.bodyGroup.add(bumper);

  const baseGeo = new THREE.BoxGeometry(1.06, 0.06, 0.22);
  const lensGeo = new THREE.BoxGeometry(0.46, 0.09, 0.18);
  geos.push(baseGeo, lensGeo);

  const barBase = new THREE.Mesh(baseGeo, barBaseMat);
  barBase.position.set(0, 1.38, -0.2);
  rig.bodyGroup.add(barBase);

  const leftLens = new THREE.Mesh(lensGeo, redLight);
  leftLens.position.set(-0.27, 1.43, -0.2);
  rig.bodyGroup.add(leftLens);

  const rightLens = new THREE.Mesh(lensGeo, blueLight);
  rightLens.position.set(0.27, 1.43, -0.2);
  rig.bodyGroup.add(rightLens);

  const origDispose = rig.dispose;
  rig.lightbarRed = redLight;
  rig.lightbarBlue = blueLight;
  rig.dispose = () => {
    origDispose();
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
  };
  return rig;
}
