import * as THREE from 'three';
import { bindRenderer } from '../lib/textures.js';

export const world = {
  renderer: null, scene: null, camera: null, timer: new THREE.Timer(),
  pmrem: null, listeners: [], // called each frame with (dt, elapsed)
};

export function boot(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  container.appendChild(renderer.domElement);
  bindRenderer(renderer);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1a1f2a, 60, 220);

  const camera = new THREE.PerspectiveCamera(47, window.innerWidth / window.innerHeight, 0.1, 500);
  camera.position.set(25.5, 6.2, 27.5);

  world.renderer = renderer;
  world.scene = scene;
  world.camera = camera;
  world.pmrem = new THREE.PMREMGenerator(renderer);
  world.pmrem.compileEquirectangularShader();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  buildSky(scene);
  buildStars(scene);
  return world;
}

// ——— procedural gradient sky dome ———
export const skyUniforms = {
  uTop: { value: new THREE.Color(0x33415e) },
  uMid: { value: new THREE.Color(0xd98e4a) },
  uBot: { value: new THREE.Color(0x2a2420) },
  uSunDir: { value: new THREE.Vector3(0, 1, 0) },
  uSunColor: { value: new THREE.Color(0xffc07a) },
  uSunAmt: { value: 1.0 },
};

function buildSky(scene) {
  const geo = new THREE.SphereGeometry(320, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uTop, uMid, uBot, uSunDir, uSunColor;
      uniform float uSunAmt;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 col = mix(uMid, uTop, smoothstep(0.02, 0.55, h));
        col = mix(uBot, col, smoothstep(-0.12, 0.03, h));
        float s = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
        col += uSunColor * pow(s, 900.0) * 4.0 * uSunAmt;   // disc
        col += uSunColor * pow(s, 14.0) * 0.22 * uSunAmt;   // halo
        col += uSunColor * pow(s, 3.0) * 0.06 * uSunAmt;    // wide wash
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(geo, mat);
  sky.renderOrder = -10;
  scene.add(sky);
}

export const stars = { points: null, mat: null };
function buildStars(scene) {
  const n = 900;
  const pos = new Float32Array(n * 3);
  let s = 12345;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2;
    const e = Math.acos(rnd() * 0.92); // above horizon
    const r = 300;
    pos[i * 3] = r * Math.sin(e) * Math.cos(a);
    pos[i * 3 + 1] = r * Math.cos(e) + 4;
    pos[i * 3 + 2] = r * Math.sin(e) * Math.sin(a);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({
    color: 0xbcc8e0, size: 1.1, sizeAttenuation: false,
    transparent: true, opacity: 0, fog: false, depthWrite: false,
  });
  stars.points = new THREE.Points(g, m);
  stars.mat = m;
  stars.points.renderOrder = -9;
  scene.add(stars.points);
}

// ——— PMREM environment from a tiny procedural scene ———
const envScene = new THREE.Scene();
const envSkyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, fog: false,
  uniforms: {
    uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color() },
  },
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */`
    uniform vec3 uTop,uMid,uSunDir,uSunColor; varying vec3 vDir;
    void main(){
      vec3 col = mix(uMid, uTop, smoothstep(-0.05, 0.6, vDir.y));
      float s = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
      col += uSunColor * pow(s, 24.0) * 1.6;
      gl_FragColor = vec4(col, 1.0);
    }`,
});
envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), envSkyMat));
const envGround = new THREE.Mesh(
  new THREE.CircleGeometry(48, 24),
  new THREE.MeshBasicMaterial({ color: 0x2c2a24 })
);
envGround.rotation.x = -Math.PI / 2;
envGround.position.y = -2;
envScene.add(envGround);

export function updateEnvironment({ top, mid, sunDir, sunColor }) {
  envSkyMat.uniforms.uTop.value.set(top);
  envSkyMat.uniforms.uMid.value.set(mid);
  envSkyMat.uniforms.uSunDir.value.copy(sunDir);
  envSkyMat.uniforms.uSunColor.value.set(sunColor);
  const tex = world.pmrem.fromScene(envScene, 0.02).texture;
  if (world.scene.environment) world.scene.environment.dispose();
  world.scene.environment = tex;
  if ('environmentIntensity' in world.scene) world.scene.environmentIntensity = 1.0;
}
