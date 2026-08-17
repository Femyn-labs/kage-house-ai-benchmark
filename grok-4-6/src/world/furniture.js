import { Group, DoubleSide } from 'three'
import { box, cyl, sphere, group, mesh, GEO, makeLatheBowl } from '../core/kit.js'
import { LEVEL } from './layout.js'

const L1 = LEVEL.l1
const L2 = LEVEL.l2

function yOn(level, h) {
  return level + h
}

/** Sectional sofa: base, seat cushions, back cushions, arms. */
export function sofaSectional(parent, mats, x, y, z, rotY = 0, palette = 'linen') {
  const g = group(parent, x, y, z, 'sofa')
  g.rotation.y = rotY
  const fabric = mats[palette] || mats.linen
  // chaise + two-seat
  box(mats.walnut, g, 3.35, 0.12, 1.72, 0.15, 0.08, 0.05)
  // feet
  for (const [fx, fz] of [[-1.45, -0.7], [1.55, -0.7], [-1.45, 0.7], [1.55, 0.7], [0.1, -0.7], [0.1, 0.7]]) {
    box(mats.steel, g, 0.04, 0.08, 0.04, fx, 0.04, fz, { cast: false })
  }
  box(fabric, g, 2.05, 0.16, 0.92, -0.45, 0.22, 0.18)
  box(fabric, g, 1.15, 0.16, 1.55, 1.25, 0.22, -0.02)
  // back
  box(fabric, g, 2.05, 0.42, 0.22, -0.45, 0.46, -0.62)
  box(fabric, g, 0.22, 0.42, 1.55, 1.72, 0.46, -0.02)
  // loose back pillows
  box(fabric, g, 0.62, 0.38, 0.18, -1.05, 0.52, -0.48)
  box(fabric, g, 0.62, 0.38, 0.18, -0.35, 0.52, -0.48)
  box(fabric, g, 0.62, 0.38, 0.18, 0.35, 0.52, -0.48)
  box(mats.linenMoss, g, 0.18, 0.34, 0.42, 1.48, 0.5, -0.55)
  box(mats.linenClay, g, 0.28, 0.22, 0.28, -0.95, 0.38, 0.25)
  return g
}

export function loungeChair(parent, mats, x, y, z, rotY = 0, fabric = 'linenDark') {
  const g = group(parent, x, y, z, 'lounge')
  g.rotation.y = rotY
  const fab = mats[fabric] || mats.linenDark
  box(mats.walnut, g, 0.72, 0.05, 0.74, 0, 0.22, 0)
  for (const [fx, fz] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]) {
    cyl(mats.walnut, g, 0.018, 0.22, fx, 0.11, fz)
  }
  box(fab, g, 0.68, 0.1, 0.66, 0, 0.3, 0.02)
  box(fab, g, 0.68, 0.48, 0.1, 0, 0.54, -0.3)
  box(fab, g, 0.08, 0.22, 0.62, -0.32, 0.4, 0)
  box(fab, g, 0.08, 0.22, 0.62, 0.32, 0.4, 0)
  return g
}

export function sideTable(parent, mats, x, y, z) {
  const g = group(parent, x, y, z, 'side-table')
  cyl(mats.walnut, g, 0.18, 0.03, 0, 0.42, 0)
  cyl(mats.steel, g, 0.015, 0.4, 0, 0.2, 0)
  cyl(mats.walnut, g, 0.16, 0.02, 0, 0.02, 0)
  return g
}

export function coffeeTable(parent, mats, x, y, z, w = 1.55, d = 0.85) {
  const g = group(parent, x, y, z, 'coffee')
  box(mats.marble, g, w, 0.04, d, 0, 0.3, 0)
  box(mats.walnut, g, w - 0.12, 0.08, d - 0.12, 0, 0.24, 0)
  for (const [fx, fz] of [[-w * 0.4, -d * 0.35], [w * 0.4, -d * 0.35], [-w * 0.4, d * 0.35], [w * 0.4, d * 0.35]]) {
    box(mats.walnut, g, 0.05, 0.22, 0.05, fx, 0.11, fz)
  }
  return g
}

export function rug(parent, mats, x, y, z, w, d, mat) {
  return box(mat || mats.rug, parent, w, 0.02, d, x, y + 0.011, z, { cast: false, name: 'rug' })
}

export function floorLamp(parent, mats, x, y, z) {
  const g = group(parent, x, y, z, 'floor-lamp')
  cyl(mats.steel, g, 0.12, 0.03, 0, 0.015, 0)
  cyl(mats.steel, g, 0.014, 1.55, 0, 0.79, 0)
  const shade = cyl(mats.shade, g, 0.18, 0.28, 0, 1.62, 0, { cast: false })
  shade.scale.x = 1.15
  return g
}

export function pendant(parent, mats, x, y, z, drop = 0.7, r = 0.22) {
  const g = group(parent, x, y, z, 'pendant')
  cyl(mats.steel, g, 0.006, drop, 0, -drop * 0.5, 0, { cast: false })
  const shade = cyl(mats.shade, g, r, 0.16, 0, -drop, 0, { cast: false })
  sphere(mats.emissiveSoft, g, 0.05, 0, -drop + 0.02, 0, { cast: false })
  return g
}

export function linearPendant(parent, mats, x, y, z, len = 1.8) {
  const g = group(parent, x, y, z, 'linear-pendant')
  box(mats.steel, g, 0.02, 0.35, 0.02, -len * 0.4, -0.17, 0, { cast: false })
  box(mats.steel, g, 0.02, 0.35, 0.02, len * 0.4, -0.17, 0, { cast: false })
  box(mats.walnut, g, len, 0.04, 0.08, 0, -0.36, 0)
  box(mats.emissiveWarm, g, len - 0.08, 0.015, 0.04, 0, -0.385, 0, { cast: false })
  return g
}

export function diningTable(parent, mats, x, y, z) {
  const g = group(parent, x, y, z, 'dining-table')
  box(mats.hinokiSmooth, g, 2.55, 0.05, 1.05, 0, 0.74, 0)
  box(mats.walnut, g, 2.35, 0.04, 0.18, 0, 0.42, 0)
  box(mats.walnut, g, 0.08, 0.7, 0.7, -1.05, 0.35, 0)
  box(mats.walnut, g, 0.08, 0.7, 0.7, 1.05, 0.35, 0)
  return g
}

export function diningChair(parent, mats, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z, 'dchair')
  g.rotation.y = rotY
  box(mats.walnut, g, 0.46, 0.04, 0.46, 0, 0.45, 0)
  for (const [fx, fz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) {
    cyl(mats.walnut, g, 0.014, 0.45, fx, 0.225, fz)
  }
  box(mats.linen, g, 0.44, 0.04, 0.44, 0, 0.48, 0)
  box(mats.walnut, g, 0.44, 0.42, 0.04, 0, 0.68, -0.2)
  return g
}

export function sideboard(parent, mats, x, y, z, w = 2.2, rotY = 0) {
  const g = group(parent, x, y, z, 'sideboard')
  g.rotation.y = rotY
  box(mats.walnut, g, w, 0.62, 0.42, 0, 0.37, 0)
  box(mats.hinokiSmooth, g, w + 0.04, 0.03, 0.44, 0, 0.7, 0)
  const n = Math.max(2, Math.round(w / 0.55))
  for (let i = 0; i < n; i++) {
    const px = -w * 0.5 + (i + 0.5) * (w / n)
    box(mats.hinoki, g, w / n - 0.03, 0.5, 0.02, px, 0.36, 0.21)
    box(mats.bronze, g, 0.08, 0.012, 0.012, px, 0.36, 0.225)
  }
  return g
}

export function kitchenIsland(parent, mats, x, y, z) {
  const g = group(parent, x, y, z, 'island')
  box(mats.walnut, g, 3.15, 0.82, 1.05, 0, 0.43, 0)
  box(mats.marble, g, 3.28, 0.05, 1.18, 0, 0.86, 0)
  // waterfall ends
  box(mats.marble, g, 0.05, 0.88, 1.18, -1.615, 0.44, 0)
  box(mats.marble, g, 0.05, 0.88, 1.18, 1.615, 0.44, 0)
  // cabinet divisions
  for (let i = 0; i < 4; i++) {
    const px = -1.2 + i * 0.8
    box(mats.hinoki, g, 0.72, 0.62, 0.02, px, 0.38, 0.53)
    box(mats.bronze, g, 0.01, 0.18, 0.01, px + 0.28, 0.38, 0.545)
  }
  // cooktop
  box(mats.blackCeramic, g, 0.72, 0.02, 0.52, -0.55, 0.895, 0)
  for (const [ox, oz] of [[-0.16, -0.12], [0.16, -0.12], [-0.16, 0.12], [0.16, 0.12]]) {
    cyl(mats.steelSoft, g, 0.08, 0.01, -0.55 + ox, 0.905, oz, { cast: false })
  }
  // sink
  box(mats.steelSoft, g, 0.48, 0.08, 0.36, 0.85, 0.84, 0)
  cyl(mats.chrome, g, 0.012, 0.22, 0.85, 1.02, -0.14)
  box(mats.chrome, g, 0.14, 0.02, 0.02, 0.85, 1.12, -0.06)
  return g
}

export function kitchenPerimeter(parent, mats, x0, z0, along = 'x', len = 4.2) {
  const g = group(parent, x0, 0, z0, 'kitch-perim')
  if (along === 'z') g.rotation.y = Math.PI * 0.5
  box(mats.walnut, g, len, 0.82, 0.62, 0, 0.43, 0)
  box(mats.stoneHoned, g, len + 0.04, 0.04, 0.66, 0, 0.86, 0)
  const n = Math.round(len / 0.5)
  for (let i = 0; i < n; i++) {
    const px = -len * 0.5 + (i + 0.5) * (len / n)
    box(mats.hinoki, g, len / n - 0.025, 0.7, 0.018, px, 0.4, 0.31)
  }
  // upper cabs
  box(mats.walnut, g, len, 0.72, 0.36, 0, 2.45, -0.08)
  box(mats.emissiveSoft, g, len - 0.1, 0.015, 0.04, 0, 2.06, 0.12, { cast: false })
  return g
}

export function tallCabinet(parent, mats, x, y, z, w = 0.7, h = 2.35, d = 0.58, rotY = 0) {
  const g = group(parent, x, y, z, 'tall-cab')
  g.rotation.y = rotY
  box(mats.walnut, g, w, h, d, 0, h * 0.5, 0)
  box(mats.hinoki, g, w - 0.04, h * 0.46, 0.02, 0, h * 0.28, d * 0.5)
  box(mats.hinoki, g, w - 0.04, h * 0.46, 0.02, 0, h * 0.76, d * 0.5)
  box(mats.bronze, g, 0.01, 0.16, 0.01, w * 0.32, h * 0.28, d * 0.5 + 0.01)
  box(mats.bronze, g, 0.01, 0.16, 0.01, w * 0.32, h * 0.76, d * 0.5 + 0.01)
  return g
}

export function barStool(parent, mats, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z, 'stool')
  g.rotation.y = rotY
  cyl(mats.walnut, g, 0.16, 0.04, 0, 0.68, 0)
  box(mats.linen, g, 0.32, 0.04, 0.32, 0, 0.72, 0)
  cyl(mats.steel, g, 0.014, 0.66, 0, 0.33, 0)
  cyl(mats.steel, g, 0.14, 0.02, 0, 0.02, 0)
  return g
}

export function platformBed(parent, mats, x, y, z, rotY = 0, { w = 1.92, d = 2.12, accent = 'linen' } = {}) {
  const g = group(parent, x, y, z, 'bed')
  g.rotation.y = rotY
  const fab = mats[accent] || mats.linen
  box(mats.walnut, g, w + 0.16, 0.16, d + 0.08, 0, 0.14, 0)
  box(mats.linen, g, w, 0.18, d, 0, 0.3, 0.02)
  // duvet
  box(fab, g, w - 0.08, 0.1, d * 0.72, 0, 0.42, 0.18)
  // folded throw
  box(mats.linenMoss, g, w - 0.2, 0.06, 0.32, 0, 0.48, 0.55)
  // pillows
  box(mats.linen, g, 0.58, 0.16, 0.38, -0.38, 0.46, -d * 0.38)
  box(mats.linen, g, 0.58, 0.16, 0.38, 0.38, 0.46, -d * 0.38)
  box(fab, g, 0.42, 0.12, 0.28, -0.38, 0.54, -d * 0.34)
  box(fab, g, 0.42, 0.12, 0.28, 0.38, 0.54, -d * 0.34)
  // headboard
  box(mats.walnut, g, w + 0.2, 0.85, 0.07, 0, 0.62, -d * 0.5 - 0.02)
  box(fab, g, w - 0.1, 0.55, 0.04, 0, 0.58, -d * 0.5 + 0.03)
  return g
}

export function nightstand(parent, mats, x, y, z) {
  const g = group(parent, x, y, z, 'night')
  box(mats.walnut, g, 0.46, 0.42, 0.38, 0, 0.27, 0)
  box(mats.hinoki, g, 0.42, 0.14, 0.02, 0, 0.22, 0.19)
  box(mats.hinoki, g, 0.42, 0.14, 0.02, 0, 0.38, 0.19)
  box(mats.bronze, g, 0.06, 0.01, 0.01, 0, 0.22, 0.2)
  return g
}

export function bedsideLamp(parent, mats, x, y, z) {
  const g = group(parent, x, y, z, 'blamp')
  cyl(mats.bronze, g, 0.06, 0.02, 0, 0.01, 0)
  cyl(mats.bronze, g, 0.01, 0.22, 0, 0.13, 0)
  cyl(mats.shade, g, 0.1, 0.12, 0, 0.28, 0, { cast: false })
  return g
}

export function wardrobe(parent, mats, x, y, z, w = 2.2, rotY = 0) {
  const g = group(parent, x, y, z, 'wardrobe')
  g.rotation.y = rotY
  box(mats.walnut, g, w, 2.25, 0.62, 0, 1.125, 0)
  const n = Math.max(2, Math.round(w / 0.7))
  for (let i = 0; i < n; i++) {
    const px = -w * 0.5 + (i + 0.5) * (w / n)
    box(mats.hinoki, g, w / n - 0.03, 2.12, 0.02, px, 1.12, 0.31)
    box(mats.bronze, g, 0.01, 0.22, 0.01, px + (w / n) * 0.28, 1.12, 0.325)
  }
  box(mats.emissiveSoft, g, w - 0.1, 0.012, 0.04, 0, 2.2, 0.2, { cast: false })
  return g
}

export function bench(parent, mats, x, y, z, w = 1.2, rotY = 0) {
  const g = group(parent, x, y, z, 'bench')
  g.rotation.y = rotY
  box(mats.hinokiSmooth, g, w, 0.06, 0.38, 0, 0.4, 0)
  box(mats.linen, g, w - 0.04, 0.04, 0.34, 0, 0.45, 0)
  box(mats.walnut, g, 0.05, 0.38, 0.34, -w * 0.42, 0.19, 0)
  box(mats.walnut, g, 0.05, 0.38, 0.34, w * 0.42, 0.19, 0)
  return g
}

export function armchair(parent, mats, x, y, z, rotY = 0, fabric = 'linenClay') {
  const g = group(parent, x, y, z, 'armchair')
  g.rotation.y = rotY
  const fab = mats[fabric] || mats.linenClay
  box(mats.walnut, g, 0.78, 0.08, 0.74, 0, 0.18, 0)
  box(fab, g, 0.7, 0.14, 0.62, 0, 0.3, 0.04)
  box(fab, g, 0.7, 0.46, 0.14, 0, 0.54, -0.28)
  box(fab, g, 0.1, 0.28, 0.62, -0.34, 0.42, 0.02)
  box(fab, g, 0.1, 0.28, 0.62, 0.34, 0.42, 0.02)
  return g
}

export function lowTeaTable(parent, mats, x, y, z) {
  const g = group(parent, x, y, z, 'tea-table')
  box(mats.hinokiSmooth, g, 0.95, 0.035, 0.95, 0, 0.28, 0)
  for (const [fx, fz] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]]) {
    box(mats.walnut, g, 0.035, 0.26, 0.035, fx, 0.13, fz)
  }
  return g
}

export function zabuton(parent, mats, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z, 'zabuton')
  g.rotation.y = rotY
  box(mats.linenDark, g, 0.52, 0.07, 0.52, 0, 0.045, 0)
  return g
}

export function tokonoma(parent, mats, x, y, z, w = 1.7, rotY = 0) {
  const g = group(parent, x, y, z, 'tokonoma')
  g.rotation.y = rotY
  box(mats.walnut, g, w, 0.04, 0.42, 0, 0.08, 0)
  box(mats.plasterWarm, g, w, 2.1, 0.04, 0, 1.15, -0.2)
  box(mats.hinoki, g, 0.04, 2.1, 0.42, -w * 0.5, 1.15, 0)
  box(mats.hinoki, g, 0.04, 2.1, 0.42, w * 0.5, 1.15, 0)
  // hanging scroll
  box(mats.art[0], g, 0.42, 1.05, 0.015, -0.25, 1.35, -0.17)
  box(mats.walnut, g, 0.44, 0.03, 0.02, -0.25, 1.88, -0.17)
  // ikebana
  makeLatheBowl(mats.basalt, g, 0.38, 0.12, 0.05, 0.7)
  cyl(mats.leafPine, g, 0.01, 0.38, 0.4, 0.38, 0.05, { cast: false })
  cyl(mats.leafMaple, g, 0.008, 0.22, 0.36, 0.28, 0.08, { rx: 0.4, cast: false })
  return g
}

export function vanity(parent, mats, x, y, z, w = 1.7, double = false, rotY = 0) {
  const g = group(parent, x, y, z, 'vanity')
  g.rotation.y = rotY
  box(mats.walnut, g, w, 0.62, 0.52, 0, 0.35, 0)
  box(mats.stoneHoned, g, w + 0.04, 0.04, 0.56, 0, 0.68, 0)
  const basins = double ? [-w * 0.25, w * 0.25] : [0]
  for (const bx of basins) {
    box(mats.whiteCeramic, g, 0.46, 0.06, 0.34, bx, 0.66, 0.02)
    cyl(mats.chrome, g, 0.012, 0.18, bx, 0.84, -0.16)
    box(mats.chrome, g, 0.12, 0.015, 0.015, bx, 0.92, -0.08)
  }
  // mirror
  box(mats.steel, g, w - 0.1, 0.9, 0.03, 0, 1.55, -0.24)
  box(mats.chrome, g, w - 0.16, 0.84, 0.01, 0, 1.55, -0.22)
  box(mats.emissiveSoft, g, w - 0.2, 0.015, 0.03, 0, 2.02, -0.2, { cast: false })
  return g
}

export function toilet(parent, mats, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z, 'toilet')
  g.rotation.y = rotY
  box(mats.whiteCeramic, g, 0.38, 0.4, 0.52, 0, 0.22, 0.04)
  box(mats.whiteCeramic, g, 0.36, 0.42, 0.16, 0, 0.55, -0.2)
  box(mats.whiteCeramic, g, 0.34, 0.04, 0.42, 0, 0.43, 0.06)
  return g
}

export function shower(parent, mats, x, y, z, w = 1.35, d = 1.45, rotY = 0) {
  const g = group(parent, x, y, z, 'shower')
  g.rotation.y = rotY
  box(mats.basalt, g, w, 0.04, d, 0, 0.02, 0, { cast: false })
  box(mats.glassClear, g, 0.02, 2.05, d - 0.1, w * 0.5 - 0.02, 1.05, 0.05, { cast: false })
  box(mats.steel, g, 0.02, 2.05, 0.02, w * 0.5 - 0.02, 1.05, d * 0.5 - 0.05)
  cyl(mats.chrome, g, 0.012, 0.35, 0, 1.95, -d * 0.4)
  cyl(mats.chrome, g, 0.09, 0.03, 0, 1.78, -d * 0.28, { rx: Math.PI * 0.5 })
  box(mats.stoneHoned, g, 0.28, 0.04, 0.12, 0.35, 1.05, -d * 0.42)
  return g
}

export function soakingTub(parent, mats, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z, 'tub')
  g.rotation.y = rotY
  // hinoki ofuro
  box(mats.hinokiSmooth, g, 1.55, 0.62, 0.78, 0, 0.33, 0)
  box(mats.hinoki, g, 1.38, 0.08, 0.62, 0, 0.58, 0)
  box(mats.water, g, 1.32, 0.04, 0.56, 0, 0.56, 0, { cast: false })
  // stave suggestion
  for (let i = 0; i < 8; i++) {
    const px = -0.7 + i * 0.2
    box(mats.hinoki, g, 0.015, 0.58, 0.78, px, 0.31, 0.005, { cast: false })
  }
  box(mats.bronze, g, 1.58, 0.03, 0.03, 0, 0.22, 0.4)
  box(mats.bronze, g, 1.58, 0.03, 0.03, 0, 0.22, -0.4)
  cyl(mats.chrome, g, 0.015, 0.18, 0.55, 0.78, -0.28)
  return g
}

export function artwork(parent, mats, x, y, z, w = 1.1, h = 0.75, rotY = 0, idx = 0) {
  const g = group(parent, x, y, z, 'art')
  g.rotation.y = rotY
  box(mats.walnut, g, w + 0.05, h + 0.05, 0.03, 0, 0, 0)
  box(mats.art[idx % mats.art.length], g, w, h, 0.012, 0, 0, 0.016, { cast: false })
  return g
}

export function plantPot(parent, mats, x, y, z, scale = 1, leaf = 'maple') {
  const g = group(parent, x, y, z, 'plant')
  cyl(mats.basalt, g, 0.16 * scale, 0.22 * scale, 0, 0.11 * scale, 0)
  cyl(mats.soil, g, 0.13 * scale, 0.04 * scale, 0, 0.2 * scale, 0, { cast: false })
  const mat = leaf === 'pine' ? mats.leafPine : leaf === 'bamboo' ? mats.leafBamboo : mats.leafMaple
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2
    const m = mesh(GEO.sphere, mat, g, Math.cos(a) * 0.12 * scale, (0.42 + (i % 3) * 0.08) * scale, Math.sin(a) * 0.12 * scale, 0.22 * scale, 0.16 * scale, 0.18 * scale, { cast: false })
    m.rotation.z = Math.cos(a) * 0.4
  }
  cyl(mats.bark, g, 0.02 * scale, 0.28 * scale, 0, 0.32 * scale, 0)
  return g
}

export function bookStack(parent, mats, x, y, z) {
  const g = group(parent, x, y, z)
  box(mats.linenInk, g, 0.18, 0.025, 0.13, 0, 0.013, 0)
  box(mats.linenClay, g, 0.16, 0.02, 0.12, 0.01, 0.036, 0.01)
  box(mats.linenMoss, g, 0.17, 0.018, 0.11, -0.01, 0.055, 0)
  return g
}

export function vase(parent, mats, x, y, z, s = 1) {
  const g = group(parent, x, y, z)
  cyl(mats.basalt, g, 0.05 * s, 0.16 * s, 0, 0.08 * s, 0)
  cyl(mats.basalt, g, 0.03 * s, 0.06 * s, 0, 0.17 * s, 0)
  return g
}

export function fireplaceWall(parent, mats, x, y, z, w = 4.4, h = 2.6, rotY = 0) {
  const g = group(parent, x, y, z, 'hearth')
  g.rotation.y = rotY
  box(mats.basalt, g, w, h, 0.22, 0, h * 0.5, 0)
  // recessed niche
  box(mats.blackCeramic, g, 1.35, 0.55, 0.08, 0, 0.55, 0.08)
  box(mats.steel, g, 1.4, 0.03, 0.24, 0, 0.84, 0.02)
  // shelves
  for (let i = 0; i < 4; i++) {
    const px = -w * 0.5 + 0.45 + (i % 2) * (w - 0.9)
    const py = 1.15 + Math.floor(i / 2) * 0.55
    box(mats.hinoki, g, 0.7, 0.03, 0.2, px * 0.35, py, 0.08)
  }
  bookStack(g, mats, -1.45, 1.16, 0.08)
  vase(g, mats, 1.4, 1.18, 0.08, 0.9)
  artwork(g, mats, 0, 1.7, 0.13, 1.15, 0.7, 0, 2)
  return g
}

export function genkanCabinet(parent, mats, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z, 'getabako')
  g.rotation.y = rotY
  box(mats.walnut, g, 2.05, 0.92, 0.42, 0, 0.5, 0)
  for (let i = 0; i < 4; i++) {
    box(mats.hinoki, g, 0.46, 0.78, 0.02, -0.75 + i * 0.5, 0.48, 0.21)
    box(mats.bronze, g, 0.07, 0.01, 0.01, -0.75 + i * 0.5, 0.48, 0.225)
  }
  box(mats.hinokiSmooth, g, 2.1, 0.03, 0.44, 0, 0.98, 0)
  return g
}

export function desk(parent, mats, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z, 'desk')
  g.rotation.y = rotY
  box(mats.hinokiSmooth, g, 1.35, 0.04, 0.62, 0, 0.74, 0)
  box(mats.walnut, g, 0.42, 0.55, 0.58, -0.44, 0.3, 0)
  box(mats.walnut, g, 0.06, 0.7, 0.58, 0.62, 0.35, 0)
  return g
}

export function dresser(parent, mats, x, y, z, w = 1.2, rotY = 0) {
  const g = group(parent, x, y, z, 'dresser')
  g.rotation.y = rotY
  box(mats.walnut, g, w, 0.78, 0.46, 0, 0.43, 0)
  for (let r = 0; r < 3; r++) {
    box(mats.hinoki, g, w - 0.08, 0.2, 0.02, 0, 0.2 + r * 0.22, 0.23)
    box(mats.bronze, g, 0.08, 0.01, 0.01, 0, 0.2 + r * 0.22, 0.245)
  }
  return g
}

export function outdoorLounge(parent, mats, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z, 'out-lounge')
  g.rotation.y = rotY
  box(mats.walnut, g, 2.4, 0.28, 2.4, 0, 0.16, 0)
  box(mats.linen, g, 0.85, 0.12, 2.15, -0.65, 0.36, 0)
  box(mats.linen, g, 0.85, 0.12, 2.15, 0.65, 0.36, 0)
  box(mats.linenDark, g, 0.85, 0.28, 0.18, -0.65, 0.5, -0.95)
  box(mats.linenDark, g, 0.85, 0.28, 0.18, 0.65, 0.5, -0.95)
  return g
}

export function firePit(parent, mats, x, y, z) {
  const g = group(parent, x, y, z, 'fire')
  cyl(mats.basalt, g, 0.55, 0.28, 0, 0.14, 0)
  cyl(mats.steel, g, 0.42, 0.08, 0, 0.26, 0)
  cyl(mats.blackCeramic, g, 0.32, 0.04, 0, 0.28, 0)
  sphere(mats.emissiveWarm, g, 0.12, 0, 0.42, 0, { cast: false })
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    box(mats.basalt, g, 0.08, 0.05, 0.18, Math.cos(a) * 0.18, 0.32, Math.sin(a) * 0.18, { ry: -a })
  }
  return g
}

export function dressingIsland(parent, mats, x, y, z) {
  const g = group(parent, x, y, z, 'dress-island')
  box(mats.walnut, g, 1.15, 0.85, 0.55, 0, 0.45, 0)
  box(mats.marble, g, 1.2, 0.03, 0.58, 0, 0.89, 0)
  for (let i = 0; i < 3; i++) {
    box(mats.hinoki, g, 1.05, 0.2, 0.02, 0, 0.22 + i * 0.22, 0.28)
    box(mats.bronze, g, 0.08, 0.01, 0.01, 0, 0.22 + i * 0.22, 0.295)
  }
  return g
}

export function andon(parent, mats, x, y, z) {
  const g = group(parent, x, y, z, 'andon')
  box(mats.walnut, g, 0.22, 0.03, 0.22, 0, 0.015, 0)
  box(mats.walnut, g, 0.22, 0.03, 0.22, 0, 0.42, 0)
  for (const [ox, oz] of [[-0.09, -0.09], [0.09, -0.09], [-0.09, 0.09], [0.09, 0.09]]) {
    box(mats.walnut, g, 0.02, 0.4, 0.02, ox, 0.21, oz)
  }
  box(mats.paper, g, 0.18, 0.34, 0.18, 0, 0.21, 0, { cast: false })
  box(mats.emissiveSoft, g, 0.1, 0.16, 0.1, 0, 0.21, 0, { cast: false })
  return g
}

export function hangingRail(parent, mats, x, y, z, w = 1.6) {
  const g = group(parent, x, y, z)
  box(mats.walnut, g, w, 2.2, 0.5, 0, 1.1, 0)
  // open hanging void
  box(mats.plaster, g, w - 0.08, 1.35, 0.02, 0, 1.4, -0.22)
  cyl(mats.steel, g, 0.012, w - 0.2, 0, 1.85, 0.05, { rz: Math.PI * 0.5 })
  for (let i = 0; i < 6; i++) {
    box(mats.linenInk, g, 0.04, 0.7, 0.22, -0.55 + i * 0.22, 1.4, 0.05, { cast: false })
  }
  for (let i = 0; i < 4; i++) {
    box(mats.hinoki, g, w - 0.12, 0.12, 0.42, 0, 0.22 + i * 0.16, 0)
  }
  box(mats.emissiveSoft, g, w - 0.15, 0.012, 0.04, 0, 2.12, 0.1, { cast: false })
  return g
}
