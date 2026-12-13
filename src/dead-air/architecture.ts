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
  entrances,
  facades,
  logo,
  metal,
  signs,
  stripes,
  portrait as stationPoster,
} from './architecture-atlas'
import { prints, posters, blades } from './architecture-prints'
import { roofs, spanAlley } from './architecture-districts'
import { groundFloor } from './architecture-frontage'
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
  type Vec,
} from './architecture-mesh'
import { antenna, furnish, tank } from './architecture-props'

type Lot = { x: number; z: number; yaw: number; seed: number }
export type Block = Lot & { kind: keyof typeof signs; w: number; d: number; h: number }
export type Prop = Lot & {
  kind: 'palm' | 'lamp' | 'bench' | 'vending' | 'crate' | 'barrier' | 'stall' | 'sign' | 'rail' | 'tank' | 'antenna'
}

function billboard(
  { solid: s, lights: l }: Street,
  x: number,
  y: number,
  z: number,
  w: number,
  kind: Block['kind']
) {
  const color = signs[kind][1]
  s.box(x, y, z, w, w / 4, 0.27, ink)
  s.front(x, y, z + 0.145, w, w / 4, white, logo(kind))
  s.front(x, y, z - 0.145, -w, w / 4, white, logo(kind))
  l.glow(x, y + w / 8, z + 0.17, w * 1.6, w * 0.6, color, 0.21)
  l.glow(x, y + w / 8, z - 0.17, w * 1.6, w * 0.6, color, 0.21)
}

function shell(city: Street, art: Batch, b: Block) {
  const { solid: s, shade } = city
  const { w, d, kind, h, seed } = b,
    z = d * 0.5
  const color = signs[kind][1]
  const broken = kind === 'ruin'
  const factory = ['depot', 'garage', 'pump', 'warehouse'].includes(kind)
  const surface = facades[factory ? 1 : kind === 'radio' ? 0 : seed % 4]
  const stories = Math.max(1, Math.round((h - 3.8) / 10))
  const floor = (h - 3.8) / stories
  shade.spill(0, 0, w * 1.74, d * 1.7, 0x030011, 0.95, 0.018)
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
  s.top(0, 3.8, 0, w, d, ink)
  s.box(0, h, 0, w + 0.4, 0.35, d + 0.4, iron)
  s.top(0, h + 0.36, 0, w, d, 0xbbb5e1, metal)
  s.box(0, h - 0.28, 0, w + 0.27, 0.25, d + 0.27, ink)
  if (!broken) {
    s.box(0, h - 0.14, 0, w + 0.29, 0.054, d + 0.29, color)
    s.box(0, h + 0.32, -0.1 * d, w * 0.43, 1.14, d * 0.31, 0xbfb1dc, metal)
    s.box(0, h + 1.44, -0.1 * d, w * 0.45, 0.09, d * 0.32, dark)
  }
  if (
    ['radio', 'hotel', 'garage', 'cafe', 'club', 'arcade', 'clinic', 'apartments', 'market', 'shrine'].includes(kind)
  )
    projecting(city, art, b)
}

// A blade sign reads from both approaches along a street, even when the
// storefront itself is edge-on to the camera.
function projecting({ solid: s, lights: l }: Street, art: Batch, b: Block) {
  const dir = b.kind === 'radio' || b.seed % 2 === 0 ? 1 : -1
  const w = b.kind === 'radio' ? 1.28 : Math.min(1.37, (b.h - 2.2) / 4)
  const x = dir * (b.w / 2 + w * 0.57),
    z = b.d * 0.45,
    y = b.kind === 'radio' ? 3.18 : 3.49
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
    const index =
      b.kind === 'radio'
        ? 0
        : b.kind === 'clinic'
          ? 1
          : b.kind === 'cafe'
            ? 2
            : b.kind === 'club' || b.kind === 'market'
              ? 3
              : -1
    if (index >= 0) art.front(x, y, zz, w * f, w * 4, white, blades[index])
    else s.quad([a, top, zz], [a, y, zz], [c, y, zz], [c, top, zz], white, logo(b.kind))
    l.glow(x, y + w * 2, z + 0.19 * f, w * 2.7, w * 5.2, color, 0.4)
  }
  s.box(x + dir * (w * 0.5 + 0.054), y, z, 0.056, 4 * w, 0.23, color)
  l.spill(x, z, 3.92, 5.6, color, 0.23)
}

function residences(city: Street, art: Batch, b: Block) {
  const { solid: s, lights: l } = city
  const { kind, w, h, d, seed } = b
  const z = d / 2,
    color = signs[kind][1]
  const portrait = posters[kind === 'tower' ? 3 : kind === 'hotel' ? 2 : 1]
  const ad = kind === 'tower' || kind === 'hotel' || kind === 'club' || kind === 'arcade'
  if (ad) {
    const side = seed % 2 === 1 ? 1 : -1
    const width = Math.min(w * 0.76, h - 5.3)
    const y = h - width - 0.36
    if (width > 3.1) {
      s.box(0, y, -z - 0.21, width + 0.32, width, 0.38, ink)
      art.front(0, y, -z - 0.42, -width, width, white, portrait)
      l.glow(0, y + width / 2, -z - 0.45, width * 1.65, width * 1.65, pink, 0.15)
    }
    if (h > 12) {
      const size = w * 0.59
      s.box(side * w * 0.067, h - size - 1, z + 0.32, size + 0.32, size + 0.12, 0.6, ink)
      art.front(side * w * 0.067, h - size - 0.94, z + 0.633, size, size, white, portrait)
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

function industrial(city: Street, b: Block, flightPath: boolean) {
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
      // The fourth gate passes over the west ventilation plant. In the
      // playable port the exhaust stacks are short baffled silencers.
      const height = kind === 'pump' ? (flightPath ? 2.967 + dir * 0.59 : 9 + dir * 2) : 2.81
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

// The club is identifiable on the aerial route by an enormous record.
// The interrupted rings are pressed grooves, not a landing marker.
function roofRecord(s: Batch, b: Block) {
  const y = b.h + 1.714
  const diameter = Math.min(b.w, b.d) * 0.646
  const radius = diameter * 0.5
  const bars = signs[b.kind][1]
  s.top(0, y, 0, b.w * 0.839, b.d * 0.844, 0x523259, metal)
  for (const d of sides) {
    const x = b.w * 0.362 * d
    s.box(x, y + 0.017, 0, 0.853, 0.128, b.d * 0.739, dark)
    for (let i = 0; i < 30; i++) {
      const z = (i - 14.5) * b.d * 0.0242
      const w = 0.207 + 0.52 * Math.abs(Math.sin(i * 0.47) * Math.cos(i * 0.129))
      s.top(x, y + 0.162, z, w, 0.16, i % 7 === 1 ? aqua : bars)
    }
  }
  s.drum(0, y + 0.024, 0, radius, 0.089, ink, 40)
  s.drum(0, y + 0.116, 0, radius * 0.395, 0.041, bars, 24)
  s.drum(0, y + 0.161, 0, radius * 0.347, 0.04, dark, 24)
  s.top(0, y + 0.208, 0, radius * 0.548, radius * 0.191, white, logo(b.kind))
  for (let i = 0; i < 48; i++) {
    const u = (i * Math.PI) / 24
    const at = (a: number, r: number): Vec => [Math.cos(a) * r * radius, y + 0.134, Math.sin(a) * r * radius]
    for (const r of [0.49, 0.652, 0.794, 0.947]) {
      const gleam = Math.cos((u - 0.73) * 2) > 0.72
      s.quad(at(u, r), at(u + 0.131, r), at(u + 0.131, r + 0.011), at(u, r + 0.011), gleam ? edge : iron)
      if (r === 0.947 && i % 2 === 0)
        s.quad(at(u, 0.914), at(u + 0.061, 0.914), at(u + 0.061, 0.947), at(u, 0.947), bars)
    }
  }
  s.beam([radius * 1.14, y + 0.25, -radius * 0.91], [radius * 0.452, y + 0.241, -radius * 0.468], 0.099, edge)
  s.beam([radius * 0.477, y + 0.246, -radius * 0.489], [radius * 0.407, y + 0.287, -radius * 0.349], 0.188, gold)
}

function roof(city: Street, art: Batch, b: Block, flightPath: boolean) {
  const { solid: s, lights: l } = city
  const { kind, w, h, d, seed } = b
  const random = rng(seed * 257)
  if (kind === 'shrine') shrine(city, b)
  if (kind === 'radio') {
    antenna(city, 0, h + 1.55, -d * 0.15, 14.4)
    s.box(0, 4.27, -d * 0.5 - 0.31, 6.51, 6.51, 0.49, ink)
    s.front(0, 4.39, -d * 0.5 - 0.58, -6.27, 6.27, white, stationPoster)
    l.glow(0, 7.53, -d * 0.5 - 0.61, 9.3, 9.3, pink, 0.24)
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
  if (['club', 'arcade', 'tower', 'apartments', 'hotel'].includes(kind)) residences(city, art, b)
  if (flightPath && kind === 'club') roofRecord(s, b)
  if (['garage', 'depot', 'warehouse', 'pump'].includes(kind)) industrial(city, b, flightPath)
  if (['market', 'cafe', 'clinic'].includes(kind)) antenna(city, w * 0.29, h + 0.4, -d * 0.3, 3.3)
}

// Spatial batching keeps the back half of the city out of most street views.
export function buildArchitecture(scene: Scene, blocks: Block[], props: Prop[], decks?: ReadonlyMap<Block, number>) {
  const group = new Group()
  const map = new CanvasTexture(cityAtlas())
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 2
  const cutout = prints()
  const details = new MeshBasicMaterial({
    map: cutout,
    side: DoubleSide,
    vertexColors: true,
    alphaTest: 0.49,
    alphaToCoverage: true,
  })
  // UV zones on the cutout sheet identify the flexible palm strips and
  // electronic ads. Motion costs no texture uploads or extra render passes.
  const wind = { value: 0 }
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduced)
    details.onBeforeCompile = (shader) => {
      shader.uniforms.streetTime = wind
      shader.vertexShader =
        'uniform float streetTime;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      if(uv.x<0.25 && uv.y<0.125){
        float weight=uv.x*uv.x*16.;
        float gust=streetTime*1.83+position.x*0.52+position.z*0.42;
        transformed.x+=weight*(0.154*sin(gust)+0.045*sin(gust*2.35));
        transformed.y+=weight*0.098*cos(gust*1.47);
      }
    `
        )
      shader.fragmentShader =
        'uniform float streetTime;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
      #include <map_fragment>
      if(vMapUv.y>0.75){
        float line=fract(vMapUv.y*4.+streetTime*0.28+floor(vMapUv.x*4.)*.29);
        float mask=1.-smoothstep(.0,.13,abs(line-.5));
        diffuseColor.rgb+=mask*vec3(.043,.075,.096);
      }
    `
        )
    }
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
  // Each buffer stores near-only details, then shared silhouettes, then a
  // distant substitute. Switching an index range neither uploads geometry
  // nor adds a draw call, including in the reflected street view.
  const ranges = new Map<Batch, { shared: number; far: number }>()
  const levels: { x: number; z: number; mesh: Mesh; nearCount: number; farStart: number }[] = []
  const cells = new Map<string, Street & { art: Batch; x: number; z: number }>()
  function at(p: Lot) {
    const x = Math.floor(p.x / 50) * 50 + 25,
      z = Math.floor(p.z / 50) * 50 + 25
    const key = x + ',' + z
    let cell = cells.get(key)
    if (!cell) {
      cell = { x, z, art: new Batch(), solid: new Batch(), shade: new Batch(true), lights: new Batch(true) }
      cells.set(key, cell)
    }
    cell.art.origin(p)
    cell.solid.origin(p)
    cell.shade.origin(p)
    cell.lights.origin(p)
    return cell
  }
  for (const b of blocks) {
    const city = at(b)
    groundFloor(city, city.art, b)
    const adjacent = blocks.find((other) => other.z === b.z && other.x > b.x + 12 && other.x < b.x + 21)
    if (adjacent) spanAlley(city, b, adjacent)
  }
  for (const p of props) furnish(at(p), p)
  for (const c of cells.values())
    for (const batch of [c.solid, c.art, c.lights, c.shade]) ranges.set(batch, { shared: batch.count, far: 0 })
  for (const b of blocks) {
    const city = at(b)
    const height = decks?.get(b)
    if (height !== undefined) city.solid.ceiling = city.lights.ceiling = city.art.ceiling = height - 0.11
    shell(city, city.art, b)
    roof(city, city.art, b, !!decks)
    roofs(city, b)
    if (height !== undefined) city.solid.ceiling = city.lights.ceiling = city.art.ceiling = Infinity
    const next = blocks.find((other) => other.z === b.z && other.x > b.x + 23 && other.x < b.x + 29)
    // Keep an unobstructed view of the setting sun on the central avenue.
    if (next && b.seed % 3 !== 0 && !(b.x < 0 && next.x > 0)) powerLines(city, b, next)
  }
  for (const [batch, r] of ranges) r.far = batch.count
  for (const p of props) furnish(at(p), p, true)
  for (const b of blocks) {
    const { solid: s, lights: l } = at(b),
      z = b.d * 0.5
    s.box(0, 0, 0, b.w, 3.8, b.d, 0xd4c0dc, metal)
    s.front(0, 0.18, z + 0.033, b.w * 0.84, 3.1, white, entrances[b.seed % 4])
    s.front(0, 3.68, z + 0.49, b.w * 0.58, b.w * 0.145, white, logo(b.kind))
    s.front(0, 3.28, z + 0.47, b.w * 0.79, 0.12, signs[b.kind][1])
    s.front(0, 0.15, -z - 0.036, -b.w * 0.76, 3.12, white, entrances[(b.seed + 3) % 4])
    l.glow(0, 3.91, z + 0.55, b.w, 6, signs[b.kind][1], 0.36)
  }
  for (const { x, z, solid, art, lights, shade: shadow } of cells.values()) {
    for (const [batch, material] of [
      [solid, surface],
      [art, details],
      [shadow, shade],
      [lights, light],
    ] as const) {
      const mesh = new Mesh(batch.finish(), material)
      const r = ranges.get(batch)!
      mesh.geometry.setDrawRange(0, r.far)
      levels.push({ mesh, x, z, nearCount: r.far, farStart: r.shared })
      mesh.renderOrder = material === light ? 2 : material === shade ? 1 : 0
      group.add(mesh)
    }
  }
  ranges.clear()
  cells.clear()
  scene.add(group)
  return {
    group,
    update(seconds: number, night: number, position?: { x: number; z: number }) {
      wind.value = seconds
      for (const row of levels) {
        const { mesh, x, z } = row
        // Hysteresis prevents repeated detail changes when idling at a boundary.
        const radius = mesh.geometry.drawRange.start === 0 ? 67 : 63
        const distant = position && (position.x - x) ** 2 + (position.z - z) ** 2 > radius * radius
        const start = distant ? row.farStart : 0
        const count = distant ? mesh.geometry.index!.count - start : row.nearCount
        mesh.visible = count > 0
        mesh.geometry.setDrawRange(start, count)
      }
      details.color.setRGB(1 + 0.1 * night, 1.04 + 0.04 * night, 1 + 0.16 * night)
      surface.color.setRGB(1.09 - 0.12 * night, 1.13 - 0.19 * night, 1.02 + 0.08 * night)
      light.opacity = (0.54 + 0.43 * night) * (0.997 + 0.003 * Math.sin(seconds * 14.37))
    },
    dispose() {
      group.removeFromParent()
      for (const mesh of group.children) (mesh as Mesh).geometry.dispose()
      surface.dispose()
      shade.dispose()
      light.dispose()
      cutout.dispose()
      details.dispose()
      map.dispose()
    },
  }
}
