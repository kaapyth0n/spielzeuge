import type { Bone } from 'three'
import { shades, whiskers, type Features } from './actors-expression'
import { Pattern, pearl, sides, silver, tau, type V } from './actors-mesh'
import { finishFace } from './actors-ink'
import { paintEyes } from './actors-eyes'
import { skull, sculpt, bell, type Portrait } from './actors-sculpt'

// Form a continuous lip roll instead of a decal. Upper and lower rims
// meet exactly when silent. The mouth cavity, teeth and tongue have zero
// area then, and open with the same weights that drive the lips.
export function smile(
  g: Pattern,
  p: Portrait,
  head: Bone,
  f: Features,
  paint: number | { lip: number; rouge: number; fullness: number; arc: number; skin: number }
) {
  const { id, shape, man, profile } = p
  const { upper, lower, corners } = f
  const style = typeof paint === 'number' ? undefined : paint
  const male = id === 1,
    alloy = !style && id === 7,
    sol = id === 6
  const skin = typeof paint === 'number' ? paint : paint.skin
  const top =
    style?.lip ??
    (man ? 0x894435 : sol ? 0x994450 : id === 2 ? 0xb72248 : id === 9 ? 0xa64a52 : id === 8 ? 0x972d4b : 0xaf2730)
  const bottom =
    style?.rouge ??
    (man ? 0xb96a53 : sol ? 0xe87785 : id === 2 ? 0xf6486a : id === 9 ? 0xeb7871 : id === 8 ? 0xe1546e : 0xf54743)
  const rest = shape.lip,
    width = shape.mouth
  const size =
    style?.fullness ?? (man ? 0.798 : sol ? 1.27 : id === 2 ? 0.94 : id === 9 ? 0.923 : id === 8 ? 1.045 : 1.074)
  const bias = man ? 0.278 : 0.358
  const jawShare = alloy ? 0.153 : 0.537
  const bowl = (u: number) => {
    const t = u * 2 - 1,
      k = Math.abs(t),
      x = width * t
    const weight = 1 - k ** (man ? 2.45 : 1.96)
    const cupid = (man ? 0.44 : 0.51) + 0.151 * bell((k - 0.303) / 0.24)
    const slope =
      style?.arc ??
      (male
        ? -0.397
        : alloy
        ? -0.32
        : id === 2
        ? 0.133 + 0.181 * t
        : sol
        ? -0.167
        : id === 9
        ? 0.069
        : id === 8
        ? 0.012
        : -0.049)
    const shallow = (man ? -0.054 : 0.039) * bell((k - 0.312) / 0.277)
    const seam = rest + slope * k ** 1.78 + shallow
    const lipline = alloy ? 14.16 - 0.24 * k * k : profile(x, seam)
    const anchor = (alloy ? 0.158 : 0.087) + lipline
    return { x, weight, seam, anchor, top: weight * size * cupid, base: weight * size * (man ? 0.66 : 0.739) }
  }
  const layer = (u: number, height: number, depth: number): V => {
    const lip = bowl(u)
    const y = lip.seam + height * (height > 0 ? lip.top : lip.base)
    // At full opening the base of the lower lip must roll back into the
    // labiomental fold instead of stretching out horizontally from the chin.
    const inset = height < 0 && !alloy ? (profile(lip.x, y) - profile(lip.x, lip.seam)) * height * height : 0
    return [lip.x, y, lip.anchor + lip.weight * depth * bias + inset]
  }
  const weight = (u: number, how: number): [Bone, number][] => {
    const t = u * 2 - 1
    const k = Math.abs(t) ** 2.12
    return [
      [upper, (1 - how) * (1 - k)],
      [lower, how * (1 - k) * (1 - jawShare)],
      [corners[t < 0 ? 0 : 1], k],
      [f.jaw, how * (1 - k) * jawShare],
    ]
  }
  g.at(head)
  // Narrow blend into the skin. This strip follows the mouth at the inner
  // edge, the rotating jaw or the immobile philtrum at the outer edge.
  if (!alloy) {
    g.rim = man ? -2.11 : -1.11
    for (const high of [true, false]) {
      const join = (u: number, v: number): V => {
        const [x, y, z] = layer(u, high ? 1 : -1, high ? 0.32 : 0.197)
        const k = u * 2 - 1
        const flare = x + 0.388 * k * v
        const d = high ? 0.417 : -0.847
        const h = y + v * d * (1 - k * k * 0.774)
        return [flare, h, z + (profile(flare, h) - 0.208 - z) * v]
      }
      g.patch(skin, 24, 2, join, (u, v) => {
        const how = Math.abs(u * 2 - 1) ** 2.12
        const [x, y, z] = join(u, v)
        const jaw = p.hinge(x, y, z)
        const roll = high ? 0 : jawShare * (1 - how) * (1 - v)
        return [
          [high ? upper : lower, (1 - how) * (1 - v) - roll],
          [corners[u < 0.5 ? 0 : 1], how * (1 - v)],
          [head, v * (1 - jaw)],
          [f.jaw, v * jaw + roll],
        ]
      })
    }
  }
  g.rim = 0.024
  const strip = (
    color: number,
    a: number,
    b: number,
    z0: number,
    z1: number,
    low: number,
    high = low,
    start = 0,
    end = 1
  ) => {
    const t = (u: number) => start + u * (end - start)
    g.patch(
      color,
      end - start < 0.51 ? 10 : 24,
      1,
      (u, v) => layer(t(u), a + (b - a) * v, z0 + (z1 - z0) * v),
      (u, v) => weight(t(u), low + v * (high - low))
    )
  }
  strip(top, 1, 0.339, 0.32, 0.91, 0)
  strip(man ? 0x6d3328 : sol ? 0x91304a : 0x9f2238, 0.339, 0.127, 0.91, 0.93, 0)
  strip(man ? 0x40202a : 0x62182d, 0.127, 0, 0.93, 0.22, 0)
  strip(0x270e22, 0, 0, 0.22, 0.234, 0, 1)
  strip(0x1a0a17, 0, 0, 0.246, 0.263, 0, 0.449, 0.061, 0.939)
  strip(0xd6acaf, 0, 0, 0.302, 0.318, 0.057, 0.306, 0.149, 0.851)
  strip(0xfff0e2, 0, 0, 0.323, 0.33, 0.107, 0.253, 0.227, 0.773)
  strip(0x9c354e, 0, 0, 0.327, 0.308, 0.753, 0.994, 0.176, 0.824)
  strip(man ? 0x5d2830 : 0x882b40, 0, -0.139, 0.234, 0.868, 1)
  strip(bottom, -0.139, -0.573, 0.868, 1, 1)
  strip(bottom, -0.573, -0.886, 1, 0.664, 1)
  strip(man ? 0x884234 : sol ? 0xa14d54 : 0xbf4543, -0.886, -1, 0.664, 0.197, 1)
  // Tapered broken highlights stay attached to the round part of the lip
  // when it stretches sideways on a vowel or smiles unevenly.
  if (!man) {
    function light(center: number, length: number, radius: number, paint: number) {
      const t = (u: number) => center + length * (2 * u - 1)
      g.patch(
        paint,
        9,
        1,
        (u, v) =>
          layer(t(u), -0.391 + 0.049 * u + radius * (0.5 - v) * Math.sin(Math.PI * u) ** 0.47, 1.016 + 0.014 * (1 - v)),
        (u) => weight(t(u), 1)
      )
    }
    light(0.405, 0.094, 0.185, sol ? 0xffc7bd : 0xffae9d)
    light(0.423, 0.054, 0.119, pearl)
    light(0.524, 0.024, 0.12, 0xffdbca)
    light(0.642, 0.033, 0.077, 0xff998b)
  }
}

// A rolled rim around a recessed concha. Tilt the aperture forward, flare
// the upper edge and bevel the lobe so the jewellery rests on the skin.
function pinna(g: Pattern, p: Portrait, s: number, skin: number, shade: number) {
  const edge = p.shape.cheek + 0.64
  const side = (u: number, v: number, d: number): V => [
    s * (edge + 0.191 + 0.575 * u + 0.138 * v + 0.812 * d),
    11.69 + v,
    1.197 - 0.82 * u + 0.049 * v + 0.577 * d,
  ]
  const rim = (theta: number, r = 1, depth = 0.781) => {
    const y = Math.cos(theta)
    return side(1.953 * Math.sin(theta) * r * (0.884 + 0.148 * y), 3.459 * y * r, depth)
  }
  g.rim = 0.037
  // Back shell, rolled lip, then the shadowed interior and antihelix.
  g.patch(skin, 24, 5, (u, v) => rim(tau * u, Math.sin(v * 1.94), -0.14 - 1.09 * Math.cos(v * 1.94)))
  const section = (paint: number, a: number, b: number, z0: number, z1: number) => {
    g.patch(paint, 24, 1, (u, v) => rim(tau * u, a + (b - a) * v, z0 + (z1 - z0) * v))
  }
  section(skin, Math.sin(1.94), 0.843, -0.14 - 1.09 * Math.cos(1.94), 0.842)
  section(skin, 0.843, 0.732, 0.842, 0.933)
  section(shade, 0.732, 0.667, 0.933, 0.521)
  section(shade, 0.667, 0.402, 0.521, 0.391)
  const rose = p.id === 6 ? 0x672b27 : p.man ? 0x844039 : 0xb64949
  const light = p.id === 6 ? 0xd37f65 : p.man ? 0xe5916f : 0xffba97
  section(rose, 0.402, 0, 0.391, 0.36)
  const n: V = [s, 0, 0.718]
  const stroke = (color: number, points: V[], sizes: number[]) => g.line(color, points, sizes, n, 0.721, 5)
  stroke(
    skin,
    [
      side(-0.788, 1.34, 0.83),
      side(0.091, 1.67, 0.898),
      side(0.81, 1.08, 0.867),
      side(0.89, 0.397, 0.91),
      side(0.551, -0.411, 0.84),
      side(0.256, -0.881, 0.753),
      side(0.428, -1.69, 0.781),
    ],
    [0.028, 0.187, 0.219, 0.292, 0.239, 0.136, 0.027]
  )
  stroke(
    light,
    [side(0.076, 2.1, 0.814), side(0.182, 1.34, 0.904), side(0.691, 0.519, 1.018), side(0.778, -0.31, 0.886)],
    [0.014, 0.197, 0.133, 0.037]
  )
  stroke(
    rose,
    [side(-0.689, 1.19, 0.829), side(-0.219, 0.624, 0.631), side(-0.111, 0.087, 0.711), side(-0.677, -0.691, 0.754)],
    [0.024, 0.133, 0.269, 0.111]
  )
  stroke(
    skin,
    [side(-1.165, 0.643, 0.369), side(-0.887, -0.202, 0.871), side(-1.031, -1.47, 0.468)],
    [0.086, 0.375, 0.067]
  )
  stroke(
    light,
    Array.from({ length: 10 }, (_, i) => rim(i * 0.24 - 1.074, 0.832, 0.934)),
    [0.009, 0.095, 0.152, 0.181, 0.122, 0.114, 0.103, 0.069, 0.031, 0.011]
  )
  g.gem(skin, side(-0.117, -2.324, 0.286), 0.987, 1.224, 0.944, 8)
  if (p.id === 2 || p.id === 9)
    for (let k = 0; k < (p.id === 2 ? 3 : 1); k++) {
      const angle = 0.776 + 0.316 * k
      const a = Array.from({ length: 10 }, (_, i) =>
        rim(angle, 0.864 + 0.223 * Math.cos(0.449 * i), 0.609 + 0.612 * Math.sin(0.449 * i))
      )
      g.rim = 1.167
      g.line(p.id === 2 ? silver : 0xffca73, a, 0.127, n, 0.83, 6)
      g.gem(pearl, a[3], 0.159, 0.103, 0.103, 6)
    }
  g.rim = 0.05
}

function cartilage(g: Pattern, p: Portrait, head: Bone, f: Features, skin: number, shade: number, glow: number) {
  const { point, id, man, shape } = p
  for (const s of sides) {
    const edge = shape.cheek + 0.64
    pinna(g, p, s, skin, shade)
    if (!man && id !== 9) {
      g.at(f.earrings[s < 0 ? 0 : 1], head)
      const loop: V[] = []
      const curve = (x: number) => (id === 8 ? Math.sign(x) * Math.abs(x) ** 0.289 : x)
      for (let j = 0; j <= 32; j++) {
        const a = (tau * j) / 32
        const local = (id === 8 ? 0.568 : 1) * curve(Math.sin(a))
        loop.push([s * (edge + 0.29 + local * 1.41), 5.53 + 3.26 * curve(Math.cos(a)), 1.81 + 1.34 * local])
      }
      g.rim = 1.5
      g.line(silver, loop, 0.188, [0, 0, 1], 0.91, 7)
      g.line(pearl, loop.slice(6, 14), 0.195, [0, 0, 1], 0.95, 6)
      if (id === 2 && s === 1) {
        const small = loop.map(([x, y, z]): V => [x - 0.242, 8.692 + (y - 8.8) * 0.711, z + 0.349])
        g.line(silver, small, 0.116, [0, 0, 1], 0.86, 5)
      }
      g.gem(glow, [s * (edge + 0.36), 8.99, 1.95], 0.431)
      g.at(head)
      g.rim = 0.05
    }
    // A small wing, reflected edge and the silhouette of the nostril.
    const tip = shape.tip,
      n = shape.bridge
    const mark = (x: number, y: number, d = 0.08) => point(s * x, tip + y, d)
    g.patch(man ? 0x572635 : 0x823234, 10, 1, (u, v) => {
      const k = n * (0.347 + u * 0.631)
      return mark(k, -0.91 + 0.32 * u + (0.18 - 0.29 * v) * Math.sin(Math.PI * u), 0.106)
    })
    if (man)
      g.patch(shade, 8, 1, (u, v) =>
        mark(n * (0.82 + 0.191 * Math.sin(Math.PI * u)) + 0.17 * v * Math.sin(Math.PI * u), -0.74 + 0.88 * u, 0.11)
      )
  }
  g.patch(man ? 0xdf8c65 : 0xffdbc0, 10, 2, (u, v) =>
    point(-0.49 + 0.617 * u, shape.tip + 0.012 + 0.232 * Math.sin(u * Math.PI) * (1.12 - v), 0.117)
  )
}

export function portrait(
  g: Pattern,
  id: number,
  head: Bone,
  lids: Bone,
  pupils: Bone,
  features: Features,
  tones: number[]
) {
  const p = sculpt(id)
  skull(g, p, tones[0], head, features)
  cartilage(g, p, head, features, tones[0], tones[1], tones[6])
  finishFace(g, p, head, features)
  smile(g, p, head, features, tones[0])
  if (id === 7) whiskers(g, features, head)
  g.at(head)
  if (!g.civilian && (id === 6 || id === 8)) shades(g, id)
  paintEyes(g, p, head, lids, pupils, features)
}
