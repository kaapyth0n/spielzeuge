import {
  Panels,
  type Paint,
  type V,
  sides,
  ink,
  metal,
  steel,
  carbon,
  chrome,
  red,
  brake,
  white,
  amber,
  porcelain,
  mix,
  tau,
} from './interceptor-mesh'
import { type Plan, front, rear } from './interceptor-shell'

export const waist = (p: Plan) => p.tail - 0.211
export const exhaust = (p: Plan) => [0.741, 0.786, 0.757, 0.442, 0.752, 0.68][p.id]
export const beamHeight = (p: Plan) => (p.id === 0 ? 0.801 : p.nose - 0.17)

function stencil(g: Panels, id: number) {
  // Raised registration characters. The same number appears on the door.
  const plates = ['A 801', 'P 243', 'E 429', 'C 777', 'R 086', 'S 510']
  const abc: Record<string, string> = {
    A: 'abcdef',
    P: 'abcef',
    E: 'abdeg',
    C: 'abdg',
    R: 'abcef',
    S: 'abefg',
    '0': 'abcdgf',
    '1': 'cf',
    '2': 'acedg',
    '3': 'acefg',
    '4': 'bcef',
    '5': 'abefg',
    '6': 'abdefg',
    '7': 'acf',
    '8': 'abcdefg',
    '9': 'abcefg',
    ' ': '',
  }
  const z = 1.008
  g.lens(ink, 0, 0.406, z - 0.061, 0.475, 0.196, 0.03, 0.021)
  g.lens(chrome, 0, 0.403, z - 0.031, 0.44, 0.177, 0.024, 0.016)
  g.lens([0xffedb5, 9], 0, 0.403, z - 0.008, 0.414, 0.157, 0.008, 0.013)
  const pattern = plates[id]
  const order = 'abcdefg'
  for (let i = 0; i < pattern.length; i++) {
    const cx = (i - 2) * 0.074
    for (const letter of abc[pattern[i]]) {
      const k = order.indexOf(letter)
      const w = k === 0 || k === 4 || k === 6
      const x = w ? 0 : k === 1 || k === 3 ? -0.021 : 0.021
      const y = w ? (k === 0 ? 0.048 : k === 4 ? 0 : -0.048) : k === 1 || k === 2 ? 0.024 : -0.024
      const u = w ? 0.025 : 0.007,
        h = w ? 0.007 : 0.026
      g.face(
        ink,
        [cx + x - u, 0.4 + y - h, z + 0.001],
        [cx + x + u, 0.4 + y - h, z + 0.001],
        [cx + x + u, 0.4 + y + h, z + 0.001],
        [cx + x - u, 0.4 + y + h, z + 0.001]
      )
    }
  }
  for (const s of sides) g.rod(metal, [s * 0.18, 0.462, z], [s * 0.18, 0.462, z + 0.005], 0.009, 6, true)
}
function crest(g: Panels, p: Plan, y: number, z: number, r: number) {
  // Split sunrise motif, echoed on the grille and tail band.
  for (const s of sides) {
    const at = (a: number, b: number): V => [s * r * a, y + r * b, z]
    g.face(chrome, at(0.03, -0.87), at(1.61, 0.39), at(1.67, 0.67), at(0.37, 0.23))
    g.face(p.lamp, at(0.03, -0.49), at(1.14, 0.42), at(0.34, 0.18))
    g.face(chrome, at(0.42, 0.52), at(1.48, 0.93), at(0.71, 0.91))
  }
}

function circular(g: Panels, p: Plan, x: number, y: number, z: number, r: number, side: number) {
  const n = p.low ? 15 : 24
  const at: V = [x, y, z]
  const ring = (c: Paint, d: number, ...profile: [number, number][]) =>
    g.ring(
      c,
      at,
      profile.map(([v, u]) => [v * r, u * d]),
      n
    )
  ring(metal, side, [1, 0.002], [1, 0.018], [0.962, 0.024], [0.844, 0.031])
  ring(ink, side, [0.92, 0.025], [0.81, 0.041], [0.006, 0.042])
  ring(side < 0 ? white : red, side, [0.836, 0.045], [0.69, 0.048], [0.597, 0.042])
  ring(side < 0 ? chrome : 0x9e152d, side, [0.56, 0.046], [0.438, 0.049])
  ring(side < 0 ? white : brake, side, [0.414, 0.048], [0.014, 0.055])
  if (!p.low)
    for (let k = 0; k < 8; k++)
      g.ring(
        side < 0 ? porcelain : [0xff9386, 7],
        at,
        [
          [r * 0.794, side * 0.048],
          [r * 0.712, side * 0.05],
        ],
        3,
        false,
        tau / 16,
        (k * tau) / 8
      )
}

export function tail(g: Panels, p: Plan) {
  const { id, paint, edge, low } = p
  const y = waist(p)
  // The rear band is recessed under a folded return on the deck edge.
  g.lens(metal, 0, y, rear - 0.006, 2.088, 0.336, 0.043, 0.039)
  g.lens(ink, 0, y, 0.934, 2.042, 0.305, 0.017, 0.041)
  g.lens(carbon, 0, y + 0.153, 0.924, 2.12, 0.041, 0.039, 0.019)
  g.lens(edge, 0, y + 0.179, 0.916, 2.106, 0.037, 0.048, 0.014, 0.009)
  g.lens(paint, 0, y - 0.162, rear - 0.014, 2.12, 0.081, 0.077, 0.029, 0.017)
  g.lens(carbon, 0, 0.352, rear - 0.019, 2.156, 0.277, 0.081, 0.049, 0.023)
  g.lens(paint, 0, 0.464, 0.932, 2.114, 0.089, 0.043, 0.029, 0.018)
  g.lens(p.dark, 0, 0.421, 0.941, 2.104, 0.035, 0.04, 0.016)
  g.lens(ink, 0, 0.223, rear - 0.036, 2.173, 0.243, 0.11, 0.056, 0.046)
  g.lens(carbon, 0, 0.138, rear - 0.013, 2.194, 0.126, 0.112, 0.039, 0.025)
  g.lens(metal, 0, 0.096, 0.965, 2.12, 0.038, 0.046, 0.017)
  for (let k = -3; k <= 3; k++) {
    const x = k * 0.119
    const rib = (d: number): V[] => [
      [x + d, 0.081, 0.719],
      [x + d, 0.077, 1.036],
      [x + d, 0.249, 0.985],
      [x + d, 0.329, 0.921],
    ]
    g.face(carbon, ...rib(-0.012))
    g.face(carbon, ...rib(0.012))
    g.join(k % 3 ? steel : paint, rib(-0.012), rib(0.012))
  }
  for (const s of sides) {
    // Quarter panel reflectors and fine break line around the corner.
    g.grid(metal, 6, 1, (u, v) => p.door(s, mix(0.493, 0.896, u), 0.415 + v * 0.046, 0.006))
    g.grid(red, 4, 1, (u, v) => p.door(s, mix(0.703, 0.893, u), y - 0.066 + v * 0.105, 0.009))
    g.grid(ink, 4, 1, (u, v) => p.door(s, mix(0.55, 0.895, u), y + 0.061 + v * 0.013, 0.007))
    g.lens(red, s * 0.929, 0.346, 0.961, 0.138, 0.035, 0.012, 0.011)
    g.lens(p.lamp, s * 0.705, 0.122, 0.982, 0.46, 0.017, 0.019, 0.006, 0.003)
    // Different signatures are legible from a following car, even under
    // braking. Lamps consist of multiple lenses sharing the same draw.
    if (id === 1) {
      circular(g, p, 0.806 * s, y, 0.95, 0.143, 1)
      circular(g, p, 0.516 * s, y, 0.95, 0.131, 1)
      g.lens(brake, s * 0.264, y - 0.046, 0.956, 0.13, 0.025, 0.02, 0.008, 0.002)
    } else if (id === 2 || id === 5) {
      const n = id === 2 ? 3 : 2
      for (let j = 0; j < n; j++) {
        const x = 0.94 - j * (id === 2 ? 0.221 : 0.34)
        const f = (xx: number, yy: number, z = 0.967): V => [s * (x + xx), y + yy, z]
        const glow = (c: Paint, r: number, w: number, z: number) => {
          const at = (a: number, b: number) => f(a, b, z)
          if (id === 2) {
            g.face(
              c,
              at(-0.079 * r, -0.118 * w),
              at(0.022 * r, -0.118 * w),
              at(0.081 * r, 0.118 * w),
              at(-0.033 * r, 0.118 * w)
            )
          } else {
            g.face(c, at(0.029 * r, 0), at(-0.174 * r, -0.124 * w), at(-0.289 * r, -0.124 * w), at(-0.133 * r, 0))
            g.face(c, at(0.029 * r, 0), at(-0.174 * r, 0.124 * w), at(-0.289 * r, 0.124 * w), at(-0.133 * r, 0))
          }
        }
        glow(0x9c1830, 1.17, 1.13, 0.955)
        glow(red, 1, 1, 0.964)
        glow([0xff8468, 7], 0.52, 0.88, 0.974)
        glow(brake, 0.32, 0.61, 0.983)
      }
    } else if (id === 3) {
      for (let j = 0; j < 3; j++) {
        const w = 0.855 - j * 0.092
        g.lens(red, (0.991 - w * 0.5) * s, y + 0.09 - 0.087 * j, 0.955, w, 0.043, 0.015, 0.013, 0.002)
        g.lens(brake, (0.991 - w * 0.5) * s, y + 0.09 - 0.087 * j, 0.97, w - 0.04, 0.022, 0.005, 0.009, 0.001)
      }
    } else {
      const n = id === 0 ? 4 : 3
      g.lens(0x8c1233, s * 0.645, y, 0.954, 0.736, 0.231, 0.011, 0.022)
      for (let k = 0; k < n; k++) {
        const w = 0.697 / n,
          x = (0.992 - w * (k + 0.5)) * s
        g.lens(id === 4 && !k ? amber : red, x, y, 0.964, w - 0.016, 0.209, 0.017, 0.016)
        g.lens([0xff8364, 7], x, y + 0.01, 0.982, w - 0.043, 0.106, 0.007, 0.012, 0.002)
        g.lens(brake, x, y - 0.067, 0.989, w - 0.042, 0.026, 0.008, 0.011, 0.001)
        if (!low)
          for (let j = 0; j < 3; j++)
            g.lens(0x8f1c33, x, y - 0.042 + j * 0.033, 0.99, w - 0.024, 0.008, 0.002, 0.003, 0.001)
      }
    }
    if (id !== 3)
      for (let k = 0; k < 4; k++) {
        g.lens(steel, s * 0.19, y + 0.072 - 0.048 * k, 0.954, 0.103, 0.015, 0.012, 0.005, 0.001)
      }
    for (let j = 0; j < (low ? 3 : 5); j++)
      g.lens(steel, s * (0.314 + 0.04 * j), 0.349, 0.966, 0.018, 0.107, 0.005, 0.008, 0.001)
    const x = exhaust(p) * s
    if (id === 0 || id === 2 || id === 5) {
      // Twin chromed outlets with a dark ceramic inner sleeve.
      for (const a of [-0.091, 0.091]) {
        const o: V = [x + a, 0.257, 0.946],
          n = low ? 10 : 17
        g.ring(
          chrome,
          o,
          [
            [0.089, 0.002],
            [0.091, 0.076],
            [0.08, 0.089],
            [0.068, 0.089],
          ],
          n
        )
        g.ring(
          ink,
          o,
          [
            [0.069, 0.089],
            [0.067, 0.064],
            [0.001, 0.055],
          ],
          n
        )
        g.ring(
          [0xff511b, 11],
          o,
          [
            [0.057, 0.069],
            [0.001, 0.062],
          ],
          n
        )
      }
    } else if (id !== 3) {
      g.lens(chrome, x, 0.245, 0.938, 0.352, 0.167, 0.087, 0.046, 0.009)
      g.lens(ink, x, 0.245, 1.024, 0.298, 0.117, 0.006, 0.022, 0.002)
      g.lens([0xff511b, 11], x, 0.243, 1.031, 0.247, 0.043, 0.004, 0.014, 0.001)
      for (let j = 0; j < 3; j++) g.lens(metal, x + (j - 1) * 0.059, 0.237, 1.037, 0.012, 0.099, 0.009, 0.004, 0.001)
    }
  }
  stencil(g, id)
  crest(g, p, y, 0.983, 0.071)
  if (id !== 3 && id !== 1) g.lens(brake, 0, y - 0.101, 0.96, 0.243, 0.023, 0.02, 0.008, 0.002)
}

export function prow(g: Panels, p: Plan) {
  const { id, nose, paint, edge, low } = p
  const y = beamHeight(p),
    square = id === 2 || id === 4
  const band = id === 0 ? 0.493 : y
  const z = front - 0.046
  // Projecting chin and downturned end plates. The upper grille sits
  // under the lamps on the wedge, beside them on the long-bonnet cars.
  g.lens(metal, 0, band, front + 0.011, 1.988, square ? 0.298 : 0.199, -0.051, 0.045, 0.02)
  g.lens(ink, 0, band, z + 0.009, 1.97, square ? 0.265 : 0.184, -0.019, 0.044, 0.014)
  g.lens(paint, 0, 0.371, front + 0.012, 2.079, 0.134, -0.102, 0.021, 0.015)
  g.lens(edge, 0, 0.419, front - 0.069, 2.068, 0.037, -0.031, 0.016, 0.005)
  g.lens(carbon, 0, 0.236, front + 0.025, 2.047, 0.204, -0.123, 0.042, 0.023)
  g.lens(ink, 0, 0.218, front - 0.054, 0.925, 0.163, -0.059, 0.028, 0.021)
  g.lens(paint, 0, 0.139, front - 0.003, 2.078, 0.081, -0.114, 0.021, 0.009)
  g.lens(carbon, 0, 0.092, front + 0.041, 2.171, 0.073, -0.189, 0.028, 0.026)
  g.lens(p.lamp, 0, 0.089, front - 0.147, 1.932, 0.013, -0.009, 0.004, 0.001)
  g.lens(p.dark, 0, nose - 0.068, front + 0.018, 1.906, 0.072, -0.07, 0.017, 0.007)
  for (let k = -2; k <= 2; k++) {
    g.lens(metal, 0, band + 0.031 * k, z - 0.007, 0.764, 0.013, -0.017, 0.005, 0.001)
    g.lens(steel, 0.146 * k, 0.222, front - 0.11, 0.027, 0.137, -0.012, 0.011, 0.002)
  }
  for (const s of sides) {
    // Lower cooling ducts, indicator and LED marker in the near corner.
    g.lens(paint, 0.744 * s, 0.233, front - 0.061, 0.58, 0.196, -0.052, 0.049, 0.007)
    g.lens(ink, 0.746 * s, 0.236, front - 0.107, 0.502, 0.16, -0.021, 0.031, 0.009)
    g.lens(amber, 0.902 * s, 0.379, front - 0.105, 0.198, 0.067, -0.019, 0.011, 0.005)
    for (let j = 0; j < 3; j++)
      g.lens(steel, 0.741 * s, 0.188 + j * 0.044, front - 0.131, 0.422, 0.018, -0.024, 0.007, 0.002)
    g.lens(white, 0.65 * s, 0.301, front - 0.126, 0.269, 0.017, -0.021, 0.005, 0.001)
    if (!low) {
      for (let j = 0; j < 3; j++)
        g.face(
          carbon,
          [s * 0.972, 0.099 + j * 0.043, -3.582],
          [s * 1.107, 0.11 + j * 0.061, -3.589],
          [s * 1.148, 0.152 + j * 0.063, -3.23],
          [s * 1.014, 0.141 + j * 0.043, -3.169]
        )
      g.rod(steel, [0.52 * s, 0.126, front - 0.124], [0.462 * s, 0.314, front - 0.096], 0.011, 5)
    }
    if (id === 0) {
      if (p.parked) g.pivot = 48
      // Pop-up nacelles with inclined side cheeks. The outer lids follow
      // the hood curvature down to the pivot.
      const x = 0.672 * s
      const section = (d: number): V[] =>
        [
          [x - 0.264, 0.615, -3.36],
          [x + 0.264, 0.615, -3.36],
          [x + 0.264, 0.912, -3.355],
          [x - 0.264, 0.912, -3.355],
        ].map(([u, v, f]): V => [u, mix(v, 0.803, d), f + d * 0.403])
      g.face(carbon, ...section(0))
      g.join(metal, section(0), section(1))
      g.face(
        paint,
        [x - 0.278, 0.923, -3.386],
        [x + 0.278, 0.923, -3.386],
        [x + 0.278, 0.796, -2.945],
        [x - 0.278, 0.796, -2.945]
      )
      g.lens(ink, x, y, -3.352, 0.503, 0.202, -0.044, 0.023)
      for (const a of [-0.118, 0.118]) {
        g.lens(chrome, x + a, y, -3.388, 0.226, 0.159, -0.012, 0.025)
        g.lens(white, x + a, y, -3.406, 0.176, 0.124, -0.01, 0.016)
      }
      g.pivot = 0
      g.lens(white, s * 0.687, band, z - 0.016, 0.482, 0.065, -0.015, 0.009)
      g.lens(amber, s * 0.943, band, z - 0.018, 0.099, 0.085, -0.013, 0.018)
    } else if (id === 1 || id === 4) {
      for (const offset of [0.515, 0.812]) circular(g, p, s * offset, y, z - 0.007, id === 4 ? 0.13 : 0.112, -1)
      if (id === 4) {
        g.lens(carbon, s * 0.437, 0.515, z - 0.081, 0.461, 0.059, -0.014, 0.023)
        circular(g, p, s * 0.291, 0.563, z - 0.089, 0.093, -1)
        circular(g, p, s * 0.549, 0.563, z - 0.093, 0.091, -1)
      }
    } else if (id === 2) {
      g.lens(metal, s * 0.693, y, z - 0.005, 0.582, 0.211, -0.019, 0.023)
      for (const offset of [0.557, 0.829]) {
        g.lens(chrome, s * offset, y, z - 0.02, 0.241, 0.179, -0.019, 0.017)
        g.lens(white, s * offset, y, z - 0.041, 0.214, 0.137, -0.012, 0.016)
        if (!low)
          for (let k = -2; k < 3; k++)
            g.lens(porcelain, s * offset + 0.033 * k, y, z - 0.055, 0.009, 0.119, -0.02, 0.003, 0.001)
      }
    } else {
      g.lens(white, s * 0.656, y + 0.021, z - 0.019, 0.583, 0.041, -0.015, 0.016)
      for (let j = 0; j < 4; j++) {
        const x = 0.41 + 0.143 * j
        g.lens(j === 3 ? amber : chrome, x * s, y - 0.035, z - 0.009, 0.117, 0.052, -0.014, 0.014)
        g.lens(white, x * s, y - 0.035, z - 0.027, 0.079, 0.031, -0.009, 0.009)
      }
    }
    g.grid(metal, 5, 1, (u, v) => p.door(s, mix(-3.49, p.wheel - 0.47, u), 0.37 + 0.043 * v, 0.005))
    g.grid(amber, 4, 1, (u, v) => p.door(s, mix(-3.489, -3.363, u), 0.411 + 0.041 * v, 0.008))
  }
  crest(g, p, band, front - 0.078, 0.057)
}

// Cowl fasteners, sealed hinge and manufacturer marks are readable in
// the bonnet camera. Each surface follows the relevant movable lid.
function hoodTrim(g: Panels, p: Plan) {
  const { id, deck, lamp, flash, low } = p
  if (id > 2) return
  const screw = (q: V) => {
    const [x, y, z] = q
    g.rod(ink, q, [x, y + 0.006, z], 0.021, 8, true)
    g.rod(chrome, [x, y + 0.006, z], [x, y + 0.01, z], 0.012, 8, true)
  }
  for (const s of sides) {
    if (id === 0) {
      if (p.parked) g.pivot = 48
      const cover = (u: number, v: number, h = 0): V => [
        s * (0.394 + 0.556 * u),
        0.923 - 0.127 * v + h,
        -3.386 + 0.441 * v,
      ]
      g.grid(metal, 3, 1, (u, v) => cover(0.036 + u * 0.932, 0.887 + v * 0.112, 0.003))
      g.grid(carbon, 3, 1, (u, v) => cover(0.041 + u * 0.921, 0.906 + v * 0.061, 0.005))
      g.grid(lamp, 3, 1, (u, v) => cover(0.056 + u * 0.89, 0.906 + v * 0.013, 0.006))
      g.grid(ink, 1, 3, (u, v) => cover(0.071 + 0.029 * u, v * 0.906, 0.003))
      g.grid(flash, 1, 3, (u, v) => cover(0.103 + 0.015 * u, v * 0.906, 0.003))
      if (!low)
        for (const u of [0.159, 0.878]) {
          screw(cover(u, 0.779, 0.004))
          g.grid(steel, 1, 1, (a, b) => cover(u - 0.026 + 0.052 * a, 0.924 + 0.051 * b, 0.008))
        }
      g.pivot = 0
      const lid = (u: number, v: number, h = 0): V => deck(-3.487 + 0.856 * v, s * u, h)
      g.grid(carbon, 2, 9, (u, v) => lid(u * 0.062, v, 0.018))
      g.grid(lamp, 1, 9, (u, v) => lid(0.062 + u * 0.011, v, 0.018))
      const q = deck(-3.268, 0.963 * s, 0.023)
      screw(q)
    } else if (id === 1) {
      // Embossed elongated star with a double comet trail.
      const star = (x: number, z: number, h = 0.021) => deck(z, s * x, h)
      for (const sign of sides) {
        g.grid(sign > 0 ? porcelain : p.flash, 6, 5, (u, v) =>
          star(0.019 * u * (1 - v) + 0.146 * v, -3.223 + (1 - v) * (u * 0.184 + 0.058) * sign)
        )
        g.grid(steel, 4, 1, (u, v) => star(0.058 + 0.142 * u, -3.042 + 0.011 * v - 0.084 * u))
      }
      g.grid(ink, 1, 11, (u, v) => star(0.352 + 0.014 * u + 0.127 * v, -3.442 + 0.921 * v, 0.014))
      g.grid(lamp, 2, 11, (u, v) => star(0.365 + 0.021 * u + 0.127 * v, -3.442 + 0.921 * v, 0.016))
      for (const z of [-3.34, -2.945]) screw(star(0.659, z))
    } else {
      const cover = (u: number, v: number, h = 0): V => {
        const w = 0.379
        return [
          s * w * (1 - 0.109 * v) * u,
          mix(p.topY(-3.198) + 0.114, p.topY(p.wind) - 0.026, v) + h,
          -3.198 + v * (p.wind + 3.198),
        ]
      }
      g.grid(steel, 4, 2, (u, v) => cover(0.083 + 0.776 * u, 0.09 + 0.48 * v, 0.003))
      g.grid(ink, 4, 2, (u, v) => cover(0.107 + 0.73 * u, 0.118 + 0.427 * v, 0.006))
      for (let j = 0; j < 4; j++) {
        g.grid(j === 3 ? p.dark : metal, 4, 1, (u, v) =>
          cover(0.124 + 0.699 * u, 0.136 + 0.093 * j + 0.059 * v, 0.009 + 0.011 * (1 - v))
        )
        g.grid(j === 0 ? flash : chrome, 4, 1, (u, v) => cover(0.124 + 0.699 * u, 0.136 + 0.093 * j + 0.009 * v, 0.021))
      }
      g.grid(porcelain, 1, 3, (u, v) => cover(0.918 + 0.036 * u, v * 0.711, 0.005))
      if (!low) screw(cover(0.887, 0.621, 0.009))
    }
  }
}

export function bonnet(g: Panels, p: Plan) {
  hoodTrim(g, p)
  const { id, paint, deck, wind, edge } = p
  const z1 = wind + 0.02
  const straights = id === 2 || id === 4
  for (const s of sides) {
    g.grid(metal, 1, 16, (u, v) => deck(mix(-3.455, z1, v), s * (0.634 + v * 0.035 + 0.014 * u), 0.005))
    if (id === 2 || id === 5) {
      const x = id === 2 ? 0.054 : 0.44
      g.grid(carbon, 3, 14, (u, v) => deck(mix(front, z1, v), s * (x + 0.2 * u), 0.012))
      g.grid(id === 2 ? porcelain : p.flash, 1, 14, (u, v) =>
        deck(mix(front, z1, v), s * (x + 0.214 + 0.023 * u), 0.013)
      )
    }
    if (!straights) {
      // Shallow parallel outlets with a lifted leading edge.
      const n = id === 0 ? 3 : 5
      const a = id === 0 ? -3.188 : -3.265
      for (let j = 0; j < n; j++) {
        const z = a + j * 0.081
        const at = (u: number, v: number, h = 0) => deck(z + v * 0.061, s * (0.125 + 0.19 * u + 0.008 * j), h)
        g.grid(ink, 3, 1, (u, v) => at(u, v, 0.008))
        g.grid(p.dark, 3, 1, (u, v) => at(u, 0.42 + v * 0.58, 0.011 + 0.022 * (1 - v)))
        g.grid(edge, 3, 1, (u, v) => at(u, 0.46 + 0.071 * v, 0.028))
      }
    } else {
      for (let j = 0; j < 4; j++) {
        const at = (u: number, v: number, h = 0) => deck(-3.084 + j * 0.125 + v * 0.081, s * (0.72 + 0.123 * u), h)
        g.grid(ink, 2, 2, (u, v) => at(u, v, 0.008))
        g.grid(p.dark, 2, 1, (u, v) => at(u, 0.38 + v * 0.62, 0.018 + 0.022 * (1 - v)))
      }
    }
  }
  if (straights) {
    const z = id === 2 ? -3.198 : -2.939
    const x = id === 4 ? -0.252 : 0,
      w = id === 4 ? 0.224 : 0.379
    const y = p.topY(z) + 0.083
    const a: V[] = [
      [x - w, y - 0.123, z],
      [x + w, y - 0.123, z],
      [x + w * 0.91, y + 0.031, z],
      [x - w * 0.91, y + 0.031, z],
    ]
    const b: V[] = a.map(([u]) => [u * 0.891, p.topY(wind) - 0.026, wind])
    g.join(id === 2 ? carbon : paint, a, b)
    g.face(carbon, ...a)
    g.lens(ink, x, y - 0.029, z - 0.003, w * 1.648, 0.086, -0.009, 0.019)
    g.lens(steel, x, y - 0.013, z - 0.012, w * 1.48, 0.013, -0.006, 0.005, 0.001)
  }
}
