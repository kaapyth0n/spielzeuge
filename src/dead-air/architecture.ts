import {
  AdditiveBlending,
  CanvasTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  SRGBColorSpace,
  type Scene,
} from 'three'
import { rng } from './engine'
import {
  cityAtlas,
  consoleWall,
  sanctuary,
  tunnel,
  tag,
  entrances,
  facades,
  logo,
  metal,
  portrait,
  signs,
  sticker,
  stripes,
  vent,
} from './architecture-atlas'
import {
  aqua,
  Batch,
  dark,
  edge,
  gold,
  ink,
  iron,
  pink,
  sides,
  white,
  type Street,
  type Tint,
  type Vec,
} from './architecture-mesh'
import { antenna, furnish, tank } from './architecture-props'

type Lot = { x: number; z: number; yaw: number; seed: number }
export type Block = Lot & { kind: keyof typeof signs; w: number; d: number; h: number }
export type Prop = Lot & {
  kind: 'palm' | 'lamp' | 'bench' | 'vending' | 'crate' | 'barrier' | 'stall' | 'sign' | 'rail' | 'tank' | 'antenna'
}

function billboard({ solid: s, lights: l }: Street, x: number, y: number, z: number, w: number, kind: Block['kind']) {
  const color = signs[kind][1]
  s.box(x, y, z, w, w / 4, 0.27, ink)
  s.front(x, y, z + 0.145, w, w / 4, white, logo(kind))
  s.front(x, y, z - 0.145, -w, w / 4, white, logo(kind))
  l.glow(x, y + w / 8, z + 0.17, w * 1.6, w * 0.6, color, 0.21)
  l.glow(x, y + w / 8, z - 0.17, w * 1.6, w * 0.6, color, 0.21)
}

function marquee({ solid: s, lights: l }: Street, w: number, z: number, color: Tint, awning: boolean) {
  if (awning) {
    for (let i = 0; i < 14; i++) {
      const left = w * (i / 14 - 0.5),
        right = left + w / 14,
        tint = i % 2 === 0 ? color : 0xeadaad
      s.quad([left, 2.93, z + 1.33], [right, 2.93, z + 1.33], [right, 3.8, z], [left, 3.8, z], tint)
      s.front((left + right) / 2, 2.7, z + 1.33, w / 14, 0.235, tint, undefined, 0.62)
    }
    for (let i = 0; i < 5; i++) {
      const x = w * (i / 5 - 0.4)
      s.drum(x, 2.24, z + 0.96, 0.22, 0.46, color, 8)
      for (const y of [2.26, 2.62]) s.box(x, y, z + 0.96, 0.38, 0.035, 0.4, ink)
      l.glow(x, 2.44, z + 1.2, 1.8, 1.7, color, 0.43)
    }
  } else {
    s.box(0, 3.11, z + 0.48, w, 0.36, 1.45, dark)
    s.box(0, 3.23, z + 1.2, w, 0.087, 0.07, color)
    s.front(0, 3.36, z + 1.21, w, 0.028, edge)
    l.glow(0, 3.26, z + 1.26, w * 1.6, 1.2, color, 0.32)
    for (const dir of sides) s.beam([dir * w * 0.415, 3.38, z + 1.12], [dir * w * 0.415, 4.52, z], 0.05, iron)
  }
  l.spill(0, z + 1, w * 1.23, 7, color, 0.34)
  for (const dir of sides) l.spill(dir * w * 0.32, z + 1.6, 1.4, 8, color, 0.27)
}

// Every lot has a service alley. Windows and shutters extend around all sides,
// so the route through the back streets has its own details and landmarks.
function shell(city: Street, b: Block) {
  const { solid: s, lights: l, shade } = city
  const { kind, w, h, d, seed } = b
  const z = d / 2,
    half = w / 2,
    color = signs[kind][1]
  const factory = ['depot', 'garage', 'pump', 'warehouse'].includes(kind)
  const open = ['market', 'cafe', 'shrine'].includes(kind)
  const retail =
    open || kind === 'club' || kind === 'radio' || kind === 'arcade' || kind === 'clinic' || kind === 'hotel'
  const broken = kind === 'ruin'
  const stories = Math.max(1, Math.round((h - 3.8) / 10))
  const floor = (h - 3.8) / stories
  const surface = facades[factory ? 1 : kind === 'radio' ? 0 : seed % 4]
  const street =
    kind === 'radio' || kind === 'arcade'
      ? consoleWall
      : kind === 'shrine'
      ? sanctuary
      : kind === 'apartments' || kind === 'clinic' || broken
      ? tunnel
      : entrances[retail ? (open ? 0 : 1) : 2 + (seed % 2)]
  shade.spill(0, 0, w * 1.74, d * 1.7, 0x030011, 0.95, 0.018)

  s.box(0, 0, 0, w, 3.8, d, 0xcac0ec, metal)
  for (let i = 0; i < stories; i++) {
    const y = 3.8 + i * floor
    s.box(0, y, 0, w, floor, d, white, broken ? metal : surface)
    if (i > 0 && i % 2 === 1) {
      s.front(0, y, -z - 0.01, -w, floor, white, facades[(seed + 1) % 4])
      s.front(0, y, z + 0.01, w, floor, white, facades[(seed + 1) % 4])
    }
    s.box(0, y - 0.09, 0, w + 0.39, 0.26, d + 0.39, dark)
    s.box(0, y + 0.12, 0, w + 0.4, 0.035, d + 0.4, edge)
  }
  // Facing the alley, no exposed empty slabs.
  const reverse =
    kind === 'shrine'
      ? sanctuary
      : broken
      ? tunnel
      : seed % 4 === 0
      ? entrances[1]
      : seed % 4 === 1
      ? tunnel
      : seed % 4 === 2
      ? entrances[2]
      : entrances[0]
  s.front(0, 0.01, -z - 0.01, -w * 0.68, 3.63, white, reverse)
  s.front(-half * 0.79, 0.85, -z - 0.03, -1.7, 0.86, white, seed % 3 === 0 ? tag : sticker)
  for (const dir of sides) {
    const x = dir * (half + 0.014)
    const panel = (start: number, y: number, width: number, height: number, tile: typeof metal) =>
      s.quad(
        [x, y, start + dir * width],
        [x, y, start],
        [x, y + height, start],
        [x, y + height, start + dir * width],
        white,
        tile
      )
    const side =
      kind === 'radio'
        ? consoleWall
        : kind === 'shrine'
        ? sanctuary
        : factory
        ? dir === 1
          ? tunnel
          : entrances[2]
        : [entrances[1], tunnel, entrances[3], entrances[0]][(seed + dir) % 4]
    panel(-dir * d * 0.33, 0.03, d * 0.66, 3.6, side)
    panel(dir * d * 0.35, 0.79, d * 0.13, 0.97, seed % 2 === 0 ? tag : sticker)
    if (kind === 'radio' && dir === 1) panel(-dir * d * 0.27, 4.27, d * 0.54, d * 0.54, portrait)
    s.box(x, 3.38, 0, 0.115, 0.09, d * 0.63, dir === 1 ? color : aqua)
    l.spill(x + dir, 0, 5, d * 0.82, dir === 1 ? color : aqua, 0.18)
    const column = dir * (half - 0.34)
    s.box(column, 0, 0, 0.51, h + 0.36, d + 0.28, dark)
    s.front(column, 0.45, z + 0.16, 0.5, 0.92, white, stripes)
    if (!broken) s.front(column, 3.95, z + 0.155, 0.09, h - 4.1, color)
    s.box(column, 0.25, -z - 0.17, 0.16, h - 0.18, 0.16, iron)
    for (const y of [0.44, 2.3, h - 0.44]) s.box(column, y, -z - 0.16, 0.29, 0.12, 0.32, edge)
    s.front(column, 1.88, -z - 0.301, -0.14, 0.42, gold)
  }
  // Continuous lower sill, roof coping, parapet and flashing.
  s.box(0, 0.02, 0, w + 0.24, 0.17, d + 0.24, dark)
  s.box(0, h, 0, w + 0.4, 0.35, d + 0.4, iron)
  s.top(0, h + 0.36, 0, w, d, 0xbbb5e1, metal)
  s.box(0, h - 0.28, 0, w + 0.27, 0.25, d + 0.27, ink)
  if (!broken) {
    s.box(0, h - 0.14, 0, w + 0.29, 0.054, d + 0.29, color)
    s.box(0, h + 0.32, -0.1 * d, w * 0.43, 1.14, d * 0.31, 0xbfb1dc, metal)
    s.box(0, h + 1.44, -0.1 * d, w * 0.45, 0.09, d * 0.32, dark)
  }
  const span = w * (factory ? 0.74 : retail ? 0.8 : 0.55)
  s.front(0, 0.175, z + 0.024, span, 3.57, broken ? 0x74849b : white, street)
  if (!broken) {
    marquee(city, span + 0.18, z, color, open)
    if (retail || factory) billboard(city, 0, 3.66, z + 0.38, Math.min(w * 0.61, (h - 3.4) * 3.65), kind)
    else s.front(0, 3.62, z + 0.27, 3.4, 0.85, white, logo(kind))
  }
  for (const dir of sides) {
    const x = (span / 2 + 0.24) * dir
    s.box(x, 0, z + 0.115, 0.34, 3.87, 0.23, iron)
    s.front(x, 0.4, z + 0.244, 0.08, 2.47, broken ? ink : color)
    s.front(x, 0.1, z + 0.245, 0.34, 0.54, white, stripes)
    if (!broken) l.glow(x, 1.62, z + 0.26, 1, 4.2, color, 0.48)
    if (!retail) s.front(dir * (half - 1.42), 1, z + 0.06, 1.32, 1.32, white, vent)
  }
  if (['radio', 'hotel', 'garage', 'cafe', 'club', 'arcade', 'clinic', 'apartments'].includes(kind)) projecting(city, b)
  for (const dir of sides) {
    // Projected cooling units with striped housings and patch panels.
    const x = dir * (half + 0.25),
      y = broken ? 2.45 : 4.65
    s.box(x, y, -z * 0.72, 0.57, 1.16, 2.43, iron)
    for (const offset of [-0.57, 0.57]) {
      const zz = -z * 0.72 + offset,
        outer = x + dir * 0.299
      s.quad(
        [outer, y + 0.07, zz + dir * 0.51],
        [outer, y + 0.07, zz - dir * 0.51],
        [outer, y + 1.09, zz - dir * 0.51],
        [outer, y + 1.09, zz + dir * 0.51],
        white,
        vent
      )
    }
  }
}

// A blade sign reads from both approaches along a street, even when the
// storefront itself is edge-on to the camera.
function projecting({ solid: s, lights: l }: Street, b: Block) {
  const dir = b.kind === 'radio' || b.seed % 2 === 0 ? 1 : -1
  const w = b.kind === 'radio' ? 0.77 : Math.min(1.37, (b.h - 2.2) / 4)
  const x = dir * (b.w / 2 + w * 0.57),
    z = b.d * 0.45,
    y = b.kind === 'radio' ? 2.78 : 3.49
  const left = x - w / 2,
    right = x + w / 2,
    top = y + 4 * w
  const color = signs[b.kind][1]
  for (const height of [y + 0.26, top - 0.36]) s.box(x - dir * 0.43, height, z, w + 0.14, 0.12, 0.17, iron)
  s.box(x, y - 0.05, z, w + 0.12, w * 4 + 0.1, 0.33, ink)
  for (const f of sides) {
    const zz = z + 0.175 * f
    const a = f === 1 ? left : right,
      c = f === 1 ? right : left
    s.quad([a, top, zz], [a, y, zz], [c, y, zz], [c, top, zz], white, logo(b.kind))
    l.glow(x, y + w * 2, z + 0.19 * f, w * 2.7, w * 5.2, color, 0.4)
  }
  s.box(x + dir * (w * 0.5 + 0.054), y, z, 0.056, 4 * w, 0.23, color)
  l.spill(x, z, 3.92, 5.6, color, 0.23)
}

function residences(city: Street, b: Block) {
  const { solid: s, lights: l } = city
  const { kind, w, h, d, seed } = b
  const z = d / 2,
    color = signs[kind][1]
  const ad = kind === 'tower' || kind === 'hotel' || kind === 'club' || kind === 'arcade'
  if (ad) {
    const side = seed % 2 === 1 ? 1 : -1
    const width = Math.min(w * 0.76, h - 5.3)
    const y = h - width - 0.36
    if (width > 3.1) {
      s.box(0, y, -z - 0.21, width + 0.32, width, 0.38, ink)
      s.front(0, y, -z - 0.42, -width, width, white, portrait)
      l.glow(0, y + width / 2, -z - 0.45, width * 1.65, width * 1.65, pink, 0.15)
    }
    if (h > 12) {
      const size = w * 0.59
      s.box(side * w * 0.067, h - size - 1, z + 0.32, size + 0.32, size + 0.12, 0.6, ink)
      s.front(side * w * 0.067, h - size - 0.94, z + 0.633, size, size, white, portrait)
      l.glow(0, h - size * 0.5, z + 0.65, size * 1.6, size * 1.4, pink, 0.21)
    }
    for (const dir of sides) {
      const x = dir * w * 0.415
      s.box(x, 3.7, z + 0.32, 0.42, h - 3, 0.6, dark)
      s.front(x, 3.85, z + 0.64, 0.18, h - 3.4, color)
      l.glow(x, h * 0.5 + 1.87, z + 0.68, 1.6, h, color, 0.32)
    }
    for (const dir of sides) s.box(dir * w * 0.19, h, 0, 0.16, 3.2, 0.23, ink)
    billboard(city, 0, h + 1.58, 0, w * 0.71, kind)
  }
  if (kind === 'apartments' || kind === 'hotel') {
    for (let y = 5; y < (kind === 'hotel' ? h - w * 0.59 - 2 : h - 2.6); y += 3) {
      const x = w * (kind === 'hotel' ? 0.29 : 0.15) * (seed % 2 === 0 ? -1 : 1)
      const width = w * (kind === 'hotel' ? 0.24 : 0.56)
      s.box(x, y, z + 0.42, width, 0.17, 0.98, iron)
      s.box(x, y + 0.91, z + 0.86, width, 0.075, 0.09, dark)
      for (let j = 0; j <= 4; j++) s.front(x + width * (j / 4 - 0.5), y + 0.08, z + 0.9, 0.069, 0.86, iron)
      s.front(x, y + 0.08, z + 0.924, width, 0.045, color)
    }
    tank(city, w * 0.27, h + 0.37, -z * 0.46, 1.31)
  }
  if (kind === 'tower') {
    antenna(city, 0, h + 1.5, -z * 0.39, 7)
    for (const dir of sides) s.box(dir * w * 0.43, h, 0.2, 0.39, 3.2, d * 0.83, dark)
  }
  if (kind === 'club' || kind === 'arcade') {
    for (let j = 0; j < 3; j++) {
      const y = h + 0.6 + j * 0.43
      s.box(0, y, 0, w * 0.87, 0.2, d * 0.88, ink)
      s.box(0, y + 0.17, 0, w * 0.876, 0.05, d * 0.89, j === 1 ? aqua : color)
    }
  }
}

function crane({ solid: s, lights: l }: Street, x: number, y: number, z: number) {
  const red = 0x9b3d5d
  const steel = 0xba5b62
  const top = y + 6.6
  for (const dir of sides) {
    const side = z + 0.57 * dir
    for (const sign of sides) s.beam([x + 0.76 * sign, y, side], [x + 0.54 * sign, top, side], 0.15, red)
    for (let i = 0; i < 5; i++) {
      const slope = i % 2 === 0 ? 0.6 : -0.6
      s.beam([x + slope, y + i * 1.28, side], [x - slope, y + i * 1.28 + 1.28, side], 0.08, steel)
    }
    for (const h of [top, top + 1.05]) s.box(x + 3.46, h, side, 14, 0.14, 0.12, red)
    for (let i = -3; i < 10; i++) s.beam([x + i, top, side], [x + i + 1, top + 1.05, side], 0.064, steel)
  }
  s.box(x - 2.7, top - 0.12, z, 1.55, 1.58, 1.43, dark)
  s.front(x - 2.7, top + 0.11, z + 0.73, 1.53, 0.61, white, stripes)
  s.box(x, top - 1.56, z, 1.89, 1.66, 1.78, red)
  s.box(x, top - 1.23, z, 1.91, 0.73, 1.8, 0x284163)
  s.box(x, top - 1.23, z, 1.92, 0.1, 1.81, gold)
  s.box(x, top + 1.05, z, 0.26, 2.19, 0.25, red)
  for (const off of [-3.3, 9]) s.beam([x, top + 3.2, z], [x + off, top + 1, z], 0.047, ink)
  s.box(x + 8, top - 4.65, z, 0.063, 4.78, 0.063, ink)
  s.box(x + 8, top - 4.86, z, 0.55, 0.49, 0.5, steel)
  for (const dx of [-3.5, 10.43]) {
    s.box(x + dx, top + 1.17, z, 0.24, 0.21, 0.23, pink)
    l.glow(x + dx, top + 1.28, z + 0.14, 2, 2, pink, 0.7)
  }
}

function shrine({ solid: s, lights: l }: Street, { w, h, d }: Block) {
  for (let i = 0; i < 3; i++) {
    const half = w * (0.59 - i * 0.13),
      depth = d * (0.58 - i * 0.13),
      y = h + 0.4 + i * 1.94
    s.box(0, y, 0, half * 1.58, 2, depth * 1.64, 0xad3147)
    for (const dir of sides) {
      const z = dir * depth
      s.quad(
        [-half, y, z],
        [half, y, z],
        [half * 0.68, y + 1.34, z * 0.66],
        [-half * 0.68, y + 1.34, z * 0.66],
        0x293259
      )
      s.quad(
        [half * dir, y, -depth],
        [half * dir, y, depth],
        [half * 0.68 * dir, y + 1.34, depth * 0.66],
        [half * 0.68 * dir, y + 1.34, -depth * 0.66],
        dark
      )
      s.box(0, y - 0.09, z, half * 2, 0.13, 0.09, gold)
      s.box(0, y + 1.57, z * 0.823, half * 1.31, 0.24, 0.08, 0xffae5e)
    }
  }
  s.box(0, h + 6.26, 0, w * 0.6, 0.22, d * 0.6, dark)
  s.beam([0, h + 6.31, 0], [0, h + 8.23, 0], 0.09, gold)
  for (const dir of sides) {
    const x = dir * w * 0.28
    s.drum(x, 0, d * 0.5, 0.31, 5.67, 0xb32241, 8)
    s.drum(x, 0, d * 0.5, 0.37, 0.87, ink, 8)
    l.glow(x, 2.5, d * 0.5 + 0.34, 2, 5.4, pink, 0.34)
  }
  s.box(0, 5.41, d * 0.5, w * 0.77, 0.4, 0.86, 0xc0244d)
  s.box(0, 5.81, d * 0.5, w * 0.86, 0.31, 0.97, ink)
}

function industrial(city: Street, b: Block) {
  const { solid: s, lights: l } = city
  const { kind, w, h, d, seed } = b
  const z = d / 2
  if (kind === 'depot' || (kind === 'warehouse' && seed % 2 === 0)) {
    crane(city, -w * 0.22, h + 0.39, -z * 0.29)
    tank(city, w * 0.31, h + 0.4, -z * 0.49, 1.12)
  } else {
    for (const dir of sides) {
      const x = dir * w * 0.31,
        y = h + 0.34
      const height = kind === 'pump' ? 9 + dir * 2 : 2.81
      s.drum(x, y, 0, 0.83, height, iron, 10)
      s.drum(x, y + height - 1.07, 0, 0.835, 0.56, 0xbe4849, 10)
      s.drum(x, y + height - 0.23, 0, 0.92, 0.3, dark, 10)
      s.drum(x, y + height - 0.16, 0, 0.94, 0.062, pink, 10)
      l.glow(x, y + height, 1, 3.3, 1.74, pink, 0.38)
      if (kind === 'pump') tank(city, x, h + 0.41, z * 0.54, 1.65)
    }
  }
  for (const dir of sides) {
    const x = (w / 2 + 0.24) * dir
    s.beam([x, 0, z * 0.8], [x, h - 0.82, z * 0.8], 0.24, iron, 8)
    s.beam([x, h - 0.82, z * 0.8], [x, h - 0.82, -z * 0.74], 0.24, iron, 8)
    for (const y of [0.6, 2.5, h - 0.95]) s.drum(x, y, z * 0.8, 0.32, 0.16, 0xb9535a, 8)
  }
}

// Sagged power lines are anchored to the facing parapets. A flat ribbon,
// edged skyward, keeps the silhouette legible without dozens of tiny cylinders.
function powerLines({ solid: s }: Street, a: Block, b: Block) {
  const x = a.x + a.w / 2 - 0.16,
    end = b.x - b.w / 2 + 0.16
  const y = Math.min(11, a.h) - 0.23,
    h = Math.min(12, b.h) - 0.31
  const z = a.z + Math.min(a.d, b.d) * 0.28
  const dip = Math.min(y, h) * 0.18
  s.origin({ x: 0, z: 0, yaw: 0 })
  for (const [xx, yy] of [
    [x, y],
    [end, h],
  ]) {
    s.box(xx, yy - 0.42, z, 0.17, 1.13, 0.19, ink)
    s.box(xx, yy + 0.32, z, 0.18, 0.12, 1.52, iron)
  }
  for (let i = 0; i < 3; i++) {
    const point = (t: number, d: number): Vec => [
      x + t * (end - x),
      y + 0.44 + (h - y) * t - (dip + i * 0.31) * 4 * t * (1 - t) + d,
      z + i * 0.54 - 0.54,
    ]
    for (let n = 0; n < 12; n++) {
      const lo = n / 12,
        hi = (n + 1) / 12
      s.quad(point(lo, 0), point(hi, 0), point(hi, 0.043), point(lo, 0.043), ink)
    }
  }
}

function roof(city: Street, b: Block) {
  const { solid: s, lights: l } = city
  const { kind, w, h, d, seed } = b
  const random = rng(seed * 257)
  if (kind === 'shrine') shrine(city, b)
  if (kind === 'radio') {
    antenna(city, 0, h + 1.55, -d * 0.15, 14.4)
    for (const dir of sides) {
      s.box(dir * w * 0.29, h, d * 0.31, 0.22, 2.42, 0.23, dark)
      s.beam([dir * w * 0.29, h + 2.42, d * 0.31], [dir * w * 0.29, h, d * 0.11], 0.09, iron)
      s.box(dir * w * 0.38, 0, d * 0.5 + 0.21, 0.33, h + 0.2, 0.19, dark)
      s.box(dir * w * 0.38, 0.7, d * 0.5 + 0.31, 0.11, h - 0.7, 0.04, aqua)
      l.glow(dir * w * 0.38, h * 0.51, d * 0.5 + 0.36, 1.6, h * 1.47, aqua, 0.38)
    }
    billboard(city, 0, h + 1.65, d * 0.31, w * 0.84, kind)
    s.box(0, h + 0.55, 0, w * 0.77, 0.22, d * 0.8, ink)
    s.box(0, h + 0.77, 0, w * 0.76, 0.08, d * 0.79, pink)
  }
  if (kind === 'clinic') {
    for (const dir of sides) s.box(dir * 1.64, h, 0, 0.11, 3.38, 0.11, dark)
    for (const [w, h2] of [
      [5, 1.47],
      [1.47, 5],
    ])
      s.box(0, h + 3.1 - h2 / 2, 0, w, h2, 0.41, 0x68ffc5)
    l.glow(0, h + 3.1, 0.4, 9, 9, 0x37ffe0, 0.47)
  }
  if (kind === 'ruin') {
    for (let i = 0; i < 13; i++) {
      const x = (random() - 0.5) * (w - 2),
        z = (random() - 0.5) * (d - 1),
        height = 0.6 + random() * 3.43
      s.box(x, h + 0.22, z, 1.46, height, 0.68, 0x947667, metal)
      const tip: Vec = [x + random(), h + height + random() * 3, z]
      s.beam([x, h + height, z], tip, 0.067, iron)
    }
  }
  if (['club', 'arcade', 'tower', 'apartments', 'hotel'].includes(kind)) residences(city, b)
  if (['garage', 'depot', 'warehouse', 'pump'].includes(kind)) industrial(city, b)
  if (['market', 'cafe', 'clinic'].includes(kind)) antenna(city, w * 0.29, h + 0.4, -d * 0.3, 3.3)
}

// Spatial batching keeps the back half of the city out of most street views.
export function buildArchitecture(scene: Scene, blocks: Block[], props: Prop[]) {
  const group = new Group()
  const map = new CanvasTexture(cityAtlas())
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 2
  const surface = new MeshBasicMaterial({ map, vertexColors: true, side: DoubleSide })
  const shade = new MeshBasicMaterial({
    map,
    vertexColors: true,
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
  })
  const light = shade.clone()
  light.blending = AdditiveBlending
  shade.forceSinglePass = light.forceSinglePass = true
  const cells = new Map<string, Street>()
  function at(p: Lot) {
    const key = Math.floor((p.x + 100) / 50) + ',' + Math.floor((p.z + 100) / 50)
    let cell = cells.get(key)
    if (!cell) {
      cell = { solid: new Batch(), shade: new Batch(true), lights: new Batch(true) }
      cells.set(key, cell)
    }
    cell.solid.origin(p)
    cell.shade.origin(p)
    cell.lights.origin(p)
    return cell
  }
  for (const b of blocks) {
    const city = at(b)
    shell(city, b)
    roof(city, b)
    const next = blocks.find((other) => other.z === b.z && other.x > b.x + 23 && other.x < b.x + 29)
    // Keep an unobstructed view of the setting sun on the central avenue.
    if (next && b.seed % 3 !== 0 && !(b.x < 0 && next.x > 0)) powerLines(city, b, next)
  }
  for (const p of props) furnish(at(p), p)
  for (const { solid, lights, shade: shadow } of cells.values()) {
    for (const [batch, material] of [
      [solid, surface],
      [shadow, shade],
      [lights, light],
    ] as const) {
      const mesh = new Mesh(batch.finish(), material)
      mesh.renderOrder = material === light ? 2 : material === shade ? 1 : 0
      group.add(mesh)
    }
  }
  cells.clear()
  scene.add(group)
  return {
    update(seconds: number, night: number) {
      surface.color.setRGB(1.09 - 0.12 * night, 1.13 - 0.19 * night, 1.02 + 0.08 * night)
      light.opacity = (0.54 + 0.43 * night) * (0.997 + 0.003 * Math.sin(seconds * 14.37))
    },
    dispose() {
      group.removeFromParent()
      for (const mesh of group.children) (mesh as Mesh).geometry.dispose()
      surface.dispose()
      shade.dispose()
      light.dispose()
      map.dispose()
    },
  }
}
