import { Color, Float32BufferAttribute, LatheGeometry, Mesh, MeshLambertMaterial, Vector2 } from 'three'
import {
  Kit,
  bulbs,
  cherry,
  cream,
  gold,
  petrol,
  pi,
  pine,
  pink,
  plum,
  sides,
  snow,
  type Point,
} from './village-kit.ts'
import { parcel } from './village-shops.ts'

function orchard(k: Kit, season: number) {
  const wood = 0x925344
  const leaves = [
    [0xff8dbf, 0xffc5da, 0xf071a4],
    [0x34b47a, 0x9add60, 0x1d8d64],
    [0xf87542, 0xffb23d, 0xd74546],
  ][season - 1]
  k.shape('drum', wood, 0, 1.89, 0, 0.95, 3.47, 0.95)
  k.shape('ball', leaves[0], 0, 4.77, 0, 4.42, 4.91, 4.42)
  for (let i = 0; i < 13; i++) {
    k.place(0, 0, 0, i * 2.4, () => {
      const y = 3.36 + i * 0.235,
        z = 1.58 - Math.max(0, y - 4.9) * 0.5
      k.beam([0, y - 1.75, 0], [0, y, z], 0.32, wood)
      k.shape('ball', leaves[i % 3], 0, y, z, 2.68, 2.42, 2.43)
      k.shape('ball', season === 1 ? cream : cherry, 0, y + 0.24, z + 1.14, 0.39)
      k.shape('light', bulbs[i % 5], 0, y - 0.92, z + 0.59, 0.25)
    })
  }
}

export function tree(k: Kit, season: number) {
  k.shape('drum', cherry, 0, 0.13, 0, 5.63, 0.26, 5.63)
  k.shape('drum', gold, 0, 0.23, 0, 5.69, 0.065, 5.69)
  k.shape('drum', cream, 0, 0.28, 0, 5.52, 0.056, 5.52)
  k.shape('drum', 0x7d423a, 0, 0.74, 0, 1, 1.32, 1)
  for (let i = 0; i < 17; i++) {
    const a = (i / 17) * pi * 2
    parcel(
      k,
      [pink, petrol, cherry, 0x897cff, gold][i % 5],
      2.21 * Math.sin(a),
      0.3,
      2.21 * Math.cos(a),
      i % 3 ? 0.55 : 0.8,
    )
  }
  if (season) return orchard(k, season)
  for (let j = 0; j < 4; j++) {
    const h = 3.34 - 0.4 * j,
      r = 2.6 - j * 0.51,
      y = 1.03 + j * 1.17
    k.shape('cone', j % 2 ? pine : 0x0aa57e, 0, y + h / 2, 0, r * 2, h, r * 2)
    k.shape('cone', snow, 0, y + h * 0.73, 0, r * 1.2, h * 0.58, r * 1.2)

    // Boughs, scalloped gold swags and hanging glass ornaments.
    let prev: Point | undefined
    const n = 48 - 8 * j
    for (let i = 0; i <= n; i++) {
      const a = (2 * pi * i) / n + (j * pi) / n
      const x = Math.sin(a),
        z = Math.cos(a)
      const dip = 0.3 + Math.cos((i * pi) / 4) * 0.145
      const radius = r * (1 - dip / h) + 0.064
      const point: Point = [radius * x, y + dip, radius * z]
      if (prev) k.beam(prev, point, 0.045, gold)
      prev = point
      if (i === n) continue
      if (i % 2 === 0) {
        const color = [cherry, gold, 0x79edff, pink, 0xa57aff][(i / 2 + j) % 5]
        const rr = r + 0.02
        k.shape('drum', gold, rr * x, y + 0.14, rr * z, 0.106, 0.14, 0.106)
        k.shape('ball', color, rr * x, y - 0.045, rr * z, 0.35)
        k.shape('light', cream, (rr + 0.1) * x + 0.036, y + 0.03, (rr + 0.1) * z + 0.04, 0.075)
        const dist = r * 0.59
        k.shape('ball', snow, dist * x, y + h * 0.47, dist * z, 0.835, 0.36, 0.51, 0, a)
      } else {
        k.shape('light', bulbs[i % bulbs.length], ...point, 0.205)
      }
    }
  }
  k.shape('drum', gold, 0, 6.71, 0, 0.118, 0.83, 0.118)
  k.shape('star', 0xffb21b, 0, 7.12, 0, 1.52, 1.52, 0.49)
  k.shape('star', 0xffe738, 0, 7.12, 0.09, 1.27, 1.27, 0.61)
  k.shape('star', gold, 0, 7.12, 0, 1.51, 1.51, 0.49, 0, pi / 2)
}

export function treeSparks(season: number) {
  const lamps = new Kit()
  for (let i = 0; i < 57; i++) {
    const angle = i * 2.39,
      y = 1.5 + i * 0.099
    const radius = season ? 2.45 + 0.62 * Math.cos((y - 4.1) * 0.84) : (8.5 - y) * 0.4 + 0.25
    const x = radius * Math.sin(angle),
      z = radius * Math.cos(angle)
    if (i % 4) lamps.shape('light', 0xffffb3, x, y, z, 0.17)
    else lamps.shape('star', 0xffdb33, x, y, z, 0.59, 0.59, 0.24, 0.38, angle)
  }
  return lamps.finish()
}

export function lamp(k: Kit, x: number, z: number) {
  k.place(x, 0, z, 0, () => {
    k.shape('drum', petrol, 0, 0.15, 0, 0.59, 0.3, 0.59)
    k.shape('drum', plum, 0, 1.79, 0, 0.16, 3.43, 0.16)
    for (const y of [0.42, 2.09, 2.81]) k.shape('drum', gold, 0, y, 0, 0.225, 0.13, 0.225)
  })
  k.place(x, 0.73, z, 0, () => {
    k.box(petrol, 0, 2.85, 0, 0.69, 0.12, 0.69)
    k.shape('pane', 0xffe385, 0, 3.22, 0, 0.46, 0.71, 0.46)
    for (const s of sides) {
      for (const t of sides) k.box(petrol, 0.23 * s, 3.22, 0.23 * t, 0.055, 0.71, 0.055)
      k.shape('ball', cherry, s * 0.16, 2.42, 0.11, 0.38, 0.32, 0.14, s * 0.3)
      k.box(cherry, s * 0.11, 2.23, 0.12, 0.14, 0.36, 0.06, s * 0.41)
    }
    k.shape('bead', gold, 0, 2.44, 0.19, 0.23)
    k.box(petrol, 0, 3.59, 0, 0.78, 0.13, 0.78)
    k.shape('cone', petrol, 0, 3.78, 0, 0.94, 0.36, 0.94)
    k.shape('ball', gold, 0, 4.01, 0, 0.21)
  })
}

export function snowman(k: Kit, scarf: number) {
  k.shape('ball', snow, 0, 0.49, 0, 1.32)
  k.shape('ball', snow, 0, 1.38, 0, 1.04)
  k.shape('drum', scarf, 0, 1.02, 0, 0.95, 0.18, 0.95)
  k.box(scarf, 0.22, 0.84, 0.51, 0.21, 0.53, 0.16, 0.14)
  k.shape('drum', plum, 0, 1.77, 0, 0.99, 0.09, 0.99)
  k.shape('drum', plum, 0, 1.98, 0, 0.7, 0.4, 0.7)
  k.shape('drum', scarf, 0, 1.91, 0, 0.72, 0.12, 0.72)
  k.shape('ball', 0xff8a30, 0, 1.33, 0.54, 0.23, 0.19, 0.34)
  for (const s of sides) {
    k.shape('ball', plum, s * 0.22, 1.46, 0.44, 0.115)
    k.shape('ball', pink, s * 0.3, 1.33, 0.38, 0.14, 0.075, 0.085)
    k.beam([s * 0.5, 0.76, 0], [s * 0.92, 1.13, 0], 0.076, 0x9e5738)
    k.shape('ball', scarf, s * 0.93, 1.15, 0, 0.25, 0.31, 0.23, -s * 0.48)
  }
}

export function portal(k: Kit) {
  k.shape('drum', 0xa675f9, 0, 0.06, 0, 4.8, 0.13, 3.1)
  k.shape('drum', 0x5bddf3, 0, 0.15, 0, 4.25, 0.08, 2.67)
  for (let i = 0; i < 5; i++) {
    const d = 5.05 - i * 0.38
    k.shape('ring', [0xff588c, 0xff9a41, 0xffed55, 0x3cddbe, 0x78a6fc][i], 1e-3 * i, 1.48, 0, d, d, 7)
  }
  for (const s of sides) {
    for (let i = 0; i < 5; i++) k.shape('ball', snow, s * (1.45 + 0.3 * i), 0.3 + 0.58 * Math.sin(i * 0.78), 0.53, 1.05)
    k.shape('star', gold, s * 2.44, 1.69, 0.48, 0.85, 0.85, 0.26, -s * 0.23)
  }
}

export function airship() {
  const k = new Kit()
  const profile = [
    [0.71, -2.04],
    [1.73, -0.93],
    [2.12, -0.18],
    [2.17, 0.7],
    [1.83, 1.63],
    [1.15, 2.25],
    [0.51, 2.48],
    [0, 2.54],
  ]
  const fabric = new LatheGeometry(
    profile.map(([r, y]) => new Vector2(r, y)),
    24,
  ).toNonIndexed()
  const colors: number[] = []
  const tint = new Color()
  const uv = fabric.attributes.uv
  for (let i = 0; i < uv.count; i += 3) {
    const stripe = Math.floor((uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2)) * 4)
    tint.setHex([cherry, gold, cherry, cream][stripe % 4])
    for (let j = 0; j < 3; j++) colors.push(tint.r, tint.g, tint.b)
  }
  fabric.setAttribute('color', new Float32BufferAttribute(colors, 3))
  k.shape('drum', gold, 0, -2.02, 0, 1.63, 0.35, 1.63)
  for (const s of sides)
    for (const t of sides) k.beam([s * 0.82, -1.84, t * 0.82], [s * 0.47, -3.4, t * 0.47], 0.082, plum)
  k.box(0xb86737, 0, -3.37, 0, 1.29, 0.75, 1.29)
  k.box(gold, 0, -3.01, 0, 1.41, 0.18, 1.41)
  k.shape('star', gold, 0, -3.37, 0.7, 0.66, 0.66, 0.16)
  const balloon = k.finish()
  balloon.add(new Mesh(fabric, new MeshLambertMaterial({ vertexColors: true })))
  balloon.scale.setScalar(1.47)
  return balloon
}
