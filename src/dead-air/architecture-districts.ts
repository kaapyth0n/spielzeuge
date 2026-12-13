import type { Block } from './architecture'
import { metal, stripes, sticker, logo } from './architecture-atlas'
import {
  aqua,
  dark,
  edge,
  gold,
  ink,
  iron,
  pink,
  white,
  sides,
  type Batch,
  type Street,
  type Vec,
} from './architecture-mesh'
import { condenser, lantern, postersWall } from './architecture-prints'
import { rng } from './engine'

type City = Street & { art: Batch }
const oxide = 0x9e4359
const lacquer = 0xe05447
const brass = 0xcb895b

// Aerial Row. Offset the focal point and tilt both the rim and the ribs. The
// collector's profile is visible from outside the district, above the blocks.
function collector({ solid: s, lights: l }: City, x: number, y: number, z: number, r: number) {
  const divisions = 16
  const p = (u: number, t: number): Vec => {
    const angle = (Math.PI * 2 * u) / divisions,
      dy = Math.sin(angle) * t
    return [x + r * t * Math.cos(angle), y + r * (dy * 0.79 + t * t * 0.19), z + r * (t * t * 0.25 - dy * 0.61)]
  }
  for (let i = 0; i < divisions; i++) {
    s.quad(p(i, 0.05), p(i + 1, 0.05), p(i + 1, 0.6), p(i, 0.6), i % 2 ? edge : iron)
    s.quad(p(i, 0.6), p(i + 1, 0.6), p(i + 1, 1), p(i, 1), i % 2 ? iron : 0x71557e)
    s.quad(p(i, 0.94), p(i + 1, 0.94), p(i + 1, 1.02), p(i, 1.02), i % 4 === 0 ? pink : 0xb89caa)
    if (i % 4 === 0) s.beam(p(i, 0.99), [x, y + r * 0.73, z + r * 0.94], 0.043, dark)
  }
  s.beam([x, y, z], [x, y + r * 0.73, z + r * 0.95], 0.077, steel)
  s.drum(x, y + r * 0.64, z + r * 0.92, 0.17, 0.22, pink, 6)
  l.glow(x, y + r * 0.77, z + r, 2.1, 2.1, pink, 0.54)
  for (const d of sides) s.beam([x + d * r * 0.42, y - r, z - r * 0.24], [x, y, z], r * 0.091, lead)
}
const steel = 0x9c95b4
const lead = 0x41384e

function catwalk({ solid: s }: City, b: Block) {
  const z = -b.d / 2
  const width = 3.84
  const x = b.w * 0.131 * (b.seed % 2 === 0 ? 1 : -1)
  const steps = Math.min(6, Math.floor((b.h - 5) / 3.08))
  const y = 4.26
  for (let i = 0; i < steps; i++) {
    const dir = i % 2 === 0 ? 1 : -1
    const base = y + 3.08 * i
    const start = x - dir * width * 0.5,
      end = x + dir * width * 0.5
    s.box(start, base, z - 0.46, 1.35, 0.124, 1.13, lead)
    s.front(start, base + 0.14, z - 0.022, -1.02, 1.98, 0xb9988f, metal)
    s.front(start, base + 1.81, z - 0.031, -0.83, 0.061, gold)
    s.quad(
      [start, base, z - 0.16],
      [start, base, z - 0.92],
      [end, base + 3.08, z - 0.92],
      [end, base + 3.08, z - 0.16],
      0xb6838b,
      metal
    )
    for (const dy of [0, 0.83]) {
      s.beam(
        [start, base + dy, z - 0.94],
        [end, base + dy + 3.08, z - 0.94],
        dy === 0 ? 0.092 : 0.046,
        dy === 0 ? ink : oxide
      )
    }
    for (let j = 0; j < 5; j++)
      s.front(start + ((end - start) * j) / 4, base + (3.08 * j) / 4, z - 1.026, 0.041, 0.86, dark)
  }
  if (steps > 0) for (const d of sides) s.box(x + d * width * 0.5, y, z - 0.98, 0.092, steps * 3.08, 0.089, dark)
}

function flats(city: City, b: Block) {
  const { solid: s, art } = city
  const random = rng(b.seed * 785)
  const direction = b.seed % 2 === 0 ? -1 : 1
  const x = b.w * 0.152 * direction
  const z = b.d * 0.5
  for (let y = 5; y < b.h - 2.6; y += 3) {
    // Lived-in balcony railings. The occasional load of drying laundry and
    // service units interrupts the upward rhythm of the apartments.
    const width = b.w * 0.56
    const side = random() > 0.5 ? -1 : 1
    s.front(x, y + 0.24, z + 0.886, width, 0.026, edge)
    s.front(x, y + 0.55, z + 0.886, width, 0.043, iron)
    if (random() < 0.64) {
      const offset = x + width * 0.24 * side
      s.front(offset, y + 1.88, z + 0.41, 3.54, 0.031, dark)
      for (let j = 0; j < 4; j++) {
        const xx = offset + j * 0.76 - 1.09
        const hue = [0x86a5a9, 0xc45c71, 0x5577a1, 0x9d8b8b, 0x67407c][Math.floor(random() * 5)]
        const lift = 0.48 + random() * 0.66
        s.quad(
          [xx - 0.26, y + 1.9, z + 0.46],
          [xx + 0.28, y + 1.9, z + 0.46],
          [xx + 0.31, y + 1.9 - lift, z + 0.56],
          [xx - 0.25, y + 1.88 - lift, z + 0.53],
          hue
        )
      }
    }
    if (y < 16) {
      const offset = x - width * 0.34 * side
      s.box(offset, y + 0.17, z + 0.24, 1.07, 0.59, 0.56, iron)
      art.front(offset, y + 0.195, z + 0.53, 1.02, 0.52, 0xc4b5a9, condenser)
    }
  }
  if (b.seed % 3 !== 0) catwalk(city, b)
  const side = b.seed % 3 === 0 ? 1 : -1
  const off = b.w * 0.313 * side
  const h = 1.79 + (b.seed % 4)
  s.box(off, b.h + 0.34, z * 0.49, 3.43, h, 3.28, 0xb49092, metal)
  s.box(off, b.h + h + 0.33, z * 0.49, 3.82, 0.18, 3.67, iron)
  s.beam([off, b.h + h + 0.46, z * 0.49], [off, b.h + h + 2.63, z * 0.48], 0.067, ink)
  for (const t of [1.73, 2.23]) s.box(off, b.h + h + t, z * 0.49, 1.63, 0.068, 0.058, steel)
}
function backbone({ solid: s, lights: l, art }: City, b: Block) {
  const dir = b.x > 0 ? 1 : -1
  const x = dir * (b.w * 0.5 + 0.12)
  const z = b.d * 0.5
  const h = b.h
  // Exposed pipe manifolds visible from the central avenue, lit from below.
  for (let i = 0; i < 3; i++) {
    const tx = x + dir * (0.17 + 0.28 * i)
    const ty = h - 0.79 + i * 0.31
    s.beam([tx, ty, -z * 0.91], [tx, ty, z * 0.88], 0.19, i === 1 ? oxide : iron, 6)
    for (let j = -2; j <= 2; j++) {
      const zz = z * 0.416 * j
      s.beam([tx, ty, zz - 0.071], [tx, ty, zz + 0.071], 0.232, i === 1 ? brass : dark, 6)
    }
  }
  for (const t of [-0.8, -0.4, 0, 0.4, 0.8]) {
    const zz = z * t
    s.box(x + dir * 0.42, h - 1.04, zz, 1.53, 0.152, 0.147, dark)
    s.beam([x - dir * 0.21, h - 1.82, zz], [x + dir * 0.81, h - 1, zz], 0.082, iron)
  }
  const span = b.w * 0.464
  for (const sign of sides) {
    const zz = z * 0.33 * sign
    const tower = sign === 1 ? 2.45 : 3.37
    s.box(span * dir * 0.52, h + 0.41, zz, 3.21, tower, 2.27, 0xd1939e, metal)
    art.front(span * dir * 0.52, h + 0.53, zz + 1.16, 2.99, tower - 0.21, white, condenser)
    s.box(span * dir * 0.52, h + tower + 0.32, zz, 3.36, 0.143, 2.43, dark)
  }
  l.glow(0, h, -z - 0.29, b.w, 0.96, pink, 0.19)
}
function hotel({ solid: s, lights: l }: City, b: Block) {
  const x = b.w * 0.41 * (b.seed % 2 ? 1 : -1),
    z = b.d * 0.42
  const color = b.kind === 'tower' ? aqua : 0xfa6bac
  s.box(x, b.h - 0.31, z - 0.72, 2.41, 4.14, 3.18, dark)
  for (let i = 0; i < 4; i++) {
    const xx = x - 0.73 + i * 0.49
    const top = b.h + 3.21 + i * 0.49
    s.box(xx, 4.32, z + 0.33, 0.34, top - 4.32, 1.56, 0x3b4160)
    s.front(xx, 5.88, z + 1.136, 0.064, top - 6.02, color)
  }
  for (let i = 0; i < 3; i++) {
    const w = b.w * (0.76 - i * 0.132)
    s.box(0, b.h + 0.45 + i * 0.58, 0, w, 0.49, b.d * (0.59 - i * 0.087), ink)
    s.box(0, b.h + 0.75 + i * 0.58, 0, w + 0.12, 0.064, b.d * (0.59 - i * 0.087) + 0.09, color)
  }
  l.glow(x, b.h + 2, z + 1.24, 2.8, 5.13, color, 0.24)
}
function wreck({ solid: s, art }: City, b: Block) {
  const w = b.w * 0.41,
    z = b.d * 0.34
  for (const dir of sides) {
    const x = dir * w
    const top = b.h + (dir === 1 ? 5.39 : 3.78)
    const tip: Vec = [x - 0.31, top, z]
    s.beam([x, b.h + 0.29, z], tip, 0.19, lead)
    s.beam(tip, [x - dir * w * 0.69, top - dir * 0.87, z - 0.18], 0.17, iron)
    s.beam([x, b.h + 0.54, z - 2.7], tip, 0.084, oxide)
    s.front(x, top - 1.47, z + 0.16, 0.39, 0.69, white, stripes)
  }
  art.quad(
    [-w + 0.08, b.h + 1.6, z + 0.23],
    [-w + 3.56, b.h + 1.08, z + 0.29],
    [-w + 4.1, b.h + 2.72, z + 0.21],
    [-w + 0.04, b.h + 3.41, z + 0.2],
    0x98758a,
    postersWall
  )
  for (let j = 0; j < 9; j++) {
    const x = -w * 0.26 + j * 0.79
    s.front(x, b.h + 0.36, z + 0.22, 0.056, 1.44 + Math.sin(j * 0.77), iron)
  }
}

export function roofs(city: City, b: Block) {
  if (b.kind === 'apartments') flats(city, b)
  if (b.kind === 'tower' || b.kind === 'hotel') hotel(city, b)
  if (b.kind === 'pump' || (b.kind === 'depot' && b.x > 0)) backbone(city, b)
  if (b.kind === 'ruin') wreck(city, b)
  const { solid: s } = city
  if (b.kind === 'radio' || (b.kind === 'tower' && b.x > 23) || (b.kind === 'depot' && b.x < 0 && b.z < 0)) {
    const r = b.kind === 'tower' ? 4.64 : 2.24
    const x = b.kind === 'radio' ? b.w * 0.31 : 0
    const z = b.kind === 'radio' ? -b.d * 0.24 : b.d * 0.128
    s.drum(x, b.h + 0.34, z, r * 0.48, 2.1, iron)
    collector(city, x, b.h + 2.16 + r, z, r)
  }
  if (b.kind === 'garage') {
    for (const d of sides) s.box(d * 2.7, b.h + 0.3, -b.d * 0.3, 0.14, 3, 0.18, lead)
    for (const d of sides) s.front(0, b.h + 1.49, -b.d * 0.3 + d * 0.058, d * 6.66, 1.66, white, logo('garage'))
  }
}

// Span only the short service alleys. Cloth pennants hang clear of foot traffic,
// and the industrial blocks carry a utility gantry above the same route.
export function spanAlley(city: City, a: Block, b: Block) {
  const { solid: s, art, lights: l } = city
  const zero = { x: 0, z: 0, yaw: 0 }
  s.origin(zero)
  art.origin(zero)
  l.origin(zero)
  const x = a.x + a.w * 0.5 - 0.16,
    w = b.x - b.w * 0.5 + 0.16 - x,
    z = a.z + (a.z < 0 ? 1 : -1) * 4.91
  if (w < 1 || w > 8) return
  const festival = (a.x < 0 && a.z > 0) || a.kind === 'radio' || a.kind === 'market' || b.kind === 'market'
  const y = Math.min(a.h, b.h, 7.44) - 0.29
  if (festival) {
    for (let j = 0; j < 3; j++) {
      const zz = z + 3.29 * j * (a.z < 0 ? -1 : 1)
      const point = (t: number, d: number): Vec => [x + t * w, y - 3.1 * t * (1 - t) + d, zz]
      for (let i = 0; i < 8; i++) {
        const t = i * 0.125
        s.quad(point(t, 0), point(t + 0.125, 0), point(t + 0.125, 0.052), point(t, 0.052), ink)
      }
      for (let i = 0; i < 5; i++) {
        const [xx, yy] = point((i + 0.5) / 5, 0)
        if (j === 1 || i % 2 === 1) {
          art.front(xx, yy - 0.68, zz, 0.364, 0.721, white, lantern)
          l.glow(xx, yy - 0.34, zz + 0.017, 1.51, 1.42, gold, 0.52)
        } else
          s.quad(
            [xx - 0.21, yy, zz],
            [xx + 0.21, yy, zz],
            [xx + 0.13, yy - 0.41, zz + 0.04],
            [xx - 0.23, yy - 0.48, zz + 0.05],
            i === 2 ? lacquer : 0x2995a3
          )
      }
    }
  } else {
    s.box(x + w * 0.5, y - 0.43, z, w, 0.16, 1.47, dark)
    for (const d of sides) {
      const zz = z + d * 0.69
      s.box(x + w * 0.5, y + 0.51, zz, w, 0.09, 0.11, oxide)
      for (let i = 0; i < 5; i++)
        s.beam([x + w * i * 0.2, y - 0.36, zz], [x + w * (i + 1) * 0.2, y + 0.5, zz], 0.047, iron)
      s.front(x + w * 0.5, y - 0.35, zz + d * 0.062, w * 0.76 * d, 0.082, aqua)
    }
    s.front(x + w * 0.5, y - 0.14, z + 0.76, 1.27, 0.62, white, sticker)
  }
}
