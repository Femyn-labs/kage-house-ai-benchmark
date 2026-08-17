/** Seeded random and value noise for procedural materials and planting. */

export function mulberry32(seed) {
  let a = seed >>> 0
  return function rand() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hash2(ix, iy) {
  let n = Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263)
  n = (n ^ (n >>> 13)) | 0
  n = Math.imul(n, 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

export function fade(t) {
  return t * t * t * (t * (t * 6 - 15) + 10)
}

export function lerp(a, b, t) {
  return a + (b - a) * t
}

export function invLerp(a, b, v) {
  return (v - a) / (b - a)
}

export function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v))
}

export function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

export function valueNoise2(x, y) {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = fade(x - x0)
  const fy = fade(y - y0)
  const v00 = hash2(x0, y0)
  const v10 = hash2(x0 + 1, y0)
  const v01 = hash2(x0, y0 + 1)
  const v11 = hash2(x0 + 1, y0 + 1)
  return lerp(lerp(v00, v10, fx), lerp(v01, v11, fx), fy)
}

export function fbm(x, y, octaves = 5, lacunarity = 2, gain = 0.5) {
  let amp = 0.5
  let freq = 1
  let sum = 0
  let norm = 0
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2(x * freq, y * freq)
    norm += amp
    freq *= lacunarity
    amp *= gain
  }
  return sum / norm
}

export function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function easeInOutQuint(t) {
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2
}

export function deg(d) {
  return (d * Math.PI) / 180
}

export function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16)
  const pb = parseInt(b.slice(1), 16)
  const ra = (pa >> 16) & 255
  const ga = (pa >> 8) & 255
  const ba = pa & 255
  const rb = (pb >> 16) & 255
  const gb = (pb >> 8) & 255
  const bb = pb & 255
  const r = Math.round(lerp(ra, rb, t))
  const g = Math.round(lerp(ga, gb, t))
  const bl = Math.round(lerp(ba, bb, t))
  return (r << 16) | (g << 8) | bl
}
