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

// Surface coordinates remain in head space. A bilinear skin field blends
// each lip into the corner shared with its opposite. The nested bands of
// the oral cavity collapse *behind* the dark line when the mouth shuts.
export function lips(g: Pattern, id: number, f: Features) {
  const { upper, lower, corners } = f
  const man = id === 1 || id === 7
  const pale = id === 6
  const alloy = id === 7
  const top = man ? (alloy ? 0x633338 : 0x743632) : pale ? 0x763449 : id === 2 ? 0xa71846 : 0x9d1533
  const bottom = man ? (alloy ? 0x965245 : 0x9e4735) : pale ? 0xb05771 : id === 2 ? 0xe64268 : 0xcc254b
  const width = man ? 3.84 : id === 2 ? 3.53 : 3.34
  const center = alloy ? 14.12 : man ? 12.42 : 12.33
  const rest = alloy ? 6.68 : man ? 6.87 : 6.96
  // Each cross section has a slight cupid's bow and a lifted highlight.
  const contour = (u: number, level: number, bias = 0): V => {
    const a = 2 * u - 1
    const x = a * width
    const fall = Math.abs(a) ** 1.92
    const neutral = rest + fall * (id === 2 ? (a > 0 ? 0.59 : 0.16) : man ? -0.33 : id === 8 ? 0.06 : -0.04)
    const t = 1 - fall
    let y = neutral
    if (level < 0) y += -level * (0.41 + 0.27 * Math.exp(-((Math.abs(a) - 0.32) ** 2) / 0.027)) * t * (man ? 0.66 : 1)
    else if (level > 1) y -= (level - 1) * 0.84 * t * t * (man ? 0.69 : 1)
    else y += (0.5 - level) * 0.065 * t
    return [x, y, center - x * x * (man ? 0.048 : 0.057) + bias * t]
  }
  function strip(
    tone: number,
    a: number,
    b: number,
    za: number,
    zb: number,
    lo: number,
    hi: number,
    start = 0,
    end = 1
  ) {
    const map = (u: number) => start + (end - start) * u
    g.patch(
      tone,
      20,
      1,
      (u, v) => contour(map(u), a + (b - a) * v, za + (zb - za) * v),
      (u, v) => {
        const x = 2 * map(u) - 1
        const c = Math.abs(x) ** 1.75,
          y = lo + (hi - lo) * v
        return [
          [upper, (1 - y) * (1 - c)],
          [lower, y * (1 - c)],
          [corners[x < 0 ? 0 : 1], c],
        ]
      }
    )
  }
  strip(top, -1, -0.28, -0.35, 0.067, 0, 0)
  strip(0x371229, -0.28, 0, 0.067, 0.135, 0, 0)
  strip(0x3c1528, 0, 1, 0.072, 0.089, 0, 1)
  strip(0x1e1323, 0, 0.17, 0.106, 0.114, 0, 0.17, 0.046, 0.954)
  strip(0xe4cfcc, 0.061, 0.28, 0.119, 0.13, 0.061, 0.28, 0.13, 0.87)
  strip(0xfff0db, 0.125, 0.246, 0.132, 0.137, 0.125, 0.246, 0.211, 0.789)
  strip(0x9c394a, 0.72, 0.95, 0.132, 0.106, 0.72, 0.95, 0.217, 0.783)
  strip(0x5e1731, 1, 1.18, 0.142, 0.197, 1, 1)
  strip(bottom, 1.18, 1.5, 0.197, 0.229, 1, 1)
  strip(bottom, 1.5, 2, 0.229, -0.39, 1, 1)
  if (!man) {
    strip(pale ? 0xffbcbb : 0xffcbc7, 1.35, 1.51, 0.245, 0.253, 1, 1, 0.309, 0.492)
    strip(pearl, 1.38, 1.49, 0.258, 0.261, 1, 1, 0.388, 0.448)
  }
}

export function whiskers(g: Pattern, f: Features, head: Bone) {
  g.at(f.jaw, head)
  g.loft(
    steel,
    [
      [1.1, 4.3, 6, 4.9],
      [3.5, 8.5, 9.6, 3.2],
      [6.35, 11.3, 9.9, 1.6],
    ],
    10,
    0.66
  )
  for (const s of sides) {
    g.line(
      silver,
      [
        [s * 4, 2, 12],
        [s * 8.7, 5.2, 10.3],
        [s * 11.7, 8, 5.4],
        [s * 12.2, 13, 1],
      ],
      [1.51, 1.83, 1.51, 1.17]
    )
    g.gem(0xffb94c, [s * 11.6, 8, 6.7], 0.7)
  }
  for (let i = -6; i <= 6; i++) {
    const x = i * 1.36
    const z = 13.7 - 0.077 * x * x
    const end = -2.43 + Math.abs(i) * 0.45 + Math.sin(i * 2.35)
    g.lock(
      i % 3 === 0 ? 0x544863 : 0x837784,
      [
        [x, 5.29 + 0.12 * Math.abs(i), z - 1.32],
        [x, 4.59 + 0.14 * Math.abs(i), z + 0.11],
        [x * 0.86, 1.7 + 0.23 * Math.abs(i), z + 0.39],
        [x * 0.76 + 0.53, end, z - 2.67],
      ],
      [0.78, 1.47, 1.52, 0.04]
    )
    g.lock(
      i % 3 === 0 ? 0x8c8393 : 0xbbaeb4,
      [
        [x, 5 + 0.1 * Math.abs(i), z + 0.21],
        [x, 3.14 + 0.15 * Math.abs(i), z + 1.88],
        [x * 0.86, 1.7 + 0.23 * Math.abs(i), z + 1.97],
        [x * 0.72, end + 0.78, z - 0.89],
      ],
      [0.02, 0.29, 0.26, 0.03]
    )
  }
  g.at(f.upper, head)
  for (const s of sides) {
    g.lock(
      0x6a6171,
      [
        [0, 8.34, 13.1],
        [s * 2.88, 8.23, 13.86],
        [s * 5.32, 7.44, 12.8],
        [s * 7.52, 4.81, 10.57],
      ],
      [0.71, 1.01, 1.02, 0.05]
    )
    g.line(
      0xb7abb2,
      [
        [s * 0.29, 8.47, 13.85],
        [s * 2.89, 8.43, 14.96],
        [s * 5.11, 7.7, 13.86],
        [s * 6.8, 5.83, 11.61],
      ],
      [0.03, 0.22, 0.28, 0.01]
    )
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

export function iris(g: Pattern, id: number, s: number, point: (x: number, y: number, bias?: number) => V) {
  const big = id === 1 || id === 7
  const tinted = id === 6
  const colors: Record<number, number[]> = {
    0: [0x05324d, 0x027b91, 0x42ebed],
    1: [0x411727, 0x6a3640, 0xdf9362],
    2: [0x621139, 0xa52251, 0xff9659],
    6: [0x142063, 0x1d7de1, 0x62fbff],
    7: [0x222033, 0x846153, 0xffba57],
    8: [0x300e31, 0x75245e, 0xe68c7f],
    9: [0x183c4d, 0x257777, 0x80e5cf],
  }
  const [deep, base, flame] = colors[id]
  const rx = big ? 1.06 : id === 2 ? 1.18 : 1.26
  const x = 5.11
  function arc(c: number, pad: number, top: number, bottom: number, start = 0, end = Math.PI * 2) {
    g.patch(c, 20, 1, (u, v) => {
      const theta = start + u * (end - start)
      const r = top + (bottom - top) * v
      return point(x + Math.sin(theta) * rx * r, 0.094 + Math.cos(theta) * 1.16 * r, pad - 0.033 * r)
    })
  }
  arc(ink, 0.389, 0, 1.08)
  arc(deep, 0.416, 0, 0.91)
  arc(base, 0.449, 0, 0.89, 1.29, 5.08)
  arc(flame, 0.472, 0.52, 0.86, 2.4, 3.98)
  arc(ink, 0.487, 0, 0.52)
  arc(tinted ? 0x161b48 : ink, 0.501, 0.34, 0.86, -1.06, 1.07)
  g.gem(tinted ? 0xb7efff : pearl, point(x - s * 0.42, 0.46, 0.54), big ? 0.248 : 0.333, big ? 0.239 : 0.329, 0.143, 9)
  g.gem(pearl, point(x + s * 0.56, -0.52, 0.539), big ? 0.1 : 0.157, 0.114, 0.091)
  g.gem(flame, point(x - s * 0.32, -0.81, 0.53), 0.18, 0.108, 0.107)
}
