import { box, cyl, slab, group, mesh, GEO } from '../core/kit.js'
import { LEVEL, EXTERIOR, ROOMS, SITE } from './layout.js'
import { createWaterSurface } from './water.js'
import { mapleTree, pineTree, bambooGrove, grassField, shrub, boulder } from './plants.js'
import { outdoorLounge, firePit, bench } from './furniture.js'

export function buildLandscape(root, mats) {
  const g = group(root, 0, 0, 0, 'landscape')
  buildGround(g, mats)
  buildPerimeter(g, mats)
  buildArrival(g, mats)
  buildCourtyard(g, mats)
  buildPoolTerrace(g, mats)
  buildPlanting(g, mats)
  return g
}

function buildGround(g, mats) {
  // Site lawn / soil
  slab(mats.lawn, g, SITE.x, SITE.z, SITE.w, SITE.d, -0.04, 0.08, { cast: false, name: 'site' })
  // darker garden beds
  slab(mats.moss, g, -24.5, 8.5, 22, 11, -0.01, 0.04, { cast: false })
  slab(mats.moss, g, 8, 8.5, 16.5, 11, -0.01, 0.04, { cast: false })
}

function buildPerimeter(g, mats) {
  // Boundary wall — yakisugi + concrete base, with gate opening on north
  const h = 2.15
  const y = 0
  // North wall split around gate
  box(mats.yakisugi, g, 20.4, h, 0.22, -14.3, h * 0.5, -19.55)
  box(mats.yakisugi, g, 17.6, h, 0.22, 15.7, h * 0.5, -19.55)
  box(mats.concrete, g, 20.4, 0.28, 0.26, -14.3, 0.14, -19.55)
  box(mats.concrete, g, 17.6, 0.28, 0.26, 15.7, 0.14, -19.55)
  // East / west / south
  box(mats.yakisugi, g, 0.22, h, 39.4, -24.85, h * 0.5, 0)
  box(mats.yakisugi, g, 0.22, h, 39.4, 24.85, h * 0.5, 0)
  box(mats.yakisugi, g, 50, h * 0.55, 0.22, 0, h * 0.28, 19.75)

  // Gate
  const gate = group(g, 0, 0, -19.55, 'gate')
  box(mats.steel, g, 0.1, 2.45, 0.1, -3.15, 1.22, -19.55)
  box(mats.steel, g, 0.1, 2.45, 0.1, 3.15, 1.22, -19.55)
  box(mats.steel, g, 6.5, 0.08, 0.1, 0, 2.48, -19.55)
  // sliding-style leaves, slightly open
  box(mats.yakisugi, g, 2.55, 1.85, 0.08, -1.55, 1.05, -19.4)
  box(mats.yakisugi, g, 2.55, 1.85, 0.08, 1.85, 1.05, -19.7)
  for (let i = 0; i < 6; i++) {
    box(mats.hinoki, g, 0.03, 1.7, 0.02, -2.4 + i * 0.35, 1.05, -19.34, { cast: false })
    box(mats.hinoki, g, 0.03, 1.7, 0.02, 1.05 + i * 0.35, 1.05, -19.64, { cast: false })
  }
}

function buildArrival(g, mats) {
  // Stone path of large slabs, irregular
  const slabs = [
    [0.0, -18.4, 1.15, 0.95],
    [0.15, -17.2, 1.25, 0.85],
    [-0.1, -16.05, 1.1, 0.9],
    [0.2, -14.9, 1.2, 0.8],
    [-0.05, -13.75, 1.3, 0.85],
    [0.1, -12.6, 1.15, 0.8],
    [-0.15, -11.55, 1.35, 0.75],
  ]
  for (const [x, z, w, d] of slabs) {
    box(mats.basalt, g, w, 0.08, d, x, 0.04, z, { cast: false })
  }
  // gravel shoulders
  slab(mats.gravel, g, -1.6, -19.1, 3.2, 8.0, 0.005, 0.02, { cast: false })

  // Reflecting basin west of path
  const b = EXTERIOR.reflectingBasin
  box(mats.basalt, g, b.w + 0.28, 0.18, b.d + 0.28, b.x + b.w * 0.5, 0.02, b.z + b.d * 0.5)
  box(mats.basalt, g, b.w, 0.06, b.d, b.x + b.w * 0.5, -0.06, b.z + b.d * 0.5)
  const basin = createWaterSurface(b.w - 0.08, b.d - 0.08, 0.02, {
    deep: '#1a3336',
    shallow: '#3d6a68',
    amp: 0.008,
    opacity: 0.7,
  })
  basin.position.set(b.x + b.w * 0.5, 0.02, b.z + b.d * 0.5)
  g.add(basin)

  // Path lights
  for (let i = 0; i < 6; i++) {
    pathLight(g, mats, -1.55, -18.2 + i * 1.25)
    pathLight(g, mats, 1.55, -17.6 + i * 1.25)
  }

  // Sculptural stones along approach
  boulder(g, mats, -2.8, 0.18, -15.2, 0.7, 0.38, 0.55, 0.4)
  boulder(g, mats, 2.4, 0.12, -14.1, 0.45, 0.25, 0.4, 0.8)
  boulder(g, mats, -3.1, 0.22, -12.4, 0.55, 0.45, 0.4, -0.3)
}

function pathLight(g, mats, x, z) {
  const lg = group(g, x, 0, z, 'path-light')
  cyl(mats.steel, lg, 0.03, 0.08, 0, 0.04, 0)
  cyl(mats.steel, lg, 0.012, 0.28, 0, 0.22, 0)
  box(mats.emissiveWarm, lg, 0.08, 0.03, 0.08, 0, 0.38, 0, { cast: false })
}

function buildCourtyard(g, mats) {
  const r = ROOMS.courtyard
  const cx = r.x + r.w * 0.5
  const cz = r.z + r.d * 0.5
  // gravel field
  slab(mats.gravel, g, r.x + 0.15, r.z + 0.15, r.w - 0.3, r.d - 0.3, 0.02, 0.04, { cast: false })
  // moss islands
  slab(mats.moss, g, cx - 2.6, cz - 1.1, 2.3, 1.8, 0.045, 0.05, { cast: false })
  slab(mats.moss, g, cx + 1.1, cz + 0.6, 1.7, 1.4, 0.045, 0.05, { cast: false })

  mapleTree(g, mats, cx - 1.35, 0, cz - 0.15, 1.05, 11)
  shrub(g, mats, cx + 1.7, 0, cz + 1.1, 0.85, 5)
  shrub(g, mats, cx - 3.4, 0, cz + 1.8, 0.7, 6)
  boulder(g, mats, cx + 0.4, 0.18, cz - 1.5, 0.85, 0.4, 0.55, 0.5)
  boulder(g, mats, cx - 2.9, 0.12, cz + 0.9, 0.5, 0.28, 0.42, 1.1)
  boulder(g, mats, cx + 2.6, 0.1, cz - 0.4, 0.38, 0.22, 0.32, 0.2)

  // chozubachi water basin
  cyl(mats.basalt, g, 0.28, 0.22, cx + 2.35, 0.22, cz + 1.85)
  const tsukubai = createWaterSurface(0.42, 0.42, 0.32, {
    deep: '#244040',
    shallow: '#4a7870',
    amp: 0.004,
    opacity: 0.75,
  })
  tsukubai.position.set(cx + 2.35, 0.34, cz + 1.85)
  g.add(tsukubai)
  box(mats.hinoki, g, 0.7, 0.04, 0.18, cx + 2.35, 0.14, cz + 1.45)

  // courtyard lights
  for (const [lx, lz] of [[r.x + 0.4, r.z + 0.5], [r.x + r.w - 0.4, r.z + 0.5], [r.x + 0.4, r.z + r.d - 0.4], [r.x + r.w - 0.4, r.z + r.d - 0.4]]) {
    pathLight(g, mats, lx, lz)
  }

  // stepping stones through gravel
  const steps = [
    [cx - 0.2, cz + 2.4],
    [cx + 0.35, cz + 1.7],
    [cx - 0.15, cz + 1.05],
    [cx + 0.55, cz + 0.4],
  ]
  for (const [sx, sz] of steps) {
    box(mats.basalt, g, 0.62, 0.06, 0.48, sx, 0.05, sz, { cast: false })
  }
  stoneLantern(g, mats, cx + 3.4, cz - 1.8)
  stoneLantern(g, mats, cx - 4.4, cz + 2.2)

  grassField(g, mats, cx + 1.6, cz + 1.2, 3.2, 2.4, 80, 19)
}

function stoneLantern(g, mats, x, z) {
  const lg = group(g, x, 0, z, 'lantern')
  cyl(mats.basalt, lg, 0.16, 0.08, 0, 0.04, 0)
  cyl(mats.basalt, lg, 0.07, 0.38, 0, 0.26, 0)
  box(mats.basalt, lg, 0.32, 0.22, 0.32, 0, 0.52, 0)
  box(mats.emissiveWarm, lg, 0.16, 0.12, 0.16, 0, 0.52, 0, { cast: false })
  box(mats.basalt, lg, 0.4, 0.05, 0.4, 0, 0.66, 0)
  box(mats.basalt, lg, 0.12, 0.08, 0.12, 0, 0.72, 0)
}

function buildPoolTerrace(g, mats) {
  const p = EXTERIOR.pool
  const deck = EXTERIOR.poolDeck
  slab(mats.hinoki, g, deck.x, deck.z, deck.w, deck.d, 0.06, 0.08, { cast: false })
  // pool basin
  box(mats.basalt, g, p.w + 0.35, 0.85, p.d + 0.35, p.x + p.w * 0.5, -0.28, p.z + p.d * 0.5)
  box(mats.stoneHoned, g, p.w, 0.08, p.d, p.x + p.w * 0.5, -0.62, p.z + p.d * 0.5, { cast: false })
  const water = createWaterSurface(p.w - 0.1, p.d - 0.08, 0.01, {
    deep: '#143e42',
    shallow: '#3f7f7a',
    amp: 0.024,
    opacity: 0.78,
  })
  water.position.set(p.x + p.w * 0.5, 0.02, p.z + p.d * 0.5)
  g.add(water)
  // infinity edge south lip
  box(mats.basalt, g, p.w + 0.1, 0.06, 0.08, p.x + p.w * 0.5, -0.02, p.z + p.d + 0.02)
  box(mats.water, g, p.w, 0.02, 0.18, p.x + p.w * 0.5, -0.12, p.z + p.d + 0.16, { cast: false })

  // steps into pool from west
  for (let i = 0; i < 3; i++) {
    box(mats.stoneHoned, g, 0.85, 0.08, 1.1, p.x + 0.7, -0.08 - i * 0.14, p.z + 1.4)
  }

  // sunken lounge
  const L = EXTERIOR.lounge
  box(mats.concrete, g, L.w, 0.5, L.d, L.x + L.w * 0.5, -0.12, L.z + L.d * 0.5)
  slab(mats.hinoki, g, L.x + 0.15, L.z + 0.15, L.w - 0.3, L.d - 0.3, -0.32, 0.06, { cast: false })
  outdoorLounge(g, mats, L.x + 2.3, -0.32, L.z + 2.5, 0.15)
  outdoorLounge(g, mats, L.x + 5.2, -0.32, L.z + 2.7, -0.25)
  firePit(g, mats, EXTERIOR.fire.x, -0.32, EXTERIOR.fire.z)
  bench(g, mats, L.x + 1.1, -0.32, L.z + 4.5, 1.6, 0.2)

  // canopy over lounge
  slab(mats.basalt, g, L.x - 0.4, L.z - 0.2, L.w + 0.6, 4.2, 2.85, 0.08, { userData: { dollhouse: 'roof' } })
  slab(mats.soffit, g, L.x - 0.4, L.z - 0.2, L.w + 0.6, 4.2, 2.74, 0.04, { cast: false, userData: { dollhouse: 'roof' } })
  cyl(mats.steel, g, 0.06, 2.85, L.x + 0.25, 1.4, L.z + 0.3)
  cyl(mats.steel, g, 0.06, 2.85, L.x + L.w - 0.25, 1.4, L.z + 0.3)
  cyl(mats.steel, g, 0.06, 2.85, L.x + 0.25, 1.4, L.z + 3.7)
  cyl(mats.steel, g, 0.06, 2.85, L.x + L.w - 0.25, 1.4, L.z + 3.7)

  // pool underwater glow boxes
  for (let i = 0; i < 5; i++) {
    box(mats.emissiveCool, g, 0.18, 0.04, 0.18, p.x + 2 + i * 2.8, -0.55, p.z + p.d * 0.5, { cast: false })
  }
}

function buildPlanting(g, mats) {
  // Arrival maples / pines
  mapleTree(g, mats, -6.4, 0, -14.2, 0.95, 21)
  pineTree(g, mats, 6.8, 0, -13.4, 0.85, 3)
  pineTree(g, mats, -11.5, 0, -16.5, 1.05, 7)
  mapleTree(g, mats, 10.4, 0, -10.8, 0.75, 14)

  // West privacy bamboo
  bambooGrove(g, mats, -22.2, -2, 3.2, 16, 85, 4)
  // East screen
  bambooGrove(g, mats, 23.0, 4, 2.6, 12, 55, 9)

  // South garden / hero-frame trees
  mapleTree(g, mats, 18.2, 0, 14.5, 0.9, 18)
  pineTree(g, mats, 21.2, 0, 12.4, 0.78, 15)
  shrub(g, mats, 15.6, 0, 18.2, 0.75, 17)
  pineTree(g, mats, -16.5, 0, 14.8, 0.95, 12)
  mapleTree(g, mats, -20.2, 0, 10.5, 0.7, 27)
  shrub(g, mats, 8.5, 0, 12.4, 0.9, 8)
  shrub(g, mats, 2.2, 0, 12.6, 0.7, 11)
  shrub(g, mats, -13.4, 0, 11.8, 0.85, 13)
  boulder(g, mats, 17.4, 0.2, 17.2, 0.9, 0.42, 0.7, 0.6)
  boulder(g, mats, -14.8, 0.16, 17.5, 0.7, 0.35, 0.55, -0.4)

  grassField(g, mats, -16, 16, 10, 6, 220, 2)
  grassField(g, mats, 18, 16, 8, 5, 160, 5)
  grassField(g, mats, -8, -14, 6, 5, 90, 6)

  // garden path south of courtyard to pool
  for (let i = 0; i < 5; i++) {
    box(mats.basalt, g, 0.85, 0.06, 0.7, 0.2 + (i % 2) * 0.2, 0.04, 12.4 + i * 0.35, { cast: false })
  }
}
