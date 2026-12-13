import type { Bone } from 'three'
import { cast } from './actors-head'
import type { HandJoints } from './actors-expression'
import { black, ink, pearl, silver, steel, tau, type Pattern, type V } from './actors-mesh'
import { clamp, signed } from './body-cut'

// All distances are in the rest pose. Keep the fingertip contact coordinates
// used by the table IK. Curl each digit around its own two hinges. The base
// of the web is fixed to the palm so that it does not follow the thumb.
type Weight = [Bone, number][]
const polish = [0x006f83, 0xeca17f, 0xcd1447, 0, 0, 0, 0xdda33a, 0xe29d78, 0xb60f3a]
export type WristLink = (u: number) => { position: V; weights: Weight }
export function fittedHand(
  g: Pattern,
  id: number,
  s: number,
  wrist: Bone,
  fingers: Bone,
  hand: HandJoints,
  evening = false,
  cuff?: WristLink
) {
  const [skin, shade, , , , , glow, man] = cast[id]
  const metal = id === 7 && s === 1
  const glove = !evening && id !== 8 && !metal
  const full = glove && (id === 1 || id === 6 || id === 7)
  const palm = metal ? steel : glove ? (id === 6 ? 0x2d3261 : 0x272339) : skin
  const outline = glove || metal ? ink : shade
  const finger = full ? palm : metal ? silver : skin
  const tipColor = metal ? steel : full ? black : polish[id]
  const w = man ? 1.14 : 1
  const pad = glove ? 1.09 : 1
  const light = metal ? 1.45 : glove ? 0.8 : 0.16
  g.at(wrist)
  g.rim = light
  // Taper from the radius and ulna into the metacarpals. Curve the line of
  // the knuckles instead of meeting all four fingers on a horizontal ledge.
  const bands = [
    [2.4, 2.88, 3.54, 0.02],
    [cuff ? -0.61 : 0.2, 2.51, 3.28, -0.04],
    [-1.85, 2.45, 3.69, 0.14],
    [-3.61, 2.29, 4.11, 0.22],
    [-4.82, 2.1, 4.22, 0.19],
    [-5.66, 1.94, 4.31, 0.15],
    [-6.31, 1.62, 4.24, 0.15],
    [-7.04, 1.21, 4.11, 0.15],
    [-7.45, 0.78, 3.84, 0.13],
    [-7.62, 0.02, 3.48, 0.13],
  ]
  const row = (v: number) => bands[Math.round(v * (bands.length - 1))]
  const soft = (n: number) => signed(n, 0.79)
  g.patch(
    palm,
    evening ? 16 : 12,
    bands.length - 1,
    (u, v) => {
      if (cuff && v === 0) return cuff(u).position
      const [y, rx, rz, z] = row(v)
      const a = soft(Math.sin(tau * u)),
        b = soft(Math.cos(tau * u))
      const wedge = clamp((-y - 2) / 4.3)
      const high = 1 - 0.18 * Math.abs(b) - 0.08 * b * b
      return [
        w * ((a * rx * high - 0.18 * s * b * b) * pad - 0.16 * s * wedge),
        y + wedge * (0.47 * b * b - 0.18 * b),
        w * (b * rz + z),
      ]
    },
    (u, v) => {
      if (cuff && v === 0) return cuff(u).weights
      const a = 0.31 * clamp((-row(v)[0] - 4.9) / 2.8)
      return [
        [wrist, 1 - a],
        [fingers, a],
      ]
    }
  )
  g.line(
    outline,
    [
      [-s * 1.94 * w, -4.71, -2.16],
      [-s * 2.35 * w, -3.91, 0.73],
      [-s * 1.93 * w, -4.92, 2.94],
    ],
    [0.018, 0.085, 0.023]
  )
  const thumb = [
    // y, inside, forward, thickness, forward radius, weight
    [-0.91, 0.48, 2.1, 1.12, 1.19, 0],
    [-1.85, 0.89, 2.71, 1.66, 1.64, 0.08],
    [-2.97, 1.21, 3.22, 1.81, 1.93, 0.36],
    [-3.91, 1.53, 3.89, 1.65, 1.86, 0.64],
    [-4.56, 1.75, 4.51, 1.38, 1.65, 0.84],
    [-5.24, 2.03, 5.15, 1.14, 1.32, 0.96],
    [-6.21, 2.31, 5.64, 1.08, 1.16, 1],
    [-6.59, 2.42, 5.71, 1.17, 1.16, 1],
    [-7.18, 2.56, 5.75, 1.08, 1.03, 1],
    [-8.17, 2.72, 5.68, 0.97, 0.86, 1],
    [-8.52, 2.75, 5.53, 0.61, 0.62, 1],
    [-8.64, 2.81, 5.46, 0.04, 0.05, 1],
  ]
  const count = glove && !full ? 6 : thumb.length - 1
  function thumbSpan(start: number, end: number, color: number) {
    const section = (v: number) => thumb[Math.round(start + (end - start) * v)]
    g.patch(
      color,
      evening ? 10 : 8,
      end - start,
      (u, v) => {
        const [y, x, z, rx, rz] = section(v)
        return [w * (-s * x + rx * Math.sin(u * tau)), y, w * (z + rz * Math.cos(u * tau))]
      },
      (_, v) => [
        [wrist, 1 - section(v)[5]],
        [hand.thumb, section(v)[5]],
      ]
    )
  }
  thumbSpan(0, count, palm)
  if (count < thumb.length - 1) thumbSpan(count, thumb.length - 1, skin)
  // The fleshy web runs into the index side of the palm. Its root stays
  // behind when the thumb abducts to reach for an object.
  const fold: V[] = [
    [-0.06, -2.36, 3.54],
    [-0.35, -4.59, 4.24],
    [-0.34, -5.64, 4.06],
    [-0.31, -6.47, 3.85],
  ]
  const thumbRoot: V[] = [
    [-1.31, -2.86, 3.47],
    [-1.64, -4.41, 4.67],
    [-1.94, -5.41, 5.08],
    [-2.15, -6.41, 5.29],
  ]
  for (const side of [-1, 1]) {
    g.patch(
      palm,
      3,
      3,
      (u, v) => {
        const i = Math.round(v * 3)
        const [x, y, z] = fold[i],
          [a, b, c] = thumbRoot[i]
        const bulge = side * (0.29 + 0.48 * (1 - v) + 0.23 * Math.abs(2 * u - 1))
        return [s * w * (x + (a - x) * u + bulge), y + (b - y) * u - 0.16 * v, w * (z + (c - z) * u)]
      },
      (u, v) => {
        const flex = u * (0.32 + 0.58 * v)
        return [
          [wrist, 1 - flex],
          [hand.thumb, flex],
        ]
      }
    )
  }
  g.at(hand.thumb, wrist)
  const nailThumb = (u: number, v: number, o = 0): V => {
    const a = u * 2 - 1
    const alpha = 0.62 + 0.68 * a
    const y = -6.93 - 1.4 * v - 0.16 * (1 - 2 * v) * a * a
    const radius = 1.19 - 0.24 * v + o
    return [s * w * (-2.51 - 0.22 * v + radius * Math.sin(alpha)), y, w * (5.73 - 0.09 * v + radius * Math.cos(alpha))]
  }
  g.patch(tipColor, 5, 3, (u, v) => nailThumb(u, v))
  if (!full) g.line(pearl, [nailThumb(0.54, 0.18, 0.03), nailThumb(0.54, 0.81, 0.032)], [0.073, 0.012])
  for (let j = 0; j < 4; j++) {
    const { base, tip } = hand.digits[j]
    const z = base.position.z
    const h = [5.04, 6.04, 6.82, 6.34][j]
    const r = [0.86, 0.97, 1.02, 1.01][j]
    g.at(wrist)
    g.rim = light
    const crest = (1.87 - 0.17 * (j - 1.6) ** 2) * pad * w
    if (evening || metal || id === 8)
      g.line(
        outline,
        [
          [s * crest, -5.61, z],
          [s * 2.17 * w * pad, -3.94, z * 0.72],
          [s * 2.41 * w * pad, -0.17, z * 0.43],
        ],
        metal ? [0.38, 0.29, 0.12] : [0.022, 0.058, 0.011]
      )
    // knuckle, first phalanx, flexion crease, second phalanx and pad
    const detail = [
      [-2.05, 0.05, 1.63, 0.93],
      [-1.29, 0.11, 1.75, 1.17],
      [-0.61, 0.14, 1.64, 1.2],
      [-0.07, 0.08, 1.43, 1.1],
      [0.48, 0.04, 1.28, 1.08],
      [1.09, -0.04, 1.06, 1],
      [1.73, -0.11, 0.97, 0.96],
      [2.25, -0.11, 1.01, 0.98],
      [2.58, -0.07, 1.06, 1],
      [2.89, -0.12, 0.98, 0.94],
      [3.38, -0.16, 0.89, 0.86],
      [h * 0.74, -0.24, 0.91, 0.86],
      [h * 0.83, -0.31, 0.85, 0.82],
      [h - 0.19, -0.38, 0.78, 0.76],
      [h + 0.14, -0.43, 0.67, 0.67],
      [h + 0.37, -0.47, 0.46, 0.49],
      [h + 0.49, -0.49, 0.02, 0.02],
    ]
    const profile = evening ? detail : [0, 2, 4, 5, 6, 8, 10, 12, 13, 15, 16].map((k) => detail[k])
    g.at(base, fingers)
    const weight = (y: number): Weight => {
      const root = clamp((0.59 - y) / 2.36)
      const end = clamp((y - 1.84) / 1.44)
      return [
        [wrist, root],
        [base, 1 - root - end],
        [tip, end],
      ]
    }
    function phalanx(from: number, to: number, color: number) {
      const section = (v: number) => profile[Math.round(from + (to - from) * v)]
      g.patch(
        color,
        evening ? 10 : 8,
        to - from,
        (u, v) => {
          const [y, x, rx, rz] = section(v)
          const a = Math.sin(tau * u)
          const taper = 1 + (pad - 1) * clamp(2 - y)
          return [(s * x + rx * r * soft(a) * taper) * w, -y * w, z + rz * r * w * soft(Math.cos(tau * u))]
        },
        (_, v) => weight(section(v)[0])
      )
    }
    const middle = evening ? 5 : 3
    phalanx(0, middle, palm)
    g.rim = full || metal ? light : 0.17
    phalanx(middle, profile.length - 1, finger)
    if (glove || metal) {
      const plate = (u: number, v: number, o = 0): V => [
        s * (1.93 - 0.29 * u * u - 0.24 * v * v + o) * w,
        0.6 + v * 0.63,
        z + u * 0.72 * w,
      ]
      g.patch(metal ? ink : black, 2, 2, (u, v) => plate(2 * u - 1, 2 * v - 1))
      g.panel(
        metal ? glow : steel,
        plate(-0.49, -0.13, 0.14),
        plate(0.49, -0.13, 0.14),
        plate(0.49, 0.29, 0.14),
        plate(-0.49, 0.29, 0.14)
      )
    }
    const relative = (x: number, y: number, d: number): V => [s * x * w, -y * w, z + d * w]
    g.at(tip, fingers)
    if (!full) {
      const nail = (u: number, v: number, raise: number): V => {
        const a = u * 2 - 1
        return relative(
          r * (0.71 - 0.24 * v - 0.16 * a * a) - 0.04 + raise,
          h - 1.13 + 1.39 * v + 0.16 * (1 - 2 * v) * a * a,
          0.56 * r * a * (1 - 0.28 * (v - 0.45) ** 2)
        )
      }
      g.patch(tipColor, evening ? 5 : 3, evening ? 3 : 2, (u, v) => nail(u, v, 0.01))
      if (evening)
        g.line(pearl, [nail(0.27, 0.2, 0.043), nail(0.27, 0.48, 0.047), nail(0.27, 0.8, 0.034)], [0.046, 0.072, 0.012])
    }
    g.at(base, fingers)
    const crease = (d: number) => relative(r * (1.106 - 0.21 * d * d) - 0.073, 2.43 + 0.16 * d * d, d * r * 0.63)
    if (evening)
      g.line(
        metal ? ink : man ? 0xb96348 : id === 6 ? 0x783332 : 0xe08161,
        [crease(-1), crease(-0.5), crease(0), crease(0.5), crease(1)],
        [0.011, 0.036, 0.043, 0.041, 0.009],
        [s, 0, 0],
        0.53,
        4
      )
    if (((evening || id === 8) && ((j === (man ? 3 : 1) && s === 1) || (id === 2 && j === 3))) || metal) {
      g.rim = 1.6
      const color = metal ? ink : id === 8 ? silver : 0xf2bc69
      g.loft(
        color,
        [
          [-1.87 * w, 1.11 * r * w, 1.11 * r * w, z],
          [-1.67 * w, 1.22 * r * w, 1.18 * r * w, z],
          [-1.13 * w, 1.29 * r * w, 1.19 * r * w, z],
          [-1.02 * w, 1.16 * r * w, 1.12 * r * w, z],
        ],
        metal ? 8 : 12
      )
      if (!metal) g.gem(id === 8 ? 0xea1458 : 0xb27939, relative(1.19 * r, 1.33, 0), 0.32, 0.38, 0.45)
    }
    g.bindSeam(base, tip, (y) => (-y / w - 1.84) / 1.44)
  }
  g.rim = 1
}
