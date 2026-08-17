import {
  MeshStandardMaterial,
  MeshPhysicalMaterial,
  DoubleSide,
  Color,
  SRGBColorSpace,
  ClampToEdgeWrapping,
} from 'three'
import {
  woodAlbedo,
  woodRoughness,
  woodNormal,
  concreteAlbedo,
  plasterAlbedo,
  stoneAlbedo,
  gravelAlbedo,
  mossAlbedo,
  tatamiAlbedo,
  fabricAlbedo,
  marbleAlbedo,
  paperAlbedo,
  leatherAlbedo,
  roughnessMap,
  grassAlbedo,
  inkPainting,
} from './textures.js'

const lib = {}

function std(params) {
  const m = new MeshStandardMaterial(params)
  m.envMapIntensity = params.envMapIntensity ?? 0.62
  return m
}

function phys(params) {
  const m = new MeshPhysicalMaterial(params)
  m.envMapIntensity = params.envMapIntensity ?? 1.0
  return m
}

export function createMaterials() {
  if (lib.ready) return lib

  const hinokiMap = woodAlbedo({
    key: 'hinoki',
    base: [198, 166, 118],
    dark: [150, 114, 72],
    pore: [98, 72, 44],
  })
  const yakiMap = woodAlbedo({
    key: 'yaki',
    base: [38, 34, 30],
    dark: [16, 14, 12],
    pore: [8, 8, 8],
    ringScale: 36,
  })
  const walnutMap = woodAlbedo({
    key: 'walnut',
    base: [92, 62, 38],
    dark: [52, 32, 20],
    pore: [30, 18, 12],
    ringScale: 22,
  })
  const soffitMap = woodAlbedo({
    key: 'soffit',
    base: [186, 154, 108],
    dark: [138, 104, 66],
  })

  lib.hinoki = std({
    map: hinokiMap,
    roughnessMap: woodRoughness({ key: 'hinokiR' }),
    normalMap: woodNormal({ key: 'hinokiN' }),
    roughness: 0.62,
    metalness: 0.0,
    color: new Color('#dcc298'),
  })
  lib.hinoki.normalScale.set(0.35, 0.35)

  lib.hinokiSmooth = std({
    map: hinokiMap,
    roughness: 0.38,
    metalness: 0.02,
    color: new Color('#e4cc9e'),
  })

  lib.yakisugi = std({
    map: yakiMap,
    roughnessMap: woodRoughness({ key: 'yakiR' }),
    normalMap: woodNormal({ key: 'yakiN' }),
    roughness: 0.78,
    metalness: 0.04,
    color: new Color('#6a645c'),
  })
  lib.yakisugi.normalScale.set(0.45, 0.45)

  lib.walnut = std({
    map: walnutMap,
    roughness: 0.48,
    metalness: 0.02,
    color: new Color('#c4a078'),
  })

  lib.soffit = std({
    map: soffitMap,
    roughness: 0.55,
    color: new Color('#ddc49a'),
  })

  lib.concrete = std({
    map: concreteAlbedo(),
    roughnessMap: roughnessMap({ key: 'conc', lo: 150, hi: 230 }),
    roughness: 0.92,
    metalness: 0.0,
    color: new Color('#b4aea2'),
  })

  lib.plaster = std({
    map: plasterAlbedo(),
    roughness: 0.88,
    color: new Color('#e4d8c8'),
  })

  lib.plasterWarm = std({
    map: plasterAlbedo({ key: 'warm' }),
    roughness: 0.86,
    color: new Color('#ead8c4'),
  })

  lib.basalt = std({
    map: stoneAlbedo({ key: 'basalt', dark: true }),
    roughnessMap: roughnessMap({ key: 'basalt', lo: 120, hi: 210 }),
    roughness: 0.74,
    metalness: 0.06,
    color: new Color('#8a888c'),
  })

  lib.sandstone = std({
    map: stoneAlbedo({ key: 'sand', dark: false }),
    roughness: 0.82,
    color: new Color('#d2c6b2'),
  })

  lib.gravel = std({
    map: gravelAlbedo(),
    roughness: 0.95,
    color: new Color('#c8c0b0'),
  })

  lib.moss = std({
    map: mossAlbedo(),
    roughness: 0.96,
    color: new Color('#7d9a58'),
  })

  lib.lawn = std({
    map: grassAlbedo(),
    roughness: 0.94,
    color: new Color('#6d8a4e'),
  })

  lib.tatami = std({
    map: tatamiAlbedo(),
    roughness: 0.9,
    color: new Color('#d7c48a'),
  })

  lib.marble = phys({
    map: marbleAlbedo(),
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2,
    color: new Color('#f4eee6'),
  })

  lib.stoneHoned = std({
    map: marbleAlbedo(),
    roughness: 0.42,
    metalness: 0.02,
    color: new Color('#e6ddd2'),
  })

  lib.steel = phys({
    color: new Color('#1a1a1c'),
    metalness: 0.88,
    roughness: 0.32,
    roughnessMap: roughnessMap({ key: 'steel', lo: 60, hi: 140 }),
  })

  lib.steelSoft = phys({
    color: new Color('#2a2a2e'),
    metalness: 0.72,
    roughness: 0.46,
  })

  lib.bronze = phys({
    color: new Color('#8a6a42'),
    metalness: 0.75,
    roughness: 0.38,
  })

  lib.chrome = phys({
    color: new Color('#d8d8de'),
    metalness: 0.95,
    roughness: 0.12,
  })

  lib.blackCeramic = phys({
    color: new Color('#1c1c1e'),
    metalness: 0.08,
    roughness: 0.28,
    clearcoat: 0.4,
    clearcoatRoughness: 0.2,
  })

  lib.whiteCeramic = phys({
    color: new Color('#f3f1ec'),
    metalness: 0.04,
    roughness: 0.22,
    clearcoat: 0.5,
    clearcoatRoughness: 0.15,
  })

  lib.glass = phys({
    color: new Color('#c8d6de'),
    metalness: 0.06,
    roughness: 0.045,
    transmission: 0.0,
    transparent: true,
    opacity: 0.16,
    side: DoubleSide,
    depthWrite: false,
    envMapIntensity: 1.55,
  })

  lib.glassClear = phys({
    color: new Color('#dfe8ee'),
    metalness: 0.0,
    roughness: 0.03,
    transparent: true,
    opacity: 0.14,
    side: DoubleSide,
    depthWrite: false,
    envMapIntensity: 1.6,
  })

  lib.water = phys({
    color: new Color('#6a8a8a'),
    metalness: 0.02,
    roughness: 0.08,
    transparent: true,
    opacity: 0.55,
    side: DoubleSide,
    envMapIntensity: 1.8,
  })

  lib.paper = phys({
    map: paperAlbedo(),
    color: new Color('#f6eedc'),
    roughness: 0.72,
    metalness: 0,
    transparent: true,
    opacity: 0.78,
    side: DoubleSide,
    transmission: 0,
    depthWrite: false,
  })

  lib.linen = std({
    map: fabricAlbedo({ key: 'linen', rgb: [214, 204, 188] }),
    roughness: 0.86,
    color: new Color('#e8dcc8'),
  })

  lib.linenDark = std({
    map: fabricAlbedo({ key: 'char', rgb: [48, 46, 44] }),
    roughness: 0.84,
    color: new Color('#3a3632'),
  })

  lib.linenMoss = std({
    map: fabricAlbedo({ key: 'moss', rgb: [70, 78, 58] }),
    roughness: 0.85,
    color: new Color('#5a624c'),
  })

  lib.linenClay = std({
    map: fabricAlbedo({ key: 'clay', rgb: [140, 96, 74] }),
    roughness: 0.85,
    color: new Color('#a87858'),
  })

  lib.linenInk = std({
    map: fabricAlbedo({ key: 'ink', rgb: [36, 40, 48] }),
    roughness: 0.82,
    color: new Color('#2c3038'),
  })

  lib.leather = std({
    map: leatherAlbedo(),
    roughness: 0.62,
    color: new Color('#6a4030'),
  })

  lib.rug = std({
    map: fabricAlbedo({ key: 'rug', rgb: [120, 88, 64] }),
    roughness: 0.95,
    color: new Color('#8a6a4a'),
  })

  lib.rugNight = std({
    map: fabricAlbedo({ key: 'rug2', rgb: [48, 52, 56] }),
    roughness: 0.95,
    color: new Color('#3a3e44'),
  })

  lib.soil = std({
    color: new Color('#3a3228'),
    roughness: 0.96,
  })

  lib.bark = std({
    map: woodAlbedo({
      key: 'bark',
      base: [78, 58, 40],
      dark: [40, 28, 18],
      ringScale: 8,
    }),
    roughness: 0.92,
    color: new Color('#8a6a4c'),
  })

  lib.barkDark = std({
    color: new Color('#3a322c'),
    roughness: 0.9,
  })

  lib.leafMaple = std({
    color: new Color('#b85a32'),
    roughness: 0.72,
    side: DoubleSide,
  })

  lib.leafMapleDeep = std({
    color: new Color('#8a3420'),
    roughness: 0.74,
    side: DoubleSide,
  })

  lib.leafPine = std({
    color: new Color('#3d5a38'),
    roughness: 0.78,
    side: DoubleSide,
  })

  lib.leafBamboo = std({
    color: new Color('#6a8a42'),
    roughness: 0.7,
    side: DoubleSide,
  })

  lib.bambooCulm = std({
    color: new Color('#c6b070'),
    roughness: 0.48,
  })

  lib.grassBlade = std({
    color: new Color('#6a7e48'),
    roughness: 0.7,
    side: DoubleSide,
  })

  lib.emissiveWarm = std({
    color: new Color('#1a120c'),
    emissive: new Color('#ffb060'),
    emissiveIntensity: 1.4,
    roughness: 0.4,
  })

  lib.emissiveSoft = std({
    color: new Color('#201810'),
    emissive: new Color('#ffcc88'),
    emissiveIntensity: 0.85,
    roughness: 0.5,
  })

  lib.emissiveCool = std({
    color: new Color('#101216'),
    emissive: new Color('#a8c4d8'),
    emissiveIntensity: 0.7,
    roughness: 0.4,
  })

  lib.shade = std({
    color: new Color('#f0e6d2'),
    roughness: 0.7,
    emissive: new Color('#f0d8b0'),
    emissiveIntensity: 0.15,
  })

  lib.blackout = std({
    color: new Color('#111111'),
    roughness: 0.9,
  })

  lib.art = []
  for (let i = 0; i < 8; i++) {
    const m = std({
      map: inkPainting({ seed: 11 + i * 13 }),
      roughness: 0.62,
      metalness: 0,
    })
    // clamp art so it doesn't tile
    if (m.map) {
      m.map.wrapS = ClampToEdgeWrapping
      m.map.wrapT = ClampToEdgeWrapping
      m.map.colorSpace = SRGBColorSpace
    }
    lib.art.push(m)
  }

  lib.ready = true
  return lib
}

export function getMaterials() {
  return lib.ready ? lib : createMaterials()
}

export function setArtificalEmissive(intensityScale) {
  if (!lib.ready) return
  lib.emissiveWarm.emissiveIntensity = 1.4 * intensityScale
  lib.emissiveSoft.emissiveIntensity = 0.85 * intensityScale
  lib.emissiveCool.emissiveIntensity = 0.7 * intensityScale
  lib.shade.emissiveIntensity = 0.12 + 0.55 * intensityScale
}
