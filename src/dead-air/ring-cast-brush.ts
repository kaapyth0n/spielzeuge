import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  DynamicDrawUsage,
  Mesh,
  MeshBasicMaterial,
  Vector3,
  type Color,
} from 'three'
import { clamp, mix } from './actors-pose'
export type Trace = (p: Vector3, t: number, w: number) => void

// All transparent marks on one fighter share a single draw and a contiguous
// dynamic buffer. The outside edge of each strip is authored independently of
// the core, so short strokes can flare and then taper to a single point.
export function brush(low: boolean) {
  const count = low ? 3500 : 6600
  const p = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage)
  const c = new BufferAttribute(new Float32Array(count * 4), 4).setUsage(DynamicDrawUsage)
  const index = new BufferAttribute(new Uint16Array(count * 3), 1).setUsage(DynamicDrawUsage)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', p)
  geometry.setAttribute('color', c)
  geometry.setIndex(index)
  const mat = new MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    side: DoubleSide,
    fog: false,
    toneMapped: false,
    forceSinglePass: true,
  })
  const mesh = new Mesh(geometry, mat)
  mesh.name = 'Signal trails'
  mesh.frustumCulled = false
  mesh.visible = false
  mesh.renderOrder = 5
  let end = 0,
    indices = 0
  const v = new Vector3()
  function mark(x: number, y: number, z: number, col: Color, a: number) {
    p.setXYZ(end, x, y, z)
    c.setXYZW(end, col.r, col.g, col.b, a)
    return end++
  }
  function face(a: number, b: number, d: number) {
    index.setX(indices++, a)
    index.setX(indices++, b)
    index.setX(indices++, d)
  }
  function band(
    path: Trace,
    color: Color,
    alpha: number,
    width: number,
    offset = 0,
    from = 0,
    to = 1,
    n = 18,
    taper = 0.69
  ) {
    if (low) n = Math.max(3, Math.round(n * 0.61))
    if (alpha < 0.006 || end + 2 * n + 2 >= count || to <= from) return
    for (let j = 0; j <= n; j++) {
      const x = j / n,
        t = mix(from, to, x)
      const w = taper ? width * Math.sin(x * Math.PI) ** taper * (0.6 + x * 0.77) : width
      const a = taper ? alpha * clamp(x * 9) * clamp((1 - x) * 18) : alpha
      path(v, t, offset - w)
      const k = mark(v.x, v.y, v.z, color, a)
      path(v, t, offset + w)
      mark(v.x, v.y, v.z, color, a)
      if (j) {
        face(k - 2, k - 1, k)
        face(k, k - 1, k + 1)
      }
    }
  }
  function tip(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    w: number,
    color: Color,
    a: number,
    tip = 0.78
  ) {
    if (a < 0.006 || end + 4 >= count) return
    const h = w / Math.max(0.001, Math.hypot(dx, dy))
    const k = mark(x, y, z, color, a)
    mark(x + dx * tip - dy * h, y + dy * tip + dx * h, z, color, a)
    mark(x + dx, y + dy, z, color, a)
    mark(x + dx * tip + dy * h, y + dy * tip - dx * h, z, color, a)
    face(k, k + 1, k + 2)
    face(k, k + 2, k + 3)
  }
  function pool(x: number, y: number, z: number, w: number, h: number, color: Color, a: number, n = low ? 12 : 19) {
    if (a < 0.006 || end + n + 2 >= count) return
    const k = mark(x, y, z, color, a)
    for (let j = 0; j <= n; j++) {
      const p = (2 * Math.PI * j) / n
      mark(x + w * Math.cos(p), y + h * Math.sin(p), z, color, 0)
      if (j) face(k, k + j, k + j + 1)
    }
  }
  function dirty(b: BufferAttribute, n: number) {
    b.clearUpdateRanges()
    b.addUpdateRange(0, n)
    b.needsUpdate = true
  }
  function finish() {
    geometry.setDrawRange(0, indices)
    mesh.visible = indices > 0
    if (mesh.visible) {
      dirty(p, end * 3)
      dirty(c, end * 4)
      dirty(index, indices)
    }
    end = 0
    indices = 0
  }
  return {
    mesh,
    band,
    tip,
    pool,
    finish,
    dispose() {
      mesh.removeFromParent()
      geometry.dispose()
      mat.dispose()
    },
  }
}
