import type { Bone } from 'three'
import { Pattern, ink, sides, type V } from './actors-mesh'
import type { Features } from './actors-expression'
import { glassZ } from './actors-expression'
import type { Portrait } from './actors-sculpt'

// inner and outer canthus, centre height, tilt, upper and lower arc,
// iris radius and tone, brow root, weight and lift at the arch.
const eyes: Record<number, number[]> = {
  0: [2.01, 8.72, 14.23, 1.12, 0.77, 0.71, 1.11, 0x35587d, 15.13, 0.77, 1.86],
  1: [1.8, 8.63, 14.18, 1.21, 0.42, 0.49, 0.93, 0x382334, 14.12, 1.44, 2.35],
  2: [2.1, 8.69, 14.29, 1.12, 0.84, 0.69, 1.23, 0x983554, 15.84, 0.49, 1.37],
  6: [2.11, 8.64, 14.39, 0.51, 0.65, 0.52, 1.09, 0x507be7, 15.99, 0.63, 1.41],
  7: [2.01, 8.65, 14.32, 0.67, 0.47, 0.47, 0.82, 0xd19c6e, 14.87, 1.81, 1.88],
  8: [2.18, 8.56, 14.32, 0.82, 0.824, 0.57, 1.194, 0x753f56, 15.46, 0.68, 1.64],
  9: [2.27, 8.31, 14.41, 0.63, 1.16, 0.83, 1.28, 0x398a8c, 16.28, 0.6, 1.17],
}

export function paintEyes(
  g: Pattern,
  p: Portrait,
  head: Bone,
  lid: Bone,
  pupil: Bone,
  f: Features,
  custom?: { cuts: number[]; brow: number }
) {
  const { id, man, profile } = p
  const [a, b, cy, angle, top, bottom, r, hue, root, weight, lift] = custom?.cuts ?? eyes[id]
  const iris = custom || !g.civilian ? hue : id === 1 ? 0x477487 : id === 6 ? 0x80552c : 0x3c5961
  const visor = !custom && id === 6 && !g.civilian
  const shadow = visor ? 0x1f2444 : man ? 0x662f32 : 0x973b50
  const liner = man ? 0x24101d : 0x150d23
  const brow = man
    ? id === 1
      ? 0x201624
      : 0x3c2b36
    : id === 0
    ? 0x112136
    : id === 2
    ? 0x64112b
    : id === 6
    ? 0x3c2c45
    : 0x191528
  for (const s of sides) {
    const span = b - a
    const x = (t: number) => a + t * span
    const v = (t: number) => cy + (t - 0.5) * angle
    const high = (t: number) => v(t) + top * (1 - Math.pow(Math.abs(2 * t - 1), man ? 2.75 : 2.33)) * (0.84 + 0.28 * t)
    const low = (t: number) => v(t) - bottom * (1 - Math.pow(Math.abs(2 * t - 1), 2.71)) * (1.17 - 0.33 * t)
    const z = (t: number, h: number) => {
      const k = x(t)
      if (visor) return glassZ(k) + 0.19
      const arch = 0.17 + 0.27 * 4 * t * (1 - t)
      return Math.max(profile(k, h) + 0.078, profile(k, cy) + arch, profile(k, 14) + 0.13, profile(k, 13.7) + 0.05)
    }
    const pt = (t: number, y: number, d = 0): V => [s * x(t), y, z(t, y) + d]
    const bnd = (t: number, v: number) => pt(t, high(t) + (low(t) - high(t)) * v, 0.126 - 0.106 * (v * 2 - 1) ** 2)
    g.rim = 0.024
    g.eye(iris, lid, pupil, head, bnd, s * x(man ? 0.493 : 0.484), cy + (man ? 0.37 : 0.36), r)
    // Tight dark edge of the upper eyelid, then a soft shaded crease.
    const band = (
      tone: number,
      start: number,
      end: number,
      path: (t: number) => number,
      width: (t: number) => number,
      d = 0.19
    ) => {
      g.patch(tone, 18, 1, (u, q) => {
        const t = start + u * (end - start)
        return pt(t, path(t) + width(t) * (1 - q), d)
      })
    }
    const strength = man ? 0.39 : visor ? 0.46 : 0.59
    const radius = (t: number) => 0.12 + 0.89 * Math.pow(Math.sin(Math.max(0, Math.min(1, t)) * Math.PI * 0.83), 0.73)
    band(
      visor ? 0x2d3660 : man ? 0x753735 : 0xb95565,
      0.02,
      1.054,
      (t) => high(t) - 0.065,
      (t) => (strength + 0.52) * radius(t),
      0.11
    )
    band(
      liner,
      -0.034,
      1.01,
      (t) => high(t) - 0.083,
      (t) => strength * radius(t) + 0.112
    )
    band(
      man ? 0x39212c : 0x642539,
      0.015,
      0.98,
      (t) => low(t) - 0.128,
      (t) => 0.047 + 0.15 * Math.sin(t * 2.85) ** 2
    )
    band(
      liner,
      0.615,
      1.054,
      (t) => low(t) - 0.217,
      (t) => 0.24 * Math.sin((t - 0.615) * 3.93)
    )
    band(
      liner,
      0,
      0.226,
      (t) => low(t) - 0.141,
      (t) => 0.19 * (1 - t / 0.226)
    )
    if (!man) {
      for (let i = 0; i < 3; i++) {
        const t = 0.969 - i * 0.077
        g.panel(
          liner,
          pt(t, high(t) - 0.12, 0.19),
          pt(t + 0.069, high(t) - 0.21, 0.17),
          pt(1.195 - i * 0.057, v(1) + 0.67 + 0.27 * i, 0.12),
          pt(t - 0.108, high(t) + 0.28, 0.17)
        )
      }
      band(
        visor ? 0x8284c1 : 0xffddbe,
        0.24,
        0.63,
        (t) => low(t) - 0.347,
        (t) => 0.104 * Math.sin(((t - 0.24) * Math.PI) / 0.39),
        0.104
      )
      for (let i = 0; i < 2; i++) {
        const t = 0.79 + 0.087 * i
        g.panel(liner, pt(t, low(t), 0.2), pt(t + 0.11, low(t) - 0.37, 0.17), pt(t + 0.038, low(t) + 0.05, 0.17))
      }
    }
    g.at(f.lashes, head)
    g.patch(liner, 18, 1, (u, q) => {
      const t = u * 1.04
      return pt(t, 13.87 + Math.sin(Math.PI * t) * (-0.48 + 0.38 * q) + angle * (t - 0.5), 0.26)
    })
    g.at(head)
    const trace = (
      color: number,
      start: number,
      end: number,
      y: (t: number) => number,
      strength: number,
      d = 0.061
    ) => {
      g.patch(color, 16, 1, (u, q) => {
        const t = start + (end - start) * u,
          k = x(t),
          h = y(t) + strength * (0.5 - q) * Math.sin(Math.PI * u) ** 0.55
        return [s * k, h, visor ? glassZ(k) + 0.23 : profile(k, h) + d]
      })
    }
    trace(shadow, 0.01, 0.95, (t) => high(t) + 0.73 + 0.41 * Math.sin(3 * t), man ? 0.24 : 0.144)
    trace(
      visor ? 0x383375 : man ? 0x68362d : 0xb45b57,
      0.22,
      1.072,
      (t) => low(t) - 0.63 - 0.23 * t,
      man ? 0.218 : 0.126
    )
    if (man) {
      trace(shadow, -0.014, 0.8, (t) => low(t) - 1.21, 0.126)
      trace(0x653630, 0.64, 1.17, (t) => low(0.84) + (t - 0.96) * 1.12 - 0.68, 0.224)
    }
    const ix = s < 0 ? 0 : 1
    g.at(f.brows[ix], head)
    const pencil = (u: number, q: number, d: number): V => {
      const k = (man ? 0.61 : 1.04) + (man ? 9.47 : 8.88) * u
      const bend = lift * (u / 0.79) ** 1.11
      const outer = lift * (1 - 0.41 * ((u - 0.79) / 0.32) ** 1.39)
      const y = root + (u > 0.79 ? outer : bend) + weight * (0.5 - q) * Math.pow(Math.sin(Math.PI * u), 0.47)
      const deep = visor ? glassZ(k) : Math.max(profile(k, y), profile(k, y - 0.83), profile(k, y + 0.63))
      return [s * k, y, deep + d]
    }
    g.patch(custom?.brow ?? brow, 20, 2, (u, q) => pencil(u, q, 0.226))
    if (man) {
      g.patch(ink, 15, 1, (u, q) => pencil(0.06 + u * 0.88, 0.79 + 0.23 * q, 0.283))
      for (let i = 0; i < 14; i++) {
        const t = 0.032 + i * (id === 7 ? 0.057 : 0.037)
        g.panel(
          custom?.brow ?? brow,
          pencil(t, 1, 0.26),
          pencil(t + 0.04, 0.68, 0.26),
          pencil(t + 0.014, (id === 7 ? -0.25 : -0.09) - 0.17 * Math.sin(i * 1.67), 0.31)
        )
      }
    }
    g.at(head)
  }
}
