import * as THREE from 'three';
import { M, G } from '../lib/materials.js';
import { archGroup } from './structure.js';
import { FLOOR } from './layout.js';

const tmpM = new THREE.Matrix4();
const tmpP = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const tmpS = new THREE.Vector3();

function instancedBars(count) {
  return new THREE.InstancedMesh(G.box, M.hinoki, count);
}
function setBar(inst, i, x, y, z, sx, sy, sz, rotY = 0) {
  tmpP.set(x, y, z);
  tmpQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  tmpS.set(sx, sy, sz);
  tmpM.compose(tmpP, tmpQ, tmpS);
  inst.setMatrixAt(i, tmpM);
}

/** One shoji panel: frame + lattice + paper. Width/height in m. */
export function shojiPanel(w, h) {
  const g = new THREE.Group();
  const bar = 0.042, depth = 0.034;
  const nV = Math.max(2, Math.round(w / 0.34));
  const nH = Math.max(3, Math.round(h / 0.42));
  const count = 4 + nV + nH;
  const bars = instancedBars(count);
  let i = 0;
  // outer frame
  setBar(bars, i++, 0, h / 2 - bar / 2, 0, w, bar, depth);
  setBar(bars, i++, 0, -h / 2 + bar / 2, 0, w, bar, depth);
  setBar(bars, i++, -w / 2 + bar / 2, 0, 0, bar, h, depth);
  setBar(bars, i++, w / 2 - bar / 2, 0, 0, bar, h, depth);
  // lattice
  for (let k = 1; k < nV; k++) setBar(bars, i++, -w / 2 + (w * k) / nV, 0, 0, 0.016, h - bar * 2, depth * 0.6);
  for (let k = 1; k < nH; k++) setBar(bars, i++, 0, -h / 2 + (h * k) / nH, 0, w - bar * 2, 0.016, depth * 0.6);
  bars.instanceMatrix.needsUpdate = true;
  bars.castShadow = true;
  g.add(bars);
  // paper
  const paper = new THREE.Mesh(G.plane, M.shoji);
  paper.scale.set(w - bar, h - bar, 1);
  paper.position.z = -depth * 0.45;
  paper.renderOrder = 4;
  g.add(paper);
  return g;
}

/** Full shoji run: `panels` panels covering width; `openLeft/openRight` panels stacked at ends. */
export function makeShoji(width, height, panels = 4, open = 1) {
  const g = new THREE.Group();
  const pw = width / panels;
  for (let p = 0; p < panels; p++) {
    const panel = shojiPanel(pw - 0.02, height - 0.04);
    let x = -width / 2 + pw / 2 + p * pw;
    let z = 0;
    if (p < open) { x = -width / 2 + pw / 2 + p * 0.09; z = 0.07; }
    if (p >= panels - open) { x = width / 2 - pw / 2 - (panels - 1 - p) * 0.09; z = -0.07; }
    panel.position.set(x, 0, z);
    g.add(panel);
  }
  // top + bottom tracks
  const track = M.steelFine;
  const t1 = new THREE.Mesh(G.box, track); t1.scale.set(width, 0.03, 0.16); t1.position.y = height / 2 + 0.015; g.add(t1);
  const t2 = new THREE.Mesh(G.box, track); t2.scale.set(width, 0.015, 0.14); t2.position.y = -height / 2 - 0.0075; g.add(t2);
  return g;
}

/** Kumiko lattice panel — diagonal asanoha-inspired grid. */
export function makeKumiko(w, h, frame = true) {
  const g = new THREE.Group();
  const spacing = 0.26;
  const diag = Math.hypot(w, h);
  const barsA = Math.ceil(diag / spacing) * 2;
  const bars = new THREE.InstancedMesh(G.box, M.hinoki, barsA + (frame ? 4 : 0));
  let i = 0;
  const clip = (x, y, len, rotZ) => {
    tmpP.set(x, y, 0);
    tmpQ.setFromAxisAngle(new THREE.Vector3(0, 0, 1), rotZ);
    tmpS.set(len, 0.018, 0.03);
    tmpM.compose(tmpP, tmpQ, tmpS);
    bars.setMatrixAt(i++, tmpM);
  };
  const ang = Math.atan2(h, w) * 0.55;
  for (let k = -barsA / 2; k < barsA / 2; k++) {
    clip(k * spacing * Math.cos(ang), 0, diag * 1.2, ang);
    clip(k * spacing * Math.cos(ang) * 0.5, 0, diag * 1.2, -ang);
  }
  if (frame) {
    const bar = 0.05;
    setBar(bars, i++, 0, h / 2 - bar / 2, 0, w, bar, 0.045);
    setBar(bars, i++, 0, -h / 2 + bar / 2, 0, w, bar, 0.045);
    setBar(bars, i++, -w / 2 + bar / 2, 0, 0, bar, h, 0.045);
    setBar(bars, i++, w / 2 - bar / 2, 0, 0, bar, h, 0.045);
  }
  bars.count = i;
  bars.instanceMatrix.needsUpdate = true;
  bars.castShadow = true;
  g.add(bars);
  return g;
}

/** Vertical slat screen (reed-blind character). */
export function makeSlats(width, height, gap = 0.075) {
  const n = Math.floor(width / gap);
  const inst = new THREE.InstancedMesh(G.box, M.hinoki, n);
  for (let k = 0; k < n; k++) {
    setBar(inst, k, -width / 2 + gap / 2 + k * gap, 0, 0, 0.03, height, 0.018);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.castShadow = true;
  const g = new THREE.Group();
  g.add(inst);
  const rail = new THREE.Mesh(G.box, M.steelFine);
  rail.scale.set(width, 0.04, 0.05); rail.position.y = height / 2;
  g.add(rail);
  const rail2 = rail.clone(); rail2.position.y = -height / 2; g.add(rail2);
  return g;
}

export function buildScreens() {
  // tea room — four shoji panels, two slid open to the north walk
  const tea = makeShoji(5.62, 2.45, 4, 1);
  tea.position.set(0, FLOOR + 0.02 + 2.45 / 2, -5.5);
  archGroup.add(tea);

  // genkan — fixed kumiko panel beside the foyer passage
  const kg = makeKumiko(1.7, 3.0);
  kg.position.set(10.1, FLOOR + 1.55, 11.5);
  archGroup.add(kg);

  // entry slat screen — privacy layer along the west edge of the approach landing
  const sl = makeSlats(2.6, 2.6);
  sl.position.set(7.15, 0.3 + 1.3, 15.4);
  sl.rotation.y = Math.PI / 2;
  archGroup.add(sl);

  // great room west wall — kumiko art panels flanking the artwork (placed with interior)
  // (handled in rooms.js)
}
