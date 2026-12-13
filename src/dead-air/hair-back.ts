import type { Bone } from 'three'
import { Pattern, type V } from './actors-mesh'
import { hermite, type Inks } from './hair-cut'

const { sin, cos, min, max, abs, PI } = Math
const clip = (u: number) => max(0, min(1, u))
const smooth = (u: number) => clip(u) ** 2 * (3 - 2 * clip(u))

// Horizontal sections from the whorl to the ends, in head space.
type Ring = [height: number, width: number, depth: number, origin: number, drift: number]
const shag: Ring[] = [
  [31, 2, 2, 5, 3],
  [35.74, 9, 10, 3, 1],
  [32.9, 14, 15, 2, -1],
  [26.6, 16.91, 17.42, 0, -0.7],
  [19, 16.84, 16.84, -2, 0.51],
  [11.3, 14.4, 14.16, -3.23, 0.31],
  [4.3, 16.54, 14, -4.43, -0.63],
  [-3.1, 18.3, 12.37, -7.41, 0.7],
  [-11.3, 18.8, 11, -11, 0.14],
  [-22.7, 22.41, 9.43, -16.3, -1.34],
]
const bob: Ring[] = [
  [31, 2, 3, 4, 4],
  [33.43, 8.71, 10, 3.54, 1.42],
  [30.91, 13.2, 15, 1, -0.72],
  [26, 15, 16, 0.21, -1.16],
  [19.43, 15.46, 16.3, -1.62, -0.54],
  [13, 15.27, 14.3, -3, -0.88],
  [8.41, 16.09, 14.1, -3.23, -0.81],
  [4.23, 14.31, 13.47, -2, 0.37],
  [0.61, 11.44, 11, -1.44, 0.71],
  [-0.56, 8.36, 9.32, -1, 1.41],
]
const grey: Ring[] = [
  [30.74, 2, 2, 5, 1],
  [34.1, 9, 10, 2, -1],
  [31.24, 13.88, 16, 2, -1.23],
  [26.23, 16.1, 17.19, 1, 0.46],
  [19.21, 16.6, 15.93, -1.67, 0.88],
  [11.3, 14.64, 15, -3.72, -0.31],
  [5.41, 15.68, 15.37, -6, 0.43],
  [0.54, 18.19, 13.45, -8, -0.81],
  [-5.34, 19.41, 12, -10.31, 0.42],
  [-12.88, 23.71, 10, -13, 0.66],
]

const curtain: Ring[] = [
  [31, 2, 2, 4, -1],
  [32.4, 8.3, 9.3, 3.54, -0.48],
  [30, 12.41, 12.3, 0.74, 0.43],
  [24.6, 14.23, 14.6, 0.41, 0.62],
  [15.43, 14.32, 14.7, -1.62, -0.54],
  [5, 13.69, 13.64, -3, -0.88],
  [-6.41, 16.09, 14.1, -5.34, -0.81],
  [-20.23, 17.41, 13.47, -9.41, 0.37],
  [-36.61, 18.44, 11, -14.44, 0.71],
  [-56.56, 22.36, 9.32, -21, 1.41],
]
const crop: Ring[] = [
  [30, 2, 2, 3, -2],
  [31.91, 8.3, 9.3, 2.54, -0.48],
  [28.51, 12.21, 12.71, 0.74, 0.43],
  [23.6, 14.03, 13.6, 0.41, 0.62],
  [17.43, 13.76, 13.7, -1.12, -0.54],
  [11.3, 13.23, 13.54, -2, -0.88],
  [7.41, 13.31, 13.1, -2.61, -0.81],
  [3.23, 13.29, 12.47, -3.11, 0.37],
  [0.61, 11.44, 11, -3.44, 0.71],
  [-1.28, 12.41, 11.74, -4, 1.41],
]

// Each lock rides on a common continuous fan. Under the cropped ends
// the fan closes back toward the neck. The outer line, highlight and
// supporting surface all bend with the same hinge profile.
export function fall(g: Pattern, hair: Bone, inks: Inks, id: number) {
  const cut = id === 2 ? bob : id === 7 ? grey : id === 8 ? curtain : id === 9 ? crop : shag
  const short = cut === bob || cut === crop,
    rough = cut === grey
  const head = hair.parent as Bone,
    ends = hair.children[0] as Bone
  const [line, shade, tone, light, flash] = inks
  const angle = cut === crop ? 1.54 : short ? 1.38 : rough ? 1.45 : 1.55
  function section(t: number) {
    const y = clip(t) * (cut.length - 1)
    const i = min(cut.length - 2, Math.floor(y)),
      k = y - i
    const a = cut[max(0, i - 1)],
      b = cut[i],
      c = cut[i + 1],
      d = cut[min(i + 2, cut.length - 1)]
    const value = (j: number) => hermite(a[j], b[j], c[j], d[j], k)
    return { h: value(0), width: value(1), depth: value(2), z: value(3), x: value(4) }
  }
  function surface(a: number, t: number, pad: number): V {
    const { h, width, depth, z, x } = section(t)
    const s = sin(a),
      c = cos(a),
      end = smooth((t - 0.52) / 0.48)
    const fillet = sin(t * PI) ** 0.56
    const ripple =
      (rough ? 1.83 : cut === curtain ? 1.74 : cut === crop ? 0.48 : 1.06) * sin(2.81 * a + 12.3 * t) * fillet
    const tip = (cut === crop ? 1.83 : short ? 0.68 : 2.41) * sin(a * 5.91 + 1.23) + 0.71 * cos(a * 8.46)
    const hem = end * (tip + (short ? 1.31 : rough ? 1.16 : 8.6) * s * s)
    const crown = cut === curtain || cut === crop ? 0.21 + 0.79 * smooth(t / 0.37) : 1
    const wave = pad * crown + fillet * 0.49 * sin(4.3 * a + 17.9 * t)
    return [
      x + (width + wave) * s + ripple,
      h + hem + pad * crown * (1 - smooth(t / 0.37)) + 0.77 * fillet * cos(a * 3.13),
      z - (depth + wave) * c + sin(2.92 * a + t * 12) * fillet,
    ]
  }
  function weights(t: number): [Bone, number][] {
    const total = smooth((t - 0.16) / 0.84) * (short ? 0.29 : rough ? 0.34 : 0.42)
    const tip = total * smooth((t - 0.56) / 0.44) * 0.37
    return [
      [head, 1 - total],
      [hair, total - tip],
      [ends, tip],
    ]
  }
  const baseEnd = short ? 0.84 : 0.837
  g.patch(
    shade,
    28,
    21,
    (u, v) => surface(2 * angle * (u - 0.5), baseEnd * v, -0.71),
    (_, v) => weights(v * baseEnd)
  )
  // Bring the underside back under the collar instead of leaving a hole
  // visible from a low camera when the hair is lifted in a sprint.
  g.patch(
    line,
    28,
    8,
    (u, v) => {
      const a = 2 * angle * (u - 0.5)
      const p = surface(a, baseEnd, -0.71)
      return [p[0] * (1 - 0.47 * v), p[1] + 13 * v, p[2] * (1 - v * 0.62)]
    },
    (_, v) => weights(baseEnd - 0.43 * v)
  )
  for (const s of [-1, 1]) {
    g.patch(
      shade,
      2,
      14,
      (u, v) => {
        const p = surface(s * angle, v * baseEnd, -0.71)
        return [p[0] * (1 - u * 0.48), p[1] + u * 1.38, p[2] + u * 0.39]
      },
      (_, v) => weights(v * baseEnd)
    )
  }
  // Alternating lengths reveal a dark under-layer. Strokes narrow into
  // the contour rather than ending squarely at each horizontal section.
  function leaf(i: number, n: number, upper: boolean) {
    const f = i / n,
      a = 2 * angle * (f - 0.5)
    const k = sin(i * 4.29 + 1.34),
      tilt = cos(i * 13.61 + 1.23)
    const start = upper ? 0.047 + 0.07 * abs(k) : 0
    const stop = upper ? (rough ? 0.63 : short ? 0.83 : cut === curtain ? 0.77 : 0.71) + 0.089 * k : 0.936 + 0.064 * k
    const rows = upper ? 18 : 24
    const path = (v: number) => start + (stop - start) * v
    const point = (u: number, v: number, pad = 0): V => {
      const t = path(v)
      const curve = sin(v * PI)
      const tip = smooth((v - (upper ? 0.67 : 0.74)) / (upper ? 0.33 : 0.26))
      const q = 2 * u - 1
      const spread = ((2 * angle) / n) * (upper ? 0.78 : 0.86)
      const width = spread * ((1 - tip) * (0.8 + 0.24 * curve) + 0.005)
      const shift = (0.049 + 0.039 * tilt) * sin((v * 3.4 + 0.31 * k) * PI) * (rough ? 1.49 : 1) * curve
      const aa = a + q * width + shift + tip * k * (upper ? 0.16 : 0.054)
      const ridge = sin(PI * u) ** 0.65
      const roll = upper ? 1.07 + 1.22 * curve : 0.42 + 0.64 * curve
      const depth = roll + ridge * curve * (upper ? 1.62 : 1.24) - 0.41 * q * q
      const curl = tip * (upper ? (short ? -0.41 : cut === curtain ? 0.31 : 1.51) : 0.31)
      return surface(aa, t, depth + curl + pad)
    }
    const ink =
      cut === curtain || cut === crop
        ? i % 3 === 1
          ? tone
          : shade
        : upper
        ? i % 4
          ? tone
          : shade
        : i % 3 === 0
        ? shade
        : tone
    const bind = (_: number, v: number) => weights(path(v))
    g.patch(ink, 5, rows, point, bind)
    g.patch(shade, 2, rows, (u, v) => point(u, v, -0.94 * sin(PI * u)), bind)
    function stroke(c: number, l: number, r: number, begin: number, end: number, broken = false) {
      const seconds = (v: number) => (begin + v * (end - begin)) / rows
      g.patch(
        c,
        1,
        end - begin,
        (u, v) => {
          const k = sin(v * PI) ** 0.62 * (broken ? 0.89 + 0.14 * cos(v * 21.43 + i) : 1)
          const offset = (l + r) * 0.5 + (r - l) * (u - 0.5) * k
          return point(offset, seconds(v), 0.094)
        },
        (_, v) => bind(0, seconds(v))
      )
    }
    stroke(line, 0.024, 0.094, 2, rows)
    if (upper || i % 3) stroke(ink === tone ? shade : line, 0.65, 0.73, 3, rows - 1)
    const j = upper ? 6 + ((i + 1) % 3) : 14 + (i % 3)
    if ((upper && i % 3) || (!upper && i % 2)) {
      stroke(light, 0.22, 0.52, j - 1, j + 3, true)
      stroke(flash, 0.33, 0.41, j, j + 2, true)
      stroke(light, 0.51, 0.63, j + 1, j + 4, true)
    }
  }
  for (let i = 0; i <= 11; i++) leaf(i, 11, false)
  for (let i = 0; i <= 8; i++) leaf(i, 8, true)
}
