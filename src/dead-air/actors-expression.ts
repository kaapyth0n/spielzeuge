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

// The lash line takes over as the eye patch closes. Apply the same offset
// in the live rig, a sampled arcade pose and a held knockout.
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
  const grey = 0x837685,
    shadow = 0x534659,
    white = 0xbcb0ae,
    steelBlue = 0x69667b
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
  // Fan the ends away from the mouth, following the lower jaw through speech.
  for (let i = -16; i <= 15; i++) {
    const s = i < 0 ? -1 : 1,
      u = i / 16,
      k = Math.abs(u),
      a = u * 1.52
    if (i > 10) continue
    const x = 12.26 * Math.sin(a),
      z = 5.1 + 9.02 * Math.cos(a)
    const start = 5.19 + 5.9 * k * k + grain(91 + i) * 0.93
    const end = -3.86 + 7.13 * k * k + 2.43 * grain(71 + i)
    const wave = grain(i + 15) - 0.5
    const dx = 0.62 + grain(87 + i) * 0.44
    const tone = i % 4 === 0 ? shadow : i % 3 === 0 ? 0x8c7c84 : grey
    const normal: V = [Math.sin(a), 0, Math.cos(a)]
    const path: V[] = [
      [x * 0.93, start + 0.24, z - 1.21],
      [x, start - 0.85, z + 0.29],
      [x + s * 1.12 * wave, start * 0.5 + end * 0.5 + 0.11, z + 1.02],
      [x * 0.93 + 1.23 * wave, end + 1.35, z + 0.31],
      [x * 0.82 + 2.55 * wave, end + 0.45, z - 0.5],
    ]
    g.line(tone, path, [dx * 0.67, dx * 1.26, dx * 1.39, dx * 0.83, 0.028], normal, 0.64, 5)
    const mark: V[] = path.map(([xx, y, zz], j) => [
      xx + normal[0] * (0.87 - Math.abs(2 - j) * 0.22),
      y + 0.24,
      zz + normal[2] * (0.86 - Math.abs(2 - j) * 0.25),
    ])
    g.line(i % 3 ? white : 0x432d3a, mark, [0.014, 0.048, 0.077, 0.037, 0.016], normal, 0.72, 3)
  }
  for (const s of sides) {
    g.at(head)
    for (let i = 0; i < 8; i++) {
      const u = i / 7,
        x = s * (10.42 + 1.73 * u),
        z = 6.9 - 4 * u
      g.line(
        i % 3 === 0 ? shadow : grey,
        [
          [x, 15.51 - 2.98 * grain(i + 91), z - 1.01],
          [x + s * 0.21, 11.69, z],
          [x + s * 0.57, 8.2, z + 1.46],
          [x - s * 0.09, 6.43 + grain(i + 42), z + 1.91],
        ],
        [0.17, 0.71, 0.96, 0.04],
        [s, 0, 0.49],
        0.56,
        5
      )
    }
  }
  // Individually bevel the alloy plates at the exposed end. The fasteners
  // are seated in dark wells to make them read even in silhouette.
  g.at(f.jaw, head)
  g.rim = 0.81
  const rail: V[] = [
    [4.19, -1.89, 12.42],
    [7.25, -0.97, 11.49],
    [9.1, 1.12, 10.36],
    [11.52, 4.03, 7.45],
    [12.35, 7.91, 4.32],
    [12.57, 10.82, 1.78],
  ]
  g.line(ink, rail, [1.71, 1.91, 1.98, 1.73, 1.44, 0.2], [0, 0, 1], 0.82, 6)
  function tile(a: V, b: V, w: number) {
    const [x, y, z] = a,
      [u, v, t] = b
    const vector: V = [0.54, 0, 1]
    const w0 = [w * 0.91, w, w * 0.93]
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
  }
  for (let i = 0; i < 4; i++) tile(rail[i], rail[i + 1], 1.61 - 0.036 * i)
  g.at(f.upper, head)
  g.rim = 0.18
  for (const s of sides) {
    for (let j = 0; j < 7; j++) {
      const x = 0.21 * j,
        y = 8.21 - 0.163 * j
      g.line(
        j % 2 ? shadow : grey,
        [
          [s * x, y, 13.43],
          [s * (2.37 + 0.39 * x), y - 0.19, 14.33],
          [s * (4.37 + 0.84 * x), y - 0.47 - 0.17 * j, 13.94 - 0.08 * j],
          [s * (5.73 + x), y - 1.52 - j * 0.23, 12.73 - 0.11 * j],
          [s * (7.21 + x), y - 3.23 - 0.29 * j, 11.41],
        ],
        [0.27, 0.61, 0.56, 0.45, 0.041],
        [0, 0, 1],
        0.81,
        5
      )
      g.line(
        j % 3 === 0 ? shadow : white,
        [
          [s * x, y + 0.29, 13.86],
          [s * (2.39 + 0.32 * x), y - 0.06, 14.94],
          [s * (4.37 + x), y - 0.3 - 0.17 * j, 14.53 - 0.08 * j],
          [s * (6.22 + x), y - 2.23 - j * 0.24, 12.62 - 0.11 * j],
        ],
        [0.016, 0.071, 0.089, 0.028],
        [0, 0, 1],
        1,
        3
      )
    }
  }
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
      g.patch(0x731a42, 11, 8, (u, v) => pt(u, v))
      g.patch(0x46142f, 11, 4, (u, v) => pt(u, v * 0.56, 0.04))
      g.patch(0xe64969, 4, 1, (u, v) => pt(0.174 + v * 0.28 + u * 0.181, 0.03 + 0.63 * v, 0.15))
      g.patch(0xff9f9e, 4, 1, (u, v) => pt(0.417 + v * 0.18 + u * 0.055, 0.08 + 0.47 * v, 0.2))
      const loop: V[] = []
      for (let j = 0; j < 12; j++) loop.push(pt(j / 12, 0, 0.17))
      for (let j = 0; j < 8; j++) loop.push(pt(1, j / 8, 0.17))
      for (let j = 0; j < 12; j++) loop.push(pt(1 - j / 12, 1, 0.17))
      for (let j = 0; j <= 8; j++) loop.push(pt(0, 1 - j / 8, 0.17))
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
      g.patch(0x22397c, 12, 1, (u, v) => a(edge(u), upper(u) + (lower(u) - upper(u)) * v))
      g.patch(0x162256, 12, 1, (u, v) => a(edge(u), upper(u) - (2.14 - 0.86 * u) * v, 0.056))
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
      g.line(0x75b8ff, [a(1.34, 18.05, 0.34), a(3.43, 16.98, 0.54), a(5.54, 16.38, 0.42)], [0.52, 0.41, 0.06])
      g.line(0x68bbff, [a(8.7, 18.59, 0.43), a(10.3, 17.53, 0.61), a(11.7, 16.4, 0.51)], [0.53, 0.23, 0.06])
      g.line(pearl, [a(6.88, 18.58, 0.29), a(8.42, 17.39, 0.31)], [0.25, 0.04])
      g.line(0x74e9ff, [a(6.9, 12.28, 0.25), a(8.7, 12.55, 0.29), a(11.5, 13.6, 0.24)], [0.08, 0.16, 0.03])
    }
  }
}
