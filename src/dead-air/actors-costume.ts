import type { HandJoints } from './actors-expression'
import type { Bone } from 'three'
import { insigniaBack, tailoredSleeve } from './actors-studio'
import { receiver } from './actors-vera'
import { cast, isGuard } from './actors-head'
import { Pattern, black, ink, pearl, sides, silver, steel, type V } from './actors-mesh'

export function costume(g: Pattern, id: number) {
  const [skin, shade, , , coat, stripe, glow, big] = cast[id]
  const guard = isGuard(id)
  const w = big ? 1.24 : 1,
    d = big ? 1.12 : 1
  const p = (x: number, y: number, z: number): V => [x * w, y, z * d]

  // The collarbone flares out beneath the jacket. The head overlap and
  // under-chin colour are continuous even in a low-angle profile shot.
  const n = big ? 1.49 : 1
  const flesh = guard ? steel : skin
  g.rim = guard ? 0.19 : big ? -4 : -3
  g.loft(
    flesh,
    [
      [31, 15.2 * w, 9.86, 1.4],
      [36, 10.43 * n, 7.55 * n, 1.08],
      [40, 6.41 * n, 6.14 * n, 0.64],
      [44, 5.75 * n, 6.31 * n, 0.53],
      [49, 6.07 * n, 6.56 * n, 0.71],
      [53, 6.32 * n, 5.53 * n, 0.2],
    ],
    20
  )
  g.rim = 0.17
  if (!big && id !== 2 && id !== 6 && id !== 9) {
    const chrome = id === 8
    g.loft(
      chrome ? steel : ink,
      [
        [40.13, 6.81, 6.72, 0.8],
        [43.22, 6.38, 6.66, 0.52],
      ],
      18
    )
    for (const y of [40.35, 42.96])
      g.loft(
        chrome ? silver : 0x54445f,
        [
          [y, 6.89, 6.69, 0.75],
          [y + 0.21, 6.78, 6.76, 0.71],
        ],
        16
      )
    g.line(
      chrome ? pearl : silver,
      [
        [-3.61, 41.47, 6.3],
        [0, 41.47, 7.56],
        [3.62, 41.47, 6.3],
      ],
      0.38
    )
    g.gem(ink, [0, 41.48, 7.77], 1.28, 1.18, 0.54)
    g.gem(glow, [0, 41.48, 8.1], 0.71, 0.59, 0.37)
  }
  for (const s of sides) {
    if (!guard && (big || id === 2 || id === 6)) {
      g.lock(
        shade,
        [
          [s * 8.17 * n, 37.83, 6.14 * n],
          [s * 6.1 * n, 37.18, 7.33 * n],
          [s * 0.75 * n, 35.42, 8.89 * n],
        ],
        [0.09, 0.24, 0.02]
      )
    }
  }
  if (id === 1)
    g.line(
      0xb46749,
      [
        [-1.42, 42.21, 9.73],
        [0, 40.92, 9.9],
        [1.84, 42.44, 9.27],
      ],
      [0.04, 0.43, 0.01]
    )
  if (id === 2 || id === 6) {
    for (const s of sides)
      g.line(
        silver,
        [
          [s * 6, 39.61, 4.84],
          [s * 5.36, 37.14, 8.52],
          [s * 2.7, 34.2, 10.93],
          [0, 33.11, 11.44],
        ],
        0.18
      )
    g.gem(ink, [0, 32.36, 11.82], 0.95, 1.31, 0.45)
    g.gem(glow, [0, 32.36, 12.24], 0.63, 0.88, 0.25)
  }
  g.rim = 1
  g.loft(
    black,
    [
      [-5, 14.2 * w, 10.1 * d],
      [3, 11.6 * w, 8.5 * d],
      [11, 12.2 * w, 8.9 * d],
      [23, 16 * w, 11.8 * d, 2.4],
      [28, 16.8 * w, 11.6 * d, 2.2],
      [33.7, 18.6 * w, 9.6 * d],
      [37.2, 10 * w, 7.3 * d],
    ],
    16
  )
  g.loft(
    id === 2 ? skin : ink,
    [
      [-3, 14.35 * w, 10.12 * d],
      [3, 12.1 * w, 9.22 * d],
      [6.8, 12.5 * w, 9.46 * d],
    ],
    16
  )
  if (id === 2) {
    g.loft(
      ink,
      [
        [6.66, 12.56, 9.63],
        [8.44, 12.65, 9.64],
      ],
      16
    )
    g.line(
      silver,
      [
        [0, 0, 10.2],
        [0, 2.1, 9.5],
      ],
      0.34
    )
  }
  const hem = id === 2 ? 15 : big ? -1 : id === 9 ? -2 : id === 8 ? 2 : 7
  // Continuous back panel with a separate rolled hem and three-piece yoke.
  g.loft(
    coat,
    [
      [hem, 14.7 * w, 6.4 * d, -5 * d],
      [hem + 3, 16.3 * w, 7.2 * d, -5.3 * d],
      [23, 18.5 * w, 8 * d, -5.1 * d],
      [32, 21 * w, 8.9 * d, -4.5 * d],
      [37, 15.4 * w, 7.8 * d, -4.6 * d],
    ],
    12,
    0.81
  )
  g.loft(
    ink,
    [
      [hem - 1.8, 14 * w, 6.4 * d, -5 * d],
      [hem + 0.5, 15 * w, 6.9 * d, -5 * d],
    ],
    12
  )
  for (const s of sides) {
    // Layer each jacket around the front opening. The outside edge blends
    // into the upper arm at the shoulder and flares away from the hips.
    const bottom = 10.3 * s
    g.loft(
      coat,
      [
        [hem, 6.3 * w, 8 * d, 2, bottom * w],
        [hem + 3, 6.7 * w, 9.6 * d, 2.9, bottom * w],
        [22, 7.1 * w, 11.45 * d, 3.2, s * 12 * w],
        [31, 8.7 * w, 11.5 * d, 2.2, s * 12 * w],
        [36.5, 7.8 * w, 9.2 * d, 1.1, s * 11.5 * w],
      ],
      10,
      0.73
    )
    for (let j = 0; j < 3; j++) {
      g.line(
        ink,
        [
          p(s * (5.4 + j * 0.5), 14.3 + j * 3.2, 11.8 + j * 0.6),
          p(s * (5.7 + j * 0.5), 15.4 + j * 3.2, 11.98 + j * 0.6),
        ],
        0.59
      )
    }
    g.line(stripe, [p(s * 5, hem, 10.1), p(s * 5.9, 22, 11.9), p(s * 6.5, 30, 12.3)], 0.43)
    g.panel(coat, p(s * 3.8, 24.7, 14.6), p(s * 9.8, 39.9, 9.5), p(s * 17.5, 32, 12.4))
    g.line(stripe, [p(s * 3.8, 24.7, 14.6), p(s * 17.5, 32, 12.4), p(s * 9.8, 39.9, 9.5)], [0.23, 0.64, 0.34])
    g.gem(pearl, p(s * 13.5, 32, 13.7), 0.89)
    g.line(ink, [p(s * 3.7, 27, 14.8), p(s * 10, 40, 10.1), p(s * 10, 35, 7.1)], [0.38, 0.86, 0.09])
    g.line(
      coat,
      [p(s * 9, 35, 8.2), p(s * 13.8, 41.6, 6), p(s * 13, 43.1, -6.3), p(0, 43.6, -10.6)],
      [4.1, 6.2, 7.5, 7.3],
      [s, 0, -0.5],
      0.43,
      8
    )
    g.line(stripe, [p(s * 12.8, 44.6, 7), p(s * 13.1, 47.8, -5.3), p(0, 48, -11.2)], 0.46)
    if (id === 1) {
      g.lock(
        0x303426,
        [p(s * 10, 34, 11.7), p(s * 14.1, 41.1, 7.51), p(s * 13.72, 44.91, -2.61), p(0, 44.4, -9.6)],
        [2.42, 3.74, 4.51, 5.13],
        [s, 0, -0.5],
        0.43
      )
      for (let j = 0; j < 3; j++) {
        g.line(
          0x34362b,
          [
            p(s * (14.7 - j * 0.83), 45.3 - j * 3.2, 7.25),
            p(s * (12.67 - j * 0.84), 43.17 - j * 3.2, 9.52),
            p(s * (11.2 - j * 0.76), 42.44 - j * 3.2, 10.01),
          ],
          [0.09, 0.57, 0.07]
        )
      }
      g.line(steel, [p(s * 7.4, 34, 10.7), p(s * 4.7, 24.7, 14.5), p(0, 19.8, 14.6)], 0.35)
      g.gem(silver, p(0.61 * s, 18.6, 14.6), 1.26, 2.03, 0.46)
    }
    if (id === 0 || id === 8) {
      g.line(ink, [p(s * 5, 4.7, 10.4), p(s * 4.5, 9.1, 10.6), p(s * 5.2, 16.2, 11.8), p(s * 6.4, 23.8, 13.3)], 0.44)
      for (let j = 0; j < 2; j++) {
        g.line(black, [p(s * 12, 13.3 + j * 2.14, 13.65), p(s * 9.1, 15.2 + j * 2.14, 13.43)], [0.85, 0.11])
      }
    }
    if (guard || big) {
      g.line(
        ink,
        [
          p(s * 10, 1, 13),
          p(s * 12, 22, 15.5),
          p(s * 11.5, 35, 13.8),
          p(s * 12, 40.1, 0),
          p(s * 11, 35, -11.5),
          p(s * 7.5, 2, -11.4),
        ],
        2.43,
        [0, 0, 1],
        0.42
      )
      for (let i = 0; i < 3; i++) {
        g.line(steel, [p(s * 9, 11 + i * 2.8, 15), p(s * 14, 11 + i * 2.8, 15)], 0.74)
      }
    }
    if (id < 3) continue
    // Shoulder piping and the back emblem are readable from the chase camera.
    g.line(stripe, [p(s * 18, 30, -10), p(s * 10, 31.7, -13.1), p(0, 31, -13.87)], 0.64)
    g.line(ink, [p(s * 14, hem + 2.3, -9.5), p(s * 8, hem + 2, -11.9), p(0, hem + 1, -12.64)], 0.76)
    g.line(
      stripe,
      [p(s * 17.6, 25.9, -8.67), p(s * 14.7, 20.7, -11.2), p(s * 13.8, hem + 4.3, -9.93)],
      [0.44, 0.77, 0.34]
    )
    for (let i = 0; i < 2; i++) {
      g.line(
        id === 2 ? coat : ink,
        [p(s * 14, 20.2 + i * 2.69, -11.44), p(s * 9.41, 18.4 + i * 2.69, -12.98)],
        [0.81, 0.04]
      )
    }
    g.line(black, [p(s * 10.8, 28.5, -12.45), p(0, hem + 5.5, -13.45)], 1.5)
    g.line(
      id === 2 ? ink : pearl,
      [p(s * 11, 29.5, -13.46), p(s * 5.7, 26.4, -14.1), p(0, hem + 5.2, -14.32)],
      [0.45, 1.86, 0.55]
    )
    g.line(glow, [p(s * 11, 25.3, -12.63), p(s * 6, 22.7, -14.12)], [0.15, 0.86])
  }
  if (id === 9) receiver(g)
  if (id < 3) insigniaBack(g, id)
  else {
    g.gem(ink, p(0, 27, -13.41), 3.9, 3.9, 0.75)
    g.gem(glow, p(0, 27, -14), 2.8, 2.8, 0.51)
    for (let i = 0; i < 3; i++) {
      g.line(ink, [p(-3, 25 + i * 1.12, -14.64), p(3, 25 + i * 1.12, -14.64)], 0.24)
    }
  }
  if (id === 7) {
    g.line(black, [p(-12, 36, 10.5), p(-6, 27.1, 14.8), p(8, 11.7, 15.8), p(11.9, 0.5, 13)], 3.8, [0, 0, 1], 0.47)
  }
  if (guard) {
    if (id === 3) {
      g.loft(
        stripe,
        [
          [36, 9, 9],
          [42, 12.2, 12.6],
          [47, 11.77, 11.29],
        ],
        10
      )
    }
    g.loft(
      black,
      [
        [6, 14 * w, 12.6 * d, 2],
        [23, 18.6 * w, 15 * d, 2.3],
        [32, 15 * w, 12 * d, 3],
      ],
      8,
      0.72
    )
    g.line(glow, [p(-10, 25, 16), p(0, 20, 17.5), p(10, 25, 16)], 0.8)
  }
}

export function belt(g: Pattern, id: number) {
  const [, , , , coat, stripe, glow, big] = cast[id]
  const w = big ? 1.11 : 1
  g.loft(
    black,
    [
      [-11, 12.3 * w, 8.5],
      [-4, 17.6 * w, 12.3, -1.6],
      [2, 16.1 * w, 11.6],
      [9, 13.5 * w, 9.3],
    ],
    14
  )
  g.loft(
    ink,
    [
      [1.8, 16.8 * w, 12.3],
      [7, 15.4 * w, 11],
    ],
    14
  )
  for (const s of sides) {
    g.line(
      steel,
      [
        [s * 6, 7.2, 10.3],
        [s * 7, 1, 11.72],
      ],
      1.42
    )
    g.loft(
      black,
      [
        [-4.1, 4.1, 3.4, -7, s * 13.8],
        [3.7, 5.14, 4.6, -7, s * 13.6],
        [6.3, 4.5, 4.1, -7, s * 13.5],
      ],
      8,
      0.47
    )
    g.line(
      coat,
      [
        [s * 9.7, 2, -11.1],
        [s * 17, 2, -11.1],
      ],
      0.83
    )
    g.gem(stripe, [s * 13.3, 2, -11.95], 0.62)
  }
  g.gem(steel, [0, 4.4, 12.2], 4.2, 2.8, 1.26)
  g.gem(glow, [0, 4.4, 13.4], 2.3, 1.3, 0.61)
  g.line(
    steel,
    [
      [-8.6, 6.1, -10.6],
      [0, 6.1, -11.4],
      [8.6, 6.1, -10.6],
    ],
    0.63
  )
  g.line(
    coat,
    [
      [-12.1, 6.4, -8],
      [-15.4, 0, -11.5],
      [-13, -14.3, -14.4],
      [-17, -23.3, -14.6],
    ],
    [2.4, 2.3, 2.7, 1.4],
    [0, 0, 1],
    0.21
  )
  g.line(
    stripe,
    [
      [-13.6, -14.5, -15],
      [-16.3, -22.7, -15.2],
    ],
    0.44
  )
}

export function sleeve(g: Pattern, id: number, s: number) {
  const [, , , , coat, stripe, glow, big] = cast[id]
  const w = big ? 1.22 : 1
  g.loft(
    coat,
    [
      [-29.6, 5.7 * w, 5.7 * w],
      [-26, 6.4 * w, 7.2 * w, -1.7],
      [-23, 6.5 * w, 6.7 * w, 0.7],
      [-21, 7.2 * w, 7.7 * w, -0.2],
      [-14, 7.6 * w, 7.9 * w],
      [-6, 8.7 * w, 9 * w, -0.5],
      [2, 8.3 * w, 8.8 * w],
      [6, 6.9 * w, 7.5 * w],
      [8, 3.2 * w, 3.4 * w],
    ],
    10
  )
  g.loft(
    black,
    [
      [-22.8, 7.3 * w, 7.6 * w],
      [-19.6, 7.3 * w, 7.8 * w],
    ],
    10
  )
  g.loft(
    stripe,
    [
      [-18.2, 7.5 * w, 7.9 * w],
      [-16.9, 7.6 * w, 7.9 * w],
    ],
    10
  )
  g.line(
    stripe,
    [
      [s * 3, 6.2, 4 * w],
      [s * 7.6 * w, 2.2, 3.9 * w],
      [s * 7.1 * w, -14.4, 3 * w],
    ],
    [0.35, 0.94, 0.3]
  )
  for (let j = 0; j < 2; j++) {
    g.line(
      ink,
      [
        [s * 4.7 * w, -12 - 2.5 * j, -6.4 * w],
        [s * 2.7 * w, -11 - 2.5 * j, -7.87 * w],
        [s * 0.31 * w, -10 - 2.5 * j, -8.5 * w],
      ],
      [0.21, 0.67, 0.05]
    )
  }
  if (id < 3) tailoredSleeve(g, id, s)
  else {
    g.gem(ink, [s * 8.1 * w, -8, -0.72], 1.5, 4.6, 4.2)
    g.line(
      glow,
      [
        [s * (8.1 * w + 1.42), -6.2, -3.1],
        [s * (8.1 * w + 1.75), -10.3, 0],
        [s * (8.1 * w + 1.42), -6.2, 2],
      ],
      0.64
    )
  }
  if (id === 5) {
    g.loft(
      black,
      [
        [-12, 11.5 * w, 12.1 * w],
        [-5, 12.23 * w, 12.6 * w],
        [9, 11.42 * w, 10.8 * w],
        [14, 8.82 * w, 8.43 * w],
      ],
      8,
      0.61
    )
    g.loft(
      coat,
      [
        [-11, 12.45 * w, 12.71 * w],
        [-7.21, 12.73 * w, 12.94 * w],
      ],
      8,
      0.61
    )
    for (let j = 0; j < 3; j++) {
      g.line(
        stripe,
        [
          [s * 12 * w, -5, (j - 1) * 3.15],
          [s * 11.03 * w, 9, (j - 1) * 3.15],
        ],
        0.74
      )
    }
  } else if (isGuard(id) || id === 7) {
    g.loft(
      steel,
      [
        [-7, 9.1 * w, 9.6 * w],
        [2, 9.4 * w, 10 * w],
        [9, 7.4 * w, 7.8 * w],
      ],
      8
    )
    g.line(
      glow,
      [
        [s * 9.15 * w, -3.6, 0.3],
        [s * 8.2 * w, 7.6, 0.3],
      ],
      0.68
    )
  }
}

export function forearm(g: Pattern, id: number, s: number) {
  const [skin, , , , coat, , glow, big] = cast[id]
  const w = big ? 1.19 : 1
  g.loft(
    id === 1 ? skin : coat,
    [
      [-23, 3.7 * w, 4 * w],
      [-17, 4.6 * w, 4.8 * w],
      [-9, 6.1 * w, 6.2 * w],
      [-5, 6.7 * w, 6.5 * w],
      [2, 5.8 * w, 6.1 * w],
      [4, 3.6, 3.7],
    ],
    10
  )
  g.loft(
    ink,
    [
      [-24, 4.6 * w, 5 * w],
      [-20, 5.2 * w, 5.4 * w],
      [-15, 5.8 * w, 5.8 * w],
    ],
    10
  )
  g.loft(
    steel,
    [
      [-18.7, 5.6 * w, 5.8 * w],
      [-16.5, 5.84 * w, 5.91 * w],
    ],
    10
  )
  g.gem(black, [s * 4.4 * w, -16.3, 0], 2.5 * w, 6.7, 4.1)
  g.line(
    glow,
    [
      [s * 6.6 * w, -20.1, 0.15],
      [s * 7.1 * w, -14.5, 0.15],
      [s * 6.2 * w, -11.8, 0.15],
    ],
    0.68
  )
  if (id === 4 || id === 5) {
    const radius = id === 5 ? 10 : 8
    g.loft(
      id === 5 ? coat : silver,
      [
        [-24, radius * 0.62, radius * 0.68],
        [-16.6, radius, radius],
        [-5.7, radius + 1.7, radius + 1.7],
      ],
      8
    )
    g.line(
      glow,
      [
        [s * radius, -18.3, 0],
        [s * (radius + 2.2), -4, 0],
      ],
      0.64
    )
  }
}

export function glove(g: Pattern, id: number, s: number, wrist: Bone, fingers: Bone, hand?: HandJoints) {
  const [, , , , coat, stripe, glow, big] = cast[id]
  const w = big ? 1.14 : 1
  g.at(wrist)
  g.loft(
    0x272239,
    [
      [-7.5, 2.64 * w, 4.5 * w, 0.18],
      [-5.4, 2.98 * w, 4.7 * w, 0.29],
      [-2.4, 2.62 * w, 4.3 * w],
      [0.86, 2.68 * w, 3.63 * w],
    ],
    12,
    0.72
  )
  g.gem(ink, [s * 2.24 * w, -4.1, 0.21], 1.37, 2.23, 3.72)
  g.line(
    glow,
    [
      [s * 3.23 * w, -4.47, -1.6],
      [s * 3.36 * w, -4.47, 1.85],
    ],
    0.32
  )
  if (hand) {
    g.line(
      steel,
      [
        [-s * 2.72 * w, -2.14, -2.84],
        [-s * 3.07 * w, -4.33, 0.84],
        [-s * 2.42 * w, -4.66, 3.54],
      ],
      [0.04, 0.28, 0.05]
    )
    g.line(
      ink,
      [
        [-s * 2.82 * w, -5.47, -3.72],
        [-s * 3.06 * w, -6.14, 0],
        [-s * 2.83 * w, -6.31, 3.59],
      ],
      [0.04, 0.34, 0.11]
    )
    g.at(hand.thumb, wrist)
  }
  const bare = !!hand && !big
  const skin = cast[id][0]
  const polish = id === 0 ? 0x40b7ca : id === 2 ? 0xa21541 : id === 6 ? 0xffdda2 : id === 9 ? 0x287a80 : 0xb11f38
  g.lock(
    black,
    [
      [-s * 0.36, -2.13, 3],
      [-s * 1.65, -4.6, 4.5],
      [-s * 2.34, -6.28, 4.47],
      [-s * 3.22, -7.86, 3.42],
    ],
    [1.71, 1.53, 1.37, 0.58]
  )
  if (bare) {
    g.rim = 0.13
    g.lock(
      skin,
      [
        [-s * 2.11, -5.58, 4.58],
        [-s * 2.67, -6.97, 4.54],
        [-s * 3.53, -8.7, 3.95],
      ],
      [1.16, 1.17, 0.73]
    )
    g.gem(polish, [-s * 3.11, -7.74, 4.99], 0.63, 0.91, 0.36)
    g.rim = 1
  }
  g.at(fingers)
  for (let j = 0; j < 4; j++) {
    if (hand) g.at(hand.digits[j].base, fingers)
    const z = ((j - 1.5) * 2.18 + 0.15) * w
    const l = [4.5, 5.85, 6.42, 5.87][j] * w
    const radius = (j ? 1.1 : 0.91) * w
    if (bare) {
      g.line(
        ink,
        [
          [0, 1.66, z],
          [0, -1.5, z],
          [-s * 0.21, -l * 0.46, z],
        ],
        [1.23 * radius, 1.14 * radius, 1.03 * radius]
      )
      g.rim = 0.09
      g.line(
        skin,
        [
          [-s * 0.06, -1.91, z],
          [-s * 0.23, -l * 0.52, z],
          [-s * 0.57, -l * 0.75, z],
          [-s * 1.13, -l, z],
          [-s * 1.41, -l - 0.55, z],
        ],
        [0.95, 0.94, 0.87, 0.79, 0.51].map((v) => v * radius),
        [0, 0, 1],
        0.91,
        8
      )
      g.line(
        polish,
        [
          [s * 0.21, -l * 0.73, z],
          [-s * 0.01, -l * 0.87, z],
          [-s * 0.51, -l - 0.12, z],
        ],
        [0.23, 0.56, 0.47],
        [s, 0, 0],
        0.52
      )
      g.line(
        pearl,
        [
          [s * 0.19, -l * 0.82, z + 0.21],
          [-s * 0.14, -l * 0.92, z + 0.21],
        ],
        [0.12, 0.02]
      )
      g.rim = 1
    } else
      g.line(
        ink,
        [
          [0, 1.66, z],
          [0, -1.5, z],
          [-s * 0.43, -l * 0.62, z],
          [-s * 1.61, -l, z],
          [-s * 2.51, -l - 0.26, z],
        ],
        [1.25, 1.18, 1.04, 0.99, 0.51].map((v) => v * radius)
      )
    g.line(
      j === 3 ? coat : steel,
      [
        [s * 1.16, -0.07, z],
        [s * 1.31, -1.7, z],
        [s * 0.74, -2.64, z],
      ],
      [0.56, 1.02, 0.09],
      [s, 0, 0],
      0.53
    )
    if (j === 3) g.gem(stripe, [s * 1.71, -1.23, z], 0.34)
    if (hand) {
      const digit = hand.digits[j]
      g.bindSeam(digit.base, digit.tip, (y) => (-y - 1.85 * w) * 0.72)
    }
  }
}

export function thigh(g: Pattern, id: number, s: number) {
  const [, , , , coat, stripe, , big] = cast[id]
  const w = big ? 1.12 : 1
  const pants = id === 1 ? 0x39374a : id === 2 ? 0x302a4d : black
  g.loft(
    pants,
    [
      [-42, 5.7 * w, 6.3 * w],
      [-36, 6.3 * w, 7.2 * w],
      [-30, 6.7 * w, 7.6 * w],
      [-20, 8.3 * w, 9.1 * w],
      [-11, 9.3 * w, 10 * w],
      [-2, 9.2 * w, 10.65 * w],
      [4, 7 * w, 8.6 * w],
    ],
    12
  )
  for (let i = 0; i < 2; i++) {
    g.line(
      steel,
      [
        [s * 6.3, -8 - 2.3 * i, -7.61],
        [s * 4.1, -8.3 - 2.3 * i, -9.64],
        [-s * 2, -6.7 - 2.3 * i, -10.4],
      ],
      [0.57, 0.46, 0.03]
    )
  }
  g.line(
    coat,
    [
      [s * 9.3 * w, -4, 1.1],
      [s * 8.5 * w, -18, 1.2],
      [s * 6.5 * w, -37, 0.6],
    ],
    [1.01, 1.31, 0.4]
  )
  for (const y of [-27, -15]) {
    const r = (y === -27 ? 7.6 : 9.7) * w
    g.loft(
      ink,
      [
        [y - 2, r, r + 0.8],
        [y + 1.2, r + 0.38, r + 0.94],
      ],
      12
    )
  }
  if (s === 1 || big) {
    g.loft(
      0x414360,
      [
        [-27, 3.6, 5, -0.4, s * 7.5 * w],
        [-17, 3.4, 6.2, 0, s * 8.6 * w],
        [-13.9, 3.2, 5.8, 0, s * 8.8 * w],
      ],
      8,
      0.59
    )
    g.line(
      ink,
      [
        [s * 12 * w, -18, -5.4],
        [s * 12 * w, -18, 5.4],
      ],
      1.05
    )
    g.gem(stripe, [s * 12.4 * w, -18, 0], 0.75)
  }
}

export function calf(g: Pattern, id: number, s: number) {
  const [, , , , coat, , glow, big] = cast[id]
  const w = big ? 1.1 : 1
  g.loft(
    black,
    [
      [-43, 4.6 * w, 4.74 * w],
      [-30, 5.3 * w, 5.63 * w, -0.77],
      [-17, 6.5 * w, 7.29 * w, -1.53],
      [-10, 6.85 * w, 7.2 * w, -1.32],
      [-5, 5.8 * w, 6.63 * w],
      [3.1, 5.87 * w, 5.7 * w],
    ],
    10
  )
  g.loft(
    ink,
    [
      [-39, 5.62 * w, 5.8 * w],
      [-30, 6.1 * w, 6.8 * w, -0.4],
      [-13.7, 7.1 * w, 8.2 * w, -1.25],
    ],
    10
  )
  g.line(
    steel,
    [
      [0, -32.6, 5.38 * w],
      [0, -18, 6.27 * w],
      [0, -11.7, 5.6 * w],
    ],
    [3.1, 5.8 * w, 4.5],
    [0, 0, 1],
    0.34
  )
  g.gem(ink, [0, -1, 4.5 * w], 7.1 * w, 8.3, 4.3)
  g.gem(id === 2 ? silver : steel, [0, -1, 7.3 * w], 5.77 * w, 6.2, 2.34)
  g.line(
    ink,
    [
      [-4.1, 1.3, 8.86 * w],
      [0, -1.32, 9.71 * w],
      [4.1, 1.3, 8.86 * w],
    ],
    0.72
  )
  g.line(
    glow,
    [
      [-1.6, -2.6, 9.52 * w],
      [1.6, -2.6, 9.52 * w],
    ],
    0.47
  )
  g.line(
    coat,
    [
      [s * 6, -33.2, -0.8],
      [s * 7.1, -17.3, -1.2],
    ],
    1.03
  )
  for (const y of [-31, -27.7, -19]) {
    g.line(
      y === -19 ? glow : steel,
      [
        [-4, y, -6.43 * w],
        [0, y, -8.61 * w],
        [4, y, -6.43 * w],
      ],
      [0.24, 1.03, 0.24]
    )
  }
}

export function boot(g: Pattern, id: number) {
  const [, , , , coat, , glow, big] = cast[id]
  const w = big ? 1.14 : 1
  g.loft(
    ink,
    [
      [-8, 6.3 * w, 12.7 * w, 5.5],
      [-5.4, 6.61 * w, 12.97 * w, 5.5],
    ],
    10,
    0.64
  )
  g.loft(
    id === 2 ? silver : black,
    [
      [-5.3, 6.56 * w, 12.97 * w, 5.5],
      [-1.4, 6.2 * w, 12.1 * w, 5.3],
      [2.5, 5.93 * w, 7.3 * w, 1],
      [7, 5.7 * w, 6.5 * w],
    ],
    10,
    0.64
  )
  g.loft(
    coat,
    [
      [-6.46, 6.81 * w, 13.15 * w, 5.4],
      [-5.24, 6.8 * w, 13.15 * w, 5.4],
    ],
    10,
    0.57
  )
  g.gem(steel, [0, -2.96, 14.6 * w], 6.18 * w, 2.65, 4.4)
  g.line(
    glow,
    [
      [-5.6, -3.8, -6.3],
      [0, -3.8, -7.6],
      [5.6, -3.8, -6.3],
    ],
    0.7
  )
  for (let j = 0; j < 3; j++) {
    g.line(
      silver,
      [
        [-4.8, 3.4 - j * 1.45, 5.1 + j * 2.3],
        [0, 4.2 - j * 1.6, 6.83 + j * 2.3],
        [4.8, 3.4 - j * 1.45, 5.1 + j * 2.3],
      ],
      0.48
    )
  }
}
