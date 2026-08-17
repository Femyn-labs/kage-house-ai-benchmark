import * as THREE from 'three';
import { M, G, scaled, glow } from '../lib/materials.js';
import { makeWater } from '../lib/water.js';
import { glowScales, exteriorScales, point } from '../light/lights.js';
import { makeMaple, makePine, makeBamboo, makeShrub, makeRock, makeSlab } from './trees.js';
import { lounger, fireTable } from '../int/furniture.js';
import { mulberry32 } from '../lib/util.js';

const land = new THREE.Group();

function put(g, x, y, z, rotY = 0) {
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  land.add(g);
  return g;
}
function box(w, h, d, mat, x, y, z, opts = {}) {
  const m = new THREE.Mesh(G.box, mat);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = opts.cast !== false;
  m.receiveShadow = true;
  land.add(m);
  return m;
}

export function buildLandscape(scene) {
  scene.add(land);
  ground();
  courtyard();
  poolTerrace();
  sunkenLounge();
  approach();
  gardens();
  perimeter();
  grasses();
}

// ————— base ground —————
function ground() {
  const base = new THREE.Mesh(
    new THREE.PlaneGeometry(64, 54),
    scaled(M.soil, 14, 12)
  );
  base.material.color.set(0x4a4535);
  base.rotation.x = -Math.PI / 2;
  base.position.y = -0.01;
  base.receiveShadow = true;
  land.add(base);

  // moss fields
  const mossPatches = [
    [-20, -6, 5.5], [-18, 6, 4], [-6, -14, 4.5], [7, -16, 5], [19, 3, 4.5],
    [-21, 15, 4.5], [8, 12, 3.2], [-2, 18.5, 4], [20, 15, 4.5], [-12, -16, 3.5],
  ];
  for (const [x, z, r] of mossPatches) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(r, 22), scaled(M.moss, r * 0.8, r * 0.8));
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0.012, z);
    p.receiveShadow = true;
    land.add(p);
  }
  // gravel apron along the west facade
  box(1.4, 0.05, 13.5, scaled(M.gravel, 2, 14), -17.0, 0.025, 0.5);
  box(9, 0.05, 1.6, scaled(M.gravel, 8, 2), 3, 0.025, 12.9);
}

// ————— tsuboniwa courtyard —————
function courtyard() {
  // raked gravel field
  const gravel = new THREE.Mesh(new THREE.BoxGeometry(7.94, 0.07, 8.94), scaled(M.gravelRaked, 5, 5.6));
  gravel.position.set(0, 0.035, 0);
  gravel.receiveShadow = true;
  land.add(gravel);

  // stepping stones — diagonal drift toward tea room
  const stones = [[2.4, 3.4], [1.3, 2.2], [0.3, 1.0], [-0.6, -0.3]];
  stones.forEach(([x, z], i) => put(makeSlab(0.92, 0.7, 40 + i), x, 0.09, z, i * 0.3));

  // rock composition — main triad + satellite pair
  put(makeRock(0.85, 11), -1.7, 0.3, -1.4, 0.4);
  put(makeRock(0.5, 12), -0.9, 0.2, -0.9, 1.7);
  put(makeRock(0.3, 13), -2.3, 0.12, -0.5, 0.9);
  put(makeRock(0.42, 14), 2.6, 0.18, 2.3, 2.2);
  put(makeRock(0.24, 15), 3.0, 0.1, 1.7, 0.5);

  // moss mounds around rocks
  for (const [x, z, r] of [[-1.6, -1.9, 1.15], [-0.7, -0.6, 0.8], [2.7, 2.0, 0.9], [-2.6, -0.3, 0.7]]) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(r, 18), scaled(M.moss, r, r));
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0.075, z);
    p.receiveShadow = true;
    land.add(p);
  }

  // sculptural maple — the heart of the courtyard
  put(makeMaple(3.9, 21), -1.4, 0.06, -2.3, 0.5);
  put(makeShrub(0.4, 22, M.foliageDark), 3.2, 0.06, -3.4);
  put(makeShrub(0.32, 23, M.foliageLight), -3.3, 0.06, 3.4);

  // tsukubai water basin
  const basin = new THREE.Mesh(G.cyl, M.basalt);
  basin.scale.set(0.75, 0.42, 0.75);
  basin.position.set(2.7, 0.28, 3.2);
  basin.castShadow = true;
  land.add(basin);
  const bw = makeWater(0.56, 0.56, { amp: 0.004 });
  bw.position.set(2.7, 0.47, 3.2);
  land.add(bw);
  const spout = new THREE.Mesh(G.cylLow, M.bambooCane);
  spout.scale.set(0.05, 1.1, 0.05);
  spout.position.set(3.25, 0.75, 3.2);
  spout.rotation.z = 0.9;
  spout.castShadow = true;
  land.add(spout);
  put(makeRock(0.3, 16), 2.2, 0.1, 3.5);

  // stone lantern — glowing at night
  const lg = new THREE.Group();
  box(0.5, 0.14, 0.5, M.basalt, 0, 0.07, 0);
  const lant = new THREE.Group();
  const baseM = M.basalt;
  const b1 = new THREE.Mesh(G.box, baseM); b1.scale.set(0.5, 0.14, 0.5); b1.position.y = 0.07;
  const col = new THREE.Mesh(G.cylLow, baseM); col.scale.set(0.16, 0.5, 0.16); col.position.y = 0.39;
  const mid = new THREE.Mesh(G.box, baseM); mid.scale.set(0.46, 0.08, 0.46); mid.position.y = 0.66;
  const gm = glow(0xffca86, 0x241a10);
  glowScales(gm, exteriorScales);
  const boxL = new THREE.Mesh(G.box, gm); boxL.scale.set(0.3, 0.26, 0.3); boxL.position.y = 0.83;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.18, 4), baseM); roof.position.y = 1.05; roof.rotation.y = Math.PI / 4;
  const jewel = new THREE.Mesh(G.sph, baseM); jewel.scale.set(0.09, 0.12, 0.09); jewel.position.y = 1.18;
  for (const m of [b1, col, mid, roof, jewel]) m.castShadow = true;
  lant.add(b1, col, mid, boxL, roof, jewel);
  lant.position.set(3.15, 0.06, -3.15);
  land.add(lant);

  // courtyard uplight under the maple
  point(-1.6, 0.3, -2.2, 0xffbe82, 4, 7, { day: 0, golden: 0.45, night: 1 });
}

// ————— pool terrace —————
function poolTerrace() {
  const pav = scaled(M.paving, 3.4, 2.4);
  // south terrace (off the great room)
  box(14, 0.18, 6.0, pav, -9.2, 0.09, 9.7);
  // steps terrace → deck
  box(14, 0.12, 0.5, M.basaltHoned, -9.2, 0.06, 12.9);

  // timber deck
  const deckMat = scaled(M.oakFloor, 4.5, 0.8);
  deckMat.color.set(0x8d7f6c);
  box(15.6, 0.13, 7.2, deckMat, -9.0, 0.065, 16.4);

  // pool shell + coping
  const shell = M.poolShell;
  box(11.3, 0.62, 4.2, shell, -9.0, -0.18, 15.25);
  const coping = M.basalt;
  box(11.9, 0.1, 0.32, coping, -9.0, 0.15, 13.0);
  box(11.9, 0.1, 0.32, coping, -9.0, 0.15, 17.5);
  box(0.32, 0.1, 4.2, coping, -14.8, 0.15, 15.25);
  box(0.32, 0.1, 4.2, coping, -3.2, 0.15, 15.25);
  // water
  const w = makeWater(11.0, 3.9, { amp: 0.014 });
  w.position.set(-9.0, 0.1, 15.25);
  land.add(w);
  // infinity trough (south edge)
  box(11.3, 0.3, 0.4, shell, -9.0, -0.2, 17.65);

  // shallow entry steps (east end)
  box(1.0, 0.5, 3.6, shell, -3.9, -0.12, 15.25);
  box(1.0, 0.3, 3.6, shell, -4.4, -0.05, 15.25);

  // submerged glow — three quiet lines
  const gm = glow(0x8fd0c8, 0x0a1414);
  gm.userData.base = 1.5;
  glowScales(gm, { day: 0.05, golden: 0.3, night: 1 });
  for (const x of [-12.5, -9, -5.5]) {
    const bar = box(0.5, 0.03, 0.08, gm, x, -0.05, 16.9, { cast: false });
    bar.castShadow = false;
  }
  point(-9, 0.4, 15.2, 0x9fd8d0, 1.6, 6, { day: 0, golden: 0.15, night: 0.8 });

  // loungers on the deck
  put(lounger(), -13.4, 0.13, 18.7, 0.08);
  put(lounger(), -12.1, 0.13, 18.75, -0.06);
  const sideT = new THREE.Mesh(G.cyl, M.walnut);
  sideT.scale.set(0.4, 0.35, 0.4); sideT.position.set(-12.75, 0.31, 18.0); sideT.castShadow = true;
  land.add(sideT);
}

// ————— sunken lounge —————
function sunkenLounge() {
  const conc = scaled(M.concrete, 2, 2);
  const x1 = 0.5, x2 = 5.5, z1 = 13.5, z2 = 18.0, depth = 0.55;
  // pit floor
  box(x2 - x1, 0.1, z2 - z1, scaled(M.gravel, 3, 3), (x1 + x2) / 2, -depth + 0.05, (z1 + z2) / 2);
  // walls
  box(x2 - x1 + 0.3, depth, 0.15, conc, (x1 + x2) / 2, -depth / 2, z2 + 0.075);
  box(0.15, depth, z2 - z1 + 0.3, conc, x1 - 0.075, -depth / 2, (z1 + z2) / 2);
  box(0.15, depth, z2 - z1 + 0.3, conc, x2 + 0.075, -depth / 2, (z1 + z2) / 2);
  box(1.2, depth, 0.15, conc, x1 + 0.6, -depth / 2, z1 - 0.075);
  box(1.6, depth, 0.15, conc, x2 - 0.8, -depth / 2, z1 - 0.075);
  // steps into the pit (north edge, east of opening)
  box(1.6, 0.28, 0.5, M.basaltHoned, x2 - 0.8, -0.2, z1 + 0.2);
  box(1.6, 0.14, 0.9, M.basaltHoned, x2 - 0.8, -0.42, z1 + 0.45);
  // perimeter benches
  const benchMat = scaled(M.hinokiFine, 2, 0.4);
  box(0.62, 0.42, z2 - z1 - 0.3, benchMat, x1 + 0.38, -depth + 0.21, (z1 + z2) / 2);
  box(x2 - x1 - 0.9, 0.42, 0.62, benchMat, (x1 + x2) / 2 + 0.3, -depth + 0.21, z2 - 0.38);
  // back cushions
  box(0.1, 0.34, z2 - z1 - 0.5, M.fabric.clone(), x1 + 0.12, -depth + 0.55, (z1 + z2) / 2).material.color.set(0x6a6258);
  // fire table
  const ft = fireTable();
  ft.position.set(3.0, -depth, 15.6);
  land.add(ft);
  point(3.0, -0.1, 15.6, 0xff9a4c, 2.4, 5.5, { day: 0, golden: 0.5, night: 1 });
  // overhead canopy — floating plane on two blades
  box(5.6, 0.12, 4.9, M.steelFine, 3.0, 2.75, 15.75);
  box(5.5, 0.04, 4.8, scaled(M.hinokiWall, 2.4, 2), 3.0, 2.68, 15.75);
  box(0.14, 2.7, 0.4, M.steel, 0.75, 1.35, 13.85);
  box(0.14, 2.7, 0.4, M.steel, 5.25, 1.35, 17.6);
}

// ————— arrival sequence —————
function approach() {
  // entry apron gravel
  box(7, 0.04, 3.4, scaled(M.gravel, 5, 2.4), 11.5, 0.02, 18.1);

  // gate — two charred posts, floating lintel, thin roof
  const postM = scaled(M.yakisugi, 0.5, 2);
  box(0.26, 2.35, 0.26, postM, 10.35, 1.17, 20.0);
  box(0.26, 2.35, 0.26, postM, 12.85, 1.17, 20.0);
  box(3.3, 0.16, 0.3, postM, 11.6, 2.35, 20.0);
  box(3.9, 0.08, 0.9, M.steelFine, 11.6, 2.52, 20.0);
  const gateGlow = glow(0xffc890, 0x1c150c);
  glowScales(gateGlow, exteriorScales);
  const gl = box(2.4, 0.02, 0.06, gateGlow, 11.6, 2.26, 19.93, { cast: false });
  gl.castShadow = false;
  point(11.6, 2.1, 19.6, 0xffc890, 2.2, 5, { day: 0, golden: 0.5, night: 1 });

  // stepping stones from gate to canopy
  const slabPts = [[11.7, 19.3], [11.3, 18.55], [11.6, 17.8], [11.25, 17.05], [11.5, 16.3]];
  slabPts.forEach(([x, z], i) => put(makeSlab(1.0, 0.78, 60 + i), x, 0.075, z, (i % 2 ? -1 : 1) * 0.12));

  // low bollard lights along the approach
  const gm = glow(0xffc890, 0x1a130a);
  glowScales(gm, exteriorScales);
  for (const [x, z] of [[12.45, 18.9], [12.35, 17.4], [10.5, 18.1], [10.6, 16.8]]) {
    const b = new THREE.Mesh(G.cylLow, M.steelFine);
    b.scale.set(0.09, 0.34, 0.09); b.position.set(x, 0.17, z); b.castShadow = true;
    land.add(b);
    const cap = new THREE.Mesh(G.cyl, gm);
    cap.scale.set(0.095, 0.025, 0.095); cap.position.set(x, 0.35, z);
    land.add(cap);
  }

  // reflecting basin beside the path
  box(4.0, 0.16, 3.9, M.basalt, 15.4, 0.08, 15.4);
  box(3.7, 0.1, 3.6, M.poolShell, 15.4, 0.1, 15.4);
  const bw = makeWater(3.55, 3.45, { amp: 0.006 });
  bw.position.set(15.4, 0.13, 15.4);
  land.add(bw);
  put(makeRock(0.4, 31), 14.2, 0.12, 14.4);
  put(makeRock(0.22, 32), 14.6, 0.1, 14.9);
  put(makeMaple(2.6, 33, M.mapleDeep), 17.0, 0.1, 13.6, 2.4);
  put(makeShrub(0.35, 34), 16.9, 0.1, 16.9);

  // planting frames the approach
  put(makeShrub(0.55, 35), 9.2, 0.05, 18.6);
  put(makeShrub(0.4, 36, M.foliageLight), 13.7, 0.05, 18.9);
  put(makeShrub(0.5, 37), 14.3, 0.05, 12.2);
}

// ————— surrounding gardens —————
function gardens() {
  // west — pine grove seen through the great room window
  put(makePine(5.2, 41), -19.5, 0, -9.5, 0.4);
  put(makePine(4.4, 42), -22.5, 0, -1.5, 1.9);
  put(makePine(4.8, 43), -18.8, 0, 5.5, 3.1);
  put(makePine(3.9, 44), -23.0, 0, 11.5, 0.8);
  put(makeRock(0.8, 45), -18.0, 0.2, -4.5, 0.7);
  put(makeRock(0.5, 46), -19.6, 0.15, 2.5, 2.1);
  put(makeShrub(0.6, 47), -17.6, 0, 9.5);
  point(-19.5, 0.5, -9.5, 0xffbe82, 2.4, 7, { day: 0, golden: 0.3, night: 0.8 });

  // north — quiet moss garden behind tea room
  put(makeMaple(4.3, 48), -6.5, 0, -14.5, 1.2);
  put(makePine(4.6, 49), 9.0, 0, -16.0, 2.2);
  put(makePine(3.8, 50), -14.0, 0, -17.0, 0.4);
  put(makeRock(0.7, 51), -2.0, 0.2, -13.5, 1.4);
  put(makeRock(0.45, 52), 3.5, 0.15, -13.0, 0.3);
  put(makeShrub(0.5, 53), 0.5, 0, -12.8);
  put(makeShrub(0.42, 54, M.foliageLight), -10.5, 0, -14.8);

  // east — maple beside kitchen glass, bamboo screen
  put(makeMaple(4.1, 55), 17.8, 0, 6.5, 3.6);
  put(makeRock(0.6, 56), 16.6, 0.2, 9.5, 1.1);
  put(makeShrub(0.5, 57), 16.8, 0, 3.2);
  put(makeShrub(0.45, 58, M.foliageLight), 18.5, 0, 11.0);
  put(makeBamboo(16, 3.6, 59), 17.5, 0, -6.5);
  put(makePine(4.2, 60), 21.5, 0, -12.0, 1.6);

  // south lawn beyond the pool — sculptural pine leaning into the view
  put(makePine(5.4, 61), -20.5, 0, 16.5, 2.6);
  put(makeMaple(3.4, 62, M.mapleDeep), 7.5, 0, 19.5, 0.9);
  put(makeShrub(0.6, 63), -17.5, 0, 19.2);
  put(makeShrub(0.5, 64), -2.5, 0, 20.0);
  put(makeShrub(0.55, 65, M.foliageLight), -24.0, 0, 18.5);
}

// ————— perimeter enclosure —————
function perimeter() {
  const fenceM = scaled(M.yakisugi, 3.5, 1.4);
  const h = 1.9, t = 0.08;
  // north / east / west runs
  box(51.4, h, t, fenceM, 0, h / 2, -20.7);
  box(t, h, 41.4, fenceM, 25.7, h / 2, 0);
  box(t, h, 41.4, fenceM, -25.7, h / 2, 0);
  // south — split around the gate
  box(36.2, h, t, fenceM, -7.6, h / 2, 20.7);
  box(12.9, h, t, fenceM, 19.3, h / 2, 20.7);
  // cap rail
  box(51.4, 0.05, 0.14, M.steelFine, 0, h + 0.02, -20.7);
  box(0.14, 0.05, 41.4, M.steelFine, 25.7, h + 0.02, 0);
  box(0.14, 0.05, 41.4, M.steelFine, -25.7, h + 0.02, 0);

  // bamboo hedges inside the fence
  put(makeBamboo(18, 3.2, 71), -12, 0, -19.9);
  put(makeBamboo(14, 3.0, 72), 20, 0, -19.8);
  put(makeBamboo(16, 3.4, 73), 24.9, 0, 12, Math.PI / 2);
}

// ————— grass tufts (instanced scatter) —————
function grasses() {
  const rnd = mulberry32(991);
  const zones = [
    [-24, -18, -17, 14, 30],   // west garden [x1,z1,x2,z2,n]
    [-14, -20, 12, -12.5, 26], // north
    [16, -14, 24, 12, 30],     // east
    [-24, 13, -16, 20, 18],    // SW lawn
    [6, 12.5, 24, 20, 26],     // SE
    [-3, 18.2, 9, 20.4, 12],   // south of lounge
  ];
  let total = 0;
  for (const z of zones) total += z[4];
  const inst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 1, 5), M.foliageDark, total);
  const mtx = new THREE.Matrix4();
  let i = 0;
  for (const [x1, z1, x2, z2, n] of zones) {
    for (let k = 0; k < n; k++) {
      const x = x1 + rnd() * (x2 - x1);
      const z = z1 + rnd() * (z2 - z1);
      const h = 0.25 + rnd() * 0.5;
      mtx.makeScale(0.7 + rnd() * 0.9, h, 0.7 + rnd() * 0.9);
      mtx.setPosition(x, h / 2, z);
      inst.setMatrixAt(i++, mtx);
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.castShadow = true;
  land.add(inst);
}
