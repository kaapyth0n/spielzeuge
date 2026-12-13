import type { Bone } from 'three'
import { Pattern, ink, sides, type V } from './actors-mesh'
import type { Features } from './actors-expression'
import { glassZ } from './actors-expression'
import type { Portrait } from './actors-sculpt'

// inner and outer canthus, centre height, tilt, upper and lower arc,
// iris radius and tone, brow root, weight and lift at the arch.
const eyes: Record<number, number[]> = {
  0: [2.1, 8.74, 14.26, 0.85, 1.143, 0.931, 1.363, 0x247bb1, 16.56, 0.649, 1.392],
  1: [2.08, 8.27, 14.23, 0.84, 0.739, 0.636, 1.034, 0xa65528, 15.51, 1.301, 1.69],
  2: [2.03, 8.68, 14.28, 1.315, 1.087, 0.873, 1.371, 0xb1256f, 16.31, 0.56, 1.593],
  6: [2.21, 8.58, 14.42, 0.435, 0.91, 0.77, 1.178, 0x4c79e9, 16.37, 0.57, 1.29],
  7: [2.22, 8.43, 14.28, 0.436, 0.649, 0.63, 0.948, 0xb87e38, 15.76, 1.59, 1.73],
  8: [2.24, 8.42, 14.23, 0.705, 1.21, 0.967, 1.393, 0x9e4460, 16.28, 0.68, 1.74],
  9: [2.28, 8.43, 14.29, 0.34, 1.249, 1.008, 1.391, 0x338887, 16.31, 0.56, 1.26],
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
    const high = (t: number) => v(t) + top * (1 - Math.pow(Math.abs(2 * t - 1), man ? 2.51 : 2.17)) * (0.915 + 0.17 * t)
    const low = (t: number) => v(t) - bottom * (1 - Math.pow(Math.abs(2 * t - 1), 2.243)) * (1.092 - 0.184 * t)
    const z = (t: number, h: number) => {
      const k = x(t)
      if (visor) return glassZ(k) + 0.19
      const arch = 0.093 + 0.269 * 4 * t * (1 - t)
      return Math.max(profile(k, h) + 0.067, profile(k, cy) + arch, profile(k, 14) + 0.11, profile(k, 13.53) + 0.032)
    }
    const pt = (t: number, y: number, d = 0): V => [s * x(t), y, z(t, y) + d]
    const bnd = (t: number, v: number) => pt(t, high(t) + (low(t) - high(t)) * v, 0.093 - 0.073 * (v * 2 - 1) ** 2)
    g.rim = 0.024
    g.eye(iris, lid, pupil, head, bnd, s * x(man ? 0.49 : 0.477), cy + (man ? 0.13 : 0.156), r)
    // Every ribbon keeps a narrow ink margin on the *closed* curve too.
    // The wing tapers into the corners and carries its short lashes down
    // with the lid, instead of cross-fading to a separate fixed line.
    const band = (
      tone: number,
      start: number,
      end: number,
      path: (t: number) => number,
      width: (t: number) => number,
      offset: (t: number, q: number) => number,
      d = 0.159
    ) => {
      const t = (u: number) => start + u * (end - start)
      g.patch(
        tone,
        end - start < 0.31 ? 7 : 22,
        1,
        (u, q) => pt(t(u), path(t(u)) + width(t(u)) * (1 - q), d),
        undefined,
        (u, q) => [-1, offset(t(u), q)]
      )
    }
    const strength = man ? 0.294 : visor ? 0.379 : id === 2 ? 0.544 : 0.489
    const radius = (t: number) => Math.pow(Math.max(0, Math.sin(Math.max(0, Math.min(1, t)) * Math.PI * 0.874)), 0.74)
    const close = (t: number, q: number) => (strength * 0.845 * radius(t) + 0.043) * (0.82 - q)
    const wing = (t: number) => Math.max(0, t - 0.86)
    band(
      visor ? 0x49477d : man ? 0x88473f : id === 9 ? 0xad5652 : id === 2 ? 0xa14061 : 0xb3485c,
      0.026,
      1.005,
      (t) => high(t) - 0.05,
      (t) => (strength + (man ? 0.31 : 0.37)) * radius(t),
      (t, q) => close(t, q) + 0.226 * radius(t) * (1 - q),
      0.09
    )
    band(
      liner,
      -0.018,
      1.076,
      (t) => high(Math.min(1, t)) - 0.081 + 0.67 * wing(t),
      (t) => (strength * radius(t) + 0.083) * (t > 1 ? (1.076 - t) / 0.076 : 1),
      close,
      0.168
    )
    band(
      man ? 0x461e2b : 0x803046,
      0.012,
      1.016,
      (t) => low(t) - 0.121,
      (t) => 0.053 + 0.114 * Math.sin(t * 2.85) ** 2,
      (t, q) => radius(t) * (-0.077 - 0.044 * q),
      0.131
    )
    band(
      liner,
      0.658,
      1.024,
      (t) => low(t) - 0.142,
      (t) => 0.193 * Math.sin((t - 0.658) * 4.34),
      (t, q) => -0.067 * radius(t) - 0.041 * q,
      0.174
    )
    band(
      liner,
      -0.012,
      0.21,
      (t) => low(t) - 0.143,
      (t) => 0.197 * (1 - t / 0.21),
      (_, q) => -0.067 * q,
      0.174
    )
    if (!man) {
      const offset = visor ? 0.83 : id === 9 ? 0.91 : 1
      for (let j = 0; j < 4; j++) {
        const start = 0.952 - j * 0.065
        const base = high(start)
        const height = v(1) + (0.57 + j * 0.302) * offset
        const length = (0.244 - j * 0.021) * offset
        const wing = (u: number, v: number) => {
          const w = (1 - u) * (0.122 - 0.018 * j)
          const t = start + length * u - w * v
          const y =
            base + (height - base) * u + (1 - u) * (0.086 + 0.34 * v) + 0.31 * Math.sin(Math.PI * u) * (0.61 + v * 0.39)
          return pt(t, y, 0.197 + u * 0.092)
        }
        g.patch(liner, 6, 1, wing, undefined, (u, q) => [-1, (0.075 + q * 0.187) * (1 - u) + u * (0.21 - j * 0.104)])
      }
      band(
        visor ? 0xc6dbef : 0xffdfcb,
        0.197,
        0.628,
        (t) => low(t) - 0.213,
        (t) => 0.112 * Math.sin(((t - 0.197) * Math.PI) / 0.431),
        (t, q) => close(t, q) * 0.04,
        0.103
      )
      for (let i = 0; i < 3; i++) {
        const t = 0.744 + 0.078 * i
        g.patch(
          liner,
          4,
          1,
          (u, q) => pt(t + u * 0.087 + 0.041 * q * (1 - u), low(t) - u * (0.395 + 0.028 * i) - 0.021, 0.18),
          undefined,
          (u, q) => [-1, -0.081 - u * 0.126 - 0.043 * q]
        )
      }
    }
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
    trace(shadow, 0.01, 0.95, (t) => high(t) + 0.67 + 0.361 * Math.sin(3 * t), man ? 0.171 : 0.111)
    trace(
      visor ? 0x383375 : man ? 0x68362d : 0xb45b57,
      0.22,
      1.072,
      (t) => low(t) - 0.63 - 0.23 * t,
      man ? 0.169 : 0.096
    )
    if (man) {
      trace(shadow, -0.014, 0.8, (t) => low(t) - 1.21, 0.126)
      trace(0x653630, 0.64, 1.17, (t) => low(0.84) + (t - 0.96) * 1.12 - 0.68, 0.224)
    }
    const ix = s < 0 ? 0 : 1
    g.at(f.brows[ix], head)
    const pencil = (u: number, q: number, d: number): V => {
      const k = (man ? 0.959 : 1.29) + (man ? 9.134 : 8.67) * u
      const bend = lift * Math.sin((u / 0.79) * 1.493) ** (man ? 1.23 : 1.682)
      const outer = lift * (1 - 0.421 * ((u - 0.79) / 0.211) ** 1.19)
      const y =
        root +
        (u > 0.79 ? outer : bend) +
        weight * (0.5 - q) * Math.pow(Math.sin(Math.PI * u), 0.411) * (1.29 - 0.64 * u)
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
          pencil(t + 0.014, (id === 7 ? -0.07 : -0.014) - 0.089 * Math.sin(i * 1.67), 0.31)
        )
      }
    }
    g.at(head)
  }
}
