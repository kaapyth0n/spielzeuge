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
  ultra,
  umber,
  violet,
  voidInk,
  clamp,
  type Forge,
  type Skin,
} from './actors-forge'

// A racing glove, powered knuckle guard and segmented gold fingers share
// one skeleton. Four distinct pairs of hinges close into the palm with a
// separate thumb. The broad dorsal knuckles stay outside the grip.
function hand(f: Forge, l: Limb, id: number) {
  const { g, compact, section, box, stud, line } = f
  const { s, wrist, fingers, hand } = l
  const racer = id === 3,
    heavy = id === 4
  const w = id === 5 ? 1.14 : 1
  const bulk = racer ? 0.93 : heavy ? 1.18 : 1.13
  const ink = racer ? claret : heavy ? grape : umber
  const enamel = racer ? red : heavy ? violet : copper
  const light = racer ? pearl : heavy ? cyan : lemon
  const metal = racer ? tar : heavy ? alloy : brass
  g.at(wrist)
  g.rim = 0.392
  const palm = section(
    tar,
    [
      [2.04, 3.83 * bulk, 4.07 * w],
      [0.04, 3.44 * bulk, 4.08 * w],
      [-2.63, 3.28 * bulk, 4.67 * w],
      [-4.83, 2.77 * bulk, 4.73 * w],
      [-6.33, 2.43 * bulk, 4.57 * w],
      [-7.43, 1.66 * bulk, 3.91 * w],
      [-8.26, 0.41, 0.42],
    ],
    0.73,
    14
  )
  palm.band(ink, 0.52, 3.81, 0.17, 0.04 * s, 0.43 * s, 6)
  palm.band(enamel, 0.82, 3.19, 0.47, 0.067 * s, 0.374 * s, 6)
  palm.band(metal, 1.01, 1.41, 0.63, 0.084 * s, 0.319 * s, 6)
  if (!compact) {
    const knuck = (j: number) => ((j - 1.5) * 2.18 + 0.15) * w
    for (let j = 0; j < 4; j++) {
      const z = knuck(j)
      const d = j === 0 || j === 3 ? 0.61 : 0
      line(
        enamel,
        [
          [s * (3.46 * bulk - d), -2.87, z * 0.69],
          [s * (3.23 * bulk - d), -5.22, z],
          [s * (2.49 * bulk - d), -6.64, z],
        ],
        [0.68, 1.11, 0.96],
        [s, 0, 0],
        0.89
      )
      line(
        j === 1 ? light : metal,
        [
          [s * (4.23 * bulk - d), -2.67, z * 0.69],
          [s * (4.11 * bulk - d), -5.14, z],
          [s * (3.21 * bulk - d), -6.41, z],
        ],
        [0.11, 0.63, 0.71],
        [s, 0, 0],
        0.74
      )
    }
  }
  g.at(fingers)
  g.loft(
    ink,
    [
      [-1.42, 1.23, 4.26 * w],
      [0.21, 1.83, 4.53 * w],
      [1.87, 1.54, 4.21 * w],
    ],
    8,
    0.61
  )
  g.at(hand!.thumb)
  line(
    tar,
    [
      [0.09 * s, 0.16, -1.58],
      [-1.17 * s, -0.88, 0.41],
      [-2.19 * s, -2.16, 1.17],
      [-2.76 * s, -4.21, 1.19],
      [-2.94 * s, -5.56, 0.87],
    ],
    [1.67, 1.79, 1.46, 1.27, 0.79],
    [0, 0, 1],
    0.96
  )
  line(
    enamel,
    [
      [-0.28 * s, -0.46, 0.86],
      [-1.56 * s, -1.42, 1.83],
      [-1.92 * s, -2.24, 2.08],
    ],
    [1.11, 1.36, 0.91]
  )
  if (!compact)
    line(
      metal,
      [
        [-2.17 * s, -2.94, 1.97],
        [-2.71 * s, -4.19, 2.21],
        [-2.93 * s, -5.27, 1.47],
      ],
      [0.86, 0.94, 0.33]
    )
  for (let j = 0; j < 4; j++) {
    const { base, tip } = hand!.digits[j]
    g.at(base)
    const l = 2.56 * w
    const k = [0.88, 0.97, 1, 0.95][j] * w
    const end = [2.6, 3.17, 3.44, 3.04][j] * w
    g.loft(
      tar,
      [
        [-l - 0.54, 1.07 * k, 0.87 * k],
        [-l + 0.06, 1.27 * k, 0.94 * k],
        [-0.42, 1.33 * k, 1.09 * k],
        [0.84, 1.07 * k, 0.89 * k],
      ],
      compact ? 5 : 8,
      0.69
    )
    box(enamel, [s * 1.07 * k, -l * 0.47, 0], 0.63, 1.17 * k, 0.91 * k)
    if (!compact) {
      box(metal, [s * 1.71 * k, -l * 0.56, 0], 0.16, 0.47, 0.77 * k, 0.09)
      stud([1.37 * s, -l, 0.01], side(s), 0.49, edge)
    }
    g.at(tip)
    line(
      tar,
      [
        [0, 0.96, 0],
        [0.04 * s, -0.06, 0],
        [0, -end * 0.54, 0],
        [-0.41 * s, -end * 0.93, 0],
        [-0.69 * s, -end, 0],
      ],
      [0.86 * k, 1.09 * k, 1.03 * k, 0.88 * k, 0.47 * k]
    )
    if (!compact)
      line(
        metal,
        [
          [s * 1.16 * k, -0.26, 0],
          [s * 1.06 * k, -end * 0.46, 0],
          [s * 0.31, -end * 0.94, 0],
        ],
        [0.52 * k, 0.78 * k, 0.41 * k],
        [s, 0, 0],
        0.43
      )
  }
}

// A pocket recorder with two exposed reels identifies the shift patrol.
// It sits on the outside of the left bracer, clear of the hand IK.
function cartridge(f: Forge, s: number, dx: number) {
  const { g, compact, box, disc } = f
  g.rim = 0.26
  const layer = (paint: number, d: number, a: number, b: number, c: number) =>
    box(paint, [s * (dx + d), -12.14, 0.86], a, b, c)
  layer(voidInk, 0.14, 1.37, 5.91, 7.46)
  layer(plate, 0.74, 1.17, 5.43, 6.99)
  layer(pearl, 1.6, 0.6, 4.81, 6.44)
  layer(voidInk, 2.14, 0.31, 2.64, 5.27)
  for (const i of [-1, 1]) {
    const reel = disc([s * (dx + 2.51), -12.14, 0.86 + i * 2.83], side(s), 1.69, compact ? 9 : 13)
    reel.ring(amber, 1, 0.61, 0.01)
    reel.ring(copper, 0.61, 0, 0.03)
    if (!compact) reel.ring(voidInk, 0.37, 0, 0.07)
  }
  box(cyan, [s * (dx + 2.27), -8.51, 0.64], 0.21, 0.43, 4.76)
  box(red, [s * (dx + 2.27), -15.67, 3.61], 0.24, 0.39, 1.91)
}

export function arms(f: Forge, body: Body, l: Limb, id: number) {
  const { g, compact, section, disc, box, slab, line, patch, n, stud } = f
  const { s, shoulder, elbow } = l
  g.at(shoulder)
  g.rim = 0.392
  const fast = id === 3,
    heavy = id === 4
  const w = fast ? 0.93 : heavy ? 1.16 : 1.19
  if (fast) g.rim = 0.32
  const bind: Skin = ([x, y, z]) => {
    if (y > -12) {
      const t = 0.001 + 0.72 * clamp((y + 6.04 - s * x * 1.13) / 18.21)
      return [
        [shoulder, 1 - t],
        [body.chest, t],
      ]
    }
    const t = clamp(0.5 - (y + 28) / (14.27 + Math.max(0, -z) * 0.67))
    return [
      [shoulder, 1 - t],
      [elbow, t],
    ]
  }
  const flex = section(
    fast ? claret : tar,
    [
      [9.3, 0.74, 0.91, 0, -1.77 * s],
      [7.17, 6.76 * w, 7.28 * w, 0, -1.21 * s],
      [3.77, 8.74 * w, 9.37 * w],
      [0.28, 9.14 * w, 9.78 * w],
      [-6.3, 9.23 * w, 9.73 * w],
      [-11.77, 8.79 * w, 9.11 * w],
      [-17.63, 7.91 * w, 8.36 * w],
      [-20.83, 7.47 * w, 8.11 * w],
      [-23.11, 6.64 * w, 7.18 * w, 0.21],
      [-25.93, 6.19 * w, 6.41 * w, -0.47],
      [-28.46, 5.71 * w, 6.04 * w, -0.98],
      [-31.46, 5.69 * w, 6.11 * w, -0.77],
      [-35.24, 6.16 * w, 6.54 * w, 0.28],
      [-39.19, 5.43 * w, 6.03 * w, 0.17],
      [-45.11, 4.17 * w, 4.78 * w],
      [-49.82, 3.47 * w, 3.77 * w],
      [-52.19, 3.27 * w, 3.31 * w],
    ],
    0.89,
    16,
    bind
  )
  if (fast) {
    flex.band(red, 0.62, 5.36, 0.28)
    flex.band(pearl, 2.93, 4.83, 0.41)
    for (let j = 0; j < 6; j++) {
      const a = 1 / 16
      flex.band(voidInk, 2.96 + (j % 2) * 0.94, 3.86 + (j % 2) * 0.94, 0.53, s * (1 + j) * a, s * a, 2)
    }
    flex.band(hot, 4.87, 5.47, 0.36)
    flex.band(voidInk, 5.41, 7.14, 0.28)
    for (let j = 0; j < 2; j++) flex.band(j ? amber : pearl, 6.24 + j * 0.34, 6.44 + j * 0.34, 0.41)
    // Raglan panel over a padded seam.
    flex.band(pearl, 0.46, 2.57, 0.41, 0.143 * s, 0.207 * s, 5)
    flex.band(red, 0.76, 2.24, 0.59, 0.167 * s, 0.161 * s, 5)
    patch(
      pearl,
      n(7),
      2,
      (u, v) => flex.at(s * (0.19 + u * 0.121), 1.29 + 0.17 * v + 0.51 * (1 - Math.abs(2 * u - 1)), 0.84),
      bind
    )
  } else if (heavy) {
    // A broad motor over the humerus, crowned by a square crash guard.
    const x = 2.71 * s
    const pad = section(
      grape,
      [
        [15.32, 1, 1, -1.67, x],
        [14.57, 8.91, 10.17, -1, x],
        [11.13, 13.63, 14.67, -0.39, x],
        [5.41, 14.69, 15.72, 0, x],
        [-6.19, 14.66, 15.14, 0, x],
        [-11.27, 13.61, 14.67, 0.17, x],
        [-15.04, 11.31, 13.07, 0.31, x],
        [-16.47, 8.31, 8.54, 0.21, x],
      ],
      0.46,
      16
    )
    pad.band(violet, 1.13, 4.88, 0.31)
    pad.band(iris, 1.82, 2.13, 0.53)
    pad.band(tar, 3.17, 3.64, 0.52)
    pad.band(cyan, 3.24, 3.49, 0.62)
    pad.band(plate, 5.71, 6.33, 0.33)
    for (let j = 0; j < 3; j++) {
      const z = (j - 1) * 5.82
      box(tar, [s * 10.34, 12.41, z], 2.96, 2.51, 1.54)
      box(iris, [s * 11.04, 14.94, z], 2.21, 0.33, 1.04)
    }
    const cap = disc([16.23 * s, 1.31, 0], side(s), 9.19, 18)
    cap.ring(voidInk, 1.17, 1.13, -1.71, 1.63)
    cap.ring(edge, 1.13, 1.04, 1.63, 2.29)
    cap.ring(plate, 1.04, 0.93, 2.29)
    cap.ring(grape, 0.93, 0, 2.37, 2.49)
    cap.ring(iris, 0.87, 0.79, 2.63)
    cap.ring(ultra, 0.76, 0.64, 2.67)
    for (let j = -1; j < 2; j++) box(j ? iris : ice, [19.14 * s, 1.14 + j * 3, 0], 0.37, 0.81, j ? 3.81 : 5.11)
    if (!compact) for (let i = 0; i < 6; i++) stud(cap.at((Math.PI * i) / 3, 1.03, 2.44), side(s), 0.64)
    for (let j = 0; j < 3; j++) flex.band(j === 2 ? cyan : plate, 5.94 + j * 0.87, 6.54 + j * 0.87, 0.43)
  } else {
    // Gilded overlapping shoulder lames. Their volume deliberately falls
    // below the detachable discs mounted on the back of the ring model.
    const cap = section(
      umber,
      [
        [12.01, 0.36, 0.91],
        [9.46, 10.71, 11.47],
        [4.19, 12.23, 13.01],
        [0.81, 13.23, 14.01],
        [-9.16, 12.37, 13.37],
        [-14.39, 10.28, 11.46],
      ],
      0.73,
      18
    )
    cap.band(tar, 0.07, 4, 0.37)
    for (let j = 0; j < 3; j++) {
      const plate = (u: number, v: number, pad = 0): V => {
        const a = s * (u * 3.1 + 0.04),
          b = sin(u * Math.PI)
        const r = 12.4 + 3.99 * b + 2.63 * (1 - v) + pad - j * 0.28
        return [r * sin(a) * 0.89, 6.37 - j * 6.13 + 5.23 * b - v * 6.69, r * cos(a)]
      }
      g.patch(umber, n(14), 3, plate)
      g.patch(j === 0 ? scarlet : ruby, n(14), 2, (u, v) => plate(u, 0.17 + 0.67 * v, 0.41))
      g.patch(brass, n(14), 1, (u, v) => plate(u, 0.71 + 0.23 * v, 0.59))
      g.patch(lemon, n(14), 1, (u, v) => plate(u, 0.77 + 0.064 * v, 0.71))
      for (const k of [0.26, 0.74]) stud(plate(k, 0.47, 1.16), side(s), 0.83, brass)
    }
    cap.band(voidInk, 4.09, 4.83, 0.34)
    flex.band(brass, 6.07, 6.47, 0.67)
    flex.band(ruby, 6.56, 7.61, 0.39)
    flex.band(copper, 7.13, 7.44, 0.68)
  }
  // Elbow pivot. Its rounded bearing covers the inner fold at full guard.
  g.at(elbow)
  g.rim = 0.392
  const brace = fast ? red : heavy ? violet : ruby
  const border = fast ? pearl : heavy ? iris : brass
  const base = fast ? 6.6 : heavy ? 10.16 : 9.1
  const hinge = disc([s * (base - 0.81), 0.14, -1.18], side(s), base * 0.66, 16)
  hinge.ring(tar, 1.17, 1.03, -1.43, 1.37)
  hinge.ring(border, 1.03, 0.86, 1.39, 1.76)
  hinge.ring(plate, 0.86, 0.61, 1.76, 1.99)
  hinge.ring(voidInk, 0.61, 0, 2.01)
  hinge.ring(brace, 0.51, 0.19, 2.14)
  const bracer = section(
    fast ? claret : heavy ? grape : umber,
    [
      [1.04, base * 0.69, base * 0.77, -0.7],
      [-2.94, base * 0.96, base * 1.01],
      [-6.31, base * 1.07, base * 1.16, 0.39],
      [-14.74, base * 1.01, base * 1.07, 0.68],
      [-19.47, base * 0.78, base * 0.84, 0.49],
      [-21.74, base * 0.71, base * 0.78, 0.21],
      [-23.52, base * 0.62, base * 0.68],
      [-24.57, base * 0.41, base * 0.48],
    ],
    heavy ? 0.57 : 0.81,
    16
  )
  bracer.band(brace, 1.17, 3.92, 0.34)
  bracer.band(border, 1.51, 1.94, 0.47)
  bracer.band(fast ? amber : heavy ? cyan : lemon, 1.53, 1.64, 0.53)
  bracer.band(tar, 3.16, 3.71, 0.47)
  bracer.band(border, 4.34, 5.41, 0.41)
  bracer.band(tar, 5.74, 6.43, 0.34)
  if (s === -1) cartridge(f, s, base)
  else if (heavy) {
    for (let j = 0; j < 3; j++) {
      const h = -8.23 - 3.34 * j
      slab(
        j === 0 ? cyan : iris,
        grape,
        [
          [s * (base + 1.24), h, 8.6],
          [s * (base + 1.76), h + 1.17, 0.23],
          [s * (base + 1.37), h, -7.21],
          [s * (base + 0.57), h - 1.44, 0.37],
        ],
        [-s * 1.79, 0, 0]
      )
    }
  } else {
    patch(voidInk, n(13), 4, (u, v) => bracer.at(s * (0.14 + 0.22 * u), 2.02 + v, 1.11))
    for (let j = 0; j < 3; j++)
      patch(border, n(8), 1, (u, v) =>
        bracer.at(s * (0.159 + 0.18 * u), 2.07 + j * 0.26 + 0.16 * v + 0.19 * (1 - Math.abs(2 * u - 1)), 1.42)
      )
  }
  if (id === 5) {
    const guard: V[] = [
      [s * 9.31, -3.11, 4.16],
      [s * 12.67, -0.39, -1.13],
      [s * 12.06, 4.16, -7.89],
      [s * 8.46, -6.14, -6.82],
    ]
    slab(copper, umber, guard, [-1.49 * s, -1, 0])
    line(brass, guard.slice(0, 3), [0.34, 1.12, 0.043])
    for (let j = 0; j < 3; j++)
      bracer.band(j === 2 ? brass : copper, 2.11 + j * 0.34, 2.29 + j * 0.34, 0.76, -s * 0.13, s * 0.23, 6)
  }
  hand(f, l, id)
}
