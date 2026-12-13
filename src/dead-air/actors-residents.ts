import type { Bone } from 'three'
import { Pattern, black, ink, sides, silver, tau } from './actors-mesh'
import { cast } from './actors-head'

// Port residents have workwear patterns of their own. Keep the same joint
// locations as the drivers to share the walk, gaze and hand gestures.
export const fabrics = [
  0x3e4655, 0x443146, 0x313247, 0x4a2e3a, 0x32363c, 0x384677, 0x332c42, 0x514448, 0x221f35, 0x403733, 0x697786,
  0x362c3a, 0x6d4836, 0x493450, 0x303a44, 0x322c40,
]
const shell = [true, false, true, false, false, true, true, false, false, true, false, true, true, true, false, false]
const caps = [
  'brim',
  'bun',
  'cap',
  'hood',
  'wave',
  'cap',
  'beanie',
  'tail',
  'bob',
  'brim',
  'wave',
  'bun',
  'beanie',
  'tail',
  'hood',
  'bob',
]
const longCoat = (look: number) => [1, 4, 6, 9, 10, 14].includes(look)

export function streetCoat(g: Pattern, id: number, look: number) {
  const [skin, , , , coat, stripe, glow, big] = cast[id]
  const w = big ? 1.18 : 1
  const p = fabrics[look],
    over = longCoat(look),
    zip = shell[look]
  const hem = over ? -15 : zip ? -6 : 4,
    width = over ? 21.6 : zip ? 17.6 : 15.8
  const courier = look === 2 || look === 5 || look === 12
  const scarf = look === 4 || look === 7 || look === 3 || look === 13
  g.loft(
    skin,
    [
      [30, 7.8, 7.5],
      [39, 5.51 + big, 6],
      [51, 6 + big, 6.21, 1.3],
    ],
    9
  )
  g.loft(
    p,
    [
      [-6, 16.3 * w, 11.3],
      [14, 14.4 * w, 10.8],
      [22, 17.42 * w, 13.3, 1.3],
      [33, 18.3 * w, 10.4],
      [37, 9.21 * w, 8.5],
    ],
    10
  )
  g.loft(
    coat,
    [
      [hem, width * w, over ? 16 : 12.5, -1.7],
      [hem + 4, (width + 0.86) * w, over ? 15.6 : 13.6, -1.2],
      [11, (over ? 15 : 16.5) * w, 12.4],
      [24, 18.4 * w, 13.5, 0.3],
      [32, 20.8 * w, 12.1],
      [38, 11.9 * w, 9.3],
    ],
    12,
    0.87
  )
  // A stand collar and a stitched rear yoke hide the open edge under a
  // swinging satchel. These are most visible boarding the coach.
  if (!scarf && look !== 15) {
    g.loft(
      p,
      [
        [31, 13.2 * w, 9.42],
        [36, 12.41 * w, 10.43],
        [41.73, 9.38 * w, 8.52],
      ],
      10
    )
    g.loft(
      stripe,
      [
        [40.2, 10.31 * w, 9.23],
        [41.37, 9.74 * w, 8.96],
      ],
      10
    )
  }
  g.line(
    coat,
    [
      [-18 * w, 29, -5.75],
      [-13 * w, 30.42, -10.71],
      [-5, 30.1, -11.72],
      [9, 30.14, -11.27],
      [18 * w, 30, -5.63],
    ],
    [1.32, 3.8, 4.51, 4.41, 1.45],
    [0, 0, -1],
    0.54
  )
  g.line(
    p,
    [
      [-17 * w, 26.83, -7.12],
      [-12 * w, 26.67, -12.17],
      [-2, 25.64, -13.37],
      [9, 26.11, -12.61],
      [18 * w, 27.28, -7.32],
    ],
    [0.13, 0.48, 0.56, 0.58, 0.21]
  )
  if (zip) {
    g.line(
      ink,
      [
        [0, hem + 1, 12],
        [0, 9, 12.87],
        [0, 23, 14.86],
        [0, 31, 12.67],
        [0, 37, 10],
      ],
      1.07
    )
    g.line(
      silver,
      [
        [0, hem + 1, 12.74],
        [0, 12, 13.78],
        [0, 23, 15.77],
        [0, 35, 12.17],
      ],
      0.24
    )
    g.gem(stripe, [0, 30, 14.14], 0.82, 1.47, 0.73)
    g.loft(
      p,
      [
        [hem - 1, width * w, over ? 16.1 : 12.79, -1.61],
        [hem + 2.86, (width + 1) * w, over ? 16.5 : 13.91, -1.2],
      ],
      12,
      0.88
    )
  } else {
    g.panel(p, [-6.2, 36.8, 11], [-8, 24, 15.13], [0, 17, 14.6], [8, 24, 15.13], [6.2, 36.8, 11])
    for (const s of sides) {
      g.line(
        stripe,
        [
          [s * 12, 32, 10.44],
          [s * 7, 26, 15],
          [0, 17, 15],
        ],
        [3.8, 3.54, 0.12],
        [0, 0, 1],
        0.46
      )
      g.line(
        black,
        [
          [0, 17, 15],
          [s * 3, hem * 0.48 + 4, 13.85],
          [s * 6, hem, over ? 14.1 : 11.2],
        ],
        0.78
      )
    }
  }
  if (over) {
    g.loft(
      ink,
      [
        [1, 19.55 * w, 15.92, -0.5],
        [6.43, 18.19 * w, 14.94, -0.4],
      ],
      10,
      0.78
    )
    g.gem(silver, [0, 3.73, 14.81], 4.21, 2.1, 1.04)
    for (const s of sides)
      g.line(
        p,
        [
          [s * 13, 1.3, 11],
          [s * 16, -12.1, 11.68],
        ],
        [1.04, 0.23]
      )
  }
  if (scarf) {
    g.loft(
      stripe,
      [
        [32, 13.31 * w, 11.76],
        [37, 16.61 * w, 14, 1.61],
        [41, 14.44 * w, 13],
        [45.7, 12.17 * w, 10.4],
      ],
      9,
      0.88
    )
    g.line(
      p,
      [
        [-12, 41, 9],
        [-5, 37, 15],
        [11, 39, 12],
      ],
      [0.17, 1.1, 0.07]
    )
    g.line(
      stripe,
      [
        [9, 37, 13],
        [12, 26, 14.6],
        [8, 17, 14.3],
        [11, 6, 13.48],
      ],
      [3.64, 4, 3.46, 2.76],
      [0, 0, 1],
      0.37
    )
  } else if (look % 2 === 0) {
    g.loft(
      p,
      [
        [31, 13.35 * w, 11],
        [36, 17.73 * w, 14.2, -4.5],
        [44, 11.23 * w, 9.38, -1.8],
      ],
      10
    )
  }
  for (const s of sides) {
    g.line(
      stripe,
      [
        [s * 8, 35, -8],
        [s * 17, 34, -8.7],
        [s * 19, 35, 3.31],
        [s * 14, 32, 10.11],
      ],
      1.26
    )
    g.line(
      p,
      [
        [s * 16, 17, 9],
        [s * 13, 13, 9.7],
        [s * 7, 10, 12.41],
      ],
      1.11
    )
  }
  if (courier) {
    g.loft(
      p,
      [
        [-1, 13, 6, -14],
        [4.3, 17, 7.93, -16.3],
        [29.5, 17.6, 7.94, -16.3],
        [32, 13, 6, -14.5],
      ],
      10,
      0.49
    )
    g.loft(
      stripe,
      [
        [18, 17.9, 8.33, -16.2],
        [24, 17.9, 8.33, -16.2],
      ],
      10,
      0.49
    )
    g.loft(
      ink,
      [
        [1, 13.7, 2.3, -23],
        [14, 13.6, 2.4, -23],
      ],
      8,
      0.58
    )
    for (const s of sides) {
      g.line(
        black,
        [
          [s * 11, 25, -13],
          [s * 16, 39, -4],
          [s * 14, 38, 7],
          [s * 11, 23, 13.4],
          [s * 13, 4, 10.3],
        ],
        2.04
      )
      g.line(
        glow,
        [
          [s * 8.46, 6, -25.5],
          [s * 8.46, 12, -25.5],
        ],
        0.68
      )
    }
  } else if (look % 3 === 0 || look === 8) {
    g.line(
      ink,
      [
        [-16, 22, -11],
        [-15, 38, -5],
        [-14, 35, 9],
        [-8, 25, 14.43],
        [10, 10, 14.44],
        [16, -1, 8.56],
      ],
      2.73,
      [0, 0, 1],
      0.42
    )
    g.loft(
      p,
      [
        [-7, 6.3, 5, 9.43, 14.42],
        [3, 7.56, 6, 10.2, 13],
        [7.2, 7.7, 5.3, 11, 13],
      ],
      8,
      0.69
    )
    g.gem(glow, [13, 2.6, 16.9], 1.21, 0.68, 0.67)
  }
}

export function streetLimbs(
  g: Pattern,
  id: number,
  look: number,
  s: number,
  shoulder: Bone,
  elbow: Bone,
  wrist: Bone,
  hip: Bone,
  knee: Bone,
  tailored = false
) {
  const [skin, , , , coat, stripe, , big] = cast[id]
  const p = fabrics[look]
  const w = big ? 1.17 : 1,
    baggy = shell[look]
  const upper = look === 1 || look === 4 || look === 10 || look === 13 ? p : coat
  g.at(shoulder)
  g.loft(
    upper,
    [
      [-30, 5.9 * w, 6.3 * w],
      [-25, 7.23 * w, 7.68 * w],
      [-18, 6.77 * w, 7.4 * w],
      [-7, 8.72 * w, 8.88 * w],
      [1, 8.9 * w, 9.1 * w],
      [6.5, 6.67 * w, 7.11 * w],
      [8.31, 2, 2],
    ],
    9
  )
  if (look % 3 !== 1)
    g.loft(
      stripe,
      [
        [-13, 8 * w, 8.38 * w],
        [-9, 8.86 * w, 8.97 * w],
      ],
      9
    )
  g.at(elbow)
  const bare = look === 0 || look === 7 || look === 8 || look === 15
  g.loft(
    bare ? skin : upper,
    [
      [-24, 4.11 * w, 4.38 * w],
      [-19, 4.76 * w, 5.27 * w],
      [-12, 5.46 * w, 6 * w],
      [-6, 6.7 * w, 6.78 * w],
      [1, 6.41 * w, 6.4 * w],
      [4, 4, 5],
    ],
    9
  )
  g.loft(
    p,
    [
      [-24, 4.77 * w, 5.17 * w],
      [-19, 5.24 * w, 5.52 * w],
    ],
    9
  )
  if (!tailored) {
    g.at(wrist)
    g.loft(
      bare ? skin : ink,
      [
        [-10.6, 1.31 * w, 2.77 * w, 0, -s],
        [-8, 2.66 * w, 4.1 * w],
        [-4, 3.1 * w, 4.44 * w],
        [1.8, 2.66 * w, 3.4 * w],
      ],
      8
    )
    g.gem(bare ? skin : ink, [-s * 1.83, -5.7, 3.71], 1.64, 3.2, 1.7)
  }
  const r = baggy ? 8.21 : 6.42
  g.at(hip)
  g.loft(
    p,
    [
      [-44, r * w, r * w],
      [-38, (r + 0.27) * w, (r + 0.26) * w],
      [-24, (r + 1.11) * w, 9.12 * w],
      [-10, 9.64 * w, 10.3 * w],
      [2, 9.32 * w, 10.46 * w],
    ],
    10
  )
  if (baggy)
    g.loft(
      upper,
      [
        [-29, 3.01, 6.2, 0, s * 9 * w],
        [-18, 3.22, 6.4, 0, s * 9 * w],
      ],
      8,
      0.71
    )
  g.at(knee)
  g.loft(
    p,
    [
      [-43, 5.4 * w, 5.3 * w],
      [-34, r * w, 7.21 * w],
      [-31, 6.4 * w, 6.1 * w],
      [-20, r * w, 7.6 * w, -1],
      [-13, (r + 0.31) * w, 8 * w, -1.1],
      [-6, r * w, 7.1 * w],
      [3, r * w, r * w],
    ],
    9
  )
  g.loft(
    ink,
    [
      [-41, 6.2 * w, 7 * w],
      [-31, (r + 0.26) * w, 7.51 * w],
      [-25, (r + 0.36) * w, 7.92 * w],
    ],
    9
  )
  if (!baggy)
    g.loft(
      stripe,
      [
        [-27, (r + 0.57) * w, 8.62 * w],
        [-24, (r + 0.57) * w, 8.81 * w],
      ],
      9
    )
}

export function streetHair(g: Pattern, id: number, look: number, hair: Bone) {
  const [, , base, glint, coat, stripe, , big] = cast[id]
  const w = big ? 1.07 : 1
  const style = caps[look],
    p = fabrics[look]
  g.loft(
    base,
    [
      [6.1, 9 * w, 5, -6.8],
      [13, 12.5 * w, 8.3, -5.6],
      [20, 12.7 * w, 10.6, -3.3],
      [23.4, 12.9 * w, 13.2],
      [28, 10, 10],
      [30.7, 6, 6],
    ],
    12
  )
  if (style === 'hood') {
    g.loft(
      coat,
      [
        [1.3, 12, 10, -4],
        [9, 16.51, 13.67, -4.61],
        [22, 16, 14, -4],
        [32, 11, 11],
        [35, 4, 6],
      ],
      12
    )
    g.line(
      stripe,
      [
        [-12, 6, 5],
        [-14, 16, 6],
        [-9.4, 27, 10],
        [0, 31, 11],
        [9.4, 27, 10],
        [14, 16, 6],
        [12, 6, 5],
      ],
      1
    )
  } else if (style === 'brim' || style === 'cap' || style === 'beanie') {
    const cap = style === 'cap',
      hat = style === 'brim'
    g.loft(
      cap ? coat : p,
      [
        [19, 14.6 * w, 14.33],
        [24, 14.2 * w, 14.73],
        [30, 11 * w, 11],
        [32.5, 6, 7],
      ],
      12,
      0.84
    )
    g.loft(
      stripe,
      [
        [19, 14.9 * w, 15],
        [22.3, 14.96 * w, 15.5],
      ],
      12
    )
    if (cap)
      g.loft(
        p,
        [
          [19, 13.53, 7.24, 13.4],
          [20, 13.43, 7.19, 13.4],
        ],
        10,
        0.62
      )
    if (hat)
      g.loft(
        coat,
        [
          [19.1, 20.5, 20.36, 1.3],
          [20.7, 19, 19.5, 1.3],
        ],
        14
      )
    if (style === 'beanie') g.gem(coat, [0, 33, -4], 5.24)
  } else {
    for (let i = 0; i < 14; i++) {
      const a = (i * tau) / 14,
        x = Math.sin(a),
        z = Math.cos(a)
      g.line(
        i % 3 ? base : glint,
        [
          [x * 4, 29, z * 4],
          [x * 11.54, 26.4, z * 11.9],
          [x * 15, 20, z * 14.64],
          [x * 13 - 2.6, (z > 0.66 ? 16.31 : 8.21) + Math.sin(i) * 1.81, z * 13.9],
        ],
        [3, 4, 3.6, 0.02],
        [x, 0.5, z],
        0.81
      )
    }
    if (style === 'bun') {
      g.gem(base, [0, 30, -9.41], 8.3, 8.5, 9.1)
      g.line(
        stripe,
        [
          [-12, 29, -5.13],
          [12, 32, -4.12],
        ],
        0.7
      )
    } else {
      const q = style === 'tail'
      const depth = q ? -42 : style === 'wave' ? -40 : -17
      g.at(hair)
      for (let j = -5; j <= 5; j++) {
        const a = j * 0.305,
          x = Math.sin(a) * (q ? 0.49 : 1),
          z = -Math.cos(a)
        g.line(
          j % 4 ? base : glint,
          [
            [x * 7, 5, z * 8],
            [x * 13, 1, z * 13],
            [x * 16, -8, z * 15],
            [x * 14, depth * 0.79, z * 16 - 7],
            [x * 13 - 2, depth + Math.sin(j) * 4.3, z * 14 - 9],
          ],
          [3, 4.6, 4.1, 3.2, 0.11],
          [x, 0, z],
          0.86
        )
      }
    }
  }
}
