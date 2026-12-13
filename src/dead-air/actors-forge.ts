import type { Bone } from 'three'
import { Pattern, tau, type V, type Band } from './actors-mesh'

// Enamel in three value groups: a nearly black gasket, the field, then a
// bevel narrow enough to read as hard metal even across the 54px/m arcade.
export const red = 0xda1635,
  claret = 0x791327,
  hot = 0xff4c46,
  violet = 0x6944bf,
  grape = 0x312056,
  iris = 0xb69aff,
  copper = 0xb3572d,
  umber = 0x532337,
  brass = 0xf5ab39,
  lemon = 0xffe890,
  amber = 0xff7121,
  ruby = 0xad1522,
  scarlet = 0xe53120,
  pearl = 0xffe9cf,
  bone = 0xf7cb96,
  ivory = 0xb9906a,
  voidInk = 0x100d22,
  tar = 0x211c33,
  gun = 0x353048,
  plate = 0x4c475d,
  edge = 0x716d83,
  alloy = 0xaea5b6,
  cyan = 0x55fffc,
  ice = 0xbeffff,
  ultra = 0x34829e

export const { sin, cos, min, max, abs } = Math
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (a: number) => max(0, min(1, a))
const pow = (v: number, e: number) => Math.sign(v) * abs(v) ** e
export type Skin = (pos: V) => [Bone, number][]
export type BandPoint = (u: number, v: number, pad?: number) => V
export type BandRows = [Band, Band, ...Band[]]
export type Axis = 'front' | 'back' | 'left' | 'right' | 'up'
export const side = (s: number): Axis => (s < 0 ? 'left' : 'right')

export function forge(g: Pattern, compact: boolean) {
  const n = (count: number) => (compact ? max(3, Math.floor(count * 0.56)) : count)
  function patch(tone: number, a: number, b: number, fn: (u: number, v: number) => V, skin?: Skin) {
    g.patch(tone, a, b, fn, skin ? (u, v) => skin(fn(u, v)) : undefined)
  }
  // Sections run from the top of the garment downward. Overlays, welt
  // seams and the cloth below use exactly the same fit and skin weights.
  function section(color: number, rows: BandRows, flat = 1, count = 20, skin?: Skin) {
    const end = rows.length - 1
    const at: BandPoint = (u, v, pad = 0) => {
      const i = max(0, min(end - 1, Math.floor(v))),
        t = v - i
      const read = (k: number) => mix(rows[i][k] ?? 0, rows[i + 1][k] ?? 0, t)
      return [
        read(4) + (read(1) + pad) * pow(sin(u * tau), flat),
        read(0),
        read(3) + (read(2) + pad) * pow(cos(u * tau), flat),
      ]
    }
    function band(
      tone: number,
      v: number,
      w: number,
      pad = 0.18,
      u = 0,
      l = 1,
      across = n(count),
      down = max(1, Math.ceil(w - v))
    ) {
      patch(tone, across, down, (a, b) => at(u + l * a, mix(v, w, b), pad), skin)
    }
    band(color, 0, end, 0)
    return { at, band }
  }
  function box(tone: number, [x, y, z]: V, a: number, b: number, c: number, bevel = 0.37) {
    const k = min(bevel, a * 0.69, b * 0.6, c * 0.69)
    const sections: Band[] = [
      [y - b, a - k, c - k, z, x],
      [y - b + k, a, c, z, x],
      [y + b - k, a, c, z, x],
      [y + b, a - k, c - k, z, x],
    ]
    if (compact) sections.splice(0, 4, [y - b, a, c, z, x], [y + b, a, c, z, x])
    g.loft(tone, sections, compact ? 8 : 12, 0.26)
  }
  function line(
    tone: number,
    path: V[],
    thickness: number | number[],
    normal: V = [0, 0, 1],
    depth = 1,
    round = false
  ) {
    if (round && !compact && Array.isArray(thickness)) g.lock(tone, path, thickness, normal, depth)
    else g.line(tone, path, thickness, normal, depth, compact ? 3 : 6)
  }
  // A milled or painted silhouette turned into an actual slab. The return
  // edge and the reverse remain visible after a facing change.
  function slab(color: number, shadow: number, path: V[], depth: V) {
    const back = path.map(([x, y, z]): V => [x + depth[0], y + depth[1], z + depth[2]])
    g.panel(color, ...path)
    if (!compact) g.panel(shadow, ...back)
    for (let i = 0; i < path.length; i++) {
      const j = (i + 1) % path.length
      g.panel(shadow, path[i], path[j], back[j], back[i])
    }
  }
  // The front plane can sit on a cheek or on the side of a forearm.
  // All radial measurements are local to the same bearing centre.
  function disc(origin: V, axis: Axis, r: number, steps = 22) {
    const [x, y, z] = origin
    const at = (a: number, radius: number, offset: number): V => {
      const u = sin(a) * radius * r,
        v = cos(a) * radius * r
      if (axis === 'front') return [x + u, y + v, z + offset]
      if (axis === 'back') return [x - u, y + v, z - offset]
      if (axis === 'up') return [x + u, y + offset, z + v]
      const s = axis === 'left' ? -1 : 1
      return [x + s * offset, y + v, z - s * u]
    }
    function ring(
      color: number,
      a: number,
      b: number,
      z0: number,
      z1 = z0,
      start = 0,
      len = tau,
      segs = max(2, Math.ceil(n(steps) * abs(len / tau)))
    ) {
      g.patch(color, segs, 1, (u, v) => at(start + u * len, mix(a, b, v), mix(z0, z1, v)))
    }
    return { ring, at }
  }
  function stud(pt: V, axis: Axis, r: number, tone = alloy) {
    if (compact) return
    const { ring } = disc(pt, axis, r, 7)
    ring(voidInk, 1.36, 1.14, -0.146, 0.046)
    ring(tone, 1, 0, 0.074, 0.134)
    ring(gun, 0.41, 0.01, 0.137, 0.139)
  }
  return { g, compact, n, patch, section, box, line, slab, disc, stud }
}
export type Forge = ReturnType<typeof forge>
