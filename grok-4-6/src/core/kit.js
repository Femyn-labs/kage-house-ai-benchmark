import {
  BoxGeometry,
  CylinderGeometry,
  SphereGeometry,
  PlaneGeometry,
  ConeGeometry,
  CircleGeometry,
  TorusGeometry,
  LatheGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  Group,
  Vector2,
  DoubleSide,
} from 'three'

/** Shared unit geometries. Scale per instance. */
export const GEO = {
  box: new BoxGeometry(1, 1, 1),
  plane: new PlaneGeometry(1, 1, 1, 1),
  plane4: new PlaneGeometry(1, 1, 4, 4),
  cyl: new CylinderGeometry(0.5, 0.5, 1, 16),
  cyl8: new CylinderGeometry(0.5, 0.5, 1, 8),
  cyl6: new CylinderGeometry(0.5, 0.5, 1, 6),
  sphere: new SphereGeometry(0.5, 16, 12),
  sphereHi: new SphereGeometry(0.5, 24, 18),
  cone: new ConeGeometry(0.5, 1, 10),
  circle: new CircleGeometry(0.5, 24),
  torus: new TorusGeometry(0.5, 0.12, 10, 20),
}

export function mesh(geo, mat, parent, x, y, z, sx = 1, sy = 1, sz = 1, opts = {}) {
  const m = new Mesh(geo, mat)
  m.position.set(x, y, z)
  m.scale.set(sx, sy, sz)
  if (opts.rx) m.rotation.x = opts.rx
  if (opts.ry) m.rotation.y = opts.ry
  if (opts.rz) m.rotation.z = opts.rz
  m.castShadow = opts.cast !== false
  m.receiveShadow = opts.receive !== false
  if (opts.name) m.name = opts.name
  if (opts.userData) Object.assign(m.userData, opts.userData)
  if (opts.visible === false) m.visible = false
  parent.add(m)
  return m
}

export function box(mat, parent, w, h, d, x, y, z, opts) {
  return mesh(GEO.box, mat, parent, x, y, z, w, h, d, opts)
}

export function cyl(mat, parent, r, h, x, y, z, opts = {}) {
  const radial = opts.seg === 8 ? GEO.cyl8 : opts.seg === 6 ? GEO.cyl6 : GEO.cyl
  return mesh(radial, mat, parent, x, y, z, r * 2, h, r * 2, opts)
}

export function sphere(mat, parent, r, x, y, z, opts) {
  return mesh(GEO.sphere, mat, parent, x, y, z, r * 2, r * 2, r * 2, opts)
}

export function group(parent, x = 0, y = 0, z = 0, name) {
  const g = new Group()
  g.position.set(x, y, z)
  if (name) g.name = name
  parent.add(g)
  return g
}

/** Axis-aligned collider from a centered box. */
export function aabb(x, y, z, w, h, d, extra = 0) {
  return {
    minX: x - w * 0.5 - extra,
    maxX: x + w * 0.5 + extra,
    minY: y - h * 0.5,
    maxY: y + h * 0.5,
    minZ: z - d * 0.5 - extra,
    maxZ: z + d * 0.5 + extra,
  }
}

/**
 * Wall along X (horizontal in plan) or Z.
 * `along` is 'x' or 'z'. Centered at (cx, y, cz).
 * openings: array of { from, to } along the wall's length, measured from the
 * negative end (0 at start). Heights default to full; sill/head optional.
 */
export function wallRun({
  parent,
  mat,
  along = 'x',
  cx,
  cz,
  y,
  length,
  height,
  thickness = 0.2,
  openings = [],
  colliders,
  userData,
  cast = true,
}) {
  const y0 = y
  const yC = y0 + height * 0.5
  const segs = subtractOpenings(0, length, openings)
  const pieces = []
  for (const [a, b] of segs) {
    const len = b - a
    if (len < 0.04) continue
    const mid = (a + b) * 0.5 - length * 0.5
    const x = along === 'x' ? cx + mid : cx
    const z = along === 'z' ? cz + mid : cz
    const w = along === 'x' ? len : thickness
    const d = along === 'z' ? len : thickness
    const m = box(mat, parent, w, height, d, x, yC, z, { cast, userData })
    pieces.push(m)
    if (colliders) colliders.push(aabb(x, yC, z, w, height, d))
  }
  // lintels / sills for openings that don't span full height
  for (const op of openings) {
    const mid = (op.from + op.to) * 0.5 - length * 0.5
    const len = op.to - op.from
    const x = along === 'x' ? cx + mid : cx
    const z = along === 'z' ? cz + mid : cz
    const w = along === 'x' ? len : thickness
    const d = along === 'z' ? len : thickness
    const sill = op.sill ?? 0
    const head = op.head ?? height
    if (sill > 0.04) {
      const h = sill
      const yy = y0 + h * 0.5
      box(mat, parent, w, h, d, x, yy, z, { cast, userData })
      if (colliders) colliders.push(aabb(x, yy, z, w, h, d))
    }
    if (head < height - 0.04) {
      const h = height - head
      const yy = y0 + head + h * 0.5
      box(mat, parent, w, h, d, x, yy, z, { cast, userData })
      if (colliders) colliders.push(aabb(x, yy, z, w, h, d))
    }
  }
  return pieces
}

function subtractOpenings(a, b, openings) {
  let spans = [[a, b]]
  const ops = [...openings].sort((p, q) => p.from - q.from)
  for (const op of ops) {
    const next = []
    for (const [s, e] of spans) {
      const o0 = Math.max(s, op.from)
      const o1 = Math.min(e, op.to)
      if (o1 <= o0) {
        next.push([s, e])
        continue
      }
      if (o0 - s > 0.02) next.push([s, o0])
      if (e - o1 > 0.02) next.push([o1, e])
    }
    spans = next
  }
  return spans
}

export function slab(mat, parent, x0, z0, w, d, y, t = 0.12, opts) {
  return box(mat, parent, w, t, d, x0 + w * 0.5, y, z0 + d * 0.5, opts)
}

export function mullionedGlass({
  parent,
  glassMat,
  frameMat,
  x,
  y,
  z,
  w,
  h,
  along = 'x',
  cols = 3,
  rows = 1,
  frame = 0.045,
  bar = 0.03,
  userData,
}) {
  const g = group(parent, x, y, z)
  const depth = 0.06
  // outer frame
  const hw = w * 0.5
  const hh = h * 0.5
  const thick = along === 'x' ? w : depth
  const deep = along === 'z' ? w : depth
  // treat local X as width regardless of world axis; rotate group if along Z
  if (along === 'z') g.rotation.y = Math.PI * 0.5

  box(frameMat, g, w, frame, 0.07, 0, hh - frame * 0.5, 0, { userData })
  box(frameMat, g, w, frame, 0.07, 0, -hh + frame * 0.5, 0, { userData })
  box(frameMat, g, frame, h, 0.07, -hw + frame * 0.5, 0, 0, { userData })
  box(frameMat, g, frame, h, 0.07, hw - frame * 0.5, 0, 0, { userData })

  for (let c = 1; c < cols; c++) {
    const px = -hw + (w * c) / cols
    box(frameMat, g, bar, h - frame * 2, 0.05, px, 0, 0, { userData })
  }
  for (let r = 1; r < rows; r++) {
    const py = -hh + (h * r) / rows
    box(frameMat, g, w - frame * 2, bar, 0.05, 0, py, 0, { userData })
  }
  const pane = box(glassMat, g, w - 0.02, h - 0.02, 0.02, 0, 0, 0, {
    cast: false,
    receive: false,
    userData,
  })
  pane.renderOrder = 2
  return g
}

export function makeLatheBowl(mat, parent, x, y, z, s = 1) {
  const pts = [
    new Vector2(0.0, 0.0),
    new Vector2(0.18, 0.0),
    new Vector2(0.2, 0.04),
    new Vector2(0.16, 0.06),
    new Vector2(0.14, 0.16),
    new Vector2(0.08, 0.2),
    new Vector2(0.0, 0.2),
  ]
  const geo = new LatheGeometry(pts, 16)
  const m = new Mesh(geo, mat)
  m.position.set(x, y, z)
  m.scale.setScalar(s)
  m.castShadow = true
  parent.add(m)
  return m
}

export function roundedCushionGeo(w, h, d, radius = 0.04) {
  // cheap rounded look via scaled sphere-ish box is fine; use box
  return GEO.box
}

export function leafCardGeo() {
  const geo = new BufferGeometry()
  const w = 0.22
  const h = 0.34
  const positions = new Float32Array([
    0, 0, 0,
    w * 0.5, h * 0.45, 0.01,
    0, h, 0,
    -w * 0.5, h * 0.45, 0.01,
  ])
  const normals = new Float32Array([
    0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1,
  ])
  const uvs = new Float32Array([0.5, 0, 1, 0.45, 0.5, 1, 0, 0.45])
  const idx = [0, 1, 2, 0, 2, 3]
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geo.setIndex(idx)
  return geo
}

export { DoubleSide }
