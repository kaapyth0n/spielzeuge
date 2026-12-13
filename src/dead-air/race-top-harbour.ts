import { rng } from './engine'
import { bitmap, disk, halo, line, mod, panel, poly, type Ctx } from './race-art'
import type { Driver, Race } from './races'

const dark = '#0c0824',
  rim = '#30234b',
  ash = '#675072',
  sun = '#fff2ca'
const lights = ['#ff69b0', '#62ffd8', '#ffac5c']
const tubes = ['#69e7ff', '#f2a0ff', '#fe5e82']
const strip = 820,
  span = 984
const cache = new Map<number, HTMLCanvasElement>()
type Projection = { at: (s: number) => number; screen: (s: number) => number; half: number; cam: number; speed: number }
function coil(c: Ctx, x: number, y: number, r: number, ink: string) {
  const paint = [dark, rim, '#483967', dark, ink, '#251637', dark]
  for (let i = 0; i < paint.length; i++) disk(c, x, y, r - i * r * 0.082, paint[i])
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8,
      dx = Math.sin(a),
      dy = Math.cos(a)
    line(c, ash, 2, x + dx * r * 0.83, y + dy * r * 0.83, x + dx * r * 0.95, y + dy * r * 0.95)
    line(c, ink, 1, x + dx * r * 0.55, y + dy * r * 0.55, x + dx * r * 0.23 + dy * 4, y + dy * r * 0.23 - dx * 4)
  }
  disk(c, x, y, r * 0.21, rim)
  disk(c, x, y, r * 0.12, ink)
  halo(c, x, y, r * 0.65, ink + '60')
}
function roof(c: Ctx, x: number, y: number, w: number, h: number, ink: string) {
  panel(c, x - 4, y + 5, w + 8, h + 7, dark)
  panel(c, x, y + 1, w, h + 6, '#29193f')
  panel(c, x + 3, y + 1, w - 6, h + 5, '#4b3456')
  panel(c, x + 2, y + 2, w - 4, h + 1, '#2c2747')
  panel(c, x + 1, y, w - 2, 2, ash)
  panel(c, x + 7, y + 6, w - 14, h - 14, '#171735')
  panel(c, x + 7, y + 6, w - 14, 4, dark)
  panel(c, x + 1, y + 1, 2, h - 1, ink + 'a0')
  for (let j = 7; j < w - 15; j += 11) {
    panel(c, x + j, y + h + 3, 9, 3, ink)
    panel(c, x + j + 5, y + h + 3, 1, 3, dark)
  }
}
function tower(c: Ctx, x: number, y: number, w: number, h: number, id: number, style: number) {
  const neon = lights[id],
    cool = tubes[id]
  roof(c, x, y, w, h, neon)
  if (style === 0) {
    const r = Math.min(w, h) * 0.36
    coil(c, x + w * 0.5, y + r + 12, r, cool)
    panel(c, x + 27, y + h - 14, w - 54, 3, neon)
  } else if (style === 1) {
    // Angled condenser fins, intake grille, colour-coded pipes.
    for (let j = 13; j < h - 15; j += 8) {
      panel(c, x + 13, y + j, w - 27, 5, '#4f4561')
      panel(c, x + 14, y + j + 2, w - 29, 3, '#151430')
      for (let k = 17; k < w - 15; k += 14) panel(c, x + k, y + j + 1, 2, 5, rim)
    }
    for (let j = 0; j < 3; j++) {
      const sx = x + w - 18 - j * 5
      line(c, dark, 5, sx, y - 9, sx, y + h - 18, sx + 14, y + h - 5, sx + 14, y + h + 24)
      line(c, j === 0 ? cool : ash, 1.3, sx, y - 9, sx, y + h - 18, sx + 14, y + h - 5, sx + 14, y + h + 24)
    }
  } else {
    const half = x + w * 0.5,
      cy = y + h * 0.5
    panel(c, x + 13, y + 13, w - 26, h - 28, rim)
    panel(c, x + 14, y + 14, w - 28, h - 30, neon + '38')
    for (let i = 0; i < 6; i++) line(c, '#190f31', 2, x + 18, y + 18 + i * 9, x + w - 18, y + 18 + i * 9)
    c.save()
    c.translate(half, cy)
    c.rotate(-Math.PI * 0.5)
    c.font = '900 22px monospace'
    c.fillStyle = cool
    c.textAlign = 'center'
    c.fillText(id === 0 ? '89.9' : id === 1 ? '∆ 07' : '4•8', 0, 7)
    c.restore()
    for (let i = 0; i < 5; i++) panel(c, x + 16, y + 16 + i * 8, 3, 5, neon)
    halo(c, half, cy, 45, cool + '30')
  }
}
function helipad(c: Ctx, x: number, y: number, ink: string) {
  roof(c, x, y, 134, 144, ink)
  const cx = x + 67,
    cy = y + 71
  for (const [r, color] of [
    [55, '#252141'],
    [50, '#ab93a0'],
    [48, '#292444'],
    [36, '#48405a'],
    [35, '#312548'],
  ] as const)
    disk(c, cx, cy, r, color)
  for (let i = 0; i < 12; i++) {
    const dx = Math.cos((i * Math.PI) / 6),
      dy = Math.sin((i * Math.PI) / 6)
    panel(c, cx + dx * 55 - 1, cy + dy * 55 - 1, 3, 3, ink)
    halo(c, cx + dx * 55, cy + dy * 55, 9, ink + '90')
  }
  panel(c, cx - 17, cy - 24, 8, 48, sun)
  panel(c, cx + 9, cy - 24, 8, 48, sun)
  panel(c, cx - 14, cy - 4, 28, 8, sun)
}
function koi(c: Ctx, x: number, y: number, scale: number, ink: string) {
  c.save()
  c.translate(x, y)
  c.rotate(-0.27)
  c.scale(scale, scale)
  halo(c, 0, 0, 59, ink + '46')
  poly(
    c,
    ink,
    -9,
    -14,
    -8,
    -24,
    0,
    -33,
    8,
    -25,
    11,
    -14,
    8,
    -2,
    1,
    6,
    -3,
    14,
    1,
    23,
    10,
    26,
    14,
    39,
    4,
    34,
    -1,
    26,
    -4,
    34,
    -14,
    38,
    -8,
    26,
    -5,
    24,
    -8,
    13,
    -1,
    1
  )
  poly(c, '#bc207b', -5, -24, 2, -30, 6, -21, -1, -15, -5, -16)
  poly(c, '#c24371', -1, -11, 6, -17, 9, -9, 4, -4, -1, -6)
  poly(c, sun, -7, -13, -13, -10, -20, 1, -11, -1, -7, -6)
  poly(c, sun, 7, -14, 15, -9, 19, 1, 11, -3, 6, -7)
  for (let i = 0; i < 5; i++) line(c, '#ffe9c9', 1, -5 + i, -14 + i * 4, -1 + i, -17 + i * 4, 4 + i, -14 + i * 4)
  for (const d of [-1, 1]) disk(c, d * 5, -24, 1.7, dark)
  c.restore()
}
function tanks(c: Ctx, x: number, y: number, id: number) {
  const neon = lights[id]
  for (let i = 0; i < 2; i++) {
    const cx = x + 36 + i * 62
    const cy = y + 40
    for (const [r, ink] of [
      [31, dark],
      [28, '#6f4a61'],
      [25, '#4a2d4d'],
      [19, '#412449'],
    ] as const)
      disk(c, cx, cy, r, ink)
    for (let n = 0; n < 10; n++) {
      const dx = Math.sin(n * 0.628),
        dy = Math.cos(n * 0.628)
      line(c, rim, 1, cx + 6 * dx, cy + 6 * dy, cx + 24 * dx, cy + 24 * dy)
    }
    disk(c, cx, cy, 7, '#ae6a6e')
    disk(c, cx, cy, 4, '#352144')
    line(c, dark, 6, cx, cy, cx, y + 72, cx + 24, y + 92)
    line(c, neon, 1.5, cx, cy, cx, y + 72, cx + 24, y + 92)
    halo(c, cx - 16, cy - 16, 9, neon + 'a0')
  }
}
function city(id: number) {
  if (cache.has(id)) return cache.get(id)!
  const layer = bitmap(span, strip, (c) => {
    const rnd = rng(id * 901 + 151)
    const neon = lights[id],
      cool = tubes[id]
    panel(c, 0, 0, span, strip, ['#100d2b', '#07182b', '#220c24'][id])
    for (let j = 0; j < 9; j++) {
      const x = 121 * j + 9
      for (let i = 0; i < 7; i++) {
        const y = i * 118 + 5
        const w = 73 + Math.floor(rnd() * 30)
        const h = 82 + Math.floor(rnd() * 22)
        tower(c, x + (i % 2) * 6, y, w, h, id, Math.floor(rnd() * 3))
      }
      const lane = x + 115
      panel(c, lane - 4, 0, 5, strip, dark)
      for (let i = 0; i < 49; i++) panel(c, lane - 3, i * 17, 2, 6, '#42315a')
    }
    for (const factor of [-1, 1]) {
      const x = factor === 1 ? 661 : 192
      const sx = (base: number) => x + (factor === 1 ? base : 128 - base)
      for (let y = -15; y < strip; y += 22) {
        panel(c, sx(38), y, 6, 9, dark)
        panel(c, sx(38), y, 3, 5, cool)
        panel(c, sx(67), y, 5, 10, neon)
      }
      c.save()
      c.translate(x, factor === 1 ? 0 : 340)
      if (id === 0) {
        roof(c, -4, 14, 138, 179, neon)
        koi(c, 58, 87, 1.7, neon)
        koi(c, 101, 139, 0.86, sun)
        for (let j = 0; j < 9; j++) panel(c, 7, 26 + j * 12, 6, 3, cool)
        tanks(c, 17, 214, id)
        tower(c, 32, 325, 91, 93, id, 1)
      } else if (id === 1) {
        roof(c, 0, 33, 137, 281, neon)
        for (let j = 0; j < 2; j++) coil(c, 68, 106 + j * 123, 52, j ? cool : neon)
        tower(c, 16, 329, 75, 92, id, 2)
      } else {
        helipad(c, 0, 14, cool)
        tanks(c, -25, 180, id)
        tanks(c, 21, 312, id)
      }
      c.restore()
      for (let i = 0; i < 7; i++) {
        const y = 95 + i * 118
        line(c, dark, 6, sx(111), y, sx(147), y, sx(205), y + 22)
        line(c, neon, 1, sx(111), y, sx(147), y, sx(205), y + 22)
      }
    }
    for (let i = 0; i < 115; i++) {
      const x = Math.floor(rnd() * span),
        y = Math.floor(rnd() * strip)
      panel(c, x, y, 1, 3, sun)
      if (i % 4 === 0) halo(c, x, y, 12, cool + 'a0')
    }
  })
  cache.set(id, layer)
  return layer
}
export function quays(c: Ctx, race: Race, p: Driver, w: number, cam: number) {
  const start = mod(cam, strip) - strip
  const origin = Math.floor((w - span) / 2 - race.course(p.s) * 80)
  const tile = Math.floor(cam / strip)
  for (let y = start, n = tile + 1; y < 365; y += strip, n--) {
    c.drawImage(city([0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2][Math.max(0, Math.min(10, n))]), origin, Math.floor(y))
  }
}
export function underwater(c: Ctx, race: Race, p: Driver, o: Projection) {
  const { at, screen, half, cam, speed } = o
  const id = Math.min(2, Math.floor((p.s / race.finish) * 3))
  const ink = lights[id]
  for (let j = 0; j < 13; j++) {
    const y = mod(cam * 0.78 + j * 71, 454) - 44
    const s = p.s + (263 - y) / speed
    const x = at(s) + Math.sin(s * 0.024) * half * 0.58
    const a = 12 + 6 * Math.sin(race.t * 0.087 + j)
    line(c, ink + '18', 3, x - a, y, x, y - 4, x + a, y + 1)
  }
  // Old transit plates still glow below the waterline.
  for (let s = 180; s < race.finish; s += 319) {
    const y = screen(s)
    if (y < -118 || y > 473) continue
    const x = at(s)
    c.save()
    c.translate(x, y)
    c.scale(half / 140, half / 140)
    c.globalAlpha = 0.31
    for (const d of [-1, 1]) {
      line(c, '#143258', 21, d * 40, -79, d * 63, -55, d * 63, 48, d * 45, 72)
      line(c, ink, 2, d * 40, -79, d * 63, -55, d * 63, 48, d * 45, 72)
      for (let i = 0; i < 7; i++) panel(c, d * 63 - 6, -47 + i * 14, 12, 4, '#348fc1')
    }
    for (let j = 0; j < 3; j++) line(c, '#73bcce', 1, -33, j * 19 - 9, 0, j * 19 - 31, 33, j * 19 - 9)
    c.restore()
  }
  // Comet-like reflections follow the channel rather than the viewport.
  for (const d of [-1, 1]) {
    for (let j = 0; j < 11; j++) {
      const y = mod(cam + j * 39, 420) - 20
      const s = p.s + (263 - y) / speed
      const x = at(s) + d * half * 0.83
      const span = 1 + Math.sin(j * 21 + race.t * 0.078) * 0.35
      for (let k = 0; k < 4; k++) {
        const dx = span * (9 + k * 1.6)
        line(c, k === 0 ? '#ebffff70' : ink + '56', 1, x - d * dx, y + k * 3, x + d * dx * 0.69, y + k * 3 + 1)
      }
    }
  }
}
export function towpath(c: Ctx, race: Race, p: Driver, o: Projection, w: number) {
  const { at, screen, half, cam, speed } = o
  for (let d = -1; d <= 1; d += 2) {
    // The mooring cranes, shutters and lamps are tied to the same bank stations.
    const key = d === -1 ? 0 : 54
    for (let s = key; s < race.finish + 140; s += 113) {
      const y = screen(s)
      if (y < -54 || y > 425) continue
      const x = at(s) + d * (half + 15)
      c.save()
      c.translate(x, y)
      c.scale(d, 1)
      const id = Math.min(2, Math.floor((s / race.finish) * 3))
      const color = tubes[id]
      panel(c, -6, -27, 33, 53, dark)
      panel(c, -4, -25, 29, 49, '#46345d')
      for (let n = 0; n < 5; n++) panel(c, 0, -19 + n * 8, 19, 5, '#210f33')
      panel(c, 16, -24, 2, 46, color)
      panel(c, 0, -27, 15, 4, lights[id])
      disk(c, 32, -1, 16, dark)
      disk(c, 32, -1, 11, rim)
      const angle = Math.sin(s + race.t * 0.019) * 0.19
      c.translate(32, -1)
      c.rotate(angle)
      panel(c, -9, -8, 78, 16, dark)
      panel(c, -7, -6, 72, 4, color)
      panel(c, -7, 4, 72, 2, ash)
      for (let n = 0; n < 7; n++) line(c, ash, 1, n * 9, 3, n * 9 + 4, -3, n * 9 + 8, 3)
      disk(c, 0, 0, 6, '#efbfd3')
      disk(c, 0, 0, 4, rim)
      halo(c, 67, 0, 13, color + 'b5')
      c.restore()
    }
    for (let j = 0; j < 5; j++) {
      const y = mod(cam + j * 101, 506) - 68
      const s = p.s + (263 - y) / speed
      const x = at(s) + d * (half + 12)
      if (x < -45 || x > w + 45) continue
      const k = lights[Math.min(2, Math.floor((Math.max(0, s) / race.finish) * 3))]
      line(c, dark, 3, x, y, x + d * 43, y + 27)
      line(c, k, 1, x, y, x + d * 43, y + 27)
    }
  }
}
