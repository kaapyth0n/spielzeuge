import type { Bone } from 'three'
import { Pattern, type V } from './actors-mesh'
import type { Features } from './actors-expression'

export type Shape = {
  chinWidth?: number
  chinShift?: number
  chin: number
  jaw: number
  cheek: number
  temple: number
  bridge: number
  nose: number
  tip: number
  lip: number
  mouth: number
  angle: number
  cheekbone: number
  plane: number
  socket: number
}
// Measurements are relative to the head joint. Keep the brow and nape
// anchors coherent with the rig, hair, earpieces, lip drivers and frames.
const sculpture: Record<number, Shape> = {
  0: {
    chin: -0.31,
    chinShift: 0.61,
    jaw: 8.53,
    cheek: 11.05,
    temple: 11.36,
    bridge: 1.41,
    nose: 2.091,
    tip: 9.37,
    lip: 5.68,
    mouth: 3.06,
    angle: 0.098,
    cheekbone: 0.38,
    plane: 1.08,
    socket: 0.48,
  },
  1: {
    chin: -1.685,
    chinShift: -0.29,
    jaw: 11.72,
    cheek: 12.33,
    temple: 12.24,
    bridge: 2.13,
    nose: 2.91,
    tip: 8.935,
    lip: 5.041,
    mouth: 4.067,
    angle: 0.553,
    cheekbone: 0.36,
    plane: 1.64,
    socket: 0.81,
  },
  2: {
    chin: 0.291,
    chinShift: 0.329,
    jaw: 8.029,
    cheek: 10.47,
    temple: 11.22,
    bridge: 1.3,
    nose: 1.896,
    tip: 9.71,
    lip: 5.923,
    mouth: 3.67,
    angle: 0.02,
    cheekbone: 0.2,
    plane: 1.15,
    socket: 0.31,
  },
  6: {
    chin: 0.092,
    chinShift: 0.611,
    jaw: 9.412,
    cheek: 11.45,
    temple: 11.42,
    bridge: 1.64,
    nose: 2.1,
    tip: 9.82,
    lip: 6.11,
    mouth: 3.67,
    angle: 0.3,
    cheekbone: 0.5,
    plane: 1.23,
    socket: 0.43,
  },
  7: {
    chin: -0.82,
    jaw: 11.7,
    cheek: 12.58,
    temple: 12.32,
    bridge: 2.32,
    nose: 3.26,
    tip: 9.33,
    lip: 6.4,
    mouth: 4.01,
    angle: 0.63,
    cheekbone: 1,
    plane: 1.52,
    socket: 1.18,
  },
  8: {
    chin: -0.108,
    chinShift: 0.37,
    jaw: 7.944,
    cheek: 10.6,
    temple: 11.13,
    bridge: 1.72,
    nose: 2.56,
    tip: 9.21,
    lip: 5.54,
    mouth: 3.199,
    angle: 0.13,
    cheekbone: 0.62,
    plane: 1,
    socket: 0.6,
  },
  9: {
    chin: 0.49,
    chinShift: 0.32,
    jaw: 8.76,
    cheek: 11.19,
    temple: 11.36,
    bridge: 1.43,
    nose: 2.22,
    tip: 10.08,
    lip: 6.38,
    mouth: 3.08,
    angle: 0.31,
    cheekbone: 0.15,
    plane: 1.2,
    socket: 0.26,
  },
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const bell = (x: number) => Math.exp(-x * x)
export const limit = (v: number) => Math.max(0, Math.min(1, v))
export function smooth(a: number, b: number, t: number) {
  const s = limit((t - a) / (b - a))
  return s * s * (3 - 2 * s)
}
type Band = [number, number, number, number, number]
// Interpolate one row at a time with the actual distance between loops.
// The samples are packed around the nostril, lower lip and chin.
function section(rows: Band[], y: number) {
  let j = 0
  while (j < rows.length - 2 && y > rows[j + 1][0]) j++
  const a = rows[j],
    b = rows[j + 1],
    c = rows[Math.max(0, j - 1)],
    d = rows[Math.min(rows.length - 1, j + 2)]
  const h = b[0] - a[0],
    t = limit((y - a[0]) / h)
  const interp = (i: number) => {
    const p = (h * (b[i] - c[i])) / (b[0] - c[0]),
      q = (h * (d[i] - a[i])) / (d[0] - a[0])
    return mix(a[i], b[i], t * t * (3 - 2 * t)) + t * (1 - t) * ((1 - t) * p - t * q)
  }
  return { w: interp(1), z: interp(2), side: interp(3), back: interp(4) }
}

export function sculpt(id: number, traits?: Partial<Shape>) {
  const shape = traits ? { ...sculpture[id], ...traits } : sculpture[id],
    man = id === 1 || id === 7
  const { chin: h, jaw: j, cheek: c, temple: w, bridge: width, nose, tip, lip, angle: a, plane } = shape
  const chin = (man ? 11.91 : 10.52) + (shape.chinShift ?? 0)
  const widthAtChin = shape.chinWidth ?? 0
  const rows: Band[] = [
    [h, 0.14, chin - 0.642, chin - 0.731, chin - 0.882],
    [h + 0.47, 1.65 + 3.83 * a + widthAtChin, chin + 0.01, chin - 1.21, chin - 2.14],
    [h + 1.6, 3.54 + 5 * a + widthAtChin, chin + 0.295, 8.52 - 2.54 * a, 5.67 - a * 3],
    [h + 3.25, 5.47 + 5.25 * a + widthAtChin * 0.83, chin + 0.286, 5.32 - 3.54 * a, 1.15 - 5.22 * a],
    [6, j, 11.98 + (plane - 1) * 0.86, 2.1 - a * 3, -5.27 - a * 6],
    [8, mix(j, c, 0.41), 12.04 + (plane - 1) * 0.41, 1.32, -8.5],
    [10.45, c - 0.41, 11.96, 0.98, -10],
    [12.16, c, 12.12, 0.6, -10.65],
    [14.36, mix(c, w, 0.41), 11.98, 0.49, -11.33],
    [16.2, w - 0.1, 12.1, 0.37, -11.26],
    [18.06, w, 12.03, 0.22, -11.42],
    [21.54, w - 0.02, 11.6, 0.02, -11.41],
    [25.59, w - 1.44, 9.78, 0.11, -9.87],
    [28.45, 6.12, 6.67, 0.31, -6.61],
    [29.9, 0.18, 0.2, 0.04, -0.2],
  ]
  function profile(x: number, y: number, side = false) {
    const b = section(rows, y)
    const f = Math.min(1, Math.abs(x) / b.w),
      k = Math.abs(x)
    if (side) return mix(b.side, b.back, Math.sqrt(Math.max(0, 1 - f * f)))
    const squareness = 2.06 + smooth(9, 3, y) * a * 1.1 + 0.08 * bell((y - 14) / 4)
    const depth = mix(b.side, b.z, Math.pow(Math.max(0, 1 - f ** squareness), 0.5))
    const eyes = bell((k - 5.24) / 3.12)
    const socket =
      shape.socket * eyes * (0.41 * bell((y - 14.34 - 0.081 * k) / 1.21) - 0.64 * bell((y - 16.15 - 0.13 * k) / 1.17))
    const cheek =
      shape.cheekbone * bell((k - 7.37) / 2.54) * (bell((y - 10.87 - 0.18 * k) / 1.45) - 0.78 * bell((y - 8.18) / 1.74))
    const crest = (1 - smooth(tip, 17.42, y)) * smooth(tip - 1.67, tip + 0.12, y)
    const tapered = width * (0.756 + 0.47 * bell((y - 16) / 2.62) + 0.137 * bell((y - tip) / 0.909))
    const bridge = nose * bell(k / tapered) * crest * (0.84 + 0.16 * bell((y - tip - 0.32) / 1.021))
    const nostril = (man ? 0.091 : 0.056) * bell((k - width * 0.639) / 0.52) * bell((y - tip + 0.71) / 0.328)
    const wing = (man ? 0.652 : 0.281) * bell((k - width * 0.82) / (0.52 * width)) * bell((y - tip + 0.38) / 0.58)
    const cup = 0.106 * bell((k - 0.593) / 0.377) * bell((y - lip - 1.149) / 0.62)
    const muzzle = bell(k / 3.69) * (0.167 * bell((y - lip) / 1.521) - 0.23 * bell((y - lip + 1.608) / 0.924))
    const malar = (man ? 0.13 : 0.256) * bell((k - 5.67) / 3.12) * bell((y - 10.74) / 2.93)
    const nasolabial =
      (man ? 0.17 : 0.09) * bell((k - shape.mouth - 0.062 + 0.33 * (y - lip)) / 0.84) * bell((y - lip - 0.378) / 1.39)
    return (
      depth +
      (1 - smooth(0.79, 0.997, f)) * (cheek - socket + bridge + wing + muzzle + cup + malar - nostril - nasolabial)
    )
  }
  const hinge = (x: number, y: number, z: number) =>
    smooth(shape.lip + 1.887, shape.lip - 2.147, y) * smooth(-1.32, 9, z) * Math.max(0, 1 - 0.0037 * x * x)
  function weights(head: Bone, f: Features, x: number, y: number, z: number): [Bone, number][] {
    const jaw = hinge(x, y, z)
    const side = x > 0 ? 1 : 0
    const pull =
      0.24 *
      bell((Math.abs(x) - shape.mouth - 0.74) / 2.116) *
      bell((y - shape.lip - 0.61) / 2.31) *
      smooth(5, 9, z) *
      (1 - jaw)
    return [
      [head, 1 - jaw - pull],
      [f.jaw, jaw],
      [f.corners[side], pull],
    ]
  }
  return {
    id,
    man,
    shape,
    profile,
    point: (x: number, y: number, bias = 0): V => [x, y, profile(x, y) + bias],
    section: (y: number) => section(rows, y),
    hinge,
    weights,
  }
}
export type Portrait = ReturnType<typeof sculpt>

export function skull(g: Pattern, p: Portrait, skin: number, head: Bone, f: Features) {
  const { shape, man, profile } = p
  const steps = [
    shape.chin,
    shape.chin + 0.24,
    shape.chin + 0.51,
    shape.chin + 0.9,
    shape.chin + 1.58,
    shape.chin + 2.17,
    shape.chin + 2.89,
    shape.chin + 3.37,
  ]
  for (let y = steps.at(-1)! + 0.48; y < 18.58; y += Math.abs(y - shape.tip) < 1.76 ? 0.25 : 0.52) steps.push(y)
  steps.push(19.2, 20.52, 22, 23.72, 25, 26.6, 28, 29, 29.9)
  steps.reverse()
  g.rim = man ? -2 : -1
  for (const back of [false, true]) {
    const band = (u: number, v: number): V => {
      const y = steps[Math.round(v * (steps.length - 1))]
      const row = p.section(y)
      const t = u * 2 - 1
      const x = back
        ? -row.w * Math.sin((t * Math.PI) / 2)
        : row.w * Math.sin(t * (0.94 + (Math.PI / 2 - 0.94) * t * t))
      return [x, y, profile(x, y, back)]
    }
    g.patch(skin, back ? 12 : 46, steps.length - 1, band, (u, v) => {
      const [x, y, z] = band(u, v)
      return p.weights(head, f, x, y, z)
    })
  }
  g.rim = 0.052
}
