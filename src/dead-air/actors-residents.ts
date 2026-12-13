import type { Bone } from 'three'
import { Pattern, black, ink, sides, silver } from './actors-mesh'
import { cast } from './actors-head'

// Port residents have workwear patterns of their own. Keep the same joint
// locations as the drivers to share the walk, gaze and hand gestures.
export const fabrics = [
  0x3e4655, 0x443146, 0x313247, 0x4a2e3a, 0x32363c, 0x384677, 0x332c42, 0x514448, 0x221f35, 0x403733, 0x697786,
  0x362c3a, 0x6d4836, 0x493450, 0x303a44, 0x322c40, 0x24203d, 0x18263c, 0x4d273a, 0x292a40,
]
const shell = [
  true,
  false,
  true,
  false,
  false,
  true,
  true,
  false,
  false,
  true,
  false,
  true,
  true,
  true,
  false,
  false,
  true,
  true,
  false,
  true,
]
const longCoat = (look: number) => [1, 4, 6, 9, 10, 14].includes(look)

export function streetCoat(g: Pattern, id: number, look: number) {
  const [skin, , , , coat, stripe, glow, big] = cast[id]
  const w = big ? 1.18 : 1
  const p = fabrics[look],
    over = longCoat(look),
    zip = shell[look]
  const hem = look === 10 ? -23 : look === 4 ? -18 : look === 9 ? -9 : look === 18 ? -17 : over ? -15 : zip ? -6 : 4,
    width = look === 10 || look === 4 ? 23.53 : over ? 21.6 : zip ? 17.6 : 15.8
  const courier = look === 2 || look === 5 || look === 12 || look === 17
  const scarf = look === 4 || look === 7 || look === 3 || look === 13
  g.rim = big ? -4 : -3
  g.loft(
    skin,
    [
      [30, 10.8 + big, 8.67],
      [36, 7.04 + big, 7.3],
      [40.5, 5.55 + big * 1.76, 5.96, 0.21],
      [46, 5.39 + big * 1.83, 6.18, 0.77],
      [52.7, 6.75 + big * 1.64, 7.19, 0.97],
    ],
    g.civilian ? 10 : 21
  )
  g.rim = 0.44
  if (!g.civilian && (look === 0 || look === 7 || look >= 15)) return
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
    for (let i = 0; i < 2; i++) {
      const y = 38 + i * 2.9
      g.line(
        i ? p : stripe,
        [
          [-14.14 * w, y + 2.67, 4.4],
          [-11 * w, y + 1.66, 9.41],
          [-6 * w, y - 1.11, 14.01 - i * 0.87],
          [2.43 * w, y - 1.4, 15.17 - i * 1.41],
          [9.67 * w, y + 1.14, 10.48 - i * 1.01],
          [13.46 * w, y + 2.21, 6.21],
        ],
        [0.11, 0.74, 1.14, 1.1, 0.69, 0.14],
        [0, 0, 1],
        0.58
      )
    }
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
  // Reserve the contrast panels and tools for the job they belong to.
  // They read first from behind, then the shoulder when the wearer turns.
  if (look === 9 || look === 6) {
    g.loft(
      ink,
      [
        [8, 18.42 * w, 14.23],
        [10.62, 17.92 * w, 14.06],
      ],
      8
    )
    g.loft(
      p,
      [
        [8.2, 6.99, 4.41, 12.41, -11.43],
        [16.4, 6.79, 4.12, 12.21, -11.43],
      ],
      8,
      0.47
    )
    g.loft(
      stripe,
      [
        [15.31, 7.23, 4.61, 12.35, -11.43],
        [16.61, 7.21, 4.41, 12.24, -11.43],
      ],
      8,
      0.51
    )
    for (const a of sides) {
      const x = a * 13.11 * w
      g.line(
        stripe,
        [
          [x, 9.24, 10.26],
          [x * 0.86, 18.13, 13.43],
          [x * 0.89, 27.61, 12.3],
          [x * 0.93, 34.8, 9.46],
          [x, 38.18, 1.34],
          [x, 36.03, -8.51],
          [x * 0.77, 29.3, -12.24],
          [0, 20.78, -14.37],
          [-x, 9.41, -10.43],
        ],
        2.11,
        [0, 0, 1],
        0.46,
        4
      )
    }
  }
  if (look === 18) {
    g.loft(
      0xf4dac4,
      [
        [-18, 23.21, 15.92],
        [-4, 19.36, 14.84],
        [12, 17.88, 14.21],
        [18, 18.91, 15.39, 0.69],
      ],
      8
    )
    g.panel(0xffdfbb, [-13, 17, 15.88], [13, 17, 15.88], [9.6, 32, 14.41], [-9.6, 32, 14.41])
  }
  if (look === 3 || look === 14) {
    // Weatherproof shoulder cape, folded away at the collar.
    g.loft(
      coat,
      [
        [24, 26.61 * w, 15.71, -1],
        [28.24, 26.21 * w, 15.49, -1.1],
        [36.67, 22.64 * w, 12.57, -1.41],
        [41, 14.76 * w, 12.47, -0.23],
      ],
      8
    )
    g.loft(
      stripe,
      [
        [24, 26.94 * w, 15.96, -1],
        [25.64, 26.86 * w, 15.81, -1],
      ],
      8
    )
  }
  if (look === 8 || look === 11 || look === 13) {
    g.loft(
      ink,
      [
        [4, 17.71, 13.92],
        [10, 17.54, 13.51],
      ],
      8,
      0.86
    )
    g.loft(
      stripe,
      [
        [3.64, 17.91, 14.41],
        [5.01, 17.87, 14.07],
      ],
      8,
      0.86
    )
    g.gem(silver, [0.71, 7.08, 13.47], 3.7, 2.1, 1.21)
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
    if (look === 17) {
      g.loft(
        0xe4e8db,
        [
          [-1, 17.81, 10.92, -21],
          [40, 18.62, 11.86, -21],
        ],
        8,
        0.41
      )
      g.panel(0x169999, [-6.6, 19, -33.16], [6.6, 19, -33.16], [6.6, 23, -33.18], [-6.6, 23, -33.18])
      g.panel(0x169999, [-2, 14, -33.26], [2, 14, -33.26], [2, 28, -33.28], [-2, 28, -33.28])
    }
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
  } else if (look === 9 || look === 8 || look === 16) {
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
  if (!tailored) {
    g.at(shoulder)
    g.loft(
      upper,
      [
        [-29, 5.94 * w, 6.46 * w],
        [-25, 7.23 * w, 7.68 * w],
        [-18, 6.77 * w, 7.4 * w],
        [-7, 8.72 * w, 8.88 * w],
        [1, 8.9 * w, 9.1 * w],
        [5.43, 7.36 * w, 7.59 * w],
        [8.17, 4.07, 4.01],
        [8.81, 0.32, 0.4],
      ],
      9
    )
    if (look === 9 || look === 3 || look === 6) {
      g.loft(
        p,
        [
          [-20, 7.5 * w, 7.36 * w],
          [-15, 7.31 * w, 7.91 * w],
        ],
        8
      )
    }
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
    const bare = [0, 7, 8, 15, 18, 19].includes(look)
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
    g.at(wrist)
    g.loft(
      bare && look !== 15 && look !== 0 ? skin : ink,
      [
        [-10.6, 1.31 * w, 2.77 * w, 0, -s],
        [-8, 2.66 * w, 4.1 * w],
        [-4, 3.1 * w, 4.44 * w],
        [1.8, 2.66 * w, 3.4 * w],
      ],
      8
    )
    g.gem(bare && look !== 15 && look !== 0 ? skin : ink, [-s * 1.83, -5.7, 3.71], 1.64, 3.2, 1.7)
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
        [-29, 2.71, 6.31, 0.87, s * 8.31 * w],
        [-18, 3.04, 6.63, 0.87, s * 8.72 * w],
      ],
      8,
      0.71
    )
  if (baggy && tailored) {
    g.loft(
      ink,
      [
        [-23.23, 3.32, 6.86, 0.89, s * 8.81 * w],
        [-20.11, 3.31, 6.79, 0.89, s * 8.86 * w],
      ],
      10,
      0.73
    )
    g.gem(silver, [s * (8.85 * w + 3.26), -21.77, 1.14], 0.37, 0.78, 0.91)
  }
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

// From the street camera the upper laces cover less than a pixel. Keep
// the rubber sole, colour stripe and rear reflector in the walk cycle.
export function commuterBoot(g: Pattern, id: number) {
  const [, , , , coat, , glow, large] = cast[id]
  const w = large ? 1.13 : 1
  g.loft(
    ink,
    [
      [-8, 6.27 * w, 12.76 * w, 5.51],
      [-5.47, 6.78 * w, 13.07 * w, 5.48],
    ],
    8,
    0.61
  )
  g.loft(
    black,
    [
      [-5.52, 6.76 * w, 13.12 * w, 5.48],
      [-2.17, 6.46 * w, 12.41 * w, 5.46],
      [1.61, 6.06 * w, 7.37 * w, 1.43],
      [6.76, 5.74 * w, 6.57 * w],
    ],
    8,
    0.67
  )
  g.loft(
    coat,
    [
      [-5.84, 6.85 * w, 13.27 * w, 5.47],
      [-4.8, 6.89 * w, 13.14 * w, 5.5],
    ],
    8,
    0.58
  )
  const heel = 5.48 - 13.06 * w
  g.panel(glow, [-2.7, -3.84, heel], [2.7, -3.84, heel], [2.7, -1.47, heel + 0.44], [-2.7, -1.47, heel + 0.44])
}
