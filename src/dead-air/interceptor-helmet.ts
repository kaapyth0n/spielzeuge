import { emblem } from './interceptor-enamel'
import {
  Panels,
  type Paint,
  type V,
  glass,
  glow,
  carbon,
  ink,
  chrome,
  metal,
  steel,
  sides,
  mix,
} from './interceptor-mesh'
import type { Plan } from './interceptor-shell'

// The same shell is held by the pilot during inspection and worn at speed.
// These colours belong to the driver, independent of the seat's team colour.
export function visorSuit(id: number) {
  const enamel: Paint = [[0xe82142, 0x195088, 0x702c9f, 0x5331b0, 0xbe3717, 0x211933][id], 2]
  const signal: Paint = [[0xffcc98, 0xffac41, 0xa5ffdf, 0xe2cfff, 0xffc777, 0xb7ff53][id], 2]
  const beam = glow([0x36f8fe, 0xff7416, 0xff459b, 0xb580ff, 0xff512d, 0xbcff53][id])
  return { enamel, signal, beam }
}

export function crashHelmet(g: Panels, p: Plan, x: number, y: number, z: number, pit = false) {
  // Scalloped helmet shell and the curved visor. The ambient reflection
  // on the windscreen stays independent of the pilot's mirrored faceplate.
  const count = p.low ? 10 : pit ? 44 : 19
  const profile = [
    [0.066, -0.153],
    [0.124, -0.109],
    [0.138, -0.036],
    [0.142, 0.052],
    [0.127, 0.106],
    [0.091, 0.139],
    [0.011, 0.168],
  ]
  const suit = visorSuit(p.id)
  g.grid(suit.enamel, count, profile.length - 1, (u, _v, _i, j) => {
    const [r, h] = profile[j]
    return [x + r * Math.cos(u * 2 * Math.PI), y + h, z + r * Math.sin(u * 2 * Math.PI) * 1.12]
  })
  const visor = (u: number, v: number, r: number): V => {
    const a = (u - 0.5) * 2.87
    return [x + Math.sin(a) * r, y + v * 0.097 - 0.028, z - Math.cos(a) * r * 1.14]
  }
  g.grid(ink, count, 3, (u, v) => visor(u, v, 0.148))
  g.grid(glass, count, 2, (u, v) => visor(u, v * 0.7 + 0.093, 0.151))
  g.grid(suit.beam, count, 1, (u, v) => visor(u, v * 0.171 + 0.603, 0.154))
  for (const s of sides) {
    g.ring(
      carbon,
      [x + s * 0.131, y + 0.018, z],
      [
        [0.048, 0.001],
        [0.039, s * 0.02],
        [0.003, s * 0.021],
      ],
      9,
      true
    )
    g.ring(
      p.edge,
      [x + s * 0.131, y + 0.018, z],
      [
        [0.028, s * 0.023],
        [0.016, s * 0.024],
      ],
      9,
      true
    )
  }
  // Crown stripe, jaw grille and pivot locks follow the pilot's gaze.
  if (!p.low) {
    for (const s of sides) {
      const crown = (u: number, v: number, h = 0): V => {
        // Interpolate the actual shell sections over the crown. A circle
        // would sink intermittently into the forehead and flash at the visor.
        const lateral = s * (0.038 + v * 0.025)
        const depth = (u * 2 - 1) * 0.121
        const radius = Math.min(0.14, Math.hypot(lateral, depth))
        const j = radius < 0.091 ? 5 : radius < 0.127 ? 4 : 3
        const a = profile[j],
          b = profile[j + 1]
        const y0 = mix(a[1], b[1], (radius - a[0]) / (b[0] - a[0]))
        return [x + lateral, y + y0 + h, z + depth * 1.12]
      }
      g.grid(ink, pit ? 22 : 14, 1, (u, v) => crown(u, v, 0.0014))
      g.grid(suit.signal, pit ? 22 : 14, 1, (u, v) => crown(u, v * 0.56, 0.0024))
      g.rod(chrome, [x + s * 0.149, y + 0.018, z], [x + s * 0.16, y + 0.018, z], 0.013, 8, true)
      g.rod(carbon, [x + s * 0.137, y - 0.037, z], [x + s * 0.156, y - 0.037, z], 0.015, 7, true)
      g.rod(metal, [x + s * 0.088, y - 0.044, z - 0.129], [x + s * 0.106, y - 0.071, z - 0.092], 0.012, 6)
    }
    g.lens(ink, x, y - 0.077, z - 0.125, 0.106, 0.039, -0.041, 0.009)
    for (let i = -1; i < 2; i++) g.box(steel, x + i * 0.018, y - 0.077, z - 0.167, 0.005, 0.021, 0.005)
  }

  // Split chin deflector, raised temples and recessed magnetic clasps.
  const chin = (u: number, v: number, raise = 0): V => {
    const a = (u - 0.5) * 2.78
    const r = 0.147 + raise - 0.012 * v
    return [
      x + Math.sin(a) * r,
      y - 0.035 - v * (0.097 - 0.039 * Math.abs(Math.sin(a))),
      z - Math.cos(a) * (r * 1.14 + 0.025 * v),
    ]
  }
  g.grid(suit.enamel, count, 2, (u, v) => chin(u, v))
  g.grid(ink, count, 1, (u, v) => chin(u, 0.79 + 0.23 * v, 0.001))
  g.grid(suit.signal, count, 1, (u, v) => chin(u, 0.71 + 0.09 * v, 0.002))
  for (const s of sides) {
    const vent = (u: number, v: number) => chin(0.5 + s * (0.128 + u * 0.195 - v * 0.04), 0.17 + 0.46 * v, 0.002)
    g.grid(carbon, 6, 2, vent)
    if (pit || !p.low) {
      for (let j = 0; j < 3; j++) {
        g.grid(j === 0 ? suit.beam : steel, 3, 1, (u, v) =>
          chin(0.5 + s * (0.143 + u * 0.157 - v * 0.006 - j * 0.012), 0.22 + j * 0.14 + 0.049 * v, 0.003)
        )
      }
      const back = (u: number, v: number, d = 0): V => {
        const a = u * 1.57
        const r = 0.142 + d
        return [x + s * Math.cos(a) * r, y + 0.019 + v * 0.061, z + Math.sin(a) * r * 1.12]
      }
      g.grid(ink, (count / 2) | 0, 1, (u, v) => back(u, v))
      g.grid(suit.signal, (count / 2) | 0, 1, (u, v) => back(u, 0.05 + v * 0.2, 0.001))
      g.grid(suit.beam, (count / 2) | 0, 1, (u, v) => back(u, 0.49 + v * 0.19, 0.003))
    }
    if (p.id === 0 || p.id === 3) {
      // Swept signal fins.
      const fin = (v: number, side: number): V => [
        x + s * (0.135 + side * 0.012 - 0.033 * v),
        y + 0.025 + v * 0.088,
        z - 0.01 + v * 0.178,
      ]
      g.face(suit.enamel, fin(0, 0), fin(0, 1), fin(1, 1), fin(1, 0))
      g.rod(suit.signal, fin(0, 1), fin(1, 1), 0.007, 5, true)
      g.rod(ink, fin(0, 0), [x + s * 0.104, y + 0.055, z + 0.113], 0.016, 6)
    } else if (p.id === 1 || p.id === 4) {
      g.rod(steel, [x + s * 0.098, y + 0.086, z - 0.081], [x + s * 0.104, y + 0.081, z - 0.13], 0.017, 6, true)
      g.rod(suit.signal, [x + s * 0.098, y + 0.086, z - 0.091], [x + s * 0.088, y + 0.09, z + 0.047], 0.012, 6, true)
    } else {
      g.rod(carbon, [x + s * 0.119, y + 0.078, z + 0.021], [x + s * 0.091, y + 0.148, z + 0.109], 0.023, 6, true)
      g.rod(suit.beam, [x + s * 0.135, y + 0.085, z + 0.03], [x + s * 0.107, y + 0.154, z + 0.112], 0.006, 6)
    }
  }
  if (pit) {
    // Badge on the upper shell, clear of the visor seal.
    emblem(g, p.id, (u, v, d) => {
      const dx = u * 0.037,
        dy = 0.098 + v * 0.034
      const r = dy < 0.106 ? 0.142 - (0.015 * (dy - 0.052)) / 0.054 : 0.127 - (0.036 * (dy - 0.106)) / 0.033
      return [x + dx, y + dy, z - Math.sqrt(Math.max(0.0001, (r + 0.005) ** 2 - dx ** 2)) * 1.12 - 0.015 * d]
    })
    g.rod(carbon, [x, y - 0.152, z], [x, y - 0.156, z], 0.069, 16, true)
    const chinEdge: V = [x, y - 0.121, z - 0.182]
    for (const s of sides) {
      const lock: V = [x + s * 0.105, y - 0.105, z - 0.097]
      g.rod(ink, chinEdge, lock, 0.009, 8)
      for (let i = 0; i < 4; i++)
        g.rod(
          steel,
          [x + s * mix(0.009, 0.051, i / 4), y - 0.09, z - 0.173],
          [x + s * mix(0.015, 0.057, i / 4), y - 0.057, z - 0.174],
          0.0035,
          6
        )
      const band: V = [x + s * 0.061, y + 0.225, z - 0.021]
      g.rod(ink, [x + s * 0.142, y + 0.022, z - 0.025], band, 0.008, 7)
      g.rod(suit.enamel, [x + s * 0.148, y + 0.022, z - 0.026], band, 0.006, 7)
      g.rod(carbon, band, [x, y + 0.225, z - 0.021], 0.012, 9)
      g.rod(chrome, band, [x + s * 0.05, y + 0.225, z - 0.021], 0.013, 9)
    }
  }
}
