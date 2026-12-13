import type { Bone } from 'three'
import { shades, whiskers, type Features } from './actors-expression'
import { Pattern, pearl, sides, silver, tau, type V } from './actors-mesh'
import { finishFace } from './actors-ink'
import { paintEyes } from './actors-eyes'
import { skull, sculpt, bell, type Portrait } from './actors-sculpt'

export function smile(
  g: Pattern,
  p: Portrait,
  head: Bone,
  f: Features,
  style?: { lip: number; rouge: number; fullness: number; arc: number; skin: number }
) {
  const { id, shape, man, profile } = p
  const { upper, lower, corners } = f
  const rus = id === 1,
    alloy = !style && id === 7,
    sol = id === 6
  const top = style ? style.lip : man ? 0x673130 : sol ? 0x722637 : id === 2 ? 0xa00031 : id === 9 ? 0x813043 : 0x8e112d
  const bottom = style
    ? style.rouge
    : man
    ? 0x9b543e
    : sol
    ? 0xbc5167
    : id === 2
    ? 0xe72a52
    : id === 9
    ? 0xcd5365
    : 0xcf2341
  const width = shape.mouth,
    rest = shape.lip
  const v = style ? style.fullness : man ? 0.61 : sol ? 1.34 : id === 2 ? 1.17 : id === 9 ? 0.87 : 1.28
  const point = (u: number, level: number, pad: number): V => {
    const t = 2 * u - 1,
      x = t * width,
      l = Math.abs(t),
      c = 1 - l ** 1.87
    const cupid = 0.52 + 0.19 * bell((l - 0.32) / 0.21)
    const arc = style ? style.arc : rus ? -0.91 : id === 2 ? 0.042 + 0.16 * t : sol ? -0.36 : id === 9 ? 0.087 : -0.21
    const bow = (man ? -0.035 : 0.056) * bell((l - 0.31) / 0.24)
    const line = rest + arc * l ** 1.6 + bow
    const h =
      level < 0
        ? line - level * cupid * c * v
        : level > 1
        ? line - (level - 1) * 0.84 * c * v
        : line + (0.5 - level) * 0.093 * c
    const z = (alloy ? 14.23 : profile(x, rest)) + (style ? 0.137 : 0.18) + c * (pad * (man ? 0.79 : 1))
    return [x, h, z]
  }
  function fill(
    color: number,
    y0: number,
    y1: number,
    z0: number,
    z1: number,
    lo: number,
    hi: number,
    start = 0,
    end = 1
  ) {
    const t = (u: number) => start + u * (end - start)
    g.patch(
      color,
      20,
      1,
      (u, q) => point(t(u), y0 + q * (y1 - y0), z0 + q * (z1 - z0)),
      (u, q) => {
        const x = t(u) * 2 - 1,
          at = Math.abs(x) ** 1.92,
          towards = lo + q * (hi - lo)
        return [
          [upper, (1 - towards) * (1 - at)],
          [lower, towards * (1 - at)],
          [corners[x < 0 ? 0 : 1], at],
        ]
      }
    )
  }
  g.at(head)
  if (style) {
    // At a grazing camera angle the outside lip must meet the moving
    // surface of the face, including during wide O and A shapes.
    g.rim = man ? -2 : -1
    for (const high of [false, true]) {
      const join = (u: number, v: number): V => {
        const [x, y, z] = point(u, high ? -1.03 : 2.1, high ? -0.087 : 0.015)
        const height = y + (high ? 0.45 : -0.59) * Math.sin(Math.PI * u)
        return [x, y + (height - y) * v, z + (profile(x, height) - 0.14 - z) * v]
      }
      g.patch(style.skin, 20, 2, join, (u, v) => {
        const how = Math.abs(u * 2 - 1) ** 1.92
        return [
          [high ? upper : lower, (1 - how) * (1 - v)],
          [corners[u < 0.5 ? 0 : 1], how * (1 - v)],
          [high ? head : f.jaw, v],
        ]
      })
    }
  }
  g.rim = 0.024
  fill(top, -1.03, -0.21, -0.087, 0.31, 0, 0)
  fill(0x390e21, -0.21, 0, 0.31, 0.397, 0, 0)
  fill(0x351326, 0, 1, 0.354, 0.386, 0, 1)
  fill(0x180f1a, 0, 0.24, 0.362, 0.412, 0, 0.24, 0.038, 0.962)
  fill(0xedccc0, 0.072, 0.296, 0.414, 0.43, 0.072, 0.296, 0.112, 0.888)
  fill(0xffefe3, 0.143, 0.274, 0.434, 0.44, 0.143, 0.274, 0.17, 0.81)
  fill(0xad4959, 0.75, 0.98, 0.437, 0.427, 0.75, 0.98, 0.21, 0.79)
  fill(man ? 0x602630 : 0x7d1436, 1, 1.14, 0.431, 0.44, 1, 1)
  fill(bottom, 1.14, 1.63, 0.44, 0.48, 1, 1)
  fill(bottom, 1.63, 2.1, 0.48, 0.015, 1, 1)
  if (!man) {
    fill(sol ? 0xffafb8 : 0xff9fa9, 1.39, 1.61, 0.511, 0.521, 1, 1, 0.304, 0.54)
    fill(pearl, 1.41, 1.53, 0.527, 0.529, 1, 1, 0.365, 0.458)
    fill(0xffc7ca, 1.48, 1.56, 0.54, 0.544, 1, 1, 0.572, 0.639)
  }
}

function cartilage(g: Pattern, p: Portrait, head: Bone, f: Features, skin: number, shade: number, glow: number) {
  const { point, id, man, shape } = p
  for (const s of sides) {
    const edge = shape.cheek + 0.64
    g.gem(skin, [s * edge, 11.31, 0.8], 1.61, 3.54, 2.36, 12)
    g.gem(shade, [s * (edge + 0.51), 11.35, 1.34], 1.21, 2.62, 1.86)
    g.gem(man ? 0x733738 : 0x9e3f40, [s * (edge + 0.89), 11.24, 1.73], 0.89, 1.84, 1.33)
    const helix: V[] = []
    for (let i = 0; i < 12; i++) {
      const a = (i / 11) * 4.6 - 0.81
      helix.push([s * (edge + 1.06 * Math.cos(a)), 11.39 + Math.cos(a) * 2.52, 1.4 + 1.79 * Math.sin(a)])
    }
    g.line(skin, helix, 0.29, [1, 0, 0], 0.89)
    if (!man && id !== 9) {
      g.at(f.earrings[s < 0 ? 0 : 1], head)
      const loop: V[] = []
      for (let j = 0; j <= 25; j++) {
        const a = (tau * j) / 25
        const local = (id === 8 ? 0.83 : 1) * Math.sin(a)
        loop.push([s * (edge + 0.29 + local * 1.41), 5.53 + 3.26 * Math.cos(a), 1.81 + 1.34 * local])
      }
      g.rim = 1.5
      g.line(silver, loop, 0.188, [0, 0, 1], 0.91, 7)
      g.line(pearl, loop.slice(5, 14), 0.195, [0, 0, 1], 0.95, 6)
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
  smile(g, p, head, features)
  if (id === 7) whiskers(g, features, head)
  g.at(head)
  if (!g.civilian && (id === 6 || id === 8)) shades(g, id)
  paintEyes(g, p, head, lids, pupils, features)
}
