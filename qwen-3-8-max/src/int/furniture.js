import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { M, G, glow, scaled } from '../lib/materials.js';
import { makeArtTexture } from '../lib/textures.js';
import { glowScales, interiorScales } from '../light/lights.js';

const geoCache = new Map();
export function RB(w, h, d, r = 0.03, s = 3) {
  const key = `${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}_${r}_${s}`;
  if (!geoCache.has(key)) geoCache.set(key, new RoundedBoxGeometry(w, h, d, s, r));
  return geoCache.get(key);
}

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function box(w, h, d, mat, x = 0, y = 0, z = 0) { return mesh(RB(w, h, d, Math.min(w, h, d) * 0.08, 2), mat, x, y, z); }
function plainBox(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(G.box, mat);
  m.scale.set(w, h, d); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ————— seating —————

export function sofa({ w = 3.0, d = 1.05, fabric = M.fabric, color = 0x55524a, low = true } = {}) {
  const g = new THREE.Group();
  const mat = fabric.clone(); mat.color.set(color);
  const cushion = mat.clone(); cushion.color.offsetHSL(0, 0, 0.035);
  const seatH = low ? 0.36 : 0.42;
  // recessed plinth
  g.add(plainBox(w - 0.14, 0.1, d - 0.14, M.matteBlack, 0, 0.05, 0));
  // base frame
  g.add(box(w, 0.16, d, mat, 0, 0.18, 0));
  // seat cushions
  const n = Math.max(2, Math.round(w / 1.0));
  for (let i = 0; i < n; i++) {
    const cw = w / n - 0.05;
    g.add(mesh(RB(cw, 0.16, d - 0.24, 0.05), cushion, -w / 2 + (w / n) * (i + 0.5), seatH - 0.06, 0.05));
  }
  // back
  g.add(box(w, 0.34, 0.2, mat, 0, seatH + 0.15, -d / 2 + 0.12));
  for (let i = 0; i < n; i++) {
    const cw = w / n - 0.06;
    const bc = mesh(RB(cw, 0.3, 0.14, 0.05), cushion, -w / 2 + (w / n) * (i + 0.5), seatH + 0.16, -d / 2 + 0.24);
    bc.rotation.x = -0.12;
    g.add(bc);
  }
  // arms
  g.add(box(0.16, 0.3, d, mat, -w / 2 + 0.08, seatH + 0.02, 0));
  g.add(box(0.16, 0.3, d, mat, w / 2 - 0.08, seatH + 0.02, 0));
  return g;
}

export function loungeChair({ color = 0x6a5c4c } = {}) {
  const g = new THREE.Group();
  const mat = M.leather.clone(); mat.color.set(color);
  // shell: seat + reclined back
  g.add(mesh(RB(0.62, 0.1, 0.6, 0.04), mat, 0, 0.36, 0.04));
  const back = mesh(RB(0.6, 0.62, 0.09, 0.04), mat, 0, 0.62, -0.24);
  back.rotation.x = 0.28;
  g.add(back);
  // wooden frame legs
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(G.cylLow, M.walnut);
    leg.scale.set(0.05, 0.36, 0.05);
    leg.position.set(sx * 0.26, 0.18, sz * 0.24);
    leg.rotation.z = sx * -0.08; leg.rotation.x = sz * 0.08;
    leg.castShadow = true;
    g.add(leg);
  }
  // cushion
  g.add(mesh(RB(0.5, 0.09, 0.48, 0.04), M.linen, 0, 0.44, 0.05));
  return g;
}

export function diningChair({ wood = M.walnut } = {}) {
  const g = new THREE.Group();
  const seatH = 0.46;
  g.add(mesh(RB(0.44, 0.05, 0.42, 0.02), wood, 0, seatH, 0));
  const padMat = M.fabric.clone(); padMat.color.set(0x7a7264);
  g.add(mesh(RB(0.4, 0.04, 0.38, 0.02), padMat, 0, seatH + 0.045, 0));
  const back = mesh(RB(0.42, 0.42, 0.035, 0.015), wood, 0, seatH + 0.26, -0.19);
  back.rotation.x = 0.1;
  g.add(back);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(G.cylLow, wood);
    leg.scale.set(0.036, seatH, 0.036);
    leg.position.set(sx * 0.18, seatH / 2, sz * 0.17);
    leg.castShadow = true;
    g.add(leg);
  }
  return g;
}

export function barStool() {
  const g = new THREE.Group();
  const h = 0.68;
  g.add(mesh(RB(0.38, 0.05, 0.38, 0.02), M.walnut, 0, h, 0));
  const post = new THREE.Mesh(G.cylLow, M.steelFine);
  post.scale.set(0.05, h, 0.05); post.position.y = h / 2; post.castShadow = true;
  g.add(post);
  const foot = new THREE.Mesh(G.cylLow, M.steelFine);
  foot.scale.set(0.34, 0.02, 0.34); foot.position.y = 0.01; foot.castShadow = true;
  g.add(foot);
  return g;
}

export function bench(w = 1.6, mat = M.hinoki) {
  const g = new THREE.Group();
  g.add(plainBox(w, 0.07, 0.4, mat, 0, 0.35, 0));
  g.add(plainBox(0.06, 0.35, 0.36, M.steelFine, -w / 2 + 0.12, 0.175, 0));
  g.add(plainBox(0.06, 0.35, 0.36, M.steelFine, w / 2 - 0.12, 0.175, 0));
  return g;
}

// ————— tables —————

export function coffeeTable(w = 1.6, d = 0.9, h = 0.32, stone = M.basaltHoned) {
  const g = new THREE.Group();
  g.add(plainBox(w, 0.06, d, stone, 0, h - 0.03, 0));
  g.add(plainBox(w - 0.2, h - 0.06, 0.14, stone, 0, (h - 0.06) / 2, -d / 2 + 0.16));
  g.add(plainBox(w - 0.2, h - 0.06, 0.14, stone, 0, (h - 0.06) / 2, d / 2 - 0.16));
  return g;
}

export function sideTable(h = 0.45) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(G.cyl, M.walnut);
  top.scale.set(0.44, 0.035, 0.44); top.position.y = h; top.castShadow = true;
  g.add(top);
  const leg = new THREE.Mesh(G.cylLow, M.steelFine);
  leg.scale.set(0.04, h, 0.04); leg.position.y = h / 2; leg.castShadow = true;
  g.add(leg);
  const foot = new THREE.Mesh(G.cyl, M.steelFine);
  foot.scale.set(0.3, 0.02, 0.3); foot.position.y = 0.01;
  g.add(foot);
  return g;
}

export function diningTable(w = 2.6, d = 1.1) {
  const g = new THREE.Group();
  const topMat = scaled(M.walnut, 1.4, 0.6);
  g.add(mesh(RB(w, 0.06, d, 0.02), topMat, 0, 0.72, 0));
  for (const s of [-1, 1]) {
    g.add(plainBox(0.09, 0.68, d - 0.24, M.walnut, s * (w / 2 - 0.28), 0.34, 0));
    g.add(plainBox(w - 0.4, 0.07, 0.09, M.walnut, 0, 0.14, s * 0));
  }
  g.add(plainBox(w - 0.56, 0.06, 0.09, M.walnut, 0, 0.16, 0));
  return g;
}

export function lowTable(w = 1.5, d = 0.9, h = 0.33) {
  const g = new THREE.Group();
  g.add(plainBox(w, 0.045, d, scaled(M.walnut, 1.2, 0.7), 0, h, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(plainBox(0.05, h, 0.05, M.walnut, sx * (w / 2 - 0.08), h / 2, sz * (d / 2 - 0.08)));
  }
  return g;
}

export function desk(w = 1.3) {
  const g = new THREE.Group();
  g.add(plainBox(w, 0.04, 0.6, M.walnut, 0, 0.72, 0));
  for (const s of [-1, 1]) g.add(plainBox(0.05, 0.72, 0.56, M.steelFine, s * (w / 2 - 0.06), 0.36, 0));
  return g;
}

// ————— beds —————

export function bed({ w = 1.8, l = 2.1, headboard = true, frameMat = M.hinoki, duvetColor = 0xd8d2c2 } = {}) {
  const g = new THREE.Group();
  const fh = 0.24;
  // platform frame
  g.add(plainBox(w + 0.24, fh, l + 0.3, frameMat, 0, fh / 2, 0.05));
  // mattress
  g.add(mesh(RB(w, 0.22, l, 0.05), M.linen, 0, fh + 0.11, 0));
  // duvet — soft layer over lower two thirds, draping
  const duvet = M.linen.clone(); duvet.color.set(duvetColor);
  const dv = mesh(RB(w + 0.06, 0.13, l * 0.62, 0.055), duvet, 0, fh + 0.24, l * 0.16);
  dv.rotation.z = 0.008;
  g.add(dv);
  const fold = mesh(RB(w + 0.04, 0.05, 0.34, 0.02), duvet, 0, fh + 0.29, -l * 0.14);
  g.add(fold);
  // throw
  const throwM = M.fabric.clone(); throwM.color.set(0x6e6254);
  g.add(mesh(RB(w + 0.07, 0.03, 0.5, 0.015), throwM, 0, fh + 0.3, l * 0.3));
  // pillows
  const pil = M.linen.clone(); pil.color.offsetHSL(0, 0, 0.02);
  for (const s of [-1, 1]) {
    const p = mesh(RB(w * 0.42, 0.14, 0.44, 0.06), pil, s * w * 0.24, fh + 0.28, -l / 2 + 0.32);
    p.rotation.x = 0.16;
    g.add(p);
  }
  if (headboard) {
    g.add(plainBox(w + 0.24, 0.7, 0.06, frameMat, 0, fh + 0.35, -l / 2 - 0.12));
  }
  return g;
}

export function nightstand(withLamp = true) {
  const g = new THREE.Group();
  g.add(plainBox(0.48, 0.42, 0.42, M.cabinetFace, 0, 0.24, 0));
  g.add(plainBox(0.48, 0.015, 0.42, M.walnut, 0, 0.455, 0));
  g.add(plainBox(0.3, 0.008, 0.01, M.steelFine, 0, 0.32, 0.212)); // reveal pull
  if (withLamp) g.add(tableLamp(0, 0.46, 0));
  return g;
}

export function wardrobe(w = 2.6, h = 2.4, d = 0.62, mat = M.cabinetFace) {
  const g = new THREE.Group();
  g.add(plainBox(w, h, d, mat, 0, h / 2, 0));
  // door reveals
  const n = Math.max(2, Math.round(w / 0.65));
  for (let i = 1; i < n; i++) {
    g.add(plainBox(0.012, h - 0.1, 0.012, M.matteBlack, -w / 2 + (w / n) * i, h / 2, d / 2 + 0.004));
  }
  g.add(plainBox(w, 0.05, d + 0.02, M.walnut, 0, h + 0.025, 0));
  return g;
}

// ————— lighting fixtures —————

/** paper lantern pendant — soft diffused glow (light itself placed per-room) */
export function lanternPendant(r = 0.28, drop = 1.0, opts = {}) {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    pts.push(new THREE.Vector2(Math.sin(t * Math.PI) * r * (1 - t * 0.12) + 0.005, (t - 0.5) * r * 1.5));
  }
  const gm = glow(0xffdcae, 0x241d14);
  glowScales(gm, opts.scales || interiorScales);
  const shade = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), gm);
  shade.castShadow = false;
  g.add(shade);
  // rib rings
  for (const yy of [-0.4, 0, 0.4]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.cos(yy * 1.4) * r * 0.96, 0.004, 6, 24), M.matteBlack);
    ring.position.y = yy * r * 1.4 * 0.9;
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  }
  const cord = new THREE.Mesh(G.cylLow, M.matteBlack);
  cord.scale.set(0.008, drop, 0.008);
  cord.position.y = r * 0.75 + drop / 2;
  g.add(cord);
  return g;
}

export function pendantCluster(n = 3, spread = 0.5, r = 0.16, drop = 0.8) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const p = lanternPendant(r, drop + (i % 2) * 0.22, { light: i === 1 });
    p.position.set((i - (n - 1) / 2) * spread, 0, (i % 2) * 0.1);
    g.add(p);
  }
  // single light for the cluster, added to center pendant later by caller
  return g;
}

export function tableLamp(x = 0, y = 0, z = 0, h = 0.42) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(G.cylLow, M.ceramicDark);
  base.scale.set(0.09, h * 0.45, 0.09); base.position.y = h * 0.22; base.castShadow = true;
  g.add(base);
  const gm = glow(0xffd9a4, 0x2a2218);
  glowScales(gm, interiorScales);
  const shade = new THREE.Mesh(G.cyl, gm);
  shade.scale.set(0.24, h * 0.5, 0.24);
  shade.position.y = h * 0.72;
  shade.castShadow = false;
  g.add(shade);
  g.position.set(x, y, z);
  return g;
}

export function floorLamp(h = 1.5) {
  const g = new THREE.Group();
  const foot = new THREE.Mesh(G.cyl, M.steelFine);
  foot.scale.set(0.3, 0.015, 0.3); foot.position.y = 0.008; g.add(foot);
  const pole = new THREE.Mesh(G.cylLow, M.steelFine);
  pole.scale.set(0.02, h, 0.02); pole.position.y = h / 2; pole.castShadow = true; g.add(pole);
  const gm = glow(0xffd9a4, 0x2a2218);
  glowScales(gm, interiorScales);
  const shade = new THREE.Mesh(G.cyl, gm);
  shade.scale.set(0.34, 0.34, 0.34); shade.position.y = h + 0.05; shade.castShadow = false;
  g.add(shade);
  return g;
}

/** cove / strip light bar — hidden source, visible warm line */
export function coveBar(len, opts = {}) {
  const gm = glow(opts.color ?? 0xffd096, 0x1a140e);
  glowScales(gm, opts.scales || interiorScales);
  gm.userData.base = opts.base ?? 1.4;
  const m = plainBox(len, 0.02, 0.035, gm, 0, 0, 0);
  m.castShadow = false;
  return m;
}

// ————— kitchen + bath —————

export function island(w = 3.0, d = 1.2, h = 0.92) {
  const g = new THREE.Group();
  const stone = scaled(M.marble, w * 0.5, d * 0.5);
  g.add(plainBox(w - 0.06, h - 0.12, d - 0.06, M.cabinetDark, 0, (h - 0.12) / 2 + 0.06, 0));
  g.add(plainBox(w, 0.06, d, stone, 0, h - 0.03, 0));
  // waterfall ends
  g.add(plainBox(0.06, h, d, stone, -w / 2 + 0.03, h / 2, 0));
  g.add(plainBox(0.06, h, d, stone, w / 2 - 0.03, h / 2, 0));
  // cabinet reveals
  const n = Math.round(w / 0.6);
  for (let i = 1; i < n; i++) {
    g.add(plainBox(0.01, h - 0.2, 0.01, M.matteBlack, -w / 2 + (w / n) * i, h / 2, d / 2 - 0.02));
  }
  // cooktop
  g.add(plainBox(0.75, 0.012, 0.5, M.matteBlack, w * 0.22, h + 0.006, 0));
  for (const dx of [-0.18, 0.18]) for (const dz of [-0.12, 0.12]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.006, 6, 20), M.charcoal);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(w * 0.22 + dx, h + 0.014, dz);
    g.add(ring);
  }
  // sink
  g.add(plainBox(0.6, 0.02, 0.44, M.steel, -w * 0.26, h + 0.004, 0));
  g.add(plainBox(0.54, 0.015, 0.38, M.matteBlack, -w * 0.26, h + 0.008, 0));
  const faucet = new THREE.Mesh(G.cylLow, M.chrome);
  faucet.scale.set(0.025, 0.32, 0.025); faucet.position.set(-w * 0.26, h + 0.16, -0.16);
  faucet.castShadow = true;
  g.add(faucet);
  const spout = new THREE.Mesh(G.cylLow, M.chrome);
  spout.scale.set(0.02, 0.22, 0.02); spout.rotation.x = Math.PI / 2;
  spout.position.set(-w * 0.26, h + 0.31, -0.06);
  g.add(spout);
  return g;
}

export function kitchenRun(w = 3.0, h = 0.92, withUpper = true) {
  const g = new THREE.Group();
  const stone = scaled(M.marble, w * 0.5, 0.4);
  g.add(plainBox(w, h - 0.1, 0.6, M.cabinetDark, 0, (h - 0.1) / 2 + 0.05, 0));
  g.add(plainBox(w, 0.05, 0.64, stone, 0, h - 0.025, 0.01));
  const n = Math.max(2, Math.round(w / 0.6));
  for (let i = 1; i < n; i++) {
    g.add(plainBox(0.01, h - 0.18, 0.01, M.matteBlack, -w / 2 + (w / n) * i, h / 2, 0.305));
  }
  // under-cabinet warm strip
  if (withUpper) {
    g.add(plainBox(w, 0.7, 0.36, M.cabinetDark, 0, 1.75 + 0.35, -0.1));
    for (let i = 1; i < n; i++) {
      g.add(plainBox(0.01, 0.62, 0.01, M.matteBlack, -w / 2 + (w / n) * i, 2.1, 0.085));
    }
    const strip = coveBar(w - 0.1);
    strip.position.set(0, 1.74, 0.06);
    g.add(strip);
  }
  return g;
}

export function tallUnit(w = 0.7, h = 2.3, mat = M.cabinetDark) {
  const g = new THREE.Group();
  g.add(plainBox(w, h, 0.65, mat, 0, h / 2, 0));
  g.add(plainBox(0.01, h - 0.1, 0.01, M.matteBlack, 0, h / 2, 0.33));
  g.add(plainBox(0.02, 0.5, 0.02, M.brass, w * 0.3, h * 0.55, 0.335));
  return g;
}

export function fridge() {
  const g = new THREE.Group();
  g.add(plainBox(0.9, 2.1, 0.7, M.steel, 0, 1.05, 0));
  g.add(plainBox(0.012, 2.0, 0.01, M.matteBlack, 0, 1.05, 0.356));
  g.add(plainBox(0.03, 0.6, 0.03, M.chrome, -0.2, 1.3, 0.37));
  g.add(plainBox(0.03, 0.4, 0.03, M.chrome, 0.2, 0.8, 0.37));
  return g;
}

export function vanity(w = 1.4, stone = M.travertine) {
  const g = new THREE.Group();
  g.add(plainBox(w, 0.5, 0.55, M.cabinetFace, 0, 0.55, 0));
  g.add(plainBox(w, 0.06, 0.58, scaled(stone, w * 0.6, 0.35), 0, 0.83, 0));
  // basin
  const basin = new THREE.Mesh(G.cyl, M.ceramicWhite);
  basin.scale.set(0.42, 0.12, 0.3);
  basin.position.set(0, 0.91, 0);
  basin.castShadow = true;
  g.add(basin);
  const faucet = new THREE.Mesh(G.cylLow, M.chrome);
  faucet.scale.set(0.018, 0.24, 0.018); faucet.position.set(0, 0.98, -0.2); faucet.castShadow = true;
  g.add(faucet);
  return g;
}

export function mirror(w = 1.2, h = 1.0, y = 1.5) {
  const g = new THREE.Group();
  g.add(plainBox(w + 0.04, h + 0.04, 0.02, M.steelFine, 0, y, -0.015));
  g.add(plainBox(w, h, 0.012, M.mirror, 0, y, 0));
  return g;
}

export function toilet() {
  const g = new THREE.Group();
  g.add(mesh(RB(0.38, 0.4, 0.5, 0.06), M.ceramicWhite, 0, 0.2, 0.05));
  g.add(mesh(RB(0.36, 0.16, 0.44, 0.07), M.ceramicWhite, 0, 0.42, 0.1));
  g.add(plainBox(0.4, 0.5, 0.16, M.ceramicWhite, 0, 0.25, -0.24));
  g.add(plainBox(0.42, 0.04, 0.2, M.ceramicWhite, 0, 0.52, -0.24));
  return g;
}

export function shower(w = 1.2, d = 1.0, h = 2.2) {
  const g = new THREE.Group();
  // tray
  g.add(plainBox(w, 0.05, d, M.basaltHoned, 0, 0.025, 0));
  // glass
  const glass = plainBox(0.02, h, d, M.glassRail, w / 2, h / 2, 0);
  glass.castShadow = false;
  g.add(glass);
  // rain head
  g.add(plainBox(0.3, 0.015, 0.3, M.chrome, -w / 2 + 0.25, h - 0.15, 0));
  const pipe = new THREE.Mesh(G.cylLow, M.chrome);
  pipe.scale.set(0.015, 0.4, 0.015); pipe.position.set(-w / 2 + 0.06, h - 0.35, 0);
  g.add(pipe);
  // controls
  g.add(plainBox(0.02, 0.3, 0.08, M.chrome, -w / 2 + 0.02, 1.1, 0));
  return g;
}

export function hinokiTub(l = 1.7, w = 0.9, h = 0.66) {
  const g = new THREE.Group();
  const wood = scaled(M.hinokiFine, 1.4, 0.7);
  g.add(plainBox(l, h, w, wood, 0, h / 2, 0));
  g.add(plainBox(l - 0.12, 0.02, w - 0.12, M.hinoki, 0, h - 0.06, 0)); // inner ledge shadow
  const water = plainBox(l - 0.14, 0.01, w - 0.14, new THREE.MeshStandardMaterial({
    color: 0x3d5a5e, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85,
  }), 0, h - 0.09, 0);
  water.castShadow = false;
  g.add(water);
  // copper band
  g.add(plainBox(l + 0.01, 0.03, w + 0.01, M.brass, 0, h * 0.72, 0));
  return g;
}

// ————— storage + decor —————

export function sideboard(w = 2.2, h = 0.72) {
  const g = new THREE.Group();
  g.add(plainBox(w, h, 0.46, M.cabinetFace, 0, h / 2 + 0.08, 0));
  g.add(plainBox(w + 0.04, 0.03, 0.5, M.walnut, 0, h + 0.095, 0));
  const n = Math.max(2, Math.round(w / 0.55));
  for (let i = 1; i < n; i++) {
    g.add(plainBox(0.01, h - 0.08, 0.01, M.matteBlack, -w / 2 + (w / n) * i, h / 2 + 0.08, 0.235));
  }
  for (const s of [-1, 1]) g.add(plainBox(0.04, 0.08, 0.4, M.steelFine, s * (w / 2 - 0.1), 0.04, 0));
  return g;
}

export function shelfUnit(w = 2.4, h = 2.2, d = 0.34, books = true) {
  const g = new THREE.Group();
  const rows = 4;
  for (let i = 0; i <= rows; i++) {
    g.add(plainBox(w, 0.035, d, M.hinoki, 0, 0.2 + (i * (h - 0.24)) / rows, 0));
  }
  for (const s of [-1, 1]) g.add(plainBox(0.035, h, d, M.hinoki, s * (w / 2 - 0.02), h / 2, 0));
  g.add(plainBox(w - 0.07, h - 0.04, 0.02, M.plasterDark, 0, h / 2, -d / 2 + 0.015));
  if (books) {
    const rnd = (() => { let s = w * 100 + h * 10; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const palette = [0x8a4a38, 0x3e5a4a, 0x54616e, 0xb09a6a, 0x403a36, 0x7a6a52, 0x2e3440];
    const inst = new THREE.InstancedMesh(G.box, new THREE.MeshStandardMaterial({ roughness: 0.85 }), 90);
    const mtx = new THREE.Matrix4(); const col = new THREE.Color();
    let idx = 0;
    for (let r = 0; r < rows && idx < 88; r++) {
      let x = -w / 2 + 0.12;
      const y = 0.22 + (r * (h - 0.24)) / rows;
      const fill = 0.45 + rnd() * 0.4;
      while (x < -w / 2 + (w - 0.2) * fill && idx < 88) {
        const bw = 0.03 + rnd() * 0.035, bh = 0.2 + rnd() * 0.14;
        mtx.makeScale(bw, bh, d * 0.62);
        mtx.setPosition(x + bw / 2, y + bh / 2, 0.01);
        inst.setMatrixAt(idx, mtx);
        inst.setColorAt(idx, col.setHex(palette[Math.floor(rnd() * palette.length)]));
        idx++; x += bw + 0.004;
        if (rnd() > 0.82) x += 0.05 + rnd() * 0.1;
      }
      // a laid stack
      if (rnd() > 0.5 && idx < 89) {
        mtx.makeScale(0.24, 0.09, d * 0.5);
        mtx.setPosition(x + 0.2, y + 0.045, 0);
        inst.setMatrixAt(idx, mtx);
        inst.setColorAt(idx, col.setHex(palette[Math.floor(rnd() * palette.length)]));
        idx++;
      }
    }
    inst.count = idx;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.castShadow = true;
    g.add(inst);
  }
  return g;
}

export function artwork(w = 1.2, h = 1.5, seed = 3, frame = M.walnut) {
  const g = new THREE.Group();
  g.add(plainBox(w + 0.08, h + 0.08, 0.04, frame, 0, 0, 0));
  const m = new THREE.Mesh(G.plane, new THREE.MeshStandardMaterial({ map: makeArtTexture(seed), roughness: 0.9 }));
  m.scale.set(w, h, 1);
  m.position.z = 0.025;
  g.add(m);
  return g;
}

export function ikebana(scale = 1) {
  const g = new THREE.Group();
  const vase = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.001, 0), new THREE.Vector2(0.09, 0.01), new THREE.Vector2(0.12, 0.1),
      new THREE.Vector2(0.07, 0.24), new THREE.Vector2(0.055, 0.34), new THREE.Vector2(0.07, 0.38),
    ].map((v) => new THREE.Vector2(v.x * scale, v.y * scale)), 16),
    M.ceramicDark
  );
  vase.castShadow = true;
  g.add(vase);
  // branches
  const br = M.trunkDark;
  const mk = (rx, rz, h, lean) => {
    const b = new THREE.Mesh(G.cylLow, br);
    b.scale.set(0.008 * scale, h, 0.008 * scale);
    b.position.y = 0.36 * scale + h / 2;
    b.rotation.set(rx, 0, rz);
    b.position.x = Math.sin(rz) * h * 0.45;
    b.position.z = Math.sin(rx) * h * 0.3;
    b.castShadow = true;
    return b;
  };
  g.add(mk(0.1, 0.35, 0.7 * scale, 1));
  g.add(mk(-0.2, -0.2, 0.55 * scale, 1));
  g.add(mk(0.3, 0.05, 0.45 * scale, 1));
  // sparse leaves
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(G.ico, M.foliageDark);
    const s = (0.05 + Math.random() * 0.05) * scale;
    leaf.scale.set(s, s * 0.5, s);
    leaf.position.set((Math.random() - 0.3) * 0.4 * scale, (0.6 + Math.random() * 0.4) * scale, (Math.random() - 0.5) * 0.3 * scale);
    g.add(leaf);
  }
  return g;
}

export function pottedPlant(h = 1.3) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(G.cyl, M.ceramicDark);
  pot.scale.set(0.36, 0.4, 0.36); pot.position.y = 0.2; pot.castShadow = true;
  g.add(pot);
  const soil = new THREE.Mesh(G.cyl, M.soil);
  soil.scale.set(0.32, 0.02, 0.32); soil.position.y = 0.4;
  g.add(soil);
  // leaves — flattened icosahedra clusters on thin stems
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + Math.random();
    const stemH = h * (0.4 + Math.random() * 0.4);
    const stem = new THREE.Mesh(G.cylLow, M.foliageDark);
    stem.scale.set(0.012, stemH, 0.012);
    stem.position.set(Math.cos(a) * 0.06, 0.4 + stemH / 2, Math.sin(a) * 0.06);
    stem.rotation.set(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25);
    g.add(stem);
    const leaf = new THREE.Mesh(G.ico, i % 2 ? M.foliage : M.foliageLight);
    const s = 0.1 + Math.random() * 0.09;
    leaf.scale.set(s * 1.6, s * 0.5, s * 1.2);
    leaf.position.set(Math.cos(a) * (0.12 + s), 0.4 + stemH, Math.sin(a) * (0.12 + s));
    leaf.rotation.y = a;
    leaf.castShadow = true;
    g.add(leaf);
  }
  return g;
}

export function rug(w, d, color = 0x8a8071) {
  const m = new THREE.Mesh(RB(w, 0.025, d, 0.012, 2), M.rug.clone());
  m.material.color.set(color);
  m.receiveShadow = true;
  return m;
}

export function fireTable() {
  const g = new THREE.Group();
  g.add(plainBox(1.1, 0.42, 1.1, scaled(M.concrete, 0.9, 0.9), 0, 0.21, 0));
  g.add(plainBox(0.8, 0.04, 0.8, M.basalt, 0, 0.44, 0));
  // embers — subtle glow
  const gm = glow(0xff8a3c, 0x200a02);
  gm.userData.base = 1.2;
  glowScales(gm, { day: 0, golden: 0.55, night: 1 });
  const ember = plainBox(0.5, 0.05, 0.5, gm, 0, 0.46, 0);
  ember.castShadow = false;
  g.add(ember);
  return g;
}

export function lounger() {
  const g = new THREE.Group();
  const mat = M.hinoki.clone(); mat.color.set(0xcbb08a);
  g.add(mesh(RB(0.65, 0.08, 1.7, 0.03), mat, 0, 0.3, 0.15));
  const back = mesh(RB(0.65, 0.08, 0.75, 0.03), mat, 0, 0.52, -0.62);
  back.rotation.x = -0.6;
  g.add(back);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(plainBox(0.05, 0.28, 0.05, M.steelFine, sx * 0.28, 0.14, sz * 0.7 + 0.1));
  }
  return g;
}

export function tvWall(w = 3.6) {
  const g = new THREE.Group();
  // media console
  g.add(plainBox(w, 0.4, 0.45, M.cabinetDark, 0, 0.28, 0));
  g.add(plainBox(w, 0.02, 0.47, M.walnut, 0, 0.49, 0));
  // panel
  g.add(plainBox(1.7, 0.96, 0.04, M.matteBlack, 0, 1.35, -0.02));
  const screen = plainBox(1.62, 0.88, 0.005, new THREE.MeshStandardMaterial({
    color: 0x05060a, roughness: 0.1, metalness: 0.4,
  }), 0, 1.35, 0.004);
  g.add(screen);
  return g;
}

export function zabuton(color = 0x5c5148) {
  const m = mesh(RB(0.6, 0.08, 0.6, 0.035), M.fabric.clone());
  m.material.color.set(color);
  return m;
}
