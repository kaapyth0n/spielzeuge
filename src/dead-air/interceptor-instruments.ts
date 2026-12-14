import { emblem } from './interceptor-enamel'
import {
  Panels,
  type Paint,
  type V,
  sides,
  tau,
  ink,
  rubber,
  steel,
  carbon,
  metal,
  chrome,
  amber,
  glow,
} from './interceptor-mesh'

// The bins, needles, segments, leather and mirrors share one shader. Codes
// above 20 identify active lamps. Numbers and bars react to telemetry in
// the vertex stage so the driver never pays for a canvas texture upload.
const cyan = glow(0x55fafa),
  rose = glow(0xfe3d72),
  moon = glow(0xdaefff)
const leather: Paint = [0x272338, 12],
  piping: Paint = [0xb8a5ad, 12]

function digit(g: Panels, place: number, x: number, y: number, z: number, half: number, c: number) {
  function segment(i: number, x0: number, y0: number, x1: number, y1: number) {
    const p = (u: number, h: number): V => [
      x + half * (x0 + (x1 - x0) * u + h * (y1 - y0)),
      y + half * (y0 + (y1 - y0) * u - h * (x1 - x0)),
      z + 0.001,
    ]
    g.face(
      [c, 30 + place * 10 + i],
      p(0.025, 0),
      p(0.135, 0.076),
      p(0.865, 0.076),
      p(0.975, 0),
      p(0.865, -0.076),
      p(0.135, -0.076)
    )
  }
  segment(0, -1, 2, 1, 2)
  segment(1, 1, 2, 1, 0)
  segment(2, 1, 0, 1, -2)
  segment(3, -1, -2, 1, -2)
  segment(4, -1, 0, -1, -2)
  segment(5, -1, 2, -1, 0)
  segment(6, -1, 0, 1, 0)
}

function clock(g: Panels, x: number, y: number, z: number, tach: boolean) {
  const at: V = [x, y, z]
  const polar = (t: number, d: number, h: number): V => {
    const a = 3.54 - t * 3.94
    return [x + Math.cos(a) * d, y + Math.sin(a) * d, z + h]
  }
  // Recessed split metal bezel, engraved scale, flared spindle.
  g.ring(
    carbon,
    at,
    [
      [0.0892, -0.01],
      [0.086, 0.008],
      [0.072, 0.009],
    ],
    44
  )
  g.ring(
    steel,
    at,
    [
      [0.084, 0.009],
      [0.081, 0.011],
      [0.079, 0.011],
    ],
    44
  )
  g.ring(
    metal,
    at,
    [
      [0.08, 0.011],
      [0.076, 0.007],
      [0.074, 0.003],
    ],
    44
  )
  g.ring(
    ink,
    at,
    [
      [0.075, 0.004],
      [0, 0.004],
    ],
    44
  )
  g.ring(
    [0x222036, 1],
    at,
    [
      [0.042, 0.006],
      [0, 0.005],
    ],
    33
  )
  g.ring(
    [0x476797, 5],
    at,
    [
      [0.055, 0.006],
      [0.0565, 0.006],
    ],
    42,
    false,
    3.94,
    -0.4
  )
  for (let i = 0; i < 42; i++) {
    const a = i / 42,
      b = (i + 0.87) / 42
    const c: Paint = [i > 34 ? 0xff2854 : i > 28 ? 0xffbe36 : 0x39eafb, (tach ? 100 : 160) + i]
    g.face(c, polar(a, 0.062, 0.007), polar(a, 0.072, 0.007), polar(b, 0.072, 0.007), polar(b, 0.062, 0.007))
  }
  for (let j = 0; j <= 32; j++) {
    const a = j / 32,
      b = a + 0.003
    const inside = j % 4 ? 0.052 : 0.047
    g.face(
      j > 26 ? rose : moon,
      polar(a, inside, 0.008),
      polar(a, 0.06, 0.008),
      polar(b, 0.06, 0.008),
      polar(b, inside, 0.008)
    )
  }
  g.ring(
    steel,
    at,
    [
      [0.025, 0.008],
      [0.022, 0.008],
    ],
    24
  )
  for (let j = 0; j < 4; j++)
    g.box(j === 1 ? amber : metal, x - 0.014 + j * 0.009, y - 0.049, z + 0.007, 0.0065, 0.005, 0.001)
  g.lens([0x163252, 1], x, y - 0.032, z + 0.006, 0.054, 0.013, 0.001, 0.005)
  for (let i = 0; i < 10; i++)
    g.box(i > 7 ? rose : cyan, x - 0.018 + i * 0.004, y - 0.032, z + 0.007, 0.0023, 0.002, 0.001)
  // 3D needles rotate about their own spindles.
  const needle: Paint = [tach ? 0xff5d32 : 0xffdd52, tach ? 21 : 22]
  g.face(
    needle,
    [x - 0.02, y - 0.003, z + 0.013],
    [x + 0.059, y - 0.001, z + 0.013],
    [x + 0.059, y + 0.001, z + 0.013],
    [x - 0.02, y + 0.003, z + 0.013]
  )
  g.ring(
    carbon,
    at,
    [
      [0.0138, 0.011],
      [0.011, 0.016],
      [0, 0.017],
    ],
    18
  )
  g.ring(
    steel,
    at,
    [
      [0.008, 0.017],
      [0.007, 0.019],
      [0, 0.019],
    ],
    18
  )
  g.ring(
    amber,
    at,
    [
      [0.004, 0.019],
      [0.003, 0.02],
    ],
    14
  )
}

export function instruments() {
  const g = new Panels()
  // The upper binnacle lies behind the wheel. The stitched hood is proud
  // of the glass, which sits below its lip even at full suspension travel.
  const ridge =
    (d: number, offset: number) =>
    (u: number, v: number): V => {
      const x = (u - 0.5) * 0.696
      return [
        x * (1 + v * 0.08),
        -0.201 - 0.081 * Math.pow(Math.abs(x) / 0.348, 3) + offset + 0.026 * v,
        -0.084 + d + 0.11 * v,
      ]
    }
  g.grid(leather, 32, 1, ridge(0, 0))
  g.grid(ink, 32, 1, (u, v) => {
    const [x, y, z] = ridge(0, 0)(u, 1)
    return [x, y - v * 0.35, z + 0.003 * v]
  })
  g.grid([0x504767, 1], 32, 1, (u, v) => ridge(0.002, -v * 0.014)(u, 1))
  g.grid(steel, 32, 1, (u, v) => ridge(0.003, -0.012 - v * 0.004)(u, 1))
  g.grid(carbon, 32, 1, (u, v) => ridge(0.003, -0.016 - v * 0.011)(u, 1))
  for (let i = 0; i < 52; i++)
    g.grid(piping, 1, 1, (u, v) => ridge(-0.003 - v * 0.004, 0.002)((i + 0.7 * u) / 52, 0.88))
  clock(g, -0.177, -0.296, 0.036, true)
  clock(g, 0.177, -0.296, 0.036, false)
  g.lens(carbon, 0, -0.294, 0.037, 0.179, 0.147, 0.008, 0.018)
  g.lens(steel, 0, -0.289, 0.046, 0.169, 0.128, 0.004, 0.014, 0.002)
  g.lens(ink, 0, -0.289, 0.051, 0.165, 0.124, 0.004, 0.011, 0.002)
  // Speed, gear, high temperature and battery strips are live.
  for (let i = 0; i < 3; i++) digit(g, i, (i - 1) * 0.043, -0.283, 0.055, 0.014, 0xa9ffff)
  for (let i = 0; i < 20; i++) {
    g.box(
      [i > 16 ? 0xff2e62 : i > 13 ? 0xffca32 : 0x7affff, 220 + i],
      -0.066 + i * 0.007,
      -0.242,
      0.058,
      0.0056,
      0.009,
      0.001
    )
    g.box([0x32e5d7, 240 + i], -0.071 + i * 0.0042, -0.326, 0.058, 0.003, 0.009, 0.001)
    g.box([i > 14 ? 0xff2c4a : 0xff9642, 260 + i], -0.071 + i * 0.0042, -0.339, 0.058, 0.003, 0.004, 0.001)
  }
  digit(g, 3, 0.047, -0.332, 0.055, 0.0066, 0xffba24)
  for (const s of sides) {
    g.lens(metal, s * 0.303, -0.306, 0.039, 0.047, 0.098, 0.005, 0.007)
    for (let i = 0; i < 7; i++) g.box(i === 2 ? cyan : ink, s * 0.303, -0.339 + 0.011 * i, 0.046, 0.028, 0.007, 0.004)
    g.lens(s < 0 ? rose : amber, s * 0.296, -0.246, 0.04, 0.021, 0.011, 0.004, 0.003, 0.001)
    const p = (x: number, y: number): V => [s * x, y, 0.037]
    g.face(steel, p(0.077, -0.222), p(0.129, -0.208), p(0.068, -0.208))
  }
  return g.finish()
}

function gauntlet(g: Panels, s: number, pilot: number) {
  const coral: Paint = [0xc12548, 13],
    silk: Paint = [0xdfd7c8, 12],
    shade: Paint = [0x6a2234, 13]
  // A continuous palm section tapers into the cuff. The diagonal seam and
  // pads are surface patches, so they cannot cut into the leather as the
  // yoke rotates. Bend the knuckles closed over the far side of the rim.
  const at = (x: number, y: number, z: number): V => [x * s, y, z]
  const palm = (u: number, v: number, h = 0): V => {
    const angle = Math.PI * (u - 0.5),
      f = Math.sin(angle)
    const w = 0.051 + 0.014 * Math.sin(v * Math.PI) + 0.01 * v + h
    const radius = 0.046 + 0.014 * Math.sin(v * Math.PI) - 0.017 * v * v + h
    return at(
      0.324 + f * w - 0.009 * v,
      -0.043 + 0.151 * v - 0.013 * v * v - 0.014 * f * v,
      0.022 + 0.008 * v + radius * Math.cos(angle)
    )
  }
  g.grid(leather, 22, 10, (u, v) => palm(u * 2, v))
  g.grid(shade, 13, 7, (u, v) => palm(0.236 + u * 0.653 + 0.073 * v, 0.19 + 0.729 * v, 0.002))
  g.grid(coral, 13, 7, (u, v) => palm(0.248 + u * 0.625 + 0.073 * v, 0.216 + 0.679 * v, 0.003))
  const courier = pilot === 2
  const veteran = pilot === 1
  const crest = (x: number, y: number, d: number) => {
    const u = 0.558 + x * 0.207,
      v = 0.539 + y * 0.24
    return palm(u + 0.076 * (v - 0.5), v, 0.008 + d * 0.015)
  }
  if (veteran) {
    // Work gloves. An articulated brass knuckle rail protects the clutch hand.
    g.grid(leather, 12, 4, (u, v) => palm(0.299 + 0.592 * u, 0.663 + v * 0.232, 0.005))
    for (let i = 0; i < 4; i++) {
      const gap = 0.148 * i
      g.grid(metal, 4, 4, (u, v) =>
        palm(0.311 + gap + 0.121 * u, 0.68 + 0.196 * v, 0.0054 + 0.007 * Math.sin(Math.PI * u))
      )
      g.grid([0xffb443, 1], 4, 1, (u, v) => palm(0.324 + gap + 0.077 * u, 0.8 + 0.018 * v, 0.015))
    }
    g.grid(ink, 11, 5, (u, v) => palm(0.338 + 0.446 * u, 0.276 + 0.433 * v, 0.005))
  } else if (courier) {
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 2; j++) {
        const c = (i + j) % 2 ? ink : silk
        g.grid(c, 2, 2, (u, v) => palm(0.304 + 0.078 * (u + i), 0.704 + 0.089 * (v + j), 0.005))
      }
    g.grid(rose, 12, 1, (u, v) => palm(0.287 + 0.599 * u, 0.663 + 0.021 * v, 0.005))
  } else {
    for (let i = 0; i < 3; i++) {
      g.grid(i === 0 ? amber : ink, 12, 1, (u, v) =>
        palm(0.327 + 0.511 * u, 0.683 + 0.055 * i + 0.025 * v + 0.053 * u, 0.005)
      )
    }
  }
  if (s < 0) emblem(g, pilot, crest)
  else {
    // The throttle hand wears the battery repeater, driven from the
    // same physical reserve as the instrument panel.
    g.grid(ink, 9, 2, (u, v) => palm(0.348 + 0.379 * u, 0.341 + v * 0.268, 0.008))
    for (let k = 0; k < 5; k++) {
      const c: Paint = [k === 4 ? 0xffbd3b : 0x55ffff, 240 + k * 4]
      g.grid(c, 2, 2, (u, v) => palm(0.371 + k * 0.069 + u * 0.049, 0.389 + 0.159 * v, 0.009))
    }
    for (const j of [0, 1]) {
      g.grid(silk, 9, 1, (u, v) => palm(0.358 + 0.36 * u, 0.347 + j * 0.24 + 0.015 * v, 0.009))
    }
  }
  for (const a of [0.172, 0.193, 0.881])
    g.grid(a === 0.193 ? silk : ink, 11, 1, (u, v) => palm(0.148 + 0.737 * u, a + 0.021 * v, 0.005))
  for (const side of [0.233, 0.902])
    g.grid(silk, 1, 7, (u, v) => palm(side + 0.019 * u + 0.072 * v, 0.27 + 0.569 * v, 0.005))
  for (let k = 0; k < 8; k++)
    g.grid(metal, 1, 1, (u, v) => palm(0.797 + 0.013 * u, 0.258 + k * 0.06 + 0.024 * v, 0.006))
  function roll(c: Paint, a: V, b: V, r: number) {
    g.rod(c, at(...a), at(...b), r, 10, true)
  }
  g.pivot = 400
  for (let i = 0; i < 4; i++) {
    const x = 0.27 + 0.0285 * i,
      y = 0.106 - 0.0116 * i,
      z = 0.037 - 0.003 * i
    const finger = (u: number, v: number, d = 0): V => {
      const arc = -0.49 + v * 2.39
      const r = 0.0174 + 0.0018 * Math.sin(v * Math.PI) + d
      const side = r * Math.cos(u * tau),
        outer = r * Math.sin(u * tau)
      return at(x + side - 0.017 * v, y + (0.032 + outer) * Math.sin(arc), z - 0.023 + (0.035 + outer) * Math.cos(arc))
    }
    g.grid(veteran ? leather : courier ? (i === 0 ? rose : ink) : i ? rubber : silk, 12, 10, (u, v) => finger(u, v))
    g.grid(i === 0 ? coral : leather, 7, 5, (u, v) => finger(-0.035 + 0.556 * u, 0.033 + 0.549 * v, 0.0016))
    g.grid(ink, 8, 2, (u, v) => finger(-0.094 + 0.66 * u, 0.61 + 0.092 * v, 0.0018))
    g.grid(i ? metal : silk, 5, 1, (u, v) => finger(0.126 + 0.238 * u, 0.297 + 0.064 * v, 0.0028))
    const [xa, ya, za] = finger(0.25, 0.97)
    roll(rubber, [xa * s, ya, za], [xa * s - 0.029, ya - 0.062, za - 0.052], 0.017)
  }
  g.pivot = 420
  // Opposed thumb. Palm to first joint, then over the spoke and in.
  const thumb = (u: number, v: number, d = 0): V => {
    const a = tau * u,
      h = v * Math.PI
    const radius = 0.022 + 0.009 * Math.sin(h) + d
    return at(
      0.289 - 0.052 * v + Math.cos(a) * radius,
      -0.005 + 0.132 * v + 0.005 * Math.cos(a),
      0.034 + 0.015 * Math.sin(h) - 0.018 * v + radius * Math.sin(a)
    )
  }
  g.grid(rubber, 16, 8, (u, v) => thumb(u, v))
  g.grid(leather, 8, 6, (u, v) => thumb(0.5 * u, 0.063 + 0.537 * v, 0.002))
  g.grid(silk, 8, 1, (u, v) => thumb(0.047 + 0.421 * u, 0.533 + v * 0.063, 0.003))
  g.grid(coral, 8, 3, (u, v) => thumb(0.493 * u, 0.642 + 0.337 * v, 0.002))
  roll(rubber, [0.236, 0.118, 0.026], [0.231, 0.121, -0.02], 0.023)
  roll(coral, [0.231, 0.121, -0.02], [0.237, 0.103, -0.041], 0.022)
  g.pivot = 0
  roll(shade, [0.369, -0.184, 0.084], [0.331, -0.04, 0.024], 0.069)
  roll(coral, [0.39, -0.192, 0.085], [0.35, -0.055, 0.027], 0.064)
  roll(silk, [0.34, -0.065, 0.033], [0.337, -0.055, 0.03], 0.072)
  roll(ink, [0.338, -0.055, 0.031], [0.323, -0.019, 0.02], 0.073)
  roll(metal, [0.334, -0.04, 0.029], [0.333, -0.035, 0.027], 0.074)
  g.lens(metal, 0.345 * s, -0.033, 0.099, 0.05, 0.024, 0.004, 0.004, 0.002)
  g.lens(amber, 0.345 * s, -0.032, 0.104, 0.031, 0.005, 0.001, 0.001, 0)
}

export function steering(pilot = 0) {
  const g = new Panels()
  // Deep-dish open racing rim. A low arc keeps the active instruments
  // visible while the driver countersteers. The grip and hands move as one.
  const end = 0.41,
    start = -Math.PI - end
  const rim = (c: Paint, r: number, a: number, b: number, n: number) => {
    g.grid(c, n, 12, (u, v) => {
      const t = a + u * (b - a),
        f = tau * v
      return [(0.295 + r * Math.cos(f)) * Math.cos(t), (0.249 + r * Math.cos(f)) * Math.sin(t), r * Math.sin(f)]
    })
  }
  rim(leather, 0.035, start, end, 68)
  for (const s of sides) {
    const at = s < 0 ? -Math.PI : 0
    rim(rubber, 0.037, at - 0.39, at + 0.39, 17)
    rim([0xd4563d, 13], 0.038, at - 0.41, at - 0.37, 3)
    rim([0xd4563d, 13], 0.038, at + 0.37, at + 0.41, 3)
    rim(chrome, 0.0355, at - 0.05, at + 0.05, 3)
    const a = (x: number, y: number, z: number): V => [x * s, y, z]
    for (const i of [0, 1]) {
      const z = i * 0.011
      g.face(
        i ? metal : ink,
        a(0.055, -0.042, z),
        a(0.293, -0.048 + i * 0.011, z),
        a(0.293, i ? 0.034 : 0.044, z),
        a(0.037, 0.03, z)
      )
      g.face(i ? metal : ink, a(0.076, -0.023, z), a(0.167, -0.238, z), a(0.235, -0.176, z), a(0.123, 0.02, z))
    }
    for (let i = 0; i < 5; i++)
      g.box(i === 4 ? amber : steel, s * (0.168 + 0.012 * i), -0.019, 0.015, 0.007, 0.006, 0.003)
    g.lens(rubber, 0.19 * s, 0.021, 0.016, 0.061, 0.038, 0.012, 0.007)
    g.lens(s < 0 ? cyan : rose, 0.19 * s, 0.021, 0.033, 0.037, 0.014, 0.006, 0.004, 0.002)
    g.lens(ink, 0.124 * s, 0.011, 0.02, 0.042, 0.034, 0.01, 0.004)
    g.ring(
      steel,
      [0.124 * s, 0.011, 0.033],
      [
        [0.014, 0],
        [0.011, 0.002],
        [0, 0.002],
      ],
      14
    )
    g.box(chrome, 0.124 * s, 0.011, 0.037, 0.004, 0.012, 0.004)
    gauntlet(g, s, pilot)
  }
  g.ring(
    ink,
    [0, 0, 0],
    [
      [0.105, -0.012],
      [0.099, 0.028],
      [0.085, 0.033],
      [0, 0.033],
    ],
    36
  )
  g.ring(
    chrome,
    [0, 0, 0.033],
    [
      [0.078, 0.001],
      [0.074, 0.004],
      [0.065, 0.004],
    ],
    36
  )
  g.ring(
    carbon,
    [0, 0, 0.03],
    [
      [0.065, 0.006],
      [0, 0.012],
    ],
    36
  )
  g.ring(
    [0xc32445, 13],
    [0, 0, 0.036],
    [
      [0.046, 0.009],
      [0, 0.014],
    ],
    32
  )
  for (let k = 0; k < 8; k++) {
    const t = (k * tau) / 8
    g.ring(
      steel,
      [0.085 * Math.cos(t), 0.085 * Math.sin(t), 0.031],
      [
        [0.006, 0],
        [0.005, 0.004],
        [0, 0.004],
      ],
      7
    )
  }
  for (const s of sides)
    for (let i = 0; i < 3; i++) {
      const y = 0.026 - 0.012 * i
      g.face(
        chrome,
        [0, y - 0.024, 0.053],
        [s * (0.035 - 0.01 * i), y, 0.053],
        [s * (0.032 - 0.01 * i), y - 0.009, 0.053],
        [0, y - 0.033, 0.053]
      )
    }
  return g.finish()
}
