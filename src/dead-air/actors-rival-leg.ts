import type { Body, Limb } from './actors-motion'
import type { V } from './actors-mesh'
import {
  alloy,
  amber,
  brass,
  claret,
  copper,
  cos,
  cyan,
  edge,
  grape,
  gun,
  hot,
  ice,
  iris,
  lemon,
  pearl,
  plate,
  red,
  ruby,
  scarlet,
  side,
  sin,
  tar,
  umber,
  violet,
  voidInk,
  clamp,
  type Forge,
  type Skin,
} from './actors-forge'

// A split apron follows each thigh through high kicks. Small fan pleats
// turn underneath the gold hem rather than ending on an open quad.
function panels(f: Forge, l: Limb, body: Body) {
  const { g, n, patch, compact, stud } = f
  const { hip, s } = l
  g.at(hip)
  g.rim = 0.24
  const at = (u: number, v: number, pad = 0): V => {
    const a = s * (u * 3.23 - 0.04)
    const pleat = sin(u * 9 * Math.PI + 0.73 * v)
    const long = 26.73 + 13.63 * u + 2.17 * cos(u * 9.41) + 0.83 * pleat
    const w = 12.46 + 4.23 * v + 0.79 * pleat * v + pad
    return [sin(a) * w + s * 0.26, 7.61 - v * long, (w + 3.01) * cos(a) - 2.87 * u * v]
  }
  const seam: Skin = ([, y]) => {
    const t = 0.79 * clamp((y + 8) / 17)
    return [
      [hip, 1 - t],
      [body.pelvis, t],
    ]
  }
  const count = n(28)
  patch(umber, count, 5, at, seam)
  patch(ruby, count, 5, (u, v) => at(u, 0.11 + 0.77 * v, 0.47), seam)
  patch(brass, count, 2, (u, v) => at(u, 0.8 + 0.11 * v, 0.69), seam)
  patch(scarlet, count, 1, (u, v) => at(u, 0.62 + 0.13 * v, 0.67), seam)
  patch(copper, count, 1, (u, v) => at(u, 0.943 + 0.044 * v, 0.34), seam)
  patch(umber, count, 1, (u, v) => at(u, 1, -v * 1.03), seam)
  for (let j = 0; j < 4; j++) {
    const k = j * 0.25 + 0.016
    patch(brass, 2, 6, (u, v) => at(k + u * 0.026, 0.07 + 0.74 * v, 0.79), seam)
    patch(tar, 3, 4, (u, v) => at(k + 0.041 + u * 0.183, 0.12 + 0.46 * v, 0.71), seam)
    for (let i = 0; i < 2; i++) {
      const a = k + 0.067 + i * 0.069
      patch(i ? copper : brass, 2, 4, (u, v) => at(a + 0.041 * u, 0.22 + 0.29 * v + 0.061 * u, 0.96), seam)
    }
    if (!compact) stud(at(k + 0.11, 0.68, 1.04), side(s), 0.63, lemon)
  }
}

function boot(f: Forge, l: Limb, id: number) {
  const { g, compact, n, section, box, disc, line } = f
  const { s, ankle } = l
  const fast = id === 3,
    heavy = id === 4
  const w = fast ? 0.93 : heavy ? 1.13 : 1.04
  const top = fast ? red : heavy ? violet : copper
  const edge = fast ? pearl : heavy ? iris : brass
  const lamp = fast ? hot : heavy ? cyan : lemon
  const tread = fast ? claret : heavy ? grape : umber
  const heel = heavy ? -9.19 : -7.31
  const toe = id === 5 ? 20.01 : 18.37
  const z0 = (toe + heel) * 0.5
  const len = (toe - heel) * 0.5
  g.at(ankle)
  g.rim = 0.392
  const sole = section(
    tar,
    [
      [0.41, 6.41 * w, len * 0.89, z0],
      [-2.81, 6.96 * w, len * 0.993, z0],
      [-5.46, 7.01 * w, len, z0],
      [-7.46, 6.89 * w, len - 0.11, z0],
      [-8, 6.49 * w, len - 0.58, z0],
      [-8, 0.14, 0.04, z0],
    ],
    0.51,
    16
  )
  sole.band(tread, 0.83, 2.1, 0.36)
  sole.band(edge, 1.39, 1.79, 0.44)
  sole.band(voidInk, 2.21, 3.54, 0.18)
  if (!compact)
    for (let j = 0; j < 4; j++) {
      const z = z0 + (j - 1.5) * len * 0.37
      box(gun, [0, -7.42, z], 6.26 * w, 0.58, 1.21, 0.26)
    }
  const shoe = section(
    gun,
    [
      [8.61, 4.63 * w, 5.51, 0.27],
      [6.71, 5.83 * w, 6.34, 0.33],
      [2.67, 6.27 * w, 7.91, 1.18],
      [1.14, 6.41 * w, 10.73, 3.68],
      [-0.83, 6.74 * w, len * 0.946, z0],
      [-3.14, 6.77 * w, len * 0.986, z0],
    ],
    0.67,
    16
  )
  shoe.band(top, 1.04, 3.81, 0.31)
  shoe.band(tar, 3.21, 4.81, 0.47)
  shoe.band(edge, 3.78, 4.21, 0.63, -0.136, 0.272, 7)
  shoe.band(top, 3.23, 4.77, 0.67, 0.391, 0.219, 5)
  const axle = disc([6.17 * s * w, 2.41, 0], side(s), 3.29, 14)
  axle.ring(voidInk, 1.14, 1.11, -0.26, 1.67)
  axle.ring(edge, 1.11, 0.87, 1.67, 1.81)
  axle.ring(tread, 0.87, 0, 1.81)
  axle.ring(lamp, 0.56, 0.14, 1.94)
  for (let i = 0; i < 2; i++) {
    const y = 2.83 - i * 1.81
    line(
      i ? edge : tread,
      [
        [-4.37 * w, y - 0.84, 7.27 + i * 3.1],
        [-1.86 * w, y + 0.17, 9.34 + i * 3.29],
        [2.49 * w, y, 9.42 + i * 3.31],
        [4.47 * w, y - 0.81, 7.41 + i * 3.07],
      ],
      0.83,
      [0, 0.86, 1],
      0.71
    )
  }
  if (!compact)
    for (let j = -1; j < 2; j++) box(j === 0 ? lamp : tread, [2.37 * j, -1.27, heel - 0.04], 0.79, 1.07, 0.39)
  const plate = [0, 5.97, 7.56] as V
  const tab = disc(plate, 'front', 1.8, n(16))
  tab.ring(edge, 1, 1, -1, 0.17)
  tab.ring(tar, 1, 0, 0.17)
}

export function legs(f: Forge, body: Body, l: Limb, id: number) {
  const { g, compact, section, disc, line, slab, box, stud, n, patch } = f
  const { hip, knee, ankle, s } = l
  const fast = id === 3,
    heavy = id === 4
  const w = fast ? 0.94 : heavy ? 1.12 : 1.07
  const field = fast ? claret : heavy ? grape : umber
  const bright = fast ? hot : heavy ? iris : brass
  const base = fast ? red : heavy ? violet : ruby
  const binding: Skin = ([, y, z]) => {
    if (y > -15) {
      const t = 0.054 + 0.63 * clamp((y + 12.28) / 17.21)
      return [
        [hip, 1 - t],
        [body.pelvis, t],
      ]
    }
    if (y < -73) {
      const t = 0.69 * clamp((-y - 74.21) / 10.36)
      return [
        [knee, 1 - t],
        [ankle, t],
      ]
    }
    const t = clamp(0.5 - (y + 41) / (13.66 + Math.max(0, z) * 0.51))
    return [
      [hip, 1 - t],
      [knee, t],
    ]
  }
  g.at(hip)
  g.rim = 0.23
  const pants = section(
    tar,
    [
      [9.17, 6.18 * w, 7.26],
      [3.41, 9.07 * w, 11.67],
      [-4.69, 10.08 * w, 11.94],
      [-11.43, 10.26 * w, 11.57, 0.23],
      [-18.61, 9.81 * w, 10.71, 0.41],
      [-25.74, 9.06 * w, 9.36, 0.41],
      [-32.61, 8.07 * w, 8.83, 0.39],
      [-36.14, 7.13 * w, 8.31, 0.37],
      [-39.46, 6.84 * w, 7.37, 0.64],
      [-41.17, 6.31 * w, 7.04, 1.09],
      [-42.43, 6.54 * w, 7.11, 0.67],
      [-45.89, 6.71 * w, 7.26, 0.14],
      [-49.43, 7.61 * w, 8.42, -0.57],
      [-55.61, 7.97 * w, 8.67, -1.1],
      [-62.41, 7.37 * w, 7.74, -1.26],
      [-70.19, 6.24 * w, 6.19, -0.71],
      [-76.77, 5.69 * w, 5.73, -0.17],
      [-81.11, 5.61 * w, 5.71],
    ],
    0.89,
    16,
    binding
  )
  pants.band(gun, 2.01, 6.43, 0.41, s * 0.12, s * 0.26, 6)
  pants.band(field, 2.14, 6.71, 0.57, s * 0.19, s * 0.17, 4)
  pants.band(bright, 2.21, 6.71, 0.68, s * 0.19, s * 0.031, 2)
  pants.band(plate, 5.94, 6.42, 0.49)
  pants.band(voidInk, 6.61, 7.81, 0.53)
  pants.band(bright, 7.16, 7.49, 0.73)
  pants.band(gun, 8.29, 10.04, 0.47)
  if (fast) {
    pants.band(pearl, 2.46, 6.51, 0.83, s * 0.243, s * 0.047, 2)
    pants.band(red, 2.46, 6.51, 0.71, s * 0.291, s * 0.051, 2)
    // The asymmetrical white race number runs behind the thigh strap.
    for (let j = 0; j < 2; j++)
      patch(
        pearl,
        3,
        3,
        (u, v) => pants.at((0.036 + u * 0.069) * s, 4.37 + j * 0.33 - 0.24 * u + 0.21 * v, 0.86),
        binding
      )
  } else if (heavy) {
    pants.band(plate, 3.56, 5.27, 0.87)
    pants.band(edge, 4.93, 5.13, 1.02)
    box(tar, [8.73 * s, -20.56, 2], 4.78, 8.79, 8.64, 0.94)
    box(grape, [10.61 * s, -20.74, 2], 3.71, 7.72, 7.16, 0.84)
    box(violet, [13.7 * s, -19.71, 2], 1.27, 6.77, 6.71, 0.64)
    for (let j = 0; j < 3; j++) box(j ? grape : iris, [15.06 * s, -22.67 + j * 3, 2], 0.37, 0.61, 4.71)
  } else panels(f, l, body)
  g.at(knee)
  const limb = fast ? 7.34 : heavy ? 9.44 : 8.31
  g.rim = 0.392
  const gauntlet = section(
    field,
    [
      [2.6, limb * 0.71, 8.31, 1.17],
      [-1.79, limb * 0.97, 9.43, 1.06],
      [-5.47, limb * 1.14, 10.31, 0.71],
      [-11.33, limb * 1.17, 10.21, 0.29],
      [-18.33, limb * 1.17, 10.01, -0.36],
      [-25.42, limb * 0.97, 8.17, -0.37],
      [-32.16, limb * 0.88, 7.31, -0.23],
      [-37.26, limb * 0.74, 6.47],
      [-39.63, limb * 0.7, 6.27],
    ],
    heavy ? 0.61 : 0.84,
    16
  )
  gauntlet.band(base, 1.11, 5.86, 0.42)
  gauntlet.band(bright, 1.83, 2.14, 0.66)
  gauntlet.band(plate, 5.41, 6.37, 0.49)
  gauntlet.band(bright, 6.41, 6.69, 0.67)
  gauntlet.band(tar, 7.13, 7.63, 0.37)
  const cover: V[] = [
    [-6.43, -5.47, 11.23],
    [-4.73, 3.19, 10.73],
    [0, 6.53, 10.17],
    [4.67, 3.47, 10.84],
    [6.39, -5.67, 11.31],
    [0, -12.63, 11.31],
  ]
  slab(gun, voidInk, cover, [0, 0, -6.67])
  slab(
    heavy ? violet : fast ? claret : scarlet,
    field,
    cover.map(([x, y, z]) => [x * 0.86, y * 0.81, z + 0.47]),
    [0, 0, -0.58]
  )
  line(
    bright,
    [
      [-4.13, -2.61, 12.11],
      [0, -5, 12.37],
      [4.34, -2.61, 12.13],
    ],
    [0.78, 1.37, 0.74]
  )
  if (!compact) stud([0, 1.21, 11.76], 'front', 1.21, alloy)
  if (heavy) {
    for (let j = 0; j < 3; j++)
      gauntlet.band(j ? grape : cyan, 3.19 + j * 0.51, 3.47 + j * 0.51, 0.68, s * 0.12, s * 0.28, n(7))
    const p: V[] = [
      [s * 9.97, -9.41, -5.41],
      [s * 9.13, -19.69, -6.12],
      [s * 6.89, -30.37, -4.41],
      [s * 6.21, -36.67, -2.11],
    ]
    line(edge, p, [1.34, 2.11, 1.87, 0.91], [s, 0, 0])
    line(
      ice,
      p.map(([x, y, z]) => [x + 1.6 * s, y, z]),
      [0.06, 0.53, 0.42, 0.04],
      [s, 0, 0]
    )
  } else if (fast) {
    for (let j = 0; j < 2; j++)
      patch(pearl, n(11), 2, (u, v) =>
        gauntlet.at((u - 0.5) * 0.51, 3.11 + 0.77 * Math.abs(u - 0.5) + j * 0.44 + 0.23 * v, 0.84)
      )
    gauntlet.band(voidInk, 4.41, 5.37, 0.64, 0.34, 0.32, 7)
  } else {
    for (let j = 0; j < 3; j++) {
      const point = (u: number, v: number, pad = 0) =>
        gauntlet.at(
          0.11 * s + u * 0.78 * s,
          2.29 + j * 0.98 + v * 0.93 + 0.36 * cos((u - 0.39) * 7.46),
          0.59 + 0.34 * v + pad
        )
      patch(j === 1 ? umber : tar, n(14), 3, point)
      patch(j === 1 ? brass : copper, n(14), 1, (u, v) => point(u, 0.77 + v * 0.22, 0.27))
      if (!compact) stud(point(0.19, 0.47, 0.29), side(s), 0.96, amber)
    }
    line(
      brass,
      [
        [0, -6.03, 12.44],
        [0, -13.21, 11.41],
        [0, -23.17, 9.66],
        [0, -34.39, 7.46],
      ],
      [0.21, 1.83, 1.26, 0.26]
    )
    line(
      amber,
      [
        [0, -12.56, 12.84],
        [0, -22.73, 10.98],
        [0, -33.16, 7.97],
      ],
      [0.12, 0.64, 0.07]
    )
  }
  if (!compact) {
    const wheel = disc([s * limb * 0.97, -4.37, 0.41], side(s), 4.63, 16)
    wheel.ring(tar, 1.07, 1, -2.04, 1.74)
    wheel.ring(bright, 1, 0.83, 1.74, 2.16)
    wheel.ring(plate, 0.83, 0, 2.17)
    wheel.ring(heavy ? cyan : base, 0.56, 0.17, 2.23)
  }
  boot(f, l, id)
}
