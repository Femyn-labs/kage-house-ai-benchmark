/**
 * KAGE House — spatial contract.
 * 1 world unit ≈ 1 meter. All rooms, cameras, and floor-plan zones
 * are derived from these rectangles so 2D and 3D stay aligned.
 *
 * Rectangles use min-corner (x, z) plus width (w along +X) and depth (d along +Z).
 */

export const LEVEL = {
  grade: 0,
  water: -0.08,
  genkan: 0.03,
  l1: 0.18,
  l1Ceiling: 3.32,
  l2Slab: 3.38,
  l2: 3.56,
  l2Ceiling: 6.62,
  greatCeiling: 6.88,
  roofWest: 7.05,
  roofGreat: 7.28,
  roofEast: 7.05,
  canopy: 3.18,
}

export const WALL_T = 0.2
export const SLAB_T = 0.16
export const EYE = 1.58

/** Site extents */
export const SITE = {
  x: -25,
  z: -20,
  w: 50,
  d: 40,
}

/**
 * Interior floor plates. x,z = southwest-ish min corner in XZ
 * (min X, min Z).
 */
export const ROOMS = {
  guestBath: { x: -18.7, z: -9.85, w: 3.55, d: 2.15, floor: 1, name: 'Guest Bath' },
  guestCloset: { x: -15.05, z: -9.85, w: 3.55, d: 2.15, floor: 1, name: 'Guest Closet' },
  guest: { x: -18.7, z: -7.6, w: 7.2, d: 7.05, floor: 1, name: 'Guest Suite' },
  westHall: { x: -11.4, z: -7.6, w: 2.35, d: 14.85, floor: 1, name: 'West Hall' },
  washitsu: { x: -18.7, z: -0.45, w: 7.2, d: 7.7, floor: 1, name: 'Tea Room' },
  genkan: { x: -8.95, z: -9.85, w: 5.15, d: 4.55, floor: 1, name: 'Genkan' },
  great: { x: -8.95, z: -5.2, w: 15.55, d: 10.15, floor: 1, name: 'Great Room' },
  dining: { x: 6.7, z: -5.2, w: 6.55, d: 7.15, floor: 1, name: 'Dining' },
  kitchen: { x: 13.35, z: -5.2, w: 7.15, d: 7.15, floor: 1, name: 'Kitchen' },
  stairHall: { x: 6.7, z: 2.05, w: 4.05, d: 2.9, floor: 1, name: 'Stair' },
  pantry: { x: 10.85, z: 2.05, w: 3.15, d: 2.9, floor: 1, name: 'Pantry' },
  powder: { x: 14.1, z: 2.05, w: 6.4, d: 2.9, floor: 1, name: 'Powder Room' },
  courtyard: { x: -6.35, z: 5.55, w: 13.15, d: 6.55, floor: 0, name: 'Courtyard', outdoor: true },
  engawaS: { x: -8.95, z: 5.05, w: 15.55, d: 0.5, floor: 1, name: 'Engawa' },

  gallery: { x: -8.95, z: -5.2, w: 15.55, d: 2.85, floor: 2, name: 'Gallery' },
  reading: { x: -8.95, z: -5.2, w: 4.35, d: 2.85, floor: 2, name: 'Reading' },
  master: { x: -18.7, z: -9.85, w: 9.65, d: 8.35, floor: 2, name: 'Master Suite' },
  dressing: { x: -18.7, z: -1.4, w: 5.15, d: 4.55, floor: 2, name: 'Dressing' },
  masterBath: { x: -13.45, z: -1.4, w: 4.4, d: 6.25, floor: 2, name: 'Master Bathroom' },
  terrace: { x: -18.7, z: 3.25, w: 9.65, d: 3.85, floor: 2, name: 'Terrace', outdoor: true },
  bed2: { x: 6.7, z: -5.2, w: 6.55, d: 5.55, floor: 2, name: 'Bedroom 2' },
  bed2bath: { x: 6.7, z: 0.45, w: 3.15, d: 4.5, floor: 2, name: 'Bedroom 2 Bath' },
  bed3: { x: 13.35, z: -5.2, w: 7.15, d: 4.35, floor: 2, name: 'Bedroom 3' },
  bed3bath: { x: 17.35, z: -0.75, w: 3.15, d: 5.7, floor: 2, name: 'Bedroom 3 Bath' },
  bed4: { x: 10.0, z: 0.45, w: 5.15, d: 4.5, floor: 2, name: 'Bedroom 4' },
  bed4bath: { x: 15.2, z: 0.45, w: 2.05, d: 4.5, floor: 2, name: 'Bedroom 4 Bath' },
}

/** Exterior living */
export const EXTERIOR = {
  pool: { x: -1.4, z: 13.85, w: 16.4, d: 4.55 },
  poolDeck: { x: -3.6, z: 12.55, w: 20.9, d: 6.55 },
  lounge: { x: -11.6, z: 13.15, w: 7.6, d: 5.35 },
  fire: { x: -7.85, z: 15.7 },
  approachPath: { x: -1.35, z: -19.2, w: 2.7, d: 9.4 },
  reflectingBasin: { x: -4.6, z: -16.4, w: 2.15, d: 6.2 },
  gate: { x: -3.4, z: -19.55, w: 6.8, d: 0.55 },
}

export function roomCenter(id) {
  const r = ROOMS[id]
  return { x: r.x + r.w * 0.5, z: r.z + r.d * 0.5 }
}

export function roomContains(id, x, z, pad = 0) {
  const r = ROOMS[id]
  return x >= r.x - pad && x <= r.x + r.w + pad && z >= r.z - pad && z <= r.z + r.d + pad
}

/**
 * Curated viewpoints. Camera position + look target.
 * Designed as architectural photographs, not debug orbs.
 */
export const VIEWS = {
  overview: {
    id: 'overview',
    name: 'Exterior / Overview',
    floor: 0,
    position: [13.85, 6.15, 13.95],
    target: [-1.55, 1.95, 2.35],
  },
  entry: {
    id: 'entry',
    name: 'Entry',
    floor: 0,
    position: [1.85, 1.82, -16.55],
    target: [-5.55, 1.62, -9.05],
  },
  genkan: {
    id: 'genkan',
    name: 'Genkan',
    floor: 1,
    position: [-4.72, 1.56, -8.72],
    target: [-7.85, 1.18, -6.35],
  },
  great: {
    id: 'great',
    name: 'Great Room',
    floor: 1,
    position: [-7.05, 1.66, -0.85],
    target: [1.55, 1.48, 3.95],
  },
  dining: {
    id: 'dining',
    name: 'Dining',
    floor: 1,
    position: [7.72, 1.62, -4.28],
    target: [10.15, 1.18, -1.05],
  },
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen',
    floor: 1,
    position: [13.95, 1.66, -4.05],
    target: [17.55, 1.12, -0.55],
  },
  tea: {
    id: 'tea',
    name: 'Tea Room',
    floor: 1,
    position: [-12.25, 1.48, 0.25],
    target: [-15.85, 0.98, 3.55],
  },
  guest: {
    id: 'guest',
    name: 'Guest Suite',
    floor: 1,
    position: [-12.15, 1.58, -6.75],
    target: [-15.85, 1.08, -3.85],
  },
  courtyard: {
    id: 'courtyard',
    name: 'Courtyard',
    floor: 0,
    position: [7.15, 1.78, 6.35],
    target: [-1.15, 0.72, 8.85],
  },
  master: {
    id: 'master',
    name: 'Master Suite',
    floor: 2,
    position: [-10.05, 5.08, -8.75],
    target: [-14.85, 4.58, -5.35],
  },
  masterBath: {
    id: 'masterBath',
    name: 'Master Bathroom',
    floor: 2,
    position: [-9.95, 5.12, 0.45],
    target: [-11.85, 4.52, 3.55],
  },
  bed2: {
    id: 'bed2',
    name: 'Bedroom 2',
    floor: 2,
    position: [7.45, 5.1, -4.55],
    target: [10.25, 4.58, -2.15],
  },
  bed3: {
    id: 'bed3',
    name: 'Bedroom 3',
    floor: 2,
    position: [14.15, 5.1, -4.55],
    target: [17.35, 4.58, -2.85],
  },
  bed4: {
    id: 'bed4',
    name: 'Bedroom 4',
    floor: 2,
    position: [10.55, 5.1, 0.85],
    target: [13.55, 4.58, 2.95],
  },
  pool: {
    id: 'pool',
    name: 'Pool',
    floor: 0,
    position: [13.55, 2.25, 18.85],
    target: [5.15, 0.28, 15.55],
  },
  lounge: {
    id: 'lounge',
    name: 'Outdoor Lounge',
    floor: 0,
    position: [-3.15, 1.55, 18.15],
    target: [-7.55, 0.15, 15.55],
  },
  terrace: {
    id: 'terrace',
    name: 'Terrace',
    floor: 2,
    position: [-9.55, 5.22, 3.85],
    target: [-14.35, 4.68, 5.45],
  },
  stair: {
    id: 'stair',
    name: 'Staircase',
    floor: 1,
    position: [3.05, 1.68, 3.45],
    target: [5.55, 2.25, -0.75],
  },
  gallery: {
    id: 'gallery',
    name: 'Upper Gallery',
    floor: 2,
    position: [5.45, 5.16, -3.85],
    target: [-2.15, 3.85, -1.55],
  },
}

export const NAV_ORDER = [
  'overview',
  'entry',
  'genkan',
  'great',
  'dining',
  'kitchen',
  'tea',
  'guest',
  'courtyard',
  'stair',
  'gallery',
  'master',
  'masterBath',
  'terrace',
  'bed2',
  'bed3',
  'bed4',
  'pool',
  'lounge',
]

export const TOUR = [
  { view: 'overview', duration: 6.4, hold: 0.6 },
  { view: 'entry', duration: 5.2, hold: 0.35 },
  { view: 'genkan', duration: 4.6, hold: 0.4 },
  { view: 'great', duration: 6.0, hold: 0.55 },
  { view: 'courtyard', duration: 5.4, hold: 0.45 },
  { view: 'dining', duration: 4.6, hold: 0.35 },
  { view: 'kitchen', duration: 4.4, hold: 0.3 },
  { view: 'tea', duration: 5.0, hold: 0.45 },
  { view: 'stair', duration: 4.8, hold: 0.3 },
  { view: 'gallery', duration: 5.2, hold: 0.4 },
  { view: 'master', duration: 5.4, hold: 0.4 },
  { view: 'masterBath', duration: 5.2, hold: 0.45 },
  { view: 'terrace', duration: 4.6, hold: 0.3 },
  { view: 'pool', duration: 5.2, hold: 0.4 },
  { view: 'lounge', duration: 4.8, hold: 0.4 },
  { view: 'overview', duration: 6.8, hold: 1.0 },
]

/** Floating stair: runs north (−Z) through the east edge of the great room. */
export const STAIR = {
  x0: 4.55,
  x1: 6.15,
  z0: -3.55,
  z1: 3.85,
  y0: LEVEL.l1,
  y1: LEVEL.l2,
}

export function stairHeightAt(z) {
  const t = (STAIR.z1 - z) / (STAIR.z1 - STAIR.z0)
  if (t <= 0) return STAIR.y0
  if (t >= 1) return STAIR.y1
  return STAIR.y0 + t * (STAIR.y1 - STAIR.y0)
}

export function inStairVolume(x, z) {
  return x >= STAIR.x0 - 0.15 && x <= STAIR.x1 + 0.15 && z >= STAIR.z0 - 0.2 && z <= STAIR.z1 + 0.2
}

/** Building footprint (for walk floor snapping, excluding courtyard void). */
export function groundInteriorHeight(x, z) {
  if (inStairVolume(x, z)) return stairHeightAt(z)

  const l2Zones = [
    'gallery',
    'master',
    'dressing',
    'masterBath',
    'terrace',
    'bed2',
    'bed2bath',
    'bed3',
    'bed3bath',
    'bed4',
  ]
  // Upper occupancy is decided by caller using previous height; here we only
  // report whether a point sits over an L1 floor plate.
  const l1 = [
    'guest',
    'guestBath',
    'guestCloset',
    'westHall',
    'washitsu',
    'genkan',
    'great',
    'dining',
    'kitchen',
    'stairHall',
    'pantry',
    'powder',
    'engawaS',
  ]
  for (const id of l1) {
    if (roomContains(id, x, z, 0.12)) {
      if (id === 'genkan') return LEVEL.genkan
      if (id === 'courtyard') return LEVEL.grade
      return LEVEL.l1
    }
  }
  if (x >= EXTERIOR.poolDeck.x && x <= EXTERIOR.poolDeck.x + EXTERIOR.poolDeck.w &&
      z >= EXTERIOR.poolDeck.z && z <= EXTERIOR.poolDeck.z + EXTERIOR.poolDeck.d) {
    return 0.06
  }
  if (x >= EXTERIOR.lounge.x && x <= EXTERIOR.lounge.x + EXTERIOR.lounge.w &&
      z >= EXTERIOR.lounge.z && z <= EXTERIOR.lounge.z + EXTERIOR.lounge.d) {
    return -0.35
  }
  return LEVEL.grade
}

export function isUpperFloorPlate(x, z) {
  const ids = ['gallery', 'master', 'dressing', 'masterBath', 'terrace', 'bed2', 'bed2bath', 'bed3', 'bed3bath', 'bed4']
  return ids.some((id) => roomContains(id, x, z, 0.1))
}

/** Floor-plan drawing rects, keyed, with display labels. */
export const PLAN_ZONES = {
  1: [
    { id: 'genkan', label: 'Genkan', room: 'genkan' },
    { id: 'great', label: 'Great Room', room: 'great' },
    { id: 'dining', label: 'Dining', room: 'dining' },
    { id: 'kitchen', label: 'Kitchen', room: 'kitchen' },
    { id: 'tea', label: 'Tea Room', room: 'washitsu' },
    { id: 'guest', label: 'Guest Suite', room: 'guest' },
    { id: 'guestBath', label: 'Guest Bath', room: 'guestBath' },
    { id: 'powder', label: 'Powder', room: 'powder' },
    { id: 'pantry', label: 'Pantry', room: 'pantry' },
    { id: 'westHall', label: 'Hall', room: 'westHall' },
    { id: 'courtyard', label: 'Tsuboniwa', room: 'courtyard' },
  ],
  2: [
    { id: 'master', label: 'Master Suite', room: 'master' },
    { id: 'dressing', label: 'Dressing', room: 'dressing' },
    { id: 'masterBath', label: 'Master Bath', room: 'masterBath' },
    { id: 'terrace', label: 'Terrace', room: 'terrace' },
    { id: 'gallery', label: 'Gallery', room: 'gallery' },
    { id: 'bed2', label: 'Bedroom 2', room: 'bed2' },
    { id: 'bed2bath', label: 'Bath 2', room: 'bed2bath' },
    { id: 'bed3', label: 'Bedroom 3', room: 'bed3' },
    { id: 'bed3bath', label: 'Bath 3', room: 'bed3bath' },
    { id: 'bed4', label: 'Bedroom 4', room: 'bed4' },
  ],
}
