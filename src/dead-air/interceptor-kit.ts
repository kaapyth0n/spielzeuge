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
  brake,
  porcelain,
  mix,
  tau,
} from './interceptor-mesh'
import type { Plan } from './interceptor-shell'

export function insignia(g: Panels, p: Plan) {
  const { id, paint, edge, low } = p
  for (const s of sides) {
    const f = p.wheel + 0.506
    const door = (z: number, y: number, d = 0.016) => p.door(s, z, y, d)
    // Pressed door perimeter. Keeping every strip on the door surface
    // avoids detached graphics around the waist of the widebody cars.
    function slash(c: Paint, z1: number, z2: number, y1: number, y2: number, h: number, d = 0.017, n = 9) {
      g.grid(c, n, 1, (u, v) => door(mix(z1, z2, u), mix(y1, y2, u) + v * h, d))
    }
    function patch(c: Paint, shape: [number, number][], d = 0.025) {
      g.face(c, ...shape.map(([z, y]) => door(z, y, d)))
    }
    function upright(c: Paint, z1: number, z2: number, y1: number, y2: number, w: number, d: number) {
      g.grid(c, 1, 6, (u, v) => door(mix(z1, z2, v) + u * w, mix(y1, y2, v), d))
    }
    const end = id === 0 || id === 3 ? -0.957 : -0.696
    upright(ink, f + 0.061, f, 0.223, 0.793, 0.013, 0.012)
    upright(ink, end - 0.085, end + 0.086, 0.239, 0.793, 0.014, 0.013)
    slash(p.dark, f, end + 0.058, 0.742, 0.73, 0.021, 0.011)
    slash(edge, f, end + 0.058, 0.762, 0.752, 0.012, 0.014)
    slash(ink, end - 0.183, end + 0.049, 0.671, 0.67, 0.046, 0.017, 4)
    slash(chrome, end - 0.143, end + 0.014, 0.699, 0.695, 0.018, 0.024, 4)
    if (!low) g.rod(metal, door(end + 0.008, 0.658, 0.014), door(end + 0.008, 0.658, 0.021), 0.012, 8, true)
    // The fuel hatch appears only on the right quarter.
    if (s > 0 && !low) {
      const x = door(0.603, 0.568, 0.012)
      g.ring(
        carbon,
        x,
        [
          [0.089, 0],
          [0.088, 0.009],
          [0.002, 0.01],
        ],
        16,
        true
      )
      g.ring(
        steel,
        x,
        [
          [0.073, 0.011],
          [0.051, 0.023],
          [0.002, 0.023],
        ],
        16,
        true
      )
      g.ring(
        ink,
        x,
        [
          [0.035, 0.024],
          [0.021, 0.025],
        ],
        12,
        true
      )
      for (let j = 0; j < 4; j++) {
        const y = x[1] + 0.067 * Math.cos((j * tau) / 4),
          z = x[2] + 0.067 * Math.sin((j * tau) / 4)
        g.rod(chrome, [x[0] + 0.019, y, z], [x[0] + 0.026, y, z], 0.007, 5, true)
      }
    }
    if (id === 0 || id === 3) {
      // Deep quarter intake with folded vanes. The leading tips die
      // away into the door skin rather than ending on a vertical seam.
      g.grid(carbon, 8, 7, (u, v) => door(mix(-1.368 + 0.29 * v, -0.493, u), 0.278 + 0.356 * v, 0.027))
      const n = id === 0 ? 5 : 3
      for (let i = 0; i < n; i++) {
        const y = 0.296 + (i * 0.331) / (n - 1)
        const a = f + 0.435 - i * 0.038,
          b = -0.494
        const at = (u: number, v: number, h = 0) =>
          door(mix(a, b, u), y + (v * 0.035 - 0.012) * u + h, 0.02 + u * u * (v ? 0.055 : 0.071))
        g.grid(id === 0 ? paint : metal, 9, 1, (u, v) => at(u, v))
        g.grid(carbon, 9, 1, (u, v) => at(u, 0, -v * 0.014))
        g.grid(i === 0 ? p.flash : edge, 9, 1, (u, v) => at(u, 0.025, 0.009 * v))
      }
      if (id === 3)
        for (let j = 0; j < 3; j++) {
          const x = -1.426 + j * 0.134
          patch(
            j === 0 ? p.flash : porcelain,
            [
              [x, 0.378],
              [x + 0.098, 0.378],
              [x + 0.239, 0.56],
              [x + 0.142, 0.56],
            ],
            0.074
          )
        }
    } else if (id === 2) {
      slash(carbon, f, -0.489, 0.296, 0.301, 0.188)
      slash(carbon, f, -0.489, 0.507, 0.512, 0.025)
      slash(p.flash, f, -0.489, 0.341, 0.346, 0.023, 0.024)
      for (let j = 0; j < 3; j++) {
        const z = -0.985 + j * 0.115
        upright(carbon, z - 0.055, z + 0.076, 0.358, 0.724, 0.077, 0.037)
        upright(p.flash, z - 0.046, z + 0.084, 0.411, 0.675, 0.017, 0.041)
      }
    } else if (id === 4) {
      slash(porcelain, f, -0.498, 0.263, 0.246, 0.419, 0.015)
      slash(0xa10e29, f, -0.49, 0.258, 0.25, 0.079, 0.023)
      slash(p.flash, f, -0.49, 0.338, 0.331, 0.034, 0.027)
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 4; k++) {
          if ((j + k) % 2 !== 0) continue
          const z = -1.207 + j * 0.147 + k * 0.046,
            y = 0.369 + 0.078 * k
          patch(
            carbon,
            [
              [z, y],
              [z + 0.143, y],
              [z + 0.191, y + 0.078],
              [z + 0.047, y + 0.078],
            ],
            0.027
          )
        }
    } else {
      slash(carbon, f, -0.522, 0.243, 0.281, 0.092, 0.032)
      slash(p.flash, f, -0.526, 0.317, 0.364, 0.023, 0.034)
      // Split comet. Two colour separations let the long trailing point
      // follow the bulge of the rear fender without a flat card.
      for (let k = 0; k < 3; k++) {
        const z = -1.59 + k * 0.26
        g.grid(k === 1 ? p.flash : carbon, 6, 2, (u, v) =>
          door(mix(z, -0.563, u), 0.35 + 0.248 * u + k * 0.059 * (1 - u) + v * 0.075 * (1 - u * 0.8), 0.025 + 0.006 * k)
        )
      }
      if (id === 1)
        for (let j = 0; j < 3; j++) {
          const a = -1.23 + 0.151 * j,
            b = 0.568 - 0.101 * j,
            r = 0.049 + 0.014 * j
          for (let k = 0; k < 4; k++) {
            const pt = (t: number, n: number): [number, number] => [
              a + n * Math.sin((t * tau) / 4),
              b + n * Math.cos((t * tau) / 4),
            ]
            patch(j === 1 ? p.flash : porcelain, [pt(k, r), pt(k + 0.5, r * 0.31), pt(k + 1, r), [a, b]], 0.047)
          }
        }
    }
    // Number plate on a slanted field, readable from either side.
    const corner = f + 0.284
    const cell = (x: number, y: number, d: number): V => door(corner - s * x + y * 0.212, 0.519 + y, d)
    const plate = (c: Paint, w: number, h: number, d: number) =>
      g.grid(c, 4, 5, (u, v) => cell((u - 0.5) * w, (v - 0.5) * h, d))
    plate(ink, 0.443, 0.365, 0.039)
    plate(id === 4 ? porcelain : p.dark, 0.414, 0.328, 0.042)
    plate(id === 4 ? 0xf9eee1 : carbon, 0.399, 0.304, 0.044)
    const digits = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgecd']
    for (let j = 0; j < 2; j++) {
      const set = digits[j ? id + 1 : 0]
      const c = id === 4 ? ink : j ? porcelain : edge
      for (const label of set) {
        const k = 'abcdefg'.indexOf(label),
          horizontal = k % 3 === 0
        const x = (j - 0.5) * 0.177 + (horizontal ? 0 : k < 3 ? 0.057 : -0.057)
        const y = horizontal ? (k === 0 ? 0.104 : k === 3 ? -0.104 : 0) : k === 1 || k === 5 ? 0.053 : -0.053
        const a = horizontal ? 0.064 : 0.017,
          b = horizontal ? 0.018 : 0.051
        g.grid(c, horizontal ? 2 : 1, 2, (u, v) => cell(x + (2 * u - 1) * a, y + (2 * v - 1) * b, 0.051))
      }
    }
    // Two small technical inspection stickers by the leading pinch weld.
    if (!low) {
      for (let j = 0; j < 3; j++) {
        slash(
          j === 1 ? p.flash : porcelain,
          f + 0.039 + j * 0.109,
          f + 0.131 + j * 0.109,
          0.247,
          0.249,
          0.042,
          0.044,
          2
        )
        for (let k = 0; k < 4; k++)
          slash(ink, f + 0.052 + j * 0.109 + k * 0.021, f + 0.06 + j * 0.109 + k * 0.021, 0.254, 0.254, 0.028, 0.051, 1)
      }
    }
  }
}

export function aero(g: Panels, p: Plan) {
  const { id, paint, edge, tail, low } = p
  const x = [1.205, 1.08, 1.012, 1.185, 1.117, 1.224][id]
  const y = [1.226, 1.174, 1.026, 1.171, 1.396, 1.32][id]
  const z = [0.693, 0.712, 0.772, 0.673, 0.726, 0.729][id]
  const deep = [0.291, 0.241, 0.179, 0.366, 0.269, 0.318][id]
  const support = [0.746, 0.86, 0.752, 0.925, 0.89, 0.553][id]
  const fin = id === 0 || id === 3 || id === 4 || id === 5
  const bow = id === 1 ? 0.087 : id === 2 ? 0.013 : 0.019
  const c = id === 1 || id === 2 ? paint : carbon

  // Extruded wing section. Its underside is curved independently, with
  // thicker end plates and an illuminated trailing edge on the race cars.
  const at = (u: number, v: number, h = 0): V => [
    x * u,
    y + h + v * 0.056 - bow * u * u - 0.026 * Math.sin(Math.PI * v),
    z + deep * (v - 0.5) - 0.103 * u * u,
  ]
  const n = low ? 8 : 16
  g.grid(c, n, 5, (u, v) => at(2 * u - 1, v))
  g.grid(carbon, n, 3, (u, v) => at(2 * u - 1, v, -0.049))
  for (const t of [0, 1]) {
    g.grid(paint, n, 1, (u, v) => at(u * 2 - 1, t, -0.049 * v))
  }
  g.grid(paint, n, 1, (u, v) => at(u * 2 - 1, 0.88 + v * 0.12, 0.008))
  g.grid(edge, n, 1, (u, v) => at(u * 2 - 1, 0.012 + v * 0.056, 0.006))
  g.grid(brake, n, 1, (u, v) => {
    const a = at(u * 1.14 - 0.57, 1, -0.01 - v * 0.021)
    a[2] += 0.004
    return a
  })
  for (const s of sides) {
    g.grid(paint, 4, 1, (u, v) => at(s, u, -0.048 * v))
    const leg = (w: number): V[] => [
      [s * (support - 0.074 + w), tail - 0.061, z - 0.248],
      [s * (support - 0.034 + w), tail - 0.051, z + 0.031],
      [s * (support + w), y - bow * 0.59, z + 0.072],
      [s * (support + w), y - bow * 0.59, z - 0.171],
    ]
    if (id === 2) {
      // Broad kicked-up deck lip on the heavy coupe.
      g.grid(paint, 7, 1, (u, v) => [
        s * u * x,
        mix(tail - 0.028, y - 0.052 - bow * u * u, v),
        mix(z - 0.242, z - 0.089 - 0.09 * u * u, v),
      ])
      g.grid(carbon, 7, 1, (u, v) => [
        s * u * x,
        mix(tail - 0.041, y - 0.008 - bow * u * u, v),
        mix(z + 0.031, z + 0.074 - 0.095 * u * u, v),
      ])
    } else {
      const wide = id === 1 || id === 4 ? 0.069 : 0.021
      g.face(id === 1 ? paint : carbon, ...leg(-wide))
      g.face(id === 1 ? paint : carbon, ...leg(wide))
      g.join(id === 1 ? paint : steel, leg(-wide), leg(wide))
      g.lens(chrome, s * (support - 0.051), tail + 0.019, z - 0.027, 0.142, 0.037, 0.107, 0.015)
      if (id === 0 || id === 5)
        g.rod(
          metal,
          [s * (support - 0.32), tail - 0.036, z - 0.05],
          [s * (support - 0.02), y - 0.07, z - 0.05],
          0.014,
          6
        )
    }
    if (fin) {
      const end = (d: number): V[] => [
        [s * (x + d), y - bow - 0.086, z - 0.271],
        [s * (x + d), y - bow - 0.127, z + 0.087],
        [s * (x + d), y - bow + 0.112, z + 0.117],
        [s * (x + d), y - bow + 0.087, z - 0.151],
      ]
      g.face(carbon, ...end(-0.014))
      g.face(paint, ...end(0.014))
      g.join(metal, end(-0.014), end(0.014))
      const u = s * (x + 0.018)
      g.face(
        carbon,
        [u, y - bow - 0.003, z - 0.204],
        [u, y - bow - 0.043, z - 0.18],
        [u, y - bow + 0.007, z + 0.093],
        [u, y - bow + 0.078, z + 0.103]
      )
      g.face(
        edge,
        [u, y - bow - 0.068, z - 0.168],
        [u, y - bow - 0.083, z - 0.131],
        [u, y - bow - 0.042, z + 0.097],
        [u, y - bow - 0.016, z + 0.095]
      )
      if (!low)
        for (const d of [-0.156, 0.027]) {
          g.rod(chrome, [u, y - bow + 0.012, z + d], [u + s * 0.014, y - bow + 0.012, z + d], 0.013, 5, true)
        }
    }
    if (id === 3) {
      // A pair of flying buttresses reaching up from the rear quarters.
      const brace = (t: number): V[] => [
        [s * (0.997 + t), tail - 0.054, 0.597],
        [s * (0.906 + t), 1.15, 0.643],
        [s * (0.799 + t), 1.169, -0.462],
        [s * (0.863 + t), 0.867, -0.964],
      ]
      g.face(paint, ...brace(0.016))
      g.face(p.dark, ...brace(-0.041))
      g.join(edge, brace(-0.041), brace(0.016))
    }
  }
  if (id === 4) {
    g.grid(paint, 12, 2, (u, v) => at(1.48 * u - 0.74, v, -0.22))
    const z1 = p.back - 0.74
    g.lens(paint, 0, p.height + 0.037, z1, 0.49, 0.107, 0.344, 0.039, 0.037)
    g.lens(ink, 0, p.height + 0.037, z1 - 0.005, 0.401, 0.067, 0.012, 0.021)
  }
}

// These are the surfaces seen longest in the chase view. Keep the seams,
// exhaust heat and deck treatment identifiable at a few dozen pixels.
export function engineDeck(g: Panels, p: Plan) {
  const { id, deck, hatch, low, paint, edge } = p
  const panel = (c: Paint, x: number, z: number, w: number, d: number, h: number, n = 4) => {
    g.grid(c, n, 3, (u, v) => deck(z + v * d, x + w * u, h))
  }
  const lo = hatch + 0.047
  const depth = 0.831 - lo
  const thermal: Paint = [0xff7131, 11]
  const outline = p.round ? 0.659 : 0.711
  panel(metal, -outline, lo, 2 * outline, 0.016, 0.009, 14)
  panel(metal, -outline, 0.825, 2 * outline, 0.012, 0.009, 14)
  for (const s of sides) {
    panel(metal, outline * s, lo, s * 0.012, depth, 0.008, 1)
    if (id === 0 || id === 3) {
      const n = low ? 4 : 6,
        w = id === 0 ? 0.296 : 0.372
      const c = id === 0 ? 0.123 : 0.061
      const x = s * c
      panel(carbon, x, lo + 0.025, s * w, depth - 0.068, 0.014)
      for (let k = 0; k < n; k++) {
        const z = lo + 0.037 + (k * (depth - 0.065)) / n
        panel(k % 3 === 0 ? thermal : p.dark, x + 0.014 * s, z, s * (w - 0.027), 0.028, 0.018)
        g.grid(id === 0 ? steel : edge, 4, 1, (u, v) =>
          deck(z + 0.021 + v * 0.028, x + s * (0.014 + u * (w - 0.028)), 0.019 + 0.019 * (1 - v))
        )
      }
      if (id === 0) panel(edge, 0.063 * s, lo, 0.019 * s, depth, 0.015)
    } else if (id === 2 || id === 5) {
      const x = (id === 2 ? 0.056 : 0.371) * s
      const width = (id === 2 ? 0.202 : 0.148) * s
      panel(carbon, x, lo - 0.049, width, depth + 0.103, 0.012)
      panel(id === 2 ? porcelain : p.flash, x + width + 0.019 * s, lo - 0.049, 0.018 * s, depth + 0.103, 0.013, 1)
    } else if (id === 4) {
      for (let i = 0; i < 5; i++) {
        const x = s * (0.166 + i * 0.091)
        panel(i % 2 ? carbon : porcelain, x, lo + 0.093, s * 0.086, 0.092, 0.012)
        panel(i % 2 ? porcelain : carbon, x, lo + 0.185, s * 0.086, 0.092, 0.012)
      }
    } else {
      // One elongated star and its afterimage, inlaid in the decklid.
      const pt = (x: number, z: number) => deck(lo + 0.159 + z, s * (0.314 + x), 0.014)
      for (const a of sides) {
        g.face(p.flash, pt(0, 0.121 * a), pt(0.026, 0.029 * a), pt(0.176, 0), pt(0, 0))
        g.face(porcelain, pt(0, 0.121 * a), pt(-0.033, 0.017 * a), pt(-0.212, 0), pt(0, 0))
      }
    }
    if (!low) {
      // Quarter seam and dark return at the bottom of the rear bumper.
      g.grid(p.dark, 7, 1, (u, v) => p.door(s, mix(0.502, 0.896, u), 0.724 + v * 0.022, 0.006))
      g.grid(carbon, 7, 2, (u, v) => p.door(s, mix(0.464, 0.896, u), 0.149 + v * 0.105, 0.013))
      g.grid(steel, 7, 1, (u, v) => p.door(s, mix(0.462, 0.896, u), 0.171 + v * 0.012, 0.018))
      g.grid(paint, 7, 1, (u, v) => p.door(s, mix(0.513, 0.896, u), 0.238 + 0.042 * v, 0.021))
      g.grid(ink, 7, 1, (u, v) => p.door(s, mix(0.627, 0.896, u), 0.786 + 0.013 * v, 0.009))
      // Tiny exposed deck fasteners.
      for (const z of [lo + 0.051, 0.778]) {
        const a = deck(z, 0.576 * s, 0.012)
        g.rod(ink, a, [a[0], a[1] + 0.006, z], 0.024, 8, true)
        g.rod(chrome, [a[0], a[1] + 0.006, z], [a[0], a[1] + 0.01, z], 0.013, 6, true)
      }
    }
  }
}
