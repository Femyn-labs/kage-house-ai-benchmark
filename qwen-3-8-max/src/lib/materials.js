import * as THREE from 'three';
import { T } from './textures.js';

// ——— shared material library ———

const std = (o) => new THREE.MeshStandardMaterial(o);
const phys = (o) => new THREE.MeshPhysicalMaterial(o);

/** clone material with a scaled texture repeat (for large surfaces) */
export function scaled(mat, rx, ry = rx) {
  const m = mat.clone();
  for (const k of ['map', 'roughnessMap', 'normalMap']) {
    if (m[k]) {
      m[k] = m[k].clone();
      m[k].repeat.set(rx, ry);
      m[k].needsUpdate = true;
    }
  }
  return m;
}

/** emissive-capable material tracked by the lighting system */
export const glowMats = [];
export function glow(color = 0xffd9a8, base = 0x1b1713) {
  const m = std({ color: base, emissive: color, emissiveIntensity: 0, roughness: 0.6 });
  m.userData.base = 1;
  m.userData.cur = 0;
  glowMats.push(m);
  return m;
}

export const M = {
  // timber
  hinokiFloor: std({ map: T.hinokiFloor, roughnessMap: T.hinokiFloorRough, roughness: 1 }),
  hinokiWall: std({ map: T.hinokiFine, color: 0xf3e6cd, roughness: 0.62 }),
  hinoki: std({ map: T.hinokiFine, color: 0xe9d8ba, roughness: 0.55 }),
  hinokiFine: std({ map: T.hinokiFine, color: 0xe9d8ba, roughness: 0.55 }),
  oakFloor: std({ map: T.oakFloor, roughnessMap: T.oakFloorRough, roughness: 1 }),
  walnut: std({ map: T.walnut, roughness: 0.45 }),
  yakisugi: std({ map: T.yakisugi, roughnessMap: T.yakisugiRough, roughness: 1 }),
  // stone / concrete / plaster
  concrete: std({ map: T.concrete, roughnessMap: T.concreteRough, roughness: 1 }),
  plaster: std({ map: T.plaster, roughness: 0.92 }),
  plasterWarm: std({ map: T.plaster, color: 0xf3e2c8, roughness: 0.9 }),
  plasterDark: std({ map: T.plasterDark, roughness: 0.92 }),
  basalt: std({ map: T.basalt, roughnessMap: T.basaltRough, roughness: 1 }),
  basaltHoned: std({ map: T.basalt, color: 0xcfc9c2, roughness: 0.32 }),
  paving: std({ map: T.paving, roughnessMap: T.pavingRough, roughness: 1 }),
  gravel: std({ map: T.gravel, roughness: 0.96 }),
  gravelRaked: std({ map: T.gravelRaked, roughness: 0.96 }),
  moss: std({ map: T.moss, roughness: 1 }),
  soil: std({ map: T.soil, roughness: 1 }),
  tatami: std({ map: T.tatami, roughness: 0.92 }),
  travertine: std({ map: T.travertine, roughnessMap: T.travertineRough, roughness: 1 }),
  marble: std({ map: T.marble, roughness: 0.16 }),
  stoneCounter: std({ map: T.travertine, roughness: 0.3 }),
  // textiles
  fabric: std({ map: T.fabric, roughness: 0.94 }),
  rug: std({ map: T.rug, roughness: 0.97 }),
  leather: std({ color: 0x4a3a2c, roughness: 0.6 }),
  linen: std({ map: T.fabric, color: 0xe9e2d2, roughness: 0.95 }),
  // screens / paper
  paper: std({ map: T.paper, roughness: 0.9, side: THREE.DoubleSide }),
  shoji: phys({
    map: T.paper, color: 0xfaf4e6, roughness: 0.85, side: THREE.DoubleSide,
    transparent: true, opacity: 0.92, depthWrite: false,
  }),
  // metals
  steel: std({ color: 0x2b2c30, metalness: 0.88, roughness: 0.42 }),
  steelFine: std({ color: 0x1e1f23, metalness: 0.85, roughness: 0.3 }),
  brass: std({ color: 0x9a7a48, metalness: 1.0, roughness: 0.34 }),
  chrome: std({ color: 0xd9dde0, metalness: 1.0, roughness: 0.14 }),
  mirror: std({ color: 0xe4e9ec, metalness: 1.0, roughness: 0.045, envMapIntensity: 2.4 }),
  // glass
  glass: phys({
    color: 0xa8bcb9, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.16,
    side: THREE.DoubleSide, envMapIntensity: 1.5, depthWrite: false,
  }),
  glassRail: phys({
    color: 0xb9ccc9, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.13,
    side: THREE.DoubleSide, envMapIntensity: 1.4, depthWrite: false,
  }),
  // roofing / exterior
  roofMetal: std({ map: T.roofMetal, roughness: 0.55, metalness: 0.5 }),
  bark: std({ map: T.bark, roughness: 0.95 }),
  ceramicWhite: std({ color: 0xf2f0ea, roughness: 0.16 }),
  ceramicDark: std({ color: 0x232327, roughness: 0.28 }),
  matteBlack: std({ color: 0x121214, roughness: 0.85 }),
  poolShell: std({ color: 0x162224, roughness: 0.35 }),
  // planting (flat-shaded, set per-mesh color variants below)
  foliage: std({ color: 0x50703e, roughness: 0.95, flatShading: true }),
  foliageDark: std({ color: 0x3a5530, roughness: 0.95, flatShading: true }),
  foliageLight: std({ color: 0x68854a, roughness: 0.95, flatShading: true }),
  maple: std({ color: 0xb85c30, roughness: 0.92, flatShading: true }),
  mapleDeep: std({ color: 0x933f24, roughness: 0.92, flatShading: true }),
  pine: std({ color: 0x41604a, roughness: 0.95, flatShading: true }),
  bambooLeaf: std({ color: 0x6e8a4a, roughness: 0.9, flatShading: true, side: THREE.DoubleSide }),
  bambooCane: std({ color: 0x8a9a58, roughness: 0.7 }),
  trunk: std({ map: T.bark, roughness: 0.95 }),
  trunkDark: std({ map: T.bark, color: 0x9a8a7a, roughness: 0.95 }),
  // interior accents
  charcoal: std({ color: 0x2a2a2c, roughness: 0.7 }),
  cabinetFace: std({ map: T.hinokiFine, color: 0xd9c6a4, roughness: 0.5 }),
  cabinetDark: std({ map: T.yakisugi, color: 0xb0a89e, roughness: 0.8 }),
};

// small helper geometries reused everywhere
export const G = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 20),
  cylLow: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
  sph: new THREE.SphereGeometry(0.5, 18, 14),
  ico: new THREE.IcosahedronGeometry(0.5, 1),
  plane: new THREE.PlaneGeometry(1, 1),
};
