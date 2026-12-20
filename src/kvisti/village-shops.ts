import { Kit, cherry, cream, gold, petrol, pi, pine, pink, plum, sides, snow } from './village-kit.ts'

const roofs = [cherry, 0x10a0aa, 0x9a67d9, 0xec554b, 0x2d83c9, 0xf45c90]
const walls = [0xffc460, 0xfff2db, 0xffa4d7, 0x66ceca, 0xff9673, 0xa2a0ff]
const glass = [0xffc85d, 0x78e0eb, 0xaef8ff, 0xffcb64, 0xffdc86, 0x99ecff]

function cross(k: Kit, y: number, z: number) {
  k.box(cream, 0, y, z, 1.53, 1.53, 0.16)
  k.box(cherry, 0, y, z + 0.13, 1.21, 0.42, 0.12)
  k.box(cherry, 0, y, z + 0.13, 0.42, 1.21, 0.12)
}

export function house(k: Kit, style: number, winter: boolean, main = false) {
  const tint = style % roofs.length
  const wall = walls[tint],
    roof = roofs[tint]
  const hospital = main && style === 1,
    mall = main && style === 2
  const height = mall ? 5.35 : hospital ? 4.7 : style > 5 ? 4.25 : 3.35
  const trim = tint % 2 ? 0x2f7296 : 0x75518b
  const gable = mall ? 1.45 : 2.45
  const frame = style === 0 ? 0x965342 : trim

  // The door is centred at +Z. Matching cornices wrap around all four sides.
  k.box(wall, 0, height / 2, 0, 6.8, height, 4.4)
  k.box(trim, 0, 0.28, 0, 6.96, 0.54, 4.52)
  k.box(cream, 0, 0.55, 0, 7.07, 0.16, 4.59)
  k.box(frame, 0, height - 0.08, 0, 7.14, 0.26, 4.63)
  k.shape('gable', wall, 0, height, 0, 6.8, gable, 4.4)
  const angle = Math.atan2(gable, 3.4)
  const length = Math.hypot(3.4, gable) + 0.64
  for (const s of sides) {
    for (const t of sides) k.box(cream, 3.33 * s, height * 0.5, t * 2.15, 0.29, height, 0.29)
    const y = height + gable * 0.46
    k.box(roof, s * 1.82, y, 0, length, 0.42, 5.36, -s * angle)
    k.box(winter ? snow : roof, s * 1.82, y + 0.29, 0, length + 0.05, 0.24, 5.45, -s * angle)
    for (const t of sides) {
      k.box(cream, s * 1.82, y - 0.12, 2.68 * t, length, 0.18, 0.14, -s * angle)
      if (main) {
        for (let j = 0; j < 5; j++) {
          const x = 0.4 + j * 0.75
          k.shape(
            'light',
            j % 2 ? 0xff9967 : 0xffed96,
            s * x,
            height + gable - Math.tan(angle) * x - 0.14,
            2.77 * t,
            0.19,
          )
        }
      }
    }
  }
  k.box(frame, -2.05, height + 1.2, -0.92, 0.78, 3.1, 0.73)
  k.box(roof, -2.05, height + 2.66, -0.92, 1.05, 0.32, 0.94)
  k.box(winter ? snow : cream, -2.05, height + 2.86, -0.92, 1.15, 0.14, 1.04)

  function windowAt(x: number, y: number, z: number) {
    k.box(frame, x, y, z, 1.32, 1.62, 0.16)
    k.shape('pane', glass[tint], x, y, z + 0.09, 1.13, 1.42, 0.06)
    k.box(cream, x, y, z + 0.14, 1.16, 0.092, 0.06)
    k.box(cream, x, y, z + 0.14, 0.09, 1.54, 0.06)
    k.box(cream, x, y - 0.83, z + 0.11, 1.55, 0.15, 0.47)
    if (main) {
      k.box(roof, x, y - 0.94, z + 0.18, 1.4, 0.27, 0.42)
      for (let j = -2; j <= 2; j++) k.shape('bead', j % 2 ? pine : cherry, x + j * 0.26, y - 0.72, z + 0.34, 0.33)
    }
  }

  for (const s of sides) {
    windowAt(2.12 * s, 1.79, 2.22)
    if (main)
      for (const t of sides) {
        k.box(roof, 2.12 * s + t * 0.86, 1.81, 2.27, 0.36, 1.52, 0.11)
        for (let j = 0; j < 4; j++) k.box(frame, 2.12 * s + t * 0.86, 1.35 + j * 0.29, 2.34, 0.28, 0.055, 0.05)
      }
    k.place(0, 0, 0, (s * pi) / 2, () => {
      for (const t of sides) windowAt(1 * t, 1.79, 3.42)
      if (hospital) cross(k, 3.62, 3.48)
      if (mall) for (const t of sides) windowAt(t, 3.94, 3.42)
    })
  }
  k.place(0, 0, 0, pi, () => {
    for (const x of [-2, 0, 2]) windowAt(x, 1.79, 2.22)
  })

  k.box(frame, 0, 1.29, 2.27, 1.73, 2.56, 0.28)
  k.box(style === 0 ? cherry : petrol, 0, 1.21, 2.43, 1.45, 2.3, 0.11)
  k.box(cream, 0, 1.78, 2.5, 1.02, 0.87, 0.08)
  k.shape('pane', glass[tint], 0, 1.78, 2.55, 0.87, 0.72, 0.03)
  k.shape('ball', gold, 0.48, 1.04, 2.55, 0.18)
  k.box(cream, 0, 0.08, 2.57, 2.06, 0.16, 0.93)
  if (main) {
    for (let i = -4; i <= 4; i++) {
      const col = i % 2 ? cream : roof
      k.box(col, i * 0.29, 2.77, 2.73, 0.294, 0.16, 1.16)
      k.shape('ball', col, i * 0.29, 2.68, 3.25, 0.326, 0.42, 0.3)
    }
  }
  if (hospital) cross(k, height + 0.67, 2.3)
  else if (mall) {
    k.box(roof, 0, 4.26, 2.3, 5.8, 1.83, 0.23)
    k.shape('ring', gold, 0, 4.67, 2.5, 1.07, 1.18, 1.15)
    k.box(cream, 0, 4.13, 2.59, 1.51, 1.21, 0.22)
    k.shape('heart', cherry, 0, 4.13, 2.74, 0.83, 0.83, 0.14)
    for (const s of sides) k.shape('star', gold, s * 1.85, 4.3, 2.47, 1.04, 1.04, 0.38, -s * 0.28)
  } else {
    k.shape('ring', frame, 0, height + 0.68, 2.28, 1.38, 1.38, 2.4)
    if (main) k.shape('heart', cherry, 0, height + 0.68, 2.41, 0.99, 0.99, 0.19)
    else k.shape('star', gold, 0, height + 0.68, 2.4, 1, 1, 0.3)
  }
}

export function parcel(k: Kit, color: number, x: number, y: number, z: number, size: number) {
  const ribbon = color === gold ? cherry : gold
  k.place(x, y, z, 0.24 * x, () => {
    k.box(color, 0, 0.44 * size, 0, size, 0.87 * size, size)
    k.box(color, 0, 0.81 * size, 0, 1.08 * size, 0.21 * size, 1.08 * size)
    for (const s of sides) {
      k.box(ribbon, 0, 0.46 * size, 0, (s < 0 ? 0.19 : 1.1) * size, 0.94 * size, (s > 0 ? 0.19 : 1.1) * size)
      k.shape('ball', ribbon, s * 0.16 * size, 1.04 * size, 0, 0.39 * size, 0.2 * size, 0.22 * size, s * 0.46)
    }
  })
}

export function arcade(k: Kit) {
  k.box(plum, 0, 1.36, 0, 1.77, 2.72, 1.14)
  k.box(0x20b2d8, 0, 0.71, 0.42, 1.81, 1.35, 0.9)
  k.box(0x8841bc, 0, 1.22, 0.71, 1.98, 0.28, 0.73)
  for (const s of sides) {
    k.box(pink, s * 0.85, 1.47, 0.24, 0.12, 2.44, 0.99)
    k.shape('drum', gold, s * 0.58, 1.39, 0.87, 0.24, 0.09, 0.24)
  }
  k.shape('pane', 0x27214e, 0, 1.95, 0.6, 1.45, 1.03, 0.15)
  k.shape('ring', 0x5bffd7, -0.34, 1.95, 0.72, 0.58, 0.58, 1.5)
  for (const s of sides) k.shape('pane', 0xff5979, 0.34, 1.95, 0.72, 0.1, 0.69, 0.1, 0.78 * s)
  k.box(plum, 0, 1.48, 0.93, 0.085, 0.28, 0.085)
  k.shape('ball', cherry, 0, 1.68, 0.93, 0.26)
  k.box(0x25d1f6, 0, 2.7, 0.07, 2, 0.5, 1.53)
  for (const x of [-0.6, 0, 0.6]) k.shape('star', gold, x, 2.72, 0.87, 0.4, 0.4, 0.16)
  k.shape('heart', pink, 0, 0.66, 0.89, 0.64, 0.64, 0.13)
}

export function calendar(k: Kit) {
  k.box(pine, 0, 1.39, 0, 3.36, 2.55, 0.68)
  for (let i = 0; i < 24; i++) {
    const x = ((i % 6) - 2.5) * 0.52,
      y = 0.49 + Math.floor(i / 6) * 0.53
    k.box((i + Math.floor(i / 6)) % 2 ? cherry : cream, x, y, 0.39, 0.48, 0.48, 0.12)
    k.shape('star', gold, x, y, 0.48, 0.26, 0.26, 0.11)
  }
  k.box(cherry, 0, 2.64, 0, 3.65, 0.26, 0.98)
  k.box(gold, 0, 2.66, 0, 0.22, 0.31, 1.02)
  for (const s of sides) {
    k.shape('ring', gold, s * 0.34, 2.97, 0, 0.86, 0.51, 1.9, s * 0.44)
    parcel(k, s > 0 ? pink : pine, 1.62 * s, 0, 0.61, 0.65)
  }
}

export function wedding(k: Kit) {
  k.shape('drum', pink, 0, 0.018, 0, 5.12, 0.08, 5.12)
  k.shape('drum', cream, 0, 0.065, 0, 4.95, 0.036, 4.95)
  k.box(0xffb3ca, 0, 0.094, 0.36, 1.68, 0.04, 3.84)
  for (const s of sides) {
    k.shape('drum', cream, s * 1.75, 1.23, -0.82, 0.42, 2.45, 0.42)
    for (const y of [0.23, 2.36]) k.shape('drum', gold, s * 1.75, y, -0.82, 0.65, 0.21, 0.65)
    for (let i = 0; i < 7; i++) {
      const a = (i / 6) * pi * 0.5
      const x = 1.75 * s * Math.cos(a),
        y = 2.48 + 1.28 * Math.sin(a)
      k.shape('ball', 0x54bd89, x, y, -0.82, 0.74)
      k.shape('ball', i % 2 ? cream : pink, x, y, -0.51, 0.5)
      k.shape('bead', gold, x, y, -0.29, 0.17)
    }
    for (const t of sides) {
      k.box(cream, s * 1.72, 0.31, t * 0.52 + 1.12, 0.52, 0.59, 0.52)
      k.shape('heart', t === s ? pink : cherry, s * 1.72, 0.86, t * 0.52 + 1.12, 0.52, 0.52, 0.23, 0.22 * t)
    }
  }
  k.shape('heart', cherry, 0, 3.73, -0.19, 1.12, 1.05, 0.26)
}
