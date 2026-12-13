import type { Prop } from './architecture'
import { cargo, logo, metal, sticker, stripes, vending } from './architecture-atlas'
import { aqua, dark, edge, gold, ink, iron, pink, sides, white, type Street, type Vec } from './architecture-mesh'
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

function palm({ solid: s, lights: l }: Street, seed: number) {
  const random = rng(seed * 1397)
  const h = 5 + random() * 3.7,
    lean = (random() - 0.5) * 1.73
  const crown: Vec = [lean, h, 0],
    bend: Vec = [lean * 0.21, h * 0.46, 0]
  s.beam([0, 0, 0], bend, 0.215, 0x583752, 6)
  s.beam(bend, crown, 0.169, 0x392745, 6)
  s.drum(0, 0, 0, 0.37, 0.31, dark, 6)
  s.drum(0, 0.27, 0, 0.38, 0.057, seed % 2 === 1 ? pink : aqua, 6)
  l.spill(0, 0, 1.9, 1.8, pink, 0.29)
  // Two ranks of fronds. Each leaf has a curved spine and split, folded blades.
  for (let i = 0; i < 11; i++) {
    const angle = i * 2.39 + seed,
      sn = Math.sin(angle),
      cs = Math.cos(angle)
    const length = 2.2 + random() * 1.04,
      rise = i < 6 ? -0.78 - random() : random() + 0.21
    const leaf = (t: number, side: number): Vec => {
      const half = Math.sin(t * Math.PI) * side * 0.37
      return [
        lean + cs * t * length - sn * half,
        h + rise * t + Math.sin(t * Math.PI) * 1.08 - Math.abs(half) * 0.68,
        sn * t * length + cs * half,
      ]
    }
    const tone = i % 3 === 0 ? 0x462450 : i % 3 === 1 ? 0x194462 : 0x183054
    for (const dir of sides) {
      for (let j = 0; j < 4; j++) {
        const a = j / 4,
          b = (j + 1) / 4
        s.quad(leaf(a, 0), leaf(b, 0), leaf(b, dir), leaf(a + 0.052, dir), tone, undefined, dir === 1 ? 1.27 : 0.66)
      }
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

function stall({ solid: s, lights: l }: Street, seed: number) {
  const color = seed % 2 ? 0xe05052 : 0x1b96bb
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
    s.box((i - 3.5) * 0.31, 1.08, 0.24, 0.18, (i % 3) * 0.13 + 0.11, 0.18, [gold, pink, aqua][i % 3])
  }
  s.box(0, 2.35, 0.32, 2.72, 0.05, 0.06, gold)
  l.glow(0, 2.04, 0.63, 4.7, 1.9, gold, 0.42)
  l.spill(0, 1.5, 4.3, 4, gold, 0.22)
}

export function furnish(city: Street, { kind, seed }: Prop) {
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
        s.front(0, 2.61, dir * 0.084, 1.16 * dir, 0.29, white, logo('depot'))
        s.front(0, 1.9, dir * 0.084, 1.16 * dir, 0.65, white, sticker)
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
