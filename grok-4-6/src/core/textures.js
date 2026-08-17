import { CanvasTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace, LinearSRGBColorSpace } from 'three'
import { fbm, valueNoise2, lerp, clamp, hash2 } from './math.js'

const cache = new Map()

function makeCanvas(size) {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d', { willReadFrequently: true })
  return { c, ctx }
}

function toTexture(canvas, { colorSpace = SRGBColorSpace, wrap = RepeatWrapping, anisotropy = 4, repeat = 1 } = {}) {
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = colorSpace
  tex.wrapS = tex.wrapT = wrap
  tex.minFilter = LinearMipmapLinearFilter
  tex.magFilter = LinearFilter
  tex.anisotropy = anisotropy
  tex.repeat.set(repeat, repeat)
  tex.needsUpdate = true
  return tex
}

function putData(ctx, size, fn) {
  const img = ctx.createImageData(size, size)
  const d = img.data
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      const [r, g, b, a = 255] = fn(x / size, y / size, x, y)
      d[i] = r
      d[i + 1] = g
      d[i + 2] = b
      d[i + 3] = a
    }
  }
  ctx.putImageData(img, 0, 0)
}

export function woodAlbedo({
  key = 'hinoki',
  size = 512,
  base = [196, 164, 112],
  dark = [142, 108, 68],
  pore = [92, 68, 42],
  ringScale = 28,
  grain = 1,
} = {}) {
  const ck = `wood:${key}:${size}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const n = fbm(u * 3.2, v * ringScale, 5)
    const wave = Math.sin((v + n * 0.08 * grain) * Math.PI * 2 * 18) * 0.5 + 0.5
    const fiber = fbm(u * 40, v * 4, 3)
    const knot = valueNoise2(u * 6, v * 6)
    const knotMask = clamp((knot - 0.78) * 6, 0, 1)
    const t = clamp(wave * 0.55 + n * 0.35 + fiber * 0.12, 0, 1)
    let r = lerp(dark[0], base[0], t)
    let g = lerp(dark[1], base[1], t)
    let b = lerp(dark[2], base[2], t)
    if (fiber > 0.72) {
      r = lerp(r, pore[0], 0.35)
      g = lerp(g, pore[1], 0.35)
      b = lerp(b, pore[2], 0.35)
    }
    if (knotMask > 0) {
      r = lerp(r, pore[0] * 0.7, knotMask)
      g = lerp(g, pore[1] * 0.7, knotMask)
      b = lerp(b, pore[2] * 0.7, knotMask)
    }
    return [r, g, b]
  })
  const tex = toTexture(c, { repeat: 1 })
  cache.set(ck, tex)
  return tex
}

export function woodRoughness({ key = 'hinokiR', size = 512 } = {}) {
  const ck = `woodR:${key}:${size}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const n = fbm(u * 6, v * 22, 4)
    const vlu = clamp(140 + n * 90, 80, 230)
    return [vlu, vlu, vlu]
  })
  const tex = toTexture(c, { colorSpace: LinearSRGBColorSpace })
  cache.set(ck, tex)
  return tex
}

export function woodNormal({ key = 'hinokiN', size = 512 } = {}) {
  const ck = `woodN:${key}:${size}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  const h = (u, v) => fbm(u * 8, v * 28, 4) * 0.7 + valueNoise2(u * 40, v * 6) * 0.3
  putData(ctx, size, (u, v) => {
    const e = 1 / size
    const dx = h(u + e, v) - h(u - e, v)
    const dy = h(u, v + e) - h(u, v - e)
    const nx = clamp(0.5 - dx * 3.4, 0, 1) * 255
    const ny = clamp(0.5 - dy * 3.4, 0, 1) * 255
    return [nx, ny, 255]
  })
  const tex = toTexture(c, { colorSpace: LinearSRGBColorSpace })
  cache.set(ck, tex)
  return tex
}

export function concreteAlbedo({ key = 'board', size = 512 } = {}) {
  const ck = `conc:${key}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const board = Math.abs(((u * 4) % 1) - 0.5)
    const seam = board > 0.46 ? 0.18 : 0
    const grain = fbm(u * 18, v * 3.5, 5)
    const speck = hash2(Math.floor(u * 180), Math.floor(v * 180))
    const n = clamp(0.62 + grain * 0.22 - seam - (speck > 0.92 ? 0.08 : 0), 0.3, 0.9)
    const r = 148 * n + 18
    const g = 144 * n + 16
    const b = 136 * n + 14
    return [r, g, b]
  })
  const tex = toTexture(c)
  cache.set(ck, tex)
  return tex
}

export function plasterAlbedo({ key = 'plaster', size = 512 } = {}) {
  const ck = `pls:${key}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const n = fbm(u * 6, v * 6, 5)
    const fine = valueNoise2(u * 40, v * 40)
    const t = 0.78 + n * 0.16 + fine * 0.05
    return [230 * t, 220 * t, 204 * t]
  })
  const tex = toTexture(c)
  cache.set(ck, tex)
  return tex
}

export function stoneAlbedo({ key = 'basalt', size = 512, dark = true } = {}) {
  const ck = `stone:${key}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const n = fbm(u * 7, v * 7, 5)
    const vein = Math.abs(fbm(u * 3 + 8, v * 14, 3) - 0.5) * 2
    const speck = hash2(Math.floor(u * 220), Math.floor(v * 220))
    let t = n * 0.75 + (1 - vein) * 0.15
    if (speck > 0.94) t += 0.08
    if (dark) {
      const r = 28 + t * 36
      const g = 28 + t * 34
      const b = 30 + t * 38
      return [r, g, b]
    }
    return [118 + t * 70, 112 + t * 64, 104 + t * 56]
  })
  const tex = toTexture(c)
  cache.set(ck, tex)
  return tex
}

export function gravelAlbedo({ size = 512 } = {}) {
  const ck = `gravel:${size}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const cell = 28
    const gx = Math.floor(u * cell)
    const gy = Math.floor(v * cell)
    const n = hash2(gx, gy)
    const fx = u * cell - gx - 0.5
    const fy = v * cell - gy - 0.5
    const d = Math.sqrt(fx * fx + fy * fy)
    const pebble = clamp(1 - d * 2.1, 0, 1)
    const shade = 0.45 + n * 0.4 + pebble * 0.2
    const warm = n > 0.55
    const r = (warm ? 168 : 132) * shade
    const g = (warm ? 154 : 130) * shade
    const b = (warm ? 128 : 124) * shade
    return [r, g, b]
  })
  const tex = toTexture(c)
  cache.set(ck, tex)
  return tex
}

export function mossAlbedo({ size = 512 } = {}) {
  const ck = `moss:${size}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const n = fbm(u * 9, v * 9, 5)
    const tuft = valueNoise2(u * 22, v * 22)
    const g = 48 + n * 70 + tuft * 30
    return [28 + n * 30, g, 22 + n * 24]
  })
  const tex = toTexture(c)
  cache.set(ck, tex)
  return tex
}

export function tatamiAlbedo({ size = 512 } = {}) {
  const ck = `tatami:${size}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const rush = ((Math.floor(u * 64) + Math.floor(v * 180)) % 2) * 0.08
    const weave = Math.sin(v * Math.PI * 90) * 0.04
    const n = fbm(u * 4, v * 12, 3)
    const borderU = u < 0.04 || u > 0.96 || v < 0.03 || v > 0.97
    if (borderU) return [92, 70, 42]
    const t = 0.78 + n * 0.14 + rush + weave
    return [188 * t, 168 * t, 104 * t]
  })
  const tex = toTexture(c)
  cache.set(ck, tex)
  return tex
}

export function fabricAlbedo({ key = 'linen', size = 256, rgb = [210, 200, 186] } = {}) {
  const ck = `fab:${key}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const w = (Math.sin(u * 80) * 0.5 + 0.5) * 0.08 + (Math.sin(v * 90) * 0.5 + 0.5) * 0.06
    const n = fbm(u * 10, v * 10, 3)
    const t = 0.86 + w + n * 0.1
    return [rgb[0] * t, rgb[1] * t, rgb[2] * t]
  })
  const tex = toTexture(c)
  cache.set(ck, tex)
  return tex
}

export function marbleAlbedo({ size = 512 } = {}) {
  const ck = `marble:${size}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const v1 = Math.abs(fbm(u * 2.4 + v * 0.6, v * 3.2, 5) - 0.5) * 2
    const v2 = Math.abs(fbm(u * 6 - 4, v * 1.4, 3) - 0.48)
    const vein = Math.pow(1 - clamp(v1 * 1.6, 0, 1), 8) + Math.pow(1 - clamp(v2 * 3, 0, 1), 10) * 0.4
    const n = fbm(u * 8, v * 8, 3)
    const base = 0.86 + n * 0.08
    const r = (base - vein * 0.35) * 235
    const g = (base - vein * 0.32) * 228
    const b = (base - vein * 0.28) * 220
    return [r, g, b]
  })
  const tex = toTexture(c)
  cache.set(ck, tex)
  return tex
}

export function inkPainting({ seed = 3, size = 512 } = {}) {
  const ck = `ink:${seed}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  ctx.fillStyle = '#efe6d4'
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = 'rgba(32,28,24,0.72)'
  ctx.lineCap = 'round'
  const rng = (n) => hash2(seed * 17 + n, seed * 9)
  // mountain / pine suggestion
  ctx.lineWidth = 3 + rng(1) * 4
  ctx.beginPath()
  ctx.moveTo(size * 0.12, size * 0.78)
  for (let i = 0; i <= 18; i++) {
    const t = i / 18
    const x = size * (0.12 + t * 0.76)
    const y = size * (0.78 - Math.sin(t * Math.PI) * (0.22 + rng(i + 2) * 0.18) + (rng(i + 40) - 0.5) * 0.04)
    ctx.lineTo(x, y)
  }
  ctx.stroke()
  ctx.globalAlpha = 0.35
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(size * 0.2, size * 0.7)
  ctx.quadraticCurveTo(size * 0.45, size * 0.3, size * 0.72, size * 0.62)
  ctx.stroke()
  ctx.globalAlpha = 0.8
  // branch
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(size * 0.18, size * 0.82)
  ctx.bezierCurveTo(size * 0.3, size * 0.5, size * 0.5, size * 0.55, size * 0.62, size * 0.28)
  ctx.stroke()
  for (let i = 0; i < 14; i++) {
    const x = size * (0.28 + rng(100 + i) * 0.5)
    const y = size * (0.28 + rng(200 + i) * 0.4)
    ctx.globalAlpha = 0.25 + rng(300 + i) * 0.4
    ctx.beginPath()
    ctx.arc(x, y, 4 + rng(400 + i) * 10, 0, Math.PI * 2)
    ctx.fillStyle = '#2a241c'
    ctx.fill()
  }
  const tex = toTexture(c, { wrap: RepeatWrapping })
  tex.wrapS = tex.wrapT = 1001 // ClampToEdge-ish via default after we set
  cache.set(ck, tex)
  return tex
}

export function paperAlbedo({ size = 256 } = {}) {
  const ck = `paper:${size}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const n = fbm(u * 14, v * 14, 4)
    const t = 0.9 + n * 0.08
    return [243 * t, 234 * t, 214 * t]
  })
  const tex = toTexture(c)
  cache.set(ck, tex)
  return tex
}

export function leatherAlbedo({ size = 256 } = {}) {
  const ck = `leather`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const n = fbm(u * 10, v * 10, 4)
    const t = 0.55 + n * 0.3
    return [62 * t + 20, 38 * t + 12, 28 * t + 8]
  })
  const tex = toTexture(c)
  cache.set(ck, tex)
  return tex
}

export function metalWear({ size = 256 } = {}) {
  const ck = `metalwear`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const n = fbm(u * 8, v * 8, 4)
    const vlu = 40 + n * 50
    return [vlu, vlu, vlu]
  })
  const tex = toTexture(c, { colorSpace: LinearSRGBColorSpace })
  cache.set(ck, tex)
  return tex
}

export function roughnessMap({ key, size = 256, lo = 80, hi = 210 } = {}) {
  const ck = `rough:${key}`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const n = fbm(u * 7, v * 7, 4)
    const vlu = lerp(lo, hi, n)
    return [vlu, vlu, vlu]
  })
  const tex = toTexture(c, { colorSpace: LinearSRGBColorSpace })
  cache.set(ck, tex)
  return tex
}

export function grassAlbedo({ size = 256 } = {}) {
  const ck = `grass`
  if (cache.has(ck)) return cache.get(ck)
  const { c, ctx } = makeCanvas(size)
  putData(ctx, size, (u, v) => {
    const n = fbm(u * 8, v * 8, 4)
    const streak = Math.sin((u * 30 + v * 4) * Math.PI) * 0.05
    const t = 0.45 + n * 0.4 + streak
    return [48 + t * 40, 72 + t * 70, 32 + t * 28]
  })
  const tex = toTexture(c)
  cache.set(ck, tex)
  return tex
}
