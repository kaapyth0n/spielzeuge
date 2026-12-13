import {
  type Paint,
  Panels,
  type V,
  amber,
  beacon,
  carbon,
  chrome,
  daylight,
  glow,
  ink,
  metal,
  part,
  porcelain,
  red,
  rubber,
  sides,
  steel,
  tau,
  water,
  white,
} from './surge-cast-enamel'

export const signal: Paint = [0xff7125, 1],
  copper: Paint = [0xb32c20, 1],
  enamel: Paint = [0xf7bc5f, 1]
export const indigo: Paint = [0x243668, 1],
  teal: Paint = [0x137789, 1]
export const cyan = glow(0x43f9e9),
  gold = glow(0xffc14e)

function tread(g: Panels, side: number, z: number, low: boolean) {
  const center: V = [side * 1.126, 0.507, z],
    count = low ? 14 : 24
  const p = (c: Paint) => part(c, 1)
  const circle = (c: Paint, rows: [number, number][], n = count) =>
    g.ring(
      p(c),
      center,
      rows.map(([r, d]) => [r, side * d]),
      n,
      true
    )
  circle(rubber, [
    [0.28, -0.152],
    [0.454, -0.156],
    [0.502, -0.126],
    [0.502, 0.092],
    [0.478, 0.136],
    [0.424, 0.168],
    [0.337, 0.168],
    [0.31, 0.135],
  ])
  circle(metal, [
    [0.319, 0.148],
    [0.342, 0.169],
    [0.346, 0.185],
    [0.292, 0.188],
    [0.272, 0.121],
    [0.06, 0.126],
  ])
  circle(chrome, [
    [0.344, 0.188],
    [0.32, 0.196],
    [0.293, 0.195],
  ])
  circle(ink, [
    [0.271, 0.131],
    [0.211, 0.136],
    [0.11, 0.141],
  ])
  circle(
    copper,
    [
      [0.11, 0.131],
      [0.142, 0.177],
      [0.139, 0.218],
      [0.111, 0.222],
      [0.071, 0.223],
      [0, 0.224],
    ],
    10
  )
  circle(
    water,
    [
      [0.073, 0.226],
      [0.049, 0.227],
    ],
    10
  )
  const radial = (a: number, r: number, d: number): V => [
    side * (1.126 + d),
    0.507 + r * Math.sin(a),
    z + r * Math.cos(a),
  ]
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8
    g.face(
      p(steel),
      radial(a - 0.161, 0.112, 0.187),
      radial(a + 0.14, 0.112, 0.185),
      radial(a + 0.32, 0.318, 0.156),
      radial(a + 0.095, 0.318, 0.181)
    )
    g.rod(p(chrome), radial(a, 0.173, 0.166), radial(a, 0.173, 0.199), 0.019, 5, true)
    if (i % 2 === 0)
      g.face(
        p(enamel),
        radial(a, 0.389, 0.169),
        radial(a + 0.404, 0.389, 0.169),
        radial(a + 0.406, 0.406, 0.171),
        radial(a, 0.406, 0.171)
      )
  }
  if (!low)
    for (let i = 0; i < 28; i++) {
      const a = (tau * i) / 28
      g.face(
        p(0x252132),
        radial(a, 0.505, -0.13),
        radial(a + 0.056, 0.505, -0.13),
        radial(a + 0.17, 0.506, 0.122),
        radial(a + 0.112, 0.506, 0.122)
      )
    }
  // Bodywork over each wheel stays fixed to the sprung chassis.
  const path = (c: Paint, profile: [number, number][]) =>
    g.ring(
      c,
      [side * 1.201, 0.501, z],
      profile.map(([r, x]) => [r, x * side]),
      count >> 1,
      true,
      Math.PI
    )
  path(carbon, [
    [0.555, -0.19],
    [0.555, 0.145],
    [0.617, 0.153],
    [0.672, 0.094],
    [0.686, -0.12],
  ])
  path(chrome, [
    [0.573, 0.157],
    [0.595, 0.158],
  ])
  path(signal, [
    [0.635, 0.136],
    [0.661, 0.112],
  ])
  for (const s of sides) g.box(rubber, side * 1.159, 0.382, z + s * 0.638, 0.246, 0.301, 0.092)
}

function pontoon(g: Panels, s: number, a: number, b: number) {
  const x = s * 1.154
  const center = (z: number, h: number): V => [x, h, z]
  const nose = s > 0 ? enamel : signal
  const row = (t: number, r: number): V[] =>
    Array.from({ length: 10 }, (_, i) => {
      const angle = (tau * i) / 10
      return [x + r * 0.156 * Math.cos(angle), 0.814 + r * 0.298 * Math.sin(angle), t]
    })
  const loops = [
    row(a, 0.39),
    row(a + 0.082, 0.89),
    row(a + 0.194, 1),
    row(b - 0.194, 1),
    row(b - 0.082, 0.89),
    row(b, 0.39),
  ]
  for (let j = 1; j < loops.length; j++) g.join(j === 3 ? nose : carbon, loops[j - 1], loops[j])
  for (const z of [a + 0.246, b - 0.246]) {
    g.join(ink, row(z - 0.056, 1.076), row(z + 0.056, 1.076))
    g.join(chrome, row(z - 0.016, 1.099), row(z + 0.016, 1.099))
    g.box(metal, x + s * 0.176, 0.824, z, 0.075, 0.132, 0.138)
  }
  g.rod(steel, center(a + 0.162, 1.13), center(b - 0.162, 1.13), 0.04)
}

// The hull closes on a faceted prow. Wheels sit on the hull sides, between
// the rubber fenders, instead of intersecting a rectangular carriage floor.
export function hull(g: Panels, low: boolean) {
  function profile(z: number, r: number, h: number): V[] {
    const edge = (x: number, y: number): V => [x * r, y + (1 - y * 0.67) * h, z]
    return [
      edge(-0.56, 0.227),
      edge(0.56, 0.227),
      edge(0.93, 0.401),
      edge(1.034, 0.798),
      edge(1.062, 1.146),
      edge(1.18, 1.334),
      edge(-1.18, 1.334),
      edge(-1.062, 1.146),
      edge(-1.034, 0.798),
      edge(-0.93, 0.401),
    ]
  }
  const rings = [
    profile(-3.55, 0.91, 0.26),
    profile(-3.37, 1, 0.038),
    profile(-2.87, 1, 0),
    profile(-0.811, 1, 0),
    profile(0.811, 1, 0),
    profile(2.72, 1, 0),
    profile(3.21, 0.97, 0.18),
    profile(3.59, 0.898, 0.51),
  ]
  for (let j = 1; j < rings.length; j++) {
    const a = rings[j - 1],
      b = rings[j]
    const tones = [ink, metal, teal, indigo, copper, metal, copper, indigo, teal, metal]
    for (let k = 0; k < a.length; k++) {
      if (j === 4 && k >= 2 && k <= 8) continue
      const n = (k + 1) % a.length
      g.face(tones[k], a[k], a[n], b[n], b[k])
    }
  }
  g.face(indigo, ...rings[0])
  g.face(teal, ...rings.at(-1)!)
  for (const s of sides) {
    for (const z of [-2.235, 2.235]) tread(g, s, z, low)
    pontoon(g, s, -1.613, -0.842)
    pontoon(g, s, 0.842, 1.613)
    for (const k of sides) {
      const x = s * 1.184
      g.box(signal, x, 1.277, k * 2.186, 0.071, 0.207, 2.68)
      g.box(daylight, x + s * 0.031, 1.318, k * 2.182, 0.041, 0.046, 2.73)
      g.box(cyan, x + s * 0.052, 1.189, k * 2.166, 0.046, 0.026, 2.62)
      g.box(ink, x + s * 0.037, 1.255, k * 2.197, 0.039, 0.127, 0.71)
      for (let j = 0; j < 5; j++) g.box(amber, x + s * 0.076, 1.256, k * (1.95 + j * 0.122), 0.041, 0.046, 0.072)
      g.box(copper, s * 1.12, 0.789, k * 3.246, 0.192, 0.693, 0.62)
      g.box(ink, s * 1.213, 0.789, k * 3.239, 0.084, 0.524, 0.536)
      for (let j = 0; j < 5; j++) g.box(steel, s * 1.27, 0.618 + j * 0.0874, k * 3.237, 0.064, 0.043, 0.388)
      g.box(copper, s * 1.203, 1.118, k * 3.265, 0.194, 0.132, 0.623)
      g.box(beacon, s * 1.311, 1.148, k * 3.335, 0.032, 0.093, 0.37)
    }
    g.box(carbon, s * 1.067, 0.51, 0, 0.248, 0.347, 1.742)
    g.box(metal, s * 1.157, 0.368, 0, 0.254, 0.118, 1.777)
    g.box(cyan, s * 1.292, 0.431, 0, 0.017, 0.041, 1.697)
    for (let i = 0; i < 13; i++) g.box(steel, s * 1.292, 0.359, -0.736 + i * 0.122, 0.043, 0.047, 0.048)
    for (const z of [-0.863, 0.863]) {
      g.box(ink, s * 1.193, 0.723, z, 0.164, 0.736, 0.178)
      g.box(signal, s * 1.291, 0.896, z, 0.036, 0.397, 0.106)
    }
    // Shock-absorbing outer rail, angled clear of the front lamps.
    const wrap = (u: number, y: number, z: number): V => [s * u, y, z]
    g.rod(rubber, wrap(1.271, 0.407, 3.012), wrap(1.271, 0.479, 3.363), 0.098)
    g.rod(rubber, wrap(1.271, 0.479, 3.363), wrap(0.884, 0.672, 3.684), 0.098)
    g.rod(steel, wrap(1.265, 0.492, -3.026), wrap(1.143, 0.492, -3.594), 0.087)
  }
}

export function ends(g: Panels, low: boolean) {
  // Radiator behind a reinforced crossbar. Four rectangular headlamps.
  g.lens(copper, 0, 1.065, 3.551, 2.312, 0.71, 0.108, 0.174)
  g.lens(ink, 0, 1.081, 3.657, 2.166, 0.412, 0.048, 0.118)
  g.lens(steel, 0, 0.778, 3.592, 2.096, 0.222, 0.129, 0.072)
  g.lens(carbon, 0, 0.761, 3.718, 1.18, 0.24, 0.048, 0.063)
  g.lens(gold, 0, 0.761, 3.764, 0.681, 0.144, 0.012, 0.043)
  for (const s of sides) {
    for (let i = 0; i < 2; i++) {
      const x = s * (0.624 + i * 0.288)
      g.lens(chrome, x, 1.083, 3.711, 0.261, 0.243, 0.051, 0.041)
      g.lens(i ? white : cyan, x, 1.092, 3.762, 0.215, 0.199, 0.043, 0.037)
      if (!low) for (let j = 0; j < 4; j++) g.box(porcelain, x, 1.032 + j * 0.041, 3.806, 0.196, 0.006, 0.003)
    }
    g.box(amber, s * 1.083, 1.109, 3.692, 0.094, 0.267, 0.12)
    g.box(water, s * 0.79, 0.797, 3.738, 0.261, 0.091, 0.045)
    g.rod(metal, [s * 0.366, 0.56, 3.656], [s * 0.533, 0.92, 3.824], 0.041)
    g.rod(chrome, [s * 0.533, 0.92, 3.824], [s * 0.533, 1.319, 3.731], 0.041)
    g.rod(metal, [s * 0.531, 1.291, 3.743], [s * 0.972, 1.291, 3.743], 0.041)
  }
  for (let i = 0; i < 4; i++) g.box(steel, 0, 0.978 + i * 0.067, 3.726, 0.821, 0.037, 0.046)
  g.lens(signal, 0, 1.103, 3.753, 0.234, 0.236, 0.02, 0.062)
  g.lens(white, 0, 1.103, 3.78, 0.154, 0.052, 0.008, 0.003)
  g.lens(white, 0, 1.103, 3.78, 0.052, 0.154, 0.008, 0.003)
  // Two caged water jets, independently turning inside their shrouds.
  g.lens(carbon, 0, 0.98, -3.538, 2.367, 0.822, -0.07, 0.138)
  g.lens(steel, 0, 1.339, -3.568, 2.426, 0.125, -0.052, 0.049)
  g.lens(indigo, 0, 1.189, -3.602, 1.613, 0.248, -0.046, 0.071)
  g.box(cyan, 0, 1.251, -3.661, 1.34, 0.04, 0.021)
  for (const s of sides) {
    const x = s * 0.581
    g.ring(
      metal,
      [x, 0.79, -3.648],
      [
        [0.253, 0.122],
        [0.282, 0.122],
        [0.326, 0.056],
        [0.347, -0.118],
        [0.318, -0.181],
        [0.279, -0.188],
        [0.273, -0.128],
        [0.253, 0.073],
      ],
      low ? 14 : 22
    )
    g.ring(
      cyan,
      [x, 0.79, -3.648],
      [
        [0.286, -0.19],
        [0.296, -0.192],
      ],
      low ? 14 : 22
    )
    for (let i = 0; i < 7; i++) {
      const blade = (r: number, a: number): V => [x + r * Math.cos(a), 0.79 + r * Math.sin(a), -3.739]
      const a = (i * tau) / 7
      g.face(part(steel, 3), blade(0.031, a), blade(0.267, a + 0.07), blade(0.264, a + 0.55), blade(0.057, a + 0.31))
      g.face(part(teal, 3), blade(0.225, a + 0.06), blade(0.267, a + 0.07), blade(0.264, a + 0.55))
    }
    g.rod(chrome, [x, 0.79, -3.743], [x, 0.79, -3.824], 0.083, 10, true)
    for (const k of sides)
      g.rod(metal, [x - 0.221, 0.79 + k * 0.209, -3.849], [x + 0.223, 0.79 - k * 0.217, -3.849], 0.021)
    for (let j = 0; j < 4; j++) g.box(j === 3 ? beacon : red, s * 1.038, 0.78 + 0.137 * j, -3.642, 0.189, 0.099, 0.098)
    g.box(copper, s * 1.145, 0.569, -3.651, 0.131, 0.521, 0.177)
  }
}
