import type { Prop } from './architecture'
import { feather, lantern, noren, panel, postersWall } from './architecture-prints'
import { cargo, logo, metal, sticker, stripes, vending } from './architecture-atlas'
import {
  aqua,
  dark,
  edge,
  gold,
  ink,
  iron,
  pink,
  sides,
  white,
  type Street,
  type Vec,
  type Batch,
} from './architecture-mesh'
import { rng } from './engine'

export function antenna({ solid: s, lights: l }: Street, x: number, y: number, z: number, h: number) {
  const feet = (t: number, i: number): Vec => {
    const r = h * (0.08 - 0.068 * t)
    return [x + Math.cos((i * Math.PI * 2) / 3) * r, y + h * 0.78 * t, z + Math.sin((i * Math.PI * 2) / 3) * r]
  }
  const stages = h > 8 ? 7 : 4
  for (let i = 0; i < 3; i++) {
    s.beam(feet(0, i), feet(1, i), h * 0.008, 0xb04760)
    for (let j = 0; j < stages; j++) {
      const a = feet(j / stages, i),
        b = feet(j / stages, i + 1)
      s.beam(a, b, h * 0.005, 0xa78397)
      s.beam(a, feet((j + 1) / stages, i + 1), h * 0.0045, 0xac5369)
    }
  }
  s.box(x, y + 0.74 * h, z, 0.16, h * 0.26, 0.16, edge)
  for (const t of [0.38, 0.75, 1]) {
    s.drum(x, y + h * t, z, t < 1 ? h * 0.047 : 0.13, 0.18, pink, 6)
    l.glow(x, y + h * t, z + h * 0.051, 2, 2, pink, 0.68)
    l.glow(x, y + h * t, z - h * 0.051, 2, 2, pink, 0.68)
  }
  if (h > 8)
    for (const dir of sides) {
      s.beam([x, y + h * 0.72, z], [x + h * 0.32 * dir, y - 1, z + 0.13 * h], 0.031, dark)
      for (let i = 0; i < 3; i++) s.box(x, y + h * (0.81 + i * 0.054), z, 1.96 - i * 0.41, 0.08, 0.08, aqua)
    }
}

export function tank({ solid: s }: Street, x: number, y: number, z: number, r: number) {
  const h = r * 2
  s.drum(x, y, z, r, h, 0x68435c)
  for (const k of [0.04, 0.18, 0.82, 0.96]) s.drum(x, y + k * h, z, r * 1.04, 0.083, iron)
  s.drum(x, y + h, z, r * 0.73, 0.16, dark, 8)
  s.drum(x + 0.47 * r, y + h + 0.12, z, 0.18, 0.51, iron, 8)
  for (const dir of sides) {
    s.front(x, y + h * 0.4, z + dir * r, 0.91 * dir, 0.38, white, stripes)
    s.box(x + dir * 0.27, y, z + r + 0.06, 0.064, h + 0.37, 0.07, edge)
  }
  for (let yy = y + 0.21; yy < y + h; yy += 0.36) s.front(x, yy, z + r + 0.11, 0.57, 0.047, edge)
}

function palm({ solid: s, lights: l, art }: Street & { art: Batch }, seed: number, far = false) {
  const random = rng(seed * 1397)
  const h = 5.56 + random() * 3.88,
    lean = (random() - 0.5) * 2.12,
    twist = (random() - 0.5) * 1.44
  const trunk = (t: number): Vec => [lean * t ** 2, h * t, twist * t ** 2]
  if (far) s.beam([0, 0, 0], trunk(1), 0.213, 0x443352, 4)
  else {
    for (let j = 0; j < 4; j++) {
      const k = j * 0.25
      s.beam(trunk(k), trunk(k + 0.26), 0.193 - 0.079 * k, j < 2 ? 0x53354e : 0x493053, 6)
    }
    s.drum(0, 0, 0, 0.343, 0.256, dark, 8)
    const lit = seed % 2 === 1 ? pink : aqua
    s.drum(0, 0.222, 0, 0.35, 0.052, lit, 8)
    for (let i = 1; i < 13; i++) {
      const t = i / 13
      const x = trunk(t)[0],
        z = trunk(t)[2]
      s.front(x, h * t, z + 0.164 - 0.079 * t, 0.309 - 0.139 * t, 0.034, i % 2 ? 0x865780 : 0x241733)
    }
    for (const v of [0.81, 0.875, 0.94]) s.beam(trunk(v), trunk(v + 0.043), 0.152 + (v - 0.75) * 0.74, 0x35203f, 5)
    l.spill(0, 0, 2.1, 2.3, lit, 0.31)
  }
  const [cx, cy, cz] = trunk(1)
  for (let i = 0; i < 15; i++) {
    if (far && i % 2 === 1) continue
    const a = i * 2.39 + seed,
      sn = Math.sin(a),
      cs = Math.cos(a)
    const length = i > 11 ? 1.12 + random() * 0.91 : 2.06 + random() * 1.08
    const rise = i < 5 ? -1.27 - random() * 1.09 : i < 11 ? random() * 0.95 - 0.6 : 1.04 + random() * 0.63
    const curve = 0.69 + random() * 0.77
    const bank = (random() - 0.5) * 1.75
    const leaf = (t: number, side: number): Vec => {
      const sweep = Math.sin(t * Math.PI) * 0.24
      const width = length * 0.21 * side
      return [
        cx + cs * t * length - sn * (width + sweep),
        cy + rise * t + Math.sin(t * Math.PI) * curve + width * bank,
        cz + sn * t * length + cs * (width + sweep),
      ]
    }
    const tint = [0xff9bdb, 0xa7d8ff, 0xd7b8ff, 0x55cee2][(i + seed) % 4]
    const count = far ? 2 : 5
    for (let j = 0; j < count; j++) {
      const a = j / count,
        b = a + 1 / count
      art.quad(
        leaf(a, -1),
        leaf(b, -1),
        leaf(b, 1),
        leaf(a, 1),
        tint,
        [feather[0] + a * 508, feather[1], 508 / count + 4, 256],
        (i < 5 ? 0.64 : i < 11 ? 1.02 : 1.52) * (1 + j * 0.08)
      )
    }
  }
}

function lamp({ solid: s, lights: l }: Street, seed: number) {
  const color = seed % 3 === 1 ? pink : aqua
  s.box(0, 0, 0, 0.49, 0.79, 0.48, iron)
  s.box(0, 0.76, 0, 0.23, 4.59, 0.23, dark)
  s.box(0, 1.36, 0.121, 0.07, 2.77, 0.029, color)
  s.front(0, 0.4, 0.25, 0.49, 0.2, white, stripes)
  s.beam([0, 4.5, 0], [0, 5.51, 1.2], 0.14, iron)
  s.box(0, 5.39, 1.4, 0.51, 0.21, 2.93, iron)
  s.box(0, 5.32, 1.79, 0.45, 0.127, 2.08, color)
  s.top(0, 5.31, 1.8, 0.29, 1.82, white)
  l.glow(0, 5.3, 1.96, 2.4, 1.9, color, 0.61)
  l.spill(0, 1.7, 7.7, 9.3, color, 0.24)
}

function stall({ solid: s, lights: l, art }: Street & { art: Batch }, seed: number) {
  const hot = seed % 2 === 1
  const color = hot ? 0xbf3346 : 0x1c98a9
  s.box(0, 0, 0, 3.2, 0.96, 1.55, 0xbba0c0, metal)
  s.box(0, 0.96, 0, 3.39, 0.12, 1.68, iron)
  s.front(0, 0.11, 0.786, 2.83, 0.71, white, logo(seed % 2 ? 'cafe' : 'market'))
  for (const dir of sides) s.box(1.52 * dir, 1, 0, 0.11, 1.71, 0.12, dark)
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.44,
      tint = i % 2 === 1 ? color : 0xffb383
    for (const dir of sides)
      s.quad([x - 0.22, 2.31, dir], [x + 0.22, 2.31, dir], [x + 0.22, 2.92, 0], [x - 0.22, 2.92, 0], tint)
    s.box(x, 2.14, 0.99, 0.43, 0.18, 0.08, tint)
    s.front(x, 2.16, -1, 0.433, 0.148, tint)
    const px = (i - 3.5) * 0.298
    if (!hot) {
      const h = 0.23 + (i % 3) * 0.081
      s.drum(px, 1.08, 0.12, 0.082, h, [0xc3414b, 0x405169, 0xde713a][(seed + i) % 3], 6)
      s.front(px, 1.13, 0.207, 0.142, 0.118, white, sticker)
      s.box(px, 1.08 + h, 0.12, 0.087, 0.044, 0.089, gold)
    } else {
      const h = (i % 3) * 0.06
      s.drum(px, 1.08, 0.21, 0.128, 0.09 + h, 0xb17967, 6)
      s.drum(px, 1.16 + h, 0.21, 0.145, 0.041, 0xecc590, 6)
      s.front(px, 1.19 + h, 0.24, 0.127, 0.066, 0x9c5e28)
      if (i % 2 === 1) s.beam([px, 1.22 + h, 0.23], [px + 0.137, 1.54 + h, 0.22], 0.017, 0xdea573)
    }
  }
  if (hot) art.front(0.47, 1.78, 1.04, 1.51, 0.624, white, noren)
  for (const d of sides) {
    s.beam([d * 1.52, 1.72, 0], [d * 1.52, 2.43, 0.68], 0.037, iron)
    art.front(d * 1.345, 1.66, 1.074, 0.34, 0.61, white, lantern)
    l.glow(d * 1.345, 1.91, 1.13, 1.21, 1.46, gold, 0.46)
  }
  s.box(0, 2.35, 0.32, 2.72, 0.05, 0.06, 0xffe6a3)
  s.front(0, 0.92, 0.839, 3.2, 0.06, hot ? gold : aqua)
  art.front(0, 0.18, -0.812, -2.16, 0.62, white, postersWall)
  art.front(-1.28, 1.08, 0.548, 0.32, 0.28, white, panel)
  s.box(-1.28, 1.08, 0.42, 0.33, 0.31, 0.23, ink)
  l.glow(0, 2.04, 0.63, 4.7, 1.9, gold, 0.42)
  l.spill(0, 1.5, 4.3, 4, gold, 0.22)
}

export function furnish(city: Street & { art: Batch }, { kind, seed }: Prop, far = false) {
  if (far) {
    const s = city.solid
    if (kind === 'palm') palm(city, seed, true)
    if (kind === 'lamp') {
      s.box(0, 0, 0, 0.24, 5.51, 0.24, dark)
      s.box(0, 5.29, 1.42, 0.51, 0.22, 2.9, seed % 3 === 1 ? pink : aqua)
    }
    if (kind === 'stall') {
      s.box(0, 0, 0, 3.2, 1.06, 1.6, white, logo(seed % 2 ? 'cafe' : 'market'))
      s.box(0, 2.29, 0, 3.47, 0.31, 1.94, seed % 2 ? 0xbf3346 : 0x1c98a9)
    }
    if (kind === 'tank') s.drum(0, 0, 0, 1.37, 2.8, iron, 6)
    if (kind === 'vending') s.box(0, 0, 0, 1.15, 2.12, 0.86, white, vending)
    return
  }
  const { solid: s, lights: l, shade } = city
  const width = kind === 'tank' || kind === 'stall' ? 5 : kind === 'bench' ? 3.3 : 2
  shade.spill(0, 0, width, width * 0.72, 0x04031c, 0.78, 0.024)
  switch (kind) {
    case 'palm':
      return palm(city, seed)
    case 'stall':
      return stall(city, seed)
    case 'lamp':
      return lamp(city, seed)
    case 'antenna':
      return antenna(city, 0, 0, 0, 7)
    case 'tank':
      return tank(city, 0, 0, 0, 1.31)
    case 'bench':
      for (const dir of sides) {
        s.box(dir * 0.74, 0, 0, 0.087, 0.48, 0.56, iron)
        s.box(dir * 0.74, 0.47, -0.25, 0.087, 0.56, 0.11, dark)
      }
      for (let i = 0; i < 3; i++) s.box(0, 0.46, 0.2 - i * 0.19, 1.88, 0.087, 0.16, 0x9a5064)
      s.box(0, 0.71, -0.25, 1.88, 0.27, 0.15, 0x9a5064)
      s.front(0, 0.94, -0.17, 1.82, 0.034, gold)
      return
    case 'crate':
      s.box(0, 0, 0, 0.88, 0.92, 0.89, white, cargo)
      s.front(0, 0.57, 0.46, 0.34, 0.18, white, stripes)
      return
    case 'vending':
      s.box(0, 0.04, 0, 1.15, 2.1, 0.84, 0x94254c)
      city.art.front(0, 1.26, -0.434, -0.78, 0.595, white, postersWall)
      for (const d of sides) {
        s.box(d * 0.575, 0.03, 0.43, 0.045, 2.1, 0.071, iron)
        s.front(d * 0.569, 0.23, 0.474, 0.026, 1.82, aqua)
      }
      s.box(0, 2.11, 0, 1.2, 0.087, 0.93, ink)
      s.front(0, 2.11, 0.491, 1.13, 0.044, pink)
      s.box(0, 0.02, 0, 1.14, 0.13, 0.86, dark)
      s.front(0, 0.14, 0.437, 1.14, 1.98, white, vending)
      s.front(0, 0.62, -0.43, -0.78, 0.42, white, sticker)
      l.glow(0, 1.44, 0.45, 2, 2.2, aqua, 0.44)
      l.spill(0, 0.62, 2.32, 3.99, aqua, 0.39)
      return
    case 'sign':
      s.box(0, 0, 0, 0.12, 2.91, 0.12, iron)
      s.box(0, 1.86, 0, 1.22, 1.12, 0.14, ink)
      for (const dir of sides) {
        s.front(
          0,
          2.61,
          dir * 0.084,
          1.16 * dir,
          0.29,
          white,
          logo(seed % 3 === 0 ? 'garage' : seed % 3 === 1 ? 'cafe' : 'radio')
        )
        city.art.front(0, 1.9, dir * 0.084, 1.16 * dir, 0.65, white, postersWall)
      }
      s.box(0, 2.97, 0, 1.22, 0.066, 0.14, gold)
      return
    case 'barrier':
      s.box(0, 0, 0, 1.9, 0.78, 0.44, dark)
      for (const dir of sides) s.front(0, 0.22, 0.23 * dir, 1.79, 0.47, white, stripes)
      return
    case 'rail':
      for (const dir of sides) s.box(dir, 0, 0, 0.12, 1, 0.12, iron)
      for (const y of [0.44, 0.94]) s.box(0, y, 0, 2.1, 0.09, 0.11, edge)
  }
}
