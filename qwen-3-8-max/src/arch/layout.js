// ——— KAGE HOUSE master plan ———
// All coordinates in meters. x → east, z → south (approach side), y → up.
// The plan: pavilions around a central tsuboniwa courtyard, double-height
// great room to the west, upper bar of bedrooms above the east wing,
// a bridge crossing into the great-room void.

export const GRADE = 0;
export const SLAB = 0.2;      // stone plinth / terra floors
export const FLOOR = 0.38;    // raised timber floors + engawa
export const UP = 3.8;        // upper finished floor
export const SLAB_T = 0.4;    // slab thickness
export const GF_CEIL = 3.4;   // single-storey ceiling
export const GREAT_TOP = 7.0; // great-room double height
export const UP_CEIL = 6.9;   // upper ceiling
export const EYE = 1.62;

export const SITE = { x1: -26, x2: 26, z1: -21, z2: 21 };

// ——— rooms: floor-plan data + curated camera views ———
// rect = [x1, z1, x2, z2]; view = { p: camera pos, t: look target }
export const ROOMS = [
  { id: 'exterior', name: 'Exterior', jp: '外観', floor: 0, group: 'Approach',
    rect: [8, 15, 20, 21], court: false,
    view: { p: [25.5, 6.2, 27.5], t: [-4, 2.6, 1.5] } },
  { id: 'approach', name: 'Entry Gate', jp: '門', floor: 0, group: 'Approach',
    rect: [9.5, 17, 14, 20.5], court: false,
    view: { p: [11.6, 1.7, 23.4], t: [11.3, 2.4, 12.5] } },
  { id: 'genkan', name: 'Genkan', jp: '玄関', floor: 0, group: 'Approach',
    rect: [7.2, 11.5, 15.2, 16.5], court: false,
    view: { p: [13.9, 1.7, 15.9], t: [8.2, 1.5, 12.1] } },

  { id: 'great', name: 'Great Room', jp: '大広間', floor: 0, group: 'Ground floor',
    rect: [-16, -5.5, -4, 6.5], court: false,
    view: { p: [-5.2, 2.6, 5.2], t: [-13.5, 1.7, -3.2] } },
  { id: 'courtyard', name: 'Courtyard', jp: '坪庭', floor: 0, group: 'Ground floor',
    rect: [-4, -4.5, 4, 4.5], court: true,
    view: { p: [4.72, 1.55, -3.4], t: [-2.4, 1.0, 2.0] } },
  { id: 'dining', name: 'Dining', jp: '食堂', floor: 0, group: 'Ground floor',
    rect: [-4, 6.5, 5.6, 12], court: false,
    view: { p: [4.4, 1.75, 11.1], t: [-3.2, 1.2, 7.6] } },
  { id: 'kitchen', name: 'Kitchen', jp: '厨房', floor: 0, group: 'Ground floor',
    rect: [9.6, 3, 15.2, 11.5], court: false,
    view: { p: [10.3, 1.7, 4.0], t: [13.9, 1.25, 9.6] } },
  { id: 'tea', name: 'Tea Room', jp: '茶室', floor: 0, group: 'Ground floor',
    rect: [-3, -11.5, 3, -5.5], court: false,
    view: { p: [1.6, 1.35, -6.4], t: [-1.4, 0.85, -10.6] } },
  { id: 'guest', name: 'Guest Suite', jp: '客間', floor: 0, group: 'Ground floor',
    rect: [-15.5, -13, -8.5, -7.5], court: false,
    view: { p: [-9.2, 1.6, -8.2], t: [-14.4, 1.1, -11.8] } },
  { id: 'pool', name: 'Pool Terrace', jp: '水盤', floor: 0, group: 'Garden',
    rect: [-16, 12.5, -2, 19.5], water: true, court: false,
    view: { p: [7.8, 2.0, 19.2], t: [-10, 1.5, 13.6] } },
  { id: 'lounge', name: 'Sunken Lounge', jp: '炉', floor: 0, group: 'Garden',
    rect: [0.5, 13.5, 5.5, 18], court: false,
    view: { p: [7.4, 1.9, 19.5], t: [2.8, 0.4, 15.6] } },

  { id: 'gallery', name: 'Gallery', jp: '回廊', floor: 1, group: 'First floor',
    rect: [4, -5.5, 5.8, 6.5], court: false,
    view: { p: [4.9, 5.35, -4.2], t: [-1.5, 2.6, 2.5] } },
  { id: 'bridge', name: 'Bridge', jp: '橋', floor: 1, group: 'First floor',
    rect: [-8.8, 5.3, -4, 6.5], court: false,
    view: { p: [-4.3, 5.35, 5.9], t: [-8.6, 4.5, 5.9] } },
  { id: 'master', name: 'Master Suite', jp: '主寝室', floor: 1, group: 'First floor',
    rect: [-4, 7.1, -0.6, 12], court: false,
    view: { p: [-1.1, 5.45, 11.3], t: [-3.4, 4.5, 9.2] } },
  { id: 'mbath', name: 'Master Bath', jp: '浴室', floor: 1, group: 'First floor',
    rect: [1.2, 7.1, 4.0, 12], court: false,
    view: { p: [3.6, 5.4, 7.6], t: [2.2, 4.3, 10.8] } },
  { id: 'mterr', name: 'Master Terrace', jp: '露台', floor: 1, group: 'First floor',
    rect: [-4, 12, 1.6, 14.4], court: false,
    view: { p: [-4.1, 5.5, 14.0], t: [1.4, 4.4, 11.6] } },
  { id: 'bed2', name: 'Bedroom 2', jp: '寝室二', floor: 1, group: 'First floor',
    rect: [5.8, -5.5, 10.2, -1.5], court: false,
    view: { p: [6.3, 5.4, -1.9], t: [9.6, 4.5, -3.6] } },
  { id: 'bed3', name: 'Bedroom 3', jp: '寝室三', floor: 1, group: 'First floor',
    rect: [5.8, -1.5, 10.2, 2.5], court: false,
    view: { p: [6.3, 5.4, 2.1], t: [9.6, 4.5, 0.4] } },
  { id: 'bed4', name: 'Bedroom 4', jp: '寝室四', floor: 1, group: 'First floor',
    rect: [5.8, 2.5, 10.2, 6.5], court: false,
    view: { p: [6.3, 5.4, 6.0], t: [9.6, 4.5, 4.4] } },
];

export const roomById = Object.fromEntries(ROOMS.map((r) => [r.id, r]));

// ——— walk-mode floor regions ———
// { r: [x1,z1,x2,z2], y: floor height, kind }
export const WALK_FLOORS = [
  // building — ground
  { r: [-16, -5.5, -4, 6.5], y: FLOOR },          // great room
  { r: [-4, 6.5, 5.6, 12], y: FLOOR },            // dining
  { r: [4, -5.5, 5.6, 6.5], y: FLOOR },           // corridor E
  { r: [-4, -5.5, 4, -4.5], y: FLOOR },           // north walk
  { r: [-15.5, -7.5, -4, -5.5], y: FLOOR },       // corridor NW
  { r: [-3, -11.5, 3, -5.5], y: FLOOR },          // tea
  { r: [-15.5, -13, -8.5, -7.5], y: FLOOR },      // guest suite
  { r: [5.6, -4.5, 9.6, 11.5], y: FLOOR },        // foyer
  { r: [9.6, 3, 15.2, 11.5], y: FLOOR },          // kitchen
  { r: [5.4, 11.5, 7.2, 14.1], y: FLOOR },        // powder
  { r: [7.2, 13.7, 15.2, 16.5], y: SLAB },        // genkan stone
  { r: [7.2, 11.5, 15.2, 13.7], y: FLOOR },       // entry raised
  { r: [-4, 4.5, 4, 6.5], y: FLOOR },             // south engawa
  { r: [-4.2, -4.7, 4.2, -4.3], y: FLOOR },       // north walk edge
  // courtyard + terraces
  { r: [-4, -4.5, 4, 4.5], y: 0.06 },             // courtyard gravel
  { r: [-16, 6.5, -2, 12.6], y: SLAB },           // south terrace
  { r: [-16.5, 12.6, -1.5, 19.8], y: 0.14 },      // pool deck
  { r: [7, 11, 16.2, 17.4], y: 0.1 },             // entry apron
  { r: [8.4, 16.5, 14.6, 19.6], y: 0.1 },         // approach landing
  // upper — L-shaped slab around the open courtyard
  { r: [-4, 5.3, 4, 12], y: UP, up: true },        // south bar (master + corridor)
  { r: [4, -5.5, 10.2, 6.8], y: UP, up: true },    // east bar north (gallery + bedrooms)
  { r: [4, 6.8, 6.1, 11.4], y: UP, up: true },     // west of stair void
  { r: [9.1, 6.8, 10.2, 11.4], y: UP, up: true },  // east of stair void
  { r: [4, 11.4, 10.2, 12], y: UP, up: true },     // landing strip
  { r: [-8.8, 5.3, -4, 6.5], y: UP, up: true },    // bridge
  { r: [-4, 12, 1.6, 14.4], y: UP, up: true },     // master terrace
];

// stair voids (cut through upper slab)
export const STAIR_VOID = [6.1, 6.8, 9.1, 11.4];
// courtyard void — open to sky, no upper slab
export const COURT_VOID = [-4, -4.5, 4, 5.3];

// flight A: west side, rises south→north; flight B: east side, north→south reversed
export const STAIR = {
  x1: 6.35, x2: 8.85, z1: 7.0, z2: 11.0,
  flightW: 1.15, riser: 0.18, treads: 10,
};
