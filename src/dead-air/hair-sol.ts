import { thread } from './hair-contour'
import { flowing } from './hair-dynamics'
import { fibre } from './hair-lustre'
import type { Bone } from 'three'
import { Pattern, black, ink, pearl, sides, silver, steel, tau, type V } from './actors-mesh'
import { brush, front, hermite, moon } from './hair-cut'

const { sin, cos, max, PI } = Math

// Sol combs the sides upward past the temples into a steel cuff. Sweep
// one continuous shell into that knot, then lay the ridges on its surface.
export function sol(g: Pattern, hair: Bone) {
  const paint = brush(g, moon, hair)
  const [, shade, tone, light] = moon
  g.rim = 0.83
  function stroke(a: number, v: number, pad: number): V {
    const x = sin(a),
      z = cos(a),
      f = max(0, z),
      back = max(0, -z)
    const h = 15.01 + 7.82 * f ** 0.76 - 8.94 * back + 0.42 * cos(4 * a) + 0.14 * sin(16 * a)
    const rise = sin(v * PI * 0.741)
    const radius = 12.06 + 1.81 * rise - (7.64 + back * 2.7) * v ** 2.12 + pad
    const lift = h + (31.44 - h) * sin(v * PI * 0.638)
    return [
      x * radius - 1.42 * v,
      lift + f * 1.63 * rise - back * 3.23 * rise + pad * rise,
      z * (radius - 0.47 + v * 1.41) + 0.37 - 11 * v ** 1.41 + f * 1.41 * sin(v * PI),
    ]
  }
  g.patch(shade, 42, 12, (u, v) => stroke(tau * u, v, 0))
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24,
      k = sin(3.21 * i + 0.51)
    const theta = (u: number, v: number) =>
      a + (u - 0.5) * 0.284 + 0.55 * v + 0.113 * k * sin(v * PI) + 0.17 * sin(v * PI * 2)
    function point(u: number, v: number, offset = 0) {
      const h = sin(PI * v) ** 0.43
      const lift = 0.11 + 0.06 * h + (0.21 + 0.08 * k) * h * sin(u * PI)
      return stroke(theta(u, v), v, lift + offset)
    }
    g.patch(i % 5 ? tone : light, 5, 16, point, undefined, fibre(i, 0))
    // Twisted baby hairs soften the drawn-up nape and temples.
    for (const s of [-1, 1]) {
      g.patch(
        s < 0 ? shade : i % 3 ? tone : light,
        1,
        13,
        (u, v) => {
          const lift = 0.56 * sin(PI * v) ** 0.6
          const t = v * (0.46 + 0.33 * k * s)
          const x = 0.5 + s * (0.21 + 0.23 * sin(4 * t + k)) + (u - 0.5) * 0.11 * lift
          const [px, py, pz] = point(x, t, lift * (0.63 + 0.23 * k))
          const f = (1 - v) ** 4
          const d = 0.77 + 0.34 * k
          return [px + 0.58 * s * f, py - f * d * (0.81 - 0.54 * cos(a)), pz - 0.24 * f]
        },
        undefined,
        fibre(43 + s * i)
      )
    }
  }
  // A side part leaves room for the reflected signal above her visor.
  paint(
    [
      [3, 29.42, 6.12, 2],
      [2.77, 29.73, 9.21, 3.13],
      [2.26, 27.34, 12.42, 2.83],
      [-0.26, 25.44, 13.11, 1.81],
      [-1.24, 22.17, 13.2, 0.88],
      [-0.92, 19.41, 13.47, 0.05],
    ],
    front,
    2,
    0.56
  )
  paint(
    [
      [1.92, 27.38, 11.31, 0.91],
      [0.52, 25.39, 13.59, 1.23],
      [0.22, 23.44, 14.07, 0.95],
      [0.68, 21.32, 14.44, 0.65],
      [1.41, 19.26, 14.86, 0.29],
      [2.11, 18.55, 14.99, 0.01],
    ],
    front,
    3,
    0.44
  )
  paint(
    [
      [0.73, 27.16, 10.42, 0.56],
      [-1.72, 26.11, 13.14, 1.52],
      [-3.34, 23.73, 13.83, 0.77],
      [-3.09, 21.32, 13.47, 0.33],
      [-2.44, 19.11, 13.77, 0.01],
    ],
    front,
    3
  )
  paint(
    [
      [1, 27.74, 11.53, 0.81],
      [-3.72, 26.34, 13.61, 0.71],
      [-5.74, 23.37, 12.66, 0.47],
      [-5.38, 20.31, 12.59, 0.23],
      [-4.67, 18.6, 12.16, 0.02],
    ],
    front,
    2
  )
  paint(
    [
      [-1.27, 28.14, 10.64, 0.72],
      [-4.34, 25.77, 12.84, 0.92],
      [-5.23, 23.36, 12.96, 0.72],
      [-4.96, 21.34, 12.44, 0.19],
      [-4.22, 19.72, 12.32, 0.01],
    ],
    front,
    3
  )
  paint(
    [
      [3.16, 28.46, 10.42, 0.29],
      [2.03, 26.11, 13.14, 0.42],
      [1.48, 23.12, 13.73, 0.27],
      [2.41, 20.82, 14.39, 0.12],
      [3.23, 20.08, 14.17, 0.01],
    ],
    front,
    1
  )
  for (const s of sides) {
    const n: V = [s * 0.79, 0, 0.62]
    paint(
      [
        [s * 11.14, 26.24, 4.14, 1.89],
        [s * 12.89, 20.21, 5.17, 2.1],
        [s * 12.46, 15.46, 5.64, 1.26],
        [s * 11.23, 12.64, 5.73, 0.54],
        [s * 11.34, 10.32, 5.44, 0.01],
      ],
      n,
      2,
      0.51
    )
    paint(
      [
        [s * 12.48, 23.4, 6.21, 0.38],
        [s * 13.39, 19.62, 5.51, 0.64],
        [s * 13.11, 15.68, 5.44, 0.38],
        [s * 11.79, 12.61, 6.38, 0.05],
      ],
      n,
      3
    )
  }
  // A looped section follows the centreline of the tail, turning in the
  // plane of its arc. Strands leave the cuff together and gradually part.
  const spine = [
    [-2.4, 31, -10, 3.8],
    [-6, 37, -14, 5.1],
    [-13, 39, -16, 5.61],
    [-20, 34.41, -17, 6.34],
    [-22.61, 24, -17.61, 7.41],
    [-20.74, 13, -21, 7.31],
    [-24, 0.14, -24.83, 8.7],
    [-22, -14.53, -28, 8.1],
    [-16, -32, -32.4, 5.41],
  ]
  function along(v: number, j: number) {
    const f = Math.min(1, max(0, v)) * (spine.length - 1)
    const i = Math.min(spine.length - 2, Math.floor(f))
    return hermite(
      spine[max(0, i - 1)][j],
      spine[i][j],
      spine[i + 1][j],
      spine[Math.min(spine.length - 1, i + 2)][j],
      f - i
    )
  }
  const tied = (t: number): [Bone, number][] => {
    const w = 0.56 * t * t * (3 - 2 * t)
    const tip = w * max(0, t - 0.41) * 0.94
    return flowing(hair, w, tip, 0.86)
  }
  const tuft = (a: number, t: number, pad: number): V => {
    const dx = along(t + 0.021, 0) - along(t - 0.021, 0),
      dy = along(t + 0.021, 1) - along(t - 0.021, 1)
    const r = along(t, 3) + pad
    const x = (r * sin(a)) / Math.hypot(dx, dy)
    return [along(t, 0) - x * dy, along(t, 1) + x * dx, along(t, 2) + r * cos(a) * 0.89]
  }
  g.patch(
    shade,
    20,
    24,
    (u, v) => tuft(u * tau, v * 0.84, -0.63),
    (_, v) => tied(v * 0.84)
  )
  for (let i = 0; i < 14; i++) {
    const k = sin(i * 4.63 + 0.8),
      l = cos(i * 2.7 + 0.3)
    const length = 0.931 + 0.069 * k
    const point = (u: number, v: number, pad = 0): V => {
      const t = v * length
      const pinch = 1 - max(0, (v - 0.73) / 0.27) ** 2
      const a = (tau * (i + 0.73 * (u * 2 - 1) * pinch)) / 14 + 0.28 * sin(8 * t + i * 0.34) + 0.14 * l * sin(17 * t)
      return tuft(a, t, pinch * (0.29 + (0.81 + 0.24 * l) * sin(PI * u)) + 0.61 * k * t + pad)
    }
    const bind = (_: number, v: number) => tied(v * length)
    g.patch(i % 3 ? tone : light, 5, 28, point, bind, fibre(i + 27, 1))
    g.patch(shade, 2, 28, (u, v) => point(u, v, -0.94 * sin(PI * u)), bind, fibre(i + 27, 2))
  }
  for (let i = 0; i < 4; i++) {
    const u = i * 0.52
    paint(
      [
        [-2, 33, -11, 0.14],
        [-9, 40 + u, -13, 0.48],
        [-17 - u, 38, -13, 0.49],
        [-23 - u, 32, -14, 0.33],
        [-26 - u, 22, -16, 0.13],
        [-24, 16, -14, 0.01],
      ],
      front,
      3,
      0,
      0.44,
      0.92
    )
  }
  const silhouette = thread(g, hair, moon)
  for (const s of [-1, 1]) {
    const n: V = [s * 0.5, 0, -0.8]
    silhouette(
      2,
      [
        [s * 7, 22, -11, 0.14],
        [s * 11.54, 16, -9.43, 0.57],
        [s * 10.79, 11, -8.67, 0.43],
        [s * 9.34, 6.41, -9.81, 0.18],
        [s * 10.94, 3.54, -8.62, 0.01],
      ],
      n
    )
    silhouette(
      1,
      [
        [s * 9, 19, -9, 0.19],
        [s * 12.33, 14.63, -8.47, 0.24],
        [s * 11.71, 9.37, -7.2, 0.23],
        [s * 10.1, 7.44, -7.7, 0.12],
        [s * 10.17, 4.52, -8.67, 0.01],
      ],
      n
    )
  }
  // Two silver loops escape the steel tie. Their tails follow the mass
  // of the ponytail behind Sol's shoulder.
  for (const s of sides) {
    const t = s * 1.41
    silhouette(s < 0 ? 3 : 2, [
      [-4.41, 32.11, -9.68, 0.22],
      [-8.23, 40.46 + t, -9.41, 0.31],
      [-16.41, 41.71 + t, -10.65, 0.27],
      [-24.68, 34.41 + t, -12.4, 0.26],
      [-30.54, 27.41 + t, -16.34, 0.19],
      [-31.37, 19.73 + t, -19.42, 0.15],
      [-28.68, 14.41 + t, -20.47, 0.015],
    ])
    silhouette(s < 0 ? 1 : 3, [
      [-22, 18, -14.03, 0.19],
      [-21.54 + t, 12.44, -13.73, 0.43],
      [-24.38 + t, 4.28, -17.01, 0.36],
      [-24.16 + t, -7.34, -19.88, 0.27],
      [-20.78 + t, -18.42, -24.19, 0.17],
      [-17.91 + t, -29.3, -25.34, 0.02],
    ])
    silhouette(3, [
      [s * 9.41, 24.1, 6.3, 0.29],
      [s * 12.77, 21.41, 6.73, 0.31],
      [s * 13.47, 17.81, 6.08, 0.14],
      [s * 12.31, 14.03, 5.73, 0.08],
      [s * 12.44, 11.26, 6.61, 0.011],
    ])
  }
  g.rim = 1.48
  const cuff: V[] = [
    [-0.62, 28, -8.6],
    [-4.34, 34, -12.1],
  ]
  g.line(ink, cuff, 6.96, [0, 0, 1], 0.91, 22)
  for (let i = 0; i < 3; i++) {
    const t = i * 0.39 + 0.06
    const c = (v: number): V => [-0.62 - 3.72 * v, 28 + 6 * v, -8.6 - 3.5 * v]
    g.line(i === 1 ? steel : silver, [c(t), c(t + 0.081)], 7.11, [0, 0, 1], 0.91, 22)
  }
  g.line(
    black,
    [
      [-1.41, 34.41, -5.17],
      [-2.18, 35.67, -5.81],
    ],
    1.73,
    [0, 0, 1],
    1,
    10
  )
  g.gem(0x66cdfc, [-1.89, 35.18, -4.48], 1.16, 0.99, 0.96)
  g.gem(pearl, [-2.04, 35.62, -3.79], 0.33)
  g.rim = 1
}
