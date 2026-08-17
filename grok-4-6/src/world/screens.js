import { Group, InstancedMesh, Matrix4, Euler, Quaternion, Vector3 } from 'three'
import { box, group, mesh, GEO } from '../core/kit.js'

const _m = new Matrix4()
const _p = new Vector3()
const _q = new Quaternion()
const _s = new Vector3()
const _e = new Euler()

/** Contemporary shoji: timber lattice + rice-paper panes. */
export function createShoji(parent, mats, w, h, x, y, z, { cols = 3, rows = 4, along = 'x', kumiko = false } = {}) {
  const g = group(parent, x, y, z, 'shoji')
  if (along === 'z') g.rotation.y = Math.PI * 0.5
  const t = 0.036
  const d = 0.046
  box(mats.hinokiSmooth, g, w, t, d, 0, h * 0.5 - t * 0.5, 0)
  box(mats.hinokiSmooth, g, w, t, d, 0, -h * 0.5 + t * 0.5, 0)
  box(mats.hinokiSmooth, g, t, h, d, -w * 0.5 + t * 0.5, 0, 0)
  box(mats.hinokiSmooth, g, t, h, d, w * 0.5 - t * 0.5, 0, 0)
  const innerW = w - t * 2
  const innerH = h - t * 2
  for (let c = 1; c < cols; c++) {
    box(mats.hinokiSmooth, g, t * 0.7, innerH, d * 0.8, -w * 0.5 + t + (innerW * c) / cols, 0, 0)
  }
  for (let r = 1; r < rows; r++) {
    box(mats.hinokiSmooth, g, innerW, t * 0.7, d * 0.8, 0, -h * 0.5 + t + (innerH * r) / rows, 0)
  }
  const paper = box(mats.paper, g, innerW - 0.01, innerH - 0.01, 0.008, 0, 0, -0.004, {
    cast: false,
    receive: false,
  })
  paper.renderOrder = 1
  if (kumiko) addKumikoLattice(g, mats, innerW * 0.92, innerH * 0.92, 0.012)
  return g
}

/** Asanoha-inspired diamond lattice, instanced. */
export function addKumikoLattice(parent, mats, w, h, z = 0) {
  const g = group(parent, 0, 0, z, 'kumiko')
  const cell = 0.16
  const cols = Math.max(3, Math.round(w / cell))
  const rows = Math.max(3, Math.round(h / cell))
  const cw = w / cols
  const ch = h / rows
  const barW = 0.01
  const barD = 0.012
  const count = cols * rows * 4 + (cols + 1) * (rows + 1)
  const inst = new InstancedMesh(GEO.box, mats.hinokiSmooth, count)
  inst.castShadow = false
  inst.receiveShadow = false
  let i = 0
  const place = (x, y, sx, sy, rotZ = 0) => {
    _p.set(x, y, 0)
    _e.set(0, 0, rotZ)
    _q.setFromEuler(_e)
    _s.set(sx, sy, barD)
    _m.compose(_p, _q, _s)
    inst.setMatrixAt(i++, _m)
  }
  const x0 = -w * 0.5
  const y0 = -h * 0.5
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      // skip some to stay under count; grid dots not needed
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = x0 + (c + 0.5) * cw
      const cy = y0 + (r + 0.5) * ch
      const diag = Math.hypot(cw, ch) * 0.52
      place(cx, cy, diag, barW, Math.PI * 0.25)
      place(cx, cy, diag, barW, -Math.PI * 0.25)
      place(cx, cy, cw * 0.7, barW, 0)
      place(cx, cy, barW, ch * 0.7, 0)
    }
  }
  inst.count = i
  inst.instanceMatrix.needsUpdate = true
  g.add(inst)
  return g
}

/** Freestanding architectural screen / ranma. */
export function createKumikoScreen(parent, mats, w, h, x, y, z, along = 'x') {
  const g = group(parent, x, y, z, 'kumiko-screen')
  if (along === 'z') g.rotation.y = Math.PI * 0.5
  const frame = 0.05
  box(mats.walnut, g, w, frame, 0.06, 0, h * 0.5 - frame * 0.5, 0)
  box(mats.walnut, g, w, frame, 0.06, 0, -h * 0.5 + frame * 0.5, 0)
  box(mats.walnut, g, frame, h, 0.06, -w * 0.5 + frame * 0.5, 0, 0)
  box(mats.walnut, g, frame, h, 0.06, w * 0.5 - frame * 0.5, 0, 0)
  addKumikoLattice(g, mats, w - frame * 2.2, h - frame * 2.2, 0)
  return g
}

export function createSlattedScreen(parent, mats, w, h, x, y, z, along = 'x', gap = 0.07) {
  const g = group(parent, x, y, z, 'slats')
  if (along === 'z') g.rotation.y = Math.PI * 0.5
  const slat = 0.028
  const n = Math.max(3, Math.floor(w / (slat + gap)))
  const span = n * slat + (n - 1) * gap
  const x0 = -span * 0.5 + slat * 0.5
  for (let i = 0; i < n; i++) {
    box(mats.yakisugi, g, slat, h, 0.04, x0 + i * (slat + gap), 0, 0, { cast: true })
  }
  box(mats.steel, g, span + 0.04, 0.03, 0.05, 0, h * 0.5 - 0.02, 0)
  box(mats.steel, g, span + 0.04, 0.03, 0.05, 0, -h * 0.5 + 0.02, 0)
  return g
}
