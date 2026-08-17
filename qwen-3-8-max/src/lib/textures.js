import * as THREE from 'three';
import { fbm, hash2, mulberry32 } from './util.js';

// ——— procedural texture factory (all textures generated in code) ———

const MAX_ANISO = 8;
let rendererRef = null;
export function bindRenderer(r) { rendererRef = r; }

function canvasOf(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

function toTexture(canvas, { srgb = true, repeat = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = MAX_ANISO;
  return t;
}

const mir = (p, s) => { let m = ((p % s) + s) % s; return m > s / 2 ? s - m : m; };
// tileable fbm sampled in pixel space
const tfbm = (px, py, size, kx, ky, oct, seed) =>
  fbm((mir(px, size) / size) * kx, (mir(py, size) / size) * ky, oct, seed);

/**
 * pixelFn(px, py, u, v) -> [r,g,b] or [r,g,b,roughByte]
 * returns { map, roughnessMap? }
 */
function pixelTexture(size, pixelFn, opts = {}) {
  const c = canvasOf(size), rc = canvasOf(size);
  const ctx = c.getContext('2d'), rctx = rc.getContext('2d');
  const img = ctx.createImageData(size, size);
  const rimg = rctx.createImageData(size, size);
  let hasRough = false;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const out = pixelFn(x, y, x / size, y / size);
      const i = (y * size + x) * 4;
      img.data[i] = out[0]; img.data[i + 1] = out[1]; img.data[i + 2] = out[2]; img.data[i + 3] = 255;
      if (out.length > 3) {
        rimg.data[i] = out[3]; rimg.data[i + 1] = out[3]; rimg.data[i + 2] = out[3]; rimg.data[i + 3] = 255;
        hasRough = true;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  if (opts.draw) opts.draw(ctx, size);
  const res = { map: toTexture(c, opts) };
  if (hasRough) {
    if (opts.draw) opts.draw(rctx, size); // keep seams consistent
    res.roughnessMap = toTexture(rc, { ...opts, srgb: false });
  }
  return res;
}

export const T = {};

// ——— timber ———
function woodTexture({ base, planks = 0, scale = 1, seed = 1, contrast = 1, seamDark = 0.68 }) {
  return pixelTexture(512, (x, y, u) => {
    const p = planks > 0 ? Math.floor(u * planks) : 0;
    const ps = hash2(p, seed, 7);
    const grain = tfbm(x * 10 * scale + ps * 340, y * 1.35 * scale, 512, 9, 2.6, 4, seed + p * 13);
    const fine = tfbm(x * 30, y * 3, 512, 24, 5, 2, seed + 99);
    let m = 0.88 + contrast * 0.22 * (grain - 0.5) * 2 + (fine - 0.5) * 0.06 + (ps - 0.5) * 0.07;
    if (planks > 0) {
      const f = (u * planks) % 1;
      if (f < 0.008 || f > 0.992) m *= seamDark;
    }
    return [base[0] * m, base[1] * m, base[2] * m, 118 + (grain - 0.5) * 70];
  });
}

Object.assign(T, woodTexture({ base: [222, 200, 164], planks: 7, seed: 11 }));
T.hinokiFloor = T.map; T.hinokiFloorRough = T.roughnessMap; delete T.map; delete T.roughnessMap;

{
  const t = woodTexture({ base: [226, 208, 176], planks: 0, scale: 1.3, seed: 23, contrast: 0.7 });
  T.hinokiFine = t.map;
}
{
  const t = woodTexture({ base: [196, 168, 128], planks: 8, seed: 31, contrast: 1.15 });
  T.oakFloor = t.map; T.oakFloorRough = t.roughnessMap;
}
{
  const t = woodTexture({ base: [120, 96, 70], planks: 0, scale: 0.8, seed: 44 });
  T.walnut = t.map;
}

// yakisugi — charred cedar, vertical ridges
{
  const t = pixelTexture(512, (x, y) => {
    const ridge = Math.sin((x / 512) * Math.PI * 2 * 34 + tfbm(x, y, 512, 6, 1.5, 3, 5) * 3.2);
    const char = tfbm(x, y, 512, 10, 2, 4, 8);
    const m = 1 + ridge * 0.16 + (char - 0.5) * 0.22;
    return [34 * m, 31 * m, 29 * m, 105 + ridge * 46];
  });
  T.yakisugi = t.map; T.yakisugiRough = t.roughnessMap;
}

// ——— concrete / stone / plaster ———
{
  const t = pixelTexture(512, (x, y) => {
    const mottle = tfbm(x, y, 512, 5, 5, 5, 17);
    const fine = tfbm(x, y, 512, 26, 26, 2, 19);
    const band = Math.floor(y / 128);
    const bandT = (hash2(band, 3, 21) - 0.5) * 12;
    let m = 172 + (mottle - 0.5) * 26 + (fine - 0.5) * 12 + bandT;
    const linePos = y % 128;
    if (linePos < 2) m *= 0.82;
    return [m, m * 0.988, m * 0.965, 165 + (mottle - 0.5) * 60];
  }, {
    draw(ctx) { // form-tie holes
      ctx.fillStyle = 'rgba(70,68,64,0.85)';
      for (const yy of [64, 192, 320, 448]) for (const xx of [128, 384]) {
        ctx.beginPath(); ctx.arc(xx, yy, 7, 0, Math.PI * 2); ctx.fill();
      }
    },
  });
  T.concrete = t.map; T.concreteRough = t.roughnessMap;
}

{
  const t = pixelTexture(256, (x, y) => {
    const n = tfbm(x, y, 256, 3, 8, 3, 27);
    const m = 232 + (n - 0.5) * 13;
    return [m, m * 0.968, m * 0.915];
  });
  T.plaster = t.map;
}
{
  const t = pixelTexture(256, (x, y) => {
    const n = tfbm(x, y, 256, 3, 8, 3, 40);
    const m = 74 + (n - 0.5) * 10;
    return [m * 1.05, m, m * 0.92];
  });
  T.plasterDark = t.map;
}

{
  const t = pixelTexture(512, (x, y) => {
    const n = tfbm(x, y, 512, 14, 14, 4, 33);
    const m = 46 + (n - 0.5) * 16;
    return [m, m * 0.98, m * 0.96, 95 + (n - 0.5) * 40];
  });
  T.basalt = t.map; T.basaltRough = t.roughnessMap;
}

{
  const t = pixelTexture(512, (x, y) => {
    const n = tfbm(x, y, 512, 8, 8, 4, 51);
    const m = 141 + (n - 0.5) * 20;
    return [m * 1.0, m * 0.985, m * 0.94, 190 + (n - 0.5) * 40];
  }, {
    draw(ctx, s) { // slab joints
      ctx.strokeStyle = 'rgba(48,46,42,0.9)'; ctx.lineWidth = 2.4;
      for (let i = 0; i <= 4; i++) {
        const p = (i * s) / 4;
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(s, p); ctx.stroke();
      }
    },
  });
  T.paving = t.map; T.pavingRough = t.roughnessMap;
}

{
  const t = pixelTexture(256, (x, y) => {
    const n = tfbm(x, y, 256, 30, 30, 3, 61);
    const m = 152 + (n - 0.5) * 34;
    return [m, m * 0.975, m * 0.93, 235];
  });
  T.gravel = t.map;
}
{
  const t = pixelTexture(512, (x, y) => {
    const n = tfbm(x, y, 512, 40, 40, 3, 63);
    const rake = Math.sin((y / 512) * Math.PI * 2 * 26) * 10;
    const m = 156 + (n - 0.5) * 26 + rake;
    return [m, m * 0.978, m * 0.935, 235];
  });
  T.gravelRaked = t.map;
}

{
  const t = pixelTexture(256, (x, y) => {
    const n = tfbm(x, y, 256, 7, 7, 4, 71);
    const blotch = tfbm(x, y, 256, 3, 3, 2, 73);
    let c;
    if (blotch > 0.58) c = [116, 130, 74];
    else if (blotch < 0.4) c = [64, 78, 44];
    else c = [90, 104, 60];
    const m = 0.85 + (n - 0.5) * 0.4;
    return [c[0] * m, c[1] * m, c[2] * m, 235];
  });
  T.moss = t.map;
}

{
  const t = pixelTexture(256, (x, y) => {
    const n = tfbm(x, y, 256, 9, 9, 4, 77);
    const m = 57 + (n - 0.5) * 22;
    return [m * 1.05, m * 0.92, m * 0.78];
  });
  T.soil = t.map;
}

// ——— tatami ———
{
  const t = pixelTexture(256, (x, y) => {
    const weave = (x % 6 < 3 ? 1 : 0) * 0.5 + (y % 3 < 1 ? 0.18 : 0);
    const n = tfbm(x, y, 256, 4, 4, 2, 81);
    const m = 0.9 + weave * 0.1 + (n - 0.5) * 0.1;
    return [196 * m, 193 * m * 0.99, 142 * m, 220];
  });
  T.tatami = t.map;
}

// ——— textiles ———
{
  const t = pixelTexture(256, (x, y) => {
    const weave = ((x % 4 < 2) !== (y % 4 < 2) ? 1 : 0) * 0.05;
    const n = tfbm(x, y, 256, 8, 8, 3, 91);
    const m = 0.92 + weave + (n - 0.5) * 0.13;
    return [138 * m, 138 * m, 138 * m, 232]; // neutral grey — tinted by material color
  });
  T.fabric = t.map;
}
{
  const t = pixelTexture(512, (x, y) => {
    const weave = ((x % 10 < 5) !== (y % 10 < 5) ? 1 : 0) * 0.06;
    const n = tfbm(x, y, 512, 5, 5, 3, 93);
    const m = 0.92 + weave + (n - 0.5) * 0.1;
    return [146 * m, 140 * m, 128 * m, 240];
  }, {
    draw(ctx, s) { // woven border
      ctx.strokeStyle = 'rgba(60,52,44,0.5)'; ctx.lineWidth = 5;
      ctx.strokeRect(14, 14, s - 28, s - 28);
      ctx.strokeStyle = 'rgba(60,52,44,0.28)'; ctx.lineWidth = 2;
      ctx.strokeRect(26, 26, s - 52, s - 52);
    },
  });
  T.rug = t.map;
}

// ——— stone counter ———
{
  const t = pixelTexture(512, (x, y) => {
    const wobble = tfbm(x, y, 512, 3, 3, 3, 97) * 30;
    const strata = Math.sin((y + wobble) / 512 * Math.PI * 2 * 9 + tfbm(x, y, 512, 6, 1, 2, 99) * 2);
    const n = tfbm(x, y, 512, 20, 20, 2, 101);
    const m = 205 + strata * 9 + (n - 0.5) * 12;
    return [m, m * 0.965, m * 0.895, 60 + strata * 8];
  });
  T.travertine = t.map; T.travertineRough = t.roughnessMap;
}
{
  const t = pixelTexture(512, (x, y) => {
    const wobble = tfbm(x, y, 512, 2.4, 2.4, 3, 103) * 46;
    const vein = Math.abs(Math.sin((x * 0.6 + y + wobble) / 512 * Math.PI * 2 * 3.2));
    const n = tfbm(x, y, 512, 18, 18, 2, 105);
    const m = 236 - Math.pow(1 - vein, 6) * 46 + (n - 0.5) * 8;
    return [m, m * 0.99, m * 0.96, 55];
  });
  T.marble = t.map;
}

// ——— paper, bark, metal ———
{
  const t = pixelTexture(256, (x, y) => {
    const n = tfbm(x, y, 256, 6, 6, 3, 111);
    const m = 244 + (n - 0.5) * 8;
    return [m, m * 0.985, m * 0.94];
  }, {
    draw(ctx, s) { // fibres
      const rnd = mulberry32(7);
      ctx.strokeStyle = 'rgba(190,180,160,0.18)';
      for (let i = 0; i < 90; i++) {
        ctx.beginPath();
        const x = rnd() * s, y = rnd() * s, a = rnd() * Math.PI;
        ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9);
        ctx.stroke();
      }
    },
  });
  T.paper = t.map;
}
{
  const t = pixelTexture(256, (x, y) => {
    const ridge = Math.sin((x / 256) * Math.PI * 2 * 16 + tfbm(x, y, 256, 5, 1.4, 3, 113) * 4);
    const n = tfbm(x, y, 256, 8, 2, 3, 115);
    const m = 1 + ridge * 0.18 + (n - 0.5) * 0.3;
    return [74 * m, 62 * m, 50 * m, 200];
  });
  T.bark = t.map;
}
{
  const t = pixelTexture(256, (x, y) => {
    const seam = x % 64 < 2 ? 0.8 : 1;
    const n = tfbm(x, y, 256, 10, 3, 2, 121);
    const m = (40 + (n - 0.5) * 6) * seam;
    return [m, m, m * 1.06, 120];
  });
  T.roofMetal = t.map;
}

// ——— generative ink painting ———
export function makeArtTexture(seed = 1) {
  const s = 512;
  const c = canvasOf(s);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#efe9dc';
  ctx.fillRect(0, 0, s, s);
  const rnd = mulberry32(seed * 977 + 5);
  // paper mottle
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = `rgba(120,110,95,${0.012 + rnd() * 0.02})`;
    ctx.fillRect(rnd() * s, rnd() * s, 1.6, 1.6);
  }
  // ink strokes — layered translucent sweeps (mountain / grass abstraction)
  const strokes = 7 + Math.floor(rnd() * 5);
  for (let i = 0; i < strokes; i++) {
    const yBase = s * (0.2 + rnd() * 0.6);
    const amp = s * (0.03 + rnd() * 0.1);
    const alpha = 0.05 + rnd() * 0.16;
    const w = s * (0.02 + rnd() * 0.05);
    ctx.strokeStyle = `rgba(28,26,24,${alpha})`;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const x0 = s * (0.05 + rnd() * 0.2), x1 = s * (0.7 + rnd() * 0.28);
    ctx.moveTo(x0, yBase);
    for (let x = x0; x <= x1; x += 14) {
      ctx.lineTo(x, yBase + Math.sin((x - x0) * (0.008 + rnd() * 0.004) + i) * amp + (rnd() - 0.5) * 8);
    }
    ctx.stroke();
  }
  // one strong vertical stroke
  ctx.strokeStyle = 'rgba(24,22,20,0.5)';
  ctx.lineWidth = s * 0.015;
  ctx.beginPath();
  const vx = s * (0.25 + rnd() * 0.5);
  ctx.moveTo(vx, s * 0.12);
  ctx.quadraticCurveTo(vx + (rnd() - 0.5) * 60, s * 0.5, vx + (rnd() - 0.5) * 30, s * (0.75 + rnd() * 0.12));
  ctx.stroke();
  // seal
  ctx.fillStyle = 'rgba(178,52,38,0.85)';
  const sq = s * 0.055;
  ctx.fillRect(s * 0.82, s * 0.82, sq, sq);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = MAX_ANISO;
  return t;
}

export { rendererRef };
