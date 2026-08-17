import * as THREE from 'three';
import { world } from '../core/boot.js';

// ——— lightweight procedural water ———
const waters = [];

const VERT = /* glsl */`
  uniform float uTime, uAmp;
  varying vec3 vWorld;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float w = sin(p.x * 2.2 + uTime * 0.9) * 0.5 + sin(p.y * 3.1 - uTime * 0.7) * 0.5;
    p.z += w * uAmp;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;

const FRAG = /* glsl */`
  uniform float uTime;
  uniform vec3 uSunDir, uSunColor, uSky, uDeep;
  uniform float uSparkle;
  varying vec3 vWorld;
  varying vec2 vUv;

  float h(vec2 p) {
    return sin(p.x) * 0.5 + sin(p.y * 1.3 + 1.7) * 0.3 + sin((p.x + p.y) * 0.7 + 4.2) * 0.2;
  }
  void main() {
    vec2 q = vWorld.xz * 1.6;
    float t = uTime * 0.55;
    // analytic-ish normal from layered sines
    float e = 0.22;
    float hC = h(q + vec2(t * 0.6, t * 0.4)) + h(q * 2.3 - vec2(t * 0.3, t * 0.5)) * 0.4;
    float hX = h(q + vec2(e, 0.) + vec2(t * 0.6, t * 0.4)) + h((q + vec2(e, 0.)) * 2.3 - vec2(t * 0.3, t * 0.5)) * 0.4;
    float hY = h(q + vec2(0., e) + vec2(t * 0.6, t * 0.4)) + h((q + vec2(0., e)) * 2.3 - vec2(t * 0.3, t * 0.5)) * 0.4;
    vec3 n = normalize(vec3(-(hX - hC) / e * 0.16, 1.0, -(hY - hC) / e * 0.16));

    vec3 view = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - max(dot(view, n), 0.0), 3.0);
    fres = mix(0.06, 1.0, fres);

    vec3 col = mix(uDeep, uSky, fres * 0.85);
    // sun glints
    vec3 refl = reflect(-view, n);
    float spec = pow(max(dot(refl, normalize(uSunDir)), 0.0), 180.0);
    col += uSunColor * spec * uSparkle;
    float glint = pow(max(dot(refl, normalize(uSunDir)), 0.0), 22.0);
    col += uSunColor * glint * 0.08;

    // gentle depth darkening toward far edge
    col *= 0.94 + 0.06 * vUv.y;
    gl_FragColor = vec4(col, 0.94);
  }`;

export function makeWater(w, d, opts = {}) {
  const geo = new THREE.PlaneGeometry(w, d, 20, 20);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uAmp: { value: opts.amp ?? 0.012 },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uSunColor: { value: new THREE.Color(0xffc27d) },
      uSky: { value: new THREE.Color(0xd89058) },
      uDeep: { value: new THREE.Color(0x132228) },
      uSparkle: { value: 1.4 },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 6;
  waters.push(mat);
  return mesh;
}

export function updateWaters(elapsed, sunDir) {
  for (const m of waters) {
    m.uniforms.uTime.value = elapsed;
    m.uniforms.uSunDir.value.copy(sunDir);
  }
}

export function setWaterColors(sky, deep) {
  for (const m of waters) {
    m.uniforms.uSky.value.set(sky);
    m.uniforms.uDeep.value.set(deep);
  }
}

// hook into the TOD system via lights module
export function wireWaterToTod(L) {
  L.todHooks.push((p) => {
    for (const m of waters) {
      m.uniforms.uSky.value.set(p.waterSky);
      m.uniforms.uDeep.value.set(p.waterDeep);
      m.uniforms.uSparkle.value = L.mode === 'night' ? 0.3 : 1.4;
    }
  });
}
