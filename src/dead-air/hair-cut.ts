import { tipSkin } from './hair-dynamics'
import { fibre } from './hair-lustre'
import type { Bone } from 'three'
import { Pattern, tau, type V } from './actors-mesh'

// Indigo line, cast shadow, pigment, reflected sky, broken specular.
export type Inks = readonly [number, number, number, number, number]
export const fuel: Inks = [0x072036, 0x093d58, 0x12627a, 0x2a8799, 0x8fdad6]
export const berry: Inks = [0x370e28, 0x771039, 0xb91d57, 0xdd386e, 0xff8cb3]
export const moon: Inks = [0x453755, 0x7d729c, 0xafa6c9, 0xd3ccee, 0xfff6df]
export const smoke: Inks = [0x332638, 0x564756, 0x857383, 0xb098a0, 0xdbc0b3]
export const radio: Inks = [0x0b091c, 0x1a122f, 0x2d214d, 0x51417a, 0x78669f]
export const salt: Inks = [0x080d22, 0x111931, 0x1d2c54, 0x49588c, 0x828db4]

export type Knot = [x: number, y: number, z: number, radius: number]
export const front: V = [0, 0, 1]
const { sin, cos, min, max, sqrt, PI } = Math
function unit(x: number, y: number, z: number): V {
  const k = 1 / (Math.sqrt(x * x + y * y + z * z) || 1)
  return [x * k, y * k, z * k]
}
export function hermite(a: number, b: number, c: number, d: number, u: number) {
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
}

// A cut is an open fan of curved leaves with a small concave return on
// the back. A dark edge and broken highlight are sampled on the same
// surface and follow the same skin weights, including through head turns.
export function brush(g: Pattern, colors: Inks, hair?: Bone) {
  const [line, shade] = colors
  let serial = 0
  function leaf(path: Knot[], normal: V = front, tone = 2, gleam = 0, depth = 0.46, swing = 0, comb = false) {
    const phase = serial++ * 1.871
    const length = path.length - 1,
      broad = path.some((k) => k[3] > 1.82)
    const crown = comb || normal[2] < 0 || Math.abs(normal[0]) > 0.77
    const steps = length * (broad ? (crown ? 3 : 4) : 2)
    const frame = path.map((_, i) => {
      const a = path[max(0, i - 1)],
        b = path[min(length, i + 1)]
      const x = b[0] - a[0],
        y = b[1] - a[1],
        z = b[2] - a[2]
      if (comb)
        return unit(normal[2], (0.22 * y * (normal[2] * x - normal[0] * z)) / (x * x + y * y + z * z || 1), -normal[0])
      return unit(normal[1] * z - normal[2] * y, normal[2] * x - normal[0] * z, normal[0] * y - normal[1] * x)
    })
    for (let i = 1; i <= length; i++) {
      const f = frame[i],
        p = frame[i - 1]
      if (f[0] * p[0] + f[1] * p[1] + f[2] * p[2] < 0) frame[i] = [-f[0], -f[1], -f[2]]
    }
    const rows: Record<'x' | 'y' | 'z' | 'w' | 'a' | 'b' | 'c' | 'p' | 'q' | 'r', number>[] = []
    for (let i = 0; i <= steps; i++) {
      const v = (i * length) / steps,
        j = min(length - 1, Math.floor(v)),
        f = v - j,
        lo = max(j - 1, 0),
        hi = min(length, j + 2)
      const read = (k: number) => hermite(path[lo][k], path[j][k], path[j + 1][k], path[hi][k], f)
      const width = (k: number) => hermite(frame[lo][k], frame[j][k], frame[j + 1][k], frame[hi][k], f)
      const [a, b, c] = unit(width(0), width(1), width(2))
      const proj = a * normal[0] + b * normal[1] + c * normal[2]
      const tangent = (k: number) => (path[j + 1][k] - path[lo][k]) * (1 - f) + (path[hi][k] - path[j][k]) * f
      const [tx, ty, tz] = unit(tangent(0), tangent(1), tangent(2))
      const along = 0.41 * (tx * normal[0] + ty * normal[1] + tz * normal[2])
      const [p, q, r] = unit(
        normal[0] - proj * a - along * tx,
        normal[1] - proj * b - along * ty,
        normal[2] - proj * c - along * tz
      )
      rows.push({ x: read(0), y: read(1), z: read(2), w: max(0.009, read(3)), a, b, c, p, q, r })
    }
    const edge = (v: number) => rows[Math.round(v * steps)]
    function point(u: number, v: number, back = false, lift = 0): V {
      const { x, y, z, w, a, b, c, p, q, r } = edge(v)
      // Taper into a slightly asymmetric fold. The apex drifts across
      // the strand, giving both sides a different profile in a turn.
      const crimp = broad ? 0.083 * sin(v * 4.73 + phase) : 0
      const l = (u + crimp * (1 - u * u)) * w,
        h = (back ? -0.64 : 1) * depth * w * sqrt(max(0, 1 - u * u)) + lift
      return [x + a * l + p * h, y + b * l + q * h, z + c * l + r * h]
    }
    const last = path[length]
    const skin = tipSkin(hair, last[0], last[1], last[2], swing, phase)
    const bind = skin ? (_: number, v: number) => skin(v) : undefined
    const variant = phase + path[0][0] * 3 + path[length][2] * 0.73
    g.patch(
      colors[tone],
      broad ? (crown ? 4 : 6) : 2,
      steps,
      (u, v) => point(sin((u - 0.5) * PI), v),
      bind,
      fibre(variant, broad && gleam > 0 ? 1 : 0)
    )
    g.patch(
      tone > 1 ? shade : line,
      broad && !crown ? 2 : 1,
      steps,
      (u, v) => point(1 - 2 * u, v, true),
      bind,
      fibre(variant, 2)
    )
    if (!broad || g.civilian) return
    // A few flyaways actually lift away from the contour, then curl
    // back across the lock. Roots and tips share the lock's skinning.
    const side = sin(variant * 19.12) < 0 ? -1 : 1
    const escape = (edgeSide: number, fine: boolean) => {
      const stride = fine ? 0.31 : 0.11
      const start = Math.floor(steps * stride)
      const stop = steps - (fine ? 1 : 0)
      const radius = (fine ? 0.057 : 0.116) * (1 + 0.23 * sin(variant))
      const pull = 0.41 + 0.28 * sin(variant + 1.53)
      const row = (t: number) => (start + t * (stop - start)) / steps
      g.patch(
        colors[fine ? 1 : tone > 1 && serial % 4 === 0 ? 3 : tone],
        1,
        stop - start,
        (u, t) => {
          const v = row(t)
          const { x, y, z, w, a, b, c, p, q, r } = edge(v)
          const arch = sin(t * PI) ** 0.81
          const flare = edgeSide * (pull * arch * (1.34 + 0.5 * cos(t * 6.28 + variant)) + (fine ? 0.7 : 1.04) * t * t)
          const offset = edgeSide * (0.63 + 0.19 * sin(4.1 * t + variant)) * (0.71 + t * 0.29)
          const l = offset * w + flare + (u - 0.5) * radius * 2 * arch
          const h = depth * w * sqrt(1 - offset * offset) + arch * (fine ? 0.38 : 0.56) - 0.19 * (1 - t)
          return [x + a * l + p * h, y + b * l + q * h, z + c * l + r * h]
        },
        skin ? (_, v) => skin(row(v)) : undefined,
        fibre(variant + stride)
      )
    }
    escape(side, false)
    if (!crown && serial % 3 === 0) escape(-side, true)
  }
  return leaf
}

// Raised behind the ears and slightly lower at the nape, the continuous
// hairline supports the large sculpted strokes even from underneath.
export function cap(g: Pattern, color: number, width = 1, raise = 0) {
  g.rim = 0.83
  const rings = [
    [5, 8, 7, -6.2],
    [11, 12.4, 9, -4.5],
    [16, 12.8, 11, -2.5],
    [21, 13, 12.7, -0.9],
    [25, 12.5, 12.3, 0],
    [28, 10, 10, 0],
    [30, 7, 7, 0],
    [31, 0.05, 0.05, 0],
  ]
  g.patch(color, 40, 7, (u, v) => {
    const a = tau * u,
      cs = cos(a),
      [h, x, z, d] = rings[Math.round(v * 7)]
    const front = max(0, cs)
    const lift = (1 - v) ** 1.92 * (4.6 * (1 + cs) + 8 * front ** 0.86)
    return [sin(a) * x * width, h + lift + raise * v, z * cs + d + front * (1 - v) * 0.68]
  })
}
