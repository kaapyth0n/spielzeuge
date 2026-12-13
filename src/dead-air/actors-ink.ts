import type { Bone } from 'three'
import { Pattern, sides, type V } from './actors-mesh'
import type { Features } from './actors-expression'
import { limit, type Portrait } from './actors-sculpt'

type Mark = [x: number, y: number, width: number]
// Contour strokes follow the actual cheek and share its jaw weights, even
// when the mouth opens. The tapered segments have no cylindrical highlights.
export function finishFace(g: Pattern, p: Portrait, head: Bone, f: Features) {
  const { id, shape, point, man } = p
  const { tip, lip, bridge: n } = shape
  const layer = (x: number, y: number, width: number = 1) => {
    const w = limit((lip + 1.9 - y) / 4.21)
    const strength = w * w * (3 - 2 * w) * Math.max(0, 1 - 0.0037 * x * x) * width
    return [
      [head, 1 - strength],
      [f.jaw, strength],
    ] as [Bone, number][]
  }
  const line = (color: number, marks: Mark[], side = 1, lift = 0.116) => {
    for (let j = 1; j < marks.length; j++) {
      const [a, b, c] = marks[j - 1],
        [x, y, r] = marks[j]
      const length = Math.hypot(x - a, y - b)
      const edge = (u: number, v: number): V => {
        const width = ((c + (r - c) * u) * (0.5 - v)) / Math.max(0.001, length)
        const xx = side * (a + (x - a) * u + (y - b) * width)
        const yy = b + (y - b) * u - (x - a) * width
        return point(xx, yy, lift)
      }
      g.patch(color, Math.max(1, Math.ceil(length * 2.35)), 1, edge, (u, v) => {
        const [x, y] = edge(u, v)
        return layer(x, y)
      })
    }
  }
  const pen = man ? 0x351627 : 0x602332
  const sepia = id === 6 ? 0x60232a : man ? 0x763935 : 0xb45544
  const ivory = id === 6 ? 0xefaa78 : man ? 0xe7a070 : 0xffe6c6
  g.at(head)
  g.rim = 0.007
  // The occluded side of the nose breaks at the high point. The near
  // nostril ends in a dark comma. Keep a sliver of reflected light on it.
  const mask = (y: number, l: number, r: number) => [y, l, r] as const
  const edge = [
    mask(15.41, 0.63, 0.64),
    mask(13.81, 0.31, man ? 1.26 : 0.73),
    mask(tip + 1.18, 0.27, man ? 2.16 : 1.13),
    mask(tip + 0.08, 0.13, man ? 1.82 : 1.49),
    mask(tip - 0.73, 0.04, man ? 1.43 : 0.94),
    mask(tip - 1.11, 0, 0.03),
  ]
  for (let k = 1; k < edge.length; k++) {
    const [y0, l0, r0] = edge[k - 1],
      [y1, l1, r1] = edge[k]
    g.patch(id === 6 ? 0x77362c : man ? 0x8e4732 : 0xc87862, 6, Math.ceil((y0 - y1) * 4), (u, v) => {
      const h = y0 + v * (y1 - y0),
        left = l0 + v * (l1 - l0),
        right = r0 + v * (r1 - r0)
      return point(left + u * (right - left), h, 0.07)
    })
  }
  line(
    man ? 0x652429 : 0x96403b,
    [
      [0.54, 15.77, 0],
      [0.21, 13.62, 0.079],
      [0.17, tip + 1.69, 0.048],
      [0.19, tip + 0.32, 0],
    ],
    1,
    0.115
  )
  line(ivory, [
    [-0.62, tip + 0.13, 0],
    [-0.27, tip + 0.21, 0.16],
    [0.09, tip + 0.21, 0.03],
  ])
  line(
    pen,
    [
      [n * 0.96, tip - 0.42, 0],
      [n * 0.62, tip - 0.58, 0.19],
      [0.03, tip - 1.063, 0.093],
      [-n * 0.26, tip - 0.78, 0],
    ],
    1,
    0.173
  )
  if (!man) {
    line(0x9e4b45, [
      [-1.51, lip - 1.61, 0],
      [-0.62, lip - 1.83, 0.4],
      [0.66, lip - 1.82, 0.38],
      [1.16, lip - 1.58, 0],
    ])
    line(0x793139, [
      [-0.86, lip - 1.68, 0],
      [-0.41, lip - 1.79, 0.154],
      [0.78, lip - 1.71, 0],
    ])
    for (const s of sides) {
      line(
        0x8e3f43,
        [
          [5.47, 12.88, 0],
          [7.48, 12.67, 0.074],
          [9.69, 13.47, 0],
        ],
        s
      )
      line(
        0xa74342,
        [
          [8.21, 14.53, 0],
          [9.38, 14.86, 0.13],
          [9.95, 15.26, 0],
        ],
        s
      )
      line(
        0xffcca2,
        [
          [6.25, 11.98, 0],
          [7.27, 12.16, 0.135],
          [8.46, 12.18, 0],
        ],
        s
      )
    }
  }
  if (id === 0) g.gem(0x4f2130, point(-6.19, 11.42, 0.091), 0.156, 0.136, 0.096, 6)
  if (id === 6) {
    line(0x471323, [
      [7.43, 11.69, 0],
      [8.86, 10.64, 0.148],
      [10.78, 10.11, 0],
    ])
    line(0xe4a383, [
      [7.82, 11.2, 0],
      [9.04, 10.41, 0.089],
      [10.58, 10.01, 0],
    ])
  }
  if (id === 8)
    for (const s of sides) {
      for (let i = 0; i < 4; i++)
        line(
          0x6a2c39,
          [
            [7.52 + i * 0.41, 12.46 + 0.28 * i, 0.01],
            [8.4 + i * 0.36, 12.05 + 0.28 * i, 0.091],
            [8.67 + i * 0.39, 11.97 + 0.28 * i, 0.01],
          ],
          s
        )
    }
  if (id === 2 && !g.civilian) {
    // Ink dragon curling round the right cheekbone, with a second
    // negative-space turn and a gold inlay at the eye.
    const dye = 0x392340
    line(dye, [
      [4.81, 10.47, 0],
      [5.49, 11.24, 0.47],
      [6.88, 11.48, 0.65],
      [7.91, 10.76, 0.49],
      [8.36, 9.3, 0.7],
      [7.94, 8.28, 0.6],
      [6.17, 6.53, 0.39],
      [4.62, 4.52, 0],
    ])
    line(dye, [
      [4.11, 11.39, 0],
      [5.29, 11.96, 0.28],
      [8.01, 12.13, 0.37],
      [9.32, 12.83, 0],
    ])
    line(dye, [
      [6.48, 11.35, 0.55],
      [7.53, 11.92, 0.52],
      [8.34, 11.62, 0.69],
      [9.01, 10.38, 0.15],
      [9.17, 8.91, 0],
    ])
    line(dye, [
      [7.53, 10.97, 0.28],
      [7.54, 9.74, 0.44],
      [6.92, 9.1, 0.16],
      [6.19, 9.35, 0],
    ])
    line(dye, [
      [5.46, 7.23, 0],
      [6.11, 8.39, 0.24],
      [7.54, 8.48, 0.49],
      [7.91, 9.02, 0.04],
    ])
    line(dye, [
      [5.24, 10.83, 0],
      [5.9, 10.31, 0.27],
      [6.91, 10.43, 0],
    ])
    line(dye, [
      [8.9, 12.69, 0],
      [8.38, 11.79, 0.27],
      [9.45, 11.13, 0],
    ])
    g.gem(0xffb145, point(5.96, 11.36, 0.19), 0.16, 0.08, 0.113)
  }
  if (!man) return
  for (const s of sides) {
    // Fold of the brow, glabellar crease and a broken plane below the eye.
    line(
      pen,
      [
        [0.21, 13.33, 0],
        [0.58, 14.36, 0.18],
        [0.43, 15.03, 0.22],
        [0.81, 16.42, 0],
      ],
      s
    )
    line(
      sepia,
      [
        [0.28, 15.19, 0],
        [1.12, 15.83, 0.38],
        [2.58, 17.92, 0],
      ],
      s
    )
    line(
      pen,
      [
        [0.35, 16.93, 0],
        [2.06, 17.48, 0.14],
        [4.66, 19.11, 0],
      ],
      s
    )
    line(
      pen,
      [
        [0.92, 13.19, 0],
        [2.33, 13.56, 0.13],
        [4.22, 12.29, 0],
      ],
      s
    )
    line(
      pen,
      [
        [1.49, 13.96, 0.21],
        [2.37, 13.05, 0.26],
        [4.28, 12.11, 0.016],
      ],
      s
    )
    line(
      pen,
      [
        [8.21, 12.59, 0],
        [10.14, 13.01, 0.22],
        [11.34, 13.89, 0],
      ],
      s
    )
    line(
      sepia,
      [
        [6.32, 9.37, 0],
        [8.94, 10.18, 0.59],
        [10.42, 11.53, 0.44],
        [11.8, 12.37, 0],
      ],
      s
    )
    line(
      pen,
      [
        [6.63, 9.65, 0],
        [9.31, 10.47, 0.15],
        [10.51, 11.72, 0],
      ],
      s
    )
    line(
      pen,
      [
        [9.46, 16.8, 0],
        [10.24, 18.3, 0.28],
        [10.21, 19.48, 0],
      ],
      s
    )
    line(
      sepia,
      [
        [2.05, tip - 0.21, 0.06],
        [1.98, tip - 0.82, 0.27],
        [0.56, tip - 1.43, 0.34],
        [0.04, lip + 0.69, 0],
      ],
      s
    )
    line(
      pen,
      [
        [1.66, tip + 0.06, 0],
        [2.02, tip - 0.84, 0.18],
        [0.12, tip - 1.57, 0.14],
      ],
      s
    )
    for (let j = 0; j < 7; j++) {
      const x = 6.33 + j * 0.59,
        y = 10.36 + Math.max(0, j - 3) * 0.51
      line(
        sepia,
        [
          [x, y, 0],
          [x - 0.2, y - 0.63, 0.097],
          [x - 0.27, y - 1.18, 0],
        ],
        s
      )
      line(
        0x693631,
        [
          [j * 0.47 + 0.96, 17.13 + j * 0.29, 0.01],
          [j * 0.49 + 1.16, 16.59 + j * 0.28, 0.14],
          [1.55 + j * 0.53, 16.26 + j * 0.24, 0],
        ],
        s
      )
    }
  }
  if (id === 1 && !g.civilian) {
    line(0x77372f, [
      [10.1, 14.43, 0],
      [8.42, 12.88, 0.27],
      [6.51, 10.4, 0.33],
      [6.38, 9.21, 0.22],
      [5.42, 6.64, 0.27],
      [4.51, 5.63, 0],
    ])
    line(
      0x572a29,
      [
        [8.43, 12.99, 0.04],
        [6.62, 10.31, 0.11],
        [6.16, 8.37, 0.1],
        [4.55, 5.43, 0],
      ],
      1,
      0.162
    )
    line(
      0xffab7f,
      [
        [9.18, 13.85, 0],
        [6.3, 10.48, 0.114],
        [5.9, 8.4, 0.11],
        [4.59, 5.69, 0],
      ],
      1,
      0.17
    )
    for (let j = 0; j < 5; j++) {
      const x = 5.81 + j * 0.477,
        y = 7.76 + j * 1.14
      line(
        0x592536,
        [
          [x - 0.64, y + 0.31, 0],
          [x, y, 0.131],
          [x + 0.54, y - 0.3, 0],
        ],
        1,
        0.19
      )
    }
    line(0x5c302e, [
      [-2.25, 2.77, 0],
      [-1.53, 2.49, 0.62],
      [1.42, 2.5, 0.57],
      [2.13, 2.74, 0],
    ])
    line(
      0x291822,
      [
        [-1.81, 2.66, 0],
        [-1.24, 2.52, 0.38],
        [0.94, 2.52, 0.39],
        [1.85, 2.66, 0],
      ],
      1,
      0.166
    )
    for (let i = 1; i <= 790; i++) {
      const k = (i * 0.618033988749895) % 1
      const x = (k - 0.5) * 22.5,
        y = -2 + 11.79 * ((i * 0.41421356) % 1)
      if (y > shape.chin + 0.27 && Math.abs(x) < p.section(y).w - 0.4) {
        const side = Math.abs(x)
        const stache = side < 4.64 && y > 5.47 - 0.064 * side * side && y < 6.56 - 0.049 * side * side
        if (!stache && y > 0.1 + side * 0.82 && side < 9.3) continue
        if (!stache && y > 2.73 && side < 4.76) continue
        const len = 0.21 + 0.23 * Math.cos(i * 44) ** 2
        const drift = x * 0.016 + 0.036 * Math.cos(i * 14)
        line(i % 4 === 0 ? 0x955339 : i % 3 === 0 ? 0x431b2b : 0x673137, [
          [x, y, 0.091],
          [x - drift, y - len, 0.029],
        ])
      }
    }
  } else if (!g.civilian) {
    line(0x763031, [
      [5.34, 22.12, 0],
      [6.67, 18.65, 0.42],
      [6.29, 16.41, 0.34],
      [6.85, 15.08, 0.04],
    ])
    line(0x651e30, [
      [6.41, 13.41, 0.18],
      [6.37, 11.62, 0.42],
      [7.72, 8.31, 0.34],
      [8.05, 6.86, 0],
    ])
    line(0xd38f66, [
      [6.19, 13.58, 0],
      [6.13, 11.62, 0.18],
      [7.37, 8.31, 0.16],
      [7.63, 6.86, 0],
    ])
    for (const s of sides) {
      line(
        0x602e27,
        [
          [2.54, 16.89, 0],
          [5.27, 17.37, 0.23],
          [8.19, 18.84, 0],
        ],
        s
      )
      line(
        0x642e2d,
        [
          [1.93, tip + 0.26, 0],
          [4.06, 8.53, 0.38],
          [5.47, 6.8, 0.26],
          [6.95, 3.54, 0],
        ],
        s
      )
    }
  }
}
