import * as T from 'three'

type Mood = 'sniff' | 'run' | 'sit' | 'ask' | 'happy'
type P = [number, number, number]
type Coat = number | [number, number]
type Anchor = T.Bone | [T.Bone, T.Bone, number]

const { sin, cos, PI, max, min, abs, sqrt } = Math
const tau = PI * 2
const cap = (a: number) => min(1, max(0, a))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (a: number, b: number, t: number) => {
  const u = cap((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
const twitches = (t: number, a: number, b: number, w: number) => ease(a, a + w, t) * ease(b, b - w, t)
const sides = [-1, 1]
const orange = 0xf18531,
  ochre = 0xc54b1a,
  toast = 0xaa4620,
  peach = 0xffbea1
const cream = 0xffefd7,
  ivory = 0xfffcf4,
  salmon = 0xff8879,
  black = 0x241527,
  umber = 0x4c2631
const gun = 0x2d3249,
  gold = 0xfeb23c,
  silver = 0xccdbf1,
  aqua = 0x00bdb8,
  teal = 0x063e55
const torso: Coat = [orange, 1],
  face: Coat = [orange, 2],
  arm: Coat = [orange, 3],
  mane: Coat = [orange, 4]
const fur: Coat = [cream, 5],
  eye: Coat = [0x55e6bd, 8],
  flash: Coat = [ivory, 9],
  glow: Coat = [0x35ffee, 9]

// The mesh is built in centimetres. All pivot transforms are measured in
// the same bind space so shared seams can blend without adding draw calls.
class Pelt {
  bones: T.Bone[] = []
  private xyz: number[] = []
  private color: number[] = []
  private bone: number[] = []
  private weight: number[] = []
  private index: number[] = []
  private tint = new T.Color()
  joint(parent?: T.Bone) {
    const b = new T.Bone()
    parent?.add(b)
    this.bones.push(b)
    return b
  }
  private vertex(c: Coat, b: Anchor, p: P) {
    const [t, k] = typeof c === 'number' ? [c, 0] : c
    this.tint.setHex(t)
    this.xyz.push(...p)
    this.color.push(this.tint.r, this.tint.g, this.tint.b, k)
    if (Array.isArray(b)) {
      this.bone.push(this.bones.indexOf(b[0]), this.bones.indexOf(b[1]), 0, 0)
      this.weight.push(1 - b[2], b[2], 0, 0)
    } else {
      this.bone.push(this.bones.indexOf(b), 0, 0, 0)
      this.weight.push(1, 0, 0, 0)
    }
  }
  panel(c: Coat, b: Anchor, ...points: P[]) {
    const start = this.xyz.length / 3
    for (const p of points) this.vertex(c, b, p)
    for (let i = 2; i < points.length; i++) this.index.push(start, start + i - 1, start + i)
  }
  // Each cross section has a single continuous seam, including on the
  // underside of the white bib and striped tail.
  tube(c: Coat, n: number, m: number, get: (u: number, i: number) => P, bind: (i: number) => Anchor) {
    const first = this.xyz.length / 3
    for (let j = 0; j <= m; j++) {
      const b = bind(j)
      for (let i = 0; i < n; i++) this.vertex(c, b, get((tau * i) / n, j))
    }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const a = first + j * n + i,
          d = first + j * n + ((i + 1) % n)
        this.index.push(a, d, a + n, d, d + n, a + n)
      }
    const last = first + m * n
    for (let k = 2; k < n; k++) {
      this.index.push(first, first + k, first + k - 1, last, last + k - 1, last + k)
    }
  }
  orb(c: Coat, b: Anchor, [x, y, z]: P, w: number, h = w, d = w, n = 12) {
    const steps = max(5, n >> 1)
    this.tube(
      c,
      n,
      steps,
      (a, j) => {
        const v = PI * (j / steps - 0.5) * 0.98
        return [x + w * cos(v) * sin(a), y + h * sin(v), z + d * cos(v) * cos(a)]
      },
      () => b
    )
  }
  swept(c: Coat, b: Anchor, points: P[], r: number | number[], n = 6, normal: P = [0, 0, 1], depth = 1) {
    const path = points.map((p) => new T.Vector3(...p))
    const across = new T.Vector3(),
      out = new T.Vector3(),
      along = new T.Vector3()
    let last = -1
    this.tube(
      c,
      n,
      points.length - 1,
      (a, j) => {
        if (j !== last) {
          along.subVectors(path[min(path.length - 1, j + 1)], path[max(0, j - 1)]).normalize()
          across.set(...normal).cross(along)
          if (across.lengthSq() < 0.001) across.set(0, 1, 0).cross(along)
          across.normalize()
          out.crossVectors(along, across)
          last = j
        }
        const p = points[j],
          s = typeof r === 'number' ? r : r[j]
        const u = cos(a) * s,
          v = sin(a) * s * depth
        return [p[0] + u * across.x + v * out.x, p[1] + u * across.y + v * out.y, p[2] + u * across.z + v * out.z]
      },
      () => b
    )
  }
  bevel(c: Coat, b: Anchor, [x, y, z]: P, w: number, h: number, d: number, r: number) {
    const p = (u: number, v: number, t: number): P => [x + u, y + v, z + t]
    const strip = (a: number): P[] => [
      p(r - w, -h, a),
      p(w - r, -h, a),
      p(w, r - h, a),
      p(w, h - r, a),
      p(w - r, h, a),
      p(r - w, h, a),
      p(-w, h - r, a),
      p(-w, r - h, a),
    ]
    const a = strip(-d),
      l = strip(d)
    this.panel(c, b, ...a)
    this.panel(c, b, ...l)
    for (let j = 0; j < 8; j++) {
      const i = (j + 1) % 8
      this.panel(c, b, a[j], a[i], l[i], l[j])
    }
  }
  ring(c: Coat, b: Anchor, [x, y, z]: P, r: number, w: number, h: number) {
    this.tube(
      c,
      24,
      1,
      (a, j) => [x + r * sin(a), y + r * cos(a), z + h * j],
      () => b
    )
    this.tube(
      c,
      24,
      1,
      (a, j) => [x + (r - w * j) * sin(a), y + (r - w * j) * cos(a), z + h + 0.015 * j],
      () => b
    )
  }
  finish() {
    const geo = new T.BufferGeometry()
    geo.setIndex(this.index)
    geo.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    geo.setAttribute('pigment', new T.Float32BufferAttribute(this.color, 4))
    geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.bone, 4))
    geo.setAttribute('skinWeight', new T.Float32BufferAttribute(this.weight, 4))
    geo.computeVertexNormals()
    return geo
  }
}

function jacket(g: Pelt, back: T.Bone, chest: T.Bone, neck: T.Bone) {
  const spine: [number, number, number, number][] = [
    [-33.41, 23.61, 2.1, 2.6],
    [-32.15, 23.71, 5.1, 6.17],
    [-29.43, 23.781, 8.7, 9.37],
    [-24.672, 23.413, 11.148, 11.27],
    [-19.423, 23.114, 11.707, 11.65],
    [-13.144, 22.932, 11.181, 11.42],
    [-7.14, 23.224, 9.791, 10.827],
    [-1.493, 23.47, 9.831, 11.031],
    [5.87, 23.49, 10.522, 11.71],
    [11.342, 24.426, 11.511, 12.181],
    [15.799, 25.478, 11.745, 12.679],
    [19.561, 26.154, 10.681, 12.192],
    [23.436, 27.167, 8.811, 9.948],
    [25.561, 27.793, 6.237, 7.841],
    [27.294, 28.163, 3.126, 4.117],
    [27.541, 28.674, 0.3, 0.3],
  ]
  g.tube(
    torso,
    36,
    spine.length - 1,
    (a, i) => {
      const [z, y, w, h] = spine[i]
      return [w * cos(a), y + h * sin(a), z]
    },
    (j) => [back, chest, ease(-26, 18, spine[j][0])]
  )
  // A downy white plastron rises into the ruff.
  g.orb(fur, chest, [0, 24.11, 21.22], 8.21, 10.98, 6.741, 20)
  for (const s of sides) {
    for (let j = 0; j < 4; j++) {
      const x = s * (4.16 + j * 1.04)
      g.swept(
        fur,
        chest,
        [
          [x, 27.21, 22.16],
          [x + s * 0.78, 23.21, 23.86],
          [x + s * 1.63, 19.41 + j * 0.73, 23.67],
        ],
        [2.46, 2.361, 0.038],
        7,
        [0, 0.06, 1],
        0.71
      )
    }
  }
  g.orb(orange, neck, [0, 30.332, 18.884], 10.551, 10.657, 9.291, 24)
  g.swept(
    teal,
    neck,
    [
      [0, 26.728, 25.104],
      [0, 26.891, 29.514],
    ],
    2.86,
    12
  )
  const band = (tone: Coat, offset: number, r: number, w: number) => {
    g.tube(
      tone,
      36,
      1,
      (a, i) => {
        const u = i - 0.5
        return [r * sin(a), 31.541 - r * 0.374 * cos(a) + offset + u * w, 19.04 + r * 0.837 * cos(a)]
      },
      () => neck
    )
  }
  band(teal, 0, 11.411, 4.11)
  band(aqua, 0, 11.626, 3.519)
  for (const y of [-1.22, 1.22]) band(glow, y, 11.71, 0.31)
  g.bevel(black, neck, [0, 26.511, 29.383], 4.481, 3.08, 1.273, 0.71)
  g.bevel(aqua, neck, [0, 26.511, 30.526], 4.203, 2.87, 0.434, 0.59)
  g.bevel(gun, neck, [0, 26.511, 30.967], 3.87, 2.541, 0.344, 0.53)
  g.ring(black, neck, [-0.62, 26.53, 31.28], 2.326, 0.371, 0.48)
  g.ring(silver, neck, [-0.62, 26.53, 31.83], 2.122, 0.317, 0.41)
  g.ring(teal, neck, [-0.62, 26.53, 32.25], 1.84, 0.39, 0.391)
  g.orb([0x346789, 7], neck, [-0.62, 26.53, 32.62], 1.597, 1.61, 0.71, 16)
  g.orb(flash, neck, [-1.13, 27.078, 33.236], 0.311)
  g.orb([0xff5142, 10], neck, [2.771, 27.921, 31.36], 0.434)
  for (let i = 0; i < 3; i++) g.bevel(black, neck, [2.661, 26.171 - i * 0.52, 31.36], 0.749, 0.128, 0.081, 0.088)
  for (const s of sides) {
    g.orb(gold, neck, [s * 10.652, 29.998, 22.731], 1.271, 1.849, 1.321)
    g.orb(silver, neck, [s * 11.454, 30.048, 23.314], 0.549)
  }
}

const cheekZ = (x: number, y: number) =>
  26.176 + 11.664 * sqrt(max(0.003, 1 - (x / 13.752) ** 2 - ((y - 39.6) / 11.138) ** 2))

function auricle(g: Pelt, s: number, ear: T.Bone) {
  const p = (u: number, v: number, z: number): P => [s * u, v, z]
  const outer: P[] = [
    p(3.92, 47.846, 25.33),
    p(5.43, 50.09, 24.31),
    p(10.24, 54.61, 23.61),
    p(11.538, 55.087, 23.357),
    p(12.179, 54.621, 23.288),
    p(12.514, 51.72, 23.116),
    p(12.639, 45.157, 23.06),
    p(11.67, 42.57, 24.03),
  ]
  const forward = p(8.966, 46.94, 28.491),
    rear = p(9.077, 45.732, 18.62)
  for (let j = 0; j < outer.length; j++) {
    const i = (j + 1) % outer.length
    g.panel(j === 3 ? ochre : orange, ear, forward, outer[j], outer[i])
    g.panel(j > 1 && j < 5 ? ochre : orange, ear, rear, outer[i], outer[j])
  }
  const inside = [
    p(6.171, 47.721, 27.944),
    p(11.202, 53.79, 24.944),
    p(11.723, 45.181, 26.364),
    p(10.512, 44.22, 27.312),
  ]
  const pink = p(9.212, 47.11, 28.734)
  for (let j = 0; j < 4; j++) g.panel(j === 2 ? peach : salmon, ear, pink, inside[j], inside[(j + 1) % 4])
  g.swept(
    cream,
    ear,
    [p(5.02, 47.479, 27.464), inside[0], p(10.611, 53.362, 25.191), inside[1], p(11.748, 52.364, 25.117), inside[2]],
    [0.847, 0.641, 0.491, 0.371, 0.434, 0.762],
    7
  )
  for (let j = 0; j < 4; j++) {
    const x = 8.451 + j * 0.582
    g.swept(
      cream,
      ear,
      [p(x, 45.314, 28.106), p(x + 0.321, 46.976, 28.782), p(x + 0.713, 48.02 + cos(j * 3), 28.442)],
      [0.861, 0.791, 0.021],
      6
    )
  }
}

function kitten(g: Pelt, head: T.Bone, jaw: T.Bone, eyes: T.Bone[], pupils: T.Bone[], ears: T.Bone[], squint: T.Bone) {
  g.orb(face, head, [0, 39.6, 26.176], 13.752, 11.138, 11.664, 38)
  g.orb(fur, head, [0, 33.751, 30.832], 9.071, 5.041, 5.364, 24)
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1
    auricle(g, s, ears[i])
    const p = (u: number, v: number, z: number): P => [s * u, v, z]
    const at = (u: number, v: number, d = 0): P => p(u, v, cheekZ(u, v) + d)
    // M-shaped frontal bars and a spray of little hairs at the temples.
    const strokes: [[number, number][], number[]][] = [
      [
        [
          [0.47, 50.301],
          [0.891, 49.484],
          [1.16, 47.496],
          [2.103, 45.061],
        ],
        [0.434, 0.946, 0.893, 0.047],
      ],
      [
        [
          [4.812, 49.313],
          [4.53, 48.912],
          [3.612, 47.716],
          [2.15, 45.07],
        ],
        [0.161, 0.572, 0.526, 0.051],
      ],
      [
        [
          [9.84, 46.427],
          [8.46, 46.667],
          [6.76, 46.483],
          [5.833, 46.231],
        ],
        [0.471, 0.784, 0.433, 0.048],
      ],
      [
        [
          [12.019, 43.97],
          [11.28, 43.881],
          [10.49, 43.42],
          [9.884, 42.31],
        ],
        [0.371, 0.841, 0.449, 0.047],
      ],
    ]
    for (const [path, radii] of strokes)
      g.swept(
        ochre,
        head,
        path.map(([u, v]) => at(u, v, 0.091)),
        radii,
        7,
        [s * 0.337, 0.34, 0.81],
        0.446
      )
    for (let j = 0; j < 3; j++) {
      const y = 40.119 - j * 1.638
      g.swept(
        j === 2 ? cream : orange,
        head,
        [p(9.61, y, 26.74), p(12.883, y - 0.731, 27.35), p(14.532 + j * 0.271, y - 1.833, 27.14)],
        [1.73, 1.079, 0.024],
        7
      )
      g.swept(
        j === 2 ? cream : ochre,
        head,
        [at(12.847, y, 0.097), at(11.8, y - 0.666, 0.081), at(9.823, y - 1.523, 0.071)],
        [0.736, 0.421, 0.032],
        7
      )
    }
    // Curved brow plane, dark limbus, green iris and two reflections.
    const lid = eyes[i],
      iris = pupils[i]
    g.swept(
      cream,
      head,
      [at(2.612, 43.816, 0.141), at(4.779, 44.321, 0.243), at(7.424, 44.383, 0.294), at(9.261, 43.79, 0.154)],
      [0.057, 0.392, 0.641, 0.087],
      7
    )
    const center = p(5.274, 40.44, 36.371)
    g.orb(umber, lid, center, 3.27, 3.391, 1.432, 24)
    g.orb(black, lid, p(5.24, 40.36, 36.618), 3.171, 3.239, 1.563, 24)
    g.orb(eye, iris, p(5.239, 40.31, 37.481), 2.712, 2.821, 1.031, 24)
    g.orb([0x112136, 7], iris, p(5.213, 40.611, 38.116), 1.848, 2.59, 0.738, 20)
    g.orb([0x95fccd, 8], iris, p(5.201, 38.233, 38.114), 1.041, 0.41, 0.327)
    g.orb(flash, iris, [s * 5.243 - 0.842, 41.544, 38.772], 0.722, 0.744, 0.368)
    g.orb(flash, iris, [s * 5.243 + 0.759, 39.548, 38.688], 0.283, 0.259, 0.297)
    g.swept(
      black,
      lid,
      [
        p(2.06, 40.482, 37.121),
        p(3.611, 43.02, 37.281),
        p(5.74, 43.622, 37.318),
        p(7.65, 43.076, 36.642),
        p(9.21, 42.616, 34.881),
      ],
      [0.116, 0.221, 0.28, 0.291, 0.051],
      6
    )
    g.swept(
      black,
      squint,
      [
        p(2.103, 40.176, 37.671),
        p(3.54, 40.812, 37.756),
        p(5.67, 40.986, 37.716),
        p(7.51, 40.643, 37.326),
        p(8.681, 40.01, 36.231),
      ],
      [0.084, 0.296, 0.341, 0.31, 0.053],
      7
    )
    // Muzzle pads, cheek freckles and fanned whiskers.
    g.orb(fur, head, p(2.534, 35.004, 36.141), 4.12, 3.033, 3.191, 24)
    // A little red arc captures the sun beneath each eye.
    for (let j = 0; j < 3; j++) {
      const u = 7.741 + j * 0.629
      g.swept(peach, head, [at(u, 36.121, 0.179), at(u + 0.284, 36.731, 0.224)], 0.09, 5)
    }
    for (let j = 0; j < 3; j++) {
      const u = 4.036 + 0.271 * j
      const v = 35.33 - 0.743 * j
      g.orb(toast, head, p(u, v, 39.069 - 0.291 * j), 0.176)
      const reach = 19.47 - j * 0.928
      g.swept(
        [ivory, 7],
        head,
        [
          p(u + 0.337, v, 38.937 - 0.3 * j),
          p(8.117, v + 0.711 - 0.563 * j, 38.081),
          p(13.127, v + 1.554 - j * 1.762, 36.954),
          p(reach, v + 1.566 - j * 2.091, 35.841),
        ],
        [0.133, 0.118, 0.098, 0.047],
        5
      )
    }
    g.swept(
      umber,
      head,
      [
        [0, 34.302, 38.767],
        p(0.811, 33.748, 38.977),
        p(1.538, 33.62, 39.104),
        p(2.512, 33.742, 39.172),
        p(3.14, 34.132, 39.347),
      ],
      [0.178, 0.213, 0.212, 0.142, 0.061],
      7
    )
  }
  // Short white blaze leading to the velvet nose.
  g.swept(
    fur,
    head,
    [
      [0, 35.381, 37.198],
      [0, 37.334, 37.52],
      [0, 40.167, 37.679],
      [0, 43.121, 37.111],
      [0, 44.782, 36.39],
    ],
    [2.762, 1.743, 0.831, 0.662, 0.043],
    12,
    [0, 0, 1],
    0.63
  )
  g.orb(umber, jaw, [0, 33.531, 37.09], 2.076, 1.141, 0.876, 16)
  g.orb(salmon, jaw, [0, 33.096, 37.856], 1.191, 0.581, 0.338, 14)
  g.orb(cream, jaw, [0, 32.049, 36.57], 3.171, 1.481, 1.852, 18)
  g.swept(
    umber,
    head,
    [
      [0, 34.263, 38.881],
      [0, 35.962, 38.992],
    ],
    0.181
  )
  g.orb(umber, head, [0, 36.258, 39.013], 1.639, 0.911, 0.941, 16)
  g.orb(salmon, head, [0, 36.384, 39.344], 1.476, 0.772, 0.894, 16)
  g.swept(
    0xf18174,
    head,
    [
      [-1.251, 36.374, 39.744],
      [0, 35.641, 39.854],
      [1.252, 36.374, 39.741],
    ],
    [0.181, 0.415, 0.181],
    6
  )
  g.orb(flash, head, [-0.467, 36.754, 40.119], 0.341, 0.164, 0.109)
  for (let i = 0; i < 4; i++)
    g.swept(
      i % 2 ? ochre : orange,
      head,
      [
        [-1.487 + i, 48.161, 25.147],
        [-2.477 + i, 50.161, 25.447],
        [-3.562 + i, 51.636 + 0.63 * sin(i * 3), 24.074],
      ],
      [0.879, 0.673, 0.026],
      6
    )
}

function limb(g: Pelt, s: number, front: boolean) {
  const upper = g.joint(),
    lower = g.joint(),
    metatarsal = g.joint(),
    toes = g.joint()
  // The axis is local -Y. A new basis follows each section of the leg.
  const contour = (c: Coat, b: T.Bone, rows: [number, number, number][]) =>
    g.tube(
      c,
      16,
      rows.length - 1,
      (a, j) => {
        const [y, rx, rz] = rows[j]
        return [sin(a) * rx, -y, cos(a) * rz]
      },
      () => b
    )
  const l1 = front ? 12.96 : 14.11,
    l2 = front ? 11.51 : 11.91
  contour(
    arm,
    upper,
    front
      ? [
          [-4, 0.7, 1],
          [-2, 3.073, 3.77],
          [0, 3.46, 4.27],
          [4, 3.39, 4.12],
          [8, 2.994, 3.86],
          [11, 2.673, 3.041],
          [l1, 2.619, 2.51],
          [l1 + 1.79, 1.538, 1.77],
          [l1 + 2.39, 0.24, 0.31],
        ]
      : [
          [-5.3, 1.2, 1.6],
          [-4, 3.71, 4.711],
          [-2, 5.05, 6.061],
          [2, 5.683, 7.041],
          [6.71, 5.431, 6.642],
          [9.89, 4.86, 5.89],
          [12, 3.961, 4.723],
          [l1, 3.42, 3.951],
          [l1 + 1.6, 2.118, 2.926],
          [l1 + 2.943, 0.494, 0.637],
        ]
  )
  contour(arm, lower, [
    [-2.441, 1.698, 1.761],
    [0, 2.914, 3.111],
    [4.32, 2.607, 2.868],
    [9.63, 2.177, 2.513],
    [l2, 1.971, 2.32],
    [l2 + 1.334, 1.411, 1.576],
  ])
  if (front)
    contour(fur, lower, [
      [l2 - 3.881, 2.53, 2.771],
      [l2 - 1.621, 2.463, 2.911],
      [l2, 2.751, 2.891],
    ])
  else
    contour(fur, metatarsal, [
      [-1.42, 1.716, 1.828],
      [1.3, 2.478, 2.514],
      [4.251, 2.371, 2.521],
      [6.925, 2.772, 2.612],
    ])
  g.orb(fur, toes, [0, 0.331, 0.436], 3.269, 2.751, 3.74, 16)
  g.orb(cream, toes, [0, -0.726, 1.099], 3.814, 1.803, 4.071, 16)
  for (const z of [-1, 0, 1]) {
    g.orb(fur, toes, [z * 2.087, -0.928, 3.042 - 0.394 * abs(z)], 1.735, 1.741, 2.492, 12)
    g.orb(salmon, toes, [z * 2.087, -2.433, 3.201 - 0.277 * abs(z)], 0.846, 0.251, 1.053, 8)
    if (z)
      g.swept(
        0xf1ba89,
        toes,
        [
          [z * 1.151, -2.121, 4.832],
          [z * 1.031, -1.273, 4.833],
          [z * 0.983, -0.339, 4.421],
        ],
        [0.036, 0.084, 0.013],
        4
      )
  }
  g.orb(salmon, toes, [0, -2.427, 0.667], 1.864, 0.231, 1.441, 10)
  const yDown = new T.Vector3(0, -1, 0),
    tip = new T.Vector3(),
    thigh = new T.Vector3(),
    knee = new T.Vector3(),
    heel = new T.Vector3()
  const a = new T.Vector3(),
    d = new T.Vector3()
  function place(bone: T.Bone, from: T.Vector3, to: T.Vector3, len: number) {
    a.subVectors(to, from)
    bone.position.copy(from)
    bone.scale.y = a.length() / len
    bone.quaternion.setFromUnitVectors(yDown, a.normalize())
  }
  function plant(body: T.Vector3, z: number, lift: number, pitch: number, sit: number, open: number) {
    thigh.copy(body)
    thigh.x += s * (front ? 7.227 : 7.829)
    thigh.y -= front ? 0.887 : 1.381
    thigh.z += front ? 0.17 : -0.41
    tip.set(s * ((front ? 7.464 : 8.232) + 0.993 * sit), 2.742 + lift, z)
    heel.copy(tip)
    if (!front) {
      heel.y += 5.317 - 2.117 * sit
      heel.z -= 4.378 + 2.147 * sit
    }
    d.subVectors(heel, thigh)
    const length = min(l1 + l2 - 0.06, max(4.761, d.length()))
    d.normalize()
    const c = (l1 * l1 + length * length - l2 * l2) / (2 * length)
    const bend = sqrt(max(0, l1 * l1 - c * c))
    // Keep the joint on the same anatomical side of the sagittal
    // plane as the paw folds. A pole aimed straight ahead flips in flight.
    const sign = front ? 1 : -1
    a.set(s * (front ? 0.044 : 0.083 + sit * 0.17), -d.z * sign, d.y * sign)
    a.addScaledVector(d, -a.dot(d)).normalize()
    knee.copy(thigh).addScaledVector(d, c).addScaledVector(a, bend)
    place(upper, thigh, knee, l1)
    place(lower, knee, heel, l2)
    if (!front) place(metatarsal, heel, tip, 6.91)
    toes.position.copy(tip)
    toes.rotation.set(pitch, s * (0.064 + 0.073 * sit), s * open * 0.13, 'YXZ')
  }
  return plant
}

function plume(g: Pelt) {
  const n = 19
  const bones = Array.from({ length: n + 1 }, () => g.joint())
  const rows = n * 3
  g.tube(
    mane,
    18,
    rows,
    (a, i) => {
      const v = i / rows
      const radius = (3.089 + 1.27 * sin(v * PI * 0.91)) * (1 - 0.953 * ease(0.923, 1, v))
      return [sin(a) * radius, cos(a) * radius, -v * 46.399]
    },
    (i) => {
      const f = i / 3,
        j = min(n - 1, Math.floor(f))
      return [bones[j], bones[j + 1], f - j]
    }
  )
  const axis = new T.Vector3(0, 0, -1),
    dir = new T.Vector3(),
    at = new T.Vector3(),
    offset = new T.Vector3()
  return (back: T.Vector3, t: number, run: number, sit: number, joy: number, look: number) => {
    at.copy(back).add(offset.set(0, 4.69 + sit * 2.12, -8.13))
    for (let i = 0; i <= n; i++) {
      const u = i / n
      const sway = sin(t * 1.637 - u * 3.23)
      const wind = sin(t * 3.796 - u * 6.047)
      const a = 0.611 + 1.139 * ease(0, 0.37, u) + 0.127 * sway - 0.847 * ease(0.679, 1, u)
      const flag = mix(a, 0.167 + 0.241 * wind + 0.27 * ease(0.66, 1, u), run)
      const bend = mix(0.571 + 0.381 * sway + 0.174 * wind - look * 0.319, -0.68 - 2.67 * u + 0.133 * wind, sit)
      const lift = mix(flag, 0.084 + 0.094 * wind + 0.4 * ease(0.72, 1, u), sit)
      dir
        .set(
          sin(bend) * cos(lift) + (0.311 + 0.251 * joy) * sway * (1 - sit) + 0.14 * (1 - sit),
          sin(lift),
          -cos(bend) * cos(lift)
        )
        .normalize()
      const bone = bones[i]
      bone.quaternion.setFromUnitVectors(axis, dir)
      bone.position.copy(at).addScaledVector(dir, -46.399 * u)
      at.addScaledVector(dir, 46.399 / n)
    }
  }
}

function silk(clock: { value: number }) {
  return new T.ShaderMaterial({
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), clock },
    fog: true,
    side: T.DoubleSide,
    toneMapped: false,
    vertexShader: `
    #include <common>
    #include <skinning_pars_vertex>
    #include <fog_pars_vertex>
    attribute vec4 pigment;
    varying vec4 coat;
    varying vec3 local,norm;
    void main(){
      #include <skinbase_vertex>
      #include <beginnormal_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      #include <project_vertex>
      #include <fog_vertex>
      local=position;norm=mat3(modelMatrix)*objectNormal;coat=pigment;
    }`,
    fragmentShader: `
    #include <common>
    #include <fog_pars_fragment>
    varying vec4 coat;
    varying vec3 local,norm;
    uniform float clock;
    float bars(float u,float r){return 1.-smoothstep(r,r+.044,abs(fract(u)-.5));}
    void main(){
      vec3 p=local;
      vec3 n=normalize(norm)*(gl_FrontFacing?1.:-1.);
      vec3 view=normalize(mat3(viewMatrix)*n);
      float id=coat.a;
      vec3 c=coat.rgb;
      float strand=.05*sin(p.x*19.714+p.y*15.51+sin(p.z*3.1));
      float f=.054*sin(p.z*3.28-p.x*1.349+sin(p.y*6.378));
      vec3 stripe=vec3(.478,.067,.017);
      if(id>.5&&id<1.5){
        float intensity=smoothstep(16.,32.,p.y+sin(p.z*.71)*3.);
        float pattern=bars((p.z+.058*p.x*p.x+.006*p.y*p.y+f*.79)*.146,.183*intensity);
        c=mix(c,stripe,pattern*intensity*.89);
        c=mix(c,vec3(1.,.817,.614),1.-smoothstep(13.71,16.9,p.y));
      }else if(id>1.5&&id<2.5){
        float pattern=bars(p.x*.174+.087*sin(p.z*.571)+strand*.58,.141);
        c=mix(c,stripe,pattern*smoothstep(41.8,49.,p.y+p.z*-.14+3.));
        float ruff=1.-smoothstep(34.1,37.67,p.y-.126*abs(p.x));
        c=mix(c,vec3(1.,.778,.581),ruff);
        c=mix(c,stripe,bars(p.y*.193+p.x*.018,.16)*(1.-smoothstep(16.,29.,p.z))*.76);
      }else if(id>2.5&&id<3.5){
        c=mix(c,stripe,bars(p.y*.208+p.z*.051+f*.42,.086)*.786);
      }else if(id>3.5&&id<4.5){
        float tip=smoothstep(39.6,40.86,-p.z+strand*2.31);
        c=mix(c,stripe,bars(p.z*.127+p.x*.022+strand*.36,.194)*.91);
        c=mix(c,vec3(1.,.848,.704),tip);
      }
      float spot=dot(n,normalize(vec3(-.69,.67,.53)));
      float soft=smoothstep(-.43,.6,spot);
      float glint=pow(max(0.,dot(view,normalize(vec3(-.31,.43,.824)))),19.);
      float edge=pow(1.-clamp(abs(view.z),0.,1.),2.66);
      vec3 lit=mix(vec3(.481,.217,.35),vec3(1.142,.947,.822),soft);
      lit+=.26*smoothstep(-.41,.7,n.y)*vec3(.41,.44,.84);
      vec3 paint=c*lit;
      paint+=c*vec3(.177,.059,.011)*soft;
      paint+=edge*mix(vec3(1.,.49,.128),vec3(.093,.562,1.34),smoothstep(-.41,.42,n.x))*(.233+.516*smoothstep(-.7,.45,n.y));
      if(id>.51&&id<6.5){
        paint*=.983+strand*.52+f*.53;
        paint+=vec3(.054,.017,.041)*smoothstep(.349,.739,n.y);
      }else paint+=glint*vec3(.091,.059,.128);
      if(id>6.5&&id<7.5)paint=c*.761+glint*vec3(.141,.087,.146);
      if(id>7.5&&id<8.5)paint=c*(.74-.411*view.y);
      if(id>8.5)paint=c*(id>9.5?.71+.56*sin(clock*7.7):1.23);
      gl_FragColor=vec4(paint,1.);
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`,
  })
}

export function gingerRig(scene: T.Scene) {
  const root = new T.Group()
  const g = new Pelt()
  const back = g.joint(),
    chest = g.joint(),
    neck = g.joint(),
    head = g.joint()
  const jaw = g.joint(head),
    eyes = [g.joint(head), g.joint(head)],
    squint = g.joint(head)
  const pupils = eyes.map((e) => g.joint(e)),
    ears = sides.map(() => g.joint(head))
  jacket(g, back, chest, neck)
  kitten(g, head, jaw, eyes, pupils, ears, squint)
  const feet = [limb(g, -1, true), limb(g, 1, true), limb(g, -1, false), limb(g, 1, false)]
  const tail = plume(g)
  const clock = { value: 0 }
  const coat = silk(clock)
  const mesh = new T.SkinnedMesh(g.finish(), coat)
  for (const bone of g.bones) if (!bone.parent) mesh.add(bone)
  mesh.bind(new T.Skeleton(g.bones))
  mesh.scale.setScalar(0.01)
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 27, -11), 87)
  root.add(mesh)
  scene.add(root)
  const a = new T.Vector3(),
    b = new T.Vector3(),
    center = new T.Vector3(),
    base = new T.Vector3()
  let phase = 0,
    previous = 0,
    hasFrame = false,
    run = 0,
    moving = 0,
    sit = 0,
    ask = 0,
    joy = 0,
    dip = 0,
    yaw = 0
  function move(bone: T.Bone, at: T.Vector3, x: number, y: number, z: number) {
    base.set(x, y, z).multiply(bone.scale).applyQuaternion(bone.quaternion)
    bone.position.copy(at).sub(base)
  }
  function pose(delta: number, stride: number, speed: number, mood: Mood, look: number) {
    const dt = min(0.12, max(0, delta))
    clock.value += dt
    const t = clock.value
    const ds = hasFrame ? abs(stride - previous) : 0
    const k = hasFrame ? 1 - Math.exp(-dt * 11.41) : 1
    const w = hasFrame ? 1 - Math.exp(-dt * 6.39) : 1
    hasFrame = true
    previous = stride
    run = mix(run, ease(1.79, 4.1, speed), k)
    moving = mix(moving, ease(0.053, 0.761, speed), k)
    sit = mix(sit, mood === 'sit' ? 1 : 0, w)
    ask = mix(ask, mood === 'ask' ? 1 : 0, w)
    joy = mix(joy, mood === 'happy' ? 1 : 0, w)
    dip = mix(dip, mood === 'sniff' ? 1 : 0, w)
    yaw = mix(yaw, min(1, max(-1, look)), k)
    const length = mix(0.616 + 0.108 * speed, 1.01 + 0.117 * speed, run)
    if (ds < 2.16) phase = (phase + ds / length) % 1
    const beat = phase * tau
    // Port ground clearance is 45 mm. Blend continuously into a long
    // bound on ascent and extend the paws again just before landing.
    const flight = ease(0.006, 0.372, root.position.y - 0.045)
    const step = moving * (1 - sit) * (1 - flight)
    const breathe = sin(3.361 * t)
    const gallop = sin(beat - 0.41) * run * step
    const shuffle = sin(beat) * step
    const bounce = 0.52 * breathe + 0.719 * sin(2 * beat) * (1 - run) * step
    const crouch = dip * (0.84 + 0.16 * sin(4.286 * t)) * (1 - 0.69 * moving)
    const beckon = ask * twitches(t % 3.61, 0.14, 2.62, 0.61)
    const delight = joy * (0.57 + 0.43 * sin(t * 3.16))
    a.set(-1.217 * shuffle, 23.331 + bounce - 11.31 * sit + 0.31 * crouch - 2.06 * gallop, -19.192 + 3.08 * sit)
    b.set(
      0.904 * shuffle,
      25.461 + bounce + 2.971 * sit - 7.161 * crouch + 3.11 * gallop + 1.44 * beckon,
      -3.641 * sit + 15.36 + 1.761 * crouch
    )
    const bend = Math.atan2(a.y - b.y, b.z - a.z)
    back.rotation.set(bend * 0.65, -0.042 * shuffle, 0.043 * shuffle, 'YXZ')
    chest.rotation.set(bend * 0.73, 0.031 * shuffle, -0.056 * shuffle - 0.044 * beckon, 'YXZ')
    move(back, a, 0, 23.331, -19.192)
    move(chest, b, 0, 25.461, 15.36)
    center.copy(b).add(base.set(0, 4.83 - 2.51 * crouch, 3.449 + 1.63 * crouch).applyQuaternion(chest.quaternion))
    neck.rotation.set(bend * 0.481 + 0.651 * crouch - 0.261 * ask, yaw * 0.114, 0.041 * shuffle, 'YXZ')
    move(neck, center, 0, 30.291, 18.809)
    const sniff = 0.69 * crouch * sin(t * 13.127)
    const lift = 2.139 * ask + 1.366 * delight + 0.476 * sin(t * 1.61)
    center.add(
      base.set(
        0.811 * sin(t * 0.891) + yaw * 2.87,
        9.21 - 11.721 * crouch + lift + sniff - 2.381 * run,
        7.36 + 6.721 * crouch - 3.183 * sit + 3.669 * run
      )
    )
    const bob = 0.021 * sin(t * 3.821) + 0.041 * step * sin(beat)
    head.rotation.set(
      0.589 * crouch - 0.171 * ask - 0.083 * delight + 0.047 * run + bob - 0.127 * flight,
      yaw * 0.826 + 0.071 * sin(t * 1.573),
      0.042 * sin(t * 2.347) - 0.249 * beckon + 0.047 * step * sin(beat),
      'YXZ'
    )
    move(head, center, 0, 39.6, 26.176)
    const mew = ask * twitches(t % 3.61, 0.39, 1.139, 0.239)
    jaw.rotation.x = 0.006 + 0.281 * mew + 0.114 * delight
    move(jaw, center.set(0, 35, 28.5), 0, 35, 28.5)
    jaw.position.z += 0.91 * mew + 0.231 * joy
    const blink = twitches(t % 4.737, 1.314, 1.576, 0.121) + twitches(t % 4.737, 3.703, 3.953, 0.114)
    const shut = max(blink, ease(0.563, 0.86, delight))
    const open = max(0.004, 1 - 0.994 * shut)
    squint.scale.y = 0.001 + 0.999 * ease(0.611, 0.934, shut)
    move(squint, center.set(0, 40.41, 36.371), 0, 40.41, 36.371)
    squint.position.z -= 2.014 * (1 - ease(0.638, 0.932, shut))
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1
      eyes[i].rotation.y = s * 0.324
      eyes[i].scale.set(0.982, open, 0.64)
      move(eyes[i], center.set(s * 5.232, 40.41, 36.416), s * 5.232, 40.41, 36.371)
      eyes[i].position.z -= ease(0.451, 0.916, shut) * 2.12
      pupils[i].position.set(0.53 * yaw + 0.063 * sin(t * 1.171), 0.173 * ask - 0.157 * crouch, 0.021)
      const twirl = twitches((t + i * 0.831) % 3.781, 0.47, 0.971, 0.183)
      ears[i].rotation.set(
        -0.186 * run - 0.238 * twirl,
        0.151 * yaw,
        s * (-0.219 * run - 0.138 * delight - 0.225 * twirl + 0.061 * sin(t * 2.06 + i))
      )
      move(ears[i], center.set(s * 8.46, 46.892, 24.16), s * 8.46, 46.892, 24.16)
    }
    for (let i = 0; i < 4; i++) {
      const front = i < 2
      const offset = mix((i % 2) * 0.5 + (front ? 0.792 : 0), (i % 2) * 0.118 + (front ? 0.806 : 0.271), run)
      const u = (phase + offset) % 1
      const contact = mix(min(0.551, 0.363 / length), min(0.389, 0.457 / length), run)
      const reach = length * 100 * contact
      const air = cap((u - contact) / (1 - contact))
      const advance = u < contact ? 0.5 - u / contact : ease(0, 1, air) - 0.5
      const pick = i === 1 ? beckon : 0
      const offsetZ = front ? 16.59 - sit * 1.06 : -18.66 + sit * 12.761
      const z = offsetZ + advance * reach * step + pick * 11.931 + flight * (front ? 15.581 : -11.321)
      const lift =
        step * (front ? 5.674 + 4.338 * run : 4.012 + 1.439 * run) * sin(air * PI) ** 1.39 +
        pick * (10.61 + 2.28 * sin(t * 4.29)) +
        flight * (front ? 5.87 : 6.43)
      const pitch =
        step * sin(air * PI) * (0.493 + 0.43 * run) * cos(air * PI) + 0.821 * pick + flight * (front ? 0.22 : -0.13)
      feet[i](front ? b : a, z, lift, pitch, sit, pick)
    }
    tail(a, t, max(run, flight), sit, joy, yaw)
  }
  let closed = false
  function dispose() {
    if (closed) return
    closed = true
    root.removeFromParent()
    mesh.geometry.dispose()
    mesh.skeleton.dispose()
    coat.dispose()
  }
  pose(0, 0, 0, 'run', 0)
  hasFrame = false
  return { root, pose, dispose }
}
