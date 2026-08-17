import {
  Group,
  InstancedMesh,
  Matrix4,
  Euler,
  Quaternion,
  Vector3,
  Color,
} from 'three'
import { box, cyl, mesh, group, GEO, leafCardGeo } from '../core/kit.js'
import { mulberry32 } from '../core/math.js'

const _m = new Matrix4()
const _p = new Vector3()
const _q = new Quaternion()
const _s = new Vector3()
const _e = new Euler()

const leafGeo = leafCardGeo()

function place(inst, i, x, y, z, sx, sy, sz, rx, ry, rz) {
  _p.set(x, y, z)
  _e.set(rx, ry, rz)
  _q.setFromEuler(_e)
  _s.set(sx, sy, sz)
  _m.compose(_p, _q, _s)
  inst.setMatrixAt(i, _m)
}

/** Japanese maple: forked trunk, layered fan branches, warm foliage cards. */
export function mapleTree(parent, mats, x, y, z, scale = 1, seed = 1) {
  const rng = mulberry32(seed * 997)
  const g = group(parent, x, y, z, 'maple')
  const h = 3.6 * scale
  cyl(mats.bark, g, 0.09 * scale, h * 0.45, 0, h * 0.22, 0)
  // primary forks
  const forks = 4 + Math.floor(rng() * 2)
  const foliage = []
  for (let i = 0; i < forks; i++) {
    const a = (i / forks) * Math.PI * 2 + rng() * 0.4
    const lean = 0.45 + rng() * 0.35
    const bh = h * (0.38 + rng() * 0.12)
    const bl = h * (0.45 + rng() * 0.25)
    const br = group(g, 0, bh, 0)
    br.rotation.y = a
    br.rotation.z = lean
    cyl(mats.bark, br, 0.035 * scale, bl, 0, bl * 0.5, 0)
    const twigs = 3 + Math.floor(rng() * 3)
    for (let t = 0; t < twigs; t++) {
      const th = bl * (0.4 + t * 0.18)
      const tw = group(br, 0, th, 0)
      tw.rotation.z = -0.5 + rng() * 0.4
      tw.rotation.y = rng() * Math.PI
      const tl = bl * (0.28 + rng() * 0.2)
      cyl(mats.bark, tw, 0.016 * scale, tl, 0, tl * 0.5, 0)
      foliage.push({
        x: Math.cos(a) * Math.sin(lean) * th * 0.7,
        y: bh + Math.cos(lean) * th + tl * 0.4,
        z: Math.sin(a) * Math.sin(lean) * th * 0.7,
        s: (0.7 + rng() * 0.6) * scale,
        r: rng() * Math.PI,
      })
    }
    foliage.push({
      x: Math.cos(a) * 0.55 * scale,
      y: bh + bl * 0.55,
      z: Math.sin(a) * 0.55 * scale,
      s: (1.1 + rng() * 0.5) * scale,
      r: a,
    })
  }
  const count = foliage.length * 7
  const inst = new InstancedMesh(leafGeo, rng() > 0.45 ? mats.leafMaple : mats.leafMapleDeep, count)
  inst.castShadow = true
  inst.receiveShadow = false
  let idx = 0
  for (const f of foliage) {
    for (let k = 0; k < 7; k++) {
      const ox = (rng() - 0.5) * 0.7 * f.s
      const oy = (rng() - 0.35) * 0.45 * f.s
      const oz = (rng() - 0.5) * 0.7 * f.s
      place(
        inst, idx++,
        f.x + ox, f.y + oy, f.z + oz,
        1.6 * f.s, 1.6 * f.s, 1.6 * f.s,
        rng() * 0.8, f.r + rng(), rng() * 0.5,
      )
    }
  }
  inst.count = idx
  inst.instanceMatrix.needsUpdate = true
  g.add(inst)
  return g
}

/** Sculptural pine: irregular plates of needles. */
export function pineTree(parent, mats, x, y, z, scale = 1, seed = 2) {
  const rng = mulberry32(seed * 131)
  const g = group(parent, x, y, z, 'pine')
  const h = 5.2 * scale
  cyl(mats.barkDark, g, 0.1 * scale, h, 0, h * 0.5, 0)
  const layers = 6
  const count = layers * 10
  const inst = new InstancedMesh(GEO.sphere, mats.leafPine, count)
  inst.castShadow = true
  let i = 0
  for (let L = 0; L < layers; L++) {
    const yy = h * (0.28 + L * 0.12)
    const rad = (1.15 - L * 0.12) * scale * (0.7 + rng() * 0.25)
    const n = 8
    for (let k = 0; k < n; k++) {
      if (i >= count) break
      const a = (k / n) * Math.PI * 2 + rng() * 0.3 + L
      place(
        inst, i++,
        Math.cos(a) * rad, yy + (rng() - 0.5) * 0.15, Math.sin(a) * rad * 0.85,
        0.7 * scale + rng() * 0.25, 0.18 * scale, 0.55 * scale + rng() * 0.2,
        0.15, a, 0.1,
      )
    }
  }
  inst.count = i
  inst.instanceMatrix.needsUpdate = true
  g.add(inst)
  return g
}

export function bambooGrove(parent, mats, x, z, w, d, count = 70, seed = 4) {
  const rng = mulberry32(seed * 17)
  const g = group(parent, x, 0, z, 'bamboo')
  const culms = new InstancedMesh(GEO.cyl, mats.bambooCulm, count)
  const leaves = new InstancedMesh(leafGeo, mats.leafBamboo, count * 5)
  culms.castShadow = true
  leaves.castShadow = false
  let li = 0
  for (let i = 0; i < count; i++) {
    const px = (rng() - 0.5) * w
    const pz = (rng() - 0.5) * d
    const h = 3.2 + rng() * 2.4
    const r = 0.028 + rng() * 0.02
    place(culms, i, px, h * 0.5, pz, r * 2, h, r * 2, 0.02 * (rng() - 0.5), 0, 0.03 * (rng() - 0.5))
    for (let k = 0; k < 5; k++) {
      const yy = h * (0.45 + rng() * 0.5)
      place(
        leaves, li++,
        px + (rng() - 0.5) * 0.35, yy, pz + (rng() - 0.5) * 0.35,
        1.4, 1.1, 1,
        0.6, rng() * Math.PI, 0.4,
      )
    }
  }
  culms.instanceMatrix.needsUpdate = true
  leaves.count = li
  leaves.instanceMatrix.needsUpdate = true
  g.add(culms)
  g.add(leaves)
  return g
}

export function grassField(parent, mats, x, z, w, d, count = 280, seed = 8) {
  const rng = mulberry32(seed * 23)
  const g = group(parent, x, 0, z, 'grasses')
  const inst = new InstancedMesh(GEO.plane, mats.grassBlade, count)
  inst.castShadow = false
  for (let i = 0; i < count; i++) {
    const px = (rng() - 0.5) * w
    const pz = (rng() - 0.5) * d
    const h = 0.18 + rng() * 0.35
    place(inst, i, px, h * 0.5, pz, 0.08 + rng() * 0.06, h, 1, 0, rng() * Math.PI, 0.15)
  }
  inst.instanceMatrix.needsUpdate = true
  g.add(inst)
  return g
}

export function shrub(parent, mats, x, y, z, scale = 1, seed = 3) {
  const rng = mulberry32(seed * 41)
  const g = group(parent, x, y, z, 'shrub')
  cyl(mats.bark, g, 0.03 * scale, 0.22 * scale, 0, 0.11 * scale, 0)
  const n = 8
  const inst = new InstancedMesh(GEO.sphere, mats.leafPine, n)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    place(
      inst, i,
      Math.cos(a) * 0.18 * scale, 0.28 * scale + rng() * 0.12, Math.sin(a) * 0.16 * scale,
      0.28 * scale, 0.2 * scale, 0.24 * scale,
      0, a, 0,
    )
  }
  inst.instanceMatrix.needsUpdate = true
  g.add(inst)
  return g
}

export function boulder(parent, mats, x, y, z, sx, sy, sz, rotY = 0) {
  const m = mesh(GEO.sphere, mats.basalt, parent, x, y, z, sx, sy, sz, { ry: rotY })
  m.scale.set(sx, sy, sz)
  return m
}
