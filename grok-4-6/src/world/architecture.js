import { Group } from 'three'
import { box, cyl, group, slab, wallRun, mullionedGlass, aabb, mesh, GEO } from '../core/kit.js'
import { LEVEL, ROOMS, WALL_T, SLAB_T, STAIR, EXTERIOR } from './layout.js'
import { createShoji, createKumikoScreen, createSlattedScreen } from './screens.js'

const T = WALL_T
const L1 = LEVEL.l1
const L2 = LEVEL.l2
const H1 = LEVEL.l1Ceiling - L1
const H2 = LEVEL.l2Ceiling - L2
const GREAT_H = LEVEL.greatCeiling - L1

function cxz(r) {
  return { cx: r.x + r.w * 0.5, cz: r.z + r.d * 0.5 }
}

export function buildArchitecture(root, mats) {
  const world = group(root, 0, 0, 0, 'architecture')
  const colliders = []
  const roofs = group(world, 0, 0, 0, 'roofs')
  const upperEnvelope = group(world, 0, 0, 0, 'upperEnvelope')
  roofs.userData.dollhouse = 'roof'
  upperEnvelope.userData.dollhouse = 'envelope'

  buildFloors(world, mats, colliders)
  buildGroundWalls(world, mats, colliders)
  buildUpperWalls(upperEnvelope, mats, colliders)
  buildRoofs(roofs, mats)
  buildCanopy(world, mats, colliders)
  buildStairs(world, mats, colliders)
  buildEngawa(world, mats, colliders)
  buildScreens(world, mats)
  buildRailings(world, mats)
  addGlassColliders(colliders)

  return { world, colliders, roofs, upperEnvelope }
}

function addGlassColliders(colliders) {
  const panes = [
    [-1.175, 1.7, 4.95, 14.7, 3.1, 0.12],
    [9.975, 1.55, -5.28, 3.6, 2.4, 0.12],
    [8.7, 1.6, 5.04, 3.6, 2.7, 0.12],
    [-13.875, 5.0, -9.93, 5.1, 2.1, 0.12],
    [-16.15, 4.9, 4.85, 3.7, 2.2, 0.12],
    [-11.15, 4.9, 4.85, 3.6, 2.2, 0.12],
    [9.975, 4.95, -5.28, 3.6, 2.1, 0.12],
    [16.925, 4.95, -5.28, 3.8, 2.1, 0.12],
    [13.2, 4.95, 4.94, 3.6, 2.0, 0.12],
  ]
  for (const [x, y, z, w, h, d] of panes) {
    colliders.push(aabb(x, y, z, w, h, d))
  }
}

function buildFloors(world, mats, colliders) {
  const floors = group(world, 0, 0, 0, 'floors')

  // Concrete plinth under the whole house
  const plinth = { x: -19.05, z: -10.2, w: 40.55, d: 16.0 }
  slab(mats.concrete, floors, plinth.x, plinth.z, plinth.w, 0.42, 0.18, 0.36, {
    name: 'plinth',
    cast: true,
  })

  // Genkan stone recess
  const g = ROOMS.genkan
  slab(mats.basalt, floors, g.x, g.z, g.w, g.d, LEVEL.genkan + 0.01, 0.05, { cast: false })

  // Raised timber L1 (exclude genkan, courtyard)
  const l1Rooms = ['guest', 'guestBath', 'guestCloset', 'westHall', 'washitsu', 'great', 'dining', 'kitchen', 'stairHall', 'pantry', 'powder', 'engawaS']
  for (const id of l1Rooms) {
    const r = ROOMS[id]
    const mat = id === 'washitsu' ? mats.tatami : mats.hinoki
    slab(mat, floors, r.x, r.z, r.w, r.d, L1, 0.06, { cast: false, name: `floor-${id}` })
  }

  // Great-room rug zone later; dark inlay band at genkan threshold
  box(mats.walnut, floors, 5.15, 0.04, 0.18, -6.375, L1 + 0.03, -5.28)

  // L2 slabs
  const l2Rooms = ['gallery', 'master', 'dressing', 'masterBath', 'terrace', 'bed2', 'bed2bath', 'bed3', 'bed3bath', 'bed4']
  const upperSlabs = group(floors, 0, 0, 0, 'upperSlabs')
  upperSlabs.userData.dollhouse = 'upperSlab'
  for (const id of l2Rooms) {
    const r = ROOMS[id]
    const mat = id === 'terrace' ? mats.hinoki : id === 'masterBath' || id.includes('bath') ? mats.stoneHoned : mats.hinoki
    slab(mat, upperSlabs, r.x, r.z, r.w, r.d, L2, 0.07, { cast: false, name: `l2-${id}` })
    // underside soffit of occupied rooms (not the double-height void)
    if (id !== 'terrace' && id !== 'gallery') {
      slab(mats.soffit, upperSlabs, r.x, r.z, r.w, r.d, LEVEL.l2Slab - 0.02, 0.05, { cast: false })
    }
  }
  // Gallery slab underside visible from great room
  const gal = ROOMS.gallery
  slab(mats.soffit, upperSlabs, gal.x, gal.z, gal.w, gal.d, LEVEL.l2Slab - 0.02, 0.05, { cast: false })

  // Ceilings
  const ceilL1 = ['guest', 'guestBath', 'guestCloset', 'westHall', 'washitsu', 'dining', 'kitchen', 'stairHall', 'pantry', 'powder']
  for (const id of ceilL1) {
    const r = ROOMS[id]
    slab(mats.soffit, floors, r.x, r.z, r.w, r.d, LEVEL.l1Ceiling + 0.04, 0.06, { cast: false })
  }
  // Great room only has ceiling over gallery strip (the rest is double height)
  slab(mats.soffit, floors, gal.x, gal.z, gal.w, gal.d, LEVEL.l1Ceiling + 0.04, 0.04, { cast: false })
  slab(mats.soffit, floors, ROOMS.great.x, -2.35, ROOMS.great.w, 7.3, LEVEL.greatCeiling, 0.08, {
    cast: false,
    userData: { dollhouse: 'roof' },
  })

  for (const id of ['master', 'dressing', 'masterBath', 'bed2', 'bed2bath', 'bed3', 'bed3bath', 'bed4', 'gallery']) {
    const r = ROOMS[id]
    slab(mats.soffit, upperSlabs, r.x, r.z, r.w, r.d, LEVEL.l2Ceiling + 0.03, 0.06, { cast: false })
  }
}

function buildGroundWalls(world, mats, colliders) {
  const W = group(world, 0, 0, 0, 'walls-l1')
  const y = L1
  const yakiH = H1
  const greatH = GREAT_H

  // --- West pavilion envelope (guest + tea) ---
  // North wall guest/bath
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'x',
    cx: -15.1, cz: -9.95, y, length: 7.4, height: yakiH,
    openings: [{ from: 4.2, to: 6.4, sill: 0.9, head: 2.4 }],
    colliders, userData: { wall: true },
  })
  // South wall tea
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'x',
    cx: -15.1, cz: 7.35, y, length: 7.4, height: yakiH,
    openings: [{ from: 1.4, to: 5.8, sill: 0.35, head: 2.55 }],
    colliders,
  })
  // West wall full
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'z',
    cx: -18.8, cz: -1.3, y, length: 17.4, height: yakiH,
    openings: [
      { from: 3.4, to: 6.6, sill: 0.9, head: 2.45 },
      { from: 11.2, to: 15.0, sill: 0.35, head: 2.55 },
    ],
    colliders,
  })
  // East wall of west pavilion (against hall) — openings as doors
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: -11.5, cz: -4.075, y, length: 7.15, height: yakiH,
    openings: [{ from: 2.6, to: 3.55, sill: 0, head: 2.2 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: -11.5, cz: 3.625, y, length: 7.55, height: yakiH,
    openings: [{ from: 2.8, to: 3.75, sill: 0, head: 2.15 }],
    colliders,
  })
  // Partition guest / tea (with hall continuity — hall is east of this)
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: -15.1, cz: -0.55, y, length: 7.4, height: yakiH,
    openings: [{ from: 5.6, to: 7.2, sill: 0, head: 2.15 }],
    colliders,
  })
  // Guest bath partitions
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: -15.1, cz: -7.7, y, length: 7.4, height: yakiH,
    openings: [
      { from: 0.35, to: 1.2, sill: 0, head: 2.1 },
      { from: 3.9, to: 4.75, sill: 0, head: 2.1 },
    ],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: -15.1, cz: -8.775, y, length: 2.15, height: yakiH,
    openings: [],
    colliders,
  })

  // West hall east wall (faces genkan / great)
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: -9.05, cz: -1.3, y, length: 12.7, height: yakiH,
    openings: [
      { from: 0.4, to: 1.35, sill: 0, head: 2.2 }, // to guest via hall
      { from: 3.4, to: 4.5, sill: 0, head: 2.2 }, // to genkan
      { from: 5.3, to: 7.4, sill: 0, head: 2.4 }, // to great
      { from: 9.6, to: 10.55, sill: 0, head: 2.15 }, // to tea
    ],
    colliders,
  })

  // --- Genkan ---
  // North wall with entry opening
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'x',
    cx: -6.375, cz: -9.95, y: LEVEL.genkan, length: 5.35, height: yakiH + 0.15,
    openings: [{ from: 1.55, to: 3.65, sill: 0, head: 2.55 }],
    colliders,
  })
  // East wall genkan to... actually great is south, west hall west
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: -3.7, cz: -7.575, y, length: 4.75, height: yakiH,
    openings: [{ from: 3.3, to: 4.55, sill: 0, head: 2.3 }],
    colliders,
  })
  // South genkan / great threshold — open with low step already; partial walls
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: -6.375, cz: -5.3, y, length: 5.35, height: yakiH,
    openings: [{ from: 0.9, to: 4.5, sill: 0, head: 2.45 }],
    colliders,
  })

  // --- Great room ---
  // North wall (under gallery) — mostly solid with clerestory feel via high windows
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: -1.175, cz: -5.3, y, length: 10.15, height: greatH,
    openings: [
      { from: 1.2, to: 4.0, sill: 1.1, head: 3.0 },
      { from: 5.4, to: 8.8, sill: 1.1, head: 3.0 },
    ],
    colliders,
  })
  // South wall — floor-to-ceiling glass onto courtyard / engawa
  wallRun({
    parent: W, mat: mats.steel, along: 'x',
    cx: -1.175, cz: 4.95, y, length: 15.55, height: greatH,
    openings: [{ from: 0.35, to: 15.15, sill: 0.04, head: 3.05 }],
    thickness: 0.08,
    colliders,
  })
  mullionedGlass({
    parent: W, glassMat: mats.glass, frameMat: mats.steel,
    x: -1.175, y: L1 + 1.55, z: 4.95,
    w: 14.7, h: 3.0, along: 'x', cols: 7, rows: 2,
  })

  // West interior already handled; east great / dining
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: 6.6, cz: -1.575, y, length: 7.25, height: yakiH,
    openings: [{ from: 2.2, to: 4.4, sill: 0, head: 2.25 }],
    colliders,
  })
  // Upper portion of east great wall remains open toward stair (double height)
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: 6.6, cz: 2.1, y: L1 + yakiH, length: 5.7, height: greatH - yakiH,
    openings: [{ from: 0.2, to: 5.4, sill: 0, head: greatH - yakiH }],
    colliders,
  })

  // --- Dining ---
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: 9.975, cz: -5.3, y, length: 6.55, height: yakiH,
    openings: [{ from: 1.4, to: 5.0, sill: 0.2, head: 2.6 }],
    colliders,
  })
  mullionedGlass({
    parent: W, glassMat: mats.glass, frameMat: mats.steel,
    x: 9.975, y: L1 + 1.4, z: -5.28,
    w: 3.5, h: 2.35, along: 'x', cols: 3, rows: 1,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: 13.25, cz: -1.625, y, length: 7.15, height: yakiH,
    openings: [{ from: 2.4, to: 4.0, sill: 0, head: 2.2 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: 9.975, cz: 1.95, y, length: 6.55, height: yakiH,
    openings: [{ from: 0.3, to: 2.2, sill: 0, head: 2.2 }],
    colliders,
  })

  // --- Kitchen ---
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'x',
    cx: 16.925, cz: -5.3, y, length: 7.15, height: yakiH,
    openings: [{ from: 1.6, to: 5.4, sill: 0.9, head: 2.45 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'z',
    cx: 20.6, cz: -1.625, y, length: 7.15, height: yakiH,
    openings: [{ from: 1.8, to: 4.6, sill: 0.9, head: 2.45 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: 16.925, cz: 1.95, y, length: 7.15, height: yakiH,
    openings: [
      { from: 0.25, to: 1.15, sill: 0, head: 2.1 },
      { from: 3.6, to: 4.5, sill: 0, head: 2.1 },
    ],
    colliders,
  })
  // Kitchen east already; south service rooms
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'x',
    cx: 13.55, cz: 5.05, y, length: 14.1, height: yakiH,
    openings: [{ from: 5.5, to: 7.4, sill: 0.9, head: 2.3 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'z',
    cx: 20.6, cz: 3.5, y, length: 3.1, height: yakiH,
    openings: [],
    colliders,
  })
  // pantry / powder split
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: 14.05, cz: 3.5, y, length: 2.9, height: yakiH,
    openings: [{ from: 0.9, to: 1.75, sill: 0, head: 2.1 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: 10.8, cz: 3.5, y, length: 2.9, height: yakiH,
    openings: [{ from: 0.85, to: 1.7, sill: 0, head: 2.1 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: 6.6, cz: 3.5, y, length: 2.9, height: yakiH,
    openings: [{ from: 0.4, to: 2.5, sill: 0, head: 2.4 }],
    colliders,
  })

  // Stair hall south is courtyard-facing glass
  mullionedGlass({
    parent: W, glassMat: mats.glass, frameMat: mats.steel,
    x: 8.7, y: L1 + 1.45, z: 5.04,
    w: 3.6, h: 2.7, along: 'x', cols: 3, rows: 1,
  })

  // Concrete base / low walls as material transition
  box(mats.concrete, W, 40.6, 0.42, 0.22, 1.225, 0.21, -10.08)
  box(mats.concrete, W, 0.22, 0.42, 17.4, -18.92, 0.21, -1.3)
  box(mats.concrete, W, 0.22, 0.42, 10.4, 20.72, 0.21, -0.1)

  // Interior glass at dining north already; add west hall glazing toward tea garden? skip

  // Door leaves (slightly recessed open)
  doorLeaf(W, mats, -11.5, L1 + 1.05, -1.0, 0.9, 2.1, 0)
  doorLeaf(W, mats, -9.05, L1 + 1.05, 2.55, 0.9, 2.1, Math.PI * 0.5)
}

function doorLeaf(parent, mats, x, y, z, w, h, ry) {
  const g = group(parent, x, y, z)
  g.rotation.y = ry
  box(mats.walnut, g, w, h, 0.04, 0.35, 0, 0)
  box(mats.bronze, g, 0.02, 0.12, 0.03, 0.72, 0, 0.02)
}

function buildUpperWalls(root, mats, colliders) {
  const W = group(root, 0, 0, 0, 'walls-l2')
  const y = L2
  const H = H2

  // Master envelope
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'x',
    cx: -13.875, cz: -9.95, y, length: 9.85, height: H,
    openings: [{ from: 2.2, to: 7.4, sill: 0.35, head: 2.45 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'z',
    cx: -18.8, cz: -5.675, y, length: 8.55, height: H,
    openings: [{ from: 2.0, to: 6.2, sill: 0.35, head: 2.45 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: -13.875, cz: -1.5, y, length: 9.85, height: H,
    openings: [
      { from: 0.4, to: 1.3, sill: 0, head: 2.15 },
      { from: 5.6, to: 6.5, sill: 0, head: 2.15 },
    ],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: -9.05, cz: -5.675, y, length: 8.55, height: H,
    openings: [{ from: 6.6, to: 7.55, sill: 0, head: 2.15 }],
    colliders,
  })
  // dressing / bath split
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: -13.55, cz: 0.875, y, length: 4.55, height: H,
    openings: [{ from: 1.6, to: 2.5, sill: 0, head: 2.1 }],
    colliders,
  })
  // bath south to terrace
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: -13.875, cz: 4.85, y, length: 9.85, height: H,
    openings: [
      { from: 0.5, to: 4.4, sill: 0.15, head: 2.4 },
      { from: 5.4, to: 9.2, sill: 0.15, head: 2.4 },
    ],
    colliders,
  })
  mullionedGlass({
    parent: W, glassMat: mats.glass, frameMat: mats.steel,
    x: -16.15, y: L2 + 1.25, z: 4.85,
    w: 3.7, h: 2.2, along: 'x', cols: 3, rows: 1,
  })
  mullionedGlass({
    parent: W, glassMat: mats.glass, frameMat: mats.steel,
    x: -11.15, y: L2 + 1.25, z: 4.85,
    w: 3.6, h: 2.2, along: 'x', cols: 3, rows: 1,
  })
  // terrace rail walls
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'x',
    cx: -13.875, cz: 7.15, y, length: 9.85, height: 1.05,
    openings: [],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'z',
    cx: -18.8, cz: 5.175, y, length: 3.95, height: 1.05,
    openings: [],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'z',
    cx: -8.95, cz: 5.175, y, length: 3.95, height: 1.05,
    colliders,
  })

  // Master north glass
  mullionedGlass({
    parent: W, glassMat: mats.glass, frameMat: mats.steel,
    x: -13.875, y: L2 + 1.4, z: -9.93,
    w: 5.0, h: 2.05, along: 'x', cols: 4, rows: 1,
  })

  // Gallery north (building face)
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: -1.175, cz: -5.3, y, length: 15.55, height: H,
    openings: [
      { from: 1.0, to: 4.2, sill: 0.9, head: 2.4 },
      { from: 8.6, to: 13.8, sill: 0.9, head: 2.4 },
    ],
    colliders,
  })
  // Gallery south — balustrade onto great room void, not a full wall
  // East / west gallery connections
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: -9.05, cz: -3.775, y, length: 2.85, height: H,
    openings: [{ from: 0.5, to: 2.3, sill: 0, head: 2.15 }],
    colliders,
  })

  // Bedroom 2
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: 9.975, cz: -5.3, y, length: 6.55, height: H,
    openings: [{ from: 1.3, to: 5.1, sill: 0.35, head: 2.4 }],
    colliders,
  })
  mullionedGlass({
    parent: W, glassMat: mats.glass, frameMat: mats.steel,
    x: 9.975, y: L2 + 1.35, z: -5.28,
    w: 3.6, h: 2.0, along: 'x', cols: 3, rows: 1,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: 6.6, cz: -2.425, y, length: 5.55, height: H,
    openings: [{ from: 0.3, to: 1.25, sill: 0, head: 2.15 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: 13.25, cz: -2.425, y, length: 5.55, height: H,
    openings: [{ from: 4.3, to: 5.2, sill: 0, head: 2.1 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: 9.975, cz: 0.35, y, length: 6.55, height: H,
    openings: [
      { from: 0.25, to: 1.15, sill: 0, head: 2.1 },
      { from: 3.4, to: 4.3, sill: 0, head: 2.1 },
    ],
    colliders,
  })

  // Bedroom 3
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'x',
    cx: 16.925, cz: -5.3, y, length: 7.15, height: H,
    openings: [{ from: 1.5, to: 5.5, sill: 0.35, head: 2.4 }],
    colliders,
  })
  mullionedGlass({
    parent: W, glassMat: mats.glass, frameMat: mats.steel,
    x: 16.925, y: L2 + 1.35, z: -5.28,
    w: 3.8, h: 2.0, along: 'x', cols: 3, rows: 1,
  })
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'z',
    cx: 20.6, cz: -3.025, y, length: 4.35, height: H,
    openings: [{ from: 1.0, to: 3.2, sill: 0.9, head: 2.3 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: 16.925, cz: -0.85, y, length: 7.15, height: H,
    openings: [
      { from: 0.3, to: 1.2, sill: 0, head: 2.1 },
      { from: 4.1, to: 5.0, sill: 0, head: 2.1 },
    ],
    colliders,
  })

  // Bedroom 4 + baths east block
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: 13.625, cz: 4.95, y, length: 13.95, height: H,
    openings: [{ from: 2.4, to: 6.2, sill: 0.35, head: 2.35 }],
    colliders,
  })
  mullionedGlass({
    parent: W, glassMat: mats.glass, frameMat: mats.steel,
    x: 13.2, y: L2 + 1.35, z: 4.94,
    w: 3.6, h: 1.95, along: 'x', cols: 3, rows: 1,
  })
  wallRun({
    parent: W, mat: mats.yakisugi, along: 'z',
    cx: 20.6, cz: 2.1, y, length: 5.7, height: H,
    openings: [],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: 17.3, cz: 2.1, y, length: 5.7, height: H,
    openings: [{ from: 0.4, to: 1.25, sill: 0, head: 2.1 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: 9.95, cz: 2.7, y, length: 4.5, height: H,
    openings: [{ from: 0.3, to: 1.2, sill: 0, head: 2.1 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'z',
    cx: 15.2, cz: 2.7, y, length: 4.5, height: H,
    openings: [{ from: 0.35, to: 1.25, sill: 0, head: 2.1 }],
    colliders,
  })
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: 15.3, cz: -0.85, y, length: 4.1, height: H,
    openings: [{ from: 0.2, to: 1.05, sill: 0, head: 2.05 }],
    colliders,
  })

  // Bed 2 bath south
  wallRun({
    parent: W, mat: mats.plaster, along: 'x',
    cx: 8.275, cz: 4.95, y, length: 3.15, height: H,
    openings: [],
    colliders,
  })
}

function buildRoofs(roofs, mats) {
  const eave = 1.75
  // West pavilion roof
  roofPlane(roofs, mats, -19.9, -11.0, 12.2, 20.0, LEVEL.roofWest, eave)
  // Great room higher roof
  roofPlane(roofs, mats, -10.6, -6.9, 18.8, 14.4, LEVEL.roofGreat, 2.15)
  // East pavilion
  roofPlane(roofs, mats, 5.4, -6.9, 16.8, 13.6, LEVEL.roofEast, eave)
  // Terrace light canopy
  roofPlane(roofs, mats, -19.4, 2.8, 11.4, 5.2, LEVEL.roofWest - 0.15, 0.9, true)
}

function roofPlane(parent, mats, x, z, w, d, y, overhang = 1.6, light = false) {
  const g = group(parent, 0, 0, 0, 'roof')
  g.userData.dollhouse = 'roof'
  const xx = x - overhang * 0.15
  const zz = z - overhang * 0.25
  const ww = w + overhang * 0.85
  const dd = d + overhang * 0.95
  slab(mats.basalt, g, xx, zz, ww, dd, y + 0.08, 0.1, { cast: true, userData: { dollhouse: 'roof' } })
  slab(mats.soffit, g, xx, zz, ww, dd, y - 0.04, 0.06, { cast: false, userData: { dollhouse: 'roof' } })
  // fascia
  box(mats.steel, g, ww + 0.06, 0.16, 0.06, xx + ww * 0.5, y + 0.02, zz, { userData: { dollhouse: 'roof' } })
  box(mats.steel, g, ww + 0.06, 0.16, 0.06, xx + ww * 0.5, y + 0.02, zz + dd, { userData: { dollhouse: 'roof' } })
  box(mats.steel, g, 0.06, 0.16, dd, xx, y + 0.02, zz + dd * 0.5, { userData: { dollhouse: 'roof' } })
  box(mats.steel, g, 0.06, 0.16, dd, xx + ww, y + 0.02, zz + dd * 0.5, { userData: { dollhouse: 'roof' } })

  // hinoki soffit slats
  const slatW = 0.09
  const gap = 0.03
  const n = Math.floor(dd / (slatW + gap))
  const slats = Math.min(n, light ? 18 : 36)
  for (let i = 0; i < slats; i++) {
    const pz = zz + 0.2 + i * (dd - 0.4) / Math.max(1, slats - 1)
    box(mats.soffit, g, ww - 0.3, 0.02, slatW, xx + ww * 0.5, y - 0.085, pz, {
      cast: false,
      userData: { dollhouse: 'roof' },
    })
  }
}

function buildCanopy(world, mats, colliders) {
  const g = group(world, 0, 0, 0, 'canopy')
  // Dramatic cantilever over genkan, projecting north
  const y = LEVEL.canopy
  slab(mats.basalt, g, -10.4, -14.6, 8.6, 5.4, y + 0.06, 0.1, { userData: { dollhouse: 'roof' } })
  slab(mats.soffit, g, -10.4, -14.6, 8.6, 5.4, y - 0.04, 0.05, { cast: false, userData: { dollhouse: 'roof' } })
  box(mats.steel, g, 8.7, 0.14, 0.05, -6.1, y + 0.02, -14.6, { userData: { dollhouse: 'roof' } })
  // two blackened steel blades
  box(mats.steel, g, 0.12, 0.28, 5.5, -9.6, y + 0.02, -11.9)
  box(mats.steel, g, 0.12, 0.28, 5.5, -2.7, y + 0.02, -11.9)
  // columns at threshold (not at the tip — true cantilever)
  cyl(mats.steel, g, 0.07, 3.05, -9.55, L1 + 1.52, -9.55)
  cyl(mats.steel, g, 0.07, 3.05, -2.85, L1 + 1.52, -9.55)
  // stone landing
  slab(mats.basalt, g, -8.4, -11.4, 4.2, 1.7, 0.04, 0.08, { cast: false })
  // pivot entry door, slightly open
  const door = group(g, -5.55, LEVEL.genkan + 1.1, -9.9)
  door.rotation.y = 0.45
  box(mats.walnut, door, 1.05, 2.2, 0.05, 0.52, 0, 0)
  box(mats.bronze, door, 0.02, 0.14, 0.03, 0.92, 0, 0.03)
  // transom
  box(mats.steel, g, 2.15, 0.04, 0.06, -6.4, LEVEL.genkan + 2.52, -9.93)
}

function buildStairs(world, mats, colliders) {
  const g = group(world, 0, 0, 0, 'stair')
  const { x0, x1, z0, z1, y0, y1 } = STAIR
  const n = 20
  const run = (z1 - z0) / n
  const rise = (y1 - y0) / n
  const w = x1 - x0
  const cx = (x0 + x1) * 0.5
  for (let i = 0; i < n; i++) {
    const z = z1 - (i + 0.5) * run
    const y = y0 + (i + 1) * rise - rise * 0.5
    box(mats.hinokiSmooth, g, w, 0.055, run - 0.012, cx, y, z)
    // steel stringer plates
    if (i === 0 || i === n - 1 || i % 4 === 0) {
      // skip extras
    }
  }
  // stringers
  const len = z1 - z0
  const hy = (y0 + y1) * 0.5
  const hz = (z0 + z1) * 0.5
  const pitch = Math.atan2(y1 - y0, z0 - z1)
  const str = box(mats.steel, g, 0.05, 0.18, len + 0.1, x0 + 0.03, hy, hz)
  str.rotation.x = pitch
  const str2 = box(mats.steel, g, 0.05, 0.18, len + 0.1, x1 - 0.03, hy, hz)
  str2.rotation.x = pitch

  // glass balustrade
  const glass = box(mats.glassClear, g, 0.03, 0.95, len, x1 + 0.04, hy + 0.55, hz, { cast: false })
  glass.rotation.x = pitch
  const rail = box(mats.steel, g, 0.03, 0.03, len + 0.05, x1 + 0.04, hy + 1.02, hz)
  rail.rotation.x = pitch

  // landing at top into gallery
  slab(mats.hinoki, g, x0 - 0.15, z0 - 1.15, w + 1.4, 1.25, L2, 0.06, { cast: false })
}

function buildEngawa(world, mats, colliders) {
  const g = group(world, 0, 0, 0, 'engawa')
  // Raised timber walk east and west of courtyard, south edge
  slab(mats.hinoki, g, -8.95, 5.05, 15.55, 0.62, L1, 0.05, { cast: false })
  slab(mats.hinoki, g, -8.95, 5.55, 2.45, 6.55, L1, 0.05, { cast: false })
  slab(mats.hinoki, g, 6.7, 5.55, 1.85, 6.55, L1, 0.05, { cast: false })

  // slender columns along courtyard
  const zs = [5.7, 8.15, 10.6, 12.0]
  for (const z of zs) {
    cyl(mats.steel, g, 0.055, 3.05, -7.7, L1 + 1.52, z)
    cyl(mats.steel, g, 0.055, 3.05, 7.55, L1 + 1.52, z)
  }
  // south beam
  box(mats.steel, g, 16.0, 0.1, 0.1, -0.7, LEVEL.l1Ceiling - 0.08, 12.15)
  box(mats.steel, g, 0.1, 0.1, 6.7, -7.7, LEVEL.l1Ceiling - 0.08, 8.85)
  box(mats.steel, g, 0.1, 0.1, 6.7, 7.55, LEVEL.l1Ceiling - 0.08, 8.85)

  // light canopy slats over south engawa
  for (let i = 0; i < 14; i++) {
    box(mats.hinoki, g, 15.8, 0.035, 0.07, -0.7, LEVEL.l1Ceiling - 0.16, 5.4 + i * 0.5, { cast: false })
  }
}

function buildScreens(world, mats) {
  const g = group(world, 0, 0, 0, 'screens')
  // Washitsu shoji on south and toward hall
  createShoji(g, mats, 5.4, 2.35, -15.1, L1 + 1.25, 7.28, { cols: 4, rows: 4, along: 'x', kumiko: true })
  createShoji(g, mats, 2.6, 2.2, -11.52, L1 + 1.18, 3.4, { cols: 2, rows: 4, along: 'z' })
  // Genkan architectural screen
  createKumikoScreen(g, mats, 2.15, 2.45, -4.05, L1 + 1.32, -7.4, 'z')
  createSlattedScreen(g, mats, 2.4, 2.6, -8.55, L1 + 1.38, -8.4, 'z', 0.055)
  // Gallery ranma / screen
  createKumikoScreen(g, mats, 2.8, 1.15, -1.2, L2 + 2.35, -2.4, 'x')
  createShoji(g, mats, 3.4, 2.25, -13.55, L2 + 1.2, 1.0, { cols: 3, rows: 4, along: 'z', kumiko: true })
  // Guest privacy slats toward hall
  createSlattedScreen(g, mats, 1.8, 2.3, -11.48, L1 + 1.25, -3.2, 'z', 0.06)
  createKumikoScreen(g, mats, 1.8, 2.15, 6.72, L1 + 1.2, -3.4, 'z')
  createShoji(g, mats, 2.4, 2.15, 13.28, L1 + 1.18, 0.2, { cols: 2, rows: 3, along: 'z' })
}

function buildRailings(world, mats) {
  const g = group(world, 0, 0, 0, 'rails')
  // Gallery south balustrade overlooking great room
  const gal = ROOMS.gallery
  const z = gal.z + gal.d + 0.02
  const y = L2 + 0.5
  box(mats.steel, g, gal.w - 0.4, 0.03, 0.03, gal.x + gal.w * 0.5, L2 + 1.0, z)
  box(mats.glassClear, g, gal.w - 0.45, 0.95, 0.025, gal.x + gal.w * 0.5, y, z, { cast: false })
  // posts
  for (let i = 0; i < 8; i++) {
    const x = gal.x + 0.35 + i * ((gal.w - 0.7) / 7)
    cyl(mats.steel, g, 0.018, 1.02, x, L2 + 0.51, z)
  }
  // cove lighting in great room soffit
  box(mats.emissiveWarm, g, 12.5, 0.02, 0.06, -1.2, LEVEL.greatCeiling - 0.06, 1.2, { cast: false })
  box(mats.emissiveWarm, g, 12.5, 0.02, 0.06, -1.2, LEVEL.greatCeiling - 0.06, 3.8, { cast: false })
  box(mats.emissiveSoft, g, 10.4, 0.015, 0.04, -1.2, L2 + 0.02, -2.5, { cast: false })
}

export function collectDollhouse(root) {
  const roofs = []
  const extras = []
  root.traverse((o) => {
    if (o.userData && o.userData.dollhouse === 'roof') roofs.push(o)
    if (o.userData && (o.userData.dollhouse === 'upperSlab' || o.userData.dollhouse === 'envelope')) extras.push(o)
  })
  return { roofs, extras }
}
