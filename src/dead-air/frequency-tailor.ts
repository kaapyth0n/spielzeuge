import { brush, berry, fuel, front } from './hair-cut'
import { type SkinnedMesh, Color } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Pattern, type V, ink, silver, steel, black, sides, tau } from './actors-mesh'
import type { Body } from './actors-motion'
import { tailored } from './night-dress'
import { generator } from './frequency-air'

const alloy = 0xb3a7bc,
  gun = 0x5d5166,
  ruby = 0xdc152a,
  crimson = 0x951529,
  lamp = 0xff4b2f,
  copper = 0xcd7f61,
  scarlet = 0xff5a37,
  zip = 0xecc39d,
  coal = 0x321f33

function earcup(g: Pattern) {
  const at = (d: number, r: number, a: number): V => [d, 14 + Math.cos(a) * r, 0.2 + Math.sin(a) * r]
  g.rim = 1.42
  for (const [x, r, c] of [
    [18.14, 6.17, gun],
    [18.88, 5.87, alloy],
    [19.17, 5.43, black],
    [19.46, 4.82, steel],
    [19.774, 4.37, copper],
    [20.011, 4.16, coal],
    [20.21, 3.8, gun],
  ]) {
    g.line(
      c,
      [
        [x, 14, 0.2],
        [x + 0.56, 14, 0.2],
      ],
      r,
      [1, 0, 0],
      1,
      38
    )
  }
  g.rim = 1.67
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8
    g.gem(ink, at(19.43, 5.53, a), 0.45, 0.38, 0.38)
    g.gem(silver, at(19.72, 5.52, a), 0.37, 0.26, 0.26)
    g.line(coal, [at(20.08, 5.37, a), at(20.08, 5.67, a)], 0.067)
  }
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const y = 14 + s * (1.71 + i * 0.51)
      const w = 2.49 - 0.55 * i
      g.line(
        ink,
        [
          [20.803, y, 0.2 - w],
          [20.803, y, 0.2 + w],
        ],
        0.191
      )
      g.line(
        steel,
        [
          [20.942, y - 0.056, 0.2 - w],
          [20.942, y - 0.056, 0.2 + w],
        ],
        0.052
      )
    }
  }
  g.panel(ink, [20.812, 13.07, -2.62], [20.812, 14.861, -2.62], [20.812, 14.91, 2.964], [20.812, 13.131, 2.964])
  g.rim = 2.2
  for (let i = 0; i < 7; i++)
    g.line(
      i < 4 ? lamp : 0x5c2434,
      [
        [20.993, 13.71, -1.92 + i * 0.736],
        [20.993, 14.36, -1.92 + i * 0.736],
      ],
      0.161
    )
  g.rim = 1.46
  g.line(
    ink,
    [
      [18.626, 9.487, 1.14],
      [18.746, 7.171, 1.991],
    ],
    0.792
  )
  g.line(
    copper,
    [
      [18.791, 7.664, 1.872],
      [18.832, 6.742, 2.089],
    ],
    0.518
  )
  for (const d of [-3.76, -0.62]) {
    const path: V[] = [
      [2.49, 36.681, d],
      [10.61, 33.67, d],
      [16.681, 28.761, d],
      [19.102, 22.641, d],
      [19.026, 19.441, d],
    ]
    g.lock(ink, path, [0.671, 0.763, 0.712, 0.989, 0.852])
    g.lock(
      silver,
      path.map(([x, y, z]) => [x + 0.46, y + 0.531, z]),
      [0.133, 0.203, 0.261, 0.232, 0.119]
    )
  }
  g.gem(black, [18.783, 25.61, -2.284], 1.241, 1.616, 3.416)
  g.gem(gun, [19.489, 25.683, -2.291], 1.34, 1.323, 3.151)
  for (const d of [-4.282, -0.286]) g.gem(zip, [20.492, 25.731, d], 0.434)
  // The slack part of the lead is blown out from the collar.
  g.rim = 3.1
  const cable: V[] = [
    [18.821, 6.891, 2.041],
    [18.906, 3.54, 2.528],
    [20.744, -1.432, 1.622],
    [21.431, -7.672, 1.514],
    [19.017, -14.207, 7.43],
    [17.75, -19.636, 13.729],
    [18.401, -29.4, 17.42],
  ]
  g.lock(
    ink,
    cable,
    cable.map(() => 0.239)
  )
  g.lock(
    copper,
    cable.map(([x, y, z]) => [x + 0.136, y, z + 0.13]),
    cable.map(() => 0.047)
  )
}

function gust(g: Pattern, b: Body, id: number) {
  if (id === 1) return
  const rnd = generator(7413 + id)
  const long = id === 0
  g.at(b.head)
  g.rim = 3.31
  const paint = brush(g, long ? fuel : berry, b.locks)
  // The high current at roof level pulls in ribbons. The temple, fringe
  // and headphone remain with the skull. Only loose lengths catch gusts.
  if (long) {
    for (let i = 0; i < 11; i++) {
      const k = i / 10,
        x = 5.1 + 8.1 * rnd(),
        y = 1.27 + 18.74 * k,
        z = -10 - 4.11 * rnd()
      const r = 18.41 + 12.6 * rnd()
      const drop = 8.67 + 5.23 * rnd() - 6.46 * k
      const crest = 6.1 * rnd() + 1.1
      const shift = 2.1 * sin(4.37 * i + 1.23)
      const n: V = [0.71, 0.13, 0.69]
      paint(
        [
          [x * 0.72, y + 3.1, -6, 1.31],
          [x + 0.42, y + 1.91, z, 3.43],
          [x + 3.71, y - drop * 0.61, z - r * 0.18, 3.16],
          [x + 5.31, y - drop + shift, z - r * 0.43, 3.14],
          [x + 6.84, y - drop + 0.64 * crest, z - r * 0.61, 2.38],
          [x + 8.67, y - drop + crest, z - r * 0.77, 1.91],
          [x + 10.51, y - drop + crest * 0.69 + shift, z - r * 0.92, 0.89],
          [x + 11.48, y - drop + crest * 0.43 + shift, z - r, 0.02],
        ],
        n,
        i % 3 ? 2 : 1,
        i % 3 === 0 ? 0.34 : 0,
        0.51,
        1.14
      )
      paint(
        [
          [x * 0.91, y + 2.86, z + 3.44, 0.14],
          [x + 2.33, y - drop * 0.37, z - r * 0.093, 0.72],
          [x + 5.78, y - drop + shift, z - r * 0.31, 0.81],
          [x + 8.81, y - drop - 0.87, z - r * 0.51, 0.56],
          [x + 9.87, y - drop + crest * 0.89, z - r * 0.76, 0.49],
          [x + 11.66, y - drop + crest + 0.47, z - r * 0.91, 0.24],
          [x + 13.54, y - drop + crest + shift, z - r * 1.14, 0.02],
        ],
        n,
        i % 3 ? 2 : 3,
        0,
        0.49,
        1.21
      )
    }
    // Two overlapping crests catch the upper current over the headband.
    paint(
      [
        [9, 23, -6, 0.62],
        [12.33, 21, -8, 2.4],
        [14.61, 15.23, -10.67, 3.01],
        [16.36, 11.86, -14.53, 2.56],
        [19.71, 11.68, -17.41, 2.23],
        [22.38, 14.18, -21.37, 1.31],
        [26.66, 16.33, -24.31, 0.48],
        [29.21, 17.41, -28.51, 0.01],
      ],
      [0.46, 0, 0.89],
      2,
      0.44,
      0.49,
      1.03
    )
    paint(
      [
        [10.31, 18, -6, 0.73],
        [12.82, 13, -8.14, 2.46],
        [16.28, 8.52, -9.41, 2.33],
        [20.41, 8.66, -13.21, 1.66],
        [23.41, 11.58, -15.71, 1.41],
        [25.11, 12.41, -18, 0.92],
        [27.84, 12.34, -21, 0.64],
        [30.11, 11.32, -24, 0.24],
        [32.21, 8.93, -26.91, 0.01],
      ],
      [0.52, 0.11, 0.73],
      2,
      0.36,
      0.48,
      1.13
    )
    paint(
      [
        [13, 19, -7, 0.16],
        [14.81, 14.63, -9.67, 0.67],
        [16.33, 10.43, -13, 0.86],
        [20.3, 9.24, -16, 0.43],
        [24.87, 11.64, -19, 0.21],
        [29.41, 13.43, -23, 0.01],
      ],
      [0.53, 0.1, 0.76],
      3,
      0.34,
      0.47,
      1.03
    )
    paint(
      [
        [9, 24.31, -8, 0.14],
        [13.31, 21.42, -9, 0.57],
        [16.23, 16.64, -11, 0.41],
        [20.31, 15.33, -14, 0.34],
        [23.54, 16.23, -16.71, 0.26],
        [26.71, 18.48, -18, 0.08],
        [28.13, 18.61, -22, 0.01],
      ],
      [0.62, 0, 0.73],
      3,
      0,
      0.36,
      1.23
    )
  } else {
    // A bob lifts at the tip, with just enough room for the curl to
    // turn back just behind the earring.
    for (let i = 0; i < 6; i++) {
      const x = 4.8 + 6.7 * rnd(),
        y = 6.41 + i * 2.52,
        z = -6.38 - i * 0.31
      const u = sin(2.81 * i + 0.69)
      paint(
        [
          [x * 0.81, y + 5, -6, 0.43],
          [x + 2, y + 2, z, 2.34],
          [x + 4.71, y - 0.63, z - 3.23, 1.93],
          [x + 5.71, y - 1.11, z - 5.31, 1.34],
          [x + 7.61, y + 0.71 + 1.46 * u, z - 7.31, 0.91],
          [x + 9.1, y + 1.43 + 1.64 * u, z - 9.83, 0.42],
          [x + 10.68, y + 0.94 + 2.21 * u, z - 11.61, 0.01],
        ],
        [0.62, 0, 0.71],
        i % 3 ? 2 : 1,
        0.36,
        0.47,
        0.68
      )
      paint(
        [
          [x + 2, y + 3, z, 0.11],
          [x + 3.41, y - 0.11, z - 2, 0.27],
          [x + 5, y - 2.11, z - 4.58, 0.41],
          [x + 9, y - 0.36 + 1.46 * u, z - 7.31, 0.31],
          [x + 11.53, y - 0.42 + u, z - 10.74, 0.01],
        ],
        [0.62, 0, 0.71],
        i % 3 ? 2 : 3,
        0,
        0.51,
        0.73
      )
    }
  }
  g.rim = 3.21
  if (long) {
    paint(
      [
        [12.31, 22, 9, 0.14],
        [14.08, 17, 8.67, 0.43],
        [12.31, 12, 8.7, 0.32],
        [12.24, 8.1, 8.03, 0.22],
        [14.61, 4.34, 6.37, 0.11],
        [17.71, 3.48, 4.21, 0.01],
      ],
      front,
      3
    )
    paint(
      [
        [12.41, 19.1, 9, 0.11],
        [14.48, 15, 8.57, 0.37],
        [13.46, 10, 8.09, 0.34],
        [14.34, 6.1, 7.63, 0.19],
        [17.31, 4.84, 5.75, 0.02],
      ],
      front,
      1
    )
  }
}
const { sin, cos } = Math

function shoulder(g: Pattern, b: Body) {
  const arm = b.limbs[1]
  g.at(arm.shoulder)
  g.rim = -5
  g.loft(
    0xffaf86,
    [
      [-18, 6.9, 6.8],
      [-11, 7.06, 7.33],
      [-6, 7.443, 7.861],
      [-2, 7.91, 8.14],
      [1, 8.161, 8.41],
      [4, 7.71, 7.867],
      [6.62, 6.24, 6.461],
      [8.46, 3.91, 4.731],
      [9.41, 1.21, 2.311],
      [9.612, 0.1, 0.27],
    ],
    36
  )
  g.rim = 0.917
  g.loft(
    ruby,
    [
      [-29, 6.241, 7.316],
      [-24, 7.01, 7.52, 0.62],
      [-21, 8.31, 8.38],
      [-17, 8.67, 8.88],
      [-11, 9.79, 9.89],
      [-6.78, 10.671, 10.811],
      [-5.48, 10.56, 10.67],
      [-5.11, 9.441, 9.24],
    ],
    32
  )
  const at = (a: number, y: number, d = 0): V => [
    (10.89 + 0.137 * (y + 6) + d) * cos(a),
    y,
    (10.99 + 0.136 * (y + 6) + d) * sin(a),
  ]
  for (let j = 0; j < 4; j++) {
    g.rim = 0.924
    const aa = -0.961 - j * 0.14,
      y = -16.576 - j * 2.41
    const curve = [
      at(aa - 0.59, y - 1.248),
      at(aa - 0.09, y + 0.46),
      at(aa + 0.68, y + 1.432),
      at(aa + 1.074, y + 1.18),
    ]
    g.lock(j % 2 ? crimson : ruby, curve, [0.041, 0.891, 0.813, 0.016], [1, 0, 0], 1.631)
    g.lock(
      j % 2 ? coal : scarlet,
      curve.map(([x, y, z]) => [x + 0.861, y + 0.41, z + 0.761]),
      [0.01, 0.183, 0.327, 0.013],
      [1, 0, 0],
      0.861
    )
  }
  // Two rows of checks and a luminous semicircle sewn to the bicep.
  g.rim = 1.171
  const patch = (a: number, y: number, d = 0.52) => at(a, y, d)
  const badge = (a: number, y: number, w: number, h: number, c: number, d: number) => {
    g.patch(c, 6, 2, (u, v) => patch(a + u * w, y + v * h, d))
  }
  badge(-0.993, -14.341, 1.993, 5.77, coal, 0.331)
  badge(-0.96, -14.091, 1.926, 5.27, zip, 0.391)
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 2; j++)
      badge(-0.899 + i * 0.18, -13.751 + j * 2.219, 0.18, 2.22, (i + j) % 2 ? ink : 0xffb051, 0.48)
  for (let i = 0; i < 12; i++) {
    const tip = (a: number, r: number): V => patch(0.037 + 0.63 * r * cos(a), -20.19 + 5.29 * r * sin(a), 2.12)
    const a = (i * Math.PI) / 12
    g.panel(i % 2 ? zip : crimson, tip(a, 0.1), tip(a, 1), tip(a + 0.2618, 1))
  }
  g.rim = 1
  const flap: V[] = [
    [-3.4, -12.16, 12.943],
    [3.711, -8.367, 10.653],
    [9.89, -4.894, 5.122],
    [10.732, -3.381, -2.97],
    [5.326, 0.286, -11.924],
    [-0.918, 3.31, -15.291],
  ]
  g.lock(coal, flap, [2.614, 3.32, 2.77, 2.921, 3.117, 0.04], [0.87, 0.21, 0.331], 0.84)
  g.lock(
    ruby,
    flap.map(([x, y, z]) => [x + 0.516, y + 0.342, z + 0.16]),
    [2.512, 3.14, 2.63, 2.791, 3.041, 0.071],
    [0.86, 0.23, 0.317],
    0.89
  )
  const seam: V[] = flap.map(([x, y, z], i) => [
    x + [1.67, 2.243, 2.04, 2.29, 1.913, 0.054][i],
    y + [1.81, 2.11, 2.431, 2.373, 2.62, 0.041][i],
    z + 0.706,
  ])
  g.lock(scarlet, seam, [0.108, 0.219, 0.246, 0.191, 0.144, 0.012])
  g.lock(
    zip,
    seam.map(([x, y, z]) => [x + 0.174, y + 0.179, z - 0.019]),
    [0.037, 0.071, 0.097, 0.083, 0.061, 0.01]
  )
  g.rim = 1.63
  g.gem(ink, [12.081, -4.119, 5.094], 1.142)
  g.gem(alloy, [12.736, -4.117, 5.312], 0.837)
  g.gem(coal, [13.242, -4.116, 5.652], 0.487)
  g.at(b.chest)
  g.rim = 0.66
  g.lock(
    black,
    [
      [4, 30.27, 8.431],
      [9.23, 31, 9.642],
      [13.2, 32, 8.263],
      [17.431, 29.881, 5.41],
    ],
    [5.936, 5.983, 4.736, 3.1]
  )
  g.rim = 0.976
  g.lock(
    crimson,
    [
      [9.11, 7.21, 15.61],
      [14.272, 14.88, 14.481],
      [19.43, 18.91, 13.34],
      [24.822, 21.88, 10.531],
    ],
    [3.21, 4.107, 3.419, 2.93]
  )
  const line: V[] = [
    [10.17, 5.31, 18.443],
    [14.212, 13.624, 18.592],
    [19.114, 17.721, 16.33],
    [24.677, 22.04, 13.671],
  ]
  g.lock(ink, line, [1.141, 0.963, 0.877, 0.691])
  for (let j = 0; j < 26; j++) {
    const t = j / 26
    const x = 10.18 + t * 14.49,
      y = 6.01 + Math.sqrt(t) * 16.27,
      z = 18.943 + sin(t * 3) * 1.321 - 5.041 * t * t
    g.line(
      zip,
      [
        [x - 0.461, y + 0.087, z],
        [x + 0.322, y - 0.361, z + 0.13],
      ],
      0.169
    )
  }
}

function trim(name: number, g: Pattern, b: Body) {
  const man = name === 1
  const k = man ? 1.23 : 1
  const base = man ? 0x363539 : 0xb9322d
  const accent = man ? 0xb19066 : 0xffb32a
  const u = (x: number, y: number, z: number): V => [x * k, y, z * k]
  for (const l of b.limbs) {
    g.at(l.shoulder)
    g.rim = 0.8
    const s = l.s
    for (let j = 0; j < 2; j++) {
      const line: V[] = [
        u(s * 8.01, -16 + j * 4, 1),
        u(s * 8.88, -13 + j * 4, 2.31),
        u(s * 8.19, -10 + j * 3, 5.21),
        u(s * 7.131, -11 + j * 3, 6.861),
      ]
      g.lock(base, line, [0.161, 0.61, 0.914, 0.119])
      g.lock(
        accent,
        line.map(([x, y, z]) => [x + s * 0.538, y + 0.211, z + 0.517]),
        [0.041, 0.23, 0.49, 0.041]
      )
    }
    const p = (a: number, y: number, r: number): V => u(s * cos(a) * r, y, sin(a) * r)
    const patch = (c: number, a: number, h: number, w: number, d: number, r: number) =>
      g.patch(c, 10, 5, (u, v) => p(a + w * u, h + v * d, r))
    patch(ink, -0.67, -12.031, 1.51, 9.654, 10)
    patch(base, -0.614, -11.61, 1.371, 8.89, 10.071)
    for (let i = 0; i < 3; i++) {
      const y = -9.92 + i * 2.13
      g.line(accent, [p(-0.399, y, 10.29), p(0.08, y - 1.021, 10.309), p(0.56, y, 10.291)], 0.417)
    }
    if (!man) {
      g.rim = 1.48
      for (let j = 0; j < 5; j++) g.gem(j % 2 ? silver : zip, p(-0.581 + j * 0.294, -2.93, 10.231), 0.461)
    }
  }
  if (man) {
    g.at(b.chest)
    for (const s of sides) {
      const base: V[] = [
        u(13.21 * s, 15.763, 9.874),
        u(s * 18.861, 28.34, 7.551),
        u(s * 18.417, 37.42, 3.482),
        u(s * 13.162, 38.821, -6.79),
      ]
      g.lock(ink, base, [1.82, 2.57, 3.07, 2.12], [0.7, 0, 0.7], 1.112)
      g.lock(
        0x38373b,
        base.map(([x, y, z]) => [x + s * 0.426, y + 0.63, z + 0.93]),
        [1.43, 1.99, 2.01, 1.68],
        [0.7, 0, 0.7],
        1.01
      )
      for (let j = 0; j < 5; j++) {
        g.line(
          copper,
          [u(s * (15.64 + j * 0.36), 21.161 + j * 1.17, 10.271), u(s * (18.571 + j * 0.36), 20.041 + j * 1.17, 9.44)],
          0.223
        )
      }
    }
  }
}

export function coverLook(b: Body, mesh: SkinnedMesh, id: number) {
  const old = tailored(b, mesh, id)
  const bones = mesh.skeleton.bones
  const g = new Pattern(bones)
  const sleeve = b.limbs[1].shoulder
  if (id === 0) {
    // Cut the right sleeve off its old pattern and roll it to the upper
    // arm. The black knit underneath has a narrower, sleeveless yoke.
    const arm = bones.indexOf(sleeve),
      chest = bones.indexOf(b.chest)
    const bone = old.getAttribute('skinIndex'),
      p = old.getAttribute('position'),
      pigment = old.getAttribute('pigment')
    const index = old.getIndex()!
    const keep: number[] = []
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i)
      if (bone.getX(a) !== arm) keep.push(a, index.getX(i + 1), index.getX(i + 2))
    }
    old.setIndex(keep)
    const tee = new Color(0x17122b)
    for (let i = 0; i < p.count; i++) {
      if (bone.getX(i) !== chest || p.getX(i) < 0 || p.getY(i) < 116 || pigment.getW(i) < 0) continue
      const u = Math.min(1, Math.max(0, (p.getX(i) - 2) / 11))
      const weight = pigment.getX(i) > 0.21 ? 1 : 0.42
      if (p.getY(i) > 122 && p.getX(i) > 4) pigment.setXYZW(i, tee.r, tee.g, tee.b, 0.411)
      p.setY(i, p.getY(i) - (p.getY(i) - 115) * 0.171 * weight * u)
      p.setX(i, p.getX(i) * (1 - 0.16 * u))
    }
    shoulder(g, b)
    g.at(b.head)
    earcup(g)
    g.bindSeam(sleeve, b.limbs[1].elbow, (y) => (-y - 21) * 0.053)
  } else trim(id, g, b)
  gust(g, b, id)
  // The tall phone framing includes the hem, hips and lower equipment.
  g.at(b.pelvis)
  const w = id === 1 ? 1.23 : 1
  g.rim = 0.61
  g.loft(
    0x18152c,
    [
      [-24, 18.43 * w, 11.44],
      [-11, 19.53 * w, 12.43],
      [-1.42, 18.21 * w, 12.13],
      [4.92, 16.51 * w, 11.969],
      [9.88, 14.94 * w, 11.38],
    ],
    28,
    0.762
  )
  g.loft(
    black,
    [
      [-3.13, 18.97 * w, 13.42],
      [3.33, 17.74 * w, 12.938],
    ],
    24,
    0.843
  )
  g.loft(
    ink,
    [
      [-2.8, 19.19 * w, 13.66],
      [0.971, 18.68 * w, 13.591],
    ],
    24,
    0.817
  )
  for (const s of sides) {
    const x = s * 9.711 * w
    g.loft(
      black,
      [
        [-61, 7.044 * w, 7.21, 0, x],
        [-33, 8.936 * w, 9.731, 0, x],
        [-18, 10.198 * w, 11.611, 0, x],
        [-8, 10.031 * w, 11.663, 0, x],
      ],
      20
    )
    g.gem(ink, [x * 1.73, -5.27, 5.47], 5.731, 8.317, 6.213)
    g.line(
      id === 0 ? ruby : zip,
      [
        [s * 18.464 * w, -3.3, 9.729],
        [s * 18.887 * w, -8.712, 10.237],
        [s * 18.51 * w, -14.761, 5.47],
      ],
      0.471
    )
    g.gem(silver, [s * 21.131 * w, -5.274, 8.341], 0.697)
  }
  const detail = g.finish()
  const geo = mergeGeometries([old, detail])
  old.dispose()
  detail.dispose()
  return geo
}
