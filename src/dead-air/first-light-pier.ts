import * as T from 'three'
import { Batch, aqua, gold, sides, ink, white, iron, dark, pink, edge, type Vec } from './architecture-mesh'
import {
  cityAtlas,
  metal,
  stripes,
  vent,
  sticker,
  vending,
  portrait,
  tag,
  facades,
  tunnel,
  entrances,
} from './architecture-atlas'
import { skyline } from './port-train'
import { rng } from './engine'

// Only symbols and line numbers on the waterfront. The date, words, and
// control labels live outside this shot. All the hard surfaces share one atlas.
function sheet() {
  const base = cityAtlas()
  const c = base.getContext('2d')!
  const [x, y, w, h] = entrances[0]
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  c.fillStyle = '#140d2b'
  c.fillRect(0, 0, w, h)
  c.lineJoin = 'round'
  const border = (a: number, b: number, r: number, color: string, size: number) => {
    c.strokeStyle = color
    c.lineWidth = size
    c.beginPath()
    c.roundRect(a, b, w - 2 * a, h - 2 * b, r)
    c.stroke()
  }
  border(12, 12, 37, '#b7497c', 10)
  border(17, 17, 33, '#f1bea9', 4)
  const glow = c.createLinearGradient(0, 0, 0, h)
  glow.addColorStop(0, '#072d5a')
  glow.addColorStop(0.4, '#0c354e')
  glow.addColorStop(1, '#0a1429')
  c.fillStyle = glow
  c.fillRect(27, 30, w - 54, h - 60)
  c.fillStyle = '#ff507b'
  c.fillRect(30, 40, 187, 300)
  c.fillStyle = '#ffccd7'
  for (let i = 0; i < 5; i++) c.fillRect(57, 280 + i * 6, 135, 2)
  const color = '#fff9ce'
  c.fillStyle = color
  c.beginPath()
  c.roundRect(56, 85, 136, 134, 22)
  c.fill()
  for (const x of [72, 153]) c.fillRect(x, 204, 23, 34)
  c.fillStyle = '#60224d'
  c.fillRect(65, 111, 118, 62)
  c.fillRect(89, 96, 69, 7)
  for (const x of [78, 168]) {
    c.beginPath()
    c.arc(x, 197, 9, 0, Math.PI * 2)
    c.fill()
  }
  c.font = '900 348px "Russo One",Arial, sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.shadowColor = '#12fff5'
  c.shadowBlur = 27
  c.fillStyle = '#61fff1'
  c.fillText('07', 473, 211, 468)
  c.shadowBlur = 0
  c.fillStyle = '#ddffed'
  c.fillText('07', 473, 205, 468)
  c.fillStyle = '#04082240'
  for (let y = 0; y < 385; y += 6) c.fillRect(27, y, w - 54, 2)
  c.restore()
  const tex = new T.CanvasTexture(base)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

const pinkWhite = 0xffadb2,
  blueWhite = 0xc3f9ff,
  rust = 0xba455b,
  steel = 0x344270,
  black = 0x08091d
const origin = (b: Batch, x: number, z: number, yaw = 0) => b.origin({ x, z, yaw })
function cable(b: Batch, a: Vec, z: Vec, sag: number, r: number, tint: number) {
  let p = a
  for (let i = 1; i <= 16; i++) {
    const t = i / 16
    const q: Vec = [
      a[0] + (z[0] - a[0]) * t,
      a[1] + (z[1] - a[1]) * t - sag * 4 * t * (1 - t),
      a[2] + (z[2] - a[2]) * t,
    ]
    b.beam(p, q, r, tint)
    p = q
  }
}

function downtown() {
  const b = new Batch(),
    roll = rng(88173)
  // A valley on the central axis keeps the last rays of the sun visible.
  for (let row = 0; row < 3; row++) {
    const z = -178 + row * 47
    for (let x = z * 1.35; x < -z * 1.35; ) {
      const w = 3 + roll() * 8
      const m = x + w / 2
      const height = Math.min(1, 0.06 + Math.abs(m / z) * 1.99)
      const h = 5 + -z * height * (0.13 + roll() ** 1.5 * 0.46) * (1 - 0.12 * row)
      const depth = 3 + roll() * 5
      const foot = roll() * 16
      const tone = [ink, dark, steel, 0x292258, 0x121632, 0x43203d][Math.floor(roll() * 6)]
      const rim = [pink, aqua, 0xff9458, 0x9b69ea][Math.floor(roll() * 4)]
      origin(b, m, z + foot, (roll() - 0.5) * 0.8)
      b.box(0, -2, 0, w, h + 2, depth, tone)
      b.box(0, h, 0, w * 0.7, 0.75, depth * 0.7, iron)
      if (roll() > 0.5) {
        b.box(0.07 * w, h + 0.6, 0, w * 0.45, 1.3, depth * 0.61, ink)
        const l = 2 + roll() * 7
        b.beam([w * 0.21, h, 0], [w * 0.21, h + l, 0], 0.115, dark)
        b.box(w * 0.21, h + l, 0, 0.26, 0.4, 0.26, pinkWhite)
      }
      const f = depth * 0.5 + 0.02
      const ledge = roll()
      const col = Math.max(2, Math.floor(w / (1.1 + roll() * 0.88)))
      const floors = Math.floor(h / (0.85 + roll() * 0.8))
      const aw = w / col,
        hh = h / floors
      for (let i = 0; i < floors; i++) {
        const y = hh * i + hh * 0.24
        if (ledge > 0.6 && i % 4 === 0) {
          b.front(0, y, f, w * 0.93, 0.24, i % 8 === 0 ? rim : iron)
          continue
        }
        for (let j = 0; j < col; j++)
          if (roll() > 0.58)
            b.front(
              -w / 2 + aw * (j + 0.5),
              y,
              f,
              aw * 0.63,
              hh * 0.31,
              roll() > 0.46 ? rim : roll() > 0.6 ? 0xffce97 : edge
            )
      }
      if (roll() > 0.61) b.front(w * 0.47, h * 0.43, f + 0.05, 0.16, h * 0.56, rim)
      if (roll() > 0.59) b.box(0, h, 0, w * 0.95, 0.19, depth, rim)
      x += w + 0.1 + roll() ** 2 * 6
    }
  }
  // Cracked floodwall with closely spaced maintenance lights.
  origin(b, 0, -59)
  b.box(0, -2, 0, 174, 6, 3, ink)
  b.front(0, 3.8, 1.6, 174, 0.15, 0x984f83)
  for (let i = -43; i <= 43; i++) {
    b.front(2 * i, 3.42, 1.58, 1.63, 0.18, i % 5 === 0 ? aqua : gold)
    b.front(2 * i, 2.1, 1.62, 1.93, 1.07, iron, metal)
    if (i % 4 === 0) b.box(2 * i, 0, 1.5, 0.57, 4.52, 0.83, dark)
  }
  return b
}

function tower() {
  const b = new Batch()
  b.box(0, 0, 0, 7.2, 10.6, 5.2, dark)
  for (const s of sides) {
    b.box(2.97 * s, 2.9, 1, 1.41, 12.41, 3.8, ink)
    b.front(s * 3.1, 4, 2.93, 0.155, 11.31, aqua)
    b.front(s * 3.3, 4, 2.93, 0.052, 11.31, pink)
    for (let i = 0; i < 17; i++) b.front(s * 2.7, 4.44 + i * 0.61, 2.94, 0.37, 0.31, i % 4 === 0 ? 0xff9874 : 0x5a6a99)
    b.beam([2.6 * s, 14, 0], [0, 21, 0], 0.099, pinkWhite)
    b.beam([2.6 * s, 13.3, 0], [0, 19, 0], 0.061, dark)
    b.beam([2.6 * s, 14, 0], [2.6 * s, 17, 0], 0.1, iron)
    b.box(2.6 * s, 17, 0, 0.23, 0.15, 0.23, pinkWhite)
  }
  b.front(0, 4, 2.62, 4.6, 5.25, white, facades[2])
  b.box(0, 8.35, 1.8, 6.35, 3.41, 2.83, black)
  b.front(0, 8.45, 3.26, 6.18, 3.12, white, tag, 2.35)
  b.front(0, 11.61, 3.26, 5.48, 0.13, aqua)
  b.front(0, 8.42, 3.27, 5.48, 0.14, pinkWhite)
  b.drum(0, 10.62, 0, 2.17, 4.46, ink, 18)
  for (let i = 0; i < 16; i++) b.drum(0, 11.75 + i * 0.21, 0, 2.18, 0.079, i % 4 === 0 ? 0xab9ae2 : steel, 18)
  b.drum(0, 15, 0, 2.56, 0.63, ink, 20)
  b.drum(0, 15.46, 0, 2.61, 0.14, aqua, 20)
  b.drum(0, 15.67, 0, 2.33, 0.81, steel, 20)
  b.drum(0, 16.3, 0, 2.37, 0.11, blueWhite, 20)
  b.drum(0, 16.5, 0, 2.58, 0.29, ink, 20)
  b.drum(0, 16.72, 0, 2.63, 0.07, pink, 20)
  b.drum(0, 16.78, 0, 1.44, 0.91, dark)
  b.drum(0, 17.64, 0, 1.49, 0.07, blueWhite)
  b.drum(0, 17.7, 0, 0.35, 4.2, iron)
  b.drum(0, 21.9, 0, 0.29, 0.45, pinkWhite)
  b.drum(0, 22.26, 0, 0.13, 1.43, ink)
  b.drum(0, 23.66, 0, 0.18, 0.28, blueWhite)
  for (let i = 0; i < 5; i++) b.drum(0, 18.3 + i * 0.5, 0, 0.69 - i * 0.1, 0.18, i === 4 ? pink : aqua)
  return b
}

function works() {
  const b = new Batch()
  b.box(0, 0, 0, 12, 6.3, 8.5, ink)
  b.front(0, 3.5, 4.28, 11.94, 2.72, white, tunnel)
  for (let i = 0; i < 12; i++) {
    b.front(-5.41 + i * 0.98, 5.27, 4.34, 0.83, 0.49, 0xff7833)
    b.front(-5.42 + i * 0.98, 5.91, 4.34, 0.72, 0.084, 0xffdb94)
  }
  for (let i = 0; i < 3; i++) {
    const x = 1.5 + i * 1.61,
      height = [9.4, 11.73, 7.31][i]
    b.drum(x, 5.4, -1.7, 0.64, height, dark)
    for (let j = 0; j < 6; j++) b.drum(x, height + 4 - j * 1.24, -1.7, 0.66, 0.54, j % 2 === 0 ? 0x92394e : 0x804d64)
    b.drum(x, height + 5, -1.7, 0.72, 0.46, iron)
    b.drum(x, height + 5.33, -1.7, 0.76, 0.14, pinkWhite)
    b.drum(x, height + 3.89, -1.7, 0.79, 0.07, gold)
    for (let j = 0; j < 12; j++) b.front(x - 0.3, 5 + j * 0.29, 0.16, 0.3, 0.186, i === 0 ? gold : 0x8e4764)
  }
  for (const s of sides) {
    b.beam([-1.9 + s * 2, 5.93, 2.35], [-1.9 + s * 0.61, 12.5, 2.35], 0.49, rust)
    b.beam([-1.9 + s * 0.56, 12.5, 2.35], [-1.9 + s * 0.27, 17.74, 2.35], 0.25, iron)
    b.beam([-1.9 + s * 0.33, 17.63, 2.36], [-1.9 + 7.13 * s, 12.51, 2.35], 0.068, 0xea887b)
    b.beam([-1.9 + s * 0.19, 15.75, 2.36], [-1.9 + 7.13 * s, 12.51, 2.35], 0.076, ink)
  }
  b.box(-1.9, 17.76, 2.35, 0.49, 0.39, 0.53, 0xff5564)
  b.box(-1.9, 12.03, 2.35, 14.6, 0.65, 1.32, rust)
  b.front(-1.9, 12.28, 3.025, 14.55, 0.16, gold)
  b.box(-1.9, 12.63, 2.35, 14.6, 0.12, 1.46, iron)
  b.box(-1.9, 13.25, 2.98, 14.6, 0.064, 0.067, iron)
  for (let i = 0; i < 24; i++) {
    b.front(-8.97 + i * 0.61, 12.65, 2.98, 0.058, 0.61, iron)
    if (i % 3 === 0) b.front(-8.97 + i * 0.61, 12.69, 3.11, 0.22, 0.11, 0xffdb9c)
  }
  b.box(-1.9, 10.75, 2.75, 2.75, 1.99, 1.64, ink)
  b.front(-1.9, 11.55, 3.605, 2.5, 0.82, 0xffce89)
  for (let i = 0; i < 4; i++) b.front(-2.75 + i * 0.56, 11.52, 3.65, 0.11, 1.06, black)
  b.box(-7.12, 11.66, 2.35, 1.04, 0.47, 1.19, gold)
  b.front(-7.12, 11.67, 3, 1.02, 0.36, white, stripes)
  for (const s of sides) b.beam([-7.12 + s * 0.28, 11.77, 2.35], [-7.12 + s * 0.19, 8.99, 2.35], 0.04, ink)
  b.box(-7.12, 8.65, 2.35, 0.77, 0.41, 0.38, ink)
  b.front(-7.12, 8.7, 2.565, 0.68, 0.32, white, stripes)
  b.beam([-7.12, 8.66, 2.35], [-7.12, 8.43, 2.35], 0.068, ink)
  b.beam([-7.12, 8.43, 2.35], [-7.37, 8.35, 2.35], 0.068, ink)
  return b
}

// In front of the viaduct the geometry is in metres. The platform and
// retaining wall end at the water, which is shaded with a separate reflection.
const cone = 0xff7458
export const stop = [-1.17, 2.24, 0.12] as const
function quay() {
  const b = new Batch()
  b.box(0, -0.52, -2.61, 65, 0.66, 6.45, ink)
  b.top(0, 0.141, -2.61, 65, 6.45, 0x64587f)
  for (let i = -16; i <= 16; i++) {
    b.front(2 * i, -0.041, 0.622, 1.98, 0.178, iron)
    b.front(2 * i, 0.044, 0.626, 1.98, 0.036, i % 2 ? edge : gold)
    b.top(2 * i, 0.146, -2.6, 0.01, 6.5, ink)
    b.top(2 * i, 0.149, 0.444, 1.99, 0.052, 0xfbc089)
    for (let j = 0; j < 7; j++) b.top(2 * i + 0.25 * j - 0.79, 0.148, 0.22, 0.21, 0.17, 0xe69d69)
    for (let j = 0; j < 6; j++) b.top(2 * i, 0.149, -0.1 - j * 0.88, 1.98, 0.014, ink)
    if (i % 3 === 0) {
      b.box(2 * i, 0.149, -5.27, 1.63, 0.65, 0.66, dark)
      b.front(2 * i, 0.36, -4.927, 1.58, 0.29, white, stripes)
      b.front(2 * i, 0.71, -4.928, 1.55, 0.071, pinkWhite)
    }
    b.drum(2 * i, 0.138, -4.83, 0.061, 1.08, steel, 6)
    b.drum(2 * i, 1.091, -4.83, 0.077, 0.141, i % 2 ? gold : aqua)
  }
  for (const y of [0.53, 1.13]) b.beam([-32, y, -4.83], [32, y, -4.83], 0.04, edge)
  for (const s of sides) {
    b.box(6.11 * s, 0.14, -5, 2.6, 1.04, 0.22, dark)
    b.front(6.11 * s, 0.39, -4.88, 2.5, 0.58, white, tunnel, 1.7)
    for (let j = 0; j < 3; j++) {
      const x = (4.8 + j * 4.15) * s
      b.drum(x, 0.15, -3.84, 0.086, 4.2, dark, 8)
      b.drum(x, 0.15, -3.84, 0.172, 0.51, steel, 8)
      b.drum(x, 0.632, -3.84, 0.176, 0.041, gold)
      b.beam([x, 3.8, -3.84], [x - s * 0.68, 4.28, -3.84], 0.09, dark)
      b.box(x - s * 0.72, 4.19, -3.84, 1.57, 0.14, 0.24, dark)
      b.box(x - s * 0.91, 4.152, -3.84, 1.09, 0.043, 0.245, 0xffedde)
      b.box(x, 4.11, -3.84, 0.116, 0.44, 0.12, edge)
      b.front(x, 0.924, -3.75, 0.066, 2.17, aqua)
      cable(b, [x, 4.44, -3.84], [x + 4.15 * s, 4.44, -3.84], 0.56, 0.017, ink)
      cable(b, [x, 4.08, -3.84], [x + 4.15 * s, 4.08, -3.84], 0.23, 0.013, dark)
    }
  }
  // Shelter with a cantilevered roof, speakers and a lit poster rack.
  origin(b, -4.13, -1.26, 0.105)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 1.99
    for (const z of [-1, 0.79]) {
      b.box(x, 0.143, z, 0.107, 2.62, 0.121, dark)
      b.front(x, 0.26, z + 0.062, 0.058, 2.4, edge)
      b.box(x, 0.148, z, 0.184, 0.27, 0.189, iron)
    }
    b.beam([x, 2.22, -1], [x, 2.73, 0.62], 0.063, iron)
    b.beam([x, 2.29, -1], [x, 2.74, -0.21], 0.03, aqua)
    b.box(x, 2.62, -0.09, 0.186, 0.17, 2.26, ink)
    b.box(x, 2.71, -0.09, 0.081, 0.11, 2.33, iron)
    b.box(x, 2.58, -0.09, 0.086, 0.051, 1.84, blueWhite)
    b.box(x, 1.69, 0.795, 0.13, 0.32, 0.137, dark)
    b.front(x, 1.71, 0.868, 0.121, 0.26, white, sticker)
  }
  b.box(0, 2.706, 0, 4.55, 0.128, 2.24, 0x52244a)
  b.box(0, 2.819, 0, 4.61, 0.045, 2.27, rust)
  b.box(0, 2.52, 1.064, 4.51, 0.22, 0.14, 0x751f49)
  b.front(0, 2.64, 1.14, 4.4, 0.076, 0xff7b8b, undefined, 2)
  b.front(0, 2.56, 1.136, 4.4, 0.023, pink)
  b.box(0, 2.494, 0.88, 4.2, 0.035, 0.28, blueWhite)
  b.box(-1.04, 0.19, -0.87, 1.78, 2.38, 0.22, black)
  b.front(-1.04, 0.544, -0.727, 1.64, 1.67, white, portrait, 1.53)
  b.front(-1.04, 2.245, -0.721, 1.61, 0.133, white, tunnel)
  b.front(-1.04, 0.47, -0.719, 1.61, 0.046, aqua)
  b.box(-0.07, 1.5, -0.88, 0.18, 0.62, 0.22, iron)
  for (let i = 0; i < 5; i++) b.box(1.02, 0.58, -0.57 + i * 0.087, 1.77, 0.046, 0.071, 0x9b5065)
  for (let i = 0; i < 4; i++) b.box(1.02, 0.764 + i * 0.092, -0.64, 1.77, 0.073, 0.042, 0x8e4363)
  for (const s of sides) {
    b.box(1.02 + 0.55 * s, 0.15, -0.4, 0.085, 0.451, 0.359, ink)
    b.box(1.02 + 0.55 * s, 0.419, -0.67, 0.074, 0.72, 0.093, ink)
  }
  b.box(1, 0.15, -0.66, 1.83, 0.079, 0.53, dark)
  b.front(1, 0.171, -0.391, 1.67, 0.024, pink)
  // Opposite side of frame, a drinks cabinet and electrical cabinets.
  origin(b, 4.62, -1.48, -0.39)
  b.box(0, 0.143, 0, 1.27, 2.21, 0.68, dark)
  b.front(0, 0.223, 0.348, 1.24, 2.05, white, vending, 1.56)
  b.box(0, 2.28, 0, 1.39, 0.14, 0.83, ink)
  b.front(0, 2.32, 0.42, 1.33, 0.052, pinkWhite)
  b.box(-0.92, 0.143, -0.04, 0.55, 0.88, 0.53, iron)
  b.front(-0.92, 0.27, 0.226, 0.44, 0.48, white, vent)
  b.front(-0.91, 0.833, 0.23, 0.49, 0.136, white, stripes)
  b.box(1.52, 0.143, 0, 1.61, 1.83, 0.75, ink)
  b.front(1.52, 0.18, 0.39, 1.58, 1.76, white, metal)
  for (let k = 0; k < 4; k++) b.front(1.5, 0.29 + k * 0.412, 0.398, 1.37, 0.318, white, tunnel)
  // The same stop survives below the waterline in the second shot.
  origin(b, stop[0], stop[2], 0.247)
  b.drum(0, 0.14, 0, 0.108, 0.174, ink)
  b.drum(0, 0.301, 0, 0.067, 2.42, steel)
  for (let j = 0; j < 4; j++) b.drum(0, 0.436 + j * 0.224, 0, 0.071, 0.091, j % 2 === 0 ? gold : 0x9a84a1)
  b.drum(0, 2.56, 0, 0.128, 0.18, ink)
  b.drum(0, 2.73, 0, 0.112, 0.034, pinkWhite)
  b.box(0, 1.08, 0.054, 0.368, 0.651, 0.121, ink)
  b.front(0, 1.122, 0.12, 0.321, 0.576, iron, metal)
  b.front(0, 1.564, 0.123, 0.331, 0.122, white, sticker)
  for (let j = 0; j < 12; j++)
    b.front(j % 2 ? 0.045 : -0.037, 1.482 - j * 0.03, 0.127, 0.11 + (j % 3) * 0.035, 0.007, j % 2 ? edge : 0xe9ba92)
  b.box(0, stop[1] - 0.376, 0.034, 1.414, 0.742, 0.16, black)
  b.box(0, stop[1] - 0.323, 0.053, 1.45, 0.663, 0.13, steel)
  b.front(0, stop[1] - 0.347, 0.122, 1.373, 0.687, white, entrances[0], 0.73)
  b.front(0, stop[1] + 0.369, 0.106, 1.29, 0.019, pinkWhite)
  b.front(0, stop[1] - 0.359, 0.131, 1.34, 0.014, aqua)
  b.box(0, stop[1] + 0.366, 0.084, 1.39, 0.037, 0.24, iron)
  for (const s of sides) {
    b.box(0.716 * s, stop[1] - 0.284, 0.119, 0.024, 0.52, 0.028, pink)
    for (const k of sides) b.box(0.667 * k, stop[1] + 0.304 * s, 0.128, 0.012, 0.012, 0.014, edge)
  }
  return b
}

const phoneX = 1.19
function booth() {
  const b = new Batch()
  // The old stop still takes coins. Repeater lights on its crown are
  // the contour the player sees through the flooded street.
  b.box(0, 0.142, 0, 0.472, 0.119, 0.553, ink)
  b.box(0, 0.253, 0, 0.35, 0.82, 0.345, 0x933350)
  b.front(0, 0.33, 0.182, 0.318, 0.5, white, vent)
  b.front(0, 0.891, 0.181, 0.318, 0.061, white, stripes)
  b.box(0, 0.957, 0, 0.645, 1.106, 0.379, ink)
  b.box(0, 1.008, 0.183, 0.614, 1.02, 0.084, 0xd54748)
  b.box(0, 1.088, 0.22, 0.532, 0.826, 0.091, cone)
  b.front(0, 1.596, 0.272, 0.415, 0.187, black)
  b.front(0, 1.622, 0.274, 0.391, 0.136, 0x8bffde)
  for (let j = 0; j < 8; j++)
    b.front((j - 3.5) * 0.043, 1.662, 0.279, 0.029, 0.03 + 0.057 * Math.sin(j * 0.83), 0x105575)
  for (let i = 0; i < 12; i++) {
    const x = (i % 3) * 0.066
    const y = 1.483 - Math.floor(i / 3) * 0.058
    b.box(x, y, 0.266, 0.052, 0.044, 0.034, ink)
    b.front(x, y + 0.005, 0.284, 0.037, 0.03, i === 11 ? aqua : i === 9 ? pink : 0xffe6be)
  }
  b.box(-0.141, 1.225, 0.266, 0.096, 0.276, 0.049, rust)
  b.box(-0.141, 1.258, 0.286, 0.043, 0.101, 0.063, black)
  b.front(-0.141, 1.311, 0.331, 0.028, 0.026, edge)
  b.box(0.08, 1.123, 0.266, 0.194, 0.074, 0.062, ink)
  b.front(0.08, 1.151, 0.298, 0.137, 0.011, edge)
  b.box(0, 1.046, 0.36, 0.623, 0.059, 0.424, iron)
  b.box(0, 1.074, 0.527, 0.62, 0.017, 0.041, pinkWhite)
  for (const s of sides) {
    b.box(0.318 * s, 1.014, 0.141, 0.044, 1.018, 0.612, rust)
    b.box(0.318 * s, 1.027, 0.459, 0.048, 1.024, 0.034, cone)
    b.front(0.318 * s, 1.302, 0.48, 0.034, 0.553, 0xffcf9a)
    b.box(0.214 * s, 2.044, 0, 0.068, 0.241, 0.084, dark)
  }
  b.box(0, 2.026, 0.144, 0.766, 0.106, 0.795, 0xc63454)
  b.box(0, 1.981, 0.299, 0.673, 0.045, 0.343, 0xffedb2)
  b.box(0, 2.143, 0, 0.61, 0.233, 0.14, black)
  b.front(0, 2.161, 0.076, 0.58, 0.192, 0x153156)
  for (let i = 0; i < 9; i++)
    b.front((i - 4) * 0.06, 2.183, 0.079, 0.038, 0.057 + 0.086 * Math.abs(Math.cos(i * 1.52)), blueWhite)
  return b
}

export function pier(scene: T.Scene) {
  const atlas = sheet()
  const uniforms = {
    actor: { value: new T.Vector2() },
    sheet: { value: atlas },
    late: { value: 0 },
    time: { value: 0 },
    mirror: { value: -200 },
    water: { value: 0 },
    pulse: { value: 0 },
    choice: { value: 0 },
    storm: { value: 0 },
  }
  const paint = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexColors: true,
    vertexShader: `
    varying vec3 tint;
    varying vec3 point;
    varying vec2 tile;
    void main(){
      vec4 pos=modelMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*viewMatrix*pos;
      tint=color; point=pos.xyz; tile=uv;
    }
  `,
    fragmentShader: `
    varying vec3 tint,point;
    varying vec2 tile;
    uniform sampler2D sheet;
    uniform vec2 actor;
    float spot(vec2 d){return exp(-dot(d,d));}
    vec3 pavement(vec3 c,vec2 where){
      vec2 station=where-vec2(-1.17,.12);
      vec2 phone=where-vec2(1.19,-.48);
      vec2 cabinet=where-vec2(4.62,-1.48);
      vec2 shade=where-actor;
      float grain=fract(sin(dot(floor(where*177.),vec2(11.9,91.4)))*2687.);
      float stripe=sin(where.y*130.+where.x*5.);
      c*=.47+grain*.14;
      c+=vec3(.012,.082,.14)*spot(station*vec2(.82,.5));
      c+=vec3(.22,.047,.03)*spot(phone*vec2(1.53,.61));
      c+=vec3(.027,.081,.11)*spot(cabinet*vec2(1.,.51));
      c+=vec3(.12,.017,.089)*spot((where+vec2(4.8,1.9))*vec2(.51,.42));
      c*=.93+grain*.24+stripe*.072;
      c*=1.-.86*spot(phone*vec2(2.42,2.1));
      c*=1.-.77*spot(station*vec2(6.6,4.7));
      c*=1.-.9*spot((where+vec2(3.12,1.94))*vec2(.86,1.65));
      c*=1.-.91*spot(cabinet*vec2(1.21,1.77));
      c*=1.-.69*spot(shade*vec2(2.25,4.01));
      vec2 foot=vec2(abs(shade.x)-.122,shade.y-.039);
      c*=1.-.89*spot(foot*vec2(7.5,4.6));
      return c;
    }
    uniform float late,mirror,water,pulse,time,choice,storm;
    void main(){
      if(point.y<mirror)discard;
      vec3 c=tint*texture2D(sheet,tile).rgb;
      float far=max(0.,-point.z);
      float neon=smoothstep(.22,.91,max(c.r,max(c.b,c.g)));
      float roll=smoothstep(56.,184.,far);
      float city=smoothstep(15.,40.,far);
      float hazard=sin(time*7.9+point.x*.33);
      float m=smoothstep(.0,.8,point.x*choice);
      float lamp= .54*city+.84*m;
      float band=1.-smoothstep(.2,1.2,abs(mod(point.y-time*6.+36.,12.)-6.));
      float answer=abs(choice)*m*city*(2.5*band+.86);
      c*=mix(vec3(1.,.94,1.12),vec3(.39,.61,.99),late*(1.-neon*.66));
      c*=1.-.39*city-.42*roll;
      c*=1.+neon*(.31+late*lamp+answer+.52*storm*hazard);
      c+=neon*answer*mix(vec3(.097,.46,.54),vec3(.72,.18,.028),step(.0,choice));
      // A transmitter wakes up under the water in the second shot.
      float transit=step(abs(point.x+1.17),.79)*step(abs(point.y-2.24),.4)*step(abs(point.z),.59);
      c*=1.+transit*(-.126+late*(.32+1.26*pulse));
      if(far<7.){
        c+=vec3(.0,.19,.22)*.37*exp(-2.*length(point.xy-vec2(-1.17,2.22)));
        c+=vec3(.38,.057,.032)*.27*exp(-2.2*length(point.xyz-vec3(1.19,1.96,.14)));
        if(abs(point.y-.141)<.0002)c=pavement(c,point.xz);
        float submerged=late*(1.-smoothstep(water,water+.33,point.y));
        float dead=1.-.41*step(abs(point.x-1.19),.59);
        c*=1.-.92*submerged*(1.-transit)*dead;
        c+=vec3(.002,.021,.049)*submerged;
        vec3 booth=point-vec3(1.19,1.67,-.17);
        c+=vec3(.08,.58,.77)*pulse*spot(booth.xy*vec2(4.,4.9))*step(abs(booth.z),.49);
      }
      vec3 fog=mix(vec3(.43,.11,.21),vec3(.068,.27,.53),late);
      float air=(.072*city+.46*roll)*(.45+.55*exp(-.027*point.y));
      c=mix(c,fog,air);
      gl_FragColor=vec4(c,1.);
    }
  `,
  })
  function install(b: Batch, x = 0, z = 0, yaw = 0) {
    const node = new T.Mesh(b.finish(), paint)
    node.position.set(x, 0, z)
    node.rotation.y = yaw
    scene.add(node)
    return node
  }
  install(downtown())
  install(quay())
  const mast = install(tower(), -23, -57, 0.19)
  const worksMesh = install(works(), 21, -48, -0.12)
  const phone = install(booth(), phoneX, -0.48, -0.46)
  const line = new T.Scene()
  const traffic = skyline(line)
  line.scale.setScalar(0.68)
  line.rotation.y = 0.176
  line.position.set(-2.1, -0.38, -33)
  scene.add(line)
  return { uniforms, atlas, mast, worksMesh, traffic, phone, install }
}
