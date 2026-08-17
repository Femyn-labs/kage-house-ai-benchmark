import * as THREE from 'three';
import { world, skyUniforms, stars, updateEnvironment } from '../core/boot.js';
import { glowMats } from '../lib/materials.js';

// ——— time-of-day presets ———
const P = {
  day: {
    sunAz: 145, sunAlt: 55, sunColor: 0xfff2dd, sunInt: 3.4,
    hemiSky: 0xbdd0e2, hemiGround: 0x6b6552, hemiInt: 0.62,
    skyTop: 0x5f8fc0, skyMid: 0xcfdde8, skyBot: 0xb3ab99, sunAmt: 0.55, sunHalo: 0xffefd6,
    fog: 0xc6d2da, fogNear: 75, fogFar: 270,
    exposure: 1.12, interior: 0.1, glowScale: 0.06, starOp: 0,
    waterSky: 0xa8c4d8, waterDeep: 0x1d3a40,
  },
  golden: {
    sunAz: 241, sunAlt: 12, sunColor: 0xffab5e, sunInt: 4.3,
    hemiSky: 0x67779b, hemiGround: 0x4a3e2e, hemiInt: 0.5,
    skyTop: 0x27324e, skyMid: 0xe0894a, skyBot: 0x3a2c22, sunAmt: 1.0, sunHalo: 0xffc27d,
    fog: 0x55483e, fogNear: 60, fogFar: 250,
    exposure: 1.25, interior: 0.8, glowScale: 0.85, starOp: 0.12,
    waterSky: 0xd89058, waterDeep: 0x132228,
  },
  night: {
    sunAz: 108, sunAlt: 44, sunColor: 0x93a9cc, sunInt: 0.55,
    hemiSky: 0x14202f, hemiGround: 0x0b0906, hemiInt: 0.3,
    skyTop: 0x04060c, skyMid: 0x0b1120, skyBot: 0x050709, sunAmt: 0.16, sunHalo: 0xbcd0e8,
    fog: 0x070a10, fogNear: 48, fogFar: 200,
    exposure: 1.05, interior: 1.0, glowScale: 1.0, starOp: 0.9,
    waterSky: 0x101a2c, waterDeep: 0x05090c,
  },
};

const L = {
  mode: 'golden',
  sun: null, hemi: null,
  points: [],           // {light, scales}
  cur: null, target: null,
  todHooks: [],         // fn(state) called on mode change
};
export default L;

const sph = (azDeg, altDeg) => {
  const az = (azDeg * Math.PI) / 180, alt = (altDeg * Math.PI) / 180;
  return new THREE.Vector3(
    Math.cos(alt) * Math.sin(az),
    Math.sin(alt),
    Math.cos(alt) * Math.cos(az),
  );
};

function snapState(p) {
  return {
    sunDir: sph(p.sunAz, p.sunAlt),
    sunColor: new THREE.Color(p.sunColor), sunInt: p.sunInt,
    hemiSky: new THREE.Color(p.hemiSky), hemiGround: new THREE.Color(p.hemiGround), hemiInt: p.hemiInt,
    skyTop: new THREE.Color(p.skyTop), skyMid: new THREE.Color(p.skyMid), skyBot: new THREE.Color(p.skyBot),
    sunHalo: new THREE.Color(p.sunHalo), sunAmt: p.sunAmt,
    fog: new THREE.Color(p.fog), fogNear: p.fogNear, fogFar: p.fogFar,
    exposure: p.exposure, interior: p.interior, glowScale: p.glowScale, starOp: p.starOp,
    waterSky: new THREE.Color(p.waterSky), waterDeep: new THREE.Color(p.waterDeep),
  };
}

export function initLights(scene) {
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -36; sc.right = 36; sc.top = 36; sc.bottom = -36;
  sc.near = 8; sc.far = 160;
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.03;
  sun.target.position.set(0, 0, 2);
  scene.add(sun, sun.target);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4);
  scene.add(hemi);

  L.sun = sun; L.hemi = hemi;
  L.cur = snapState(P.golden);
  L.target = snapState(P.golden);
  applyImmediate();
  updateEnvironment({
    top: P.golden.skyTop, mid: P.golden.skyMid,
    sunDir: sph(P.golden.sunAz, P.golden.sunAlt), sunColor: P.golden.sunColor,
  });
}

function applyImmediate() {
  const c = L.cur;
  syncFromState(c);
  for (const m of glowMats) {
    m.userData.cur = targetScale(m);
    m.emissiveIntensity = m.userData.base * m.userData.cur;
  }
  for (const p of L.points) p.cur = scaleFor(p.scales);
}

const scaleFor = (scales) => {
  const p = P[L.mode];
  return scales ? (scales[L.mode] ?? 1) : 1;
};
function targetScale(mat) {
  const s = mat.userData.scales;
  return s ? (s[L.mode] ?? 1) : 1;
}

function syncFromState(c) {
  L.sun.position.copy(c.sunDir).multiplyScalar(70).add(L.sun.target.position);
  L.sun.color.copy(c.sunColor);
  L.sun.intensity = c.sunInt;
  L.hemi.color.copy(c.hemiSky);
  L.hemi.groundColor.copy(c.hemiGround);
  L.hemi.intensity = c.hemiInt;
  skyUniforms.uTop.value.copy(c.skyTop);
  skyUniforms.uMid.value.copy(c.skyMid);
  skyUniforms.uBot.value.copy(c.skyBot);
  skyUniforms.uSunDir.value.copy(c.sunDir);
  skyUniforms.uSunColor.value.copy(c.sunHalo);
  skyUniforms.uSunAmt.value = c.sunAmt;
  world.scene.fog.color.copy(c.fog);
  world.scene.fog.near = c.fogNear;
  world.scene.fog.far = c.fogFar;
  world.renderer.toneMappingExposure = c.exposure;
  stars.mat.opacity = c.starOp;
}

export function setMode(mode, instant = false) {
  if (!P[mode] || mode === L.mode) return;
  L.mode = mode;
  L.target = snapState(P[mode]);
  if (instant) { L.cur = snapState(P[mode]); applyImmediate(); }
  updateEnvironment({
    top: P[mode].skyTop, mid: P[mode].skyMid,
    sunDir: sph(P[mode].sunAz, P[mode].sunAlt), sunColor: P[mode].sunColor,
  });
  for (const fn of L.todHooks) fn(P[mode], mode);
}

export function updateLights(dt) {
  const c = L.cur, t = L.target;
  const k = 1 - Math.exp(-2.4 * dt);
  c.sunDir.lerp(t.sunDir, k).normalize();
  c.sunColor.lerp(t.sunColor, k);
  c.sunInt += (t.sunInt - c.sunInt) * k;
  c.hemiSky.lerp(t.hemiSky, k); c.hemiGround.lerp(t.hemiGround, k);
  c.hemiInt += (t.hemiInt - c.hemiInt) * k;
  c.skyTop.lerp(t.skyTop, k); c.skyMid.lerp(t.skyMid, k); c.skyBot.lerp(t.skyBot, k);
  c.sunHalo.lerp(t.sunHalo, k); c.sunAmt += (t.sunAmt - c.sunAmt) * k;
  c.fog.lerp(t.fog, k);
  c.fogNear += (t.fogNear - c.fogNear) * k; c.fogFar += (t.fogFar - c.fogFar) * k;
  c.exposure += (t.exposure - c.exposure) * k;
  c.starOp += (t.starOp - c.starOp) * k;
  c.interior += (t.interior - c.interior) * k;
  c.glowScale += (t.glowScale - c.glowScale) * k;
  c.waterSky.lerp(t.waterSky, k); c.waterDeep.lerp(t.waterDeep, k);
  syncFromState(c);

  for (const p of L.points) {
    p.cur += (p.tgt - p.cur) * k;
    p.light.intensity = p.base * p.cur;
  }
  for (const m of glowMats) {
    const tgt = m.userData.base * targetScale(m);
    m.userData.cur += (tgt - m.userData.cur) * k;
    m.emissiveIntensity = m.userData.cur;
  }
}

// ——— fixture registration ———
const DEF_IN = { day: 0.06, golden: 0.75, night: 1.0 };
const DEF_OUT = { day: 0.0, golden: 0.4, night: 1.0 };
// Physical lighting: point/spot intensities are candela. The call sites use
// small art-directed numbers, so scale them into a realistic range here.
const IN_MULT = 18;    // interior fixtures
const OUT_MULT = 7;    // landscape / exterior accents
const SPOT_MULT = 6;

/** point light; scales = per-mode multiplier table */
export function point(x, y, z, color = 0xffd3a0, intensity = 4, dist = 9, scales = DEF_IN, decay = 2) {
  const mult = (scales === DEF_IN) ? IN_MULT : OUT_MULT;
  const base = intensity * mult;
  const l = new THREE.PointLight(color, 0, dist * 1.4, decay);
  l.position.set(x, y, z);
  world.scene.add(l);
  const rec = { light: l, base, scales, cur: 0, tgt: 0 };
  rec.tgt = scaleFor(scales); rec.cur = rec.tgt;
  l.intensity = base * rec.cur;
  L.points.push(rec);
  return l;
}

export function spot(x, y, z, tx, ty, tz, { color = 0xffd9a8, intensity = 20, angle = 0.6, pen = 0.5, dist = 14, scales = DEF_IN, shadow = false } = {}) {
  const base = intensity * SPOT_MULT;
  const s = new THREE.SpotLight(color, 0, dist * 1.3, angle, pen, 1.6);
  s.position.set(x, y, z);
  s.target.position.set(tx, ty, tz);
  if (shadow) {
    s.castShadow = true;
    s.shadow.mapSize.set(1024, 1024);
    s.shadow.bias = -0.0004;
  }
  world.scene.add(s, s.target);
  const rec = { light: s, base, scales, cur: 0, tgt: 0 };
  rec.tgt = scaleFor(scales); rec.cur = rec.tgt;
  s.intensity = base * rec.cur;
  L.points.push(rec);
  return s;
}

/** register glow material scales (base emissive set on the material) */
export function glowScales(mat, scales) {
  mat.userData.scales = scales;
  mat.userData.cur = targetScale(mat);
  return mat;
}

export const interiorScales = DEF_IN;
export const exteriorScales = DEF_OUT;
