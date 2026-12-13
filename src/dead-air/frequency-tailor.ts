import { type SkinnedMesh, Color } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Pattern, type V, ink, silver, steel, black, pearl, sides, tau } from './actors-mesh'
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
  const rnd = generator(7413 + id)
  const long = id === 0
  if (id === 1) return
  const hair = long
    ? [0x06183b, 0x073552, 0x075979, 0x087d91, 0x18b6bd, 0x6aeee4]
    : [0x4c0d34, 0x891945, 0xa51753, 0xe82e69, 0xff6497, 0xffaab9]
  const at = (index: number) => hair[index]
  // Each lock has a distinct arc, follow-through length and fine edge.
  // Additional wind from the vertex stage bends only the loose lengths.
  g.at(b.locks, b.head)
  for (let i = 0; i < (long ? 39 : 19); i++) {
    const u = i / (long ? 38 : 18)
    const x = (rnd() - 0.355) * 21
    const base = 6 + u * 24
    const r = (0.97 + rnd() * 1.23) * (1.02 - 0.26 * u)
    const lift = (rnd() - 0.61) * 15
    const length = (long ? 34 : 12) * (1 - 0.44 * u) + rnd() * 18
    const drop = (long ? 21 : 8) * (1 - u)
    const dx = long ? 1 : 0.57
    const a: V[] = [
      [x * 0.43, base * 0.71 + 4, -4.3],
      [x * 0.72, base + 1.23, -10.65],
      [x + 0.7, base + lift * 0.231, -14.3],
      [x * 1.08 + dx * 2.7, base + lift * 0.49 - 1.6 - drop * 0.211, -17.9 - length * 0.14],
      [x * 1.19 + dx * 6.4, base + lift - drop * 0.53, -16 - length * 0.46],
      [x * 1.19 + dx * 9.71, base + lift * 0.831 - drop * 0.89 + 3 * sin(i), -16 - length * 0.74],
      [x * 1.29 + dx * 14.37, base + lift * 0.61 - drop, -15 - length],
    ]
    const widths = [1.31, r, 2.12 * r, 2.37 * r, 1.62 * r, 0.856 * r, 0.019]
    const normal: V = [0.79, 0.187, 0.589]
    g.rim = 3.31
    g.lock(at(u < 0.36 ? i % 3 : (i % 3) + 1), a, widths, normal, 0.457)
    const border: V[] = a.map(([x, y, z], j) => [x + 0.42 * widths[j], y + 0.21 * widths[j], z + 0.211 * widths[j]])
    g.lock(at(i % 3 ? 3 : 4), border, [0.01, 0.36, 0.78, 0.651, 0.451, 0.342, 0.01], normal, 0.431)
    const bright: V[] = border.map(([x, y, z], j) => [x + 0.16, y + 0.14, z + (j % 2 ? 0.1 : -0.09)])
    if (i % 2 === 0) g.lock(at(5), bright, [0.01, 0.071, 0.11, 0.159, 0.124, 0.062, 0.007], normal, 0.44)
    g.lock(
      at(0),
      a.map(([x, y, z], j) => [x, y - widths[j] * 0.93, z]),
      [0.1, 0.162, 0.263, 0.145, 0.154, 0.118, 0.008],
      normal,
      0.51
    )
  }
  g.at(b.head)
  for (let i = 0; i < 30; i++) {
    const s = i % 2 ? 1 : -1
    const shift = rnd()
    const l = 7 + rnd() * 10.44
    const y = 28.81 + rnd() * 4.21
    const z = 4 + shift * 7
    const tip = 18 + rnd() * 14
    const points: V[] = [
      [-2.4, 28.56, 6.12],
      [s * l * 0.28, y, 7.6],
      [s * l * 0.69, y + 0.76, z],
      [s * l, y - 1.651, z + 3.01],
      [s * (l + 2.736), y - 6.02, z + 2.42],
      [s * (l + rnd() * 4.6), tip - 3.68, z + 0.58],
    ]
    g.rim = 3.21
    g.lock(at(i % 5 ? 3 : 1), points, [0.27, 1.461, 1.71, 0.96, 0.371, 0.008], [0.14, 0.47, 0.86], 0.65)
    const offset: V[] = points.map(([x, y, z], j) => [x + 0.3, y + [0.26, 0.842, 1.442, 1.076, 0.371, 0][j], z + 0.332])
    g.lock(at(i % 3 === 0 ? 5 : 4), offset, [0.01, 0.16, 0.31, 0.211, 0.116, 0.01], [0.12, 0.43, 0.83], 0.51)
  }
  // Wisps curve around the nearer cheek and graze the brow.
  for (let j = 0; j < 12; j++) {
    const x = 10.4 + rnd() * 3
    const y = 8.461 + rnd() * 5.11
    const curve: V[] = [
      [x - 0.13, 26.24, 10.48],
      [x + 0.961, 19.76, 9.641],
      [x - 0.92, y + 2.721, 8.772],
      [x - 1.369, y, 8.77],
      [x + 0.462, y - 4.044, 8.281],
      [x + 5.73, y - 5.48, 7.297],
    ]
    g.lock(at(j % 3 === 0 ? 4 : 2), curve, [0.271, 0.471, 0.273, 0.143, 0.073, 0.01], [0.4, 0.1, 0.76], 0.47)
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
  } else {
    g.at(b.head)
    g.rim = 1.55
    const loop: V[] = Array.from({ length: 28 }, (_, i) => [
      13.52 + 1.823 * sin((i * tau) / 27),
      6.281 + 4.331 * cos((i * tau) / 27),
      2.477,
    ])
    g.line(zip, loop, 0.254)
    g.gem(pearl, [13.511, 10.391, 2.531], 0.39)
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
