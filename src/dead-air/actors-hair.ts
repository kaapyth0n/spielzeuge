import type { Bone } from 'three'
import { Pattern, black, ink, pearl, sides, silver, steel, tau, type V } from './actors-mesh'

// Broad locks define the silhouette. Narrow filaments continue past their
// tips and the reflected colour breaks across the curve of the crown.
export function mane(g: Pattern, id: number, hair: Bone) {
  const vega = id === 0
  const root = vega ? 0x082b49 : 0x6e0e43
  const dark = vega ? 0x034e68 : 0x941344
  const ocean = vega ? 0x006e88 : 0xdd1a63
  const light = vega ? 0x1d94ab : 0xf14179
  const flash = vega ? 0x78edeb : 0xff98be
  function strand(c: number, normal: V, points: V[], widths: number[], streak = false) {
    g.lock(c, points, widths, normal, 0.57)
    const n = points.length
    const path: V[] = points.map(([x, y, z], i) => {
      const r = widths[i] * 0.57
      return [
        x + normal[0] * r * 1.03 + normal[2] * r * 0.18,
        y + normal[1] * r,
        z + normal[2] * r * 1.03 - normal[0] * r * 0.18,
      ]
    })
    g.line(
      streak ? light : dark,
      path,
      widths.map((w, i) => w * (i > 0 && i < n - 1 ? 0.109 : 0.018)),
      normal,
      0.48,
      4
    )
    if (!streak) return
    const a = path[1],
      b = path[2],
      u = normal[0],
      v = normal[2]
    g.line(
      flash,
      [
        [a[0], a[1], a[2]],
        [(a[0] + b[0]) * 0.5 + u * 0.44, (a[1] + b[1]) * 0.5 + 0.32, (a[2] + b[2]) * 0.5 + v * 0.44],
        [b[0] - 0.12 * v, b[1] - 1, b[2] + u * 0.12],
      ],
      [0.05, widths[1] * 0.156, 0.02],
      normal,
      0.38
    )
  }
  g.rim = 0.86
  g.loft(
    root,
    [
      [5.1, 8.2, 5, -6.6],
      [11, 12.4, 8, -5.7],
      [18.5, 12.85, 10.8, -3.4],
      [23, 13.4, 12.6, -0.6],
      [27.2, 11.3, 11.8],
      [29, 7, 7],
      [30.4, 3, 3],
    ],
    20
  )
  const part = vega ? -3.2 : 5.2
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    const x = Math.sin(a),
      z = Math.cos(a),
      ll = Math.sin(i * 12.98)
    const y = 30.4 + (vega ? 2.3 : 0) + Math.cos(i * 13.7)
    const start: V = [part, 30.2, 4.7]
    const path: V[] = [
      start,
      [x * 6.6 + part * 0.19, y, z * 8],
      [x * 13.6 + ll, 26.8 + ll, z * 12.4],
      [x * 15.3 + ll, 21.7, z * 14.19],
      [x * 13.8 - ll, 15.2 + Math.max(0, z) * 5, z * 12.26],
    ]
    strand(i % 3 === 0 ? light : ocean, [x, 0.45, z], path, [1.49, 4.31, 4.43, 3.8, 0.17], i % 4 !== 1)
    if (i % 2 === 0)
      g.lock(
        dark,
        [
          [x * 4 + part * 0.5, y + 2, z * 4],
          [x * 11, y - 1.08, z * 11],
          [x * 15, 25.68, z * 15],
          [x * 17, 23.5, z * 17],
        ],
        [0.06, 0.36, 0.25, 0.02],
        [x, 0.44, z]
      )
  }
  // An uneven part keeps one brow exposed. The opposing tresses are
  // intentionally different shapes on the two women.
  const bangs = vega
    ? [
        [-14, 12.2, -4],
        [-11.2, 15, -2],
        [-7.6, 15.3, -1],
        [-5.7, 18.3, -1],
        [-2.8, 13.8, 1.3],
        [-0.86, 12.31, 3.18],
        [1.24, 15.8, 4.42],
        [3.57, 18.5, 4.68],
        [8, 16.9, 4.12],
        [13, 13.16, 4.45],
      ]
    : [
        [-14, 10.8, -1],
        [-11, 14.4, -3.71],
        [-7.4, 15.5, -4.58],
        [-4.7, 16.1, -3.08],
        [-2.41, 16.42, -0.9],
        [-0.31, 13.7, 1.17],
        [0.8, 14.61, 2.1],
        [2.4, 16.4, 1.21],
        [9.2, 17.42, -2.14],
        [13, 12.1, -1.7],
      ]
  for (const [i, [end, low, drift]] of bangs.entries()) {
    const x = end + drift,
      z = 15.4 - x * x * 0.035
    const a: V = [part * 0.8 + x * 0.19, 30.8 + Math.sin(i * 17), 7.4]
    const b: V = [x * 0.59 + 0.33 * part, 30.4 - Math.abs(x) * 0.13, z - 4.9]
    const c: V = [x, 25.77 + Math.sin(i) * 1.3, z - 0.41]
    const d: V = [x - 0.33 * drift, low + 4.3, z + 0.52]
    const e: V = [end, low, 14.1 - end * end * 0.035]
    strand(i % 3 ? ocean : light, [x * 0.05, 0.17, 1], [a, b, c, d, e], [1.44, 2.8, 2.08, 1.31, 0.04], i % 3 !== 0)
    if (i % 2 === 0 || i === 5) {
      g.lock(
        root,
        [
          [b[0] + 2, b[1], b[2]],
          [c[0] + 2.11, c[1] + 1, c[2] + 1.07],
          [d[0] + 1.34, d[1], d[2] + 0.16],
          [e[0] - 0.21, e[1] - 0.55, e[2]],
        ],
        [0.05, 0.26, 0.17, 0.02]
      )
      g.lock(
        light,
        [
          [b[0] - 1.71, b[1] + 1, b[2]],
          [c[0] - 1.72, c[1], c[2] + 1.39],
          [d[0] - 0.9, d[1], d[2] + 0.97],
          [e[0] + 0.31, e[1] + 1, e[2] + 0.12],
        ],
        [0.07, 0.39, 0.22, 0.02]
      )
    }
  }
  for (const s of sides) {
    const swept = !vega && s > 0
    if (!swept)
      for (let j = 0; j < 3; j++) {
        const end = (vega ? 7.3 : 4.08) + 2 * Math.sin(j * 19)
        const path: V[] = [
          [s * 9, 26.1, 9.3],
          [s * (12.42 + j * 1.64), 22.81, 10.8 - j * 2.7],
          [s * (12.64 + 2.32 * j), 15.6, 9.1 - j * 1.7],
          [s * (10.3 + 1.79 * j), 10.7, 9 - j * 1.36],
          [s * (8.4 + 1.9 * j), end, 9.5 - j * 1.72],
        ]
        strand(j === 2 ? dark : ocean, [s * 0.76, 0.03, 0.77], path, [1.93, 2.46, 2.21, 1.1, 0.05], j === 1)
      }
    for (let i = 0; i < 6; i++) {
      const z = 8 - i * 2.69
      const length = vega ? (i % 2 ? 20 : 17.2) : 17.2
      const h = vega ? 18 + i : 12 + i * 1.6
      strand(
        i % 3 ? ocean : light,
        [s, 0.4, z * 0.05],
        [
          [part, 30, 3],
          [s * 10.4, 30.3 + i * 0.28, z * 0.9],
          [s * 15.5, 25.9 + i * 0.86, z * 0.95],
          [s * 17.64, 20.23 + i * 0.73, z - 1],
          [s * length, h, z - 6],
        ],
        [0.41, 2.21, 2.68, 1.31, 0.02],
        i % 2 === 1
      )
    }
    if (!vega && s > 0) {
      for (let j = 0; j < 2; j++) {
        const col = j === 0 ? pearl : 0xfee543
        g.line(
          col,
          [
            [s * 12.41, 20.6 + j * 2.2, 12.8],
            [s * 16.4, 19.1 + j * 2.2, 9.64],
            [s * 17.01, 18.2 + j * 2.2, 6.6],
          ],
          0.38
        )
        g.gem(col, [s * 12.41, 20.6 + j * 2.2, 12.8], 0.68)
      }
    }
  }
  if (vega) headset(g)
  g.at(hair)
  for (let j = -7; j <= 7; j++) {
    const a = j * (vega ? 0.2 : 0.223),
      x = Math.sin(a),
      z = -Math.cos(a)
    const wave = Math.sin(j * 2.08 + 1.3)
    const length = vega ? -30 + Math.abs(x * 14) + wave * 4.3 : -16 + wave * 3.4 - 2.5 * x
    const normal: V = [x, 0.05, z]
    const path: V[] = [
      [x * 9, 7, z * 9 + 3],
      [x * 14, 2, z * 14 + 3],
      [x * 15.1 + wave, -6, z * 16 + 3],
      [x * 14.4 + wave * 1.87, length * 0.73, z * 17 + 2],
      [x * (vega ? 19 : 13) + wave * 1.5, length, z * (vega ? 21 : 15)],
    ]
    strand(j % 3 === 0 ? dark : ocean, normal, path, [2.22, 4.7, 3.7, 3.33, 0.05], j % 4 !== 1)
    const flare = vega ? 1 : 0
    strand(
      j % 3 ? ocean : light,
      normal,
      [
        [x * 9, 9, z * 10 + 3],
        [x * 14, 5, z * 15 + 3],
        [x * 16.8 + wave, -1, z * 17 + 3],
        [x * (16.8 + flare) + wave * 0.8, -7, z * 18 + 1],
        [x * (19 + flare) + wave * 1.3, length * 0.64, z * 20 - 1],
      ],
      [1.34, 2.5, 3.08, 1.72, 0.05],
      j % 2 === 0
    )
    if (j % 2)
      g.lock(
        dark,
        [
          [x * 14, 8, z * 14 + 3],
          [x * 17.76, 0, z * 18 + 2],
          [x * 18 + wave, -6, z * 19.86],
          [x * 20.8 + wave * 1.75, length * 0.65, z * 21],
        ],
        [0.15, 0.47, 0.24, 0.02],
        normal
      )
  }
}

function headset(g: Pattern) {
  for (const s of sides) {
    for (const z of [-5, 0]) {
      g.lock(
        ink,
        [
          [0, 35, z],
          [s * 9, 33, z],
          [s * 17.24, 26, z],
          [s * 18.2, 14, z],
        ],
        [1.47, 1.47, 1.54, 1.29],
        [0, 0, 1],
        0.94
      )
      g.lock(
        steel,
        [
          [0, 36.3, z],
          [s * 9.6, 34, z],
          [s * 18.43, 26, z],
          [s * 19.44, 14, z],
        ],
        [0.58, 0.65, 0.64, 0.59]
      )
    }
    for (const [rx, x, c] of [
      [7.7, 15, ink],
      [6.71, 17.1, steel],
      [5.3, 18.22, black],
      [4.36, 18.67, 0x33e2e7],
      [3.63, 19.17, ink],
      [2.33, 19.48, steel],
      [1.82, 19.86, black],
    ]) {
      g.line(
        c,
        [
          [s * x, 14, 0.2],
          [s * (x + 0.96), 14, 0.2],
        ],
        rx,
        [0, 0, 1],
        1,
        16
      )
    }
    for (let j = 0; j < 6; j++) {
      const y = 14 + Math.cos((j * tau) / 6) * 5.92
      const z = 0.2 + Math.sin((j * tau) / 6) * 5.92
      g.gem(silver, [s * 18.23, y, z], 0.41)
    }
    g.line(
      black,
      [
        [s * 16.1, 32, -1],
        [s * 18.36, 27, -1],
        [s * 19.7, 22, -1],
        [s * 19.52, 20, -1],
      ],
      [1.42, 2.33, 2.42, 1.87]
    )
    g.gem(silver, [s * 20.84, 25, -1], 0.94, 1.2, 1.36)
  }
}

// A stepped fade around the ears and the nape, longer spikes above.
export function crewCut(g: Pattern) {
  const base = 0x191725,
    sheen = 0x453951
  g.loft(
    0x513744,
    [
      [5.2, 7, 5.2, -6.6],
      [9.2, 11.1, 7.8, -5.38],
      [15.2, 12.8, 8.81, -4.7],
      [20.7, 12.85, 11.86, -1.17],
      [24.3, 11.89, 11.6],
    ],
    24
  )
  g.loft(
    base,
    [
      [9.8, 9.3, 5.94, -7.41],
      [13.31, 12.1, 8.84, -5.44],
      [19, 12.91, 10.7, -3.12],
      [23.36, 13.08, 13.1, -0.28],
      [27, 11.61, 12.36],
      [30.1, 7.32, 7.41],
      [31.3, 3.13, 3.22],
    ],
    24
  )
  for (let i = -9; i <= 9; i++) {
    const x = i * 1.17,
      z = 12.83 - 0.046 * x * x
    const odd = Math.sin(i * 17.23)
    g.line(
      i % 5 === 1 ? sheen : base,
      [
        [x, 23, z - 1.7],
        [x, 22.58, z],
        [x * 0.86, 19.1 + 0.36 * Math.abs(x) + odd, z - 0.19],
      ],
      [1.71, 1.18, 0.03]
    )
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 25; i++) {
      const angle = ((i + j * 0.47) * tau) / 25,
        x = Math.sin(angle),
        z = Math.cos(angle)
      const y = 24.8 + j * 2.26 + Math.sin(i * 23.4 + j) * 0.58
      const r = 12.73 - j * 2.9
      g.line(
        (i + 2 * j) % 6 ? base : sheen,
        [
          [x * r * 0.78, y - 2, z * r * 0.78],
          [x * r, y, z * r],
          [x * (r + 0.53) + 0.61, y + 1.92, z * (r + 0.23) - 1.4],
        ],
        [1.64, 2.1 - j * 0.33, 0.04],
        [x, 0, z],
        0.73,
        5
      )
    }
  for (const s of sides) {
    g.line(
      base,
      [
        [s * 11, 22, 6.5],
        [s * 11.78, 18, 5.51],
        [s * 11.6, 12, 3],
      ],
      [2, 1.66, 0.08]
    )
    for (let j = 0; j < 2; j++)
      g.line(
        j ? 0x9a6d60 : silver,
        [
          [s * 13.16, 19 - j * 1.6, 1],
          [s * 13.16, 17.54 - j * 1.6, -4.1],
          [s * 11.82, 15.93 - j * 1.6, -8.51],
        ],
        [0.43, 0.33, 0.06]
      )
  }
  g.loft(
    ink,
    [
      [5.6, 3.86, 2.23, -11.67],
      [9, 4.22, 2.61, -12.1],
      [13.7, 3.2, 2.1, -12.87],
    ],
    10,
    0.72
  )
  g.line(
    steel,
    [
      [-2.7, 7, -13.71],
      [0, 11.5, -15.23],
      [2.7, 7, -13.71],
    ],
    0.69
  )
  g.gem(0xffbf4b, [0, 9.31, -14.82], 0.66)
}

// A long fringe for the radio host, a tied high ponytail for Sol, and a
// swept silver mane framing Grom's steel jaw. Break the light into uneven
// ribbons across the crown, then leave unbroken dark areas around the eyes.
export function studioCut(g: Pattern, id: number, hair: Bone) {
  const host = id === 8,
    sol = id === 6,
    grey = id === 7
  const root = host ? 0x15122c : sol ? 0x88789f : 0x54475a
  const base = host ? 0x241933 : sol ? 0xd4cbee : 0x8c7c88
  const shine = host ? 0x564071 : sol ? 0xf9eafd : 0xc2abb0
  const flash = host ? 0xb47cba : sol ? 0xfffef3 : 0xf6d8c6
  const width = grey ? 1.06 : 1
  g.rim = 0.86
  g.loft(
    root,
    [
      [4.8, 9 * width, 6, -6.8],
      [12, 12.4 * width, 8.48, -5.7],
      [18.5, 12.9 * width, 10.8, -3.4],
      [23, 13.2 * width, 13.4, -0.74],
      [27.2, 11.44, 12.11],
      [30, 7.3, 7.66],
      [30.76, 3, 3],
    ],
    20
  )
  if (sol) {
    for (let i = -6; i <= 6; i++) {
      const a = i * 0.243,
        x = Math.sin(a),
        z = Math.cos(a)
      const points: V[] = [
        [x * 9.5, 15 + z * 4.92, z * 9.43],
        [x * 13.97, 22.26 + z * 0.51, z * 13.2],
        [x * 12.7, 30.2, z * 8.6],
        [x * 8, 32.4, -3],
        [x * 5, 28, -13],
      ]
      g.lock(i % 4 ? base : shine, points, [1.34, 2.52, 3.47, 2.76, 0.59], [x, 0.44, z], 0.71)
      g.lock(
        i % 3 === 0 ? root : flash,
        [
          [x * 15.3, 20.56, z * 14.43],
          [x * 15.2, 27.7, z * 13.91],
          [x * 13.1, 32.49, z * 6.9],
          [x * 7.6, 33.77, -4.6],
        ],
        [0.05, 0.51, 0.36, 0.04],
        [x, 0.44, z],
        0.55
      )
    }
    for (const s of sides) {
      g.lock(
        shine,
        [
          [s * 6, 33, -7],
          [s * 7, 31, 9.3],
          [s * 7, 26.8, 14.4],
          [s * 5.3, 19.5, 13.41],
        ],
        [2.67, 2.56, 1.76, 0.04],
        [s * 0.41, 0.4, 1],
        0.73
      )
      g.lock(
        base,
        [
          [s * 11, 24.3, 7.3],
          [s * 13, 19.8, 6.1],
          [s * 13.1, 12.6, 3.53],
          [s * 10.4, 8.38, 4.59],
        ],
        [1.68, 1.91, 1.67, 0.04],
        [s, 0.1, 0.4]
      )
    }
    g.lock(
      base,
      [
        [-8.2, 30, -5],
        [-5, 32, 8.7],
        [-2, 27, 15],
        [0.3, 22.83, 15.46],
        [1.1, 17.4, 16.3],
      ],
      [1.7, 2.64, 1.83, 0.81, 0.04],
      [0.06, 0.2, 1],
      0.69
    )
    g.gem(ink, [0, 27, -13], 7.3, 6.31, 6.78)
    g.line(
      silver,
      [
        [-6.3, 27, -9],
        [0, 32.85, -13],
        [6.3, 27, -9],
      ],
      1.37
    )
    g.at(hair)
    for (let j = -4; j <= 4; j++) {
      const bend = Math.sin(j * 13.82)
      const curve: V[] = [
        [0, 0, 0],
        [j * 1.04, 3, -8],
        [j * 1.89, -5.8, -15.73],
        [j * 2.6, -24 + 2 * bend, -20.4],
        [j * 2.63 + 5.33, -39, -23.4],
        [j * 2 - 4, -58 + bend * 6, -27.1],
      ]
      g.lock(j % 4 === 0 ? shine : base, curve, [3, 3.4, 4.71, 4.6, 3.37, 0.11])
      g.lock(
        j % 2 ? root : shine,
        curve.map(([x, y, z]) => [x - 0.64, y + 0.69, z - 3.54]),
        [0.06, 0.54, 1.02, 0.52, 0.33, 0.06],
        [0, 0, 1],
        0.65
      )
    }
    return
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16,
      x = Math.sin(a),
      z = Math.cos(a)
    const toss = Math.sin(i * 12.25)
    const high = 30.5 + toss * (grey ? 2.16 : 0.79)
    const normal: V = [x, 0.51, z]
    const path: V[] = [
      [2.3, 30.2, -1],
      [x * 7 + 1, high, z * 7],
      [x * 12.6, 26 + toss, z * 12.51],
      [x * 14.83, 20 + toss, z * 14.84],
      [x * 13.73 + 1.11, 14 + Math.max(0, z) * 6, z * 13.32],
    ]
    g.lock(i % 3 === 0 ? root : base, path, [2.1, 4.1, 4.16, 3.53, 0.08], normal, 0.63)
    g.lock(
      shine,
      [
        [x * 6.3, high + 2.42, z * 6.8],
        [x * 12.6, high + 0.11, z * 12.6],
        [x * 15.36, 26.7, z * 15.36],
        [x * 16.31, 21.8 + toss, z * 16.3],
      ],
      [0.03, 0.82, 0.59, 0.03],
      normal,
      0.37
    )
    g.line(
      flash,
      [
        [x * 11.8 + 0.55, high + 0.68, z * 11.8],
        [x * 14.2 + 0.63, 28.76 + toss, z * 14.2],
        [x * 14.7 + 0.61, 27.7 + toss, z * 14.7],
      ],
      [0.06, 0.31, 0.06],
      normal,
      0.52
    )
  }
  // Individually tapered bangs curve under Nika's red aviators.
  for (let i = -6; i <= 6; i++) {
    const x = i * 1.98
    const toss = Math.sin(i * 8.29 + 0.26)
    const y = grey ? 18.83 + 1.2 * toss : 16.61 + 1.78 * toss
    const z = 15.12 - x * x * 0.038
    const offset = grey ? toss * 2.9 : -1.22 + toss * 1.76
    const shape: V[] = [
      [x * 0.57, 31, 5.1],
      [x - 1.6, 28.5 + toss, z - 3.21],
      [x, 23.2 + toss, z],
      [x + 0.61 * offset, y + 2.74, z + 0.37],
      [x + offset, y, z - 0.43],
    ]
    g.lock(i % 5 ? base : root, shape, [2.37, 2.61, 2.16, 1.3, 0.04], [x * 0.051, 0.06, 1], 0.61)
    g.lock(
      i % 3 ? shine : root,
      [
        [x - 0.78, 29.3, z - 1.3],
        [x - 0.29, 24.4, z + 1.12],
        [x + 0.54 * offset - 0.19, y + 1.86, z + 1.09],
        [x + offset + 0.22, y - 0.71, z - 0.12],
      ],
      [0.16, 0.47, 0.23, 0.03]
    )
  }
  for (const s of sides) {
    for (let k = 0; k < 4; k++) {
      const f = k * 0.33
      const end = grey ? 8.21 + f * 6.3 : 5.82 - f * 11.6
      const path: V[] = [
        [s * 9, 28.17, 7.16],
        [s * (13.43 + f * 1.8), 22.46, 10.2 - f * 7.68],
        [s * (14.84 + f), 15.73, 9.27 - f * 8.42],
        [s * (12.6 + f * 1.76), 10.85 - f * 3.1, 8.94 - f * 8.61],
        [s * (9.99 + f * 4.91), end, 9.08 - f * 9.41],
      ]
      g.lock(k % 3 ? base : root, path, [1.45, 3.41, 2.65, 1.25, 0.04], [s, 0.1, 0.7], 0.71)
      g.lock(
        shine,
        path.map(([x, y, z]) => [x + 1.2 * s, y + 0.26, z + 0.93]),
        [0.07, 0.59, 0.42, 0.26, 0.02],
        [s, 0.09, 0.69],
        0.61
      )
    }
    if (host) {
      g.gem(silver, [s * 12.9, 10.67, 4.8], 1.13, 1.33, 0.81)
      g.line(
        pearl,
        [
          [s * 12.9, 10.67, 4.8],
          [s * 13.23, 7.31, 5.22],
          [s * 12.34, 3.73, 5.61],
        ],
        0.23
      )
      g.gem(0xd82442, [s * 12.34, 3.73, 5.61], 0.71, 1.78, 0.76)
    }
  }
  g.at(hair)
  for (let i = -7; i <= 7; i++) {
    const angle = i * 0.248,
      x = Math.sin(angle),
      z = -Math.cos(angle)
    const wave = Math.sin(i * 2.37)
    const length = (host ? -50 : -17.13) + wave * (host ? 7.2 : 3.52)
    const shift = host ? wave * 3.4 : wave * 2.61
    const normal: V = [x, 0, z]
    const path: V[] = [
      [x * 10, 8, z * 10 + 3],
      [x * 14, 2, z * 14 + 2.8],
      [x * 15.6 + shift * 0.16, -6, z * 15 + 2.3],
      [x * 14 + shift, length * 0.54, z * 16.51 - 2],
      [x * 18 + shift, length * 0.82, z * 17 - 6],
      [x * 21 + shift * 0.6, length, z * 19.1 - (host ? 9 : 2)],
    ]
    g.lock(i % 3 ? base : root, path, [2.3, 4.21, 4.61, 4.03, 3.1, 0.07], normal, 0.79)
    g.lock(
      i % 3 === 0 ? shine : root,
      path.map(([px, py, pz]) => [px + 3.45 * x, py, pz + 3.45 * z]),
      [0.03, 0.64, 0.97, 0.48, 0.31, 0.02],
      normal,
      0.5
    )
    g.lock(
      base,
      [
        [x * 11.91, 4, z * 13.57 + 3],
        [x * 16.4 + shift * 0.32, -3, z * 17.62 + 2.6],
        [x * 17.1 + shift, length * 0.49, z * 18.31 - 2],
        [x * 23.8 + shift, length * 0.76, z * 21.22 - (host ? 6 : 1)],
      ],
      [1.27, 2.23, 1.41, 0.03],
      normal,
      0.74
    )
  }
}
