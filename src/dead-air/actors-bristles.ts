import type { Bone } from 'three'
import { Pattern, sides, type V } from './actors-mesh'
import type { Features } from './actors-expression'
import { bell, limit, type Portrait } from './actors-sculpt'

const salt = (n: number) => Math.sin(3941.41 * n + 285.13) * 0.5 + 0.5
const { abs, sin, cos, PI } = Math
const mix = (a: number, b: number, q: number) => a + (b - a) * q

// Follow the upper lip as it rounds, but the jaw as it drops. The
// beard has one unbroken cheek line, with a second return underneath
// the chin. Paint the direction of growth on that moving surface.
export function bristles(g: Pattern, p: Portrait, head: Bone, f: Features, look: number) {
  const captain = look === 0,
    mariner = look === 19
  const [dark, base, tint, light] = captain
    ? [0x513846, 0x927979, 0xb89c91, 0xf5dfbd]
    : look === 12
    ? [0x513744, 0x8e7474, 0xc0a592, 0xe6c6ad]
    : mariner
    ? [0x191426, 0x2d1f2e, 0x4a2d37, 0x8e685c]
    : [0x21182a, 0x392736, 0x6a4346, 0x966659]
  const { shape, point } = p,
    shelf = shape.lip
  const thick = mariner || look === 12
  g.rim = 0.024
  g.at(f.jaw, head)
  for (let i = 0; i < 195; i++) {
    const y = shape.chin + 0.87 + salt(i * 7 + 1) * 8.67
    const x = (salt(i * 13 + 2) * 2 - 1) * (p.section(y).w - 0.61)
    const k = abs(x)
    if (y > shape.chin + 3.46 + k * k * 0.08) continue
    if (k < 4.96 && y > shelf - 1.48) continue
    const len = 0.21 + 0.29 * salt(i + 73)
    const u = x * 0.012
    const tone = mariner || i % 4 ? dark : light
    g.panel(tone, point(x, y, 0.117), point(x + 0.116, y + 0.01, 0.115), point(x + u, y - len, 0.116))
  }
  if (thick) {
    const long = mariner ? 3.04 : 5.82
    const jaw = (t: number, v: number, pad = 0): V => {
      const k = abs(t),
        sign = Math.sign(t)
      const start = shelf - 2.27 + 0.66 * bell(k / 0.16) + 6.77 * k * k + 2.28 * k ** 6 - 0.42 * bell((k - 0.23) / 0.17)
      const lower = -long + (3.8 + long) * k ** 2.73
      const fall = sin(v * PI)
      const y = mix(start, lower, v) + 0.4 * fall + 0.11 * sin(23 * t + 2 * v)
      const top = p.section(start).w
      const x0 = top * sin(1.43 * t),
        x1 = 11.26 * t
      const x = mix(x0, x1, v) + sign * k * (1.16 * fall + 0.68 * pad)
      const arc = p.profile(x0, start) + 0.17
      const base = 10.72 - 6.12 * k * k - 2.58 * k ** 6
      const bulge = 1.86 + 0.37 * k + 0.64 * bell((k - 0.74) / 0.26) + 0.08 * cos(61 * t - 4 * v)
      const z = mix(arc, base, v) + bulge * fall ** 0.87 + (1 - 0.42 * k * k) * pad
      return [x, y, z]
    }
    g.patch(base, 58, 8, (u, v) => jaw(u * 2 - 1, v))
    g.patch(dark, 44, 2, (u, v) => {
      const [x, y, z] = jaw(1 - u * 2, 1)
      return [x * (1 - 0.18 * v), y + 3.8 * v, z * (1 - 0.87 * v)]
    })
    for (let i = 0; i < 43; i++) {
      const k = ((i + 0.45) / 43) * 2 - 1,
        r = salt(i + 43)
      const material = i % 4 === 0 ? dark : i % 3 === 0 ? light : tint
      g.patch(material, 1, 6, (u, v) => {
        const h = 0.12 + r * 0.28 + v * (0.47 - r * 0.11)
        const inc = (u - 0.5) * (0.012 + 0.021 * r) * sin(v * PI) ** 0.63
        return jaw(k + inc - 0.032 * k * v, h, 0.079)
      })
      // A broken edge, strongest under the chin.
      const p0 = jaw(k - 0.022, 0.77, 0.13),
        p1 = jaw(k + 0.016, 0.73, 0.11),
        p2 = jaw(k - 0.01, 0.98, 0.18)
      p2[1] -= 0.22 + 0.52 * salt(i + 9)
      g.panel(i % 2 ? tint : base, p0, p1, p2)
    }
    for (const s of sides)
      for (let i = 0; i < 6; i++) {
        const t = (0.42 + i * 0.092) * s
        g.patch(base, 1, 4, (u, v) => {
          const p = jaw(t + (0.031 + u * 0.026) * s, 0.21 * v, 0.125)
          p[1] += 0.61 * (1 - v)
          return p
        })
      }
  }
  g.at(f.upper, head)
  if (captain || mariner || look === 9 || look === 12)
    for (const s of sides) {
      const contour = (t: number, v: number, pad = 0): V => {
        const end = captain ? 2.54 : mariner ? 1.64 : 1.04
        const length = captain ? 8.21 : mariner ? 6.24 : 5.47
        const base = shelf + (captain ? 0.77 : 0.95)
        const curl = Math.max(0, (t - 0.33) / 0.67) ** 1.39
        const rise = (captain ? 1.58 : 1.27) + 0.56 * sin(PI * t) - 0.63 * t
        const y = base + (1 - v) * rise * (1 - 0.77 * t ** 6) - curl * end + 0.24 * sin(t * PI) - 0.12 * bell(t / 0.16)
        const x = s * (0.11 + t * (length - 0.54 * v) - 0.26 * bell(t / 0.17) * v)
        const depth = 0.41 + (captain ? 0.96 : 0.61) * sin(PI * v) ** 0.84 + 0.19 * sin(PI * t)
        return [x, y, Math.max(9.1, p.profile(x, y)) + depth + pad]
      }
      g.patch(base, 23, 5, (u, v) => contour(u, v))
      // Shadow below the moustache. Leave a sliver of skin between it and
      // the corners of the mouth at the widest vowel.
      g.patch(dark, 20, 2, (u, v) => {
        const [x, y, z] = contour(u, 1)
        return [x, y - 0.04 * v, z - 0.64 * v]
      })
      for (let i = 0; i < 15; i++) {
        const r = salt(i + 11),
          offset = i / 15
        const tone = i % 4 === 0 ? dark : i % 3 === 0 ? light : tint
        g.patch(tone, 9, 1, (u, v) => {
          const w = sin(u * PI) ** 0.75
          const t = 0.019 + r * 0.28 + u * (0.87 - 0.21 * r)
          const h = offset * 0.77 + 0.047 + 0.15 * u + (v - 0.5) * (0.044 + 0.059 * r) * w
          return contour(t, h, 0.078)
        })
      }
    }
  // The temples sit on the contour of the cheeks, so no free-floating
  // ribbons are left when the head turns away from the key.
  g.at(head)
  for (const s of sides) {
    const side = (u: number, v: number, d = 0): V => {
      const y = 18.41 - v * (10.64 - 0.66 * u)
      const r = p.section(y)
      const a = 1.36 - 0.276 * u + 0.081 * sin(v * PI) + 0.061 * v
      const x = sin(a) * r.w
      return [s * (x + 0.094 + d), y, p.profile(x, y) + 0.082 + d]
    }
    g.patch(base, 5, 8, side)
    if (thick)
      g.patch(base, 5, 4, (u, v) => {
        const [x, y, z] = side(u, 1)
        return [x + s * (0.11 - 0.38 * u * v), y - v * (1.12 + 2.21 * u), z + 0.21 * v]
      })
    for (let i = 0; i < 9; i++) {
      const t = i / 9
      g.patch(i % 3 === 0 ? dark : tint, 1, 6, (u, v) =>
        side(limit(t + 0.092 * u * sin(v * PI)), v * (0.88 + 0.113 * salt(i + 2)), 0.061)
      )
    }
  }
}
