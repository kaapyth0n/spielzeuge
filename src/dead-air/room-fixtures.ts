import { rng } from './engine'
import { Kit, art, glow, rgb, shine, sides, type Vec, type Tile, type Paint } from './room-kit'
import type { RoomId } from './room-plan'
import { print } from './room-prints'

const { black, ink, lead, metal, steel, white, milk, red, pink, cold, gold, rust, brass, wood } = rgb
export const chrome = shine(0x9ca5c0, 0.93)
export const bronze = shine(0xb87544, 0.62)
export const grain = art(print.wood)
export const panel = art(print.steel)

// This same sprig can travel between the photos, envelope and boat.
export function tamarisk(s: Kit) {
  const branch: Vec[] = [
    [-0.071, 0, 0.386],
    [0, 0, 0.175],
    [0.018, 0, -0.076],
    [0.097, 0, -0.355],
  ]
  s.wire(branch, 0.008, 0x616b43, 4)
  for (let j = 0; j < 8; j++) {
    const side = j % 2 ? 1 : -1,
      z = 0.139 - j * 0.056,
      x = 0.011 + j * 0.008
    s.tube([x, 0, z], [x + 0.094 * side, 0.026, z - 0.083], 0.004, 0x5c7e4f, 4)
    for (let k = 0; k < 4; k++) {
      const xx = x + side * (0.056 + 0.013 * k),
        zz = z - 0.049 - 0.018 * k
      s.drum(xx, 0.014 + k * 0.003, zz, 0.016, 0.009, glow(k % 2 ? 0x76bdff : 0x5384ff, 0.64), 6, 0.022)
    }
  }
}

export function frame(
  s: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  tile: Tile,
  strength = 0.19,
  rim: Paint = ink
) {
  s.box(x, y - 0.05, z, w + 0.096, h + 0.1, 0.071, rim)
  s.front(x, y, z + 0.04, w, h, art(tile, white, strength))
  s.front(x, y - 0.046, z + 0.041, w + 0.094, 0.015, chrome)
}
export function cup(s: Kit, x: number, y: number, z: number, color: Paint, hot = false, empty = false) {
  s.disc(x, y + 0.002, z, 0.137, 0x211424)
  s.drum(x, y + 0.006, z, 0.131, 0.013, milk, 14, 0.126)
  s.tube([x, y + 0.016, z], [x, y + 0.147, z], 0.063, color, 16, 0.087)
  s.disc(x, y + 0.147, z, 0.086, creamRim, 16, false, 0.078)
  s.disc(x, y + 0.142, z, 0.079, empty ? 0x976053 : 0x44202a)
  if (!empty) s.disc(x + 0.009, y + 0.144, z - 0.013, 0.054, 0xcb8b5a, 16, false, 0.046)
  s.wire(
    [
      [x + 0.069, y + 0.126, z],
      [x + 0.119, y + 0.13, z],
      [x + 0.139, y + 0.094, z],
      [x + 0.117, y + 0.052, z],
      [x + 0.07, y + 0.05, z],
    ],
    0.014,
    color
  )
  if (hot) s.halo(x, y + 0.359, z, 0.27, 0.46, 0xffe6c6, 0.245, 2.4)
}
const creamRim = shine(milk, 0.35)
export function bottle(s: Kit, x: number, y: number, z: number, h: number, color: number, number = 1) {
  const r = h * 0.151
  const glass = shine(color, 0.52)
  s.tube([x, y, z], [x, y + h * 0.63, z], r, glass, 9)
  s.tube([x, y + h * 0.63, z], [x, y + h * 0.77, z], r, glass, 9, r * 0.47)
  s.tube([x, y + h * 0.77, z], [x, y + h * 0.95, z], r * 0.47, glass, 8)
  s.drum(x, y + h * 0.95, z, r * 0.56, h * 0.06, number % 2 ? brass : red, 8)
  s.tube([x, y + h * 0.17, z], [x, y + h * 0.5, z], r * 1.013, number % 2 ? milk : 0xde8560, 9)
  s.front(x, y + h * 0.26, z + r * 1.03, r * 1.32, h * 0.122, number % 2 ? rust : black)
}
export function plant(s: Kit, x: number, y: number, z: number, h: number, seed: number) {
  const rand = rng(seed * 108)
  const r = h * 0.137
  s.drum(x, y, z, r * 0.72, h * 0.24, 0x985444, 12, r)
  s.drum(x, y + h * 0.19, z, r * 1.09, h * 0.056, 0xcc7653, 12)
  s.disc(x, y + h * 0.247, z, r * 0.98, 0x37232b, 12)
  for (let i = 0; i < 17; i++) {
    const a = 2.4 * i + seed,
      cs = Math.cos(a),
      sn = Math.sin(a)
    const span = h * (0.12 + rand() * 0.16)
    const y0 = y + h * (0.415 + rand() * 0.513)
    const leaf = (u: number, k: number): Vec => {
      const w = Math.sin(u * Math.PI) * k * h * 0.048
      return [
        x + cs * (0.18 + u) * span - sn * w,
        y0 + h * (0.069 + rand() * 0.01) * Math.sin(u * Math.PI) - u * u * h * 0.083 - Math.abs(w) * 0.52,
        z + sn * (0.18 + u) * span + cs * w,
      ]
    }
    const start: Vec = [x, y + h * 0.24, z]
    s.tube(start, leaf(0, 0), 0.009, 0x5f7647, 4)
    for (const dir of sides) {
      const tint = dir > 0 ? [0x56975a, 0x37886c, 0x8cae63][i % 3] : 0x25564c
      for (let j = 0; j < 4; j++) {
        const t = j * 0.25
        s.quad(leaf(t, 0), leaf(t + 0.25, 0), leaf(t + 0.25, dir), leaf(t + 0.07, dir), tint)
      }
    }
  }
}

export function pad(s: Kit, x: number, y: number, z: number, w: number, h: number, d: number, p: Paint) {
  const cut = Math.min(d, w) * 0.098
  s.box(x, y + 0.007, z, w, h * 0.88, d, p, cut)
  s.box(x, y + h * 0.83, z, w * 0.983, h * 0.17, d * 0.986, p, cut)
}
export function switchBox(s: Kit, x: number, y: number, z: number, c: Paint) {
  s.box(x, y, z, 0.28, 0.44, 0.057, lead)
  s.front(x, y + 0.014, z + 0.036, 0.244, 0.403, panel)
  s.front(x, y + 0.213, z + 0.044, 0.183, 0.137, black)
  s.front(x, y + 0.241, z + 0.048, 0.141, 0.064, c)
  for (let i = 0; i < 6; i++)
    s.front(x + ((i % 3) - 1) * 0.059, y + 0.067 + Math.floor(i / 3) * 0.06, z + 0.044, 0.045, 0.04, ink)
}
export function door(s: Kit, radio: boolean) {
  const paint = radio ? lead : wood
  const color = radio ? cold : gold
  s.box(0, 0, -0.061, 2.43, 3.16, 0.198, ink)
  s.box(0, 0.034, 0.048, 2.14, 2.83, 0.083, paint)
  for (const dir of sides) {
    const x = dir * 0.521
    s.front(x, 0.071, 0.104, 1, 2.75, radio ? panel : grain)
    s.front(x, 0.093, 0.119, 0.92, 0.28, art(print.grate))
    s.front(x, 1.08, 0.114, 0.87, 1.57, ink)
    s.front(x, 1.135, 0.121, 0.77, 1.45, 0x213553)
    for (let j = 0; j < 7; j++) s.front(x, 1.21 + j * 0.182, 0.124, 0.74, 0.089, 0x342339)
    s.front(x, 2.3, 0.127, 0.74, 0.039, glow(color))
    s.front(x, 0.44, 0.131, 0.99, 0.082, radio ? pink : 0xc96237)
    s.box(dir * 0.161, 0.848, 0.139, 0.058, 0.58, 0.082, chrome)
    s.box(dir * 1.121, 0.04, 0.099, 0.111, 2.96, 0.14, lead)
    s.front(dir * 1.122, 1.71, 0.178, 0.04, 1.1, glow(color))
  }
  s.box(0, 2.93, 0.077, 2.52, 0.27, 0.21, black)
  s.front(0, 3.01, 0.188, 2.36, 0.076, glow(color, 1.64))
  s.halo(0, 3.03, 0.236, 2.8, 0.47, color, 0.33)
  // Outline an exit threshold with a single outward arrow.
  s.front(0, 0.66, 0.135, 0.38, 0.064, glow(color))
  s.front(0.117, 0.692, 0.137, 0.064, 0.193, glow(color))
  s.front(-0.119, 0.692, 0.137, 0.064, 0.193, glow(color))
  s.front(0, 0.797, 0.141, 0.061, 0.17, glow(color))
  for (const d of sides) s.tube([0, 0.956, 0.139], [d * 0.091, 0.877, 0.139], 0.026, glow(color), 4)
  switchBox(s, 1.493, 1.02, 0.051, glow(rgb.green))
  s.top(0, 0.009, 0.59, 2.72, 1.18, art(print.grate, 0x927c86))
  for (const x of [-1.22, 1.22]) s.top(x, 0.012, 0.59, 0.056, 1.02, glow(color, 0.82))
}

function glassFrame(s: Kit, radio: boolean) {
  const w = radio ? 11.62 : 10.18,
    h = radio ? 3.24 : 2.26,
    y = radio ? 0.78 : 1.05
  const rim = radio ? ink : 0x4c2631
  const trim = radio ? chrome : bronze
  const span = radio ? 14 : 12
  const shift = radio ? 0 : 0.59
  const cap = radio ? 4.68 : 4.08
  s.front(-shift, 0, 0, span, y, radio ? panel : grain)
  s.front(-shift, y + h, 0, span, cap - y - h, radio ? panel : grain)
  for (const d of sides) {
    const l = span * 0.5 - w * 0.5 - d * shift
    s.front(d * (w + l) * 0.5, y, 0, l, h, radio ? art(print.wall) : grain)
  }
  s.box(0, y - 0.103, 0.1, w + 0.27, 0.153, 0.31, rim)
  s.box(0, y + 0.031, 0.12, w + 0.31, 0.042, 0.38, trim)
  s.box(0, y + h - 0.02, 0.11, w + 0.28, 0.197, 0.33, rim)
  const columns = radio ? 6 : 5
  for (let i = 0; i <= columns; i++) {
    const x = w * (i / columns - 0.5)
    s.box(x, y, 0.077, 0.111, h, 0.17, rim)
    s.front(x - 0.031, y + 0.02, 0.176, 0.022, h - 0.04, trim)
    s.box(x, y + 0.04, 0.115, 0.16, 0.154, 0.201, trim)
    if (i === 0 || i === columns) continue
    for (const k of [0.13, 0.88]) s.box(x, y + h * k, 0.115, 0.166, 0.061, 0.21, metal)
  }
  // Old slatted blinds stop short of the skyline.
  for (let i = 0; i < (radio ? 5 : 3); i++) {
    s.box(0, y + h - 0.112 - i * 0.089, 0.174, w + 0.11, 0.038, 0.129, radio ? 0x413248 : 0x895042)
    s.front(0, y + h - 0.091 - i * 0.089, 0.243, w, 0.011, radio ? steel : brass)
  }
  if (radio) {
    s.box(0, 1.22, 0.161, w, 0.056, 0.16, black)
    for (const d of sides) {
      const x = d * (w * 0.5 - 0.093)
      s.wire(
        [
          [x, 3.99, 0.23],
          [x, 1.88, 0.253],
          [x - 0.014, 1.84, 0.249],
          [x - 0.041, 1.89, 0.238],
          [x - 0.04, 3.99, 0.243],
        ],
        0.009,
        steel,
        4
      )
      s.drum(x, 1.83, 0.25, 0.034, 0.08, brass, 7)
    }
  }
}

export function envelope(s: Kit, id: RoomId) {
  const radio = id === 7
  const height = radio ? 4.68 : 4.08
  const wall = art(print.wall),
    board = radio ? panel : grain
  const lit = radio ? cold : gold
  for (let side = 0; side < 4; side++) {
    const yaw = (side * Math.PI) / 2,
      w = side % 2 ? 12 : 14
    const x = side === 1 ? -7 : side === 3 ? 7 : 0,
      z = side === 0 ? -6 : side === 2 ? 6 : 0
    s.at(x, 0, z, yaw, () => {
      const windowSide = radio ? side === 0 : side === 3
      if (windowSide) {
        s.at(radio ? 0 : 0.59, 0, 0, 0, () => glassFrame(s, radio))
      } else {
        const sectors = Math.ceil(w / 3.5)
        for (let i = 0; i < sectors; i++) {
          const a = w * ((i + 0.5) / sectors - 0.5)
          s.front(a, 0, 0, w / sectors, 1.03, board)
          s.front(a, 1.03, 0, w / sectors, height - 1.03, wall)
        }
        s.box(0, 0.97, 0.033, w, 0.078, 0.073, radio ? lead : wood)
        s.box(0, 1.04, 0.032, w, 0.026, 0.067, radio ? steel : brass)
        for (const d of sides) {
          const xx = w * 0.5 * d
          s.box(xx - d * 0.067, 0, 0.074, 0.132, height, 0.141, radio ? lead : wood)
          s.front(xx - d * 0.086, 1.06, 0.151, 0.02, height - 1.21, radio ? metal : bronze)
        }
      }
      s.box(0, 0.018, 0.052, w, 0.154, 0.104, radio ? black : wood)
      s.front(0, 0.138, 0.114, w, 0.018, radio ? glow(cold, 0.39) : bronze)
      s.box(0, height - 0.238, 0.079, w, 0.238, 0.16, radio ? lead : wood)
      s.box(0, height - 0.247, 0.125, w, 0.043, 0.201, radio ? metal : bronze)
      s.front(0, height - 0.244, 0.234, w, 0.027, glow(lit, 1.12))
      if (side === 2) door(s, radio)
    })
  }
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 6; j++) {
      s.top(
        2 * i - 6,
        height,
        2 * j - 5,
        2.002,
        2.002,
        radio ? art(print.steel, 0x605478) : art(print.wood, 0xb19894)
      )
    }
  for (let i = -2; i <= 2; i++) {
    const z = i * 2
    s.box(0, height - 0.18, z, 14, 0.18, 0.177, radio ? ink : wood)
    s.box(0, height - 0.204, z, 14, 0.042, 0.226, radio ? lead : bronze)
  }
  if (radio)
    for (const d of sides) {
      for (let i = 0; i < 4; i++) {
        const x = d * (4.17 + 0.18 * i)
        s.tube([x, height - 0.311, -5.92], [x, height - 0.311, 5.92], 0.064, [metal, rust, black, chrome][i])
      }
      for (let i = -2; i <= 2; i++) s.box(d * 4.44, height - 0.43, i * 2, 0.99, 0.078, 0.087, steel)
    }
}

export function clockFace(s: Kit, x: number, y: number, z: number, r: number) {
  s.at(x, y, z, 0, () => {
    s.dial(0, 0, 0, r, 0.088, bronze, 28)
    s.dial(0, 0, 0.087, r * 0.919, 0.026, milk, 28)
    for (let k = 0; k < 12; k++) {
      s.at(
        0,
        0,
        0,
        0,
        () => s.front(0, r * 0.68, 0.119, r * 0.067, r * 0.131, k === 0 ? red : ink),
        0,
        (k * Math.PI) / 6
      )
    }
    for (const [angle, length] of [
      [-0.83, 0.49],
      [1.84, 0.71],
    ]) {
      s.at(0, 0, 0, 0, () => s.front(0, 0, 0.125, r * 0.073, r * length, ink), 0, angle)
    }
    s.spin(
      0,
      0,
      0.131,
      'z',
      (t) => (-Math.floor(t) * Math.PI) / 30,
      (b) => {
        b.front(0, -r * 0.15, 0.002, r * 0.028, r * 0.93, red)
        b.dial(0, 0, 0.004, r * 0.061, 0.007, ink, 8)
      }
    )
  })
}
