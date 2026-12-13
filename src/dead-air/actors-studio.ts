import { Pattern, black, ink, pearl, sides, silver, steel, type V } from './actors-mesh'
import { cast } from './actors-head'

// Cut the uniform to its owner. The distinct colour blocks, hems and patch
// silhouettes should still identify the driver when seen from behind.
export function insigniaBack(g: Pattern, id: number) {
  const [, , , , coat, stripe, glow] = cast[id]
  if (id === 1) recorder(g)
  else {
    const crop = id === 2
    const width = crop ? 25.8 : 26.4
    const height = crop ? 15.1 : 22.8
    g.rim = 0.16
    g.stamp(
      crop ? 1 : 0,
      (u, v) => {
        const x = (0.5 - u) * width
        return [x, 32.4 - v * height, -13.91 + 0.0092 * x * x + v * v * 0.52]
      },
      12,
      9
    )
    g.rim = 1
    for (const s of sides) {
      const offset = crop ? 17 : 9
      const shadow = crop ? 0xb94412 : 0x7d1537
      g.line(
        shadow,
        [
          [s * 18, 31, -10.3],
          [s * 15.3, 25, -11.3],
          [s * 14.1, offset + 4, -10.6],
          [s * 12.7, offset, -10.7],
        ],
        [1.12, 1.5, 1.27, 0.12]
      )
      g.line(
        ink,
        [
          [s * 18, 31, -10.8],
          [s * 15.3, 25, -11.79],
          [s * 14, offset + 4, -11.23],
          [s * 13.4, offset, -11.4],
        ],
        [0.12, 0.57, 0.48, 0.14]
      )
      for (let j = 0; j < 3; j++) {
        g.line(
          j === 2 ? stripe : shadow,
          [
            [s * (14.3 - j * 0.9), offset + 1 + j * 1.72, -11.2],
            [s * 10.1, offset + 2.7 + j * 2.1, -12.1],
          ],
          [0.63, 0.06]
        )
      }
      g.line(
        ink,
        [
          [s * 19, 31.9, -9.6],
          [s * 11.4, 33.4, -12.73],
          [0, 32.7, -13.7],
        ],
        1.34
      )
      g.line(
        crop ? pearl : stripe,
        [
          [s * 19, 32, -10.36],
          [s * 11.4, 33.4, -13.86],
          [0, 32.7, -14.8],
        ],
        0.29
      )
      g.line(
        shadow,
        [
          [s * 16, 21.8, 14],
          [s * 12, 18.3, 14.4],
          [s * 6, 18.1, 12.2],
        ],
        [0.05, 1, 0.02]
      )
      g.line(
        ink,
        [
          [s * 14, 25.3, 14.67],
          [s * 8.6, 22.64, 14.3],
        ],
        0.69
      )
      g.line(
        silver,
        [
          [s * 14, 25.61, 15.2],
          [s * 8.6, 22.9, 14.8],
        ],
        0.24
      )
      g.line(
        black,
        [
          [s * 12.4, 24.5, 15.4],
          [s * 13.2, 21.6, 15.15],
        ],
        0.46
      )
      g.gem(stripe, [s * 13.2, 21.6, 15.4], 0.47)
      if (!crop) {
        g.line(
          shadow,
          [
            [s * 16, 17.4, 12.27],
            [s * 11, 14, 13.8],
            [s * 7, 13.1, 12],
          ],
          [0.04, 0.9, 0.07]
        )
        g.line(
          stripe,
          [
            [s * 16, 16.3, 12.4],
            [s * 11, 13.2, 13.8],
            [s * 7, 12.7, 12],
          ],
          [0.01, 0.36, 0.03]
        )
      }
    }
    // Clipped transmitter on one lapel.
    g.gem(ink, [-10.4, 30.74, 14.06], 2.42, 2.4, 1.06)
    g.gem(glow, [-10.4, 30.74, 14.87], 1.61, 1.61, 0.52)
    g.line(
      ink,
      [
        [-11.26, 30.74, 15.38],
        [-9.35, 30.74, 15.38],
      ],
      0.43
    )
    // Vintage safety stripes on the high collar.
    for (const s of sides) {
      const curve: V[] = [
        [s * 13.7, 47.5, 7],
        [s * 17, 49, -2],
        [s * 14.7, 49.5, -8.84],
        [s * 8.7, 50.2, -11.4],
        [0, 50.54, -13.3],
      ]
      g.line(ink, curve, 1.06)
      g.line(
        stripe,
        curve.map(([x, y, z]) => [x * 0.99, y + 0.78, z * 1.02]),
        0.34
      )
      g.line(
        crop ? ink : shadowColor(coat),
        [
          [s * 14.4, 43, -9.91],
          [s * 8.31, 41.4, -13.01],
          [0, 40.4, -14.12],
        ],
        [0.36, 1.03, 0.89]
      )
    }
  }
}

function shadowColor(coat: number) {
  return coat === cast[0][4] ? 0x762038 : 0x734333
}

// Ruslan's portable recorder. A padded canvas pack, two cable runs and a
// clip-on cassette distinguish his outline from the lightweight couriers.
function recorder(g: Pattern) {
  g.loft(
    0x282639,
    [
      [-2, 10, 5.4, -15],
      [1, 15, 7, -16],
      [27, 15, 7.3, -16.3],
      [33, 12.4, 5.2, -15.1],
    ],
    12,
    0.55
  )
  g.loft(
    0x49404c,
    [
      [0.5, 11, 3.8, -21],
      [3, 12, 4, -21.5],
      [14, 12.2, 4, -21.5],
      [16, 10.6, 3, -21],
    ],
    8,
    0.58
  )
  g.loft(
    ink,
    [
      [15, 12, 3, -21],
      [18, 14.5, 4, -21.5],
      [28, 14.5, 4.2, -21.5],
      [31, 12, 3, -20.4],
    ],
    10,
    0.56
  )
  g.loft(
    0x76614a,
    [
      [17, 12, 1.9, -24],
      [19, 13.8, 2.6, -24],
      [30, 13.8, 2.6, -24],
      [32, 11.3, 3.5, -21.4],
    ],
    12,
    0.45
  )
  g.stamp(2, (u, v) => [5.13 - u * 10.26, 28.85 - 10.14 * v, -26.82], 2, 2)
  g.line(
    steel,
    [
      [-10.6, 10.73, -25.72],
      [0, 10.54, -25.72],
      [10.61, 10.73, -25.72],
    ],
    0.71
  )
  g.line(
    ink,
    [
      [-10.6, 10.73, -26.12],
      [0, 10.54, -26.23],
      [10.61, 10.73, -26.12],
    ],
    0.32
  )
  g.line(
    silver,
    [
      [4.6, 10.57, -26.39],
      [5.3, 7.85, -26.46],
    ],
    0.45
  )
  for (const s of sides) {
    const x = s * 8
    g.line(
      black,
      [
        [x, 2, -25.65],
        [x, 15, -26.03],
        [x, 18, -26.91],
        [x, 29, -26.94],
        [x, 33, -23],
        [s * 12, 33, -11],
      ],
      2,
      [0, 0, 1],
      0.35
    )
    g.line(
      steel,
      [
        [x, 6, -26.1],
        [x, 14, -26.5],
        [x, 19, -27.52],
        [x, 29, -27.5],
        [x, 33.7, -23],
      ],
      0.36
    )
    for (const y of [8, 17]) {
      g.loft(
        silver,
        [
          [y - 1.6, 2.8, 1.3, -26.17, x],
          [y + 1.6, 2.8, 1.3, -26.17, x],
        ],
        8,
        0.41
      )
      g.line(
        ink,
        [
          [x - 1.6, y, -27.6],
          [x + 1.6, y, -27.6],
        ],
        0.63
      )
    }
    g.loft(
      0x43403e,
      [
        [0, 2.8, 3, -16.1, s * 16.1],
        [2, 3.7, 4.8, -16.1, s * 16.1],
        [13, 3.7, 4.8, -16.1, s * 16.1],
        [16, 2.5, 3.5, -16.1, s * 16.1],
      ],
      10,
      0.63
    )
    g.line(
      ink,
      [
        [s * 12, 31, -18],
        [s * 18, 37, -9],
        [s * 19, 39, 2],
        [s * 18, 31, 13],
        [s * 14, 21, 17],
        [s * 14, -1, 14],
      ],
      2.42,
      [0, 0, 1],
      0.54
    )
    g.line(
      0xe4c359,
      [
        [s * 18, 32, 14],
        [s * 14, 21, 18],
        [s * 14, 11, 17],
      ],
      [0.05, 0.51, 0.07]
    )
    for (let i = 0; i < 3; i++) g.gem(0xf6c750, [s * (14 + i * 1.8), 26, 16.5], 0.56, 0.74, 0.5)
    g.line(
      0x374036,
      [
        [s * 17, 29, -7],
        [s * 19.1, 35, -7],
        [s * 20, 34.41, 6.12],
      ],
      1.25
    )
  }
  g.line(
    ink,
    [
      [-15.3, 12, -16.14],
      [-16.4, 21, -16.8],
      [-17, 32, -16.9],
      [-19.31, 53, -18.54],
    ],
    [1.36, 1.5, 0.51, 0.29]
  )
  g.gem(0xff5634, [-19.31, 53, -18.54], 0.65)
  g.lock(
    0xd5813c,
    [
      [16, 13, -21],
      [18.6, 17, -22],
      [17.71, 31, -21],
      [11.3, 35, -16],
      [9.2, 30, -15],
    ],
    [0.57, 0.79, 0.69, 0.66, 0.68]
  )
}

export function tailoredSleeve(g: Pattern, id: number, s: number) {
  const [, , , , coat, stripe, glow, big] = cast[id]
  const w = big ? 1.22 : 1
  const shoulder = id === 0 ? 0x8c1d34 : id === 2 ? pearl : 0x3e4230
  g.loft(
    shoulder,
    [
      [-3, 8.8 * w, 9.3 * w, -0.47],
      [2.5, 8.8 * w, 9.1 * w],
      [6.3, 7.1 * w, 7.6 * w],
      [8.6, 3.8 * w, 4 * w],
      [8.93, 2.2 * w, 2.2 * w],
    ],
    14
  )
  g.loft(
    coat,
    [
      [0.6, 8.95 * w, 9.4 * w],
      [4.4, 8.3 * w, 8.8 * w],
      [7.3, 6.5 * w, 7.1 * w],
      [8.9, 3.8 * w, 4 * w],
      [9.25, 2.2 * w, 2.2 * w],
    ],
    14
  )
  g.line(
    ink,
    [
      [s * 4, 7.6, 6 * w],
      [s * 3.1, 9.01, 0],
      [s * 4.4, 6.8, -6.61 * w],
      [s * 4.9, 1.6, -8.2 * w],
      [s * 5.6, -6.3, -7.72 * w],
    ],
    1.12
  )
  g.line(
    stripe,
    [
      [s * 4, 8.5, 6 * w],
      [s * 3.1, 10.11, 0],
      [s * 4.4, 7.8, -6.61 * w],
      [s * 4.9, 2, -9.28 * w],
      [s * 5.6, -6.3, -8.42 * w],
    ],
    0.39
  )
  for (let i = 0; i < 3; i++) {
    const y = -24.7 + i * 2.3
    g.line(
      i === 1 ? stripe : shoulder,
      [
        [s * 6 * w, y + 1.72, -1.7 * w],
        [s * 4.8 * w, y, -6.06 * w],
        [s * 1.3 * w, y - 0.51, -8.46 * w],
        [-s * 3 * w, y - 1.6, -6.44 * w],
      ],
      [0.04, 0.61, 1.01, 0.05]
    )
  }
  if (id === 2) {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 16; i++) {
        const left = (Math.PI * i) / 8,
          right = (Math.PI * (i + 1)) / 8
        const point = (a: number, y: number): V => [
          Math.sin(a) * (8.32 + y * 0.034),
          y,
          Math.cos(a) * (8.73 + y * 0.034),
        ]
        const y = -21.8 + 3.1 * j
        g.panel(
          (j + i) % 2 ? ink : pearl,
          point(left, y),
          point(right, y),
          point(right, y + 3.14),
          point(left, y + 3.14)
        )
      }
  }
  g.rim = 0.36
  g.stamp(
    id === 1 ? 2 : 3,
    (u, v) => [s * (9.03 * w - 1.06 * (v - 0.5) - 0.84 * (2 * u - 1) ** 2), -4.2 - 10.8 * v, s * (0.5 - u) * 10.88],
    8,
    5
  )
  g.rim = 1
  if (s < 0)
    g.line(
      glow,
      [
        [s * 5 * w, -6.2, -7.6 * w],
        [s * 6.46 * w, -11, -5.1 * w],
      ],
      0.36
    )
}
