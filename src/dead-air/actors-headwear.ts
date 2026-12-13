import { Pattern, sides, ink, pearl, tau, type V } from './actors-mesh'
const brass = 0xe7a342
const { cos, sin } = Math

function dial(g: Pattern, x: number, y: number, z: number, r: number, side: number, close: boolean) {
  const base = (u: number, v: number, w: number): V => [x + side * w, y + v, z + u]
  g.rim = 0.36
  const n = close ? 24 : 8
  for (const [color, start, end, h, h2] of [
    [ink, 0, 1.34, r, r],
    [0x83624a, 1.34, 1.48, r, r - 0.16],
    [brass, 1.48, 1.73, r - 0.16, r - 0.46],
    [0x1d2b41, 1.73, 2, r - 0.44, r - 0.79],
    [0x233d55, 2, 2.02, r - 0.77, 0],
  ]) {
    g.patch(color, n, 1, (u, v) => {
      const a = tau * u
      return base((h + (h2 - h) * v) * sin(a), (h + (h2 - h) * v) * cos(a), start + (end - start) * v)
    })
  }
}
export function earpiece(g: Pattern, s: number, color: number, close: boolean) {
  g.rim = 0.45
  const p: V[] = [
    [s * 13.9, 8.49, 0.86],
    [s * 14.19, 16.38, 1.33],
    [s * 13.35, 22.17, 0.77],
    [s * 10.4, 28.92, -0.38],
    [s * 4.3, 31.45, -1.96],
  ]
  g.line(ink, p, [2.23, 2.11, 1.99, 1.62, 1.2], [s, 0, 0], 0.53)
  g.line(
    color,
    p.map(([x, y, z]) => [x + 0.87 * s, y + 0.4, z]),
    [0.82, 1.16, 1.01, 0.71, 0.23],
    [s, 0, 0],
    0.41
  )
  dial(g, s * 13.67, 12.62, 1.13, 4.59, s, close)
  dial(g, s * 15.61, 12.62, 1.13, 2.71, s, close)
  g.gem(0x70fff0, [s * 17.64, 12.63, 1.11], 0.34, 1.2, 1.2)
  if (close)
    for (let i = -1; i <= 1; i++)
      g.line(
        color,
        [
          [s * 16.1, 10.7 + i * 0.49, 3.54],
          [s * 15.61, 10.7 + i * 0.51, 4.84],
        ],
        0.13
      )
}

// Welders' filters: concentric rings on a short, tilted barrel. The
// stripes are reflections of the opposite windows on the curved glass.
export function filter(g: Pattern, close: boolean) {
  g.rim = 0.44
  for (const s of sides) {
    const origin = (x: number, y: number, z: number): V => [
      s * (7.13 + x * 0.977 + z * 0.213),
      25.42 + y * 0.986 + z * 0.14,
      11.38 + z * 0.968 - x * 0.21 - y * 0.142,
    ]
    const rim = (a: number, r: number, z: number) => origin(sin(a) * r, cos(a) * r * 0.937, z)
    const n = close ? 34 : 9
    const shell = (color: number, a: number, b: number, q: number, w: number) =>
      g.patch(color, n, 1, (u, v) => rim(tau * u, a + (b - a) * v, q + (w - q) * v))
    shell(0x071429, 4.89, 6.16, -3.12, 0.41)
    shell(0x2a3746, 6.17, 6.16, 0.41, 1.79)
    shell(brass, 6.18, 6.27, 1.72, 2.01)
    shell(0x744932, 6.27, 6.25, 2.01, 2.77)
    shell(0xe8a041, 6.27, 5.91, 2.77, 3.08)
    shell(ink, 5.91, 5.51, 3.08, 4.19)
    shell(0x32465b, 5.52, 5.09, 4.19, 4.24)
    shell(ink, 5.11, 4.8, 4.24, 3.84)
    const lens = (x: number, y: number, d = 0) => origin(x, y, 5.13 - 0.054 * (x * x + y * y) + d)
    const surface = (a: number, r: number, d = 0) => lens(sin(a) * r, cos(a) * r * 0.94, d)
    g.rim = 0.042
    g.patch(0x11283f, n, close ? 5 : 3, (u, v) => surface(u * tau, 4.96 * v))
    g.patch(0x12566d, (n / 2) | 0, 3, (u, v) => surface(-1.85 + u * 3.59, (0.1 + 0.9 * v) * 4.84, 0.065))
    g.patch(0x288e91, close ? 12 : 5, 2, (u, v) => surface(-1.31 + u * 1.67, (0.54 + 0.44 * v) * 4.84, 0.129))
    g.patch(0x58cbc0, close ? 9 : 4, 1, (u, v) => surface(-0.95 + u * 0.88, (0.83 + 0.14 * v) * 4.84, 0.164))
    g.gem(0xffefd7, lens(-s * 1.39, 1.89, 0.2), 0.55, 0.47, 0.12)
    g.gem(0x93d6c6, lens(-s * 2.39, 1.1, 0.23), 0.24, 0.23, 0.08)
    if (close) {
      g.rim = 0.19
      for (let i = 0; i < 14; i++) {
        const a = (tau * i) / 14
        g.line(0x433745, [rim(a, 6.29, 1.98), rim(a, 6.39, 2.47), rim(a, 6.23, 2.77)], 0.094)
      }
      g.line(
        0xffd07b,
        Array.from({ length: 11 }, (_, i) => rim(i * 0.11 - 0.85, 6.11, 3.128)),
        0.091
      )
    }
    g.rim = 0.37
    const band: V[] = [
      origin(4.81, 0.22, 0.46),
      [s * 14.28, 24.47, 6.37],
      [s * 15.29, 23.64, 1.47],
      [s * 14.81, 22.46, -5.37],
      [s * 10.58, 21.32, -11.33],
      [0, 20.84, -15.73],
    ]
    g.line(ink, band, 2.31, [s, 0, 0.03], 0.43, 7)
    g.line(
      0x2d6871,
      band.map(([x, y, z]) => [x + s * 0.83, y - 0.01, z]),
      0.54,
      [s, 0, 0],
      0.63
    )
    if (close) dial(g, s * 14.48, 24.09, 5.34, 2.03, s, close)
  }
  g.line(
    ink,
    [
      [-2.81, 25.39, 13.23],
      [-1.27, 26.99, 14.61],
      [0, 27.22, 14.92],
      [1.27, 26.99, 14.61],
      [2.81, 25.39, 13.23],
    ],
    1.07
  )
  g.line(
    brass,
    [
      [-2.31, 26.36, 14.66],
      [-0.91, 27.82, 15.46],
      [0.92, 27.82, 15.46],
      [2.31, 26.36, 14.66],
    ],
    0.29
  )
  for (let i = 0; i < 2; i++)
    g.line(
      0xff7840,
      [
        [9.28 + i * 0.38, 15.43 + 2.01 * i, 10.78],
        [11.68, 16.52 + 2.01 * i, 10.54],
        [14.41, 17.42 + 2.01 * i, 8.38],
        [15.48, 18.05 + 2.01 * i, 6.11],
      ],
      [0.17, 0.39, 0.39, 0.21]
    )
}
export function splice(g: Pattern) {
  g.rim = 0.58
  const p: V[] = [
    [-15.89, 17.31, 5.72],
    [-15.56, 20.16, 7.63],
    [-13.55, 24, 8.11],
    [-10.23, 27.6, 9.43],
  ]
  g.line(ink, p, 1.59, [-1, 0, 1], 0.53)
  g.line(
    brass,
    p.map(([x, y, z]) => [x - 0.31, y + 0.37, z + 0.61]),
    0.36
  )
  for (let i = 0; i < 3; i++) {
    const [x, y, z] = p[i]
    const star = (j: number): V => {
      const a = (tau * j) / 10,
        r = j % 2 ? 0.59 : 1.55
      return [x - 0.37 + sin(a) * r, y + 1.23 + cos(a) * r, z + 1.19 + sin(a) * r * 0.57]
    }
    for (let j = 0; j < 10; j++)
      g.panel(j % 2 ? 0xffbe53 : 0xffe6a8, star(j), star(j + 1), [x - 0.59, y + 1.29, z + 1.48])
  }
}

export function workHat(g: Pattern, id: number, style: string, close: boolean) {
  const captain = id === 0
  const knit = style === 'wool',
    hood = style === 'hood'
  const field = captain
    ? 0x39374a
    : id === 12
    ? 0x914322
    : id === 3
    ? 0x8c2734
    : id === 14
    ? 0x304364
    : id === 2
    ? 0x215059
    : id === 5
    ? 0x49365d
    : id === 9
    ? 0x283435
    : 0x523d58
  const stripe = captain
    ? brass
    : id === 3
    ? 0xfa945c
    : id === 14
    ? 0x7d9cae
    : id === 12
    ? 0xffb247
    : id === 2
    ? 0xbdba61
    : id === 5
    ? 0xc64e65
    : 0xc2adc7
  const n = close ? 32 : 12
  g.rim = 0.48
  if (hood) {
    const profile = [
      [0, 12.73, 10, -3],
      [6.36, 17.43, 16, -3],
      [13.17, 17.88, 16.7, -2.16],
      [23, 17.21, 17, -1],
      [30.4, 15.72, 16.43, 0],
      [34.26, 9.63, 11.66],
      [35.34, 0.73, 1],
    ]
    const p = (u: number, v: number): V => {
      const [h, x, z, d = 0] = profile[Math.round(6 * v)],
        a = u * tau
      return [
        sin(a) * x * (1 + 0.031 * sin(11 * a)),
        h + Math.pow(1 - v, 1.28) * 19.84 * Math.pow(Math.max(0, cos(a)), 1.18),
        z * cos(a) + d,
      ]
    }
    g.patch(field, n, 6, p)
    const seam = Array.from({ length: n + 1 }, (_, i): V => p(i / n, 0))
    g.line(ink, seam, 1.52)
    g.line(
      stripe,
      seam.map(([x, y, z]) => [x * 1.054, y - 0.21, z + 1.17]),
      0.46
    )
    for (const s of sides)
      g.line(
        field,
        [
          [s * 10.48, 1.11, 2],
          [s * 14.57, 6.16, 6.68],
          [s * 14.39, 16.31, 8.74],
          [s * 11.41, 23.18, 12.4],
          [s * 3.61, 25.16, 12.87],
        ],
        [2.17, 2.61, 2.71, 2.24, 1.01]
      )
    return
  }
  const w = captain ? 15.3 : 14.71
  g.loft(
    field,
    [
      [19.09, w, 14.9],
      [21.21, w + 0.08, 15.27],
      [24.46, w + 0.11, 15.42],
      [27.73, w + (captain ? 1.12 : -0.36), captain ? 16.27 : 14.16, -0.17],
      [30.26, captain ? 14.34 : 11.44, captain ? 14.31 : 11.21, -0.37],
      [32.12, 8.34, 7.77, -1.23],
      [33.1, 3.37, 3.71, -1.34],
    ],
    n
  )
  g.loft(
    knit ? stripe : 0x221b31,
    [
      [19.37, w + 0.51, 15.29],
      [20.33, w + 0.74, 15.95],
      [23.36, w + 0.64, 15.87],
      [24.33, w + 0.37, 15.23],
    ],
    n
  )
  if (knit) {
    if (close)
      for (let i = 0; i < 42; i++) {
        const a = (i * tau) / 42
        g.line(
          field,
          [
            [sin(a) * (w + 0.51), 19.6, 15.62 * cos(a)],
            [sin(a) * (w + 0.7), 22.38, 16.01 * cos(a)],
            [sin(a) * (w + 0.48), 24.38, 15.48 * cos(a)],
          ],
          0.16
        )
      }
    g.gem(field, [0, 33.7, -1.72], 4.7, 3.41, 4.47)
    g.gem(0x332333, [4.31, 21.58, 15.63], 2.96, 2.2, 0.51)
    g.gem(pearl, [4.31, 21.58, 16.19], 1.53, 0.39, 0.13)
    return
  }
  const guard = (u: number, v: number, drop = 0): V => {
    const a = (u - 0.5) * (id === 9 ? tau : Math.PI * 1.12),
      k = Math.max(0, cos(a))
    return [
      (w - 1 + v * (id === 9 ? 6.37 : 2.33)) * sin(a),
      19.77 + 0.53 * k - (0.42 + k * 1.06) * v + 0.54 * v * v + drop,
      (14.66 + v * 5.77) * cos(a) + 2.53 * k * v,
    ]
  }
  g.patch(ink, n, close ? 4 : 1, guard)
  g.patch(0x332235, n, close ? 4 : 1, (u, v) => guard(u, v, -0.72))
  g.patch(field, n, 1, (u, v) => guard(u, 1, -v * 0.72))
  g.line(
    stripe,
    Array.from({ length: n + 1 }, (_, i) => guard(i / n, 1, -0.15)),
    0.158
  )
  if (!captain) {
    g.gem(stripe, [0, 25.31, 15.78], 3.82, 2.16, 0.52)
    g.line(
      field,
      [
        [-1.41, 24.52, 16.41],
        [0.36, 26.41, 16.44],
        [1.28, 24.57, 16.41],
      ],
      0.47
    )
    return
  }
  for (const s of sides) {
    const wire = (t: number): V => [s * 15.83 * sin(t * 1.46), 21.33 + 1.69 * t * t, 16.57 * cos(t * 1.46)]
    g.line(
      brass,
      Array.from({ length: 14 }, (_, i) => wire(i / 13)),
      0.42
    )
    g.gem(brass, wire(1), 1.04)
    if (close)
      for (let j = 0; j < 15; j++) {
        const [x, y, z] = wire((j + 0.2) / 15)
        g.line(
          0xffdb8b,
          [
            [x, y - 0.31, z + 0.19],
            [x + 0.33 * s, y + 0.32, z + 0.41],
          ],
          0.103
        )
      }
  }
  const seal = (z: number, r: number, h: number) =>
    g.patch(h, n, 1, (u, v) => [sin(tau * u) * v * r, 25.47 + cos(tau * u) * v * r, z + 0.22 * (1 - v)])
  seal(16.19, 3.71, ink)
  seal(16.47, 3.3, brass)
  seal(16.66, 2.91, 0x263552)
  g.line(
    brass,
    [
      [-2.17, 25.48, 17.01],
      [-1.34, 24.44, 17.05],
      [0, 23.86, 17.09],
      [1.34, 24.44, 17.05],
      [2.17, 25.48, 17.01],
    ],
    0.29
  )
  g.line(
    brass,
    [
      [0, 24, 17.1],
      [0, 27.27, 17.01],
    ],
    0.28
  )
  g.line(
    brass,
    [
      [-1.37, 26.26, 17.04],
      [1.37, 26.26, 17.04],
    ],
    0.26
  )
}
