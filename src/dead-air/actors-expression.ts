import { fibre } from './hair-lustre'
import type { Bone } from 'three'
import { Pattern, ink, pearl, sides, silver, steel, type V } from './actors-mesh'

type Joint = (parent: Bone, x: number, y: number, z: number) => Bone

// Only named characters need the extra face/hand joints. Their geometry and
// rig are shared by free movement, the cinematic camera and arcade portraits.
export function features(head: Bone, joint: Joint) {
  const jaw = joint(head, 0, 10.6, 1.3)
  const upper = joint(head, 0, 7, 12.3)
  const lower = joint(head, 0, 7, 12.3)
  const corners = sides.map((s) => joint(head, s * 3.48, 7, 11.72))
  const brows = sides.map((s) => joint(head, s * 5.2, 17.42, 11.13))
  const lashes = joint(head, 0, 13.85, 0)
  const earrings = sides.map((s) => joint(head, s * 12.23, 9.43, 1))
  jaw.name = 'Jaw'
  upper.name = 'Upper lip'
  lower.name = 'Lower lip'
  return { jaw, upper, lower, corners, brows, lashes, earrings }
}
export type Features = ReturnType<typeof features>

// Shared control for the open eye, the legacy shutter on masks and
// the fully closed pose sampled for a held knockout.
export function setLids(eyes: Bone, face: Features | undefined, open: number, drift = 0) {
  eyes.scale.y = Math.max(0.006, open)
  eyes.position.y = 14.4 + drift - (1 - open) * 0.53
  if (face) {
    const t = Math.max(0, Math.min(1, (open - 0.045) / 0.275))
    face.lashes.scale.y = Math.max(0.001, 1 - t * t * (3 - 2 * t))
  }
}

export function handJoints(s: number, wrist: Bone, fingers: Bone, w: number, joint: Joint) {
  const thumb = joint(wrist, -s * 0.36, -2.13, 3)
  const digits = Array.from({ length: 4 }, (_, j) => {
    const x = joint(fingers, 0, 0, ((j - 1.5) * 2.18 + 0.15) * w)
    const tip = joint(x, 0, -2.56 * w, 0)
    return { base: x, tip }
  })
  return { thumb, digits }
}
export type HandJoints = ReturnType<typeof handJoints>

// Grom's beard grows around the replacement jaw. The left side is
// continuous, with flexible hair over the seam. The right hinge is exposed.
export function whiskers(g: Pattern, f: Features, head: Bone) {
  const shadow = 0x5b4b60,
    steelBlue = 0x676581
  const grain = (i: number) => Math.sin(i * 183.52) * 0.5 + 0.5
  g.at(f.jaw, head)
  g.rim = 0.36
  g.loft(
    steel,
    [
      [0.54, 4.41, 6.27, 5.25],
      [2.76, 8.52, 9.82, 3.54],
      [5.98, 11.38, 9.76, 1.79],
    ],
    14,
    0.61
  )
  g.loft(
    shadow,
    [
      [-4.02, 2.38, 2.4, 8.42],
      [-2.81, 5.89, 6.06, 6.89],
      [-0.41, 9.75, 8.41, 5.91],
      [3.22, 11.81, 9.54, 5.18],
      [5.1, 11.22, 8.51, 4.4],
    ],
    20,
    0.87
  )
  // Swept silver tufts share the fibre shader with the hairline. A
  // continuous dark undercoat fills gaps through the turn of the jaw.
  // Leave the starboard hinge and its amber fasteners exposed.
  g.rim = 0.835
  const ash = [0x9d8b8b, 0x816f80, 0xa8999c, 0x867784, 0x706374, 0xa2929d]
  const coat = (index: number, tip: boolean, salt: number) => {
    const a = index * 0.124
    const k = Math.abs(a) / 1.828
    const start = 5.108 + 6.597 * k ** 1.53 + grain(49 + index) * 0.451
    const end = -4.379 + 6.022 * k * k + grain(29 + index) * 1.01
    const bend = (grain(101 + index) - 0.5) * 0.161
    const width = (tip ? 0.091 : 0.164) * (0.819 + 0.427 * grain(index + 16))
    const offset = tip ? 0.051 : 0
    const brush = (u: number, v: number): V => {
      const w = u * 2 - 1,
        arch = Math.sin(Math.PI * v)
      const spread = width * (0.618 + 0.575 * arch) * (1 - v ** 4)
      const swing = bend * v * v - 0.101 * Math.sin(v * 4.831 + salt * 6.28) * arch
      const t = a + offset + w * spread + swing
      const d = (tip ? 0.377 : 0) + (0.491 + 0.237 * arch) * (1 - w * w)
      const x = Math.sin(t) * (12.104 + 0.863 * arch - 3.019 * v ** 3 + d)
      const z = 4.681 + Math.cos(t) * (8.298 + 2.167 * arch + 0.193 * v ** 3 + d) - 0.175 * v ** 3
      const y = start + (end - start) * v + (0.137 + 0.228 * arch) * w + tipOffset(v)
      return [x, y, z]
    }
    const tipOffset = (v: number) => (tip ? 0.337 - 0.726 * v * v : 0)
    g.patch(
      ash[Math.abs(Math.round(salt * 31 + index)) % ash.length],
      tip ? 3 : 6,
      tip ? 7 : 10,
      brush,
      undefined,
      fibre(index + salt, tip ? 0 : 2)
    )
  }
  for (let i = -16; i <= 7; i++) {
    coat(i, false, grain(56 + i))
    if (i % 3 !== 0) coat(i, true, grain(i + 94))
  }
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const index = i / 4
      const x = 10.402 + index * 2.401
      const z = 6.66 - index * 4.18
      const high = 16.67 - 1.931 * grain(71 + i)
      const low = 4.847 + 1.449 * grain(43 + i) + (s > 0 ? 1.84 : 0)
      g.patch(
        ash[i],
        5,
        7,
        (u, v) => {
          const w = u * 2 - 1,
            m = Math.sin(Math.PI * v)
          const lift = 0.085 + 0.591 * (1 - w * w) + 0.433 * m
          const flare = w * (0.73 + 0.37 * m) * (1 - v ** 4)
          return [
            s * (x + 0.47 * flare + lift - 0.23 * v),
            high + (low - high) * v,
            z - flare + 0.27 * lift + 1.515 * v,
          ]
        },
        (_, v) => {
          const jaw = 0.82 * v * v
          return [
            [head, 1 - jaw],
            [f.jaw, jaw],
          ]
        },
        fibre(i + 12)
      )
    }
  }
  // The split moustache turns down at the commissures. Bind to the upper
  // lip so the opening remains visible on a loud vowel.
  g.at(f.upper, head)
  const tone = [0x675460, 0x775f67, 0x8e7678, 0x8c7782, 0x655361, 0x99828a, 0x826a73, 0x856f75]
  for (const s of sides)
    for (let j = 0; j < 8; j++) {
      const base = j / 7
      g.patch(
        tone[j],
        5,
        11,
        (u, v) => {
          const w = u * 2 - 1
          const arc = Math.sin(v * Math.PI)
          const h =
            base + 0.192 * w * (0.734 + 0.31 * arc) * (1 - v ** 3) + 0.181 * arc * Math.sin(5.2 * base - 5.67 * v)
          const reach = 6.446 + 0.88 * base + 0.376 * grain(14 + j)
          const y =
            6.977 +
            1.517 * h +
            0.374 * arc -
            (4.141 - 0.7 * h) * v ** 2.891 -
            0.751 * v * (1 - h) +
            0.091 * Math.sin(6.31 * v + base * 2.76)
          const x = s * (-0.063 + 0.117 * base + v * reach + 0.152 * arc - 0.014 * w)
          const z =
            14.61 +
            0.102 * (1 - w * w) +
            0.464 * Math.sin(Math.PI * h) +
            0.537 * arc -
            1.704 * v * v -
            0.514 * h -
            0.883 * h ** 3 * (1 - v)
          return [x, y, z]
        },
        undefined,
        fibre(91 + j + s, j % 2 ? 0 : 2)
      )
    }
  // Individually bevel the alloy plates at the exposed end. The fasteners
  // are seated in dark wells to make them read even in silhouette.
  g.at(f.jaw, head)
  g.rim = 0.81
  const rail: V[] = [
    [4.19, -1.86, 13.04],
    [7.37, -0.97, 11.95],
    [9.389, 1.12, 10.49],
    [11.52, 4.03, 7.45],
    [12.35, 7.91, 4.32],
    [12.57, 10.82, 1.78],
  ]
  g.line(ink, rail, [1.71, 1.91, 1.98, 1.73, 1.44, 0.2], [0, 0, 1], 0.82, 6)
  function tile(a: V, b: V, w: number) {
    const [x, y, z] = a,
      [u, v, t] = b
    const vector: V = [0.54, 0, 1]
    const w0 = [w * 0.968, w, w * 0.948]
    g.line(
      steelBlue,
      [
        [x + 0.12, y, z + 0.48],
        [(x + u) * 0.5 + 0.51, (y + v) * 0.5, (z + t) * 0.5 + 0.69],
        [u + 0.04, v, t + 0.48],
      ],
      w0,
      vector,
      0.97,
      6
    )
    g.line(
      silver,
      [
        [x - 0.5, y + 0.91, z + 0.76],
        [(x + u) * 0.5 - 0.46, (y + v) * 0.5 + 1.05, (z + t) * 0.5 + 1.58],
        [u - 0.46, v + 0.83, t + 0.77],
      ],
      [0.19, 0.47, 0.21],
      vector,
      0.74,
      4
    )
    const pos: V = [(x + u) * 0.5 + 1.16, (y + v) * 0.5 - 0.2, (z + t) * 0.5 + 1.83]
    g.gem(ink, pos, 0.48, 0.51, 0.46, 6)
    g.gem(0xff9f58, [pos[0] + 0.14, pos[1] + 0.01, pos[2] + 0.32], 0.24, 0.23, 0.26, 6)
    g.line(
      ink,
      [
        [u + 0.39, v - 0.48, t + 0.31],
        [u + 0.78, v - 0.07, t + 1.414],
        [u + 0.491, v + 0.57, t + 1.718],
      ],
      [0.018, 0.091, 0.013],
      vector,
      0.93,
      4
    )
  }
  for (let i = 0; i < 4; i++) tile(rail[i], rail[i + 1], 1.61 - 0.036 * i)
  // A circular hinge on the bone and its small brass insert. The softer
  // bristles end on the other side of the visible gasket.
  const hinge: V = [12.776, 8.294, 4.431]
  g.gem(ink, hinge, 1.251, 1.897, 1.711, 10)
  g.gem(steelBlue, [13.379, 8.294, 4.753], 1.118, 1.566, 1.418, 10)
  g.gem(ink, [13.972, 8.294, 5.076], 0.722, 1.071, 0.951, 8)
  g.gem(0xf3924d, [14.249, 8.294, 5.314], 0.549, 0.746, 0.628, 8)
  g.gem(pearl, [14.542, 8.435, 5.654], 0.209, 0.309, 0.222, 6)
  g.at(head)
}

// An opaque, blue-tinted projection of Sol's eyes on the curved visor
// avoids alpha sorting against her eyelashes, bangs and the far lens.
export const glassZ = (x: number) => 15.82 - 0.035 * x * x - 0.000136 * x ** 4

export function shades(g: Pattern, id: number) {
  for (const s of sides) {
    if (id === 8) {
      // Two separate lenses with a narrow bridge, a lacquered bevel
      // and the angled reflection of the studio's long neon tubes.
      const pt = (u: number, v: number, z = 0): V => {
        const cut = Math.abs(2 * v - 1) ** 5
        const x = 1.02 + 0.83 * cut + u * (11.7 - 1.86 * cut)
        const y = 27.1 - v * 6.12 + u * 0.72 - 0.62 * v * Math.sin(Math.PI * u)
        return [s * x, y, 19.18 - 0.0395 * x * x - 0.48 * v + z]
      }
      g.rim = 0.403
      g.patch(0x541036, 16, 8, (u, v) => pt(u, v))
      g.rim = 0.12
      g.patch(0xaa294d, 6, 2, (u, v) => pt(0.143 + v * 0.28 + u * 0.061, 0.016 + 0.436 * v, 0.095))
      g.patch(0xff9f9e, 5, 1, (u, v) => pt(0.307 + v * 0.241 + u * 0.036, 0.061 + 0.381 * v, 0.156))
      const loop: V[] = []
      for (let j = 0; j < 12; j++) loop.push(pt(j / 12, 0, 0.17))
      for (let j = 0; j < 8; j++) loop.push(pt(1, j / 8, 0.17))
      for (let j = 0; j < 12; j++) loop.push(pt(1 - j / 12, 1, 0.17))
      for (let j = 0; j <= 8; j++) loop.push(pt(0, 1 - j / 8, 0.17))
      g.rim = 0.686
      g.line(ink, loop, 0.44)
      g.line(
        0xe1124a,
        loop.map(([x, y, z]) => [x, y + 0.12, z + 0.33]),
        0.19
      )
      g.line(0xd51749, [[0, 26.41, 19.4], pt(0.01, 0.12, 0.43)], 0.37)
      g.line(ink, [pt(1, 0.17), [s * 15.76, 24.3, 8.61], [s * 16.39, 17.35, 0.61]], 0.68)
      g.gem(pearl, pt(0.94, 0.12, 0.55), 0.39)
    } else {
      const a = (x: number, h: number, bias = 0): V => [x * s, h, glassZ(x) + bias]
      const edge = (u: number) => 12.19 * u
      const upper = (u: number) => 18.79 - 0.39 * u * u
      const lower = (u: number) => 11.97 + 1.76 * (1 - u) ** 5 + 1.44 * u ** 6
      g.rim = 0.402
      g.patch(0x0f2056, 20, 4, (u, v) => a(edge(u), upper(u) + (lower(u) - upper(u)) * v))
      g.rim = 0.893
      const blue = [s * 13.47, 17.392, 2.021] satisfies V
      g.line(ink, [a(12.12, 18.43), blue, [s * 13.1, 14.61, 1.741]], [0.44, 0.731, 0.491])
      g.gem(steel, [s * 13.572, 16.79, 1.977], 0.741, 1.041, 0.997, 7)
      g.gem(silver, [s * 13.921, 16.88, 2.096], 0.524, 0.671, 0.691, 7)
      g.rim = 1.327
      g.gem(0x488eff, [s * 14.146, 16.782, 2.213], 0.513, 0.418, 0.442, 7)
      g.line(
        0x48ccf8,
        [a(11.98, 15.816, 0.214), a(11.371, 15.697, 0.297), a(11.182, 15.356, 0.214)],
        [0.087, 0.076, 0.013]
      )
      for (let j = 0; j < 3; j++) {
        const x = 10.964 - j * 0.26
        g.line(0x9de8fb, [a(x, 14.318, 0.118), a(x - 0.076, 14.273, 0.137)], 0.061)
      }
      g.rim = 0.651
      g.line(
        ink,
        [a(0, 18.75), a(5.71, 18.62), a(9, 18.31), a(12.1, 18.27), [s * 14.1, 17.72, 1]],
        [0.41, 0.51, 0.54, 0.42, 0.71]
      )
      g.line(
        0x72efff,
        [a(0, 18.94, 0.37), a(5.71, 18.75, 0.44), a(9, 18.43, 0.5), a(12.1, 18.3, 0.37)],
        [0.24, 0.39, 0.39, 0.21]
      )
      g.line(
        ink,
        [a(0, 13.69), a(2.4, 12.53), a(6, 11.89), a(9, 12.17), a(11.9, 13.39)],
        [0.18, 0.18, 0.22, 0.28, 0.36]
      )
      g.line(0x74e9ff, [a(6.9, 12.28, 0.25), a(8.7, 12.55, 0.29), a(11.5, 13.6, 0.24)], [0.08, 0.16, 0.03])
    }
  }
}
