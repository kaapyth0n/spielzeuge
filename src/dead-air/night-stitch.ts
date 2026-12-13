import { Pattern, black, ink, pearl, sides, silver, tau, type V } from './actors-mesh'

const gold = 0xf5c581,
  rose = 0xb51243,
  saffron = 0xf79432
type Map3 = (x: number, y: number, z: number) => V
// Small contoured appliqués sit in front of the fabric. Their depth
// follows the original cloth, including the piping of each pocket.
function pilot(g: Pattern, id: number, at: Map3) {
  const silverOrGold = id === 0 ? silver : gold
  g.rim = 1.27
  if (id === 1) {
    const patch = (x: number, y: number): V => at(13.13 + x, 21.3 + y, 15.27 - x * 0.58)
    g.panel(ink, patch(-3.41, -1.62), patch(3.41, -1.62), patch(3.41, 1.62), patch(-3.41, 1.62))
    g.line(
      gold,
      [patch(-3.51, 1.62), patch(3.51, 1.62), patch(3.51, -1.62), patch(-3.51, -1.62), patch(-3.51, 1.62)],
      0.136
    )
    const numeral = (x: number, y: number): V => at(13.13 + x, 21.3 + y, 15.43 - x * 0.58)
    g.line(
      pearl,
      [numeral(-0.92, 1), numeral(-2.31, 1), numeral(-2.31, -0.93), numeral(-0.92, -0.93), numeral(-0.92, 1)],
      0.186
    )
    g.line(pearl, [numeral(-0.42, 1), numeral(1.02, 1), numeral(0.11, -1)], 0.17)
    for (let i = 0; i < 3; i++)
      g.line(saffron, [numeral(1.56, 0.84 - i * 0.69), numeral(2.84 - 0.18 * i, 0.84 - i * 0.69)], 0.146)
    return
  }
  g.gem(ink, at(12.81, 21, 15.49), 1.85, 1.84, 0.92)
  g.gem(silverOrGold, at(12.81, 21, 16.26), 1.38, 1.42, 0.51)
  for (const s of sides) {
    if (id === 0) {
      for (let j = 0; j < 3; j++) {
        const w = 4.46 - j * 0.7
        const base = 22 - j * 0.82
        g.line(
          silverOrGold,
          [
            at(12.94, base, 16.33),
            at(12.94 + s * 2.83, base + 0.42, 16.32 - s * 1.59),
            at(12.94 + s * w, base + 1.24, 16.03 - s * w * 0.62),
          ],
          [0.24, 0.47, 0.03]
        )
      }
      g.gem(0x1aa4b4, at(12.81, 21, 16.71), 0.91, 0.91, 0.35)
    } else if (id === 2) {
      const heart: V[] = [
        at(12.71, 18.34, 16.69),
        at(12.71 + s * 2.04, 21.29, 16.88 - s * 1.35),
        at(12.71 + s * 1.26, 22.94, 16.77 - s * 0.73),
        at(12.71, 22.11, 16.99),
      ]
      g.panel(rose, ...heart)
      g.lock(pearl, heart, [0.14, 0.28, 0.26, 0.23])
      g.line(ink, [at(12.71, 20.72, 17.04), at(12.71 + s * 0.71, 21.69, 17.04 - s * 0.48)], 0.17)
    }
  }
}

export function tailoredLapels(
  g: Pattern,
  id: number,
  s: number,
  at: Map3,
  main: number,
  seam: number,
  accent: number
) {
  g.rim = 0.86
  if (id === 8) {
    // layered camellia corsage on the red sash
    if (s < 0) return
    for (let k = 0; k < 11; k++) {
      const a = (k * tau) / 11
      const x = 9.63 + Math.sin(a) * 1.99,
        y = 26.44 + Math.cos(a) * 1.99
      const point = (u: number, v: number): V =>
        at(
          x + Math.cos(a) * u + Math.sin(a) * v,
          y - Math.sin(a) * u + Math.cos(a) * v,
          15.64 - 0.43 * (x - 13) - u * u * 0.27 + v * 0.63
        )
      g.patch(k % 2 ? rose : seam, 8, 6, (u, v) => point((u - 0.5) * Math.sin(v * Math.PI) * 3.11, v * 3.06 - 2.26))
      g.line(0xff675c, [point(-0.82, 0.33), point(0, 0.71), point(0.82, 0.33)], [0.023, 0.13, 0.023])
    }
    g.gem(gold, at(9.63, 26.31, 17.41), 1.31, 1.36, 0.71)
    g.gem(0xbd1548, at(9.63, 26.31, 18.03), 0.76, 0.86, 0.51)
    for (let j = 0; j < 3; j++)
      g.lock(
        j % 2 ? gold : seam,
        [at(9.63, 25, 17.4), at(9.63 + j * 0.61, 20, 15.12), at(9.63 + j, 17 - j, 13.47)],
        [0.49, 0.41, 0.054]
      )
    return
  }
  // Folded yoke, bridging the sleeve head and the roll of the collar.
  g.lock(
    main,
    [at(8, 33, 6.51), at(12, 33.2, 5.1), at(16, 31.8, 2.1), at(20, 29, 0.41)],
    [4.58, 5.17, 6.53, 7.44],
    [0, 0, 1],
    1.27
  )
  const yoke = [at(9.7, 36.71, 8.36), at(14.41, 36.49, 6.51), at(18.71, 35.42, 5.48), at(20.31, 34.41, 4.36)]
  g.lock(seam, yoke, [0.34, 0.66, 0.54, 0.24])
  for (let i = 0; i < 7; i++) {
    const x = 10 + i * 1.38
    g.line(
      id === 1 ? 0xab895c : 0xedb69a,
      [at(x, 36.3 - i * 0.28, 8.33 - i * 0.55), at(x + 0.58, 36.24 - i * 0.28, 8.04 - i * 0.55)],
      0.091
    )
  }
  if (id === 7) {
    const lower = [at(10.43, 13, 16.17), at(12, 21, 16.72), at(13.9, 27, 15.23), at(14.5, 33.3, 12.71)]
    g.lock(accent, lower, [2.32, 2.84, 2.38, 2.47], [0, 0, 1], 0.43)
    for (const dir of sides)
      g.lock(
        gold,
        lower.map(([x, y, z]) => [x + dir * 1.82, y, z + 0.76]),
        [0.06, 0.091, 0.092, 0.06]
      )
    g.line(0x9a4f31, [at(11.25, 24.45, 17.47), at(14.93, 24.45, 16.66)], [0.53, 0.59])
    const buckle = [
      at(11.02, 26.13, 18.02),
      at(15.1, 26.05, 16.55),
      at(14.15, 21.42, 17.51),
      at(10.19, 21.42, 18.24),
      at(11.02, 26.13, 18.02),
    ]
    g.line(gold, buckle, 0.31)
    g.gem(silver, at(12.61, 23.2, 18.07), 0.51)
    return
  }
  if (id === 0 || id === 2 || id === 1) {
    const pocket = (x: number, y: number): V => at(13.31 + x, 14.14 + y, 14.23 - x * 0.64 - 0.038 * y * y)
    g.patch(id === 0 ? 0x781621 : id === 2 ? 0xdf601f : 0x323234, 10, 5, (u, v) => pocket(6 * u - 3, 6 * v - 3))
    g.line(seam, [pocket(-3, 1.11), pocket(-0.3, 0.51), pocket(3, 1.11)], 0.29)
    g.gem(id === 1 ? gold : silver, pocket(-0.06, 0.29), 0.39)
    for (let i = 0; i < 9; i++) {
      const x = -2.83 + 0.65 * i
      g.line(0xc19371, [pocket(x, -2.16), pocket(x + 0.27, -2.16)], 0.069)
    }
    if (s === (id === 2 ? -1 : 1)) pilot(g, id, at)
    else if (id === 0 || id === 1) {
      for (let i = 0; i < 3; i++)
        g.line(
          i === 1 ? black : seam,
          [at(10.36, 20 + i * 0.9, 16.63), at(13.11, 20.91 + i * 0.91, 15.35), at(16.61, 22.2 + i * 0.92, 12.61)],
          [0.27, 0.41, 0.22]
        )
    } else {
      for (let i = 0; i < 3; i++) g.gem(i % 2 ? gold : rose, at(11 + i * 1.63, 21.4 + i * 0.72, 15.81 - i * 0.99), 0.72)
    }
  }
  if (id === 6) {
    for (let j = 0; j < 3; j++) {
      const path: V[] = [
        at(9, 24 + j * 0.58, 16.07),
        at(11.8, 20.42 + j * 0.92, 15.89),
        at(15.73, 23 + j * 1.43, 12.63),
        at(18.1, 30 + j * 0.76, 9.34),
      ]
      g.lock(j === 1 ? silver : gold, path, [0.13, 0.14, 0.12, 0.17])
    }
  }
}

export function cuff(g: Pattern, id: number, s: number, w: number, main: number, seam: number) {
  // The cut of each sleeve wraps around the elbow and tapers at the wrist.
  const man = w > 1
  const p = (a: number, y: number, r: number): V => [s * Math.sin(a) * r * w, y, Math.cos(a) * r * w]
  if (!man) {
    for (let j = 0; j < 3; j++) {
      const y = -14.16 + j * 4.68
      const l = 0.47 * j
      g.lock(
        j === 1 ? seam : main,
        [
          p(-1.86, y + 1.51, 5.41 + l),
          p(-1, y, 5.94 + l),
          p(0.21, y + 0.84, 6.26 + l),
          p(1.13, y + 1.6, 6 + l),
          p(1.64, y + 0.26, 5.87 + l),
        ],
        [0.06, 0.58, 0.67, 0.91, 0.06],
        [0, 0, 1],
        0.7
      )
      g.lock(
        ink,
        [p(-1.32, y - 0.34, 5.91 + l), p(-0.18, y - 0.18, 6.02 + l), p(0.68, y + 0.96, 6.14 + l)],
        [0.013, 0.16, 0.012]
      )
    }
    for (let i = 0; i < 21; i++) {
      const a = (tau * i) / 21
      g.line(id === 2 ? 0x61243b : 0x1c1732, [p(a, -23, 4.41), p(a, -21.5, 4.91), p(a, -20, 5.42)], [0.071, 0.11, 0.08])
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const u = -0.66 + i * 0.73
      g.lock(
        0x8c4d46,
        [p(u - 0.32, -20, 3.98), p(u, -17, 4.33), p(u + 0.39, -13.7, 4.93), p(u + 0.45, -11.33, 5.21)],
        [0.012, 0.084, 0.093, 0.025]
      )
    }
    for (let i = 0; i < 14; i++) {
      const a = (tau * i) / 14
      g.line(0xe6be82, [p(a, -8.84, 7.38), p(a + 0.2, -8.84, 7.38)], 0.083)
    }
  }
}
