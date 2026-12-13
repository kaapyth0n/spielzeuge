import type { Bone } from 'three'
import { Pattern, black, ink, pearl, sides, silver, steel, tau, type V } from './actors-mesh'
import { brush, front, hermite, moon } from './hair-cut'

const { sin, cos, max, PI } = Math

// Sol combs the sides upward past the temples into a steel cuff. Sweep
// one continuous shell into that knot, then lay the ridges on its surface.
export function sol(g: Pattern, hair: Bone) {
  const paint = brush(g, moon, hair)
  const [line, shade, tone, light, flash] = moon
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
    g.patch(i % 5 ? tone : light, 5, 12, point)
    g.patch(i % 5 === 0 ? line : shade, 1, 7, (u, v) => point(u * 0.055 + 0.02, 0.09 + v * 0.78, 0.054))
    g.patch(light, 1, 7, (u, v) => point(0.33 + (u - 0.46) * 0.26 * sin(v * PI), v * 0.72 + 0.04, 0.121))
    g.patch(flash, 1, 4, (u, v) => point(0.47 + (u - 0.56) * 0.21 * sin(v * PI), v * 0.21 + 0.21 + 0.045 * k, 0.137))
    if (i % 3 === 0) {
      g.patch(i % 4 ? light : shade, 1, 5, (u, v) => {
        const q = a + sin(v * 2.6) * 0.18
        return stroke(q + 0.09 * (u - 0.5) * sin(v * PI), v * 0.29, 0.21 + sin(v * 2.34) * 0.37)
      })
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
  const head = hair.parent as Bone,
    ends = hair.children[0] as Bone
  const tied = (t: number): [Bone, number][] => {
    const w = 0.48 * t * t * (3 - 2 * t)
    const tip = w * max(0, t - 0.41) * 0.94
    return [
      [head, 1 - w],
      [hair, w - tip],
      [ends, tip],
    ]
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
    g.patch(i % 3 ? tone : light, 5, 28, point, bind)
    g.patch(shade, 2, 28, (u, v) => point(u, v, -0.94 * sin(PI * u)), bind)
    g.patch(shade, 1, 18, (u, v) => point(0.14 + u * 0.094 * sin(PI * v), v, 0.083), bind)
    g.patch(
      flash,
      1,
      9,
      (u, v) => point(0.33 + (u - 0.5) * 0.24 * sin(v * PI), 0.23 + v * 0.39, 0.068),
      (_, v) => tied((0.23 + 0.39 * v) * length)
    )
    g.patch(
      i % 3 ? light : shade,
      1,
      8,
      (u, v) => point(0.69 + (u - 0.5) * 0.17 * sin(v * PI), 0.41 + v * 0.36, 0.074),
      (_, v) => tied((0.41 + 0.36 * v) * length)
    )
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
