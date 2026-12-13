import type { Bone } from 'three'
import { Pattern, sides, type V } from './actors-mesh'
import type { Features } from './actors-expression'
import { smooth, type Portrait } from './actors-sculpt'

type Mark = [x: number, y: number, width: number]
// Contour strokes follow the actual cheek and share its jaw weights, even
// when the mouth opens. The tapered segments have no cylindrical highlights.
export function finishFace(g: Pattern, p: Portrait, head: Bone, f: Features) {
  const { id, shape, point, man } = p
  const { tip, lip, bridge: n } = shape
  const line = (color: number, marks: Mark[], side = 1, lift = 0.106) => {
    // Hermite strokes keep tangent, width and skin weights continuous at
    // turns. A nine-point dragon tattoo used to have seven visible joins.
    const n = marks.length - 1
    let length = 0
    for (let i = 1; i <= n; i++) length += Math.hypot(marks[i][0] - marks[i - 1][0], marks[i][1] - marks[i - 1][1])
    const edge = (u: number, v: number): V => {
      const i = Math.min(n - 1, Math.floor(u * n)),
        k = u * n - i
      const a = marks[i],
        b = marks[i + 1],
        c = marks[Math.max(0, i - 1)],
        d = marks[Math.min(i + 2, n)]
      const pen = (dim: number, derivative = false) => {
        const dv = b[dim] - a[dim],
          m = 0.5 * (b[dim] - c[dim]),
          h = 0.5 * (d[dim] - a[dim])
        if (derivative) return 6 * k * (1 - k) * dv + (1 - 4 * k + 3 * k * k) * m + (3 * k * k - 2 * k) * h
        return a[dim] + k * k * (3 - 2 * k) * dv + k * (1 - k) * ((1 - k) * m - k * h)
      }
      const dx = pen(0, true),
        dy = pen(1, true)
      const width = ((0.5 - v) * Math.max(0, pen(2))) / Math.max(0.001, Math.hypot(dx, dy))
      return point(side * (pen(0) + width * dy), pen(1) - width * dx, lift)
    }
    const steps = Math.max(n, Math.ceil(length * (n === 1 ? 1.67 : 2.91)))
    g.patch(color, steps, 1, edge, (u, v) => {
      const [x, y, z] = edge(u, v)
      return p.weights(head, f, x, y, z)
    })
  }
  const pen = man ? 0x48212a : 0x863b39
  const sepia = id === 6 ? 0x793d39 : man ? 0x804038 : 0xb2755f
  const ivory = id === 6 ? 0xefaa78 : man ? 0xe7a070 : 0xffe6c6
  g.at(head)
  g.rim = 0.007
  // The key controls the large shadow plane. A broken bridge and two
  // nostril accents are the only lines that stay put as the head turns.
  line(ivory, [
    [-0.44, tip + 0.46, 0],
    [-0.34, tip + 0.94, man ? 0.061 : 0.105],
    [-0.39, tip + 2.01, 0.029],
    [-0.47, tip + 2.63, 0],
  ])
  line(man ? 0x7d3b31 : 0xad5949, [
    [0.46, 14.61, 0],
    [0.392, 13.43, man ? 0.121 : 0.036],
    [0.632, tip + 0.949, 0],
  ])
  line(
    pen,
    [
      [n * 0.879, tip - 0.693, 0],
      [n * 0.573, tip - 0.78, man ? 0.179 : 0.101],
      [0.187, tip - 1.071, man ? 0.213 : 0.09],
      [-n * 0.26, tip - 0.86, 0],
    ],
    1,
    0.122
  )
  if (!man) {
    for (const s of sides) {
      line(
        0xae4648,
        [
          [8.22, 14.16, 0],
          [8.733, 14.18, 0.086],
          [9.117, 14.36, 0],
        ],
        s
      )
      line(
        id === 6 ? 0xe49872 : 0xffceac,
        [
          [5.91, 12.027, 0],
          [6.62, 12.064, 0.108],
          [7.54, 12.198, 0],
        ],
        s
      )
    }
    // A soft broken accent directly under the reflected edge of the lip.
    line(id === 6 ? 0x733828 : 0xaf5d4b, [
      [-0.908, lip - 1.32, 0],
      [-0.273, lip - 1.464, 0.161],
      [0.571, lip - 1.448, 0.095],
      [1.235, lip - 1.289, 0],
    ])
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
    const dye = 0x35203c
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
  const old = id === 7
  for (const s of sides) {
    // Rhythm of deep-set sockets and the brow bone. Leave the sides of
    // the nose clear so a lifted eyebrow can actually soften the face.
    line(
      sepia,
      [
        [0.13, 14.51, 0],
        [0.33, 15.389, 0.139],
        [0.81, 16.22, 0.093],
        [1.449, 16.904, 0],
      ],
      s
    )
    line(
      pen,
      [
        [0.67, 13.91, 0],
        [1.022, 14.67, 0.119],
        [1.323, 15.11, 0],
      ],
      s
    )
    line(
      sepia,
      [
        [1.83, 13.074, 0],
        [2.935, 12.447, 0.101],
        [4.63, 12.113, 0],
      ],
      s
    )
    line(
      sepia,
      [
        [7.321, 12.68, 0],
        [8.59, 13.059, 0.121],
        [9.857, 13.864, 0],
      ],
      s
    )
    line(
      0x9a5142,
      [
        [6.53, 9.21, 0],
        [8.11, 10.06, 0.298],
        [9.428, 11.036, 0.319],
        [11.28, 12.67, 0],
      ],
      s
    )
    line(
      0x662e2c,
      [
        [7.12, 9.61, 0],
        [9.16, 10.714, 0.144],
        [10.47, 11.877, 0],
      ],
      s
    )
    line(
      ivory,
      [
        [7.14, 10.101, 0],
        [8.971, 11.053, 0.091],
        [10.633, 12.302, 0],
      ],
      s
    )
    line(
      sepia,
      [
        [8.364, 15.52, 0],
        [9.27, 16.27, 0.125],
        [10.62, 17.92, 0],
      ],
      s
    )
    line(
      pen,
      [
        [2.16, tip + 0.206, 0],
        [2.135, tip - 0.545, 0.129],
        [1.42, tip - 0.961, 0],
      ],
      s
    )
    line(
      sepia,
      [
        [0.587, tip - 1.316, 0],
        [0.341, lip + 1.31, 0.119],
        [0.425, lip + 0.474, 0],
      ],
      s
    )
    if (old) {
      line(
        pen,
        [
          [0.745, 16.848, 0],
          [1.434, 17.91, 0.176],
          [3.479, 19.112, 0],
        ],
        s
      )
      line(
        sepia,
        [
          [1.64, 17.944, 0],
          [3.167, 18.963, 0.154],
          [5.87, 19.463, 0],
        ],
        s
      )
      line(
        sepia,
        [
          [7.42, 12.08, 0],
          [9.177, 12.692, 0.094],
          [10.3, 13.374, 0],
        ],
        s
      )
      line(
        0x72332f,
        [
          [8.219, 13.915, 0],
          [9.064, 13.856, 0.107],
          [10.32, 14.24, 0],
        ],
        s
      )
      line(
        0x61292b,
        [
          [7.893, 14.483, 0],
          [9.307, 14.748, 0.097],
          [10.23, 15.35, 0],
        ],
        s
      )
      line(
        0xbe694f,
        [
          [7.26, 13.315, 0],
          [8.74, 13.585, 0.112],
          [10.21, 13.332, 0],
        ],
        s
      )
    }
    for (let j = 0; j < (old ? 7 : 4); j++) {
      const x = 7.41 + j * 0.323,
        y = 10.871 + Math.max(0, j - 2) * 0.31
      line(
        sepia,
        [
          [x, y, 0],
          [x - 0.125, y - 0.422, 0.074],
          [x - 0.283, y - 0.817, 0],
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
    // Short, broken shadows follow different grain directions above the
    // lip, below the chin and out along the two sides of the jaw. Scatter
    // in the actual curved surface area to avoid vertical rows in profile.
    const grain = (i: number) => 0.5 + 0.5 * Math.sin(i * 28.7957 + 1.321 * Math.sin(i * 7.1129))
    const bristle = (x: number, y: number, d: number, h: number, b: number, i: number) => {
      const color = i % 11 === 0 ? 0xb5704e : i % 4 === 0 ? 0x311626 : i % 3 === 0 ? 0x532239 : 0x6a3441
      line(
        color,
        [
          [x, y, b],
          [x + d, y - h, 0.016],
        ],
        1,
        0.074
      )
    }
    for (let i = 0; i < 1657; i++) {
      const y = shape.chin + 0.361 + ((i * 0.3897711 + 0.0051 * grain(i)) % 1) * 11.8
      const f = ((i * 0.618033988749895 + 0.0097 * grain(i + 21)) % 1) * 2 - 1
      const x = Math.sin(1.48 * f) * (p.section(y).w - 0.144)
      const k = Math.abs(x)
      const z = grain(i * 3 + 33)
      const threshold = 0.677 * k - 0.147 + 1.32 * smooth(7.87, 10.11, k) + z * 0.447
      const soul = y < lip - 1.216 + 0.12 * z && k < 1.73 - 0.414 * Math.abs(y - 3.148)
      if (!soul && y > threshold) continue
      if (y > shape.chin + 0.5 && k > 2.91 && k < 4.75 && y > lip - 1.69) continue
      if (z < 0.065) continue
      const dx = (x * 0.0091 + (grain(i + 18) - 0.5) * 0.16) * (1 - 0.661 * smooth(7, 10.4, k))
      const size = (0.11 + 0.227 * z) * (0.91 + 0.321 * smooth(7.741, 10.431, k))
      bristle(x, y, dx, size, (0.054 + 0.069 * grain(i + 2)) * (1 - 0.41 * smooth(6, 10.4, k)), i)
    }
    for (const side of sides)
      for (let i = 0; i < 44; i++) {
        const t = ((i + grain(i)) * 0.619061) % 1
        const x = 0.41 + t * 3.874
        const y = lip + 1.31 + 0.264 * grain(i + 29) - 0.0481 * x * x
        bristle(x * side, y, side * (0.04 + x * 0.041), 0.14 + 0.431 * grain(i + 11), 0.062 + 0.017 * grain(i + 13), i)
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
