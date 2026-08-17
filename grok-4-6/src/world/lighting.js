import {
  DirectionalLight,
  HemisphereLight,
  AmbientLight,
  PointLight,
  SpotLight,
  Color,
  Vector3,
  Group,
  Fog,
  BackSide,
  Mesh,
  SphereGeometry,
  ShaderMaterial,
} from 'three'
import { group, box, cyl } from '../core/kit.js'
import { LEVEL, ROOMS, EXTERIOR } from './layout.js'
import { setArtificalEmissive } from '../core/materials.js'

const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`
const SKY_FRAG = /* glsl */ `
  varying vec3 vDir;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uGround;
  uniform vec3 uSunDir;
  uniform float uSunGlow;
  void main() {
    float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 col = mix(uGround, uHorizon, smoothstep(0.0, 0.48, h));
    col = mix(col, uZenith, smoothstep(0.42, 0.95, h));
    float sun = pow(max(dot(normalize(vDir), normalize(uSunDir)), 0.0), 72.0);
    col += vec3(1.0, 0.84, 0.58) * sun * uSunGlow * 0.72;
    float haze = pow(1.0 - abs(vDir.y), 3.4) * 0.08;
    col += vec3(0.96, 0.86, 0.72) * haze * uSunGlow;
    gl_FragColor = vec4(col, 1.0);
  }
`

export const TOD = {
  day: {
    name: 'Day',
    sunDir: { x: 0.48, y: 0.72, z: 0.36 },
    sunColor: '#fff1d4',
    sunInt: 2.85,
    hemiSky: '#b8c8da',
    hemiGround: '#7a6c56',
    hemiInt: 0.78,
    ambient: '#cfc6b8',
    ambInt: 0.22,
    fog: '#c2ccd0',
    fogNear: 38,
    fogFar: 92,
    zenith: '#4a86c2',
    horizon: '#d8d2c6',
    ground: '#9a8c7a',
    sunGlow: 0.42,
    exposure: 0.98,
    artificial: 0.28,
    bloom: 0.05,
  },
  golden: {
    name: 'Golden Hour',
    sunDir: { x: 0.7, y: 0.26, z: 0.4 },
    sunColor: '#ffae62',
    sunInt: 2.55,
    hemiSky: '#e8b890',
    hemiGround: '#5a3c28',
    hemiInt: 0.6,
    ambient: '#b89068',
    ambInt: 0.15,
    fog: '#c8a888',
    fogNear: 34,
    fogFar: 86,
    zenith: '#2e4a78',
    horizon: '#e08a4c',
    ground: '#7a543c',
    sunGlow: 0.48,
    exposure: 0.91,
    artificial: 0.74,
    bloom: 0.1,
  },
  night: {
    name: 'Night',
    sunDir: { x: -0.22, y: 0.62, z: -0.38 },
    sunColor: '#a8bcd4',
    sunInt: 0.18,
    hemiSky: '#141c2a',
    hemiGround: '#0a0c10',
    hemiInt: 0.2,
    ambient: '#161c26',
    ambInt: 0.07,
    fog: '#0c1218',
    fogNear: 28,
    fogFar: 74,
    zenith: '#060810',
    horizon: '#141c2c',
    ground: '#08090c',
    sunGlow: 0.08,
    exposure: 0.8,
    artificial: 1.38,
    bloom: 0.24,
  },
}

export function createLighting(scene, renderer) {
  const root = new Group()
  root.name = 'lighting'
  scene.add(root)

  const skyMat = new ShaderMaterial({
    uniforms: {
      uZenith: { value: new Color() },
      uHorizon: { value: new Color() },
      uGround: { value: new Color() },
      uSunDir: { value: new Vector3(0.6, 0.3, 0.4) },
      uSunGlow: { value: 1 },
    },
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: BackSide,
    depthWrite: false,
    fog: false,
  })
  const sky = new Mesh(new SphereGeometry(90, 32, 20), skyMat)
  sky.name = 'sky'
  sky.frustumCulled = false
  sky.renderOrder = -10
  scene.add(sky)

  const hemi = new HemisphereLight(0xc8d8e8, 0x8a7a62, 0.8)
  root.add(hemi)
  const amb = new AmbientLight(0xd8d0c4, 0.25)
  root.add(amb)
  const sun = new DirectionalLight(0xfff4e0, 3.2)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.camera.near = 1
  sun.shadow.camera.far = 80
  sun.shadow.camera.left = -32
  sun.shadow.camera.right = 32
  sun.shadow.camera.top = 24
  sun.shadow.camera.bottom = -24
  sun.shadow.bias = -0.00025
  sun.shadow.normalBias = 0.035
  sun.target.position.set(0, 0, 2)
  root.add(sun)
  root.add(sun.target)

  const fill = new DirectionalLight(0xb0c4d8, 0.35)
  fill.position.set(-20, 12, -10)
  root.add(fill)

  const artificial = []
  placeInteriorLights(root, artificial)
  placeLandscapeLights(root, artificial)

  scene.fog = new Fog(0xc5cfd4, 48, 95)

  const api = {
    root,
    sun,
    hemi,
    amb,
    fill,
    sky,
    skyMat,
    artificial,
    mode: 'golden',
    apply(mode, composerBloom) {
      const p = TOD[mode] || TOD.golden
      this.mode = mode
      sun.color.set(p.sunColor)
      sun.intensity = p.sunInt
      const d = p.sunDir
      sun.position.set(d.x * 40, d.y * 40, d.z * 40)
      hemi.color.set(p.hemiSky)
      hemi.groundColor.set(p.hemiGround)
      hemi.intensity = p.hemiInt
      amb.color.set(p.ambient)
      amb.intensity = p.ambInt
      fill.intensity = mode === 'night' ? 0.1 : mode === 'day' ? 0.26 : 0.14
      fill.color.set(mode === 'night' ? '#7a94b4' : mode === 'day' ? '#b4c4d4' : '#e0b088')
      if (scene.fog) {
        scene.fog.color.set(p.fog)
        scene.fog.near = p.fogNear
        scene.fog.far = p.fogFar
      }
      skyMat.uniforms.uZenith.value.set(p.zenith)
      skyMat.uniforms.uHorizon.value.set(p.horizon)
      skyMat.uniforms.uGround.value.set(p.ground)
      skyMat.uniforms.uSunDir.value.set(d.x, d.y, d.z)
      skyMat.uniforms.uSunGlow.value = p.sunGlow
      renderer.toneMappingExposure = p.exposure
      setArtificalEmissive(p.artificial)
      for (const L of artificial) {
        L.intensity = L.userData.base * p.artificial
      }
      if (composerBloom && composerBloom.strength !== undefined) {
        composerBloom.strength = p.bloom
      }
    },
  }
  return api
}

function placeInteriorLights(root, list) {
  const warm = 0xffc48a
  const addP = (x, y, z, i, dist = 7, color = warm) => {
    const l = new PointLight(color, i, dist, 2)
    l.position.set(x, y, z)
    l.userData.base = i
    root.add(l)
    list.push(l)
    return l
  }
  const addS = (x, y, z, tx, ty, tz, i) => {
    const l = new SpotLight(warm, i, 12, 0.55, 0.45, 1.4)
    l.position.set(x, y, z)
    l.target.position.set(tx, ty, tz)
    l.userData.base = i
    root.add(l)
    root.add(l.target)
    list.push(l)
    return l
  }

  addP(-1.2, 2.65, 1.35, 4.4, 12)
  addP(2.4, 2.45, 2.2, 3.2, 9)
  addP(-1.1, 4.85, 2.15, 3.6, 13)
  addP(1.6, 3.55, 3.15, 2.6, 9)
  addS(-1.2, 6.15, 1.0, -1.2, 0.4, 1.0, 2.8)
  addP(-6.15, 2.35, -7.15, 1.35, 5.5)
  addP(10.0, 2.55, -1.45, 3.6, 7.5)
  addP(16.6, 2.55, -1.35, 4.2, 9)
  addP(17.4, 2.35, -3.4, 2.4, 6)
  addP(-15.1, 2.15, 3.4, 2.2, 6.5)
  addP(-15.1, 2.4, -3.85, 2.5, 6.5)
  addP(5.3, 4.15, 0.2, 2.4, 8)
  addP(-2.4, 5.25, -3.45, 2.4, 8)
  addP(-13.8, 5.35, -5.45, 2.6, 8)
  addP(-11.35, 5.25, 2.15, 1.7, 6)
  addP(10.2, 5.25, -2.15, 2.1, 6.5)
  addP(16.8, 5.25, -2.65, 2.4, 7)
  addP(13.2, 5.25, 2.55, 2.0, 6.5)
  addP(16.9, 5.15, -3.55, 1.8, 5.5)
}

function placeLandscapeLights(root, list) {
  const addP = (x, y, z, i, dist, color = 0xffc48a) => {
    const l = new PointLight(color, i, dist, 2)
    l.position.set(x, y, z)
    l.userData.base = i
    root.add(l)
    list.push(l)
  }
  addP(-1.4, 0.55, -16.0, 1.5, 7)
  addP(-0.2, 0.85, 8.7, 2.8, 10)
  addP(6.8, 0.05, 16.1, 3.6, 10, 0x88c8d0)
  addP(EXTERIOR.fire.x, 0.55, EXTERIOR.fire.z, 3.4, 8, 0xff8844)
  addP(-6.1, 2.85, -12.2, 2.2, 8)
  addP(-7.4, 0.4, 15.6, 1.8, 6, 0xff9960)
}
