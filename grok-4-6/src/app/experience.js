import {
  WebGLRenderer,
  PerspectiveCamera,
  Scene,
  ACESFilmicToneMapping,
  SRGBColorSpace,
  PCFShadowMap,
  Vector3,
  Color,
  PMREMGenerator,
  Vector2,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

import { createMaterials } from '../core/materials.js'
import { buildArchitecture, collectDollhouse } from '../world/architecture.js'
import { buildInteriors } from '../world/interiors.js'
import { buildLandscape } from '../world/landscape.js'
import { createLighting } from '../world/lighting.js'
import { updateWater } from '../world/water.js'
import {
  VIEWS,
  TOUR,
  EYE,
  LEVEL,
  groundInteriorHeight,
  isUpperFloorPlate,
  inStairVolume,
  stairHeightAt,
} from '../world/layout.js'
import { easeInOutCubic, lerp, clamp } from '../core/math.js'

const _fwd = new Vector3()
const _right = new Vector3()
const _wish = new Vector3()
const _tmp = new Vector3()
const _look = new Vector3()

export function createExperience(container) {
  const viewSize = () => {
    const w = Math.max(1, container.clientWidth || window.innerWidth || 1280)
    const h = Math.max(1, container.clientHeight || window.innerHeight || 720)
    return { w, h }
  }

  const renderer = new WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    stencil: false,
    preserveDrawingBuffer: true,
    alpha: false,
  })
  const start = viewSize()
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.setSize(start.w, start.h)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.86
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.autoClear = true
  container.appendChild(renderer.domElement)

  const scene = new Scene()
  scene.background = new Color('#d4b496')

  const camera = new PerspectiveCamera(40, start.w / start.h, 0.14, 220)
  const hero = VIEWS.overview
  camera.position.set(...hero.position)
  camera.lookAt(...hero.target)

  const pmrem = new PMREMGenerator(renderer)
  const envScene = new RoomEnvironment()
  scene.environment = pmrem.fromScene(envScene, 0.04).texture
  envScene.dispose()

  const mats = createMaterials()
  const arch = buildArchitecture(scene, mats)
  buildInteriors(scene, mats)
  buildLandscape(scene, mats)
  pushSiteColliders(arch.colliders)
  const lighting = createLighting(scene, renderer)

  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new Vector2(start.w, start.h), 0.1, 0.38, 0.92)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  lighting.apply('golden', bloom)

  const orbit = new OrbitControls(camera, renderer.domElement)
  orbit.enableDamping = true
  orbit.dampingFactor = 0.068
  orbit.maxPolarAngle = Math.PI * 0.495
  orbit.minPolarAngle = 0.08
  orbit.minDistance = 2.2
  orbit.maxDistance = 52
  orbit.target.set(...hero.target)
  orbit.maxTargetRadius = 38
  orbit.screenSpacePanning = true

  const doll = collectDollhouse(scene)

  const keys = new Set()
  const state = {
    mode: 'orbit', // orbit | walk | dollhouse | tour
    tod: 'golden',
    tourPlaying: false,
    tourIndex: 0,
    tourT: 0,
    tourHold: 0,
    camFrom: new Vector3(),
    tgtFrom: new Vector3(),
    camTo: new Vector3(),
    tgtTo: new Vector3(),
    tween: 0,
    tweenDur: 0,
    tweening: false,
    walkYaw: 0,
    walkPitch: -0.08,
    pointerLocked: false,
    floorPref: 1,
  }

  let lastStamp = performance.now()
  let elapsed = 0

  window.addEventListener('keydown', (e) => {
    keys.add(e.code)
    if (e.code === 'Escape') {
      if (state.pointerLocked) document.exitPointerLock()
      if (state.mode === 'tour') stopTour()
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))

  renderer.domElement.addEventListener('click', () => {
    if (state.mode === 'walk' && !state.pointerLocked) {
      renderer.domElement.requestPointerLock()
    }
  })
  document.addEventListener('pointerlockchange', () => {
    state.pointerLocked = document.pointerLockElement === renderer.domElement
  })
  document.addEventListener('mousemove', (e) => {
    if (!state.pointerLocked || state.mode !== 'walk') return
    state.walkYaw -= e.movementX * 0.0022
    state.walkPitch -= e.movementY * 0.002
    state.walkPitch = clamp(state.walkPitch, -1.15, 1.05)
  })

  function setMode(mode) {
    if (state.mode === 'walk' && mode !== 'walk' && state.pointerLocked) document.exitPointerLock()
    if (mode !== 'tour') state.tourPlaying = false
    state.mode = mode
    const dollhouse = mode === 'dollhouse'
    setDollhouse(dollhouse)
    orbit.enabled = mode === 'orbit' || mode === 'dollhouse'
    if (mode === 'dollhouse') {
      goTo({ position: [14.5, 23.5, 15.5], target: [0.2, 1.05, 0.4] }, 1.55)
      orbit.maxPolarAngle = Math.PI * 0.49
      orbit.minDistance = 8
    } else {
      orbit.maxPolarAngle = Math.PI * 0.495
      orbit.minDistance = 2.2
    }
    if (mode === 'walk') {
      const p = camera.position
      const aerial = p.y > 4.4 || Math.hypot(p.x, p.z) > 22
      if (aerial) {
        camera.position.set(0.25, 1.72, -16.4)
        state.walkYaw = 0.18
      } else {
        const foot = groundHeight(p.x, p.z, p.y)
        camera.position.y = foot + EYE
        state.walkYaw = Math.atan2(-(orbit.target.x - p.x), -(orbit.target.z - p.z))
      }
    }
    if (mode === 'orbit' && !state.tweening) {
      // keep current camera
    }
  }

  function setDollhouse(on) {
    for (const o of doll.roofs) o.visible = !on
    for (const o of doll.extras) {
      // Keep upper floor plates so furniture stays grounded in cutaway.
      if (o.userData.dollhouse === 'upperSlab') o.visible = true
      if (o.userData.dollhouse === 'envelope') o.visible = !on
    }
  }

  function setTod(mode) {
    state.tod = mode
    lighting.apply(mode, bloom)
    scene.background = lighting.skyMat.uniforms.uHorizon.value.clone()
  }

  function goTo(view, duration = 1.8) {
    const v = typeof view === 'string' ? VIEWS[view] : view
    if (!v) return
    state.camFrom.copy(camera.position)
    state.tgtFrom.copy(orbit.target)
    if (v.position) state.camTo.set(...v.position)
    else state.camTo.copy(v.camTo)
    if (v.target) state.tgtTo.set(...v.target)
    else state.tgtTo.copy(v.tgtTo)
    if (duration <= 0.02) {
      camera.position.copy(state.camTo)
      orbit.target.copy(state.tgtTo)
      camera.lookAt(orbit.target)
      state.tweening = false
      if (state.mode === 'orbit' || state.mode === 'dollhouse') orbit.enabled = true
      return
    }
    state.tween = 0
    state.tweenDur = duration
    state.tweening = true
    if (state.mode === 'orbit' || state.mode === 'dollhouse') {
      orbit.enabled = false
    }
  }

  function startTour() {
    state.mode = 'tour'
    state.tourPlaying = true
    state.tourIndex = 0
    state.tourT = 0
    state.tourHold = 0
    setDollhouse(false)
    orbit.enabled = false
    const first = VIEWS[TOUR[0].view]
    camera.position.set(...first.position)
    orbit.target.set(...first.target)
    camera.lookAt(orbit.target)
    beginTourLeg(0)
  }

  function beginTourLeg(i) {
    const cur = TOUR[i]
    const next = TOUR[(i + 1) % TOUR.length]
    const a = VIEWS[cur.view]
    const b = VIEWS[next.view]
    state.camFrom.set(...a.position)
    state.tgtFrom.set(...a.target)
    state.camTo.set(...b.position)
    state.tgtTo.set(...b.target)
    state.tourT = 0
    state.tourHold = cur.hold
  }

  function stopTour() {
    state.tourPlaying = false
    if (state.mode === 'tour') {
      state.mode = 'orbit'
      orbit.enabled = true
    }
  }

  function groundHeight(x, z, currentY) {
    if (inStairVolume(x, z)) return stairHeightAt(z)
    const upper = isUpperFloorPlate(x, z)
    if (upper && currentY > 2.35) return LEVEL.l2
    return groundInteriorHeight(x, z)
  }

  function resolveWalk(dt) {
    const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 5.4 : 2.55) * dt
    _fwd.set(-Math.sin(state.walkYaw), 0, -Math.cos(state.walkYaw))
    _right.set(Math.cos(state.walkYaw), 0, -Math.sin(state.walkYaw))
    _wish.set(0, 0, 0)
    if (keys.has('KeyW')) _wish.add(_fwd)
    if (keys.has('KeyS')) _wish.sub(_fwd)
    if (keys.has('KeyD')) _wish.add(_right)
    if (keys.has('KeyA')) _wish.sub(_right)
    if (_wish.lengthSq() > 0) {
      _wish.normalize().multiplyScalar(speed)
      tryMove(camera.position, _wish.x, _wish.z, arch.colliders)
    }
    const foot = groundHeight(camera.position.x, camera.position.z, camera.position.y)
    camera.position.y = lerp(camera.position.y, foot + EYE, 1 - Math.pow(0.001, dt))
    // keep on site
    camera.position.x = clamp(camera.position.x, -24.2, 24.2)
    camera.position.z = clamp(camera.position.z, -19.2, 19.2)
    _look.set(
      camera.position.x - Math.sin(state.walkYaw) * Math.cos(state.walkPitch),
      camera.position.y + Math.sin(state.walkPitch),
      camera.position.z - Math.cos(state.walkYaw) * Math.cos(state.walkPitch),
    )
    camera.lookAt(_look)
    orbit.target.copy(_look)
  }

  function tryMove(pos, dx, dz, colliders) {
    const r = 0.28
    const y = pos.y
    const nx = pos.x + dx
    if (!collides(nx, y, pos.z, r, colliders)) pos.x = nx
    const nz = pos.z + dz
    if (!collides(pos.x, y, nz, r, colliders)) pos.z = nz
  }

  function collides(x, y, z, r, colliders) {
    for (const c of colliders) {
      if (y + 0.4 < c.minY || y - 1.4 > c.maxY) continue
      if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) return true
    }
    return false
  }

  function updateTween(dt) {
    if (!state.tweening) return
    state.tween += dt
    const t = easeInOutCubic(clamp(state.tween / state.tweenDur, 0, 1))
    camera.position.lerpVectors(state.camFrom, state.camTo, t)
    orbit.target.lerpVectors(state.tgtFrom, state.tgtTo, t)
    camera.lookAt(orbit.target)
    if (t >= 1) {
      state.tweening = false
      if (state.mode === 'orbit' || state.mode === 'dollhouse') orbit.enabled = true
    }
  }

  function updateTour(dt) {
    if (!state.tourPlaying) return
    const leg = TOUR[state.tourIndex]
    if (state.tourHold > 0) {
      state.tourHold -= dt
      camera.position.copy(state.camFrom)
      orbit.target.copy(state.tgtFrom)
      camera.lookAt(orbit.target)
      return
    }
    state.tourT += dt
    const t = easeInOutCubic(clamp(state.tourT / leg.duration, 0, 1))
    camera.position.lerpVectors(state.camFrom, state.camTo, t)
    orbit.target.lerpVectors(state.tgtFrom, state.tgtTo, t)
    camera.lookAt(orbit.target)
    if (t >= 1) {
      state.tourIndex = (state.tourIndex + 1) % TOUR.length
      beginTourLeg(state.tourIndex)
    }
  }

  function onResize() {
    const { w, h } = viewSize()
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    composer.setSize(w, h)
    bloom.setSize(w, h)
  }
  window.addEventListener('resize', onResize)

  function frame() {
    const now = performance.now()
    const dt = Math.min((now - lastStamp) / 1000, 0.05)
    lastStamp = now
    elapsed += dt
    const t = elapsed
    if (lighting.sky) lighting.sky.position.copy(camera.position)
    updateWater(scene, t)
    if (state.tweening) updateTween(dt)
    else if (state.mode === 'tour') updateTour(dt)
    else if (state.mode === 'walk') resolveWalk(dt)
    else orbit.update()
    composer.render()
    requestAnimationFrame(frame)
  }
  onResize()
  composer.render()
  requestAnimationFrame(frame)

  const api = {
    scene,
    camera,
    renderer,
    orbit,
    lighting,
    state,
    setMode,
    setTod,
    goTo,
    startTour,
    stopTour,
    VIEWS,
  }
  if (typeof window !== 'undefined') window.__kage = api
  return api
}

function pushSiteColliders(colliders) {
  const add = (x, y, z, w, h, d) => {
    colliders.push({
      minX: x - w * 0.5,
      maxX: x + w * 0.5,
      minY: y - h * 0.5,
      maxY: y + h * 0.5,
      minZ: z - d * 0.5,
      maxZ: z + d * 0.5,
    })
  }
  add(-14.3, 1.1, -19.55, 20.4, 2.2, 0.28)
  add(15.7, 1.1, -19.55, 17.6, 2.2, 0.28)
  add(-24.85, 1.1, 0, 0.28, 2.2, 39.4)
  add(24.85, 1.1, 0, 0.28, 2.2, 39.4)
  add(0, 0.6, 19.75, 50, 1.2, 0.28)
}
