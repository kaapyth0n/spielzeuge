import type { Body } from './actors-motion'
import { Pattern, black, ink, pearl, sides, silver, steel, tau, type V } from './actors-mesh'

// The port gangs use three different shape languages: swept racing stripes,
// the dockyard's squared power packs, and the circular votive lamps. All the
// parts are bound into the actor's one mesh, including the flying scarves.
const red = 0xe62b52,
  rose = 0xff4c76,
  maroon = 0x9d1538,
  amber = 0xffaf21
const purple = 0x7045bc,
  lilac = 0xc796ff,
  frost = 0x9adfff,
  lead = 0x37334f
const bronze = 0x96411f,
  gold = 0xffbf55,
  orange = 0xee5921,
  rust = 0x8c2630

function ring(g: Pattern, tone: number, center: V, radius: number, r: number, a = 0, len = tau) {
  const count = Math.ceil((27 * len) / tau)
  const path: V[] = []
  for (let j = 0; j <= count; j++) {
    const t = a + (len * j) / count
    path.push([center[0] + radius * Math.cos(t), center[1] + radius * Math.sin(t), center[2]])
  }
  g.line(tone, path, r, [0, 0, 1], 0.71, 5)
}

function comet(g: Pattern, r: Body) {
  g.at(r.head)
  for (const s of sides) {
    // Wind-swept fairings. The asymmetry in the crest remains visible when
    // this runner ducks low for a rush.
    g.panel(maroon, [s * 9, 15, 12], [s * 17, 20, 4], [s * 22, 31, -13], [s * 11, 25, -6])
    g.panel(red, [s * 8, 18, 11], [s * 14, 22, 6], [s * 22, 31, -13], [s * 15, 23, -7])
    g.line(
      rose,
      [
        [s * 6, 18.3, 14.4],
        [s * 13, 20, 11],
        [s * 19, 25, 1],
        [s * 22, 31, -13],
      ],
      [0.17, 1.28, 0.97, 0.05]
    )
    g.line(
      pearl,
      [
        [s * 8, 18.8, 14.3],
        [s * 14, 20.5, 10.8],
        [s * 19, 25, 2],
      ],
      [0.11, 0.48, 0.06]
    )
    g.gem(ink, [s * 15, 12, 1.8], 1.16, 4.41, 4.67)
    g.gem(red, [s * 16, 12, 1.8], 0.77, 3.54, 3.54)
    g.gem(amber, [s * 16.5, 12, 1.8], 0.61, 1.88, 1.88)
    g.line(
      ink,
      [
        [0, 5, 14.8],
        [s * 6, 7.5, 14.2],
        [s * 12, 12, 8],
      ],
      [3.23, 3.61, 1.72]
    )
    for (let i = 0; i < 4; i++) {
      const x = 1.09 + 2.18 * i
      g.panel(
        i === 2 ? amber : pearl,
        [s * (x - 0.91), 9.2 + i * 0.55, 18.1 - 0.278 * i * i],
        [s * (x + 0.96), 9.69 + i * 0.68, 18 - 0.315 * i * i],
        [s * (x - 0.34), 6 + i * 0.54, 18.52 - 0.241 * i * i]
      )
    }
    g.lock(
      rose,
      [
        [s * 4, 24, 10],
        [s * 5.25, 34, 4],
        [s * 4.44, 36, -4],
        [s * 3.1, 37, -17],
      ],
      [1.81, 2.4, 1.31, 0.04]
    )
  }
  g.at(r.locks)
  for (const s of sides) {
    const len = s === 1 ? 73 : 55
    const strand = (u: number, v: number, z = 0): V => [
      s * (4 + 22 * u + 5 * Math.sin(6 * u) + v * (8 - 4 * u)),
      -12 - 18 * u + 4 * Math.sin(u * 6 + s) + v * 5 + z,
      -7 - u * len + v * 5 * Math.sin(4 * u),
    ]
    g.patch(s === 1 ? maroon : red, 17, 3, strand)
    g.patch(rose, 17, 1, (u, v) => strand(u, 0.78 + v * 0.19, 0.22))
    g.patch(amber, 8, 1, (u, v) => strand(0.55 + u * 0.36, 0.11 + v * 0.12, 0.34))
  }
  g.at(r.chest)
  for (const s of sides) {
    g.lock(
      red,
      [
        [s * 2, 36, 13],
        [s * 11, 40, 9],
        [s * 13, 45, 1],
        [s * 9, 47, -12],
      ],
      [4.3, 4.9, 3.5, 3.1]
    )
    g.lock(
      rose,
      [
        [0, 36, 18.8],
        [s * 7, 38, 16.9],
        [s * 12, 42, 12],
        [s * 12.1, 46, 3],
      ],
      [1.12, 1.46, 1.1, 0.07]
    )
    for (let j = 0; j < 3; j++) {
      const h = 12 + j * 4.1
      g.panel(
        j === 1 ? red : maroon,
        [0, h, 18.15],
        [s * 13, h + 4.4, 16.5],
        [s * 13.8, h + 7, 15.9],
        [0, h + 2.5, 18.36]
      )
    }
  }
  for (const { s, shoulder, elbow, wrist, hip, knee, ankle } of r.limbs) {
    g.at(shoulder)
    g.loft(
      maroon,
      [
        [-7.4, 9.23, 9.91],
        [-1, 10.43, 10.3],
        [7, 9.2, 9.8],
        [11, 4.67, 4.5],
      ],
      11
    )
    for (let j = 0; j < 7; j++)
      for (let row = 0; row < 2; row++) {
        const angle = (j - 3.5) * 0.359
        const pt = (a: number, y: number): V => [s * 10.56 * Math.cos(a), y, 10.87 * Math.sin(a)]
        const h = row * 3.6 - 2.1
        g.panel(
          (j + row) % 2 === 0 ? pearl : ink,
          pt(angle, h),
          pt(angle, h + 3.6),
          pt(angle + 0.359, h + 3.6),
          pt(angle + 0.359, h)
        )
      }
    g.at(elbow)
    g.loft(
      red,
      [
        [-22.3, 5.1, 5.63],
        [-14.5, 7.21, 7.49],
        [-3, 8.52, 8.4],
        [0.4, 8.9, 8.4],
      ],
      9,
      0.75
    )
    for (let j = 0; j < 3; j++) {
      const y = -15 + 5 * j
      g.line(
        j === 2 ? amber : ink,
        [
          [s * 4, y, -6.8],
          [s * 8, y + 1, -2.86],
          [s * 8.46, y + 4, 3.8],
        ],
        [1.24, 1.75, 0.41]
      )
    }
    g.at(wrist)
    g.gem(maroon, [s * 1.1, -4.9, 0.05], 4.7, 5.5, 5.71)
    g.line(
      rose,
      [
        [s * 4.23, -4, -4.1],
        [s * 5.7, -4.83, 0],
        [s * 4, -5.1, 3.8],
      ],
      0.85
    )
    g.at(hip)
    g.line(
      rose,
      [
        [s * 10.7, -4, 2],
        [s * 10.24, -18, 0.9],
        [s * 7.7, -32, 0],
      ],
      [1.4, 1.2, 0.26]
    )
    g.at(knee)
    g.loft(
      maroon,
      [
        [-29, 5.68, 6.36],
        [-16, 8.01, 8.42],
        [-8, 8.1, 9.4],
        [-3, 6.46, 9.72],
      ],
      10
    )
    g.line(
      rose,
      [
        [s * 6, -13, 6.2],
        [0, -19, 8.59],
        [-s * 6, -13, 6.2],
      ],
      [0.61, 1.63, 0.65]
    )
    g.at(ankle)
    g.line(
      red,
      [
        [s * 4.55, -4.1, 14.3],
        [s * 6.45, -4.1, 3],
        [s * 5.47, -3.9, -8],
      ],
      1.37
    )
  }
}

function bulwark(g: Pattern, r: Body) {
  g.at(r.chest)
  g.loft(
    lead,
    [
      [11, 17, 14.3, 1],
      [23, 20, 16, 2],
      [35, 17, 14, 2],
    ],
    8,
    0.61
  )
  g.gem(black, [0, 25, 17.1], 6.1, 6.1, 2.74)
  ring(g, lilac, [0, 25, 19.5], 4.86, 0.8)
  for (let j = -1; j < 2; j++)
    g.line(
      frost,
      [
        [-2.08, 25 + j * 1.81, 20.1],
        [2.08, 25 + j * 1.81, 20.1],
      ],
      0.47
    )
  for (const s of sides) {
    // Two vertical cells break the silhouette well above the shoulders.
    const x = s * 13
    g.loft(
      ink,
      [
        [6, 5.88, 7, -13.1, x],
        [13, 7.23, 8.47, -13.5, x],
        [48, 7.52, 8.69, -13.5, x],
        [53, 5.37, 7.16, -13.5, x],
      ],
      8,
      0.48
    )
    g.loft(
      purple,
      [
        [9, 6.4, 7.9, -14, x],
        [14, 7.91, 8.81, -14, x],
        [36, 7.62, 9, -14, x],
        [42, 6.9, 8.1, -14, x],
      ],
      8,
      0.47
    )
    g.line(
      steel,
      [
        [x, 14, -23.2],
        [x, 42, -23.2],
        [x, 51, -19],
      ],
      [4.83, 4.86, 3.5],
      [0, 0, 1],
      0.42
    )
    for (let j = 0; j < 5; j++)
      g.line(
        j % 2 ? frost : lilac,
        [
          [x - 3.31, 20 + j * 4.63, -25.13],
          [x + 3.31, 20 + j * 4.63, -25.13],
        ],
        0.88
      )
    for (let j = 0; j < 3; j++)
      g.line(
        frost,
        [
          [x - 4.1, 44 + j * 2.4, -5],
          [x + 4.1, 44 + j * 2.4, -5],
        ],
        0.58
      )
    g.line(
      steel,
      [
        [s * 16, 34, -8],
        [s * 16, 45, -4],
        [s * 12, 47, 5],
        [s * 9, 41, 13],
      ],
      [5.41, 6.94, 5.13, 4.7]
    )
    g.line(
      purple,
      [
        [s * 14, 32, 14],
        [s * 14, 21, 16.9],
        [s * 8, 8, 16.2],
      ],
      [2.78, 2.95, 1.62]
    )
  }
  g.at(r.head)
  for (const s of sides) {
    g.line(
      purple,
      [
        [s * 10, 13, 6],
        [s * 12, 24, 7],
        [s * 8, 30, 1],
        [s * 6, 31, -10],
      ],
      [4.31, 4.2, 3.78, 1.12]
    )
    g.line(
      lilac,
      [
        [s * 7, 21, 12],
        [s * 9, 28, 8],
        [s * 7, 32, -3],
      ],
      [0.78, 1.05, 0.48]
    )
    g.panel(silver, [s * 2, 2, 15], [s * 3, 11, 16.5], [s * 11, 12, 11], [s * 12, 6, 9])
    g.panel(lead, [s * 4, 4, 16.6], [s * 4.8, 9.4, 16.84], [s * 11, 10.66, 12.7], [s * 10, 6, 13])
  }
  ring(g, ink, [0, 16, 16.1], 4.77, 1.01)
  ring(g, lilac, [0, 16, 16.83], 3.7, 0.79)
  g.gem(frost, [0, 16, 17.16], 2.65, 2.65, 0.83)
  g.gem(pearl, [0, 16, 17.76], 1.56, 1.56, 0.68)
  for (const { s, shoulder, elbow, wrist, knee, ankle } of r.limbs) {
    g.at(shoulder)
    const x = s * 3
    g.loft(
      ink,
      [
        [-16, 10.5, 11, 0, x],
        [-7, 13, 13.3, 0, x],
        [9, 13.2, 13.5, 0, x],
        [14, 10.1, 10, 0, x],
      ],
      8,
      0.5
    )
    g.loft(
      purple,
      [
        [-9, 12.1, 13, 0, x],
        [-6, 14, 14.41, 0, x],
        [8, 14, 14.8, 0, x],
        [13, 10.61, 11.3, 0, x],
      ],
      8,
      0.57
    )
    for (let j = 0; j < 3; j++) {
      g.line(
        j === 1 ? frost : lilac,
        [
          [s * 3, 2 + j * 3, 15.1],
          [s * 12, 2 + j * 3, 13.9],
          [s * 17, 1 + j * 3, 8],
          [s * 17, 1 + j * 3, -8],
        ],
        0.74
      )
    }
    for (const z of [-8, 8]) g.gem(silver, [s * 16.7, -4, z], 1.51, 1.66, 1.66)
    g.at(elbow)
    g.loft(
      ink,
      [
        [-23, 8.22, 8.56],
        [-18, 10, 10.4],
        [1, 11, 11.49],
        [7, 9.78, 9.8],
      ],
      8,
      0.67
    )
    g.loft(
      steel,
      [
        [-21, 9, 9.1],
        [-17, 10.42, 11],
        [-3, 11.7, 12.27],
        [2, 11.26, 11.73],
      ],
      8,
      0.57
    )
    for (let j = 0; j < 3; j++) {
      const y = -17 + j * 5.31
      g.line(
        j === 2 ? frost : purple,
        [
          [s * 9.1, y, -9.41],
          [s * 11.83, y + 1, -3],
          [s * 11.93, y + 3, 6],
          [s * 8, y + 5, 10.4],
        ],
        1.51
      )
    }
    g.at(wrist)
    g.gem(lead, [s * 0.81, -5, 0], 6.6, 7, 7.1)
    for (let j = -1; j <= 1; j++) g.gem(lilac, [s * 6.81, -6, 3.1 * j], 1.32, 2.24, 1.29)
    g.at(knee)
    g.loft(
      steel,
      [
        [-36, 6.17, 7.16],
        [-26, 8.76, 9.7],
        [-8, 10.3, 10.6],
        [5, 8, 10.9],
      ],
      8,
      0.64
    )
    g.loft(
      purple,
      [
        [-17, 9.93, 10.43],
        [-10, 10.62, 11.19],
        [-2, 10.2, 11.58],
      ],
      8,
      0.65
    )
    g.gem(lead, [0, -6, 11.6], 6.72, 8.11, 1.6)
    for (let j = 0; j < 2; j++)
      g.line(
        frost,
        [
          [-4, -3 - j * 3.4, 13.1],
          [4, -3 - j * 3.4, 13.1],
        ],
        0.91
      )
    g.at(ankle)
    g.loft(
      lead,
      [
        [-7.8, 7.6, 14, 5.23],
        [-4.7, 7.82, 14, 5.31],
        [0.6, 7.3, 12.71, 4.34],
      ],
      10,
      0.6
    )
    g.loft(
      lilac,
      [
        [-6.3, 7.78, 14.35, 5.13],
        [-5.23, 7.92, 14.38, 5.1],
      ],
      10,
      0.6
    )
  }
}

function votary(g: Pattern, r: Body) {
  g.at(r.chest)
  // The segmented halo is mounted on the back, not the skull. The face
  // turns freely inside the opening while the ring leans with the torso.
  const halo: V = [0, 56, -17]
  ring(g, bronze, halo, 25.9, 2.67)
  ring(g, gold, [0, 56, -14.9], 26.71, 0.69)
  ring(g, orange, [0, 56, -19.2], 25.3, 0.96)
  for (let j = 0; j < 12; j++) {
    const a = (tau * j) / 12
    ring(g, amber, [0, 56, -16.5], 22.61, 1.04, a + 0.08, 0.38)
    const x = Math.cos(a),
      y = Math.sin(a)
    g.line(
      j % 3 === 0 ? gold : bronze,
      [
        [24.8 * x, 56 + 24.8 * y, -16.6],
        [28.4 * x, 56 + 28.4 * y, -16.6],
        [x * (j % 3 === 0 ? 34 : 30), 56 + y * (j % 3 === 0 ? 34 : 30), -16.6],
      ],
      [1.45, 1.33, 0.27]
    )
    g.gem(pearl, [26.1 * x, 56 + 26.1 * y, -14.3], 0.71)
  }
  for (const s of sides) {
    g.line(
      bronze,
      [
        [s * 6, 8, -14],
        [s * 14, 30, -15],
        [s * 16, 34, -16],
      ],
      2.34
    )
    for (let j = 0; j < 8; j++) {
      const angle = (j + 0.5) * 0.231
      const x = s * 17.82 * Math.sin(angle),
        z = 18.3 * Math.cos(angle) + 2
      const y = 43.7 - 18.2 * Math.cos(angle)
      g.gem(j % 3 === 1 ? gold : rust, [x, y, z], 3.14, 3.28, 3.14)
      g.gem(j % 3 === 1 ? pearl : orange, [x - 0.56, y + 1.6, z + 2.4], 0.77)
    }
  }
  g.gem(ink, [0, 21, 20], 3.3, 4.2, 1.2)
  ring(g, gold, [0, 21, 21.6], 2.93, 0.77)
  g.gem(orange, [0, 21, 22], 1.38)
  g.at(r.pelvis)
  g.loft(
    rust,
    [
      [1, 18.71, 15.03],
      [6, 19.04, 15.97],
      [11, 18.03, 15.28],
    ],
    14
  )
  g.loft(
    gold,
    [
      [5.57, 19.41, 16.1],
      [6.79, 19.54, 16.24],
    ],
    14
  )
  g.at(r.head)
  for (const s of sides) {
    g.line(
      gold,
      [
        [s * 1.7, 21, 15],
        [s * 4.1, 28, 10],
        [s * 13, 35, -1],
        [s * 15, 39, -6],
      ],
      [1.17, 2.19, 1.64, 0.09]
    )
    g.line(
      orange,
      [
        [s * 14, 10, 3],
        [s * 17, 8, 2],
        [s * 16.4, 1, 1],
        [s * 15.3, -4, 0.64],
      ],
      [0.82, 1.05, 1.3, 0.21]
    )
    g.gem(gold, [s * 16.1, 5.3, 1.8], 1.81)
  }
  g.gem(rust, [0, 23, 14], 3.23, 4.8, 1.66)
  g.gem(gold, [0, 23.1, 15.2], 1.73, 3.1, 1.24)
  for (const { s, hip, shoulder, elbow, wrist, knee } of r.limbs) {
    g.at(hip)
    // A divided skirt follows the two legs independently during the sweep.
    const cloth = (u: number, v: number, bias = 0): V => {
      const a = s * (u * 2.82 - 0.24)
      const length = 23 + 14 * u + 1.8 * Math.sin(7.5 * u)
      const width = 10.4 + 3.18 * v + bias
      return [s * 1.09 + width * Math.sin(a), 6 - v * length, 1.1 + (width + 3.61) * Math.cos(a)]
    }
    g.patch(rust, 13, 8, cloth)
    g.patch(orange, 13, 2, (u, v) => cloth(u, 0.68 + v * 0.29, 0.19))
    g.patch(gold, 13, 1, (u, v) => cloth(u, 0.83 + v * 0.068, 0.42))
    g.patch(gold, 1, 8, (u, v) => cloth(0.087 + u * 0.061, v, 0.38))
    g.at(shoulder)
    for (let j = 0; j < 3; j++)
      g.line(
        j === 1 ? gold : orange,
        [
          [s * 5, 10 - j * 3.7, 13],
          [s * 13, 10 - j * 3.7, 8],
          [s * 15, 10 - j * 3.7, -7],
        ],
        0.86
      )
    g.at(elbow)
    for (let j = 0; j < 6; j++) {
      const y = -20 + j * 3.06,
        k = 7.42 + j * 0.48
      g.loft(
        j === 0 || j === 5 ? gold : 0xffe6c6,
        [
          [y, k, k + 0.79],
          [y + 2.61, k + 0.62, k + 1.11],
        ],
        10,
        0.85
      )
    }
    g.at(wrist)
    g.gem(gold, [s * 3.25, -3.97, 0.2], 1.29, 2.27, 3.57)
    g.at(knee)
    for (let j = 0; j < 4; j++) {
      const y = -33 + j * 5,
        k = 7.84 + j * 0.55
      g.loft(
        j === 2 ? gold : orange,
        [
          [y, k, k + 0.86],
          [y + 3.13, k + 0.71, k + 0.84],
        ],
        11
      )
    }
    g.line(
      gold,
      [
        [0, 2, 12],
        [0, -11, 11],
        [0, -35, 8.36],
      ],
      [2.08, 1.34, 0.27]
    )
  }
}

export function kit(g: Pattern, id: number, r: Body) {
  if (id === 3) comet(g, r)
  else if (id === 4) bulwark(g, r)
  else votary(g, r)
}
