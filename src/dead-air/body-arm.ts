import { fittedHand } from './body-hand'
import { cast } from './actors-head'
import type { Body, Limb } from './actors-motion'
import type { Bone } from 'three'
import { ink, black, pearl, silver, steel, tau, type Pattern, type V } from './actors-mesh'
import { clamp, mix, sample, signed } from './body-cut'

// Single sleeve from the deltoid to the carpus. The pivots do not move
// between outfits. Measure thickness and displacement at each cut instead.
type Station = [height: number, rx: number, rz: number, x: number, z: number]
const arm: Station[] = [
  [6.24, 0.51, 0.51, -4.58, -0.26],
  [5.58, 4.14, 4.03, -3.36, 0.06],
  [3.57, 5.58, 5.61, -1.67, 0.22],
  [0.84, 5.88, 6.41, -0.47, 0.24],
  [-3.14, 5.86, 6.14, 0, 0.19],
  [-7.2, 5.13, 5.82, 0.12, 0.17],
  [-11.26, 4.89, 5.51, 0.05, 0.19],
  [-14.64, 4.94, 5.39, -0.01, 0.57],
  [-18.25, 4.58, 5.04, 0, 0.48],
  [-21.45, 4.11, 4.62, -0.09, 0.22],
  [-24.5, 3.8, 3.9, -0.08, -0.29],
  [-26.57, 3.77, 3.92, -0.07, -0.79],
  [-28.29, 3.69, 4.26, 0.04, -1.01],
  [-30.26, 3.83, 4.22, 0.13, -0.36],
  [-33.18, 4.07, 4.4, 0.29, 0.12],
  [-35.75, 4.01, 4.3, 0.19, 0.47],
  [-38.9, 3.62, 3.99, 0.09, 0.43],
  [-42.55, 3.16, 3.66, 0, 0.28],
  [-47.42, 2.77, 3.4, 0, 0.17],
  [-49.74, 2.76, 3.47, 0, 0.09],
  [-51.37, 2.59, 3.29, 0, 0],
]
const rider: Station[] = [
  [9.4, 0.15, 0.15, -4, 0],
  [9.05, 4.41, 4.27, -3.17, 0.23],
  [7.98, 7.36, 6.68, -1.53, 0.1],
  [6.51, 8.48, 8.05, -0.56, 0.43],
  [4.58, 9.12, 8.93, 0, 0.28],
  [0.82, 9.31, 9.44, 0.05, 0.03],
  [-2.64, 8.91, 9.46, 0.16, -0.16],
  [-6.34, 8.46, 8.97, 0.25, -0.63],
  [-12.66, 7.73, 8.32, 0.11, -0.24],
  [-16.11, 7.76, 8.61, -0.21, 0.1],
  [-19.45, 7.26, 8.06, -0.3, -0.08],
  [-21.38, 7.8, 8.2, 0.27, 0.12],
  [-23.66, 6.77, 7.08, 0.12, -0.42],
  [-24.91, 7.36, 7.51, 0.21, -0.74],
  [-27.71, 6.61, 7.39, 0.14, -1.57],
  [-30.31, 6.37, 6.77, 0.25, -0.46],
  [-32.15, 7.03, 7.41, 0.4, 0.06],
  [-36.5, 6.14, 6.17, 0.01, 0.46],
  [-39.91, 5.66, 5.84, 0, 0.4],
  [-42.63, 5.74, 5.87, -0.13, 0.14],
  [-44.73, 5.23, 5.59, -0.1, 0.07],
  [-48.54, 4.12, 4.5, 0, 0.13],
  [-50.77, 3.11, 3.69, 0, 0],
]
const tight: Station[] = [
  [7.1, 1.1, 1.31, -4.12, 0.28],
  [6.62, 5.02, 4.86, -2.62, 0.31],
  [5.19, 7.01, 6.79, -0.67, 0.19],
  [2.22, 7.45, 7.74, 0.44, 0.33],
  [-2.8, 6.81, 7.25, 0.56, -0.11],
  [-7.41, 5.64, 6.11, 0.16, -0.09],
  [-11.5, 5.67, 6.08, 0.12, 0.42],
  [-17.13, 5.32, 5.9, 0.13, 0.43],
  [-20.67, 4.89, 5.37, 0.11, 0.29],
  [-23.66, 4.49, 4.81, 0.06, 0.02],
  [-26.53, 4.77, 4.98, 0, -0.34],
  [-28.38, 4.51, 5.02, 0.04, -0.96],
  [-31.15, 4.64, 5.1, 0.21, -0.19],
  [-34.31, 5.07, 5.51, 0.3, 0.22],
  [-37.12, 4.92, 5.24, 0.22, 0.21],
  [-42.13, 4.35, 4.67, 0.1, 0.02],
  [-46.2, 3.73, 4, 0, 0],
  [-51.21, 3.02, 3.65, 0, 0],
]
function cutSleeves(id: number) {
  if (id === 8) return arm
  if (id === 6) return tight
  if (id === 0) return rider
  if (id === 1)
    return [
      [10.33, 1.24, 2.58, -4, 0.59],
      [8.93, 7.94, 8.38, -2.91, 0.54],
      [7.48, 10.22, 10.8, -1.66, 0],
      [5.66, 11.27, 11.4, -0.54, -0.22],
      [2.7, 11.63, 11.89, 0.02, -0.31],
      [-2.9, 11.31, 11.97, 0.11, -0.43],
      [-8.3, 10.52, 10.77, 0.38, -0.09],
      [-13.06, 10.03, 10.52, 0, 0.22],
      [-16.1, 9.73, 10.31, 0.28, 0.59],
      [-18.15, 10.34, 10.94, 0.39, 0.61],
      [-21.12, 9.36, 9.77, 0.32, -0.34],
      [-22.15, 9.71, 10.13, 0.25, -0.76],
      [-23.31, 9.25, 9.58, 0, -0.84],
      [-24.77, 7.46, 8.47, 0, -0.79],
      ...arm
        .slice(11)
        .map(([y, x, z, u, v]) => [
          y,
          x * 1.52 - clamp((-y - 35) / 16) * 0.93,
          z * 1.51 - clamp((-y - 35) / 16) * 1.13,
          u,
          v,
        ]),
    ] as Station[]
  if (id === 7)
    return arm.map(([y, x, z, u, v]) => {
      const flex = 1.48 + 0.21 * clamp((-y + 1) / 11) * clamp((21 + y) / 6) - 0.31 * clamp((-y - 36) / 11)
      return [y + (y > 0 ? 1.13 : 0), x * flex, z * flex, u, v] as Station
    })
  return [
    [8.52, 0.68, 0.68, -3, 0.24],
    [8.11, 4.36, 4.21, -1.61, 0.14],
    [6.73, 7.74, 7.18, -0.78, 0.11],
    [5.01, 8.16, 8.13, 0.17, -0.29],
    [3.16, 8.17, 8.52, 0.08, -0.19],
    [-2.84, 7.71, 7.97, 0.23, -0.27],
    [-7.43, 7.32, 7.69, 0.13, -0.33],
    [-11.16, 6.81, 7.38, 0.08, 0.23],
    [-13.84, 7.14, 7.03, 0.12, 0.24],
    [-15.17, 7.37, 7.47, 0.08, 0.21],
    [-16.62, 6.64, 6.88, 0.01, 0.41],
    [-18.17, 5.72, 6.28, 0, 0.46],
    ...arm.slice(9),
  ] as Station[]
}

export function tailoredArm(g: Pattern, id: number, b: Body, l: Limb) {
  const { s, shoulder, elbow, wrist } = l
  const [skin, shade, , , , , glow] = cast[id]
  const metal = id === 7 && s === 1
  const rows = cutSleeves(id),
    n = rows.length - 1
  const base = [0xc32036, 0x53583d, 0xf5a01b, 0, 0, 0, 0x243eac, 0xcb5d1c, skin][id]
  const edge = [0x72152b, 0x353628, 0xad4616, 0, 0, 0, 0x141847, shade, shade][id]
  const highlight = [0xffad9e, 0x899066, 0xffef99, 0, 0, 0, 0xb7ccff, 0xd78e62, 0xffd7b4][id]
  g.at(shoulder)
  function cross(y: number): Station {
    let j = 0
    while (j < n - 1 && rows[j + 1][0] > y) j++
    return sample(rows, (j + clamp((rows[j][0] - y) / (rows[j][0] - rows[j + 1][0]))) / n)
  }
  function surface([y, rx, rz, x, z]: Station, u: number, o = 0): V {
    const a = tau * u,
      sn = Math.sin(a),
      cs = Math.cos(a)
    const scoop = clamp((y + 6) / 12) * Math.max(0, -sn)
    return [s * (x + (rx + o) * signed(sn, 0.962)), y + 0.86 * scoop, z + (rz + o) * cs]
  }
  const pos = (u: number, y: number, o = 0) => surface(cross(y), u, o)
  function weights(x: number, y: number, z: number): [Bone, number][] {
    if (y > -11) {
      const root = 0.004 + 0.83 * clamp((y + 6.6 - 1.11 * s * x) / 16.7)
      return [
        [shoulder, 1 - root],
        [b.chest, root],
      ]
    }
    if (y > -38) {
      const radius = 7.6 + Math.max(0, -z) * 0.62
      const bend = clamp(0.5 - ((y + 28) * 0.5) / radius)
      return [
        [shoulder, 1 - bend],
        [elbow, bend],
      ]
    }
    const end = clamp((-y - 46.51) / 8.71)
    return [
      [elbow, 1 - end],
      [wrist, end],
    ]
  }
  function sheet(color: number, cols: number, sections: number, fn: (u: number, v: number) => V) {
    g.patch(color, cols, sections, fn, (u, v) => weights(...fn(u, v)))
  }
  sheet(base, 12, 1, (u, v) => {
    const [x, y, z] = surface(rows[0], u)
    return [mix(x, rows[0][3] * s, v), y + 0.21 * v, mix(z, rows[0][4], v)]
  })
  function limb(color: number, start: number, end: number, reflection: number) {
    const count = end - start
    g.rim = g.pilot && start === 0 && id !== 1 ? 0.392 : reflection
    sheet(color, 12, count, (u, v) => surface(rows[start + Math.round(count * v)], u))
  }
  function band(color: number, top: number, bottom: number, pad: number, from = 0, to = 1, count = 12) {
    sheet(color, count, 2, (u, v) =>
      pos(from + u * (to - from), top + (bottom - top) * v, pad * (0.62 + v * (1 - v) * 1.7))
    )
  }
  function slash(color: number, path: V[], raise = 0.28) {
    sheet(color, 1, path.length - 1, (u, v) => {
      const [a, y, width] = sample(path, v)
      return pos(a + (2 * u - 1) * width, y, raise + 0.17 * (1 - Math.abs(2 * u - 1)))
    })
  }
  const hem = id === 1 ? 13 : id === 2 ? 11 : id === 7 ? 4 : n
  limb(id === 7 ? 0xcb5d1c : base, 0, hem, id === 8 || id === 7 ? 0.21 : id === 1 ? 0.49 : 1)
  if (hem < n) {
    limb(skin, hem, n - 2, 0.16)
    limb(metal ? steel : ink, n - 2, n, 0.84)
  }
  if (id === 0 || id === 1 || id === 2) {
    g.rim = 0.82
    if (g.pilot) {
      const offset = id === 1 ? -6 : -5
      for (const [a, b, color] of [
        [-0.35, 1.1, ink],
        [1.1, 2.4, id === 0 ? 0xf27d49 : pearl],
      ]) {
        band(color, offset + a, offset + b, 0.68, 0.362, 0.68, 7)
      }
      if (s > 0 || id === 1) {
        const y = id === 2 ? -8.9 : -11.73
        sheet(ink, 5, 3, (u, v) => pos(0.426 + 0.162 * u, y - 4.28 + 9.81 * v, 0.88))
        g.rim = 0.392
        sheet(steel, 5, 1, (u, v) => pos(0.437 + 0.141 * u, y + 2.67 + 1.81 * v, 1.02))
        for (let i = 0; i < 3; i++) {
          g.rim = 4.036 + i * 0.357
          sheet(i === 2 ? 0xffb551 : 0x45fff2, 4, 1, (u, v) =>
            pos(0.446 + 0.128 * u, y - 3.78 + 2.11 * i + 1.34 * v, 1.16)
          )
        }
        g.rim = 0.82
      }
    }
    const y = id === 1 ? -17.1 : id === 2 ? -12.4 : -18.64
    if (id !== 1) band(id === 2 ? pearl : edge, id === 2 ? 3.56 : 2.33, id === 2 ? 1.12 : -0.68, 0.37)
    for (let j = 0; j < 2; j++) {
      const a = y + j * 2.7
      slash(edge, [
        [0.342, a + 2.2, 0.001],
        [0.426, a, 0.028],
        [0.494, a - 1.23, 0.004],
      ])
      slash(highlight, [
        [0.334, a + 1.23, 0.001],
        [0.436, a - 0.78, 0.013],
        [0.511, a - 1.92, 0.003],
      ])
    }
    if (id === 2) {
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 2; j++) {
          const height = -12.52 - 2.27 * j
          const pt = (u: number, v: number) => pos((i + u) / 16, height - 2.32 * v, 0.61)
          sheet((i + j) % 2 ? ink : pearl, 1, 1, pt)
        }
      band(ink, -16.97, -17.81, 0.67)
    }
    if (id === 1) {
      band(edge, -17.35, -19.05, 0.41)
      band(base, -19.19, -21.57, 0.82)
      band(0x454633, -21.56, -24.19, 0.67)
    }
    const start = id === 2 ? -1.03 : id === 1 ? -2.28 : -3.56
    const end = id === 2 ? -11.38 : id === 1 ? -14.81 : -14.76
    g.rim = 0.31
    g.stamp(id === 1 ? 2 : 3, (u, v) => pos(0.25 + (u - 0.5) * s * 0.223, start + (end - start) * v, 0.39), 7, 4)
    // Epaulette, painted specular and a deep crease on the shoulder cap.
    if (id === 1) {
      slash(edge, [
        [0.048, -0.9, 0.003],
        [0.094, 1.85, 0.012],
        [0.147, 5.84, 0.022],
        [0.241, 7.84, 0.013],
      ])
      slash(
        highlight,
        [
          [0.099, 5.11, 0.002],
          [0.169, 7.36, 0.017],
          [0.23, 7.83, 0.002],
        ],
        0.44
      )
      band(edge, 6.84, 4.88, 0.16, 0.14, 0.31, 4)
    } else {
      slash(
        edge,
        [
          [0.074, 1.44, 0.001],
          [0.104, 4.26, 0.012],
          [0.117, 5.77, 0.013],
          [0.189, 6.81, 0.004],
        ],
        0.43
      )
      slash(
        highlight,
        [
          [0.011, 1.31, 0.003],
          [0.036, 3.24, 0.015],
          [0.092, 5.16, 0.041],
          [0.143, 6.78, 0.033],
          [0.208, 7.66, 0.003],
        ],
        0.53
      )
      slash(
        pearl,
        [
          [0.031, 3.77, 0.001],
          [0.058, 4.83, 0.009],
          [0.117, 6.44, 0.006],
        ],
        0.82
      )
    }
    slash(highlight, [
      [0.342, 1.5, 0.001],
      [0.369, 5, 0.021],
      [0.413, 6.26, 0.002],
    ])
  }
  if (id === 6) {
    g.rim = 1.42
    slash(ink, [
      [0.28, 5, 0.023],
      [0.27, 1, 0.031],
      [0.24, -3, 0.013],
      [0.21, -7, 0.009],
      [0.23, -19, 0.016],
    ])
    slash(highlight, [
      [0.04, -3, 0.001],
      [0.11, 1.6, 0.037],
      [0.18, 4.11, 0.019],
      [0.24, 5.61, 0.009],
      [0.33, 4.11, 0.001],
    ])
    slash(glow, [
      [0.41, 3, 0.001],
      [0.33, -2.41, 0.019],
      [0.26, -9, 0.007],
      [0.26, -17, 0.003],
    ])
    band(0x0f173a, -21.02, -23.14, 0.36)
    band(ink, -33.16, -46.71, 0.32, 0.11, 0.38, 7)
    slash(
      glow,
      [
        [0.2, -34, 0.012],
        [0.23, -39, 0.02],
        [0.26, -46, 0.002],
      ],
      0.76
    )
  }
  if (id === 7) {
    // Cut-off canvas over the shoulder and a forged replacement right arm.
    g.rim = 0.62
    band(0x8c391a, -1.34, -3.23, 0.33)
    slash(shade, [
      [0.07, -6.8, 0.002],
      [0.11, -9.6, 0.006],
      [0.16, -10.36, 0.001],
    ])
    if (metal) {
      g.rim = 1.2
      band(ink, -25.1, -28.76, 0.72)
      band(black, -28.61, -36.55, 0.62)
      band(steel, -31.49, -43.1, 0.86)
      band(silver, -31.71, -33.47, 1.23)
      band(ink, -33.48, -44.16, 1.35, 0.17, 0.33, 5)
      slash(
        glow,
        [
          [0.26, -33.85, 0.012],
          [0.25, -37.76, 0.017],
          [0.23, -42, 0.006],
        ],
        1.61
      )
    }
  }
  if (id === 8) {
    g.rim = 0.92
    if (s === 1) {
      band(ink, -11.63, -14.21, 0.23)
      band(0xc02352, -14.37, -15.08, 0.28)
    }
    band(silver, -46.36, -47.08, 0.56)
    band(black, -48.11, -50.12, 0.27)
    band(silver, -48.03, -48.47, 0.49)
    if (s === -1) band(glow, -45.22, -45.81, 0.39)
  } else {
    g.rim = 0.92
    band(id === 1 ? 0x37283a : ink, -43.35, -46.81, 0.57)
    band(black, -46.76, -50.31, 0.54)
    band(metal ? silver : id === 0 ? 0x87283a : steel, -45.67, -46.76, 0.74)
    if (s === -1) {
      band(black, -41.24, -49.59, 0.98, 0.12, 0.37, 6)
      band(glow, -42.33, -43.34, 1.2, 0.155, 0.323, 5)
    }
  }
  if (l.hand)
    fittedHand(g, id, s, wrist, l.fingers, l.hand, false, (u) => {
      const [x, y, z] = surface(rows[n], s === 1 ? u : 1 - u)
      return { position: [x, y - elbow.position.y - wrist.position.y, z], weights: weights(x, y, z) }
    })
  g.rim = 1
}
