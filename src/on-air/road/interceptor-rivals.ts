import {
  type Paint,
  type V,
  Panels,
  sides,
  ink,
  rubber,
  steel,
  carbon,
  metal,
  chrome,
  amber,
  white,
  porcelain,
  brake,
  glow,
  mix,
} from './interceptor-mesh'
import type { Plan } from './interceptor-shell'

// The silhouettes are built on the chase cars' physical hard points. Keep
// axle spacing, track and contact patch positions in sync with collisions.
// A 'far' build still draws the primary folds and characteristic lights.
function blade(g: Panels, skin: Paint, edge: Paint, section: (d: number) => V[], d: number) {
  const a = section(-d),
    b = section(d)
  g.face(skin, ...a)
  g.face(skin, ...b)
  g.join(edge, a, b)
}
function rod(g: Panels, c: Paint, r: number, ...pts: V[]) {
  for (let i = 1; i < pts.length; i++) g.rod(c, pts[i - 1], pts[i], r, 6, true)
}

// Kai. Split, forward swept aerofoil with canted rudders. The two
// halves rise independently from the rear quarters, leaving the hot
// deck exposed. A second pair of smaller silver planes hug the nose.
function kai(g: Panels, p: Plan, far: boolean) {
  const { paint, dark, edge, low } = p
  const titanium: Paint = [0xe4ccff, 3],
    orchid = glow(0xb564ff)
  const n = far ? 4 : low ? 7 : 13
  for (const s of sides) {
    const point = (x: number, y: number, z: number): V => [s * x, y, z]
    const wing = (u: number, v: number, h = 0): V =>
      point(
        0.044 + u * 1.206,
        1.176 + 0.115 * u - 0.174 * u * (1 - u) + 0.06 * v - 0.024 * Math.sin(v * Math.PI) + h,
        0.368 + 0.421 * v - 0.358 * u * u - 0.156 * u * v
      )
    g.grid(titanium, n, 4, (u, v) => wing(u, v))
    g.grid(carbon, n, 2, (u, v) => wing(u, v, -0.049))
    for (const edge of [0, 1]) {
      g.grid(paint, n, 1, (u, v) => wing(u, edge, -v * 0.048))
      g.grid(dark, 4, 1, (u, v) => wing(edge, u, -v * 0.048))
    }
    g.grid(paint, n, 2, (u, v) => wing(u, 0.27 + v * 0.49, 0.004))
    g.grid(orchid, n, 1, (u, v) => wing(u, 0.128 + v * 0.068, 0.007))
    g.grid(brake, n, 1, (u, v) => {
      const a = wing(u, 1, -v * 0.031)
      a[2] += 0.004
      return a
    })
    // Rudder sections follow the full height of the shoulder. A long
    // chrome wedge doubles as an attack angle reference from the rear.
    const tip = (y: number, z: number, h = 0) => point(0.882 + (y - 0.887) * 0.38 + h, y, z)
    const plate = (d: number) => [
      tip(0.86, -0.936, d),
      tip(0.858, 0.628, d),
      tip(1.562, 0.586, d),
      tip(1.544, 0.409, d),
    ]
    blade(g, paint, titanium, plate, 0.025)
    for (const a of [-1, 1]) {
      const k = a * 0.028
      g.face(carbon, tip(0.988, -0.641, k), tip(1.013, 0.594, k), tip(1.468, 0.576, k), tip(1.456, 0.365, k))
      g.face(
        titanium,
        tip(1.071, -0.414, k * 1.02),
        tip(1.097, 0.59, k * 1.02),
        tip(1.379, 0.57, k * 1.02),
        tip(1.306, 0.436, k * 1.02)
      )
      if (!far) g.face(orchid, tip(1.167, -0.184, k * 1.11), tip(1.234, 0.571, k * 1.11), tip(1.285, 0.571, k * 1.11))
    }
    g.rod(orchid, tip(1.529, 0.587), tip(1.071, 0.626), 0.017, 5)
    g.rod(chrome, point(0.586, 0.877, 0.396), point(0.799, 1.136, 0.325), 0.023)
    // The cockpit intake curls around the headrest.
    const intake = (h: number) => [
      point(h, 1.201, -1.082),
      point(h, 1.198, -0.216),
      point(h, 1.349, -0.929),
      point(h, 1.364, -1.123),
    ]
    g.join(paint, intake(0.0), intake(0.21))
    g.face(dark, ...intake(0.21))
    g.face(
      ink,
      point(0.0, 1.307, -1.107),
      point(0.178, 1.302, -1.108),
      point(0.153, 1.353, -1.123),
      point(0.0, 1.353, -1.123)
    )
    // Tip, sill and turbine lip remain distinct in the reflection map.
    blade(
      g,
      titanium,
      paint,
      (d) => [
        point(0.93, 0.108 + d, -3.58),
        point(1.248, 0.167 + d, -3.222),
        point(1.21, 0.172 + d, -3.015),
        point(0.969, 0.146 + d, -3.239),
      ],
      0.017
    )
    g.grid(porcelain, far ? 4 : 12, 1, (u, v) =>
      p.door(s, mix(-2.102, -0.485, u), 0.156 + u * 0.247 + v * (0.029 + 0.062 * u), 0.086)
    )
    g.grid(orchid, far ? 4 : 12, 1, (u, v) => p.door(s, mix(-2.102, -0.485, u), 0.14 + u * 0.247 + v * 0.015, 0.088))
    g.ring(
      titanium,
      point(0.435, 0.25, 1.003),
      [
        [0.125, 0],
        [0.117, 0.05],
        [0.093, 0.052],
      ],
      far ? 7 : 12
    )
    g.ring(
      ink,
      point(0.435, 0.25, 1.003),
      [
        [0.094, 0.052],
        [0, 0.044],
      ],
      far ? 7 : 12
    )
    g.ring(
      orchid,
      point(0.435, 0.25, 1.003),
      [
        [0.085, 0.054],
        [0.066, 0.054],
      ],
      far ? 7 : 12
    )
    if (far) continue
    for (let i = 0; i < 6; i++)
      g.ring(
        chrome,
        point(0.435, 0.25, 1.003),
        [
          [0.115, 0.052],
          [0.073, 0.052],
        ],
        3,
        false,
        0.412,
        (i * Math.PI) / 3
      )
    g.ring(
      [0xff7154, 11],
      point(0.435, 0.25, 1.003),
      [
        [0.064, 0.047],
        [0, 0.049],
      ],
      12
    )
    // Front air curtains lift from the bumper into the fascia.
    const foil = (d: number) => [
      point(0.963, 0.466 + d, -3.498),
      point(1.111, 0.516 + d, -3.53),
      point(1.222, 0.674 + d, -3.241),
      point(1.016, 0.674 + d, -3.102),
    ]
    blade(g, paint, edge, foil, 0.018)
    g.rod(white, point(1.116, 0.514, -3.53), point(1.227, 0.673, -3.241), 0.009)
    // Inlaid arrowhead crossing the bonnet, clear of the cooling slats.
    g.grid(titanium, 3, 7, (u, v) =>
      p.deck(-3.472 + 0.608 * v, s * (0.092 + 0.321 * v + (0.072 + 0.063 * v) * u), 0.023)
    )
    if (!low)
      for (let k = 0; k < 8; k++) {
        const a = wing(0.378 + k * 0.066, 0.104, 0.01)
        g.rod(ink, a, [a[0], a[1] + 0.009, a[2]], 0.012, 5, true)
      }
  }
}

// Ruta. A tall rear greenhouse, wrap-around guard rails, beacons
// lashed to the roof rack and inset amber lightbars for the port shuttle.
function ruta(g: Panels, p: Plan, far: boolean) {
  const { paint, dark, low } = p
  const warm = glow(0xffcc61),
    tile: Paint = [0xebe1ac, 2]
  const roof = p.height
  const z = -1.145
  g.lens(carbon, 0, roof + 0.064, z, 1.446, 0.09, 0.532, 0.035)
  g.lens(paint, 0, roof + 0.116, z, 1.48, 0.064, 0.496, 0.027)
  g.lens(ink, 0, roof + 0.122, z - 0.018, 1.448, 0.064, -0.048, 0.022)
  g.lens(ink, 0, roof + 0.122, z + 0.474, 1.448, 0.064, 0.047, 0.021)
  g.lens(paint, 0, 1.337, 0.479, 1.726, 0.119, 0.182, 0.033)
  g.lens(carbon, 0, 1.338, 0.652, 1.588, 0.077, 0.037, 0.021)
  g.lens(brake, 0, 1.343, 0.692, 1.421, 0.046, 0.006, 0.016, 0.001)
  for (const s of sides) {
    const pt = (x: number, y: number, z: number): V => [x * s, y, z]
    const roofBar = (x: number, y: number, z: number) => pt(x, roof + y, z)
    // Throwing the amber marker to the upper corners identifies her
    // through spray. Two rear uprights run down to the actual bumper.
    const post = (d: number) => [
      pt(0.921 + d, 0.934, -0.489),
      pt(0.988 + d, 0.946, 0.778),
      pt(0.867 + d, 1.409, 0.69),
      pt(0.766 + d, 1.495, -0.294),
    ]
    blade(g, dark, paint, post, 0.051)
    rod(
      g,
      paint,
      0.067,
      pt(1.017, 0.898, 0.707),
      pt(0.857, 1.43, 0.68),
      pt(0.682, roof + 0.113, -0.366),
      roofBar(0.682, 0.123, -1.484),
      roofBar(0.568, -0.019, -1.587)
    )
    rod(
      g,
      steel,
      0.044,
      pt(1.054, 0.973, 0.681),
      pt(0.894, 1.469, 0.654),
      pt(0.713, roof + 0.165, -0.369),
      roofBar(0.713, 0.174, -1.492)
    )
    rod(g, amber, 0.014, pt(1.059, 0.981, 0.722), pt(0.898, 1.446, 0.704))
    g.lens(carbon, 0.606 * s, 1.341, 0.594, 0.36, 0.158, 0.121, 0.023)
    g.lens(warm, 0.606 * s, 1.339, 0.716, 0.318, 0.053, 0.013, 0.012)
    const n = far ? 2 : 6
    for (let j = 0; j < n; j++) {
      const x = s * (0.11 + (0.543 * j) / n)
      g.lens(j === n - 1 ? amber : warm, x, roof + 0.121, z - 0.078, 0.515 / n, 0.036, -0.006, 0.006, 0.001)
      g.lens(j === n - 1 ? warm : amber, x, roof + 0.121, z + 0.525, 0.48 / n, 0.031, 0.007, 0.006, 0.001)
    }
    // Deep rear crash bar, with insulated black sleeves and ceramic
    // reflectors. No cutaway geometry floats outside the body.
    rod(
      g,
      metal,
      0.072,
      pt(0.307, 0.411, 0.936),
      pt(0.413, 0.436, 1.044),
      pt(1.011, 0.436, 1.044),
      pt(1.139, 0.429, 0.793),
      pt(1.134, 0.413, 0.59)
    )
    rod(g, tile, 0.031, pt(0.504, 0.444, 1.102), pt(0.934, 0.444, 1.102))
    rod(g, carbon, 0.053, pt(1.043, 0.467, 1.001), pt(1.043, 0.937, 0.982), pt(0.981, 0.991, 0.811))
    rod(
      g,
      carbon,
      0.047,
      pt(1.06, 0.512, -3.411),
      pt(0.992, 0.39, -3.678),
      pt(0.129, 0.39, -3.678),
      pt(0.031, 0.37, -3.548)
    )
    g.lens(amber, 0.853 * s, 0.395, -3.719, 0.195, 0.057, -0.012, 0.011, 0.002)
    // Heavy door runners and an integrated side step.
    g.grid(carbon, far ? 4 : 12, 2, (u, v) => p.door(s, -2.14 + u * 1.675, 0.126 + 0.108 * v, 0.112))
    g.grid(tile, far ? 4 : 12, 1, (u, v) => p.door(s, -2.13 + u * 1.645, 0.193 + 0.032 * v, 0.113))
    if (far) continue
    for (let i = 0; i < 3; i++) {
      const a = 0.56 + i * 0.13
      g.face(
        carbon,
        pt(a, 0.41, 1.131),
        pt(a + 0.046, 0.41, 1.131),
        pt(a + 0.092, 0.471, 1.131),
        pt(a + 0.046, 0.471, 1.131)
      )
    }
    for (const h of [0.604, 0.697, 0.79, 0.884]) {
      g.rod(metal, pt(0.754, h, 1.008), pt(1.04, h, 1.007), 0.012, 5)
    }
    g.rod(carbon, pt(0.762, 0.974, 0.919), pt(0.762, 0.546, 1.032), 0.019)
    for (const ix of [0.381, 0.83]) {
      g.box(rubber, s * ix, 0.429, 1.024, 0.084, 0.162, 0.136)
      g.box(steel, s * ix, 0.422, 1.101, 0.054, 0.03, 0.021)
      g.box(metal, s * ix, 0.363, -3.682, 0.127, 0.106, 0.114)
      g.box(chrome, s * ix, 0.363, -3.746, 0.038, 0.071, 0.018)
    }
    // Solid, raised deck and a scalloped shallower roof spoiler.
    g.lens(carbon, 0.481 * s, roof + 0.178, -1.079, 0.238, 0.082, 0.351, 0.023)
    g.lens(dark, 0.481 * s, roof + 0.214, -1.046, 0.224, 0.059, 0.329, 0.017)
    g.rod(metal, roofBar(0.775, 0.126, -1.111), roofBar(0.816, 0.52, -0.508), 0.009, 5)
    g.rod(glow(0xff4412), roofBar(0.816, 0.52, -0.508), roofBar(0.818, 0.551, -0.471), 0.014, 5)
    for (let j = 0; j < 4; j++) {
      const k = -1.022 + 0.086 * j
      g.rod(tile, roofBar(0.369, 0.238, k), roofBar(0.588, 0.238, k), 0.009, 5)
    }
    for (let i = 0; i < 6; i++) {
      g.lens(i === 2 ? warm : ink, s * (0.18 + i * 0.102), roof + 0.099, -1.154, 0.06, 0.021, -0.013, 0.004, 0.001)
    }
    for (const h of [0.118, 0.164]) g.rod(steel, pt(0.57, h, -3.618), pt(0.641, 0.326, -3.688), 0.013)
    if (!low)
      for (let i = 0; i < 4; i++) {
        const a = 0.387 + i * 0.137
        g.rod(carbon, pt(a, 1.41, 0.63), pt(a, 1.41, 0.668), 0.021, 5, true)
      }
  }
}

// Zero. Flush rear-wheel covers, running light slashes, twin ducktail
// blades and a deep black glass hatch suggest the wedge even in silhouette.
function zero(g: Panels, p: Plan, far: boolean) {
  const { paint, dark, edge, flash, low } = p
  const vivid: Paint = [0x9efd35, 2]
  const acid = glow(0xbaff3e)
  const n = far ? 6 : low ? 11 : 21
  for (const s of sides) {
    const at = (x: number, y: number, z: number): V => [x * s, y, z]
    const deck = (u: number, v: number, h = 0): V =>
      at(1.133 * u, 0.897 + 0.133 * v + 0.122 * u * u + h, 0.674 + 0.32 * v - 0.331 * u * u - 0.051 * u)
    g.grid(paint, n, 3, (u, v) => deck(u, v))
    g.grid(carbon, n, 2, (u, v) => deck(u, v, -0.074))
    g.grid(edge, n, 1, (u, v) => deck(u, 1, -0.068 * v))
    g.grid(acid, n, 1, (u, v) => deck(u, 0.894 + v * 0.078, 0.008))
    g.grid(dark, n, 2, (u, v) => deck(u, 0.012, -v * (0.039 + 0.137 * u * u)))
    g.grid(metal, n, 2, (u, v) => deck(u, 0.844, -v * (0.067 + 0.206 * u * u) - 0.062))
    for (const outer of [0, 1]) g.grid(paint, 4, 1, (u, v) => deck(outer, u, -v * 0.077))
    const flange = (h: number) => [
      at(1.068 + h, 0.791, -0.442),
      at(1.242 + h, 0.821, 0.695),
      at(1.126 + h, 1.219, 0.593),
      at(1.071 + h, 1.149, 0.293),
    ]
    blade(g, carbon, vivid, flange, 0.013)
    g.face(acid, at(1.105, 1.136, 0.314), at(1.143, 1.213, 0.593), at(1.157, 1.16, 0.602))
    // Mid-height waist fairing with an elliptical front radius.
    const fairing = (u: number, v: number, h = 0): V => {
      const z = mix(-0.578 + v * 0.151, 0.561 - 0.054 * v, u)
      const radius = 1 - 0.91 * Math.pow(Math.abs(2 * u - 1), 3)
      return at(1.217 + h + 0.026 * radius - 0.039 * v * v, 0.302 - 0.132 * u + v * (0.349 + 0.283 * radius), z)
    }
    g.grid(paint, n, 5, (u, v) => fairing(u, v))
    g.grid(carbon, n, 1, (u, v) => fairing(u, 0.019 + 0.299 * v, 0.004))
    g.grid(vivid, n, 2, (u, v) => fairing(u, 0.213 + 0.139 * v, 0.008))
    g.grid(acid, n, 1, (u, v) => fairing(u, 0.292 + 0.032 * v, 0.011))
    for (const edge of [0, 1]) {
      g.grid(carbon, n, 1, (u, v) => fairing(u, edge, -v * 0.142))
      g.grid(steel, 6, 1, (u, v) => fairing(edge, u, -v * 0.196))
    }
    g.grid(vivid, far ? 4 : 13, 2, (u, v) => p.door(s, -2.05 + u * 1.511, 0.354 + 0.101 * u + 0.121 * v, 0.062))
    // Front fascia and bright longitudinal blade.
    g.lens(ink, 0.641 * s, 0.491, -3.56, 0.759, 0.175, -0.048, 0.022)
    g.lens(acid, 0.651 * s, 0.488, -3.614, 0.725, 0.038, -0.007, 0.009, 0.001)
    g.lens(white, 0.683 * s, 0.502, -3.618, 0.589, 0.021, -0.009, 0.008, 0.001)
    g.grid(vivid, 3, 8, (u, v) => p.deck(mix(-3.492, p.wind, v), s * (0.772 + 0.154 * u - 0.043 * v), 0.014))
    // A row of raised cooling gills straddles the hatch glass.
    const m = far ? 4 : 7
    for (let i = 0; i < m; i++) {
      const a = i / m
      const z = mix(p.back + 0.039, p.hatch - 0.08, a)
      const y = mix(p.height + 0.032, p.topY(p.hatch) + 0.077, a)
      const point = (u: number, v: number): V =>
        at((0.628 + 0.131 * a) * u, y - u * u * 0.039 + 0.016 * v, z + 0.115 * v - 0.048 * u * u)
      g.grid(carbon, 5, 1, point)
      g.grid(i === m - 1 ? acid : steel, 5, 1, (u, v) => point(u, 0.816 + v * 0.182))
    }
    if (far) continue
    for (let k = 0; k < 3; k++) {
      const slot = (u: number, v: number) => fairing(0.44 + k * 0.148 + u * 0.078 - 0.198 * v, 0.421 + v * 0.378, 0.009)
      g.grid(ink, 3, 2, slot)
      g.grid(edge, 2, 1, (u, v) => slot(u, 0.867 + 0.129 * v))
    }
    for (const edge of [0.08, 0.87]) {
      const a = fairing(edge, 0.583, 0.005)
      g.rod(chrome, a, [a[0] + s * 0.011, a[1], a[2]], 0.018, 6, true)
    }
    g.lens(flash, 0.645 * s, 0.393, -3.61, 0.632, 0.016, -0.009, 0.004, 0.001)
    // Shallow, low-set illuminated skirts.
    blade(
      g,
      paint,
      vivid,
      (h) => [
        at(0.963, 0.112 + h, -3.605),
        at(1.194, 0.127 + h, -3.562),
        at(1.2, 0.154 + h, -3.028),
        at(0.98, 0.145 + h, -3.066),
      ],
      0.014
    )
    blade(
      g,
      carbon,
      vivid,
      (h) => [
        at(0.992, 0.104 + h, -2.078),
        at(1.205, 0.144 + h, -2.092),
        at(1.225, 0.154 + h, -0.468),
        at(0.944, 0.143 + h, -0.48),
      ],
      0.013
    )
  }
}

export function rivalBody(g: Panels, p: Plan, far = false) {
  if (p.id === 3) kai(g, p, far)
  if (p.id === 4) ruta(g, p, far)
  if (p.id === 5) zero(g, p, far)
}
