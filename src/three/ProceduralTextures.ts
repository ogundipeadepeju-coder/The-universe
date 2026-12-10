import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  maxAniso = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.62)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createPlazaTileTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#ddd7cb';
  ctx.fillRect(0, 0, 512, 512);

  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const shade = 212 + ((x * 13 + y * 29) % 16) - 8;
      ctx.fillStyle = `rgb(${shade}, ${shade - 5}, ${shade - 15})`;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      ctx.strokeStyle = 'rgba(90,82,70,0.18)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  return finalizeTexture(canvas, 10, 10, maxAniso);
}

export function createAsphaltRoadTexture(maxAniso = 4, repeatX = 1, repeatY = 12): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#222730';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tire wear lanes
  const tireGradL = ctx.createLinearGradient(75, 0, 195, 0);
  tireGradL.addColorStop(0, 'rgba(0,0,0,0)');
  tireGradL.addColorStop(0.5, 'rgba(12,15,20,0.28)');
  tireGradL.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = tireGradL;
  ctx.fillRect(75, 0, 120, 512);

  const tireGradR = ctx.createLinearGradient(315, 0, 435, 0);
  tireGradR.addColorStop(0, 'rgba(0,0,0,0)');
  tireGradR.addColorStop(0.5, 'rgba(12,15,20,0.28)');
  tireGradR.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = tireGradR;
  ctx.fillRect(315, 0, 120, 512);

  // Fine aggregate asphalt grain
  for (let i = 0; i < 6200; i++) {
    const x = (i * 97) % 512;
    const y = (i * 223 + (i % 17) * 19) % 512;
    const v = 26 + (i % 34);
    ctx.fillStyle = `rgb(${v},${v + 4},${v + 8})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Concrete shoulder curbs
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 0, 14, 512);
  ctx.fillRect(498, 0, 14, 512);

  // Outer white shoulder lines
  ctx.fillStyle = 'rgba(241,245,249,0.84)';
  ctx.fillRect(24, 0, 8, 512);
  ctx.fillRect(480, 0, 8, 512);

  // Double amber center median line
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(246, 0, 6, 512);
  ctx.fillRect(260, 0, 6, 512);

  // Dashed lane dividers
  ctx.fillStyle = 'rgba(248,250,252,0.72)';
  for (let y = 18; y < 512; y += 96) {
    ctx.fillRect(134, y, 6, 48);
    ctx.fillRect(372, y, 6, 48);
  }

  return finalizeTexture(canvas, repeatX, repeatY, maxAniso);
}

export function createForestGrassTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#2d5a34';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const x = (i * 73) % 512;
    const y = (i * 151 + (i % 13) * 23) % 512;
    const r = 34 + (i % 28);
    const g = 74 + (i % 38);
    const b = 38 + (i % 20);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x, y, 3, 5);
  }
  return finalizeTexture(canvas, 24, 24, maxAniso);
}

export function createCityGrassTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#477c43';
  ctx.fillRect(0, 0, 512, 512);
  // Natural organic soil & sunlit grass patches
  for (let i = 0; i < 85; i++) {
    const px = (i * 137) % 512;
    const py = (i * 211) % 512;
    const rad = 22 + (i % 28);
    const g = ctx.createRadialGradient(px, py, 2, px, py, rad);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(96,145,76,0.34)' : 'rgba(54,96,52,0.32)');
    g.addColorStop(1, 'rgba(71,124,67,0)');
    ctx.fillStyle = g;
    ctx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 7200; i++) {
    const x = (i * 73) % 512;
    const y = (i * 167 + (i % 11) * 19) % 512;
    ctx.fillStyle = i % 3 === 0 ? '#5b9452' : i % 3 === 1 ? '#3e703b' : '#4f8548';
    ctx.fillRect(x, y, 2, 5);
  }
  return finalizeTexture(canvas, 36, 36, maxAniso);
}

export function createVillageEarthTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#b98258';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = (i * 41) % 256;
    const y = (i * 89) % 256;
    ctx.fillStyle = i % 3 === 0 ? '#c79268' : '#a46f48';
    ctx.fillRect(x, y, 3, 2);
  }
  return finalizeTexture(canvas, 10, 10, maxAniso);
}

export function createMarbleFloorTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#f3f1ec';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle marble veins
  ctx.strokeStyle = 'rgba(148,144,138,0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.moveTo((i * 71) % 512, 0);
    ctx.bezierCurveTo(
      (i * 113) % 512,
      170,
      (i * 47 + 200) % 512,
      340,
      (i * 89 + 60) % 512,
      512,
    );
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(120,115,108,0.22)';
  ctx.lineWidth = 2;
  for (let s = 0; s < 512; s += 128) {
    ctx.beginPath();
    ctx.moveTo(s, 0);
    ctx.lineTo(s, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(512, s);
    ctx.stroke();
  }
  return finalizeTexture(canvas, 5, 4, maxAniso);
}

export function createCompoundPaverTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 0, 512, 512);

  const pw = 64;
  const ph = 32;
  for (let r = 0; r < 16; r++) {
    const offset = (r % 2) * (pw / 2);
    for (let c = -1; c < 9; c++) {
      const shade = 186 + ((r * 23 + c * 41) % 30) - 15;
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 9})`;
      ctx.fillRect(c * pw + offset + 2, r * ph + 2, pw - 4, ph - 4);
      ctx.strokeStyle = 'rgba(51,65,85,0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(c * pw + offset + 1, r * ph + 1, pw - 2, ph - 2);
    }
  }
  return finalizeTexture(canvas, 6, 6, maxAniso);
}

export function createLawnGrassTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#3f8a3d';
  ctx.fillRect(0, 0, 512, 512);
  // Manicured estate lawn mowing stripes
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = (y / 64) % 2 === 0 ? 'rgba(134,239,172,0.12)' : 'rgba(20,83,45,0.12)';
    ctx.fillRect(0, y, 512, 64);
  }
  for (let i = 0; i < 4200; i++) {
    const x = (i * 61) % 512;
    const y = (i * 131) % 512;
    ctx.fillStyle = i % 2 === 0 ? '#4da149' : '#357933';
    ctx.fillRect(x, y, 2, 4);
  }
  return finalizeTexture(canvas, 5, 5, maxAniso);
}

export function createSkyDomeTexture(mode: 'morning' | 'golden' | 'night'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (mode === 'morning') {
    grad.addColorStop(0, '#1d6ec2');
    grad.addColorStop(0.32, '#4ba3e3');
    grad.addColorStop(0.54, '#a6d8f5');
    grad.addColorStop(0.7, '#d9eefc');
    grad.addColorStop(1, '#bfe3f9');
  } else if (mode === 'golden') {
    grad.addColorStop(0, '#1e3a6e');
    grad.addColorStop(0.28, '#6b5b95');
    grad.addColorStop(0.48, '#e07a5f');
    grad.addColorStop(0.62, '#fbbf77');
    grad.addColorStop(1, '#f3a469');
  } else {
    grad.addColorStop(0, '#020617');
    grad.addColorStop(0.35, '#0b162e');
    grad.addColorStop(0.58, '#172546');
    grad.addColorStop(1, '#0f172a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  if (mode === 'night') {
    // Crisp night starfield in upper sky hemisphere
    for (let i = 0; i < 320; i++) {
      const sx = (i * 173 + (i % 13) * 41) % 1024;
      const sy = (i * 67) % 240;
      const r = i % 9 === 0 ? 1.8 : 1.0;
      ctx.fillStyle = `rgba(248,250,252,${0.35 + (i % 7) * 0.09})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Soft sunlit clouds along upper-horizon band
    const cloudColor = mode === 'morning' ? 'rgba(255,255,255,0.38)' : 'rgba(254,215,170,0.34)';
    for (let i = 0; i < 24; i++) {
      const cx = (i * 97 + 40) % 1024;
      const cy = 140 + ((i * 29) % 100);
      const rx = 56 + (i % 5) * 22;
      const ry = 14 + (i % 3) * 7;
      const cGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cGrad.addColorStop(0, cloudColor);
      cGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createWoodFloorTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(0, 0, 512, 512);
  const plankH = 32;
  for (let y = 0; y < 512; y += plankH) {
    const shade = ((y * 17) % 24) - 12;
    ctx.fillStyle = `rgb(${142 + shade}, ${96 + Math.floor(shade * 0.7)}, ${62 + Math.floor(shade * 0.5)})`;
    ctx.fillRect(0, y + 1, 512, plankH - 2);
    ctx.fillStyle = 'rgba(40,22,10,0.25)';
    ctx.fillRect(0, y, 512, 2);
    const seam = (y * 5) % 512;
    ctx.fillRect(seam, y, 2, plankH);
  }
  return finalizeTexture(canvas, 4, 4, maxAniso);
}

export function createSkyscraperWindowTexture(
  baseColor: string,
  litTint: string,
  maxAniso = 4,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 1024);

  // Sky-reflected glass curtain wall backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  bgGrad.addColorStop(0, '#38bdf8');
  bgGrad.addColorStop(0.28, baseColor);
  bgGrad.addColorStop(1, '#090f1d');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 1024);

  const cols = 10;
  const rows = 26;
  const cw = 512 / cols;
  const rh = 1024 / rows;

  for (let r = 0; r < rows; r++) {
    // Structural floor spandrel beam every floor
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, r * rh, 512, 7);
    ctx.fillStyle = 'rgba(203, 213, 225, 0.25)';
    ctx.fillRect(0, r * rh + 7, 512, 2);

    for (let c = 0; c < cols; c++) {
      const wx = c * cw + 4;
      const wy = r * rh + 10;
      const ww = cw - 8;
      const wh = rh - 13;

      const hash = (r * 37 + c * 19 + ((r * c) % 7)) % 13;
      const wGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      if (hash < 3) {
        // Warm illuminated interior office
        wGrad.addColorStop(0, litTint);
        wGrad.addColorStop(1, 'rgba(245, 158, 11, 0.45)');
      } else if (hash < 7) {
        // Reflective sky glass pane
        wGrad.addColorStop(0, 'rgba(186, 230, 253, 0.65)');
        wGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.3)');
        wGrad.addColorStop(1, 'rgba(15, 23, 42, 0.72)');
      } else {
        // Tinted dark office glass with subtle interior ceiling light
        wGrad.addColorStop(0, 'rgba(148, 163, 184, 0.28)');
        wGrad.addColorStop(0.45, 'rgba(15, 23, 42, 0.76)');
        wGrad.addColorStop(1, 'rgba(2, 6, 23, 0.92)');
      }
      ctx.fillStyle = wGrad;
      ctx.fillRect(wx, wy, ww, wh);

      // Subtle Venetian blind lines in upper third on some windows
      if (hash % 3 === 1) {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.22)';
        ctx.fillRect(wx, wy, ww, wh * 0.35);
      }

      // Crisp aluminum mullion highlight
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(wx, wy, ww, wh);
    }
  }

  // Vertical structural aluminum ribs
  ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
  for (let c = 0; c <= cols; c++) {
    ctx.fillRect(c * cw - 1.5, 0, 3, 1024);
  }

  return finalizeTexture(canvas, 1, 1, maxAniso);
}

export function createTravertineWallTexture(
  baseHex = '#ede8de',
  seamHex = '#c5bdb0',
  maxAniso = 4,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Natural porous limestone / travertine grain
  for (let i = 0; i < 3200; i++) {
    const x = (i * 83) % 512;
    const y = (i * 197 + (i % 19) * 17) % 512;
    const w = 4 + (i % 16);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(90,80,65,0.08)';
    ctx.fillRect(x, y, w, 2);
  }

  // Architectural large-format ashlar stone panel joints
  const rowH = 64;
  ctx.strokeStyle = seamHex;
  ctx.lineWidth = 2;
  for (let r = 0; r < 512 / rowH; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    const offset = (r % 2) * 64;
    for (let x = offset; x < 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  return finalizeTexture(canvas, 2, 2, maxAniso);
}

export function createBrickWallTexture(
  brickHex = '#7c3f2c',
  mortarHex = '#cbd5e1',
  maxAniso = 4,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = mortarHex;
  ctx.fillRect(0, 0, 512, 512);

  const brickW = 64;
  const brickH = 28;
  const base = new THREE.Color(brickHex);
  for (let r = 0; r < Math.ceil(512 / brickH); r++) {
    const offset = (r % 2) * (brickW / 2);
    for (let c = -1; c < Math.ceil(512 / brickW) + 1; c++) {
      const shade = (((r * 17 + c * 31) % 15) - 7) * 0.012;
      const col = base.clone().offsetHSL(0, 0, shade);
      ctx.fillStyle = `#${col.getHexString()}`;
      ctx.fillRect(c * brickW + offset + 2, r * brickH + 2, brickW - 4, brickH - 4);
    }
  }
  // Subtle weathering grit
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect((i * 71) % 512, (i * 139) % 512, 3, 2);
  }
  return finalizeTexture(canvas, 3, 2, maxAniso);
}

export function createRoofShingleTexture(
  baseHex = '#1e293b',
  maxAniso = 4,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const tileW = 32;
  const tileH = 32;
  for (let r = 0; r < 16; r++) {
    const offset = (r % 2) * 16;
    for (let c = -1; c < 17; c++) {
      const x = c * tileW + offset;
      const y = r * tileH;
      const light = (r * 13 + c * 29) % 24;
      ctx.fillStyle = `rgba(255,255,255,${0.02 + light * 0.003})`;
      ctx.fillRect(x + 1, y + 1, tileW - 2, tileH - 3);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fillRect(x, y + tileH - 3, tileW, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x, y, 2, tileH);
    }
  }
  return finalizeTexture(canvas, 3, 3, maxAniso);
}

export function createWoodCladdingTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#8b5a36';
  ctx.fillRect(0, 0, 512, 512);
  const slatH = 24;
  for (let y = 0; y < 512; y += slatH) {
    const d = ((y * 19) % 28) - 14;
    ctx.fillStyle = `rgb(${144 + d}, ${92 + Math.floor(d * 0.6)}, ${54 + Math.floor(d * 0.4)})`;
    ctx.fillRect(0, y + 1, 512, slatH - 2);
    ctx.fillStyle = 'rgba(20,10,4,0.42)';
    ctx.fillRect(0, y, 512, 2);
  }
  return finalizeTexture(canvas, 2, 2, maxAniso);
}

export function createDealershipFacadeTexture(
  accentHex = '#f59e0b',
  maxAniso = 4,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.32, '#1e3a5f');
  grad.addColorStop(0.75, '#0b1322');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Warm showroom ceiling spot reflections inside glass
  for (let i = 0; i < 6; i++) {
    const sx = 46 + i * 84;
    const spot = ctx.createRadialGradient(sx, 54, 4, sx, 84, 52);
    spot.addColorStop(0, 'rgba(255, 247, 214, 0.65)');
    spot.addColorStop(0.5, 'rgba(255, 247, 214, 0.16)');
    spot.addColorStop(1, 'rgba(255, 247, 214, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(sx - 54, 18, 108, 130);
  }

  // Diagonal sky reflection sheen across showroom curtain wall
  ctx.fillStyle = 'rgba(186, 230, 253, 0.14)';
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(145, 0);
  ctx.lineTo(65, 256);
  ctx.lineTo(-20, 256);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(260, 0);
  ctx.lineTo(335, 0);
  ctx.lineTo(255, 256);
  ctx.lineTo(185, 256);
  ctx.closePath();
  ctx.fill();

  // Structural black/steel curtain wall mullions
  ctx.fillStyle = '#090d16';
  for (let x = 0; x <= 512; x += 64) {
    ctx.fillRect(x - 3, 0, 6, 256);
  }
  ctx.fillRect(0, 122, 512, 6);
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 512, 10);

  return finalizeTexture(canvas, 1, 1, maxAniso);
}

export function createCourtTexture(maxAniso = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#115e59';
  ctx.fillRect(36, 36, 440, 440);

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, 440, 440);

  // Paint key
  ctx.fillStyle = '#d97706';
  ctx.fillRect(176, 36, 160, 185);
  ctx.strokeRect(176, 36, 160, 185);

  // Free throw circle
  ctx.beginPath();
  ctx.arc(256, 221, 64, 0, Math.PI * 2);
  ctx.stroke();

  // Three-point arc
  ctx.beginPath();
  ctx.arc(256, 86, 195, 0.14 * Math.PI, 0.86 * Math.PI);
  ctx.stroke();

  return finalizeTexture(canvas, 1, 1, maxAniso);
}

export function createAnkaraTexture(primary: string, accent: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x + 32, y + 6);
      ctx.lineTo(x + 58, y + 32);
      ctx.lineTo(x + 32, y + 58);
      ctx.lineTo(x + 6, y + 32);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(x + 32, y + 32, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

export function createZebraStripeTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#18181b';
  for (let x = 0; x < 256; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 12, 0);
    ctx.lineTo(x + 18, 128);
    ctx.lineTo(x + 10, 256);
    ctx.lineTo(x - 2, 256);
    ctx.lineTo(x + 6, 128);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSpottedFurTexture(baseHex: string, spotHex: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = spotHex;
  for (let i = 0; i < 75; i++) {
    const x = (i * 59 + 17) % 244 + 6;
    const y = (i * 97 + 29) % 244 + 6;
    const r = 6 + (i % 7);
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.78, (i % 5) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSignboardTexture(
  title: string,
  subtitle: string,
  bgHex = '#0f172a',
  accentHex = '#10b981',
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(640, 192);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 640, 192);

  // Subtle top & bottom metallic trim
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 640, 14);
  ctx.fillRect(0, 178, 640, 14);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 20, 620, 152);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.slice(0, 28), 320, 78);

  ctx.fillStyle = accentHex;
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle.slice(0, 42), 320, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function drawNameplateCanvas(
  canvas: HTMLCanvasElement,
  name: string,
  accentColor: string,
  isSpeaking: boolean,
  micEnabled: boolean,
  chatText: string | null,
  officeLabel?: string | null,
): void {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Optional speech bubble above nameplate
  if (chatText) {
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    const display = chatText.length > 36 ? `${chatText.slice(0, 34)}…` : chatText;
    const tw = Math.min(w - 32, ctx.measureText(display).width + 40);
    const bx = (w - tw) / 2;
    const by = 16;
    const bh = 54;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, bh, 14);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(display, w / 2, by + bh / 2);
  }

  // Optional elected office ribbon
  if (officeLabel) {
    ctx.font = '700 18px Outfit, sans-serif';
    const label = officeLabel.toUpperCase();
    const ow = Math.min(w - 80, ctx.measureText(label).width + 28);
    const ox = (w - ow) / 2;
    const oy = 82;
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.roundRect(ox, oy, ow, 28, 7);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, oy + 14);
  }

  // Main Nameplate bar
  ctx.font = '600 26px Outfit, sans-serif';
  const cleanName = name.slice(0, 22);
  const nw = Math.min(w - 24, ctx.measureText(cleanName).width + 58);
  const nx = (w - nw) / 2;
  const ny = 116;
  const nh = 48;

  ctx.fillStyle = isSpeaking ? 'rgba(16, 185, 129, 0.94)' : 'rgba(9, 13, 24, 0.88)';
  ctx.beginPath();
  ctx.roundRect(nx, ny, nw, nh, 12);
  ctx.fill();
  ctx.strokeStyle = isSpeaking ? '#ffffff' : accentColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Accent bar or voice indicator
  ctx.fillStyle = isSpeaking ? '#ffffff' : micEnabled ? '#34d399' : '#64748b';
  ctx.beginPath();
  ctx.arc(nx + 22, ny + nh / 2, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isSpeaking ? '#022c22' : '#f8fafc';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(cleanName, nx + 38, ny + nh / 2);
}
