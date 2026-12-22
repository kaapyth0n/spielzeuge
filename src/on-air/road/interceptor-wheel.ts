import {
  Panels,
  type Paint,
  type V,
  tau,
  ink,
  rubber,
  carbon,
  metal,
  steel,
  chrome,
  porcelain,
} from './interceptor-mesh'
import { axle, type Plan } from './interceptor-shell'

export function wheel(p: Plan) {
  const g = new Panels()
  const { id, low } = p
  const steps = low ? 20 : 36
  const n = [5, 6, 5, 9, 7, 5][id]
  const core: V = [0, 0, 0]
  const tone: Paint = id === 4 ? porcelain : id === 1 ? p.edge : id === 5 ? steel : id === 2 ? [0xe9aa5d, 3] : chrome
  const lip = id === 0 || id === 5 ? p.lamp : chrome
  const section = (c: Paint, ...pts: [number, number][]) => g.ring(c, core, pts, steps, true)
  // Blackwall, two rain channels and radiused shoulders.
  section(
    rubber,
    [0.011, -0.145],
    [0.302, -0.146],
    [0.347, -0.126],
    [axle, -0.09],
    [axle, 0.096],
    [0.355, 0.129],
    [0.326, 0.149],
    [0.263, 0.153]
  )
  section(ink, [0.324, 0.152], [0.309, 0.154])
  if (!low) {
    for (const v of [-1, 1]) section(ink, [axle + 0.001, v * 0.028], [axle + 0.001, v * 0.063])
    for (let j = 0; j < 32; j++) {
      const a = (j * tau) / 32
      const at = (s: number, v: number, t = a): V => [
        s,
        (axle + 0.001) * Math.sin(t + v),
        (axle + 0.001) * Math.cos(t + v),
      ]
      g.face(ink, at(-0.095, 0), at(0.094, 0.075), at(0.094, 0.125), at(-0.095, 0.035))
    }
    for (let j = 0; j < 10; j++)
      g.ring(
        j === 0 || j === 5 ? tone : metal,
        core,
        [
          [0.307, 0.155],
          [0.316, 0.155],
        ],
        3,
        true,
        0.17,
        (j * tau) / 10
      )
  }
  // Deep-dish outer rim, inner barrel, brake surface and separate centre cap.
  section(carbon, [0.011, 0.036], [0.269, 0.036], [0.269, 0.144])
  section(steel, [0.064, 0.047], [0.216, 0.047], [0.226, 0.036])
  section(ink, [0.184, 0.049], [0.192, 0.049])
  section(tone, [0.244, 0.137], [0.266, 0.159], [0.286, 0.155], [0.296, 0.142])
  section(lip, [0.256, 0.16], [0.27, 0.161])
  section(ink, [0.239, 0.091], [0.24, 0.146], [0.247, 0.15])
  function spoke(c: Paint, mid: number, shape: [number, number, number][]) {
    const face = (d: number) =>
      shape.map(([w, r, x]): V => [x + d, r * Math.sin(mid) + w * Math.cos(mid), r * Math.cos(mid) - w * Math.sin(mid)])
    const a = face(0)
    g.face(c, ...a)
    if (!low) g.join(metal, a, face(-0.021))
  }
  for (let j = 0; j < n; j++) {
    const a = (tau * j) / n
    if (id === 0 || id === 2) {
      const root = id === 0 ? 0.049 : 0.027
      spoke(tone, a, [
        [-root, 0.043, 0.115],
        [-0.059, 0.234, 0.135],
        [-0.032, 0.267, 0.137],
        [0.056, 0.258, 0.139],
        [root, 0.051, 0.125],
      ])
      spoke(carbon, a, [
        [-0.024, 0.112, 0.128],
        [-0.037, 0.214, 0.143],
        [0.027, 0.215, 0.146],
        [0.006, 0.111, 0.134],
      ])
    } else if (id === 3 || id === 4) {
      spoke(tone, a, [
        [-0.039, 0.044, 0.11],
        [-0.017, 0.235, 0.133],
        [0.049, 0.261, 0.137],
        [0.034, 0.14, 0.121],
        [0.022, 0.052, 0.109],
      ])
    } else {
      for (const side of [-1, 1])
        spoke(tone, a, [
          [0.01 * side, 0.052, 0.114],
          [0.08 * side, 0.231, 0.135],
          [0.048 * side, 0.254, 0.149],
          [-0.009 * side, 0.063, 0.123],
        ])
    }
    if (!low)
      g.rod(
        ink,
        [0.132, 0.051 * Math.sin(a), 0.051 * Math.cos(a)],
        [0.148, 0.051 * Math.sin(a), 0.051 * Math.cos(a)],
        0.011,
        5,
        true
      )
  }
  section(metal, [0.082, 0.106], [0.069, 0.136], [0.016, 0.134])
  section(chrome, [0.041, 0.133], [0.032, 0.15], [0.015, 0.15])
  section(ink, [0.001, 0.151], [0.029, 0.151])
  section(p.lamp, [0.001, 0.152], [0.02, 0.152])
  return g.finish()
}
