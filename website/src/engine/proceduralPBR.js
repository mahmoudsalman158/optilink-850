import * as THREE from 'three';

/**
 * Deterministic 2D hash & smooth value noise + multi-octave fBm procedural noise
 * Used to synthesize real GPU Normal Maps, Roughness Maps, and Ambient Occlusion Maps.
 */
function hash2(ix, iy) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise2D(x, y, period) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const x0 = ((xi % period) + period) % period;
  const y0 = ((yi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y1 = (y0 + 1) % period;

  const a = hash2(x0, y0);
  const b = hash2(x1, y0);
  const c = hash2(x0, y1);
  const d = hash2(x1, y1);

  return (a + (b - a) * u) + ((c - a) + (a - b - c + d) * u) * v;
}

function tileableFbm(u, v, baseFreq = 8, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = baseFreq;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * smoothNoise2D(u * freq, v * freq, freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function heightToNormalCanvas(heightField, size, strength = 2.8) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const sample = (x, y) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heightField[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // 3x3 Sobel gradient operator for crisp tangent-space normals
      const tl = sample(x - 1, y - 1);
      const t  = sample(x,     y - 1);
      const tr = sample(x + 1, y - 1);
      const l  = sample(x - 1, y);
      const r  = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b  = sample(x,     y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const invLen = 1.0 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * size + x) * 4;
      data[idx]     = Math.round((nx * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function makeTexture(canvas, repeatX = 1, repeatY = 1, isColor = false) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

let cachedPBR = null;

/**
 * Synthesizes cached procedural PBR texture sets:
 * 1. Optical Breadboard (anodized aluminum with tapped M6 mounting holes, brushed grain, normal/roughness/AO)
 * 2. Machined Lathe Metal (concentric turning grooves + procedural roughness wear + crevice AO)
 * 3. Optical Glass Micro-Ripple (subtle silica refraction normal & roughness map)
 */
export function getProceduralPBRSets() {
  if (cachedPBR) return cachedPBR;

  // --- 1. OPTICAL BREADBOARD (256x256 tileable PBR set) ---
  const S = 256;
  const hBoard = new Float32Array(S * S);

  const colCanvas = document.createElement('canvas');
  const rghCanvas = document.createElement('canvas');
  const aoCanvas  = document.createElement('canvas');
  colCanvas.width = rghCanvas.width = aoCanvas.width = S;
  colCanvas.height = rghCanvas.height = aoCanvas.height = S;

  const colCtx = colCanvas.getContext('2d');
  const rghCtx = rghCanvas.getContext('2d');
  const aoCtx  = aoCanvas.getContext('2d');

  const colImg = colCtx.createImageData(S, S);
  const rghImg = rghCtx.createImageData(S, S);
  const aoImg  = aoCtx.createImageData(S, S);

  const holesPerTile = 4;
  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      // Anisotropic brushed metal procedural noise + fine surface grain
      const brushed = tileableFbm(u * 1.0, v * 8.0, 8, 3);
      const grain   = tileableFbm(u, v, 16, 4);

      // M6 optical mounting hole grid cell
      const cellU = (u * holesPerTile) % 1.0 - 0.5;
      const cellV = (v * holesPerTile) % 1.0 - 0.5;
      const dist  = Math.hypot(cellU, cellV);

      let h = 0.62 + (brushed - 0.5) * 0.08 + (grain - 0.5) * 0.05;
      let rough = 0.44 + (brushed - 0.5) * 0.22 + (grain - 0.5) * 0.14;
      let ao = 0.94 - (1.0 - grain) * 0.12;
      let shade = 24 + brushed * 14 + grain * 8;

      // Subtle milled bevel + recessed hole cavity
      if (dist < 0.14) {
        h = 0.08;
        rough = 0.88;
        ao = 0.12;
        shade = 7;
      } else if (dist < 0.20) {
        const bevel = (dist - 0.14) / 0.06;
        h = 0.08 + bevel * 0.56;
        rough = 0.20 + bevel * 0.22; // Machined chamfer catches crisp specular highlights
        ao = 0.30 + bevel * 0.64;
        shade = 16 + bevel * 24;
      }

      // Faint engraved optical breadboard calibration cross-hair lines
      const gridDist = Math.min(Math.abs(cellU + 0.5), Math.abs(cellV + 0.5));
      if (gridDist < 0.015) {
        h -= 0.09;
        ao *= 0.72;
        rough = 0.28;
      }

      hBoard[y * S + x] = h;
      const idx = (y * S + x) * 4;

      colImg.data[idx]     = Math.min(255, Math.round(shade * 0.82));
      colImg.data[idx + 1] = Math.min(255, Math.round(shade * 1.05));
      colImg.data[idx + 2] = Math.min(255, Math.round(shade * 1.48));
      colImg.data[idx + 3] = 255;

      const rByte = Math.max(18, Math.min(248, Math.round(rough * 255)));
      rghImg.data[idx] = rghImg.data[idx + 1] = rghImg.data[idx + 2] = rByte;
      rghImg.data[idx + 3] = 255;

      const aByte = Math.max(15, Math.min(255, Math.round(ao * 255)));
      aoImg.data[idx] = aoImg.data[idx + 1] = aoImg.data[idx + 2] = aByte;
      aoImg.data[idx + 3] = 255;
    }
  }

  colCtx.putImageData(colImg, 0, 0);
  rghCtx.putImageData(rghImg, 0, 0);
  aoCtx.putImageData(aoImg, 0, 0);
  const normBoardCanvas = heightToNormalCanvas(hBoard, S, 3.4);

  // --- 2. MACHINED LATHE METAL (256x256 smooth turned finish, zero specular firefly aliasing) ---
  const M = 256;
  const hMetal = new Float32Array(M * M);
  const rMetalCanvas = document.createElement('canvas');
  const aMetalCanvas = document.createElement('canvas');
  rMetalCanvas.width = aMetalCanvas.width = M;
  rMetalCanvas.height = aMetalCanvas.height = M;
  const rMetalCtx = rMetalCanvas.getContext('2d');
  const aMetalCtx = aMetalCanvas.getContext('2d');
  const rMetalImg = rMetalCtx.createImageData(M, M);
  const aMetalImg = aMetalCtx.createImageData(M, M);

  for (let y = 0; y < M; y++) {
    const v = y / M;
    const latheRing = Math.sin(v * Math.PI * 2 * 10) * 0.5 + 0.5;
    for (let x = 0; x < M; x++) {
      const u = x / M;
      const n = tileableFbm(u * 1.5, v * 3.0, 6, 3);
      hMetal[y * M + x] = 0.5 + latheRing * 0.08 + (n - 0.5) * 0.06;

      const idx = (y * M + x) * 4;
      const rVal = Math.max(78, Math.min(210, Math.round((0.34 + (1 - latheRing) * 0.14 + n * 0.12) * 255)));
      const aVal = Math.max(120, Math.min(255, Math.round((0.82 + latheRing * 0.16) * 255)));
      rMetalImg.data[idx] = rMetalImg.data[idx + 1] = rMetalImg.data[idx + 2] = rVal;
      rMetalImg.data[idx + 3] = 255;
      aMetalImg.data[idx] = aMetalImg.data[idx + 1] = aMetalImg.data[idx + 2] = aVal;
      aMetalImg.data[idx + 3] = 255;
    }
  }
  rMetalCtx.putImageData(rMetalImg, 0, 0);
  aMetalCtx.putImageData(aMetalImg, 0, 0);
  const normMetalCanvas = heightToNormalCanvas(hMetal, M, 0.9);

  cachedPBR = {
    breadboard: {
      map: makeTexture(colCanvas, 8, 4, true),
      normalMap: makeTexture(normBoardCanvas, 8, 4, false),
      roughnessMap: makeTexture(rghCanvas, 8, 4, false),
      aoMap: makeTexture(aoCanvas, 8, 4, false),
    },
    machined: {
      normalMap: makeTexture(normMetalCanvas, 3, 2, false),
      roughnessMap: makeTexture(rMetalCanvas, 3, 2, false),
      aoMap: makeTexture(aMetalCanvas, 3, 2, false),
    }
  };
  return cachedPBR;
}
