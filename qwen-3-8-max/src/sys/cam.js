import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { world } from '../core/boot.js';
import { colliders, roofGroup, upperGroup } from '../arch/structure.js';
import { WALK_FLOORS, EYE, FLOOR, UP, STAIR_VOID } from '../arch/layout.js';
import { clamp, easeInOutCubic } from '../lib/util.js';

let cam = null; // assigned in initCameraSys after boot()

// ————— state —————
export const sys = {
  mode: 'orbit',
  orbit: null,
  plc: null,
  fly: null,            // active fly-to animation
  tour: null,           // active tour state
  keys: {},
  walkUnlocked: true,
};
export default sys;

export function initCameraSys() {
  cam = world.camera;
  const orbit = new OrbitControls(cam, world.renderer.domElement);
  orbit.enableDamping = true;
  orbit.dampingFactor = 0.06;
  orbit.minDistance = 1.2;
  orbit.maxDistance = 80;
  orbit.maxPolarAngle = Math.PI * 0.495;
  orbit.target.set(-4, 2.6, 1.5);
  orbit.panSpeed = 0.6;
  orbit.screenSpacePanning = true;
  sys.orbit = orbit;

  const plc = new PointerLockControls(cam, world.renderer.domElement);
  sys.plc = plc;
  plc.addEventListener('unlock', () => {
    sys.walkUnlocked = true;
    if (sys.mode === 'walk') showWalkHint(true);
  });
  plc.addEventListener('lock', () => {
    sys.walkUnlocked = false;
    showWalkHint(false);
  });

  window.addEventListener('keydown', (e) => {
    sys.keys[e.code] = true;
    if (e.code === 'Escape' && sys.tour) stopTour();
  });
  window.addEventListener('keyup', (e) => { sys.keys[e.code] = false; });
}

function showWalkHint(on) {
  const el = document.getElementById('walk-hint');
  if (el) el.classList.toggle('hidden', !on);
}

// ————— mode switching —————
export function setMode(mode, opts = {}) {
  if (mode === sys.mode && !opts.force) return;
  const prev = sys.mode;

  if (sys.tour) stopTour();
  if (prev === 'dollhouse') restoreDollhouse();
  if (prev === 'walk' && sys.plc.isLocked) sys.plc.unlock();
  showWalkHint(false);

  sys.mode = mode;
  sys.orbit.enabled = mode !== 'walk';

  if (mode === 'walk') {
    // drop to eye height at current position
    const y = getFloorHeight(cam.position.x, cam.position.z, cam.position.y);
    cam.position.y = y + EYE;
    showWalkHint(true);
  } else if (mode === 'dollhouse') {
    enterDollhouse();
  }

  document.dispatchEvent(new CustomEvent('modechange', { detail: { mode } }));
}

// ————— fly-to —————
export function flyTo(pos, tgt, dur = 1.8, then = null) {
  sys.fly = {
    p0: cam.position.clone(), p1: new THREE.Vector3(...pos),
    t0: sys.orbit.target.clone(), t1: new THREE.Vector3(...tgt),
    u: 0, dur, then,
  };
  sys.orbit.enabled = false;
}

// Instant camera placement (used by QA capture; no tween).
export function teleport(pos, tgt) {
  sys.fly = null;
  if (sys.mode !== 'orbit') setMode('orbit');
  cam.position.set(pos[0], pos[1], pos[2]);
  sys.orbit.target.set(tgt[0], tgt[1], tgt[2]);
  cam.lookAt(sys.orbit.target);
  sys.orbit.update();
}

export function updateFly(dt) {
  if (!sys.fly) return;
  const f = sys.fly;
  f.u = Math.min(1, f.u + dt / f.dur);
  const k = easeInOutCubic(f.u);
  cam.position.lerpVectors(f.p0, f.p1, k);
  sys.orbit.target.lerpVectors(f.t0, f.t1, k);
  cam.lookAt(sys.orbit.target);
  if (f.u >= 1) {
    sys.fly = null;
    if (sys.mode !== 'walk') sys.orbit.enabled = sys.mode !== 'dollhouse' ? true : true;
    if (f.then) f.then();
  }
}

// ————— dollhouse —————
const LIFT = 5.5;
function enterDollhouse() {
  roofGroup.visible = false;
  flyTo([20, 26, 24], [0.5, 2.0, 2.0], 1.8);
  // lift the upper floor to reveal the ground plan
  dollhouseAnim = { t: 0, from: upperGroup.position.y, to: LIFT };
}
function restoreDollhouse() {
  roofGroup.visible = true;
  dollhouseAnim = { t: 0, from: upperGroup.position.y, to: 0 };
}
let dollhouseAnim = null;
export function updateDollhouse(dt) {
  if (!dollhouseAnim) return;
  dollhouseAnim.t = Math.min(1, dollhouseAnim.t + dt / 1.1);
  const k = easeInOutCubic(dollhouseAnim.t);
  upperGroup.position.y = dollhouseAnim.from + (dollhouseAnim.to - dollhouseAnim.from) * k;
  if (dollhouseAnim.t >= 1) dollhouseAnim = null;
}

// ————— walk mode —————
function getFloorHeight(x, z, curY) {
  let best = 0, bestDist = Infinity;
  const consider = (y) => {
    const d = Math.abs(curY - (y + EYE));
    if (d < bestDist) { bestDist = d; best = y; }
  };
  const upper = curY > 2.4;

  for (const f of WALK_FLOORS) {
    if (f.up && !upper) continue;
    if (!f.up && upper && f.y < 2) continue;
    const [x1, z1, x2, z2] = f.r;
    if (x >= x1 && x <= x2 && z >= z1 && z <= z2) consider(f.y);
  }
  // stair void region — never snap to upper slab inside the void
  const inVoid = x > STAIR_VOID[0] && x < STAIR_VOID[2] && z > STAIR_VOID[1] && z < STAIR_VOID[3];

  // stair ramps
  if (x > 6.25 && x < 7.6 && z > 7.0 && z < 11.1) {
    consider(FLOOR + clamp((11.0 - z) / 3.1, 0, 1) * 1.8); // flight A
  }
  if (x > 6.3 && x < 8.9 && z > 6.95 && z < 7.98) consider(FLOOR + 1.8); // landing
  if (x > 7.6 && x < 8.95 && z > 7.9 && z < 11.1) {
    consider(FLOOR + 1.8 + clamp((z - 7.95) / 3.05, 0, 1) * 1.62); // flight B
  }
  if (inVoid && upper) {
    // standing over the void on upper floor is impossible — fall back to ramp heights handled above
  }
  return best;
}

function collide(x, z, y) {
  const R = 0.32;
  const band0 = y - EYE + 0.1, band1 = y + 0.25;
  for (let iter = 0; iter < 3; iter++) {
    let moved = false;
    for (const c of colliders) {
      if (band1 < c.y0 - 0.15 || band0 > c.y1 + 0.15) continue;
      const x1 = c.x1 - R, x2 = c.x2 + R, z1 = c.z1 - R, z2 = c.z2 + R;
      if (x > x1 && x < x2 && z > z1 && z < z2) {
        const dx1 = x - x1, dx2 = x2 - x, dz1 = z - z1, dz2 = z2 - z;
        const m = Math.min(dx1, dx2, dz1, dz2);
        if (m === dx1) x = x1; else if (m === dx2) x = x2;
        else if (m === dz1) z = z1; else z = z2;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return [x, z];
}

export function updateWalk(dt) {
  if (sys.mode !== 'walk' || sys.fly) return;
  const k = sys.keys;
  const speed = (k.ShiftLeft || k.ShiftRight) ? 5.2 : 2.6;
  const fwd = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0);
  const strafe = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0);

  if (sys.plc.isLocked && (fwd || strafe)) {
    const dir = new THREE.Vector3();
    cam.getWorldDirection(dir);
    dir.y = 0; dir.normalize();
    const right = new THREE.Vector3(-dir.z, 0, dir.x);
    const move = dir.multiplyScalar(fwd).add(right.multiplyScalar(strafe)).normalize();
    let nx = cam.position.x + move.x * speed * dt;
    let nz = cam.position.z + move.z * speed * dt;
    [nx, nz] = collide(nx, nz, cam.position.y);
    // site bounds
    nx = clamp(nx, -25.2, 25.2);
    nz = clamp(nz, -20.2, 20.4);
    cam.position.x = nx;
    cam.position.z = nz;
  }
  // ground follow
  const gy = getFloorHeight(cam.position.x, cam.position.z, cam.position.y) + EYE;
  cam.position.y += (gy - cam.position.y) * Math.min(1, dt * 9);
}

export function tryLockWalk() {
  if (sys.mode === 'walk' && !sys.plc.isLocked && !sys.fly) {
    sys.plc.lock();
  }
}

// ————— cinematic tour —————
const TOUR_KEYS = [
  { p: [27.5, 7.0, 29.5], t: [-4, 2.6, 1.5], cap: 'Kage House — a house of shadow' },
  { p: [11.6, 1.75, 23.6], t: [11.3, 2.5, 13], cap: 'The approach' },
  { p: [12.6, 1.65, 20.6], t: [11.0, 2.1, 15.5], cap: 'Through the gate' },
  { p: [10.6, 1.8, 18.2], t: [11.8, 1.9, 12.6], cap: 'Beneath the blade' },
  { p: [13.6, 1.7, 15.7], t: [8.4, 1.5, 12.2], cap: 'Genkan — the first threshold' },
  { p: [7.2, 1.7, 9.0], t: [4.4, 1.5, 1.0], cap: 'Toward the courtyard' },
  { p: [4.72, 1.55, -2.6], t: [-2.4, 1.0, 1.8], cap: 'Tsuboniwa — a garden held in a room' },
  { p: [-5.4, 2.5, 5.1], t: [-13.2, 1.6, -2.8], cap: 'The great room' },
  { p: [-13.6, 1.8, 3.6], t: [-7.5, 2.0, 8.8], cap: 'Glass, timber, water beyond' },
  { p: [4.3, 1.7, 10.9], t: [-3.2, 1.2, 8.2], cap: 'Dining beneath the low roof' },
  { p: [10.4, 1.7, 4.5], t: [13.8, 1.2, 9.2], cap: 'The working heart' },
  { p: [1.5, 1.35, -6.4], t: [-1.4, 0.9, -10.6], cap: 'Stillness in six tatami' },
  { p: [5.9, 2.7, 11.8], t: [7.9, 3.8, 8.0], cap: 'Ascending' },
  { p: [4.9, 5.35, 4.6], t: [-1.5, 2.4, 0.5], cap: 'The gallery above the garden' },
  { p: [-4.3, 5.35, 6.1], t: [-8.6, 4.3, 6.0], cap: 'Crossing into the void' },
  { p: [0.6, 5.4, 11.2], t: [-3.8, 4.4, 9.4], cap: 'The master room' },
  { p: [3.6, 5.4, 7.7], t: [1.8, 4.4, 10.6], cap: 'Hinoki and water' },
  { p: [-4.3, 5.5, 14.1], t: [1.2, 4.5, 11.2], cap: 'Evening air' },
  { p: [7.0, 2.0, 19.0], t: [-11, 1.3, 14.4], cap: 'The reflecting pool' },
  { p: [26.5, 6.4, 28.5], t: [-4, 2.8, 1.5], cap: 'Kage — shadow made habitable' },
];

export function startTour() {
  if (sys.mode === 'walk') setMode('orbit');
  if (sys.mode === 'dollhouse') setMode('orbit');
  const pts = TOUR_KEYS.map((k) => new THREE.Vector3(...k.p));
  const tgts = TOUR_KEYS.map((k) => new THREE.Vector3(...k.t));
  sys.tour = {
    pos: new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.35),
    tgt: new THREE.CatmullRomCurve3(tgts, false, 'centripetal', 0.35),
    u: 0,
    dur: TOUR_KEYS.length * 5.2,
    lastIdx: -1,
  };
  sys.orbit.enabled = false;
  document.dispatchEvent(new CustomEvent('tourchange', { detail: { running: true } }));
  setCaption(TOUR_KEYS[0].cap);
}

export function stopTour() {
  if (!sys.tour) return;
  sys.tour = null;
  sys.orbit.target.copy(cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(6).add(cam.position));
  sys.orbit.enabled = true;
  document.dispatchEvent(new CustomEvent('tourchange', { detail: { running: false } }));
  setCaption(null);
}

export function updateTour(dt) {
  if (!sys.tour) return;
  const t = sys.tour;
  t.u += dt / t.dur;
  if (t.u >= 1) { stopTour(); return; }
  const pos = t.pos.getPointAt(t.u);
  const tgt = t.tgt.getPointAt(t.u);
  cam.position.copy(pos);
  cam.lookAt(tgt);
  sys.orbit.target.copy(tgt);
  const idx = Math.min(TOUR_KEYS.length - 1, Math.floor(t.u * TOUR_KEYS.length));
  if (idx !== t.lastIdx) {
    t.lastIdx = idx;
    setCaption(TOUR_KEYS[idx].cap);
  }
}

function setCaption(text) {
  const el = document.getElementById('tour-caption');
  const tx = document.getElementById('tour-caption-text');
  if (!el || !tx) return;
  if (text == null) { el.classList.add('hidden'); return; }
  tx.textContent = text;
  el.classList.remove('hidden');
}
