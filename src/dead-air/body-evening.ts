import type { Bone } from 'three'
import { cast } from './actors-head'
import type { Body, Limb } from './actors-motion'
import { ink, pearl, silver, steel, tau, type Pattern, type V } from './actors-mesh'
import { clamp, mix, sample } from './body-cut'
import { fittedHand } from './body-hand'

// At the table the forearm can lie across the whole frame. Make the
// fabric, bare arm and inside of the rolled cuff share the same hinge.
type Section = [height: number, rx: number, rz: number, x: number, z: number]
const cloth: Section[] = [
  [8.14, 0.28, 0.33, -4.11, 0],
  [7.56, 4.62, 4.92, -3.22, 0.13],
  [5.24, 7.23, 7.51, -1.27, 0.33],
  [2.46, 8.34, 8.63, 0.02, 0.17],
  [-1.28, 8.79, 9.12, 0.19, 0.09],
  [-5.64, 8.41, 8.79, 0.16, 0.03],
  [-10.17, 7.78, 8.16, 0.11, 0.08],
  [-14.28, 7.39, 7.54, 0.12, 0.17],
  [-18.56, 7.02, 7.47, -0.02, 0.16],
  [-20.91, 7.22, 7.49, -0.27, 0.04],
  [-22.97, 6.52, 6.96, 0.21, -0.06],
  [-24.66, 6.72, 7.29, 0, -0.74],
  [-26.92, 6.23, 6.74, -0.08, -1.44],
  [-28.68, 6.29, 7.1, 0, -1.34],
  [-31.21, 6.52, 6.68, 0.22, -0.31],
  [-32.61, 6.92, 7.24, 0.17, 0.22],
  [-34.42, 6.62, 6.81, 0.16, 0.19],
  [-36.71, 6.53, 6.57, 0.14, 0.12],
  [-40.23, 5.91, 6.11, 0.05, 0.22],
  [-43.37, 5.24, 5.47, 0.07, 0.17],
  [-45.7, 5.12, 5.28, 0.01, 0.13],
  [-47.14, 4.77, 4.96, -0.01, 0.07],
  [-48.21, 4.56, 4.78, 0, 0.03],
  [-49.84, 4.11, 4.37, 0, 0.02],
  [-50.03, 3.54, 3.82, 0, 0.02],
  [-50.21, 2.77, 3.31, 0, 0],
]
const male: Section[] = [
  [-36.42, 6.62, 6.86, 0.19, 0.19],
  [-37.03, 6.11, 6.34, 0.14, 0.07],
  [-37.27, 5.03, 5.35, 0.17, 0.24],
  [-39.23, 4.57, 5.06, 0.02, 0.33],
  [-41.31, 4.23, 4.66, -0.08, 0.22],
  [-43.76, 3.88, 4.26, -0.03, 0.12],
  [-46.26, 3.34, 3.85, -0.03, 0.06],
  [-48.33, 2.94, 3.54, 0, 0.03],
  [-50.12, 2.67, 3.29, 0, 0],
]
const gold = 0xe6b464
export function eveningSleeve(g: Pattern, id: number, b: Body, l: Limb, colors: number[]) {
  const { s, shoulder, elbow, wrist } = l
  const [skin, shade, , , , , , man] = cast[id]
  const [main, seam, tee, pin, contrast] = colors
  const metal = id === 7 && s === 1
  const w = man ? 1.19 : id === 8 ? 0.91 : id === 6 ? 0.95 : 1
  const rows = man ? [...cloth.slice(0, 17), ...male] : cloth
  const n = rows.length - 1
  const flare = id === 2 ? 1.23 : id === 8 ? 0.86 : id === 6 ? 0.69 : 1
  g.at(shoulder)
  function section(y: number) {
    let j = 0
    while (j < n - 1 && rows[j + 1][0] > y) j++
    return sample(rows, (j + clamp((rows[j][0] - y) / (rows[j][0] - rows[j + 1][0]))) / n)
  }
  function surface([y, rx, rz, x, z]: Section, u: number, o = 0): V {
    const a = tau * u
    const satin = clamp((-y - 6) / 5) * clamp((y + 34) / 7)
    const soft = clamp((y + 9) / 13)
    const r = (flare - 1) * soft * 3 + 0.22 * Math.sin(2 * a + 0.41 * y) * satin
    return [s * x + (w * rx + r + o) * Math.sin(a), y, z + (w * rz + r + o) * Math.cos(a)]
  }
  function weight(x: number, y: number, z: number): [Bone, number][] {
    if (y > -12) {
      const root = 0.006 + 0.77 * clamp((y + 6.84 - s * x) / 14.41)
      return [
        [shoulder, 1 - root],
        [b.chest, root],
      ]
    }
    if (y > -39) {
      const radius = 7.17 + Math.max(0, -z) * 0.46
      const blend = clamp(0.5 - ((y + 28) * 0.5) / radius)
      return [
        [shoulder, 1 - blend],
        [elbow, blend],
      ]
    }
    const end = clamp((-y - 45.24) / 8.62)
    return [
      [elbow, 1 - end],
      [wrist, end],
    ]
  }
  const point = (u: number, y: number, o = 0): V => surface(section(y), u, o)
  const patch = (color: number, width: number, height: number, f: (u: number, v: number) => V) => {
    g.patch(color, width, height, f, (u, v) => weight(...f(u, v)))
  }
  function span(c: number, start: number, end: number) {
    const count = end - start
    patch(c, 16, count, (u, v) => surface(rows[start + Math.round(count * v)], u))
  }
  function band(c: number, y0: number, y1: number, o: number, u0 = 0, u1 = 1, cols = 16, steps = 1) {
    patch(c, cols, steps, (u, v) => point(mix(u0, u1, u), mix(y0, y1, v), o))
  }
  function fold(c: number, curve: V[], o = 0.24) {
    patch(c, curve.length - 1, 2, (u, v) => {
      const [a, y, size] = sample(curve, u)
      return point(s * a, y + size * (2 * v - 1), o + 0.23 * (1 - Math.abs(2 * v - 1)))
    })
  }
  g.rim = 0.86
  span(main, 0, man ? 18 : 21)
  for (let i = 0; i < 3; i++) {
    const h = -20.51 + i * 3.1
    fold(i === 0 ? ink : seam, [
      [0.411, h - 2, 0.01],
      [0.251, h, 0.52],
      [0.151, h + 1.41, 0.63],
      [0.071, h + 1.74, 0.01],
    ])
  }
  if (!man && id !== 8) {
    patch(id === 2 ? ink : seam, 2, 6, (u, v) => {
      const [a, y] = sample(
        [
          [0.27, -20.4],
          [0.26, -14.53],
          [0.26, -8.5],
          [0.23, -1.8],
          [0.23, 2.64],
          [0.26, 5.21],
          [0.31, 7.16],
        ],
        v
      )
      return point((a + (u - 0.5) * 0.021) * s, y, 0.42)
    })
  }
  if (man) {
    for (let j = 0; j < 3; j++) {
      const y = -29.12 - j * 2.39
      patch(j === 2 ? contrast : main, 16, 3, (u, v) =>
        point(u, y - v * 2.62 + 0.42 * Math.sin(u * tau), 0.26 + Math.sin(v * Math.PI) * 0.74)
      )
      band(j === 2 ? gold : seam, y - 0.41, y - 0.83, 1.14)
    }
    g.rim = metal ? 1.41 : 0.17
    span(metal ? steel : skin, 18, n)
    if (metal) {
      // Grom keeps his powered gauntlet for service work. The coupler and
      // pivot are visible even when he reaches right across the table.
      band(ink, -38.63, -39.51, 0.49)
      band(silver, -39.52, -41.24, 0.43)
      band(ink, -41.24, -47.81, 0.51, 0.09, 0.43, 7, 3)
      band(gold, -41.93, -46.41, 0.83, 0.246, 0.278, 2, 2)
      band(ink, -47.18, -49.76, 0.51)
      band(silver, -47.24, -47.84, 0.66)
    } else {
      fold(
        shade,
        [
          [0.04, -45, 0.02],
          [0.13, -42.79, 0.157],
          [0.23, -39.9, 0.024],
        ],
        0.14
      )
      fold(
        id === 1 ? 0xeda476 : 0xe69669,
        [
          [0.06, -45.22, 0.02],
          [0.16, -43.05, 0.14],
          [0.25, -40.32, 0.025],
        ],
        0.14
      )
    }
  } else {
    g.rim = 1.23
    span(tee, 21, n - 1)
    span(skin, n - 1, n)
    for (let i = 0; i < 2; i++) {
      const y = -35.31 - i * 4.86
      fold(i === 1 ? seam : ink, [
        [-0.38, y - 1.42, 0.02],
        [-0.17, y, 0.44],
        [0.04, y - 0.17, 0.71],
        [0.18, y - 0.83, 0.37],
        [0.33, y + 0.24, 0.01],
      ])
    }
    band(contrast, -47.1, -48.12, 0.28)
    band(seam, -48.16, -49.69, 0.2)
    for (let i = 0; i < 16; i++) band(ink, -47.03, -49.74, 0.37, i / 16, i / 16 + 0.004, 1, 2)
    if (id === 8 || id === 2) band(pin, -45.38, -45.82, 0.33)
  }
  if ((s < 0 && id !== 7) || id === 2) {
    g.rim = 1.41
    band(man ? ink : id === 2 ? gold : silver, -46.74, -48.42, 0.59)
    if (man) {
      g.at(elbow)
      g.gem(gold, [s * 4.91, -19.79, 0], 0.88, 2.86, 2.71, 10)
      g.gem(ink, [s * 5.21, -19.79, 0], 0.71, 2.48, 2.32, 10)
      g.line(
        pearl,
        [
          [s * 5.89, -21.11, -0.29],
          [s * 5.91, -19.74, 0.02],
          [s * 5.91, -19.41, 1.57],
        ],
        0.13
      )
    }
  }
  if (l.hand)
    fittedHand(g, id, s, wrist, l.fingers, l.hand, true, (u) => {
      const [x, y, z] = surface(rows[n], u)
      return { position: [x, y - elbow.position.y - wrist.position.y, z], weights: weight(x, y, z) }
    })
  g.rim = 1
}
