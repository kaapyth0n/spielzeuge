import { fibre } from './hair-lustre'
import { Pattern, tau, type V } from './actors-mesh'

// Ruslan has a close military cut with a widow's peak. A single scalp
// surface controls the sideburns, ear recess, temple fade and neckline.
// Only the broken contour at the crown projects from the skin.
export function fade(g: Pattern) {
  g.rim = 0.83
  const { sin, cos, min, max, sqrt, PI } = Math
  const dark = 0x100f19,
    dark2 = 0x1b1929
  const ticks = 96
  const profile = [
    [0, 20.41],
    [0.25, 21.83],
    [0.61, 23.37],
    [0.85, 23.61],
    [0.97, 22.86],
    [1.04, 20.72],
    [1.09, 18.46],
    [1.18, 16.3],
    [1.32, 12.36],
    [1.41, 14.4],
    [1.52, 15.88],
    [1.65, 15.86],
    [1.81, 14.61],
    [1.93, 11.31],
    [2.12, 8.75],
    [2.3, 6.91],
    [2.55, 5.08],
    [PI, 4.52],
  ]
  function height(a: number) {
    const t = Math.acos(max(-1, min(1, cos(a))))
    const j = max(
      1,
      profile.findIndex((p) => p[0] >= t)
    )
    const [u, p] = profile[j - 1],
      [v, q] = profile[j]
    return p + ((q - p) * (t - u)) / (v - u)
  }
  function scalp(a: number, y: number, d = 0): V {
    const n = max(0, (y - 21.92) / 10.33)
    const w = sqrt(max(0.00000012, 1 - n * n))
    const r = 12.51 + 0.65 * sin(3.47 * n),
      rx = w * r + d
    const front = max(0, cos(a))
    const rz = w * (r + 0.97 * (1 - front) + 0.35 * sin(n * PI)) + d - 0.248 * max(0, 14.36 - y) * (1 - front)
    return [
      sin(a) * rx * (1 - max(0, 14.45 - y) ** 1.17 * 0.021),
      y,
      cos(a) * rz - 0.33 * (1 - n) - max(0, 15 - y) * 0.047,
    ]
  }
  g.patch(
    dark,
    ticks,
    14,
    (u, v) => {
      const a = tau * u
      const h = height(a)
      const y = h + (32.25 - h) * sin(PI * 0.5 * v)
      return scalp(a, y)
    },
    undefined,
    fibre(1, 3)
  )
  // A soft clipped fade and a narrow shaved line above the ears.
  for (const s of [-1, 1]) {
    for (const [tint, dist, level] of [
      [0x241d2c, 0.032, 5.11],
      [0x3f2a35, 0.075, 2.38],
      [0x60414b, 0.1, 0.76],
    ]) {
      g.patch(tint, 39, 2, (u, v) => {
        const a = 1.1 + u * (PI - 1.1)
        const y = height(a) + (level * (0.8 + 0.16 * cos(a * 3)) + 1.22 * sin(a * 4.8)) * min(1, u * 7) * v
        return scalp(a * s, y, dist)
      })
    }
    const scratch = (lift: number, tint: number, r: number) => {
      g.patch(tint, 18, 1, (u, v) => {
        const a = 1.42 + u * 0.88
        return scalp(a * s, 18.47 + lift + 0.63 * sin(u * PI) - u * 3.94 + v * 0.34 * sin(u * PI) ** 0.26, r)
      })
    }
    scratch(0, 0x68434c, 0.22)
    scratch(0.25, 0xbb7d69, 0.23)
  }
  // Stagger the short hairs without making his temples look serrated.
  for (let i = 0; i < ticks; i++) {
    const a = (tau * i) / ticks,
      f = cos(a),
      drift = sin(23.41 * i + 2.63),
      growing = f > 0.57
    const da = ((0.69 + 0.17 * sin(i * 3.42)) * tau) / ticks
    const end = height(a) - (growing ? 0.37 + 0.37 * drift : 0.37 + 0.29 * drift)
    g.patch(i % 5 ? dark : dark2, 1, 2, (u, v) => {
      const angle = a + (u - 0.5) * (1 - v) * da * 2.78 - (0.62 + 0.54 * drift) * v * da
      const origin = height(angle) + 0.99
      return scalp(angle, origin + (end - origin) * v, 0.074 + 0.05 * v)
    })
  }
  for (let i = 0; i < 94; i++) {
    const a = (i / 93 - 0.5) * 2.07
    const bias = sin(i * 3.741)
    g.patch(i % 5 === 0 ? dark2 : dark, 1, 3, (u, v) => {
      const theta = a + (0.026 * (u - 0.5) + 0.003 * bias) * (1 - v) - 0.017 * v * v
      return scalp(theta, height(a) + 0.77 - v * (1.44 + 0.43 * bias), 0.24)
    })
  }
  // Alternate broad under-combed tufts with individual tapered bristles.
  // Distribute them along the dome with no visible horizontal course.
  for (let i = 0; i < 154; i++) {
    const a = i * 2.39996323
    const k = sin(i * 7.91 + 2.46)
    const start = 0.041 + (i / 154) * 1.35
    const hue = i % 4 === 0 ? 0x221f2b : i % 3 === 0 ? dark : 0x171527
    const thickness = 0.23 + 0.127 * k
    const rise = 0.297 + 0.087 * sin(i * 1.61)
    const sweep = 0.077 + 0.114 * sin(a) + start * 0.11
    g.patch(
      hue,
      2,
      4,
      (u, v) => {
        const state = sin(v * PI)
        const angle = a + sweep * v + (u - 0.5) * (0.034 + 0.079 * state) * (1 - v)
        const arc = min(1.569, start + rise * v)
        const y = 21.92 + 10.33 * sin(arc)
        const lift = thickness * (0.17 + 0.59 * v + state * sin(PI * u)) - 0.27 * (1 - v) ** 3
        const p = scalp(angle, y, lift * cos(arc) * 0.83)
        p[0] += 0.56 * v * v
        p[1] += lift * 0.84 * sin(arc) + 0.47 * v * v
        p[2] -= 0.81 * v * v
        return p
      },
      undefined,
      fibre(a, 4)
    )
  }
}
