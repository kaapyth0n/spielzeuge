import { Pattern, ink, pearl, sides, tau, type V } from './actors-mesh'

function comb(g: Pattern) {
  // A low swept fringe with a short fade around the ears.
  const dark = 0x141124,
    root = 0x211c30,
    coast = 0x392b45,
    shine = 0x715165
  g.loft(
    dark,
    [
      [20.9, 12.79, 12.34, -0.6],
      [23.43, 13.61, 14.01],
      [27, 12.8, 13.31],
      [30.33, 9.43, 10.36],
      [31.73, 6, 6.1],
      [32.18, 2, 2],
    ],
    32
  )
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const x = s * (9.04 + i * 0.62)
      g.lock(
        i % 2 ? root : dark,
        [
          [x, 24.27, 10 - i],
          [x + s * 0.73, 21, 10.76 - i],
          [x + s * 1.35, 18.3, 9.33 - i],
          [x + s * 1.11, 14.64 + i * 0.59, 6.92 - i],
        ],
        [1.68, 1.44, 0.88, 0.021],
        [s * 0.7, 0, 0.81],
        0.7
      )
    }
  }
  for (let i = 0; i < 17; i++) {
    const u = i / 16
    const a = 10.63 - u * 21.66
    const x = a + 1.12 * Math.sin(2.2 * i)
    const z = 15.02 - 0.047 * x * x
    const r = Math.sin(u * 19.34)
    const y = 30.12 - 0.021 * x * x + 0.79 * r
    const shade = i % 3 ? root : coast
    const d = (i % 3) * 0.65
    const points: V[] = [
      [x * 0.68, 26.26, -6.8],
      [x * 0.75 + 1.6, y + 0.37, 1.12],
      [x * 0.87 + 0.28, y + 0.94, z * 0.61],
      [x - 1.6, y - 0.16, z - 0.83],
      [x - 2.21, y - 2.31, z + 0.1],
      [x - 2.86, y - 4.1, z + 0.41],
      [x - 4.13 - r, y - 6.49 - d, z + 0.24],
    ]
    g.lock(shade, points, [2.46, 3.54, 3.82, 3.27, 2.12, 1.29, 0.04], [0, 0.58, 0.82], 0.66)
    if (i > 1) {
      const offset: V[] = points.map(([x, y, z], i) => [
        x - 0.31,
        y + [0, 2.47, 2.16, 1.43, 0.67, 0.5, 0.04][i],
        z + [0, 0.61, 1.68, 1.93, 1.21, 0.82, 0.16][i],
      ])
      g.lock(i % 3 ? dark : shine, offset, [0.01, 0.22, 0.33, 0.32, 0.16, 0.09, 0.02])
    }
  }
  for (let i = 0; i < 15; i++) {
    const u = i / 14
    const x = 12.4 - u * 22.38
    const z = 14.91 - 0.052 * x * x
    const bottom = 21.14 + Math.sin(7.81 * i) * 1.32 - 5.22 * Math.exp(-((i - 8) ** 2) / 3.3)
    const path: V[] = [
      [x + 1.1, 27.28, z - 5.64],
      [x + 1.54, 27.13, z - 1.12],
      [x + 0.26, 26.14, z + 1.03],
      [x - 1.58, 24.83, z + 1.09],
      [x - 3.23, 22.17, z + 0.63],
      [x - 3.11 + u, bottom, z - 0.62],
    ]
    g.lock(i % 4 ? root : coast, path, [2.1, 2.51, 2.02, 1.74, 1.22, 0.039], [0, 0.23, 1], 0.62)
    g.lock(
      i % 3 ? dark : shine,
      path.map(([x, y, z], i) => [x + 0.46, y, z + [0, 1.46, 1.33, 1.26, 0.91, 0.12][i]]),
      [0.04, 0.23, 0.26, 0.13, 0.09, 0.013]
    )
  }
}

function beard(g: Pattern) {
  for (const s of sides) {
    for (let k = 0; k < 8; k++) {
      const a = s * (3.46 + k * 0.67)
      const z = 13.82 - 0.051 * a * a
      g.lock(
        k % 3 ? 0x716072 : 0xa5919c,
        [
          [a, 8.28, z - 3.67],
          [a, 6.11, z - 0.73],
          [a * 0.94, 3.91, z + 0.26],
          [a * 0.6, 0.1, z - 0.38],
          [a * 0.44, -1.02, z - 1.36],
        ],
        [0.16, 1.38, 1.22, 0.81, 0.04],
        [0, 0.2, 1],
        0.56
      )
    }
    for (let j = 0; j < 4; j++) {
      const r = j * 0.52
      g.lock(
        j % 2 ? 0xa38e94 : 0x54475a,
        [
          [s * 6, 7.9 - r, 10.66],
          [s * 7.95, 7 - r, 10.16],
          [s * 8.46, 5.1 - r, 9.43],
          [s * 8.24, 2.34 - r, 9.16],
        ],
        [0.15, 0.66, 0.48, 0.06]
      )
    }
  }
}

export function detailHair(g: Pattern, id: number) {
  g.rim = 0.86
  if (id === 1) return comb(g)
  if (id === 7) beard(g)
  const [shade, base, glint] =
    id === 0
      ? [0x063350, 0x087687, 0x41d6d8]
      : id === 2
      ? [0x8e1441, 0xe22465, 0xff91b7]
      : id === 6
      ? [0x706a9e, 0xcac1d7, pearl]
      : id === 7
      ? [0x54475a, 0x9d8a90, 0xe3c6b3]
      : [ink, 0x42344f, 0x9e6192]
  for (let k = 0; k < 23; k++) {
    const a = tau * (k / 23 + 0.011)
    const x = Math.sin(a),
      z = Math.cos(a)
    const lift = id === 0 || id === 6 ? 1 : 0
    const radius = 14.78 + Math.cos(k * 11.37) * 1.22
    const y = 19.42 + Math.abs(z) * 3 + Math.sin(k * 17.53) * 1.48
    const path: V[] = [
      [x * 2, 30 + lift, z * 3],
      [x * 6.4, 32.2 + lift, z * 8.11],
      [x * 11.83, 30.23 + lift, z * 12.23],
      [x * radius, 26.83, z * 15],
      [x * (radius + 0.73), y + 1.61, z * 15.46],
      [x * (radius - 0.3), y - 1.77, z * 14.64],
    ]
    const radial: V = [x, 0.56, z]
    g.lock(k % 3 ? shade : base, path, [0.14, 0.28, 0.32, 0.27, 0.12, 0.021], radial, 0.62)
    const shift: V[] = path.map(([px, py, pz]) => [px + z * 0.43 + x * 0.12, py + 0.16, pz - x * 0.42 + z * 0.19])
    g.lock(k % 4 ? glint : shade, shift, [0.02, 0.12, 0.17, 0.13, 0.082, 0.01], radial, 0.57)
    if (k % 2 === 0 && Math.abs(z) < 0.91) {
      const curve: V[] = [
        [x * 9.16, 29.7, z * 9.71],
        [x * 14.72, 29.72, z * 15.71],
        [x * 17.92, 24.41, z * 17.2],
        [x * 17.74, 19.1, z * 16.6],
        [x * 16.7, 16.91, z * 16],
      ]
      g.lock(k % 4 ? base : shade, curve, [0.06, 0.12, 0.16, 0.09, 0.013], radial, 0.56)
    }
  }
  if (id === 0 || id === 2) {
    for (let j = 0; j < 7; j++) {
      const lift = (j % 3) * 1.16,
        dx = j * 1.26
      const x = id === 0 ? -8.44 + dx : 8.04 - dx
      const y = 18.32 + Math.cos(j * 16.93) * 1.35
      const z = 16.48 - 0.048 * x * x
      g.lock(
        j % 2 ? shade : base,
        [
          [x * 0.77, 29.31, z - 5.78],
          [x, 27.94, z - 1.66],
          [x, 24.42, z],
          [x + 0.57, 20.11, z - 0.34],
          [x + 1.53, y - lift, z - 1.43],
        ],
        [0.02, 0.22, 0.24, 0.14, 0.012]
      )
    }
  }
}
