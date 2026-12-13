import { BufferGeometry, Color, Float32BufferAttribute } from 'three'
import { halo, plain, size, type Tile } from './architecture-atlas'

export type Vec = [number, number, number]
export type Tint = number | string
export const white = 0xffffff
export const ink = 0x15132a
export const dark = 0x29233e
export const iron = 0x514567
export const edge = 0x9183b2
export const pink = 0xff386c
export const aqua = 0x42ebff
export const gold = 0xff9949
export const sides = [-1, 1]

// Bake vertices directly into shared buffers, including local-to-world transforms
// and sky/rim shading. No intermediate Object3D or draw call per window or pipe.
export class Batch {
  // When a load-bearing deck replaces a decorative roof, suppress the
  // static equipment above it while retaining the facade below.
  ceiling = Infinity
  private xyz: number[] = []
  private uv: number[] = []
  private colors: number[] = []
  private faces: number[] = []
  private color = new Color()
  private x = 0
  private z = 0
  private cos = 1
  private sin = 0
  private transparent: boolean
  constructor(transparent = false) {
    this.transparent = transparent
  }

  origin({ x, z, yaw }: { x: number; z: number; yaw: number }) {
    this.x = x
    this.z = z
    this.cos = Math.cos(yaw)
    this.sin = Math.sin(yaw)
  }
  get count() {
    return this.faces.length
  }
  finish() {
    const geo = new BufferGeometry()
    geo.setIndex(this.faces)
    geo.setAttribute('position', new Float32BufferAttribute(this.xyz, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(this.uv, 2))
    geo.setAttribute('color', new Float32BufferAttribute(this.colors, this.transparent ? 4 : 3))
    geo.computeBoundingSphere()
    return geo
  }
  quad(a: Vec, b: Vec, c: Vec, d: Vec, tint: Tint, tile: Tile = plain, gain = 1, opacity = 1) {
    if (this.ceiling < Infinity && Math.max(a[1], b[1], c[1], d[1]) > this.ceiling) return
    const first = this.xyz.length / 3
    const [u, v, w, h] = tile
    const left = (u + 2) / size,
      right = (u + w - 2) / size,
      top = 1 - (v + 2) / size,
      bottom = 1 - (v + h - 2) / size
    const col = this.color.set(tint).multiplyScalar(gain)
    for (const [x, y, z] of [a, b, c, d]) {
      this.xyz.push(this.x + x * this.cos + z * this.sin, y, this.z + z * this.cos - x * this.sin)
      this.colors.push(col.r, col.g, col.b)
      if (this.transparent) this.colors.push(opacity)
    }
    this.uv.push(left, bottom, right, bottom, right, top, left, top)
    this.faces.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }
  // With the exception of a glow's centre, Y always denotes the bottom.
  front(x: number, y: number, z: number, w: number, h: number, tint: Tint, tile?: Tile, gain = 1) {
    const l = x - w / 2,
      r = x + w / 2
    this.quad([l, y, z], [r, y, z], [r, y + h, z], [l, y + h, z], tint, tile, gain)
  }
  top(x: number, y: number, z: number, w: number, d: number, tint: Tint, tile?: Tile, gain = 1, opacity = 1) {
    const l = x - w / 2,
      r = x + w / 2,
      f = z + d / 2,
      b = z - d / 2
    this.quad([l, y, f], [r, y, f], [r, y, b], [l, y, b], tint, tile, gain, opacity)
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, tint: Tint, tile?: Tile) {
    const l = x - w / 2,
      r = x + w / 2,
      t = y + h,
      f = z + d / 2,
      b = z - d / 2
    this.front(x, y, f, w, h, tint, tile)
    this.front(x, y, b, -w, h, tint, tile, 0.73)
    this.quad([l, y, b], [l, y, f], [l, t, f], [l, t, b], tint, tile, 0.54)
    this.quad([r, y, f], [r, y, b], [r, t, b], [r, t, f], tint, tile, 0.8)
    this.top(x, t, z, w, d, tint, tile, 1.42)
    if (y > 0.05) this.top(x, y, z, w, -d, tint, undefined, 0.31)
  }
  // A ruled tube with a stable cross-section even when its endpoints are vertical.
  beam(a: Vec, b: Vec, r: number, tint: Tint, n = 4) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2]
    const len = Math.hypot(dx, dy, dz)
    if (!len) return
    const horizontal = Math.hypot(dx, dz)
    const ux = horizontal ? dz / horizontal : 1,
      uz = horizontal ? -dx / horizontal : 0
    const vx = (dy * uz) / len,
      vy = horizontal / len,
      vz = (-dy * ux) / len
    const point = (p: Vec, i: number): Vec => {
      const angle = (Math.PI * 2 * (i + 0.5)) / n
      const u = Math.cos(angle) * r,
        v = Math.sin(angle) * r
      return [p[0] + u * ux + v * vx, p[1] + v * vy, p[2] + u * uz + v * vz]
    }
    for (let i = 0; i < n; i++) {
      const light = 0.93 + 0.65 * Math.cos((Math.PI * 2 * (i + 1)) / n - 1)
      this.quad(point(a, i), point(a, i + 1), point(b, i + 1), point(b, i), tint, plain, light)
    }
  }
  // Caps for reservoirs, ventilators and water towers.
  drum(x: number, y: number, z: number, r: number, h: number, tint: Tint, n = 12) {
    this.beam([x, y, z], [x, y + h, z], r, tint, n)
    const edge = (i: number): Vec => [
      x + Math.cos((Math.PI * 2 * (i + 0.5)) / n) * r,
      y + h,
      z - Math.sin((Math.PI * 2 * (i + 0.5)) / n) * r,
    ]
    for (let i = 1; i <= n / 2; i++) this.quad(edge(i - 1), edge(i), edge(n - i), edge(n - i + 1), tint, plain, 1.32)
  }
  glow(x: number, y: number, z: number, w: number, h: number, tint: Tint, opacity: number) {
    const l = x - w / 2,
      r = x + w / 2,
      t = y + h / 2,
      b = y - h / 2
    this.quad([l, b, z], [r, b, z], [r, t, z], [l, t, z], tint, halo, 1, opacity)
  }
  spill(x: number, z: number, w: number, d: number, tint: Tint, opacity: number, y = 0.027) {
    this.top(x, y, z, w, d, tint, halo, 1, opacity)
  }
}

export interface Street {
  solid: Batch
  lights: Batch
  shade: Batch
}
