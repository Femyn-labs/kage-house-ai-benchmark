import * as THREE from 'three';
import { M, G } from '../lib/materials.js';
import { mulberry32 } from '../lib/util.js';

// ——— procedural vegetation ———

function branch(g, from, dir, len, r0, r1, mat) {
  const geo = new THREE.CylinderGeometry(r1, r0, 1, 7);
  geo.translate(0, 0.5, 0);
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(from);
  const up = new THREE.Vector3(0, 1, 0);
  m.quaternion.setFromUnitVectors(up, dir.clone().normalize());
  m.scale.set(1, len, 1);
  m.castShadow = true;
  g.add(m);
  return from.clone().add(dir.clone().normalize().multiplyScalar(len));
}

function blob(g, pos, r, mat, squash = 0.55) {
  const m = new THREE.Mesh(G.ico, mat);
  m.scale.set(r * 2, r * 2 * squash, r * 2);
  m.position.copy(pos);
  m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
  m.castShadow = true;
  g.add(m);
  return m;
}

/** Japanese maple — layered horizontal branching, airy canopy */
export function makeMaple(h = 3.6, seed = 1, leafMat = M.maple) {
  const rnd = mulberry32(seed * 131 + 7);
  const g = new THREE.Group();
  const trunkMat = M.trunkDark;

  let pos = new THREE.Vector3(0, 0, 0);
  let dir = new THREE.Vector3((rnd() - 0.5) * 0.2, 1, (rnd() - 0.5) * 0.2);
  const segs = 3;
  for (let i = 0; i < segs; i++) {
    const len = h * (0.28 + rnd() * 0.1);
    const next = branch(g, pos, dir, len, 0.07 * (h / 3.6) * (1 - i * 0.22), 0.045 * (h / 3.6), trunkMat);
    pos = next;
    dir = dir.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.5, 0.1, (rnd() - 0.5) * 0.5)).normalize();
    // side branch with foliage cluster
    if (i > 0) {
      const a = rnd() * Math.PI * 2;
      const bdir = new THREE.Vector3(Math.cos(a) * 0.85, 0.45 + rnd() * 0.3, Math.sin(a) * 0.85).normalize();
      const blen = h * (0.2 + rnd() * 0.14);
      const tip = branch(g, pos, bdir, blen, 0.03, 0.012, trunkMat);
      const n = 2 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) {
        blob(g, tip.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.5, rnd() * 0.25, (rnd() - 0.5) * 0.5)),
          h * (0.13 + rnd() * 0.1), rnd() > 0.45 ? leafMat : M.mapleDeep, 0.4);
      }
    }
  }
  // crown
  const n = 5 + Math.floor(rnd() * 4);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + rnd();
    const rr = h * (0.14 + rnd() * 0.16);
    blob(g, pos.clone().add(new THREE.Vector3(Math.cos(a) * rr * 1.6, rnd() * h * 0.14, Math.sin(a) * rr * 1.6)),
      h * (0.14 + rnd() * 0.1), rnd() > 0.4 ? leafMat : M.mapleDeep, 0.38);
  }
  blob(g, pos.clone().add(new THREE.Vector3(0, h * 0.1, 0)), h * 0.16, leafMat, 0.42);
  return g;
}

/** Sculptural pine — leaning trunk, flat foliage pads */
export function makePine(h = 4.2, seed = 2) {
  const rnd = mulberry32(seed * 271 + 3);
  const g = new THREE.Group();
  let pos = new THREE.Vector3(0, 0, 0);
  let lean = (rnd() - 0.5) * 0.7;
  let dir = new THREE.Vector3(Math.sin(lean) * 0.5, 1, (rnd() - 0.5) * 0.3).normalize();
  const pads = 4 + Math.floor(rnd() * 3);
  for (let i = 0; i < pads; i++) {
    const len = h / pads * (0.9 + rnd() * 0.3);
    pos = branch(g, pos, dir, len, 0.085 * (h / 4.2) * (1 - i / (pads + 2)), 0.05 * (h / 4.2), M.trunk);
    // alternating pad
    const side = i % 2 === 0 ? 1 : -1;
    const pa = lean + side * (0.7 + rnd() * 0.8);
    const pdir = new THREE.Vector3(Math.cos(pa), 0.15, Math.sin(pa) * 0.6).normalize();
    const tip = branch(g, pos, pdir, h * (0.16 + rnd() * 0.1), 0.028, 0.012, M.trunk);
    const pn = 2 + Math.floor(rnd() * 2);
    for (let k = 0; k < pn; k++) {
      blob(g, tip.clone().add(new THREE.Vector3((rnd() - 0.3) * 0.55, rnd() * 0.12, (rnd() - 0.5) * 0.4)),
        h * (0.11 + rnd() * 0.08), M.pine, 0.32);
    }
    dir = dir.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.25, 0, (rnd() - 0.5) * 0.25)).normalize();
  }
  // top pad
  blob(g, pos.clone().add(new THREE.Vector3(0, 0.1, 0)), h * 0.13, M.pine, 0.35);
  blob(g, pos.clone().add(new THREE.Vector3(0.3, 0.02, 0.1)), h * 0.09, M.foliageDark, 0.3);
  return g;
}

/** Bamboo cluster — instanced canes + leaf plumes */
export function makeBamboo(count = 14, h = 3.2, seed = 3) {
  const rnd = mulberry32(seed * 71 + 11);
  const g = new THREE.Group();
  const canes = new THREE.InstancedMesh(G.cylLow, M.bambooCane, count);
  const mtx = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const leaves = new THREE.InstancedMesh(G.plane, M.bambooLeaf, count * 5);
  let li = 0;
  for (let i = 0; i < count; i++) {
    const x = (rnd() - 0.5) * 1.5, z = (rnd() - 0.5) * 1.1;
    const hh = h * (0.72 + rnd() * 0.32);
    const tilt = (rnd() - 0.5) * 0.16;
    q.setFromAxisAngle(new THREE.Vector3(1, 0, 0).cross(new THREE.Vector3(tilt, 1, tilt * 0.5)).normalize(), tilt);
    mtx.compose(
      new THREE.Vector3(x, hh / 2, z),
      q,
      new THREE.Vector3(0.045 + rnd() * 0.02, hh, 0.045 + rnd() * 0.02)
    );
    canes.setMatrixAt(i, mtx);
    for (let k = 0; k < 5; k++) {
      const ly = hh * (0.55 + rnd() * 0.45);
      const la = rnd() * Math.PI * 2;
      const lm = new THREE.Matrix4().compose(
        new THREE.Vector3(x + Math.cos(la) * 0.22, ly, z + Math.sin(la) * 0.22),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5 - rnd() * 0.6, la, 0)),
        new THREE.Vector3(0.34 + rnd() * 0.22, 0.1 + rnd() * 0.06, 1)
      );
      leaves.setMatrixAt(li++, lm);
    }
  }
  canes.instanceMatrix.needsUpdate = true;
  leaves.instanceMatrix.needsUpdate = true;
  canes.castShadow = true;
  g.add(canes, leaves);
  return g;
}

/** Clipped shrub / mound */
export function makeShrub(r = 0.5, seed = 4, mat = M.foliageDark) {
  const rnd = mulberry32(seed * 37 + 17);
  const g = new THREE.Group();
  const n = 3 + Math.floor(rnd() * 3);
  for (let i = 0; i < n; i++) {
    const b = blob(g, new THREE.Vector3((rnd() - 0.5) * r * 1.1, r * 0.3 + rnd() * r * 0.25, (rnd() - 0.5) * r * 1.1),
      r * (0.5 + rnd() * 0.4), i % 2 ? mat : M.foliage, 0.7);
    b.rotation.y = rnd() * 3;
  }
  return g;
}

/** Garden rock — noise-displaced icosahedron */
export function makeRock(s = 0.6, seed = 5) {
  const rnd = mulberry32(seed * 53 + 29);
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    const n = 0.78 + rnd() * 0.0 + (Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 + seed * 2) * Math.sin(v.z * 3.7)) * 0.16;
    v.multiplyScalar(n);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const mat = M.basalt.clone();
  mat.color.setHSL(0.08, 0.03, 0.24 + rnd() * 0.1);
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(s * (0.9 + rnd() * 0.5), s * (0.55 + rnd() * 0.3), s * (0.8 + rnd() * 0.4));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Stepping stone slab */
export function makeSlab(w = 0.95, d = 0.75, seed = 6) {
  const rock = makeRock(0.5, seed);
  rock.material = M.basaltHoned.clone();
  rock.material.color.setHex(0x55534e);
  rock.scale.set(w, 0.12, d);
  return rock;
}
