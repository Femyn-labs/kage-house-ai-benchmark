import * as THREE from 'three';
import { M, G, scaled } from '../lib/materials.js';
import {
  SLAB, FLOOR, UP, GF_CEIL, GREAT_TOP, UP_CEIL,
} from './layout.js';

// ——— registries ———
export const colliders = [];          // {x1,z1,x2,z2,y0,y1}
export const roofGroup = new THREE.Group();      // lifted/hidden in dollhouse
export const upperShell = new THREE.Group();     // upper exterior walls — hidden in dollhouse
export const upperGroup = new THREE.Group();     // entire upper floor — lifted in dollhouse
export const archGroup = new THREE.Group();      // everything architectural

const B = (w, h, d, mat) => {
  const m = new THREE.Mesh(G.box, mat);
  m.scale.set(w, h, d);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

function boxAt(g, x, y, z, w, h, d, mat, o = {}) {
  const m = B(w, h, d, mat);
  m.position.set(x, y, z);
  if (o.noCast) m.castShadow = false;
  if (o.noRecv) m.receiveShadow = false;
  g.add(m);
  return m;
}

function addCollider(x1, z1, x2, z2, y0, y1) {
  colliders.push({ x1: Math.min(x1, x2), z1: Math.min(z1, z2), x2: Math.max(x1, x2), z2: Math.max(z1, z2), y0, y1 });
}

// ——— glazing: glass pane + slim steel frame ———
export function glazing(width, height, opts = {}) {
  const g = new THREE.Group();
  const { mullions = Math.max(1, Math.round(width / 1.5)), rail = 0.05 } = opts;
  // glass
  const glass = new THREE.Mesh(G.plane, opts.rail ? M.glassRail : M.glass);
  glass.scale.set(width, height, 1);
  glass.renderOrder = 5;
  g.add(glass);
  // frame
  const fm = M.steelFine;
  boxAt(g, 0, height / 2 - rail / 2, 0, width, rail, 0.05, fm);
  boxAt(g, 0, -height / 2 + rail / 2, 0, width, rail, 0.05, fm);
  for (let i = 0; i <= mullions; i++) {
    const x = -width / 2 + (width * i) / mullions;
    boxAt(g, x, 0, 0, 0.05, height, 0.055, fm);
  }
  return g;
}

function placeGlazing(parent, axis, fixed, a0, a1, y0, y1, opts) {
  const w = a1 - a0, h = y1 - y0;
  const g = glazing(w, h, opts);
  if (axis === 'x') { g.rotation.y = Math.PI / 2; g.position.set(fixed, y0 + h / 2, (a0 + a1) / 2); }
  else g.position.set((a0 + a1) / 2, y0 + h / 2, fixed);
  parent.add(g);
  return g;
}

// ——— wall builder with openings ———
// spec: { a:[x,z], b:[x,z], y0, y1, t, m, skin?, o:[{a,b,y0,y1,glass?,rail?}], collide:true }
// a/b are endpoints along a principal axis; opening.a/b measured along same axis.
function wall(g, spec) {
  const { y0, y1, t, m } = spec;
  const alongX = Math.abs(spec.b[0] - spec.a[0]) > Math.abs(spec.b[1] - spec.a[1]);
  const fixed = alongX ? (spec.a[1] + spec.b[1]) / 2 : (spec.a[0] + spec.b[0]) / 2;
  const s0 = alongX ? spec.a[0] : spec.a[1];
  const s1 = alongX ? spec.b[0] : spec.b[1];
  const lo = Math.min(s0, s1), hi = Math.max(s0, s1);
  const ops = (spec.o || []).slice().sort((p, q) => p.a - q.a);
  const solids = [];
  let cur = lo;
  for (const op of ops) {
    if (op.a > cur + 0.001) solids.push([cur, op.a]);
    const oy0 = op.y0 ?? y0, oy1 = op.y1 ?? y1;
    if (oy0 > y0 + 0.001) seg(g, op.a, op.b, y0, oy0);           // sill
    if (oy1 < y1 - 0.001) seg(g, op.a, op.b, oy1, y1);           // head
    if (op.glass) placeGlazing(g, alongX ? 'z' : 'x', fixed,
      Math.min(op.a, op.b), Math.max(op.a, op.b), oy0, oy1, { rail: op.rail, mullions: op.mullions });
    // floor-level glazing blocks walking
    if (op.glass && !op.rail && oy0 < y0 + 0.5 && spec.collide !== false) {
      if (alongX) addCollider(Math.min(op.a, op.b), fixed - t / 2, Math.max(op.a, op.b), fixed + t / 2, oy0, oy1);
      else addCollider(fixed - t / 2, Math.min(op.a, op.b), fixed + t / 2, Math.max(op.a, op.b), oy0, oy1);
    }
    cur = op.b;
  }
  if (cur < hi - 0.001) solids.push([cur, hi]);
  for (const [a, b] of solids) seg(g, a, b, y0, y1, true);

  function seg(parent, a, b, yy0, yy1, solidCollider = false) {
    const len = b - a, h = yy1 - yy0;
    const mid = (a + b) / 2;
    let mesh;
    if (alongX) mesh = boxAt(parent, mid, (yy0 + yy1) / 2, fixed, len, h, t, m);
    else mesh = boxAt(parent, fixed, (yy0 + yy1) / 2, mid, t, h, len, m);
    if (spec.dhUpper) { upperShell.add(mesh); parent.remove(mesh); upperShell.position.set(0, 0, 0); }
    // exterior skin
    if (spec.skin) {
      const off = (spec.skinSide ?? 1) * (t / 2 + 0.035);
      let sk;
      if (alongX) sk = boxAt(parent, mid, (yy0 + yy1) / 2, fixed + off, len + t, h, 0.07, spec.skin);
      else sk = boxAt(parent, fixed + off, (yy0 + yy1) / 2, mid, 0.07, h, len + t, spec.skin);
      if (spec.dhUpper) { upperShell.add(sk); parent.remove(sk); }
    }
    if (spec.collide !== false && solidCollider) {
      if (alongX) addCollider(a, fixed - t / 2, b, fixed + t / 2, yy0, yy1);
      else addCollider(fixed - t / 2, a, fixed + t / 2, b, yy0, yy1);
    }
    return mesh;
  }
}

// ————————————————————— build —————————————————————

export function buildStructure(scene) {
  scene.add(archGroup, roofGroup, upperShell, upperGroup);
  groundPlatform();
  groundFloors();
  groundWalls();
  upperSlab();
  upperWalls();
  columns();
  stairs();
  railings();
  roofs();
}

// ——— platform + floors ———
function groundPlatform() {
  // concrete plinth under the whole house (visible 20 cm edge)
  const zones = [
    [-16.4, -5.9, -3.6, 6.9],     // great room
    [-4.4, 6.5, 6.0, 12.4],       // dining
    [3.6, -5.9, 6.0, 6.9],        // corridor E + north walk
    [-15.9, -7.9, -3.6, -5.1],    // corridor NW
    [-3.4, -11.9, 3.4, -4.3],     // tea
    [-15.9, -13.4, -8.1, -7.1],   // guest
    [5.2, -4.9, 10.0, 12.0],      // foyer
    [9.2, 2.6, 15.6, 11.9],       // kitchen
    [5.0, 11.1, 7.6, 14.5],       // powder
    [6.8, 11.1, 15.6, 16.9],      // entry
  ];
  const mat = scaled(M.basalt, 0.35);
  for (const [x1, z1, x2, z2] of zones) {
    boxAt(archGroup, (x1 + x2) / 2, SLAB / 2, (z1 + z2) / 2, x2 - x1, SLAB, z2 - z1, mat);
  }
}

function groundFloors() {
  const wood = scaled(M.hinokiFloor, 0.22, 0.22);
  const zones = [
    [-16, -5.5, -4, 6.5],   // great
    [-4, 6.5, 5.6, 12],     // dining
    [4, -5.5, 5.6, 6.5],    // corridor E
    [-15.5, -7.5, -4, -5.5],// corridor NW
    [-4, -5.5, 4, -4.5],    // north walk
    [5.6, -4.5, 9.6, 11.5], // foyer
    [9.6, 3, 15.2, 11.5],   // kitchen
    [5.4, 11.5, 7.2, 14.1], // powder
    [7.2, 11.5, 15.2, 13.7],// entry raised
    [-4, 4.5, 4, 6.5],      // south engawa
  ];
  for (const [x1, z1, x2, z2] of zones) {
    const f = boxAt(archGroup, (x1 + x2) / 2, (SLAB + FLOOR) / 2, (z1 + z2) / 2, x2 - x1, FLOOR - SLAB, z2 - z1, wood);
    f.castShadow = false;
  }
  // genkan stone floor stays at slab level — paving insert
  const pav = scaled(M.paving, 1.6, 1.3);
  boxAt(archGroup, 11.2, SLAB + 0.006, 15.1, 7.6, 0.012, 2.7, pav).castShadow = false;
}

// ——— ground walls ———
function groundWalls() {
  const pl = M.plaster, plw = M.plasterWarm, yk = M.yakisugi;
  const Y = SLAB, T = 0.24;

  // — great room —
  wall(archGroup, { a: [-16, -5.5], b: [-4, -5.5], y0: Y, y1: GREAT_TOP, t: 0.3, m: pl,
    o: [{ a: -9.3, b: -8.1, y0: Y, y1: 2.7 }] });                                   // gN (+door to corridor NW)
  wall(archGroup, { a: [-16, 6.5], b: [-16, -5.5], y0: Y, y1: GREAT_TOP, t: 0.3, m: pl, skin: yk,
    o: [{ a: -2.5, b: 2.5, y0: 1.0, y1: 3.4, glass: true, mullions: 3 }] });       // gW
  // gE — courtyard glass; bridge opening z 5.3..6.5
  wall(archGroup, { a: [-4, 6.5], b: [-4, -5.5], y0: Y, y1: GREAT_TOP, t: 0.18, m: M.steelFine, collide: true,
    o: [
      { a: -5.4, b: 5.3, y0: 0.42, y1: 6.75, glass: true, mullions: 7 },
      { a: 5.3, b: 6.5, y0: UP, y1: GREAT_TOP, glass: false },                      // bridge passes
      { a: 5.3, b: 6.5, y0: 0.42, y1: UP - 0.05, glass: true, mullions: 1 },        // glass under bridge
    ] });
  // gS — full glass to terrace
  placeGlazing(archGroup, 'z', 6.5, -15.85, -4.15, 0.42, 6.75, { mullions: 7 });
  wall(archGroup, { a: [-15.85, 6.5], b: [-4.15, 6.5], y0: 6.75, y1: GREAT_TOP, t: 0.2, m: pl });
  addCollider(-15.85, 6.44, -4.15, 6.56, 0.42, GREAT_TOP);

  // — dining —
  wall(archGroup, { a: [-4, 6.5], b: [-4, 12], y0: Y, y1: GF_CEIL, t: 0.26, m: plw });          // dW
  wall(archGroup, { a: [5.6, 6.5], b: [5.6, 12], y0: Y, y1: GF_CEIL, t: 0.24, m: plw,
    o: [{ a: 8.2, b: 10.2, y0: Y, y1: 3.25 }] });                                              // dE
  wall(archGroup, { a: [-4, 12], b: [5.6, 12], y0: Y, y1: GF_CEIL, t: 0.24, m: plw, skin: yk, skinSide: 1,
    o: [{ a: -3.85, b: 5.45, y0: 0.42, y1: 3.3, glass: true, mullions: 6 }] });                // dS
  placeGlazing(archGroup, 'z', 6.5, -3.85, 1.1, 0.42, 3.3, { mullions: 3 });                   // dN glass W
  placeGlazing(archGroup, 'z', 6.5, 2.5, 3.95, 0.42, 3.3, { mullions: 1 });                    // dN glass E
  // opening 1.1..2.5 is a slid-open panel to the engawa
  wall(archGroup, { a: [-3.85, 6.5], b: [3.95, 6.5], y0: 3.3, y1: GF_CEIL, t: 0.2, m: plw });
  addCollider(-3.85, 6.42, 1.1, 6.58, 0.42, GF_CEIL);
  addCollider(2.5, 6.42, 3.95, 6.58, 0.42, GF_CEIL);

  // — corridor E (gallery beside courtyard) —
  placeGlazing(archGroup, 'x', 4, -5.4, 6.4, 0.42, 3.3, { mullions: 7 });                       // glass to courtyard
  wall(archGroup, { a: [4, -5.4], b: [4, 6.4], y0: 3.3, y1: GF_CEIL, t: 0.16, m: pl });
  addCollider(3.94, -5.4, 4.06, 6.4, 0.42, GF_CEIL);
  wall(archGroup, { a: [5.6, 6.5], b: [5.6, -5.5], y0: Y, y1: GF_CEIL, t: 0.24, m: pl,
    o: [{ a: -4.3, b: -3.1, y0: Y, y1: 3.2 }] });                                              // cEe

  // — foyer / stair hall —
  wall(archGroup, { a: [5.6, -4.5], b: [9.6, -4.5], y0: Y, y1: GF_CEIL, t: 0.26, m: yk,
    o: [{ a: 6.3, b: 9.0, y0: 2.35, y1: 3.25, glass: true, mullions: 3 }] });                  // fN clerestory
  wall(archGroup, { a: [9.6, -4.5], b: [9.6, 3], y0: Y, y1: GF_CEIL, t: 0.26, m: yk, skin: yk, skinSide: 1,
    o: [{ a: -2.4, b: 1.6, y0: 1.0, y1: 3.1, glass: true, mullions: 3 }] });                   // fE window
  wall(archGroup, { a: [9.6, 3], b: [9.6, 11.5], y0: Y, y1: GF_CEIL, t: 0.24, m: pl,
    o: [{ a: 6.6, b: 8.2, y0: Y, y1: 3.2 }] });                                                // kitchen door
  wall(archGroup, { a: [9.6, 11.5], b: [9.6, 12], y0: Y, y1: GF_CEIL, t: 0.24, m: pl });
  wall(archGroup, { a: [5.4, 11.5], b: [9.6, 11.5], y0: Y, y1: GF_CEIL, t: 0.24, m: pl,
    o: [{ a: 5.9, b: 6.8, y0: Y, y1: 2.4 }, { a: 7.3, b: 9.1, y0: Y, y1: 3.25 }] });           // powder door + genkan pass

  // — kitchen —
  wall(archGroup, { a: [15.2, 3], b: [15.2, 11.5], y0: Y, y1: GF_CEIL, t: 0.26, m: pl, skin: yk, skinSide: 1,
    o: [{ a: 4.0, b: 10.6, y0: 0.42, y1: 3.25, glass: true, mullions: 4 }] });                 // kE garden glass
  wall(archGroup, { a: [9.6, 3], b: [15.2, 3], y0: Y, y1: GF_CEIL, t: 0.26, m: pl, skin: yk, skinSide: -1,
    o: [{ a: 10.2, b: 14.6, y0: 1.15, y1: 2.6, glass: true, mullions: 3 }] });                 // kN window
  wall(archGroup, { a: [9.6, 11.5], b: [15.2, 11.5], y0: Y, y1: GF_CEIL, t: 0.24, m: pl,
    o: [{ a: 10.2, b: 11.4, y0: Y, y1: 2.6 }] });                                              // kS service

  // — powder —
  wall(archGroup, { a: [5.4, 14.1], b: [7.2, 14.1], y0: Y, y1: 2.9, t: 0.22, m: yk, skinSide: 1,
    o: [{ a: 5.9, b: 6.7, y0: 1.1, y1: 2.3, glass: true, mullions: 1 }] });
  wall(archGroup, { a: [5.4, 11.5], b: [5.4, 14.1], y0: Y, y1: 2.9, t: 0.22, m: yk });
  wall(archGroup, { a: [7.2, 11.5], b: [7.2, 14.1], y0: Y, y1: 2.9, t: 0.22, m: pl });

  // — entry / genkan —
  wall(archGroup, { a: [7.2, 16.5], b: [15.2, 16.5], y0: Y, y1: 3.5, t: 0.28, m: yk,
    o: [
      { a: 10.3, b: 12.1, y0: Y, y1: 2.9 },                                                    // door opening (door added separately)
      { a: 12.1, b: 14.3, y0: 0.42, y1: 3.0, glass: true, mullions: 2 },                       // sidelight
      { a: 7.7, b: 9.7, y0: 0.95, y1: 2.5, glass: true, mullions: 2 },                         // window
    ] });
  wall(archGroup, { a: [15.2, 11.5], b: [15.2, 16.5], y0: Y, y1: 3.5, t: 0.28, m: yk,
    o: [{ a: 12.9, b: 15.6, y0: 0.95, y1: 2.6, glass: true, mullions: 2 }] });
  wall(archGroup, { a: [7.2, 14.1], b: [7.2, 16.5], y0: Y, y1: 3.5, t: 0.26, m: yk,
    o: [{ a: 14.7, b: 16.1, y0: 0.42, y1: 2.9, glass: true, mullions: 1 }] });

  // — tea room —
  wall(archGroup, { a: [-3, -11.5], b: [3, -11.5], y0: Y, y1: 3.0, t: 0.24, m: plw, skin: yk, skinSide: -1,
    o: [{ a: -2.6, b: -1.2, y0: 1.4, y1: 2.55, glass: true, mullions: 1 }] });
  wall(archGroup, { a: [3, -11.5], b: [3, -5.5], y0: Y, y1: 3.0, t: 0.24, m: plw, skin: yk, skinSide: 1,
    o: [{ a: -9.7, b: -8.5, y0: 1.2, y1: 2.4, glass: true, mullions: 1 }] });
  wall(archGroup, { a: [-3, -11.5], b: [-3, -5.5], y0: Y, y1: 3.0, t: 0.24, m: plw, skin: yk, skinSide: -1,
    o: [{ a: -9.7, b: -8.5, y0: 1.2, y1: 2.4, glass: true, mullions: 1 }] });
  wall(archGroup, { a: [-3, -5.5], b: [3, -5.5], y0: Y, y1: 3.0, t: 0.2, m: plw,
    o: [{ a: -2.82, b: 2.82, y0: Y, y1: 2.85 }] });                                            // shoji opening

  // — corridor NW —
  wall(archGroup, { a: [-15.5, -7.5], b: [-8.5, -7.5], y0: Y, y1: 3.3, t: 0.24, m: pl,
    o: [{ a: -13.3, b: -12.3, y0: Y, y1: 2.5 }, { a: -10.1, b: -9.1, y0: Y, y1: 2.5 }] });     // guest doors
  wall(archGroup, { a: [-8.5, -7.5], b: [-4, -7.5], y0: Y, y1: 3.3, t: 0.24, m: pl, skin: yk, skinSide: -1,
    o: [{ a: -7.9, b: -4.6, y0: 0.7, y1: 2.9, glass: true, mullions: 2 }] });                  // west garden glass
  wall(archGroup, { a: [-15.5, -5.5], b: [-15.5, -7.5], y0: Y, y1: 3.3, t: 0.22, m: pl,
    o: [{ a: -7.3, b: -5.7, y0: 0.42, y1: 3.15, glass: true, mullions: 1 }] });                // end glass

  // — guest suite —
  wall(archGroup, { a: [-15.5, -7.5], b: [-15.5, -13], y0: Y, y1: 3.2, t: 0.26, m: pl, skin: yk, skinSide: -1,
    o: [{ a: -12.1, b: -9.1, y0: 0.9, y1: 2.6, glass: true, mullions: 2 }] });
  wall(archGroup, { a: [-15.5, -13], b: [-8.5, -13], y0: Y, y1: 3.2, t: 0.26, m: pl, skin: yk, skinSide: -1,
    o: [{ a: -14.6, b: -11.6, y0: 0.9, y1: 2.6, glass: true, mullions: 2 }] });
  wall(archGroup, { a: [-8.5, -13], b: [-8.5, -7.5], y0: Y, y1: 3.2, t: 0.26, m: pl, skin: yk, skinSide: 1,
    o: [{ a: -12.2, b: -9.6, y0: 0.42, y1: 2.9, glass: true, mullions: 2 }] });
  wall(archGroup, { a: [-11, -13], b: [-11, -10.2], y0: Y, y1: 3.0, t: 0.16, m: pl,
    o: [{ a: -11.5, b: -10.7, y0: Y, y1: 2.3 }] });
  wall(archGroup, { a: [-11, -10.2], b: [-8.5, -10.2], y0: Y, y1: 3.0, t: 0.16, m: pl,
    o: [{ a: -9.5, b: -8.8, y0: Y, y1: 2.3 }] });
  wall(archGroup, { a: [-15.5, -10.2], b: [-11, -10.2], y0: Y, y1: 3.0, t: 0.16, m: pl });
}

// ——— upper slab — L-shape wrapping the open courtyard ———
function upperSlab() {
  const mat = scaled(M.basalt, 0.3);
  // pieces avoid the courtyard void (x[-4,4] z[-4.5,5.3]) and stair void
  const pieces = [
    [-4, 5.3, 4, 12],         // south bar — master suite + corridor
    [4, -5.5, 10.2, 6.8],     // east bar north — gallery + bedrooms
    [4, 6.8, 6.1, 11.4],      // west of stair void (stair gallery)
    [9.1, 6.8, 10.2, 11.4],   // east of stair void
    [4, 11.4, 10.2, 12],      // south of stair void (landing)
  ];
  for (const [x1, z1, x2, z2] of pieces) {
    boxAt(upperGroup, (x1 + x2) / 2, GF_CEIL + (UP - GF_CEIL) / 2, (z1 + z2) / 2,
      x2 - x1, UP - GF_CEIL, z2 - z1, mat);
  }
  const wood = scaled(M.oakFloor, 0.22, 0.22);
  for (const [x1, z1, x2, z2] of pieces) {
    boxAt(upperGroup, (x1 + x2) / 2, UP - 0.02, (z1 + z2) / 2, x2 - x1 - 0.02, 0.04, z2 - z1 - 0.02, wood).castShadow = false;
  }
  // bridge slab — cantilevers into the great-room void
  boxAt(upperGroup, -6.4, UP - 0.09, 5.9, 4.8, 0.18, 1.2, mat);
  boxAt(upperGroup, -6.4, UP - 0.015, 5.9, 4.7, 0.035, 1.1, wood).castShadow = false;
  // master terrace slab (cantilever south)
  boxAt(upperGroup, -1.2, UP - 0.09, 13.2, 5.6, 0.18, 2.4, mat);
  boxAt(upperGroup, -1.2, UP - 0.015, 13.2, 5.5, 0.035, 2.3, wood).castShadow = false;
  // slab edge fascia — dark steel bands
  const f = M.steelFine;
  const band = (x, z, w, d) => boxAt(upperGroup, x, GF_CEIL + 0.21, z, w, 0.42, d, f);
  band(0, 12, 8.06, 0.06); band(0, 5.3, 8.06, 0.06);
  band(-4, 8.65, 0.06, 6.76); band(4, 8.65, 0.06, 6.76);
  band(7.1, -5.5, 6.26, 0.06); band(10.2, 3.25, 0.06, 17.56);
  band(7.1, 12, 6.26, 0.06); band(4, -1.4, 0.06, 9.86);
  band(7.6, 6.8, 3.0, 0.05); band(7.6, 11.4, 3.0, 0.05);
  band(6.1, 9.1, 0.05, 4.6); band(9.1, 9.1, 0.05, 4.6);
}

// ——— upper walls ———
function upperWalls() {
  const yk = M.yakisugi, pl = M.plaster;
  const Y0 = UP, Y1 = UP_CEIL;
    const g = upperGroup;

  // — east bar envelope (bedroom wing) —
  wall(g, { a: [4, -5.5], b: [10.2, -5.5], y0: Y0, y1: Y1, t: 0.26, m: yk,
    o: [
      { a: 4.3, b: 5.5, y0: Y0 + 1.5, y1: Y0 + 2.75, glass: true, mullions: 1 },
      { a: 6.4, b: 9.6, y0: Y0 + 0.75, y1: Y0 + 2.2, glass: true, mullions: 2 },
    ] });
  wall(g, { a: [10.2, -5.5], b: [10.2, 12], y0: Y0, y1: Y1, t: 0.26, m: yk,
    o: [
      { a: -4.6, b: -2.4, y0: Y0 + 0.75, y1: Y0 + 2.2, glass: true, mullions: 2 },
      { a: -0.6, b: 1.6, y0: Y0 + 0.75, y1: Y0 + 2.2, glass: true, mullions: 2 },
      { a: 3.4, b: 5.6, y0: Y0 + 0.75, y1: Y0 + 2.2, glass: true, mullions: 2 },
      { a: 7.3, b: 10.5, y0: Y0 + 0.5, y1: Y0 + 2.7, glass: true, mullions: 2 },
    ] });
  // bedroom-4 south wall (over kitchen)
  wall(g, { a: [5.8, 6.5], b: [10.2, 6.5], y0: Y0, y1: Y1, t: 0.24, m: yk,
    o: [{ a: 6.6, b: 9.4, y0: Y0 + 0.9, y1: Y0 + 2.6, glass: true, mullions: 2 }] });
  // south — master glass to terrace + bath window + landing window
  wall(g, { a: [-4, 12], b: [10.2, 12], y0: Y0, y1: Y1, t: 0.26, m: yk,
    o: [
      { a: -3.7, b: 1.3, y0: Y0 + 0.25, y1: Y0 + 2.8, glass: true, mullions: 4 },
      { a: 1.6, b: 3.4, y0: Y0 + 1.2, y1: Y0 + 2.6, glass: true, mullions: 1 },
      { a: 6.6, b: 9.4, y0: Y0 + 0.9, y1: Y0 + 2.6, glass: true, mullions: 2 },
    ] });
  // west — bridge opening, master glass, terrace parapet
  wall(g, { a: [-4, 14.4], b: [-4, 5.3], y0: Y0, y1: Y1, t: 0.26, m: yk,
    o: [
      { a: 5.3, b: 6.5, y0: Y0, y1: Y0 + 2.6 },                        // bridge passes through
      { a: 7.6, b: 11.5, y0: Y0 + 0.25, y1: Y0 + 2.8, glass: true, mullions: 3 },
      { a: 12.0, b: 14.4, y0: Y0, y1: Y0 + 0.45 },                     // terrace parapet
    ] });

  // — corridor north wall z=5.3 — overlooks great room / engawa —
  wall(g, { a: [-4, 5.3], b: [4, 5.3], y0: Y0, y1: Y1, t: 0.14, m: M.steelFine,
    o: [{ a: -3.95, b: 3.95, y0: Y0 + 0.2, y1: Y0 + 2.7, glass: true, mullions: 5 }] });

  // — bedroom partitions (x=5.8) + wet-room walls —
  wall(g, { a: [5.8, -5.5], b: [5.8, 6.5], y0: Y0, y1: Y1, t: 0.16, m: pl,
    o: [
      { a: -2.25, b: -1.55, y0: Y0, y1: Y0 + 2.4 },
      { a: 1.75, b: 2.45, y0: Y0, y1: Y0 + 2.4 },
      { a: 5.65, b: 6.35, y0: Y0, y1: Y0 + 2.4 },
    ] });
  wall(g, { a: [5.8, -3.85], b: [10.2, -3.85], y0: Y0, y1: Y1, t: 0.14, m: pl,
    o: [{ a: 8.9, b: 9.7, y0: Y0, y1: Y0 + 2.3 }] });
  wall(g, { a: [5.8, 0.15], b: [10.2, 0.15], y0: Y0, y1: Y1, t: 0.14, m: pl,
    o: [{ a: 8.9, b: 9.7, y0: Y0, y1: Y0 + 2.3 }] });
  wall(g, { a: [5.8, 2.5], b: [10.2, 2.5], y0: Y0, y1: Y1, t: 0.14, m: pl });
  wall(g, { a: [5.8, 4.15], b: [10.2, 4.15], y0: Y0, y1: Y1, t: 0.14, m: pl,
    o: [{ a: 8.9, b: 9.7, y0: Y0, y1: Y0 + 2.3 }] });

  // — master suite partitions (south bar x -4..4) —
  wall(g, { a: [-4, 7.1], b: [4, 7.1], y0: Y0, y1: Y1, t: 0.16, m: pl,
    o: [
      { a: -3.4, b: -2.2, y0: Y0, y1: Y0 + 2.4 },
      { a: -0.2, b: 0.8, y0: Y0, y1: Y0 + 2.4 },
      { a: 1.6, b: 2.8, y0: Y0, y1: Y0 + 2.4 },
    ] });
  wall(g, { a: [-0.6, 7.1], b: [-0.6, 12], y0: Y0, y1: Y1, t: 0.14, m: pl,
    o: [{ a: 8.6, b: 9.8, y0: Y0, y1: Y0 + 2.4 }] });
  wall(g, { a: [1.2, 7.1], b: [1.2, 12], y0: Y0, y1: Y1, t: 0.14, m: pl,
    o: [{ a: 7.8, b: 9.0, y0: Y0, y1: Y0 + 2.4 }] });
}

// ——— columns ———
function columns() {
  const steel = M.steel;
  const col = (x, z, y0, y1, r = 0.09, mat = steel) => {
    const c = new THREE.Mesh(G.cylLow, mat);
    c.scale.set(r * 2, y1 - y0, r * 2);
    c.position.set(x, (y0 + y1) / 2, z);
    c.castShadow = true;
    archGroup.add(c);
    addCollider(x - r - 0.05, z - r - 0.05, x + r + 0.05, z + r + 0.05, y0, y1);
  };
  col(-15.9, 6.38, FLOOR, GREAT_TOP, 0.11);
  col(-10.0, 6.38, FLOOR, GREAT_TOP, 0.11);
  col(-4.12, 6.38, FLOOR, GREAT_TOP, 0.11);
  col(-4.1, -5.4, FLOOR, GREAT_TOP, 0.1);
  // bridge support inside the great room
  col(-8.4, 5.9, FLOOR, UP - 0.18, 0.08);
  col(12.9, 18.8, 0.1, 3.25, 0.07, M.steelFine);
  col(-3.7, -4.42, SLAB, 3.0, 0.06, M.steelFine);
  col(3.7, -4.42, SLAB, 3.0, 0.06, M.steelFine);
}

// ——— railings (bridge, gallery, terrace) ———
function railings() {
  const glassRail = (x1, z1, x2, z2, y0, h = 1.05) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const g = glazing(len, h, { rail: true, mullions: Math.max(1, Math.round(len / 1.6)) });
    g.position.set((x1 + x2) / 2, y0 + h / 2, (z1 + z2) / 2);
    if (Math.abs(x2 - x1) < 0.01) g.rotation.y = Math.PI / 2;
    upperGroup.add(g);
    const cap = boxAt(upperGroup, (x1 + x2) / 2, y0 + h, (z1 + z2) / 2,
      Math.abs(x2 - x1) > 0.01 ? len : 0.06, 0.05, Math.abs(x2 - x1) > 0.01 ? 0.06 : len, M.walnut);
    cap.castShadow = false;
    addCollider(Math.min(x1, x2) - 0.03, Math.min(z1, z2) - 0.03, Math.max(x1, x2) + 0.03, Math.max(z1, z2) + 0.03, y0, y0 + h);
  };
  // bridge rails
  glassRail(-8.8, 5.3, -4, 5.3, UP);
  glassRail(-8.8, 6.5, -4, 6.5, UP);
  glassRail(-8.8, 5.3, -8.8, 6.5, UP);
  // stair void rails
  glassRail(6.1, 6.8, 6.1, 11.4, UP);
  glassRail(6.1, 6.8, 9.1, 6.8, UP);
  glassRail(9.1, 6.8, 9.1, 11.4, UP);
  glassRail(6.1, 11.4, 7.6, 11.4, UP);
  // gallery west edge — open to the courtyard below
  glassRail(4, -5.5, 4, 5.3, UP);
  // master terrace rails
  glassRail(-4, 14.4, 1.6, 14.4, UP);
  glassRail(-4, 12.0, -4, 14.4, UP);
  glassRail(1.6, 12.0, 1.6, 14.4, UP);
}

// ——— roofs ———
function roofs() {
  const top = scaled(M.roofMetal, 6, 6);
  const soffit = scaled(M.hinokiWall, 0.4, 0.4);
  const fascia = M.steelFine;
  const roof = (x1, z1, x2, z2, y0, y1, group = roofGroup) => {
    const w = x2 - x1, d = z2 - z1;
    const geo = new THREE.BoxGeometry(w, y1 - y0, d);
    const mats = [fascia, fascia, top, soffit, fascia, fascia];
    const m = new THREE.Mesh(geo, mats);
    m.position.set((x1 + x2) / 2, (y0 + y1) / 2, (z1 + z2) / 2);
    m.castShadow = true; m.receiveShadow = true;
    group.add(m);
    return m;
  };
  roof(-17.6, -6.4, -3.3, 8.9, GREAT_TOP, GREAT_TOP + 0.42);   // great room
  roof(3.3, -6.3, 10.9, 12.7, UP_CEIL, UP_CEIL + 0.42);        // upper — east bar
  roof(-4.7, 4.6, 3.3, 12.7, UP_CEIL, UP_CEIL + 0.42);         // upper — south bar
  roof(9.2, 2.3, 16.1, 12.2, GF_CEIL, GF_CEIL + 0.34);         // kitchen
  roof(6.9, 11.0, 16.0, 17.3, 3.5, 3.78);                      // entry
  roof(9.1, 16.5, 13.9, 19.6, 3.28, 3.44);                     // entry canopy
  roof(-3.95, -12.5, 3.95, -4.05, 3.0, 3.32);                  // tea room
  roof(5.05, 11.1, 7.55, 14.5, 2.9, 3.08);                     // powder
  roof(-16.3, -13.8, -8.0, -6.9, 3.2, 3.54);                   // guest wing
}

// ——— stairs (floating switchback) ———
function stairs() {
  const oak = scaled(M.oakFloor, 0.5, 0.5);
  const steel = M.steelFine;
  const g = new THREE.Group();
  archGroup.add(g);

  const rise = 0.18, run = 0.31;
  const baseY = FLOOR;
  const flight = (xMid, zStart, dir, n, yBase) => {
    for (let i = 0; i < n; i++) {
      const z = zStart + dir * (i + 0.5) * run;
      const y = yBase + (i + 1) * rise;
      boxAt(g, xMid, y - 0.03, z, 1.12, 0.055, run - 0.02, oak);
      boxAt(g, xMid, y - 0.09, z, 0.3, 0.05, 0.05, steel);
    }
    // stringer plate
    const len = Math.hypot(n * run, n * rise);
    const ang = Math.atan2(n * rise, n * run) * dir;
    const str = boxAt(g, xMid, 0, 0, 0.05, 0.42, len, steel);
    str.rotation.x = ang;
    str.position.set(xMid, yBase + (n * rise) / 2 + 0.06, zStart + dir * (n * run) / 2);
  };

  // flight A: west side, south→north, 10 risers to the landing
  flight(6.93, 11.0, -1, 9, baseY);
  // landing
  boxAt(g, 7.6, baseY + 10 * rise - 0.03, 7.45, 2.5, 0.06, 0.95, oak);
  // flight B: east side, north→south, 8 risers toward the upper slab
  flight(8.27, 7.95, 1, 8, baseY + 10 * rise);
  // final tread reaching the upper landing strip
  boxAt(g, 8.27, UP - 0.03, 11.05, 1.12, 0.055, 0.75, oak);

  // handrails — slim flat walnut rail + steel posts
  const rail = (x, z0, z1, y0, y1, dir) => {
    const len = Math.hypot(z1 - z0, y1 - y0);
    const r = boxAt(g, x, (y0 + y1) / 2 + 0.5, (z0 + z1) / 2, 0.045, 0.09, len, M.walnut);
    r.rotation.x = Math.atan2(y1 - y0, Math.abs(z1 - z0)) * dir;
    for (let i = 0; i <= 4; i++) {
      const t = i / 4;
      boxAt(g, x, y0 + (y1 - y0) * t + 0.25, z0 + (z1 - z0) * t, 0.02, 0.5, 0.02, M.steelFine);
    }
  };
  rail(6.4, 10.9, 8.1, baseY + rise, baseY + 9 * rise, -1);
  rail(8.84, 8.2, 10.9, baseY + 11 * rise, UP - rise, 1);
}
