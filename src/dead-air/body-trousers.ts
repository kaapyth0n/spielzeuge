import type { Bone } from 'three'
import { cast } from './actors-head'
import type { Body, Limb } from './actors-motion'
import { ink, black, pearl, sides, silver, steel, tau, type Pattern, type V } from './actors-mesh'
import { clamp, mix, sample, signed, stud } from './body-cut'

const fabric = [0x282039, 0x44404a, 0x2b2443, 0, 0, 0, 0x1b2554, 0x2d303e, 0x3c1931]
const piping = [0xbc2435, 0x8f7850, 0xffb025, 0, 0, 0, 0x6daaff, 0xaf5629, 0xd22955]
const footwear = [0x2b2339, 0x493438, 0xdad7e9, 0, 0, 0, 0x252350, 0x342939, 0x1b162c]
const top = [-53.1, -61.54, -58.72, 0, 0, 0, -49.3, -65.71, -69.15]
const beltHeight = [8.15, 6.32, 7.63, 0, 0, 0, 8.7, 7.41, 12.41]

export function waist(g: Pattern, id: number) {
  const [, , , , , , glow, man] = cast[id]
  const tall = id === 8
  const wide = id === 7 || id === 1
  const w = man ? 1.19 : id === 2 ? 0.99 : 1
  const d = man ? 1.14 : 1
  const h = beltHeight[id],
    y = h - 2
  g.rim = 0.86
  const width = tall ? 14.1 : 15.36
  const depth = tall ? 10.88 : 11.86
  g.loft(
    ink,
    [
      [y - 2.34, (width + 1) * w, (depth + 0.58) * d, -0.92],
      [y + 2.01, width * w, (depth - 0.29) * d, -0.51],
    ],
    20,
    0.88
  )
  const front = (depth - 0.59) * d
  if (tall) {
    g.loft(
      0x632044,
      [
        [y + 0.61, width + 0.59, depth - 0.09, -0.45],
        [y + 1.21, width + 0.45, depth - 0.26, -0.47],
      ],
      20,
      0.88
    )
    for (const s of sides)
      g.line(
        silver,
        [
          [s * 3.11, y + 1.61, front],
          [s * 3.71, y, front + 0.23],
          [s * 2.88, y - 1.42, front + 0.38],
          [0, y - 1.29, front + 0.51],
        ],
        0.39
      )
    stud(g, 0, y + 0.34, front + 0.29, 0.94, glow)
  } else if (id === 6) {
    g.line(
      steel,
      [
        [-5.7, y + 1.62, front - 0.65],
        [0, y - 1.59, front + 0.72],
        [5.7, y + 1.62, front - 0.65],
      ],
      1.07
    )
    g.line(
      glow,
      [
        [-2.81, y + 0.22, front + 0.88],
        [0, y - 1.53, front + 1.6],
        [2.81, y + 0.22, front + 0.88],
      ],
      0.36
    )
  } else {
    const x = id === 2 ? 3.9 : 0
    g.loft(
      wide ? 0x4a4254 : steel,
      [
        [y - 2, 3.98, 1.14, front, x],
        [y + 1.86, 3.84, 1.09, front, x],
      ],
      10,
      0.37
    )
    g.gem(ink, [x, y, front + 1.1], 2.42, 1.28, 0.6)
    g.line(
      glow,
      [
        [x - 1.66, y, front + 1.66],
        [x + 1.58, y, front + 1.66],
      ],
      0.42
    )
  }
  if (id !== 6)
    for (const s of sides) {
      const x = (width - 0.2) * w * s
      g.line(
        wide ? 0x675959 : 0x3f3b59,
        [
          [x * 0.62, y - 2.75, front * 0.87],
          [x * 0.61, y + 2.14, front * 0.82],
        ],
        1.04,
        [0, 0, 1],
        0.58
      )
      if ((s === 1) !== (id === 8 || id === 7)) continue
      // Cassette deck and spare tape. The coiled lead stays on the hip
      // and is independent of the moving scarf bone.
      const z = (tall ? -8.76 : -9.91) * d
      const radius = tall ? 4.7 : 3.9
      const cx = x * 0.81
      g.loft(
        black,
        [
          [y - 6.93, radius, 3.09, z, cx],
          [y - 0.52, radius + 0.35, 3.39, z, cx],
          [y + 2.39, radius, 2.9, z, cx],
        ],
        8,
        0.51
      )
      g.panel(
        tall ? 0x561b36 : ink,
        [cx - radius, y - 4.77, z - 2.8],
        [cx + radius, y - 4.77, z - 2.8],
        [cx + radius - 1, y + 0.86, z - 3.54],
        [cx - radius + 1, y + 0.86, z - 3.54]
      )
      for (const dir of sides) g.gem(cast[id][5], [cx + 2.08 * dir, y - 2.16, z - 3.37], 0.72, 0.68, 0.39, 5)
      g.line(
        piping[id],
        [
          [cx - 3, y + 0.21, z - 3.63],
          [cx + 3, y + 0.21, z - 3.63],
        ],
        0.51
      )
      if (tall)
        g.lock(
          ink,
          [
            [cx, y + 0.61, z - 2.13],
            [16.49, y + 1, z - 1.11],
            [17.17, y - 5.06, z - 1.87],
            [17.23, y - 5.91, -4.14],
            [13.93, y, -2.14],
          ],
          [0.16, 0.31, 0.29, 0.26, 0.23]
        )
    }
  if (id === 0 || id === 2) {
    const path: V[] = [
      [-12.6, 6.81, -7.2],
      [-15.17, 3.42, -11.81],
      [-14, -8.46, -14.51],
      [-16.65, -19.35, -15.08],
    ]
    g.line(piping[id], path, [1.76, 2.11, 2.36, 1.17], [0, 0, 1], 0.22)
    g.line(
      id === 0 ? 0xfd7356 : pearl,
      [
        [-15.79, -13.7, -15.23],
        [-16.34, -18.48, -15.49],
      ],
      [0.61, 0.12]
    )
  }
}

// The top half of each trouser leg meets its opposite half along the same
// centre seam. Below the gusset the two half ellipses smoothly become two
// complete elliptical sections. There is no separate rigid pelvis shell.
type Station = [y: number, rx: number, rz: number, x: number, z: number]
const leg: Station[] = [
  [15, 6.13, 9.58, 0, -0.11],
  [11.3, 6.72, 10.53, 0, -0.37],
  [7.68, 7.77, 11.06, 0, -0.87],
  [3.7, 8.72, 11.43, 0.11, -1.34],
  [0.11, 9.28, 11.83, 0.08, -1.32],
  [-3.72, 9.47, 11.77, 0.02, -0.92],
  [-7.21, 9.63, 11.14, -0.27, -0.55],
  [-10.83, 9.02, 10.43, -0.26, 0.06],
  [-14, 8.67, 9.83, -0.2, 0.51],
  [-18.94, 8.26, 9.39, -0.07, 0.59],
  [-23.66, 7.64, 8.72, 0, 0.76],
  [-28.89, 6.74, 7.94, 0.04, 0.96],
  [-32.44, 6.07, 7.05, -0.08, 0.72],
  [-35.93, 5.63, 6.31, -0.17, 0.54],
  [-38.63, 5.48, 6.42, -0.22, 0.47],
  [-40.94, 5.54, 6.37, -0.17, 0.41],
  [-43.51, 5.47, 6.11, -0.13, 0.37],
  [-46.88, 5.63, 6.34, -0.11, -0.16],
  [-50.04, 6.08, 6.92, -0.06, -0.72],
  [-53.71, 6.31, 7.31, 0.04, -1.46],
  [-57.52, 6.21, 7.39, 0.16, -1.36],
  [-61.21, 5.84, 6.88, 0.21, -1.22],
  [-65.74, 5.06, 5.97, 0.16, -0.87],
  [-69, 4.48, 5.13, 0.11, -0.54],
  [-73.54, 3.81, 4.54, 0.06, -0.29],
  [-77.34, 3.57, 4.19, 0.02, 0.23],
  [-81.97, 3.42, 4.09, 0, 0.26],
]
export function trousers(g: Pattern, id: number, b: Body, l: Limb) {
  const { s, hip, knee, ankle } = l
  const [, , , , , , glow, man] = cast[id]
  const loose = id === 1 || id === 7
  const tall = id === 8
  const heel = top[id],
    c = fabric[id],
    accent = piping[id]
  const hx = Math.abs(hip.position.x)
  const rise = beltHeight[id] + 1.14
  const thighWidth = man ? 1.13 : tall ? 0.973 : id === 2 ? 0.98 : 1
  const cuff = man ? 1.14 : 1
  const rows = leg.filter((r) => r[0] < rise && r[0] > heel)
  const shaft = leg.filter((r) => r[0] <= heel)
  rows.push([heel, shaft[0][1], shaft[0][2], shaft[0][3], shaft[0][4]], ...shaft)
  rows.unshift([rise, 7.25, 10.09, 0, -0.34])
  g.at(hip)
  function section(y: number): Station {
    let j = 0
    while (j < rows.length - 2 && rows[j + 1][0] > y) j++
    return sample(rows, (j + clamp((rows[j][0] - y) / (rows[j][0] - rows[j + 1][0]))) / (rows.length - 1))
  }
  function point(station: Station, u: number, offset = 0): V {
    const [y, rx, rz, x, z] = station
    const a = tau * (u - 0.25)
    const sn = Math.sin(a),
      cs = Math.cos(a)
    const spread = clamp((-y - 12) / 17),
      boot = clamp((-y - heel) / 8)
    const bulk = loose ? (id === 7 ? 1.81 : 1.55) * spread : 0
    const cuffFold = loose ? Math.max(0, 1 - Math.abs(y - heel - 2.45) / 4.3) : 0
    const flare = tall ? 1.29 * clamp((-y - 55) / 15) : 0
    const add = bulk + cuffFold * 1.03 + flare + 0.39 * boot
    const ly = rx * thighWidth + add
    const lz = rz * thighWidth + add
    const thighX = hx + x + sn * (ly + offset)
    const thighZ = z + cs * (lz + offset)
    const waistAngle = Math.PI * u
    const bodyW = (15.25 - 0.36 * (y - 8)) * thighWidth
    const bodyD = (10.97 - 0.227 * (y - 8)) * thighWidth
    const seat = clamp((-y + 6.6) / 17.4)
    const dist = clamp((8.84 - y) / 16.61)
    const mixAt = dist + (1 - dist) * seat * (0.45 * Math.max(0, sn))
    const atSeam = Math.max(0, 1 - Math.min(u, 1 - u) * 7) * clamp((y + 14) / 3.17)
    const localX = mix((bodyW + offset) * signed(Math.sin(waistAngle), 0.91), thighX, mixAt) * (1 - atSeam)
    const localZ = mix((bodyD + offset) * Math.cos(waistAngle) - 0.87, thighZ, mixAt)
    return [s * (localX - hx), y, localZ]
  }
  function weights(x: number, y: number, z: number): [Bone, number][] {
    if (y > -21) {
      const inside = clamp(1 - Math.abs(s * x + hx) / 9)
      const glute = clamp((-z - 2) / 12)
      const pelvis = clamp((y + 14.2 + inside * 4.3 - glute * 2.71) / 21.8)
      const seam = 0.5 * clamp(1 - Math.abs(s * x + hx) / 4.3) * clamp((y + 14) / 3.17)
      const other = b.limbs[s === 1 ? 0 : 1].hip
      return [
        [hip, (1 - pelvis) * (1 - seam)],
        [b.pelvis, pelvis],
        [other, (1 - pelvis) * seam],
      ]
    }
    if (y > -62) {
      // A longer falloff over the kneecap retains the front contour in
      // flexion. The fold at the back crosses a shorter radius.
      const distance = 7.6 + clamp(z / 5.31) * 3.1
      const w = clamp(0.5 - ((y + 41) * 0.5) / distance)
      return [
        [hip, 1 - w],
        [knee, w],
      ]
    }
    const w = clamp((-y - 73.8) / 11.81)
    return [
      [knee, 1 - w],
      [ankle, w],
    ]
  }
  const p = (u: number, y: number, o = 0) => point(section(y), u, o)
  const patch = (color: number, cols: number, levels: number, f: (u: number, v: number) => V) => {
    g.patch(color, cols, levels, f, (u, v) => weights(...f(u, v)))
  }
  function band(color: number, y0: number, y1: number, o: number, u0 = 0, u1 = 1, cols = 14, count = 1) {
    // Return both lips of a band into the underlying fabric. A flat
    // cylinder would visibly detach from the calf during a high kick.
    patch(color, cols, count + 2, (u, v) => {
      const j = Math.round(v * (count + 2))
      return p(mix(u0, u1, u), mix(y0, y1, clamp((j - 1) / count)), j <= 0 || j >= count + 2 ? -0.12 : o)
    })
  }
  function strip(color: number, path: V[], o = 0.46, cols = 1) {
    patch(color, cols, path.length - 1, (u, v) => {
      const [a, y, w] = sample(path, v)
      return p(a + (2 * u - 1) * w, y, o + 0.19 * (1 - Math.abs(2 * u - 1)))
    })
  }
  g.rim = loose ? 0.53 : 0.84
  const cuffIndex = rows.length - shaft.length - 1
  patch(c, 14, cuffIndex, (u, v) => point(rows[Math.round(v * cuffIndex)], u))
  patch(footwear[id], 14, shaft.length, (u, v) => point(rows[cuffIndex + Math.round(v * shaft.length)], u))
  if (loose) {
    for (const height of [-12.86, -31.12, -53.3]) {
      strip(
        0x1d1b32,
        [
          [0.13, height - 1, 0.001],
          [0.26, height, 0.018],
          [0.4, height + 3, 0.014],
          [0.521, height + 6, 0.001],
        ],
        0.36
      )
      strip(
        id === 1 ? 0x5e5662 : 0x484658,
        [
          [0.18, height - 3, 0.001],
          [0.33, height - 1, 0.013],
          [0.451, height + 3, 0.002],
        ],
        0.35
      )
    }
    if (id === 1) band(ink, -8.91, -11.31, 0.36)
    const base = (u: number, y: number, d = 0.29) => p(u, y, d)
    // Diagonal opening of a work pocket and reinforced seam.
    patch(id === 7 ? 0x1e1e33 : 0x302a3f, 4, 1, (u, v) => base(0.29 + u * 0.16, -1.7 - 5 * u - v * 0.89, 0.41))
    patch(id === 7 ? 0x965138 : 0x625465, 4, 1, (u, v) => base(0.29 + u * 0.16, -2.71 - 5 * u - v * 0.29, 0.44))
    const rx = cuff * 9.41
    if (s < 0 || id === 1) {
      g.loft(
        id === 1 ? 0x353444 : black,
        [
          [-25, 3, 5.24, 0.14, s * (rx - 1)],
          [-22.3, 3.47, 5.89, 0.12, s * (rx - 0.22)],
          [-13.7, 3.46, 6.13, 0.22, s * rx],
          [-11.3, 3.34, 5.94, 0.25, s * rx],
        ],
        10,
        0.56
      )
      g.loft(
        ink,
        [
          [-16.39, 3.81, 6.29, 0.2, s * rx],
          [-12.11, 3.83, 6.09, 0.24, s * rx],
        ],
        10,
        0.48
      )
      g.gem(accent, [s * (rx + 3.68), -14.64, 0.53], 0.39, 0.71, 0.86)
    }
    if (id === 7) {
      band(0xd66a25, -55.72, -58.11, 0.61)
      band(steel, -58.31, -59.76, 0.66)
    } else {
      band(0x413b3f, -44.3, -46.61, 0.58)
      band(ink, -33.16, -46.9, 0.61, 0.09, 0.41, 8, 4)
      band(0x494653, -34.53, -45.42, 1.08, 0.119, 0.379, 7, 5)
      for (let j = 0; j < 3; j++) {
        patch(0x312c3f, 6, 1, (u, v) =>
          p(0.14 + 0.22 * u, -36.76 - 2.55 * j - 0.61 * v - 0.86 * Math.sin(Math.PI * u), 1.28)
        )
      }
    }
  } else {
    const seam: V[] = [
      [0.49, -4, 0.013],
      [0.47, -13, 0.015],
      [0.46, -27, 0.018],
      [0.49, -34, 0.011],
      [0.45, -49, 0.014],
      [0.451, heel, 0.009],
    ]
    strip(id === 2 ? accent : id === 6 ? 0x4255a6 : ink, seam, 0.21)
    if (id === 0 && s === 1) {
      band(ink, -13.21, -17.67, 0.42)
      band(ink, -23, -25.61, 0.42)
      g.loft(
        0x40263e,
        [
          [-25, 2.5, 4.73, 0.27, 7.69],
          [-15, 2.83, 5.21, 0.33, 8.23],
          [-13, 2.73, 5.11, 0.2, 8.49],
        ],
        10,
        0.56
      )
      band(accent, -16, -17, 2.41, 0.42, 0.56, 4)
      g.gem(steel, [9.78, -17.2, 4.92], 0.74, 1.04, 0.46, 6)
    }
    if (id === 2) {
      band(ink, -29.3, -31.19, 0.43)
      strip(
        pearl,
        [
          [0.52, -5.3, 0.001],
          [0.51, -18.22, 0.011],
          [0.495, -29.39, 0.008],
        ],
        0.32
      )
    }
    if (!tall) {
      strip(
        id === 6 ? 0x3c4d93 : 0x4d435d,
        [
          [0.36, -11, 0.002],
          [0.352, -16.2, 0.016],
          [0.334, -21, 0.013],
          [0.317, -26, 0.009],
          [0.311, -29.61, 0.006],
          [0.32, -34.56, 0.002],
        ],
        0.23
      )
      strip(
        0x14162d,
        [
          [0.12, -29, 0.001],
          [0.15, -34.21, 0.012],
          [0.165, -39.51, 0.018],
          [0.171, -44.3, 0.001],
        ],
        0.3
      )
      patch(ink, 4, 1, (u, v) => p(0.28 + u * 0.173, -0.84 - 5.3 * u - 0.76 * v, 0.37))
      if (id === 2) patch(accent, 4, 1, (u, v) => p(0.28 + u * 0.168, -1.56 - 5.3 * u - 0.27 * v, 0.48))
    }
    if (tall) {
      strip(
        0x76294a,
        [
          [0.4, -5, 0.001],
          [0.39, -12, 0.009],
          [0.362, -19, 0.016],
          [0.34, -24.12, 0.001],
        ],
        0.25
      )
      strip(
        0x1c142e,
        [
          [0.13, -32, 0.001],
          [0.15, -40, 0.012],
          [0.151, -47.54, 0.013],
          [0.162, -54.23, 0.001],
        ],
        0.23
      )
    }
    strip(
      ink,
      [
        [0.54, -9.41, 0.002],
        [0.69, -11.33, 0.034],
        [0.81, -15.92, 0.001],
      ],
      0.32
    )
    strip(
      tall ? 0x6d2847 : 0x3c3552,
      [
        [0.53, -9.11, 0.001],
        [0.67, -9.83, 0.017],
        [0.81, -12.16, 0.001],
      ],
      0.32
    )
  }
  if (g.pilot) {
    // Wide, tapered darts on the trailing thigh, plus the narrow piping on
    // either side of the Achilles strap seen during the upstroke.
    const inset = loose ? 0x282436 : 0x161335
    const light = loose ? 0x877363 : id === 2 ? 0x7067a6 : 0x63557c
    strip(
      inset,
      [
        [0.542, -1, 0.008],
        [0.57, -13, 0.069],
        [0.67, -28, 0.036],
        [0.58, -36, 0.003],
      ],
      0.48,
      3
    )
    strip(
      light,
      [
        [0.596, -6, 0.002],
        [0.653, -15, 0.016],
        [0.718, -29, 0.004],
      ],
      0.62
    )
    strip(
      id === 1 ? 0x99713b : accent,
      [
        [0.53, -6, 0.013],
        [0.528, -20, 0.021],
        [0.63, -33, 0.001],
      ],
      0.77
    )
    strip(
      inset,
      [
        [0.525, -33, 0.008],
        [0.718, -38, 0.021],
        [0.904, -36, 0.001],
      ],
      0.54
    )
    strip(
      light,
      [
        [0.536, -32, 0.004],
        [0.721, -36, 0.012],
        [0.855, -35, 0.002],
      ],
      0.64
    )
    g.rim = 0.392
    const at = (u: number, v: number, o: number) => p(u, heel - 1 - (73.61 + heel) * v, o)
    patch(inset, 5, 8, (u, v) => at(0.662 + 0.176 * u, v, 0.91))
    patch(id === 2 ? ink : accent, 1, 8, (u, v) => at(0.635 + 0.027 * u, v, 1.04))
    g.rim = 4.08
    patch(id === 1 ? 0xff855d : 0x68fff1, 3, 7, (u, v) =>
      at(0.75 + (u - 0.5) * (0.068 - v * 0.041), 0.13 + 0.84 * v, 1.26)
    )
    // A faceted roadside reflector. The facets catch the neon on the
    // outside of the boot even when its heel has already left the ground.
    g.rim = 0.392
    patch(ink, 6, 3, (u, v) => p(0.455 + u * 0.231, -64.54 - 4.81 * v - u * 1.83, 1.19))
    const reflect = id === 2 ? 0x29ffe1 : 0xff7c3d
    for (let i = 0; i < 2; i++) {
      const lo = 0.476 + i * 0.102
      g.rim = 4.047
      patch(reflect, 3, 2, (u, v) => p(lo + u * 0.072 - 0.024 * v, -65.43 - 2.85 * v - (i + u) * 0.73, 1.47))
      g.rim = 0.392
      patch(pearl, 3, 1, (u, v) => p(lo + u * 0.072, -65.41 - 0.8 * v - (i + u) * 0.73, 1.59))
    }
    g.rim = 0.86
  }
  g.rim = 1.02

  band(id === 2 ? ink : accent, heel + 0.33, heel - 1.65, 0.68)
  if (id === 0 || id === 6) {
    const blue = id === 6
    if (!blue) {
      band(0x691733, -35.71, -44.79, 0.67, 0.085, 0.42, 8, 5)
      band(0x35253d, -36.74, -44.14, 1.08, 0.134, 0.37, 7, 4)
      for (const y of [-38.57, -41.24])
        patch(ink, 4, 1, (u, v) => p(0.16 + 0.18 * u, y - 0.74 * v - 0.78 * Math.sin(u * Math.PI), 1.31))
      patch(0xd4444c, 4, 1, (u, v) => p(0.16 + 0.18 * u, -39.27 - 0.42 * v - 0.78 * Math.sin(u * Math.PI), 1.32))
    }
    strip(
      blue ? steel : accent,
      [
        [0.14, heel - 1, 0.09],
        [0.18, heel - 6.3, 0.067],
        [0.21, -61.01, 0.047],
        [0.24, -69.2, 0.026],
        [0.25, -74.7, 0.002],
      ],
      0.59,
      4
    )
    strip(
      blue ? accent : 0xb62b40,
      [
        [0.59, heel - 1.8, 0.008],
        [0.62, heel - 7, 0.047],
        [0.635, -64, 0.021],
        [0.64, -72, 0.01],
        [0.59, -75.1, 0.003],
      ],
      0.67,
      3
    )
    band(glow, -69.14, -70.26, 0.68, 0.61, 0.85, 6)
  } else if (id === 2) {
    for (const y of [-64.91, -70.12, -74.83]) band(ink, y, y - 1.7, 0.56)
    band(accent, -62.51, -63.72, 0.59)
  } else if (tall) band(silver, -73.26, -74.06, 0.33)
  else for (const y of [-70.51, -75.31]) band(ink, y, y - 2.03, 0.59)
}

export function shoes(g: Pattern, id: number) {
  const [, , , , , , glow, man] = cast[id]
  const w = man ? 1.14 : 1,
    c = footwear[id]
  // Keep the contact hull and the ankle-to-ground distance of the rig.
  g.loft(
    ink,
    [
      [-8, 6.3 * w, 12.7 * w, 5.5],
      [-5.51, 6.61 * w, 12.97 * w, 5.5],
    ],
    10,
    0.64
  )
  const mid = id === 2 ? pearl : id === 1 ? 0x76513f : id === 7 ? 0x705349 : id === 8 ? 0x4e1b31 : piping[id]
  g.loft(
    mid,
    [
      [-6.34, 6.69 * w, 13.07 * w, 5.47],
      [-5.14, 6.66 * w, 13.04 * w, 5.36],
    ],
    10,
    0.57
  )
  g.loft(
    c,
    [
      [-5.46, 6.44 * w, 12.91 * w, 5.44],
      [-3.96, 6.32 * w, 12.61 * w, 5.31],
      [-2.57, 6.14 * w, 12.37 * w, 5.21],
      [-1.43, 5.87 * w, 11.64 * w, 4.63],
      [0.28, 5.54 * w, 9.14 * w, 2.65],
      [3.32, 5.27 * w, 6.42 * w, 0.43],
      [7.79, 4.98 * w, 5.46 * w, 0.13],
    ],
    14,
    0.66
  )
  if (id === 1 || id === 7) {
    g.loft(
      id === 1 ? 0x332332 : steel,
      [
        [-5.21, 6.37 * w, 5.18, 13.17 * w],
        [-3.92, 6.46 * w, 5.07, 13.27 * w],
        [-1.8, 5.89 * w, 4.64, 13.2 * w],
        [-0.87, 4.31 * w, 3.89, 12.53 * w],
      ],
      12,
      0.65
    )
  }
  // The tongue follows the instep and carries each lace in its own
  // local coordinates. Raised eyelets remain attached through ankle flex.
  const toe = (u: number, t: number, o = 0): V => {
    const [y, z] = sample(
      [
        [6.7, 6.11],
        [4.9, 6.64],
        [3.57, 7.13],
        [2.43, 8.35],
        [0.88, 10.96],
        [-0.04, 13.16],
      ],
      t
    )
    const a = u * 2 - 1
    return [a * 3.86 * w, y - 0.57 * a * a + o * 0.48, w * (z - 0.76 * a * a + o)]
  }
  g.patch(id === 2 ? pearl : id === 0 ? 0x4a2840 : ink, 6, 5, (u, v) => toe(u, v, 0.17))
  if (id === 8 || id === 6) {
    g.patch(id === 8 ? silver : steel, 6, 3, (u, v) => toe(u, 0.29 + u * 0.13 + v * 0.19, 0.68))
    g.patch(id === 8 ? 0x883448 : piping[id], 6, 1, (u, v) => toe(u, 0.32 + u * 0.13 + v * 0.041, 0.76))
  } else {
    const eye = id === 2 ? ink : id === 0 ? steel : 0x76513f
    for (let j = 0; j < 3; j++) {
      const t = 0.14 + j * 0.246
      for (const dir of sides) {
        const offset = dir > 0 ? 0.69 : 0.52
        g.patch(eye, 6, 1, (u, v) => toe(u, t + u * 0.13 * dir + 0.084 * v, offset))
      }
    }
  }
  g.line(
    glow,
    [
      [-4.57 * w, -3.39, -5.27 * w],
      [0, -3.21, -7.11 * w],
      [4.57 * w, -3.39, -5.27 * w],
    ],
    0.53
  )
}
