import type { Body } from './actors-motion'
import { cast } from './actors-head'
import { insigniaBack } from './actors-studio'
import { ink, black, pearl, sides, silver, steel, type Pattern, type V } from './actors-mesh'
import { clamp, mix, sample, signed, strip, stud, zipper } from './body-cut'

// Rest-space profiles of the actors, in cm relative to the lower rib pivot.
// Each waist, sternum and shoulder line is cut independently of the rig.
const jacket = [0xca2036, 0x53583d, 0xf5a01b, 0, 0, 0, 0x263eaf, 0xcb5d1c]
const inside = [0x691628, 0x292a21, 0x92401d, 0, 0, 0, 0x11163e, 0x83341e]
const shine = [0xff9581, 0x8e9264, 0xffed96, 0, 0, 0, 0x9cadff, 0xfb9e42]
const zipTint = [silver, steel, silver, 0, 0, 0, 0xc0cef1, 0x97633e]
type Cut = [height: number, halfWidth: number, front: number, back: number, opening: number]
function panels(id: number, s: number): Cut[] {
  if (id === 0)
    return [
      [4, 14.3, 11.3, 10.8, 1.3],
      [6.4, 14.7, 11.9, 11.3, 1.3],
      [8, 17.1, 13.4, 12.4, 1.65],
      [9.4, 17.33, 13.7, 12.8, 1.68],
      [11.3, 16.2, 12.76, 12.3, 1.82],
      [15.2, 17.65, 14.4, 12.6, 2.4],
      [16.4, 17.4, 14.2, 12.6, 2.6],
      [19.1, 18.3, 16.24, 13.3, 3.2],
      [23.6, 19.7, 17.45, 13.58, 4.6],
      [26.8, 20.54, 16.98, 13.78, 5.87],
      [31.1, 21.5, 15.88, 13.18, 7.26],
      [34.6, 22.69, 13.27, 12.91, 8.52],
      [37.9, 20.8, 9.21, 10.2, 9.1],
      [39.34, 14.3, 6.52, 8.2, 8.8],
    ]
  if (id === 1)
    return [
      [-7.3, 19.5, 13.2, 14.3, 3.8],
      [-4.7, 21.1, 14.7, 15.2, 3.6],
      [-1.3, 21.54, 15.1, 15.71, 3.1],
      [2.4, 20.16, 14.3, 14.6, 3.7],
      [4.4, 20.76, 14.6, 15.3, 4],
      [12.2, 21.6, 14.8, 15.8, 4.3],
      [19, 23.5, 16.28, 16.25, 4.8],
      [24.6, 25.9, 17.76, 16.63, 6.2],
      [31, 27.04, 17.11, 15.51, 9.1],
      [35, 27.9, 14.89, 13.86, 10.67],
      [39.1, 22.51, 11.87, 12.16, 12.22],
      [41.8, 15.1, 8.2, 9.1, 12.07],
    ]
  if (id === 2)
    return [
      [14.2, 16.17, 13.06, 11.18, 3.7],
      [15.42, 16.45, 13.27, 11.9, 3.99],
      [16.9, 17.91, 14.26, 12.67, 4.75],
      [18.39, 17.31, 14.26, 12.46, 5.45],
      [21.88, 18.43, 16.3, 12.53, 6.72],
      [25, 19.15, 16.29, 12.72, 7.88],
      [29.2, 19.5, 15.11, 12.67, 9.2],
      [33, 20.9, 13.24, 12.16, 10.4],
      [36.2, 21.89, 11.78, 10.5, 10.7],
      [38.1, 17.1, 8.3, 8.2, 9.55],
      [39.46, 11.12, 6.1, 7.3, 8.29],
    ].map(([y, w, z, d, x]) => [y, w, z, d, x + clamp((30 - y) / 11) * 2.12 * s])
  if (id === 6)
    return [
      [-2.4, 14.33, 11.13, 10.78, 0.44],
      [1.2, 13.23, 10.18, 10.13, 0.46],
      [5.4, 12.96, 9.88, 9.8, 0.47],
      [10.61, 13.83, 10.26, 10.32, 0.51],
      [15.32, 15.17, 12, 10.87, 0.55],
      [17.71, 15.78, 13.8, 11.21, 0.56],
      [21.19, 16.64, 15.53, 11.47, 0.56],
      [24.35, 17.54, 15.88, 11.74, 0.61],
      [27.9, 17.67, 14.5, 11.85, 2.7],
      [32.6, 18.7, 12.14, 11.13, 5.1],
      [36.4, 20.64, 9.32, 10.2, 6.46],
      [38.7, 14.3, 7.9, 7.95, 6.9],
    ]
  return [
    [-3.02, 18.7, 13.13, 13.94, 1.06],
    [-1.7, 19.9, 13.79, 14.86, 1.14],
    [4.1, 20.77, 14.16, 15.2, 1.16],
    [5.3, 20.21, 13.88, 14.67, 1.25],
    [10, 21.43, 14.83, 15.14, 1.54],
    [17.16, 23.13, 15.1, 15.51, 2.62],
    [23.68, 25.38, 16.98, 15.83, 4.27],
    [27.39, 26.06, 16.4, 15.47, 6.82],
    [32.72, 27.11, 15.67, 14.45, 9.88],
    [37.16, 26.83, 12.72, 12.9, 12.45],
    [39.6, 22.01, 10.2, 11.6, 12.27],
    [41.1, 16.46, 7.33, 8.18, 11.21],
  ]
}

function foundation(g: Pattern, id: number, body: Body) {
  const [skin, shade, , , , , , man] = cast[id]
  const tank = id === 8
  const w = man ? 1.27 : id === 2 ? 0.968 : 1,
    d = man ? 1.09 : 1
  const cross: Cut[] = [
    [-7.24, 14.7, 10.78, 10.57, 0],
    [-1.3, 13.23, 9.84, 9.4, 0],
    [4.13, 11.81, 9.21, 8.62, 0],
    [7.6, 12.02, 9.11, 8.88, 0],
    [12.41, 13.39, 9.76, 9.53, 0],
    [15.56, 14.32, 10.91, 9.88, 0],
    [18.83, 15.22, 12.85, 10.29, 0],
    [22.96, 16.28, 14.26, 10.72, 0],
    [25.18, 16.61, 14.07, 10.87, 0],
    [28.8, 16.27, 12.83, 10.7, 0],
    [32.52, 16.35, 11.03, 9.83, 0],
    [35.3, 17.96, 9.21, 8.72, 0],
    [37.27, 15.25, 7.3, 7.4, 0],
    [39.83, 8.31, 5.81, 6.9, 0],
  ]
  function profile(y: number, a: number, offset = 0): V {
    let j = 0
    while (j < cross.length - 2 && cross[j + 1][0] < y) j++
    const f = clamp((y - cross[j][0]) / (cross[j + 1][0] - cross[j][0]))
    const [, x, z, b] = sample(cross, (j + f) / (cross.length - 1))
    const sn = Math.sin(a),
      cs = Math.cos(a)
    const arc = man ? 0.83 : 0.92
    const point = signed(sn, arc)
    const pectoral =
      (man ? 0.61 : 1.04) *
      Math.max(0, 1 - ((y - 23) / 8) ** 2) *
      Math.max(0, 1 - ((Math.abs(point) - 0.47) * 2.1) ** 2)
    return [(x * w + offset) * point, y, (cs > 0 ? z * d + pectoral + offset : b * d + offset) * signed(cs, 0.83)]
  }
  // The sternum, two clavicles and throat are one surface. Above the
  // clavicle the neck gradually picks up the turn of the head. This avoids
  // a hard horizontal colour break where a separate neck would meet it.
  const n = man ? 1.49 : 1
  const throat: V[] = [
    [25.18, 0, 0],
    [28.8, 0, 0],
    [32.52, 0, 0],
    [35.3, 0, 0],
    [37.16, 12.41 * w, 8.32 * d],
    [39.34, 7.23 * n, 6.17 * n],
    [41.32, 6.04 * n, 6.18 * n],
    [44, 5.75 * n, 6.31 * n],
    [47.21, 5.84 * n, 6.34 * n],
    [50.12, 6.24 * n, 6.37 * n],
    [53, 6.28 * n, 5.54 * n],
  ]
  function neckAt(a: number, row: number, o = 0): V {
    const [y, rx, rz] = throat[row]
    if (row < 4) return profile(y, a, -0.32 + o)
    return [(rx + o) * Math.sin(a), y, (rz + o) * Math.cos(a) + (row === 4 ? 0.44 : 0.59)]
  }
  g.rim = man ? -4 : -3
  const neckRow = (v: number) => Math.round(v * (throat.length - 1))
  g.patch(
    skin,
    24,
    throat.length - 1,
    (u, v) => neckAt(u * Math.PI * 2, neckRow(v)),
    (_, v) => {
      const y = throat[neckRow(v)][0]
      const turn = clamp((y - 41.87) / 11.1) * 0.84
      return [
        [body.chest, 1 - turn],
        [body.head, turn],
      ]
    }
  )
  g.rim = 0.19
  for (const s of sides) {
    if (id === 2) g.patch(skin, 14, 4, (u, v) => profile(mix(-4.89, 9.7, v), u * s * Math.PI))
    const ridge = (a: number, y: number, o: number): V => {
      const h = clamp((y - 32.52) / 2.78)
      const [x0, , z0] = neckAt(a * s, 2)
      const [x1, , z1] = neckAt(a * s, 3)
      return [mix(x0, x1, h), y, mix(z0, z1, h) + o]
    }
    const key: V[] = [
      ridge(0.009, 33.05, 0.24),
      ridge(0.13, 33.82, 0.21),
      ridge(0.33, 34.94, 0.29),
      ridge(0.49, 35.27, 0.28),
    ]
    g.line(shade, key, [0.011, man ? 0.31 : 0.21, man ? 0.22 : 0.11, 0.01], [0, 0, 1], 0.46, 4)
    g.line(
      man ? 0xed986e : id === 6 ? 0xd27d59 : 0xffd5a5,
      [ridge(0.058, 33.67, 0.33), ridge(0.2, 34.69, 0.24), ridge(0.31, 35.29, 0.21)],
      [0.01, 0.14, 0.012],
      [0, 0, 1],
      0.33,
      4
    )
    if (man && s === 1)
      g.line(
        shade,
        [ridge(0.053, 33.42, 0.24), ridge(0.037, 32.59, 0.23), ridge(-0.027, 32.13, 0.39)],
        [0.018, 0.23, 0.012],
        [0, 0, 1],
        0.31,
        4
      )
  }
  if (id === 8) {
    g.rim = 1.48
    const frame = (u: number, v: number, pad: number): V => {
      const a = u * 2 * Math.PI
      const r = mix(7.23, 6.21, v) + pad
      return [Math.sin(a) * r, 40.31 + v * 3.48, Math.cos(a) * (r * 0.42 + 3.89 + pad * 0.56) + 0.59]
    }
    g.patch(ink, 24, 2, (u, v) => frame(u, v, 0))
    for (let j = 0; j < 24; j++) {
      const c = [0x302a41, silver, pearl, steel, ink, silver, 0x443f5a, steel][j % 8]
      g.patch(c, 1, 1, (u, v) => frame((j + u) / 24, 0.062 + v * 0.85, 0.09))
    }
    for (const v of [0.04, 0.94]) g.patch(silver, 24, 1, (u, t) => frame(u, v + 0.029 * t, 0.17))
  }
  if (id === 2 || id === 6) {
    g.rim = 1.2
    for (const s of sides)
      g.line(
        silver,
        [
          [s * 6.86, 39.46, 4.43],
          [s * 6.67, 36.69, 7.54],
          [s * 4.8, 34.56, 9.61],
          [s * 2.7, 32.66, 11.06],
          [0, 31.34, 11.62],
        ],
        0.16,
        [0, 0, 1],
        1,
        5
      )
    g.gem(ink, [0, 30.72, 12], 0.89, 1.18, 0.4)
    g.gem(cast[id][6], [0, 30.66, 12.21], 0.57, 0.82, 0.39)
  }
  g.rim = 0.71
  function neck(u: number) {
    const opening = man ? (id === 7 ? 8 : 4) : tank ? 6.6 : id === 2 ? 5 : 3.74
    return 33.25 - (opening + 0.75) * Math.max(0, Math.cos(u * Math.PI)) ** 2.5
  }
  for (const s of sides) {
    const shift = id === 2 ? 7.46 : tank ? -0.04 : id === 6 ? -1.31 : -5.41
    const front = (u: number, t: number, o = 0) => profile(mix(shift, neck(u), t), s * u * Math.PI, 0.26 + o)
    g.patch(id === 1 ? 0x292433 : tank ? 0x18172d : black, tank ? 17 : 12, 10, (u, v) => front(u, v))
    g.patch(ink, 12, 1, (u, v) => front(u, 0.969 + v * 0.046, 0.13))
    if (id === 2) g.patch(ink, 14, 1, (u, v) => front(u, 0.049 * v, 0.15))
    if (tank) {
      const strap: V[] = [
        [s * 9.39, 28, 12.82],
        [s * 10.88, 31.89, 10.78],
        [s * 11.54, 34.8, 8.91],
        [s * 12.01, 37.4, 5.66],
        [s * 12.4, 38.17, -0.89],
        [s * 12.12, 36.16, -5.66],
        [s * 9.33, 31.86, -9.41],
      ]
      const outer = strap.map(([x, y, z]): V => [x + 3.26 * s, y - 1.11, z * 0.87])
      strip(g, ink, strap, outer, [s * 0.44, 0.24, 0.2])
      g.line(0x413b5d, strap, 0.31)
      g.line(ink, outer, 0.28)
      g.line(0xcbbad5, [strap[1], strap[2], strap[3]], [0.16, 0.33, 0.06])

      const y = s === 1 ? 8.3 : 12.4
      g.line(
        ink,
        [profile(y - 2.4, 1.11 * s, 0.65), profile(y, 0.71 * s, 0.68), profile(y + 2, 0.36 * s, 0.58)],
        [0.03, 0.39, 0.01]
      )
      g.line(
        0x413856,
        [profile(y - 3, 0.98 * s, 0.58), profile(y - 1.13, 0.68 * s, 0.69), profile(y + 1, 0.47 * s, 0.62)],
        [0.03, 0.16, 0.01]
      )
      g.line(
        0xaaa4ba,
        [profile(27, 0.73 * s, 0.63), profile(25, 0.69 * s, 0.61), profile(23.61, 0.63 * s, 0.72)],
        [0.01, 0.22, 0.02]
      )
      if (s < 0) stud(g, ...profile(30.42, 0.691 * s, 0.67), 0.81, 0xd22955)
    }
  }
}

function collar(g: Pattern, id: number, s: number) {
  const lining = inside[id],
    color = jacket[id],
    gloss = shine[id]
  const p = (x: number, y: number, z: number): V => [s * x, y, z]
  // Vega wears a rolled and buckled leather collar. Sol's is stiff and
  // straight-edged. Ruslan's storm flap has an independent canvas lining.
  if (id === 0 || id === 1 || id === 6) {
    const field = id === 1,
      patent = id === 6
    const base = field
      ? [
          p(10, 32.2, 14.4),
          p(14.5, 32.9, 12.6),
          p(17.5, 35.46, 6.34),
          p(18.4, 35, -1),
          p(16.16, 34, -8.4),
          p(10.3, 34.8, -12.4),
          p(0, 34.3, -13.8),
        ]
      : patent
      ? [
          p(6.32, 36.2, 10.6),
          p(9.3, 36.1, 8.3),
          p(10.83, 36.3, 4.77),
          p(11.9, 36.6, -0.6),
          p(10.1, 35.21, -6.7),
          p(7.13, 35, -8.9),
          p(0, 35, -10.7),
        ]
      : [
          p(7.8, 33.7, 13.2),
          p(11.37, 34.34, 11.8),
          p(13.71, 33.68, 6.91),
          p(14.7, 35.7, -0.81),
          p(12.74, 35.1, -8.51),
          p(7.25, 34.27, -11.43),
          p(0, 34.12, -12.6),
        ]
    const top = field
      ? [
          p(12.56, 44.3, 12.76),
          p(17.3, 46.6, 9.6),
          p(20.3, 49.19, 4.4),
          p(21.3, 51.57, -1.7),
          p(18.7, 53.35, -10),
          p(11.91, 53.74, -15.08),
          p(0, 54.15, -16.46),
        ]
      : patent
      ? [
          p(7.42, 44.63, 10.7),
          p(10.93, 45.37, 8.36),
          p(13.36, 46.31, 4.2),
          p(14.93, 46.7, -0.66),
          p(12.63, 46.53, -6.73),
          p(7.7, 46.5, -11),
          p(0, 46.35, -12.77),
        ]
      : [
          p(10, 43.23, 12.56),
          p(13.28, 44.57, 10.71),
          p(15.85, 46.51, 6.53),
          p(16.57, 47.78, -1.4),
          p(14.39, 48.26, -9.21),
          p(9.88, 48.7, -13.22),
          p(0, 49.07, -14.72),
        ]
    if (id === 0 && s === -1) {
      top[0] = p(14.4, 40.53, 13.27)
      top[1] = p(16.5, 42.33, 9.1)
      top[2] = p(17.67, 45.13, 5.71)
    }
    if (id === 1) {
      top[0] = p(s === 1 ? 11.33 : 12.74, s === 1 ? 46.83 : 43.94, 14)
      top[1] = p(16.85, 47.51, 9.63)
      top[2] = p(21.3, 48.74, 4.4)
    }
    const clip = top.map(([x, y, z]): V => [x * 0.89, y - 0.12, z * 0.86])
    strip(g, lining, clip, base, [s * -0.26, -0.62, -0.21])
    g.patch(lining, 6, 2, (u, v) => {
      const [x, y, z] = sample(base, u)
      return [x * (1 - 0.64 * v), y - 1.6 * v, z * (1 - 0.51 * v)]
    })
    strip(g, color, clip, top, [s * 0.04, 0.32, 0.1])
    const outside = strip(g, color, base, top, [s * (field && !g.pilot ? 1.5 : 0.65), 0.37, 0.46])
    if (g.pilot && field) {
      g.line(
        inside[id],
        [p(0.25, 34.21, -14.42), p(0.25, 43.56, -15.5), p(0.25, 53.79, -16.72)],
        1.26,
        [0, 0, 1],
        0.64,
        4
      )
      g.line(0x958853, [p(0, 51.58, -16.86), p(10, 51.39, -15.94), p(17.91, 51.06, -11.82)], [0.48, 0.67, 0.34])
      g.line(0x33352d, [p(4, 44.06, -15.67), p(12, 46.79, -14.32), p(16.58, 49.34, -12.34)], [0.19, 1.19, 0.13])
    }
    g.line(gloss, top, field ? 0.34 : 0.24)
    g.line(lining, base, 0.46)
    g.line(ink, [base[0], top[0], clip[0]], field ? 0.52 : 0.35)
    if (field) {
      const lapel = strip(
        g,
        0x616448,
        [p(6.51, 24.15, 17.4), base[0], p(14, 35.62, 13.14)],
        [p(6.51, 24.15, 17.4), p(9.54, 30.18, 17.06), p(15.87, 31.2, 15.7)],
        [s * 0.41, 0.11, 0.73]
      )
      g.line(lining, [lapel(1, 0), lapel(1, 0.49), lapel(1, 1)], [0.25, 0.48, 0.53])
    }
    if (!field) {
      zipper(g, [base[0], top[0]], s)
      if (id === 0) {
        const edge = p(16.06, s === 1 ? 36.07 : 34.79, 11.93)
        const lapel = strip(
          g,
          0xb51b32,
          [p(6.88, 30.66, 15.77), base[0], top[0]],
          [p(6.88, 30.66, 15.77), edge, top[1]],
          [s * 0.73, 0.43, 1.56]
        )
        g.line(shine[id], [lapel(0.91, 0.03), lapel(0.95, 0.5), lapel(0.96, 0.95)], [0.035, 0.34, 0.12])
        g.line(lining, [lapel(0.99, 0.52), lapel(1, 0.75), lapel(1, 0.96)], [0.21, 0.51, 0.041])
        const [u, v, w] = lapel(0.55, 0.41)
        stud(g, u, v, w + 0.38, 1.11)
      }
      const [x, y, z] = outside(0.57, 0.135)
      if (patent) stud(g, x, y, z + 0.36, 1.02)
      g.panel(
        lining,
        outside(0.02, 0.16),
        outside(0.77, 0.27),
        outside(0.31, 0.29),
        outside(0.99, 0.48),
        outside(0.15, 0.43)
      )
      g.line(gloss, [outside(0.04, 0.04), outside(0.07, 0.22), outside(0.15, 0.56)], [0.03, 0.46, 0.05])
    } else {
      for (let j = 0; j < 4; j++) {
        const t = 0.027 + j * 0.132
        const pos = (u: number, v: number): V => {
          const [x, y, z] = outside(u, v)
          return [x + s * 0.2, y, z + 0.17]
        }
        g.panel(lining, pos(0.04, t), pos(0.24, t + 0.042), pos(0.89, t + 0.091), pos(0.48, t + 0.103))
        g.line(gloss, [pos(0.05, t + 0.08), pos(0.46, t + 0.1), pos(0.76, t + 0.15)], [0.01, 0.26, 0.02])
      }
    }
  } else {
    const orange = id === 7
    const a = orange
      ? [
          p(10.4, 34.48, 14.6),
          p(13.4, 38.18, 9.61),
          p(14.51, 40.5, 3.4),
          p(13.02, 42.5, -6.27),
          p(9.18, 43.1, -10.1),
          p(0, 43.52, -12.8),
        ]
      : [
          p(9.6, 34.21, 11.72),
          p(9.65, 36.43, 9.33),
          p(9.86, 38.65, 4.08),
          p(10.15, 40.44, -4.88),
          p(7.5, 41.28, -8.12),
          p(0, 42.14, -9.71),
        ]
    const b = orange
      ? [
          p(22.7, 30.74, 14.45),
          p(20.65, 35.2, 10.2),
          p(19.72, 37.42, 4.28),
          p(18.52, 35.36, -7.3),
          p(12, 34.93, -11.23),
          p(0, 34.56, -14.43),
        ]
      : [
          p(19.86, 31.27, 10.38),
          p(16.83, 35.24, 9.4),
          p(15.56, 37.42, 3.18),
          p(14.35, 35.27, -6.5),
          p(9.1, 35.11, -9.98),
          p(0, 34.6, -11.59),
        ]
    strip(g, lining, a, b, [0, -0.17, -0.4])
    const roll = strip(g, color, a, b, [0, 0.77, 0.71])
    g.line(inside[id], b, 0.46)
    g.line(shine[id], a, 0.34)
    g.line(gloss, [roll(0.01, 0.01), roll(0.44, 0.008), roll(0.97, 0.02)], [0.17, 0.48, 0.06])
    if (!orange) stud(g, ...p(16.35, 33.1, 11.06), 0.87)
    g.panel(lining, a[0], b[0], p(14.16, 29, 11.9))
  }
}

export function outer(g: Pattern, id: number, body: Body) {
  foundation(g, id, body)
  if (id === 8) return
  const [, , , , , , glow] = cast[id]
  const yoke = jacket[id],
    lining = inside[id],
    gleam = shine[id]
  for (const s of sides) {
    const cut = panels(id, s)
    const p = (x: number, y: number, z: number): V => [x * s, y, z]
    const point = (u: number, t: number, o = 0): V => {
      const [y, rx, f, b, edge] = sample(cut, t)
      const a = Math.asin((edge / rx) ** (1 / 0.88))
      const turn = mix(a, Math.PI, u)
      const sn = signed(Math.sin(turn), 0.88),
        cs = Math.cos(turn)
      const arc = cs >= 0 ? (id === 6 ? 0.81 : 0.68) : 0.68
      const fold = clamp((23 - y) / 14) * Math.sin(turn * 4.6 + s * y * 0.29) * sn * 0.55
      const tilt = id === 2 ? -0.83 * s : 0
      return p(
        (rx + o + fold) * sn,
        y + (tilt + fold) * Math.max(0, cs),
        ((cs >= 0 ? f : b) + o + fold) * signed(cs, arc)
      )
    }
    g.rim = g.pilot && id !== 1 ? 0.392 : id === 1 ? 0.4 : id === 7 ? 0.64 : 1
    g.patch(yoke, 16, cut.length - 1, (u, v) => point(u, v))
    if (g.pilot) g.rim = id === 1 ? 0.4 : 1
    // Return the fabric into the lining at each opening and connect the
    // yoke right across the clavicle. No open edge into the chest in profile.
    g.patch(lining, 1, cut.length - 1, (u, v) => {
      const [x, y, z] = point(0, v)
      return [x + s * 1.47 * u, y, z - u * 4.6]
    })
    g.patch(lining, 16, 1, (u, v) => {
      const [x, y, z] = point(u, 0)
      return [x * (1 - 0.22 * v), y + 0.34 * v, z * (1 - 0.29 * v)]
    })
    g.patch(yoke, 16, 1, (u, v) => {
      const [x, y, z] = point(u, 1)
      return [x * (1 - 0.19 * v), y - 4.19 * v, z * (1 - 0.41 * v)]
    })
    const edge = cut.map((_, i) => point(0, i / (cut.length - 1), 0.18))
    const hem = Array.from({ length: 17 }, (_, j) => point(j / 16, 0, 0.04))
    g.line(lining, hem, 0.57, [0, 0, 1], 1, 4)
    if (id === 0 || id === 6) {
      g.patch(id === 0 ? 0x6a1a31 : 0x171b48, 16, 1, (u, v) => point(u, v / (cut.length - 1), 0.13))
      g.line(id === 0 ? 0xad2841 : 0x628af1, hem, 0.24, [0, 0, 1], 1, 4)
    }
    if (id === 0) zipper(g, [...edge.slice(0, -2), p(7.84, 33.71, 13.21)], s)
    else if (id === 6) zipper(g, [...edge.slice(0, -2), p(6.32, 36.2, 10.6)], s, zipTint[id])
    else if (id === 2) zipper(g, edge.slice(0, -2), s, zipTint[id])
    else {
      g.line(lining, edge, 0.74)
      g.line(
        gleam,
        edge.map(([x, y, z]): V => [x + s * 0.52, y, z + 0.34]),
        0.24
      )
    }
    collar(g, id, s)
    if (id === 2) {
      const lapel = strip(
        g,
        0xffb120,
        [point(0, 0.12, 0.43), point(0, 0.55, 0.44), p(10.02, 34.56, 12.49)],
        [point(0, 0.12, 0.41), p(18.89, 28.28, 13.41), p(12.89, 32.91, 12.55)],
        [s * 0.13, 0.42, 1.26]
      )
      const [x, y, z] = lapel(0.77, 0.53)
      stud(g, x, y, z + 0.52, 1.04)
      g.line(gleam, [lapel(0.04, 0.03), lapel(0.99, 0.5), lapel(0.96, 0.95)], [0.13, 0.42, 0.18])
      g.line(ink, [lapel(0, 0), lapel(0.97, 0.51), lapel(0.94, 1)], [0.19, 0.25, 0.12])
    }
    if (id === 0 || id === 2) {
      const crop = id === 2
      // Place the original courier insignia directly on the fitted back.
      if (s === 1)
        g.stamp(
          crop ? 1 : 0,
          (u, v) => {
            const x = (0.5 - u) * (crop ? 23.6 : 24.51)
            const t = mix(crop ? 0.68 : 0.78, crop ? 0.15 : 0.19, v)
            const [y, rx, , b] = sample(cut, t)
            return [x, y, -b * (1 - (Math.abs(x) / rx) ** (2 / 0.88)) ** 0.34 - 0.44]
          },
          12,
          8
        )
      const seam = (u: number) => point(u, crop ? 0.71 : 0.8, 0.42)
      g.line(ink, [seam(0.61), seam(0.69), seam(0.81), seam(0.93), seam(1)], 0.61)
      g.line(gleam, [seam(0.64), seam(0.74), seam(0.91), seam(1)], 0.23)
      const tip = crop ? 0.15 : 0.19
      const dart = (u: number, v: number, o = 0.39) => point(u, v, o)
      g.line(lining, [dart(0.72, tip), dart(0.69, 0.46), dart(0.65, 0.73)], [0.12, 0.74, 0.36])
      g.line(gleam, [dart(0.76, tip - 0.041), dart(0.71, 0.34), dart(0.697, 0.49)], [0.03, 0.34, 0.02])
    }
    if (g.pilot && id !== 1) {
      // The lacquered yoke and piping follow the full arc over both blades.
      const blaze = id === 0 ? 0xffbe76 : 0xfff6d2
      const crop = id === 2
      const stripe = (color: number, from: number, to: number, a: number, b: number, w: number, offset: number) => {
        g.patch(color, 8, 1, (u, v) =>
          point(mix(from, to, u), a + (b - a) * u + Math.sin(u * Math.PI) * 0.022 + v * w, offset)
        )
      }
      stripe(ink, 0.55, 0.88, crop ? 0.71 : 0.78, crop ? 0.76 : 0.81, 0.072, 0.59)
      stripe(blaze, 0.58, 0.87, crop ? 0.735 : 0.799, crop ? 0.78 : 0.83, 0.032, 0.71)
      stripe(lining, 0.58, 0.746, crop ? 0.27 : 0.22, crop ? 0.33 : 0.304, 0.064, 0.65)
      for (let j = 0; j < 3; j++) {
        const a = 0.601 + j * 0.034
        stripe(
          blaze,
          a,
          a + 0.015,
          crop ? 0.356 - j * 0.007 : 0.318 - j * 0.011,
          crop ? 0.4 - j * 0.007 : 0.354 - j * 0.011,
          0.086,
          0.81
        )
      }
    }
    if (id === 7) {
      // Grom keeps his rescue overalls after leaving the harbour workshops.
      // A stitched yoke follows the shoulder line and a canvas brace runs
      // diagonally from the right shoulder to the opposite belt loop.
      const bar = (u: number, v: number, o = 0.49) => point(u, v, o)
      g.line(0x84311d, [bar(0.58, 0.68), bar(0.72, 0.72), bar(0.84, 0.68), bar(1, 0.64)], [0.08, 0.41, 0.42, 0.49])
      g.line(gleam, [bar(0.62, 0.705), bar(0.74, 0.725), bar(0.86, 0.696), bar(1, 0.66)], [0.09, 0.21, 0.23, 0.24])
      if (s === 1) {
        g.line(
          0x32283e,
          [p(15.76, 34.2, -11.12), p(14.03, 29.52, -13.93), p(4.1, 17.29, -16.11), p(-13.7, -1.69, -13.84)],
          [1.76, 2.1, 2.12, 1.91],
          [0, 0, 1],
          0.33
        )
        g.line(steel, [p(10, 27.3, -15.04), p(14.28, 24.38, -15.61)], 0.51)
      }
    }
    if (id === 1 || id === 7) {
      const left = id === 1 && s === -1
      const path: V[] =
        id === 1
          ? [
              p(11.2, -4.04, 13.8),
              p(12.8, 12.1, 15.39),
              p(15.17, 23, 17.62),
              p(17.35, 32.2, 15.12),
              p(19.32, 39.86, 7.74),
              p(18.71, 41.3, -4.6),
              p(11.8, 32, -14.2),
            ]
          : [
              p(12.1, 1.73, 14.01),
              p(14.26, 12.4, 13.79),
              p(15.86, 21.1, 15.99),
              p(17.8, 29.52, 15.07),
              p(19.98, 34.35, 9.45),
              p(19.42, 38.22, 1.7),
              p(15.75, 34.64, -11.38),
            ]
      if (id === 1 || s === 1) {
        const width = left ? 2.54 : id === 1 ? 1.95 : 1.56
        g.line(ink, path, width + 0.32, [0, 0, 1], 0.39, 8)
        g.line(
          left ? 0x463943 : black,
          path.map(([x, y, z]): V => [x, y, z + 0.52]),
          width,
          [0, 0, 1],
          0.43,
          8
        )
        for (const i of [1, 2]) {
          const [x, y, z] = path[i]
          for (const y1 of [0, 2.41])
            g.line(
              steel,
              [
                [x - width, y + y1, z + 1.48],
                [x + width, y + y1, z + 1.48],
              ],
              0.47
            )
        }
      } else {
        const pocket = [p(6.9, 23.4, 16.81), p(11.33, 22.24, 16.73), p(17.41, 23.72, 15.98)]
        g.line(lining, pocket, 0.69)
        stud(g, ...p(10.88, 21.3, 16.97), 0.88, steel)
      }
    }
    if (id === 6) {
      const front = [
        point(0.21, 0.02, 0.28),
        point(0.17, 0.18, 0.24),
        point(0.23, 0.41, 0.32),
        point(0.28, 0.65, 0.38),
        point(0.24, 0.91, 0.39),
      ]
      g.line(0x10173e, front, [0.29, 0.62, 0.44, 0.27, 0.12])
      g.line(gleam, [point(0.16, 0.18, 0.42), point(0.19, 0.42, 0.54), point(0.22, 0.62, 0.41)], [0.05, 0.46, 0.13])
      const aero = [
        point(0.72, 0.15, 0.33),
        point(0.74, 0.53, 0.44),
        point(0.78, 0.68, 0.34),
        point(0.83, 0.79, 0.51),
        point(0.97, 0.88, 0.36),
      ]
      g.line(ink, aero, 1.23)
      g.line(glow, aero, [0.06, 0.34, 0.55, 0.43, 0.09])
    }
    // Crease shadows and wedge-shaped hot spots track the actual surface.
    const row = id === 2 ? 0.28 : id === 6 ? 0.37 : 0.36
    const w = (u: number, v: number, o = 0.46) => point(u, v, o)
    if (id !== 6) {
      g.line(lining, [w(0.26, row + 0.17), w(0.16, row + 0.075), w(0.044, row)], [0.03, 0.79, 0.06])
      g.line(gleam, [w(0.26, row + 0.12), w(0.14, row + 0.044), w(0.058, row - 0.026)], [0.08, 0.38, 0.04])
      g.line(lining, [w(0.32, row + 0.18), w(0.269, row + 0.058), w(0.074, row - 0.085)], [0.07, 0.75, 0.03])
    }
    if (id === 0 || id === 6) {
      // Broad interrupted reflections across the folds of glazed fabric.
      const muted = id === 0 ? 0xf33844 : 0x435ed1
      const hot = id === 0 ? 0xff796f : 0x95baff
      const light = id === 6 ? 0.69 : 0.66
      const blade = (color: number, curve: V[], o = 0.55) => {
        g.patch(color, 1, curve.length - 1, (u, v) => {
          const [a, t, width] = sample(curve, v)
          return point(a + width * (2 * u - 1), t, o)
        })
      }
      blade(muted, [
        [0.068, light - 0.22, 0.002],
        [0.105, light - 0.12, 0.022],
        [0.149, light - 0.03, 0.021],
        [0.231, light + 0.024, 0.003],
      ])
      blade(
        hot,
        [
          [0.096, light - 0.15, 0.001],
          [0.12, light - 0.093, 0.012],
          [0.153, light - 0.044, 0.002],
        ],
        0.76
      )
      blade(muted, [
        [0.157, 0.755, 0.001],
        [0.17, 0.791, 0.028],
        [0.221, 0.827, 0.041],
        [0.275, 0.871, 0.009],
      ])
      blade(
        hot,
        [
          [0.15, 0.783, 0.002],
          [0.177, 0.815, 0.017],
          [0.243, 0.85, 0.006],
        ],
        0.74
      )
      blade(lining, [
        [0.245, 0.49, 0.001],
        [0.261, 0.603, 0.012],
        [0.303, 0.743, 0.002],
      ])
    }
    if (id === 0) {
      const q = w(0.142, 0.655, 0.64)
      g.line(ink, [w(0.05, 0.598, 0.57), q, w(0.23, 0.72, 0.74)], 0.53)
      g.line(silver, [w(0.05, 0.591, 0.84), w(0.13, 0.637, 0.94), w(0.21, 0.692, 0.76)], 0.21)
      if (s < 0) {
        const [x, y, z] = w(0.197, 0.742, 1.12)
        stud(g, x, y, z, 1.22, glow)
      }
    }
  }
  if (id === 1) insigniaBack(g, id)
  if (id === 6) {
    g.gem(steel, [0, 24.47, 16.14], 0.82, 1, 0.43)
    g.line(
      silver,
      [
        [0, 24.76, 16.23],
        [0.41, 22.17, 16.71],
        [0.38, 20.82, 16.2],
      ],
      0.49
    )
  }
  g.rim = 1
}
