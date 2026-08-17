import * as THREE from 'three';
import { M, scaled } from '../lib/materials.js';
import { FLOOR, SLAB, UP } from '../arch/layout.js';
import * as F from './furniture.js';
import { point, spot, interiorScales, exteriorScales } from '../light/lights.js';
import { makeKumiko } from '../arch/shoji.js';
import { upperGroup } from '../arch/structure.js';

const intG = new THREE.Group();

function put(g, x, y, z, rotY = 0) {
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  intG.add(g);
  return g;
}
function putU(g, x, y, z, rotY = 0) {
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  upperGroup.add(g);
  return g;
}

export function buildInteriors(scene) {
  scene.add(intG);
  greatRoom();
  dining();
  kitchen();
  entryGenkan();
  foyerStair();
  teaRoom();
  guestSuite();
  powderRoom();
  engawa();
  masterSuite();
  bedrooms();
  upperCirculation();
}

// ————— GREAT ROOM —————
function greatRoom() {
  const y = FLOOR;
  put(F.rug(6.4, 4.6, 0x7d7466), -10.4, y + 0.013, 0.6);

  // sofa — faces the north feature wall
  const s = F.sofa({ w: 4.4, d: 1.1, color: 0x55504a });
  put(s, -10.4, y, 2.0, Math.PI);
  const chaise = F.sofa({ w: 1.9, d: 1.0, color: 0x55504a });
  put(chaise, -13.0, y, 0.2, Math.PI / 2);

  put(F.coffeeTable(1.9, 1.0, 0.32), -10.4, y, 0.4);
  put(F.sideTable(0.45), -7.9, y, 2.4);
  put(F.sideTable(0.4), -13.3, y, 2.3);

  // lounge chairs by the courtyard glass
  put(F.loungeChair({ color: 0x71563e }), -5.7, y, -2.6, -Math.PI * 0.72);
  put(F.loungeChair({ color: 0x4e5a52 }), -5.6, y, -0.6, -Math.PI * 0.55);
  put(F.floorLamp(1.5), -5.1, y, -3.9);

  // north feature wall: media + shelving + art
  put(F.tvWall(3.6), -10.4, y, -5.24);
  put(F.shelfUnit(2.5, 2.3, 0.34, true), -13.5, y, -5.28);
  put(F.shelfUnit(2.2, 2.3, 0.34, true), -7.2, y, -5.28);

  // west wall art + kumiko panels flanking the window
  const art = F.artwork(1.5, 1.9, 7);
  put(art, -15.82, y + 1.55, -4.1, Math.PI / 2);
  const k1 = makeKumiko(1.1, 2.4);
  put(k1, -15.82, y + 1.5, 3.4, Math.PI / 2);
  const k2 = makeKumiko(1.1, 2.4);
  put(k2, -15.82, y + 1.5, -1.5, Math.PI / 2);

  // plants + objects
  put(F.pottedPlant(1.5), -4.9, y, 5.4);
  put(F.pottedPlant(1.1), -15.1, y, 5.6);
  put(F.ikebana(1.1), -7.9, y + 0.45, 2.4);

  // pendant cluster over the table — drops from the 7 m ceiling
  const p1 = F.lanternPendant(0.34, 4.1);
  put(p1, -10.9, 2.62, 0.4);
  const p2 = F.lanternPendant(0.24, 4.5);
  put(p2, -9.7, 2.2, 0.9);

  // cove light washing the north wall
  const cove = F.coveBar(11);
  cove.position.set(-10.3, 3.32, -5.12);
  intG.add(cove);

  point(-10.4, 4.9, 0.5, 0xffd3a0, 7, 12);
  point(-6.2, 1.9, 3.8, 0xffca8e, 2.2, 6);
  spot(-10.4, 6.8, 1.6, -10.4, 0.4, 0.8, { intensity: 30, angle: 0.55, pen: 0.6, dist: 16, shadow: true });
}

// ————— DINING —————
function dining() {
  const y = FLOOR;
  put(F.diningTable(2.8, 1.15), 0.8, y, 9.2);
  const chair = () => F.diningChair();
  for (let i = 0; i < 3; i++) {
    put(chair(), -0.3 + i * 1.1, y, 8.35, Math.PI);
    put(chair(), -0.3 + i * 1.1, y, 10.05, 0);
  }
  put(chair(), -0.85, y, 9.2, Math.PI / 2);
  put(chair(), 2.45, y, 9.2, -Math.PI / 2);

  const pend = F.pendantCluster(3, 0.62, 0.17, 0.85);
  put(pend, 0.8, 2.42, 9.2);

  put(F.sideboard(2.4), -3.7, y, 9.2, Math.PI / 2);
  put(F.artwork(1.1, 0.8, 12), -3.66, y + 1.75, 9.2, Math.PI / 2);
  put(F.ikebana(0.9), -3.55, y + 0.82, 8.4);
  put(F.pottedPlant(1.2), 4.9, y, 11.3);

  point(0.8, 2.7, 9.2, 0xffd0a0, 5, 8);
}

// ————— KITCHEN —————
function kitchen() {
  const y = FLOOR;
  put(F.island(3.4, 1.25), 12.35, y, 6.0);
  for (let i = 0; i < 3; i++) put(F.barStool(), 11.4 + i * 0.95, y, 7.15, Math.PI);

  put(F.kitchenRun(5.0, 0.92, true), 12.4, y, 3.42);
  // tall units + fridge along west wall
  put(F.fridge(), 9.98, y, 3.8, Math.PI / 2);
  put(F.tallUnit(0.7, 2.3), 9.98, y, 4.9, Math.PI / 2);
  put(F.tallUnit(0.7, 2.3), 9.98, y, 5.62, Math.PI / 2);
  put(F.tallUnit(0.7, 2.3, M.cabinetFace), 9.98, y, 9.6, Math.PI / 2);
  put(F.tallUnit(0.7, 2.3, M.cabinetFace), 9.98, y, 10.32, Math.PI / 2);

  const p1 = F.lanternPendant(0.17, 1.25);
  put(p1, 11.7, 2.42, 6.0);
  const p2 = F.lanternPendant(0.17, 1.25);
  put(p2, 13.0, 2.42, 6.0);

  put(F.pottedPlant(0.9), 14.7, y, 3.6);

  point(12.4, 2.9, 5.4, 0xffd3a2, 4.5, 8);
  point(12.6, 2.2, 8.8, 0xffcb92, 2.4, 6);
}

// ————— ENTRY + GENKAN —————
function entryGenkan() {
  // genkan stone zone
  put(F.bench(1.5, M.hinoki), 7.65, SLAB, 15.3, Math.PI / 2);
  const shoe = F.wardrobe(2.8, 1.1, 0.4, M.cabinetFace);
  put(shoe, 14.85, SLAB, 13.9, -Math.PI / 2);
  // pivot door slab (open, angled into the room)
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 2.6, 0.07),
    scaled(M.yakisugi, 1.4, 1.2)
  );
  door.position.set(11.5, SLAB + 1.3, 16.05);
  door.rotation.y = -0.5;
  door.castShadow = true;
  intG.add(door);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.6, 0.03), M.brass);
  handle.position.set(10.85, SLAB + 1.35, 15.72);
  intG.add(handle);

  // artwork facing the entrance
  put(F.artwork(1.0, 1.35, 5), 12.9, SLAB + 1.75, 11.58, Math.PI);
  // ikebana welcome piece
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 0.55), M.basaltHoned);
  plinth.position.set(9.9, FLOOR + 0.325, 12.6);
  plinth.castShadow = true;
  intG.add(plinth);
  put(F.ikebana(1.0), 9.9, FLOOR + 0.65, 12.6);

  point(11.6, 3.0, 14.2, 0xffcf9c, 3.2, 7);
}

// ————— FOYER + STAIR —————
function foyerStair() {
  const y = FLOOR;
  put(F.bench(1.7, M.walnut), 6.4, y, -3.6, Math.PI / 2);
  put(F.pottedPlant(1.35), 9.0, y, -3.9);
  put(F.artwork(0.9, 1.2, 9), 5.72, y + 1.7, -0.5, Math.PI / 2);
  // stair pendant — drops through the void
  const pend = F.lanternPendant(0.26, 2.3);
  put(pend, 7.6, 4.35, 9.0);
  point(7.6, 3.4, 4.0, 0xffcf9c, 3.4, 8);
}

// ————— TEA ROOM —————
function teaRoom() {
  const y = FLOOR;
  // tatami field — 3 × 6 mats
  const mat = M.tatami;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 6; j++) {
      const horiz = (i + j) % 2 === 0;
      const mw = horiz ? 1.78 : 0.88, md = horiz ? 0.88 : 1.78;
      const m = new THREE.Mesh(new THREE.BoxGeometry(mw, 0.05, md), scaled(mat, horiz ? 2 : 1, horiz ? 1 : 2));
      m.position.set(-2.68 + 0.9 + i * 1.79, y + 0.025, -10.86 + 0.45 + j * 0.9);
      m.receiveShadow = true;
      intG.add(m);
    }
  }
  // tokonoma — raised platform, dark back, scroll + ikebana
  const plat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.85), M.hinoki);
  plat.position.set(-1.2, y + 0.06, -11.0);
  plat.castShadow = true; plat.receiveShadow = true;
  intG.add(plat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 0.05), M.plasterDark);
  back.position.set(-1.2, y + 1.2, -11.42);
  intG.add(back);
  const scroll = F.artwork(0.55, 1.5, 21, M.steelFine);
  put(scroll, -1.55, y + 1.45, -11.38);
  put(F.ikebana(0.85), -0.7, y + 0.12, -11.0);

  put(F.lowTable(1.5, 0.9, 0.33), 0.6, y + 0.05, -8.3);
  put(F.zabuton(0x5c5148), -0.15, y + 0.09, -8.3, Math.PI / 2);
  put(F.zabuton(0x5c5148), 1.35, y + 0.09, -8.3, -Math.PI / 2);
  put(F.zabuton(0x4e5a52), 0.6, y + 0.09, -9.15);
  put(F.zabuton(0x4e5a52), 0.6, y + 0.09, -7.45, Math.PI);

  // warm low lantern
  const lant = F.lanternPendant(0.16, 0.75);
  put(lant, 0.6, 2.15, -8.3);
  point(0.4, 2.3, -8.4, 0xffc488, 2.6, 6);
}

// ————— GUEST SUITE —————
function guestSuite() {
  const y = FLOOR;
  const bed = F.bed({ w: 1.6, l: 2.05, frameMat: M.walnut, duvetColor: 0xcfc6b4 });
  put(bed, -13.85, y, -10.1, Math.PI / 2);
  put(F.nightstand(true), -14.9, y, -8.75);
  put(F.nightstand(false), -14.9, y, -11.45);
  put(F.bench(1.4, M.hinoki), -12.5, y, -10.1, Math.PI / 2);
  put(F.artwork(0.95, 0.7, 15), -15.32, y + 1.7, -10.1, Math.PI / 2);
  put(F.rug(2.6, 1.8, 0x8a8071), -12.6, y + 0.013, -10.1);
  put(F.pottedPlant(1.0), -9.2, y, -7.9);

  // bathroom
  const b = scaled(M.basalt, 1.4, 1.4);
  const bf = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.02, 2.76), b);
  bf.position.set(-9.75, y + 0.01, -11.6);
  bf.receiveShadow = true;
  intG.add(bf);
  put(F.vanity(1.1), -9.75, y, -10.35, Math.PI);
  const mir = F.mirror(0.9, 0.9, y + 1.55);
  put(mir, -9.75, 0, -10.24, Math.PI);
  put(F.toilet(), -10.62, y, -12.55, Math.PI / 2);
  const sh = F.shower(1.15, 0.95, 2.1);
  put(sh, -9.2, y, -12.4, Math.PI);
  point(-12.5, 2.7, -10.2, 0xffcf9c, 3.2, 7);
}

// ————— POWDER ROOM —————
function powderRoom() {
  const y = FLOOR;
  put(F.vanity(0.85, M.marble), 6.3, y, 13.72, Math.PI);
  put(F.mirror(0.7, 1.0, y + 1.5), 6.3, 0, 13.95, Math.PI);
  put(F.toilet(), 5.68, y, 12.25, Math.PI / 2);
  const cove = F.coveBar(1.4);
  cove.position.set(6.3, 2.55, 13.9);
  intG.add(cove);
}

// ————— ENGAWA —————
function engawa() {
  // south engawa furnishing — low bench facing the courtyard
  put(F.bench(2.2, M.hinoki), 0.5, FLOOR, 5.9);
}

// ————— MASTER SUITE (south bar) —————
function masterSuite() {
  const y = UP;
  // bedroom x[-4,-0.6] z[7.1,12] — headboard to the west glass
  const bed = F.bed({ w: 2.0, l: 2.15, frameMat: M.hinoki, duvetColor: 0xe2dccb });
  putU(bed, -2.75, y, 9.55, Math.PI / 2);
  putU(F.nightstand(true), -3.7, y, 8.2);
  putU(F.nightstand(true), -3.7, y, 10.9);
  putU(F.bench(1.7, M.walnut), -1.5, y, 9.55, Math.PI / 2);
  putU(F.rug(2.9, 2.5, 0x95897a), -1.9, y + 0.013, 9.55);
  const dresser = F.sideboard(1.9, 0.66);
  putU(dresser, -0.85, y, 10.6, -Math.PI / 2);
  putU(F.mirror(0.85, 1.15, y + 1.55), -0.68, 0, 10.6, -Math.PI / 2);
  putU(F.loungeChair({ color: 0x7a6a56 }), -1.1, y, 7.95, -Math.PI * 0.78);
  putU(F.floorLamp(1.45), -0.75, y, 7.5);
  putU(F.pottedPlant(1.2), -3.55, y, 11.5);
  point(-2.2, y + 2.5, 9.5, 0xffd0a0, 4.0, 9);

  // dressing room x[-0.6,1.2] z[7.1,12]
  putU(F.wardrobe(2.4, 2.35, 0.55), 0.92, y, 10.5, -Math.PI / 2);
  putU(F.wardrobe(1.3, 2.35, 0.55, M.cabinetDark), 0.55, y, 11.7, Math.PI);
  putU(F.mirror(0.7, 1.9, y + 1.2), -0.5, 0, 8.2, Math.PI / 2);
  putU(F.zabuton(0x6a6258), 0.25, y + 0.05, 8.9);
  const cove = F.coveBar(1.6);
  cove.position.set(0.3, y + 2.55, 10.5);
  cove.rotation.y = Math.PI / 2;
  upperGroup.add(cove);

  // master bath x[1.2,4] z[7.1,12] — stone floor
  const bf = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.025, 4.86), scaled(M.basalt, 1.6, 2.4));
  bf.position.set(2.6, y + 0.012, 9.55);
  bf.receiveShadow = true;
  upperGroup.add(bf);
  const tub = F.hinokiTub(1.75, 0.95, 0.68);
  putU(tub, 1.82, y + 0.02, 9.0, Math.PI / 2);
  putU(F.vanity(1.7, M.marble), 3.72, y, 8.1, -Math.PI / 2);
  putU(F.mirror(1.5, 1.0, y + 1.55), 3.93, 0, 8.1, -Math.PI / 2);
  putU(F.toilet(), 3.72, y, 10.3, -Math.PI / 2);
  putU(F.shower(1.4, 1.1, 2.15), 2.9, y, 11.35, Math.PI);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.68, 0.5), M.basaltHoned);
  plinth.position.set(1.7, y + 0.34, 7.55);
  plinth.castShadow = true;
  upperGroup.add(plinth);
  putU(F.ikebana(0.8), 1.7, y + 0.68, 7.55);
  const strip = F.coveBar(3.4, { color: 0xffc88e });
  strip.position.set(3.9, y + 2.45, 9.4);
  strip.rotation.y = Math.PI / 2;
  upperGroup.add(strip);
  point(2.6, y + 2.4, 9.4, 0xffc890, 4.0, 8);

  // terrace x[-4,1.6] z[12,14.4]
  putU(F.lounger(), -2.9, y + 0.02, 13.3, 0.2);
  putU(F.lounger(), -1.5, y + 0.02, 13.4, -0.12);
  putU(F.pottedPlant(0.9), 1.1, y + 0.02, 13.9);
  const pl = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.42), M.basalt);
  pl.position.set(-3.3, y + 0.21, 14.1);
  pl.castShadow = true;
  upperGroup.add(pl);
  putU(F.pottedPlant(0.7), -3.7, y + 0.42, 14.1);
}

// ————— SECONDARY BEDROOMS (east bar) —————
function bedroomFurniture({ zC, frameMat, duvet, rugColor, artSeed, accent }) {
  const y = UP;
  // bed head to the east window wall
  const bed = F.bed({ w: 1.6, l: 2.05, frameMat, duvetColor: duvet });
  putU(bed, 9.05, y, zC, -Math.PI / 2);
  putU(F.nightstand(true), 9.85, y, zC - 1.35);
  putU(F.nightstand(false), 9.85, y, zC + 1.35);
  putU(F.rug(2.0, 1.5, rugColor), 7.5, y + 0.013, zC);
  putU(F.desk(1.25), 6.05, y, zC + 0.55, Math.PI / 2);
  putU(F.diningChair(), 6.6, y, zC + 0.55, -Math.PI / 2);
  putU(F.artwork(0.75, 0.95, artSeed), 5.9, y + 1.65, zC - 0.7, Math.PI / 2);
  return y;
}
function wetRoom(z0, flip) {
  const y = UP;
  const zC = z0 + 0.825;
  const bf = new THREE.Mesh(new THREE.BoxGeometry(4.36, 0.02, 1.61), scaled(M.basalt, 1.8, 0.8));
  bf.position.set(8.0, y + 0.01, zC);
  bf.receiveShadow = true;
  upperGroup.add(bf);
  putU(F.vanity(1.15), 6.45, y, z0 + 0.35, 0);
  putU(F.mirror(0.95, 0.75, y + 1.45), 6.45, 0, z0 + 0.2);
  putU(F.toilet(), 8.15, y, z0 + 0.3, flip ? Math.PI : 0);
  putU(F.shower(1.25, 0.85, 2.0), 9.6, y, zC, -Math.PI / 2);
}
function bedrooms() {
  // bedroom 2 · north — walnut + charcoal
  bedroomFurniture({ zC: -2.68, frameMat: M.walnut, duvet: 0xc9c2b2, rugColor: 0x77706a, artSeed: 41, accent: 0x5c5148 });
  putU(F.pottedPlant(0.85), 6.1, UP, -4.9);
  wetRoom(-5.5, false);
  point(8.0, UP + 2.4, -2.6, 0xffd0a0, 3.2, 8);

  // bedroom 3 · middle — pale hinoki, bench accent
  bedroomFurniture({ zC: 1.32, frameMat: M.hinoki, duvet: 0xe6e0d0, rugColor: 0x8d8374, artSeed: 51, accent: 0x4e5a52 });
  putU(F.bench(1.2, M.hinoki), 7.4, UP, 1.9);
  wetRoom(-1.5, true);
  point(8.0, UP + 2.4, 1.4, 0xffd0a0, 3.2, 8);

  // bedroom 4 · south — oak tones + sage
  bedroomFurniture({ zC: 5.32, frameMat: M.walnut, duvet: 0xb9bfa8, rugColor: 0x7f7a6c, artSeed: 61, accent: 0x6a6258 });
  putU(F.pottedPlant(0.85), 9.7, UP, 6.1);
  wetRoom(2.5, false);
  point(8.0, UP + 2.4, 5.4, 0xffd0a0, 3.2, 8);
}

// ————— GALLERY / CORRIDOR / BRIDGE —————
function upperCirculation() {
  const y = UP;
  // gallery runner beside the courtyard
  putU(F.rug(1.25, 9.5, 0x6e675e), 4.9, y + 0.013, 0.4);
  putU(F.bench(1.7, M.hinoki), 4.9, y, -4.8);
  putU(F.pottedPlant(1.0), 5.3, y, 6.0);

  // corridor along the master bar — runner + art
  putU(F.rug(6.8, 1.15, 0x756d62), -0.6, y + 0.013, 6.25);
  putU(F.artwork(0.75, 1.0, 71), -4.45, y + 1.6, 7.0, Math.PI / 2);

  // stair gallery wall art + landing plant
  putU(F.artwork(0.8, 1.05, 77), 4.09, y + 1.6, 9.2, -Math.PI / 2);
  putU(F.pottedPlant(0.9), 9.6, y, 11.6);
  const pend = F.lanternPendant(0.2, 1.4);
  putU(pend, 7.6, 5.2, 9.0);

  // bridge reading nook over the great room
  putU(F.rug(2.4, 1.05, 0x756d62), -7.4, y + 0.013, 5.9);
  putU(F.loungeChair({ color: 0x6a5c4c }), -8.0, y, 5.7, Math.PI * 0.42);
  putU(F.loungeChair({ color: 0x4e5a52 }), -6.9, y, 5.65, Math.PI * 0.62);
  putU(F.sideTable(0.42), -7.4, y, 6.3);
  putU(F.floorLamp(1.3), -8.4, y, 6.3);
  point(-7.3, y + 2.2, 5.9, 0xffca92, 2.2, 6);

  point(4.9, y + 2.4, -2.0, 0xffd0a0, 2.6, 8);
  point(4.9, y + 2.4, 4.0, 0xffd0a0, 2.6, 8);
  point(-2.6, y + 2.4, 6.2, 0xffd0a0, 2.6, 8);
}
