import * as T from 'three'
import type { Race } from './races'
import { roadFrame } from './viaduct-course'

export type Vec = [number, number, number]
export type Tint = number | { rgb: number; tile: number; shine: number }
export const art = (tile: number, rgb = 0xffffff, shine = 0): Tint => ({ tile, rgb, shine })
export const lit = (rgb: number, shine = 1): Tint => ({ tile: 0, rgb, shine })
export const sides = [-1, 1] as const
export const tau = Math.PI * 2
export const ink = 0x100c27,
  night = 0x221535,
  iron = 0x372248,
  steel = 0x69416a,
  silver = 0x9c7196
export const pink = lit(0xff257c),
  ruby = lit(0xff355e),
  gold = lit(0xffac49),
  ice = lit(0x43f9ff),
  snow = lit(0xfff8d7),
  lilac = lit(0xae6dff),
  amber = lit(0xff8d39, 2),
  lagoon = lit(0x00d4be),
  cold = lit(0x6ab7ff)

// No separate objects for a tower, a street light, or even a whole road
// section. Paint is packed sRGB plus a material index in a fourth byte.
// Index pages keep submission bounded to a few hundred metres per camera.
const interval = 16
const leading = 32
export class Kit {
  readonly race: Race
  private pos: number[] = []
  private uv: number[] = []
  private rgba: number[] = []
  private bins: number[][] = []
  private current: number[] = []
  private transform = new T.Matrix4()
  private matrix = new T.Matrix4()
  private point = new T.Vector3()
  private animate: number[] = []
  private motion?: [number, number, number, number]
  constructor(race: Race) {
    this.race = race
  }
  place(s: number, level = false) {
    this.stage(s)
    this.transform = roadFrame(this.race, s)
    if (level) {
      const p = this.transform.elements
      const x = p[12],
        y = p[13]
      this.transform.makeRotationY(Math.atan2(p[8], p[10])).setPosition(x, y, -s)
    }
  }
  stage(s: number) {
    const slot = Math.max(0, Math.floor(s / interval) + leading)
    this.current = this.bins[slot] ??= []
    this.transform.identity()
  }
  local(x: number, y: number, z: number): Vec {
    const p = this.point.set(x, y, z).applyMatrix4(this.transform)
    return [p.x, p.y, p.z]
  }
  at(x: number, y: number, z: number, ry: number, draw: () => void, rx = 0, rz = 0) {
    const old = this.transform
    this.matrix.makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z)
    this.transform = new T.Matrix4().multiplyMatrices(old, this.matrix)
    draw()
    this.transform = old
  }
  // All geometry in a rotating or translating assembly shares a pivot.
  spin(mode: number, draw: () => void, pivot = this.local(0, 0, 0)) {
    const old = this.motion
    this.motion = [pivot[0], pivot[1], pivot[2], mode]
    draw()
    this.motion = old
  }
  quad(a: Vec, b: Vec, c: Vec, d: Vec, paint: Tint, gain = 1, band = 0, cut = 1) {
    const first = this.pos.length / 3
    const tile = typeof paint === 'number' ? 0 : paint.tile,
      rgb = typeof paint === 'number' ? paint : paint.rgb
    const mode = typeof paint === 'number' ? 0 : paint.shine
    const r = Math.min(255, ((rgb >> 16) & 255) * gain),
      g = Math.min(255, ((rgb >> 8) & 255) * gain),
      blue = Math.min(255, (rgb & 255) * gain)
    // Tile zero has four smaller portrait slots in its corners. Plain
    // colours sample a single point in the white gutter between them.
    const crop = tile === 14 ? 0 : tile >= 20 ? tile - 19 : -1
    const extra = tile >= 16,
      solid = tile === 0
    const tx = crop >= 0 ? 32768 + (crop % 4) * 4096 : solid ? 8192 : extra ? (tile % 2) * 8704 : (tile % 4) * 16384
    const ty =
      crop >= 0
        ? crop < 4
          ? 8192
          : 0
        : solid
        ? 57344
        : extra
        ? 49152 + (tile < 18 ? 8704 : 0)
        : (3 - (tile >> 2)) * 16384
    const span = crop >= 0 ? 4095 : solid ? 0 : extra ? 7679 : 16383,
      tall = crop >= 0 ? 8191 : span,
      edge = solid ? 0 : 90
    const x0 = tx + edge,
      y0 = ty + edge + (tall - edge * 2) * band,
      x1 = tx + span - edge,
      y1 = ty + edge + (tall - edge * 2) * cut
    for (const v of [a, b, c, d]) {
      const p = this.point.set(...v).applyMatrix4(this.transform)
      this.pos.push(p.x, p.y, p.z)
      this.rgba.push(r, g, blue, mode)
      if (this.motion) this.animate.push(...this.motion)
    }
    this.uv.push(x0, y0, x1, y0, x1, y1, x0, y1)
    this.current.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }
  front(x: number, y: number, z: number, w: number, h: number, p: Tint, gain = 1) {
    const l = x - w * 0.5,
      r = x + w * 0.5
    this.quad([l, y, z], [r, y, z], [r, y + h, z], [l, y + h, z], p, gain)
  }
  side(x: number, y: number, z: number, d: number, h: number, p: Tint, gain = 1) {
    const a = z + d * 0.5,
      b = z - d * 0.5
    this.quad([x, y, a], [x, y, b], [x, y + h, b], [x, y + h, a], p, gain)
  }
  top(x: number, y: number, z: number, w: number, d: number, p: Tint, gain = 1) {
    const l = x - w * 0.5,
      r = x + w * 0.5,
      a = z + d * 0.5,
      b = z - d * 0.5
    this.quad([l, y, a], [r, y, a], [r, y, b], [l, y, b], p, gain)
  }
  // The rear quarter camera also sees the reverse side of the solid
  // structures. Small trim plates are two-sided and need no rear face.
  box(x: number, y: number, z: number, w: number, h: number, d: number, p: Tint, closed = false) {
    this.front(x, y, z + d * 0.5, w, h, p)
    this.side(x + w * 0.5, y, z, d, h, p, 0.77)
    this.side(x - w * 0.5, y, z, -d, h, p, 0.89)
    if (y < 4 || closed) this.top(x, y + h, z, w, d, p, 1.27)
    if (y > 0 || closed) this.top(x, y, z, w, -d, p, 0.61)
    if (closed || (d > 0.27 && h > 0.24)) this.front(x, y, z - d * 0.5, -w, h, p, 0.84)
  }
  beam(a: Vec, b: Vec, width: number, p: Tint, tip = width) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1]
    const len = Math.hypot(dx, dy)
    const u = len > 1e-5 ? dy / len : 1,
      v = len > 1e-5 ? -dx / len : 0
    const p0 = (q: Vec, d: number): Vec => [q[0] + d * u * 0.5, q[1] + d * v * 0.5, q[2]]
    this.quad(p0(a, -width), p0(a, width), p0(b, tip), p0(b, -tip), p)
    // A cross brace is visible from the side even as its front turns edge-on.
    if (width > 0.115 || Math.abs(b[2] - a[2]) > 0.581) {
      const sx = Math.abs(dx) < Math.abs(dy) ? 0 : 1
      const point = (q: Vec, d: number): Vec => [q[0], q[1] + d * sx * 0.5, q[2] + d * (1 - sx) * 0.5]
      this.quad(point(a, -width), point(a, width), point(b, tip), point(b, -tip), p, 0.8)
    }
  }
  // Sections connecting two differently banked cross-sections use world
  // coordinates. Call stage() rather than place() for these strips.
  rail(
    m: T.Matrix4,
    n: T.Matrix4,
    x: number,
    y: number,
    xx: number,
    yy: number,
    p: Tint,
    gain = 1,
    nextY = y,
    nextYY = yy
  ) {
    const pt = (matrix: T.Matrix4, u: number, v: number): Vec => {
      const a = matrix.elements
      return [a[12] + u * a[0] + v * a[4], a[13] + u * a[1] + v * a[5], a[14] + u * a[2] + v * a[6]]
    }
    if (Math.abs(y - yy) > 0.426 && typeof p !== 'number' && p.tile) {
      if (x < 0) this.quad(pt(m, x, y), pt(n, x, nextY), pt(n, xx, nextYY), pt(m, xx, yy), p, gain)
      else this.quad(pt(n, x, nextY), pt(m, x, y), pt(m, xx, yy), pt(n, xx, nextYY), p, gain)
    } else this.quad(pt(m, x, y), pt(m, xx, yy), pt(n, xx, nextYY), pt(n, x, nextY), p, gain)
  }
  finish() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    geo.setAttribute('uv', new T.Uint16BufferAttribute(this.uv, 2, true))
    geo.setAttribute('dye', new T.Uint8BufferAttribute(this.rgba, 4, true))
    if (this.animate.length) {
      if (this.animate.length * 3 !== this.pos.length * 4) throw new Error('Unbound viaduct geometry')
      geo.setAttribute('pivot', new T.Float32BufferAttribute(this.animate, 4))
    }
    const offset = new Uint32Array(this.bins.length + 1)
    for (let i = 0; i < this.bins.length; i++) offset[i + 1] = offset[i] + (this.bins[i]?.length ?? 0)
    const indices =
      this.pos.length / 3 > 65534
        ? new Uint32Array(offset[this.bins.length])
        : new Uint16Array(offset[this.bins.length])
    for (let i = 0; i < this.bins.length; i++) if (this.bins[i]) indices.set(this.bins[i], offset[i])
    geo.setIndex(new T.BufferAttribute(indices, 1))
    this.pos = []
    this.uv = []
    this.rgba = []
    this.animate = []
    this.bins = []
    this.current = []
    const at = (s: number) => offset[T.MathUtils.clamp(Math.floor(s / interval) + leading, 0, offset.length - 1)]
    return {
      geo,
      range(start: number, end: number) {
        const first = at(start)
        geo.setDrawRange(first, at(end + interval) - first)
      },
      select(s: number, far: number, reverse = false) {
        const first = at(s - (reverse ? far + 82 : 78))
        geo.setDrawRange(first, at(s + (reverse ? 78 : far + 82)) - first)
      },
    }
  }
}
