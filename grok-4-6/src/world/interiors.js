import { group, box, cyl } from '../core/kit.js'
import { LEVEL, ROOMS, roomCenter } from './layout.js'
import {
  sofaSectional, loungeChair, sideTable, coffeeTable, rug, floorLamp, pendant,
  linearPendant, diningTable, diningChair, sideboard, kitchenIsland, kitchenPerimeter,
  tallCabinet, barStool, platformBed, nightstand, bedsideLamp, wardrobe, bench,
  armchair, lowTeaTable, zabuton, tokonoma, vanity, toilet, shower, soakingTub,
  artwork, plantPot, bookStack, vase, fireplaceWall, genkanCabinet, desk, dresser,
  outdoorLounge, firePit, dressingIsland, hangingRail, andon,
} from './furniture.js'

const L1 = LEVEL.l1
const L2 = LEVEL.l2

export function buildInteriors(root, mats) {
  const g = group(root, 0, 0, 0, 'interiors')
  buildGenkan(g, mats)
  buildGreatRoom(g, mats)
  buildDining(g, mats)
  buildKitchen(g, mats)
  buildWashitsu(g, mats)
  buildGuest(g, mats)
  buildPowder(g, mats)
  buildMaster(g, mats)
  buildUpperBedrooms(g, mats)
  buildGallery(g, mats)
  return g
}

function buildGenkan(g, mats) {
  const r = ROOMS.genkan
  const y = LEVEL.genkan
  genkanCabinet(g, mats, r.x + 1.15, y, r.z + 1.15, 0)
  bench(g, mats, r.x + r.w - 1.15, y, r.z + 1.2, 1.35, 0)
  artwork(g, mats, r.x + r.w * 0.55, y + 1.55, r.z + 0.12, 0.85, 0.95, 0, 1)
  plantPot(g, mats, r.x + r.w - 0.45, y, r.z + r.d - 0.55, 0.95, 'pine')
  vase(g, mats, r.x + 1.15, y + 0.98, r.z + 1.15, 0.85)
  // recessed light slots
  box(mats.emissiveSoft, g, 2.4, 0.015, 0.04, r.x + r.w * 0.5, LEVEL.l1Ceiling - 0.02, r.z + 1.2, { cast: false })
}

function buildGreatRoom(g, mats) {
  const r = ROOMS.great
  const y = L1
  const cx = r.x + 4.6
  const cz = r.z + 6.15
  rug(g, mats, cx, y, cz, 4.6, 3.6, mats.rug)
  sofaSectional(g, mats, cx - 0.15, y, cz + 0.15, 0, 'linen')
  loungeChair(g, mats, cx + 1.85, y, cz - 1.15, -0.7, 'linenDark')
  loungeChair(g, mats, cx - 1.95, y, cz - 1.05, 0.55, 'linenMoss')
  coffeeTable(g, mats, cx + 0.15, y, cz - 0.15, 1.65, 0.88)
  sideTable(g, mats, cx - 1.85, y, cz + 0.85)
  sideTable(g, mats, cx + 1.55, y, cz + 0.75)
  bookStack(g, mats, cx + 0.35, y + 0.32, cz - 0.15)
  vase(g, mats, cx - 0.45, y + 0.32, cz - 0.25, 0.7)
  floorLamp(g, mats, cx + 2.15, y, cz + 1.15)
  plantPot(g, mats, r.x + 1.15, y, r.z + r.d - 0.7, 1.15, 'maple')
  plantPot(g, mats, r.x + r.w - 2.4, y, r.z + r.d - 0.65, 0.9, 'pine')
  fireplaceWall(g, mats, r.x + 6.4, y, r.z + 0.18, 4.6, 2.55, 0)
  artwork(g, mats, r.x + 12.4, y + 1.55, r.z + 0.16, 1.4, 0.85, 0, 3)
  linearPendant(g, mats, cx, LEVEL.greatCeiling - 0.05, cz, 2.1)
  pendant(g, mats, cx - 1.6, LEVEL.greatCeiling - 0.1, cz + 1.1, 1.8, 0.16)
  // low media / storage opposite
  sideboard(g, mats, r.x + 12.6, y, r.z + 8.6, 2.6, Math.PI)
  plantPot(g, mats, r.x + 14.4, y, r.z + 8.5, 0.75, 'bamboo')
}

function buildDining(g, mats) {
  const r = ROOMS.dining
  const y = L1
  const cx = r.x + r.w * 0.5
  const cz = r.z + r.d * 0.48
  rug(g, mats, cx, y, cz, 3.2, 2.3, mats.rugNight)
  diningTable(g, mats, cx, y, cz)
  diningChair(g, mats, cx - 0.7, y, cz - 0.62, 0)
  diningChair(g, mats, cx + 0.15, y, cz - 0.62, 0)
  diningChair(g, mats, cx + 0.85, y, cz - 0.62, 0)
  diningChair(g, mats, cx - 0.7, y, cz + 0.62, Math.PI)
  diningChair(g, mats, cx + 0.15, y, cz + 0.62, Math.PI)
  diningChair(g, mats, cx + 0.85, y, cz + 0.62, Math.PI)
  diningChair(g, mats, cx - 1.4, y, cz, Math.PI * 0.5)
  diningChair(g, mats, cx + 1.4, y, cz, -Math.PI * 0.5)
  linearPendant(g, mats, cx, LEVEL.l1Ceiling - 0.02, cz, 1.7)
  sideboard(g, mats, cx, y, r.z + 0.35, 2.15, 0)
  artwork(g, mats, cx + 0.1, y + 1.55, r.z + 0.12, 1.2, 0.7, 0, 4)
  vase(g, mats, cx, y + 0.76, cz, 0.65)
}

function buildKitchen(g, mats) {
  const r = ROOMS.kitchen
  const y = L1
  kitchenIsland(g, mats, r.x + 3.15, y, r.z + 3.55)
  barStool(g, mats, r.x + 2.15, y, r.z + 4.35, Math.PI)
  barStool(g, mats, r.x + 3.15, y, r.z + 4.35, Math.PI)
  barStool(g, mats, r.x + 4.15, y, r.z + 4.35, Math.PI)
  kitchenPerimeter(g, mats, r.x + r.w * 0.5, r.z + 0.38, 'x', 6.4)
  kitchenPerimeter(g, mats, r.x + r.w - 0.38, r.z + 3.4, 'z', 4.4)
  tallCabinet(g, mats, r.x + 0.45, y, r.z + 0.45, 0.7, 2.35, 0.58, 0)
  tallCabinet(g, mats, r.x + 1.2, y, r.z + 0.45, 0.7, 2.35, 0.58, 0)
  // oven block
  box(mats.steelSoft, g, 0.62, 0.72, 0.58, r.x + 2.15, y + 0.55, r.z + 0.4)
  box(mats.blackCeramic, g, 0.5, 0.36, 0.02, r.x + 2.15, y + 0.52, r.z + 0.7)
  box(mats.blackCeramic, g, 0.5, 0.28, 0.02, r.x + 2.15, y + 0.95, r.z + 0.7)
  linearPendant(g, mats, r.x + 3.15, LEVEL.l1Ceiling - 0.02, r.z + 3.55, 1.9)
  plantPot(g, mats, r.x + 0.45, y, r.z + 6.5, 0.7, 'bamboo')
  box(mats.hinokiSmooth, g, 0.42, 0.02, 0.26, r.x + 4.4, y + 0.9, r.z + 3.55)
  vase(g, mats, r.x + 4.55, y + 0.9, r.z + 3.55, 0.45)
  bookStack(g, mats, r.x + 2.35, y + 0.9, r.z + 3.85)
}

function buildWashitsu(g, mats) {
  const r = ROOMS.washitsu
  const y = L1
  const cx = r.x + r.w * 0.55
  const cz = r.z + r.d * 0.55
  // tatami already on floor; add border seams via thin walnut
  const tw = 0.91
  const td = 1.82
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      // already have tatami slab; thin frame lines
      box(mats.walnut, g, tw, 0.005, 0.012, r.x + 1.1 + i * tw, y + 0.034, r.z + 1.1 + j * 0.91, { cast: false })
    }
  }
  lowTeaTable(g, mats, cx, y, cz)
  zabuton(g, mats, cx, y, cz + 0.72)
  zabuton(g, mats, cx, y, cz - 0.72)
  zabuton(g, mats, cx - 0.72, y, cz, Math.PI * 0.5)
  zabuton(g, mats, cx + 0.72, y, cz, Math.PI * 0.5)
  tokonoma(g, mats, r.x + 1.35, y, r.z + 0.35, 1.85, 0)
  pendant(g, mats, cx, LEVEL.l1Ceiling - 0.02, cz, 0.95, 0.2)
  vase(g, mats, cx, y + 0.3, cz, 0.5)
  andon(g, mats, r.x + r.w - 0.55, y, r.z + 1.15)
  andon(g, mats, r.x + 0.55, y, r.z + r.d - 0.7)
}

function buildGuest(g, mats) {
  const r = ROOMS.guest
  const y = L1
  const cx = r.x + r.w * 0.52
  const cz = r.z + r.d * 0.55
  rug(g, mats, cx, y, cz + 0.15, 2.6, 3.0, mats.rug)
  platformBed(g, mats, cx, y, cz, 0, { w: 1.72, d: 2.05, accent: 'linenMoss' })
  nightstand(g, mats, cx - 1.15, y, cz - 0.75)
  nightstand(g, mats, cx + 1.15, y, cz - 0.75)
  bedsideLamp(g, mats, cx - 1.15, y + 0.48, cz - 0.75)
  bedsideLamp(g, mats, cx + 1.15, y + 0.48, cz - 0.75)
  wardrobe(g, mats, r.x + r.w - 0.4, y, r.z + 2.4, 2.15, Math.PI * 0.5)
  armchair(g, mats, r.x + 1.15, y, r.z + r.d - 1.15, 0.4, 'linenClay')
  sideTable(g, mats, r.x + 1.7, y, r.z + r.d - 0.7)
  artwork(g, mats, cx, y + 1.45, r.z + 0.08, 1.15, 0.7, 0, 5)
  pendant(g, mats, cx, LEVEL.l1Ceiling - 0.02, cz, 1.1, 0.14)

  const b = ROOMS.guestBath
  vanity(g, mats, b.x + 1.7, y, b.z + 0.32, 1.45, false, 0)
  toilet(g, mats, b.x + 0.45, y, b.z + 1.15, 0)
  shower(g, mats, b.x + 2.7, y, b.z + 1.15, 1.15, 1.2, 0)
}

function buildPowder(g, mats) {
  const r = ROOMS.powder
  const y = L1
  vanity(g, mats, r.x + 2.1, y, r.z + 0.35, 1.5, false, 0)
  toilet(g, mats, r.x + 5.4, y, r.z + 1.5, -Math.PI * 0.5)
  artwork(g, mats, r.x + 0.08, y + 1.4, r.z + 1.5, 0.5, 0.7, Math.PI * 0.5, 6)
  // pantry shelves
  const p = ROOMS.pantry
  for (let i = 0; i < 4; i++) {
    box(mats.hinoki, g, 2.6, 0.03, 0.32, p.x + 1.5, y + 0.45 + i * 0.4, p.z + 0.22)
  }
  box(mats.walnut, g, 2.7, 2.1, 0.08, p.x + 1.5, y + 1.05, p.z + 0.06)
}

function buildMaster(g, mats) {
  const r = ROOMS.master
  const y = L2
  const cx = r.x + r.w * 0.55
  const cz = r.z + r.d * 0.52
  rug(g, mats, cx, y, cz + 0.2, 3.4, 3.6, mats.rugNight)
  platformBed(g, mats, cx, y, cz, 0, { w: 2.05, d: 2.22, accent: 'linen' })
  nightstand(g, mats, cx - 1.32, y, cz - 0.85)
  nightstand(g, mats, cx + 1.32, y, cz - 0.85)
  bedsideLamp(g, mats, cx - 1.32, y + 0.48, cz - 0.85)
  bedsideLamp(g, mats, cx + 1.32, y + 0.48, cz - 0.85)
  bench(g, mats, cx, y, cz + 1.25, 1.45, 0)
  armchair(g, mats, r.x + 1.45, y, r.z + r.d - 1.35, 0.6, 'linenInk')
  loungeChair(g, mats, r.x + 2.55, y, r.z + r.d - 1.15, -0.4, 'linenDark')
  sideTable(g, mats, r.x + 2.0, y, r.z + r.d - 0.65)
  floorLamp(g, mats, r.x + 1.1, y, r.z + r.d - 0.55)
  artwork(g, mats, cx, y + 1.55, r.z + 0.1, 1.55, 0.85, 0, 0)
  plantPot(g, mats, r.x + r.w - 0.7, y, r.z + r.d - 0.7, 1.05, 'maple')
  linearPendant(g, mats, cx, LEVEL.l2Ceiling - 0.02, cz, 1.6)

  const d = ROOMS.dressing
  hangingRail(g, mats, d.x + 1.15, y, d.z + 0.4, 2.0)
  hangingRail(g, mats, d.x + 1.15, y, d.z + d.d - 0.4, 2.0)
  dressingIsland(g, mats, d.x + 2.55, y, d.z + d.d * 0.5)
  box(mats.chrome, g, 0.02, 1.65, 0.7, d.x + 4.6, y + 1.1, d.z + d.d * 0.5)

  const b = ROOMS.masterBath
  soakingTub(g, mats, b.x + 2.15, y, b.z + 4.35, 0)
  vanity(g, mats, b.x + 2.15, y, b.z + 0.4, 2.35, true, 0)
  shower(g, mats, b.x + 0.85, y, b.z + 2.55, 1.4, 1.7, 0)
  toilet(g, mats, b.x + 3.7, y, b.z + 1.55, -Math.PI * 0.5)
  plantPot(g, mats, b.x + 3.85, y, b.z + 4.7, 0.75, 'bamboo')
  artwork(g, mats, b.x + 0.1, y + 1.45, b.z + 4.4, 0.45, 0.7, Math.PI * 0.5, 7)
  pendant(g, mats, b.x + 2.15, LEVEL.l2Ceiling - 0.02, b.z + 4.35, 0.85, 0.18)

  const t = ROOMS.terrace
  bench(g, mats, t.x + 3.2, y, t.z + 2.0, 1.8, 0)
  loungeChair(g, mats, t.x + 6.4, y, t.z + 2.15, -0.4, 'linen')
  sideTable(g, mats, t.x + 5.4, y, t.z + 1.7)
  plantPot(g, mats, t.x + 0.7, y, t.z + 0.7, 0.85, 'pine')
  plantPot(g, mats, t.x + 8.8, y, t.z + 0.65, 0.7, 'maple')
}

function buildUpperBedrooms(g, mats) {
  const y = L2
  // Bedroom 2 — cooler ink palette, bed facing south
  {
    const r = ROOMS.bed2
    const cx = r.x + r.w * 0.48
    const cz = r.z + 2.55
    rug(g, mats, cx, y, cz, 2.4, 2.8, mats.rugNight)
    platformBed(g, mats, cx, y, cz, 0, { w: 1.72, d: 2.0, accent: 'linenInk' })
    nightstand(g, mats, cx - 1.12, y, cz - 0.7)
    nightstand(g, mats, cx + 1.12, y, cz - 0.7)
    bedsideLamp(g, mats, cx - 1.12, y + 0.48, cz - 0.7)
    bedsideLamp(g, mats, cx + 1.12, y + 0.48, cz - 0.7)
    dresser(g, mats, r.x + r.w - 0.4, y, r.z + 3.6, 1.15, Math.PI * 0.5)
    desk(g, mats, r.x + 1.15, y, r.z + r.d - 0.55, 0)
    diningChair(g, mats, r.x + 1.15, y, r.z + r.d - 1.05, 0)
    artwork(g, mats, cx, y + 1.4, r.z + 0.08, 0.95, 0.65, 0, 2)
    pendant(g, mats, cx, LEVEL.l2Ceiling - 0.02, cz, 1.05, 0.13)
    const b = ROOMS.bed2bath
    vanity(g, mats, b.x + 1.5, y, b.z + 0.35, 1.35, false, 0)
    toilet(g, mats, b.x + 0.45, y, b.z + 2.4, 0)
    shower(g, mats, b.x + 2.15, y, b.z + 2.7, 1.2, 1.35, 0)
  }
  // Bedroom 3 — clay / warmer, bed along east
  {
    const r = ROOMS.bed3
    const cx = r.x + 3.1
    const cz = r.z + 2.2
    rug(g, mats, cx, y, cz, 2.5, 2.6, mats.rug)
    platformBed(g, mats, cx, y, cz, 0, { w: 1.72, d: 2.0, accent: 'linenClay' })
    nightstand(g, mats, cx - 1.12, y, cz - 0.7)
    nightstand(g, mats, cx + 1.12, y, cz - 0.7)
    bedsideLamp(g, mats, cx - 1.12, y + 0.48, cz - 0.7)
    bedsideLamp(g, mats, cx + 1.12, y + 0.48, cz - 0.7)
    wardrobe(g, mats, r.x + r.w - 0.4, y, r.z + 2.0, 1.9, Math.PI * 0.5)
    armchair(g, mats, r.x + 0.85, y, r.z + r.d - 0.85, 0.3, 'linen')
    artwork(g, mats, r.x + 0.1, y + 1.4, cz, 0.7, 0.85, Math.PI * 0.5, 3)
    pendant(g, mats, cx, LEVEL.l2Ceiling - 0.02, cz, 0.95, 0.14)
    const b = ROOMS.bed3bath
    vanity(g, mats, b.x + 1.55, y, b.z + 0.35, 1.4, false, 0)
    toilet(g, mats, b.x + 0.45, y, b.z + 3.4, 0)
    shower(g, mats, b.x + 2.15, y, b.z + 3.6, 1.2, 1.4, 0)
  }
  // Bedroom 4 — moss, bed facing courtyard glass
  {
    const r = ROOMS.bed4
    const cx = r.x + 3.2
    const cz = r.z + 2.15
    rug(g, mats, cx, y, cz, 2.6, 2.5, mats.rug)
    platformBed(g, mats, cx, y, cz, Math.PI, { w: 1.7, d: 2.0, accent: 'linenMoss' })
    nightstand(g, mats, cx - 1.1, y, cz + 0.7)
    nightstand(g, mats, cx + 1.1, y, cz + 0.7)
    bedsideLamp(g, mats, cx - 1.1, y + 0.48, cz + 0.7)
    bedsideLamp(g, mats, cx + 1.1, y + 0.48, cz + 0.7)
    dresser(g, mats, r.x + 0.45, y, r.z + 1.4, 1.05, Math.PI * 0.5)
    plantPot(g, mats, r.x + 0.55, y, r.z + r.d - 0.55, 0.8, 'pine')
    artwork(g, mats, r.x + r.w * 0.5, y + 1.4, r.z + 0.08, 1.05, 0.62, 0, 6)
    pendant(g, mats, cx, LEVEL.l2Ceiling - 0.02, cz, 1.0, 0.13)
    const b = ROOMS.bed4bath
    vanity(g, mats, b.x + 1.0, y, b.z + 0.4, 1.55, false, 0)
    toilet(g, mats, b.x + 0.45, y, b.z + 2.15, 0)
    shower(g, mats, b.x + 1.05, y, b.z + 3.35, 1.35, 1.55, 0)
  }
}

function buildGallery(g, mats) {
  const r = ROOMS.gallery
  const y = L2
  // reading nook at west end
  armchair(g, mats, r.x + 1.35, y, r.z + 1.45, 0.35, 'linenClay')
  loungeChair(g, mats, r.x + 2.55, y, r.z + 1.55, -0.5, 'linenDark')
  sideTable(g, mats, r.x + 1.95, y, r.z + 0.85)
  floorLamp(g, mats, r.x + 0.7, y, r.z + 0.7)
  bookStack(g, mats, r.x + 1.95, y + 0.42, r.z + 0.85)
  artwork(g, mats, r.x + 6.5, y + 1.35, r.z + 0.1, 1.35, 0.7, 0, 1)
  artwork(g, mats, r.x + 9.8, y + 1.35, r.z + 0.1, 0.9, 0.7, 0, 4)
  plantPot(g, mats, r.x + r.w - 0.55, y, r.z + 0.7, 0.75, 'bamboo')
  bench(g, mats, r.x + 11.4, y, r.z + 1.6, 1.5, 0)
  // engawa sitting
  bench(g, mats, -2.4, L1, 5.28, 1.7, 0)
  bench(g, mats, 3.8, L1, 5.28, 1.4, 0)
}
