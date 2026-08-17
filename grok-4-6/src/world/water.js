import {
  Color,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  DoubleSide,
  RepeatWrapping,
} from 'three'

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  uniform float uTime;
  uniform float uAmp;
  void main() {
    vUv = uv;
    vec3 p = position;
    float w1 = sin(p.x * 1.7 + uTime * 0.55) * cos(p.y * 1.3 + uTime * 0.35);
    float w2 = sin(p.x * 3.4 - uTime * 0.4 + p.y * 2.1) * 0.45;
    p.z += (w1 + w2) * uAmp;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const FRAG = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform float uOpacity;
  void main() {
    float n = sin(vWorld.x * 2.4 + uTime * 0.3) * cos(vWorld.z * 1.8 - uTime * 0.22);
    float n2 = sin((vWorld.x + vWorld.z) * 4.5 + uTime * 0.6);
    float fres = pow(1.0 - abs(normalize(cameraPosition - vWorld).y), 2.2);
    vec3 col = mix(uDeep, uShallow, 0.38 + n * 0.22);
    col += vec3(0.12, 0.18, 0.16) * max(n2, 0.0) * 0.18;
    col = mix(col, vec3(0.52, 0.68, 0.66), fres * 0.38);
    float alpha = mix(uOpacity, min(0.88, uOpacity + 0.18), fres);
    gl_FragColor = vec4(col, alpha);
  }
`

export function createWaterSurface(w, d, y, { deep = '#1c3a3c', shallow = '#4d7a74', amp = 0.018, opacity = 0.62 } = {}) {
  const geo = new PlaneGeometry(w, d, 48, 32)
  const mat = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uAmp: { value: amp },
      uDeep: { value: new Color(deep) },
      uShallow: { value: new Color(shallow) },
      uOpacity: { value: opacity },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
    toneMapped: true,
  })
  const mesh = new Mesh(geo, mat)
  mesh.rotation.x = -Math.PI * 0.5
  mesh.position.y = y
  mesh.renderOrder = 3
  mesh.receiveShadow = false
  mesh.castShadow = false
  mesh.userData.water = true
  return mesh
}

export function updateWater(root, time) {
  root.traverse((o) => {
    if (o.userData && o.userData.water && o.material && o.material.uniforms) {
      o.material.uniforms.uTime.value = time
    }
  })
}
