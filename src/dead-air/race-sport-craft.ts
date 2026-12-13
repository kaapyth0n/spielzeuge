import { disk, grad, halo, line, mod, panel, poly, type Ctx } from './race-art'
import type { Driver } from './races'
import { raceLight } from './race-sport-riders'

const black = '#090725',
  ivory = '#fffce3',
  silver = '#b9ccf2',
  red = '#ff4954',
  steel = '#4d4666'

function thrust(c: Ctx, p: Driver, t: number, x: number, y: number, tone: string, wide: number) {
  const reach = (p.boost || p.burst ? 39 : 19) * (1 + Math.sin(0.187 * t + x) * 0.13)
  poly(
    c,
    grad(c, y, y + reach, ivory, tone + 'bc', tone + '00'),
    x - wide,
    y,
    x + wide,
    y,
    x + 1,
    y + reach,
    x - 1,
    y + reach * 0.8
  )
  line(c, ivory, 1, x, y, x, y + reach * 0.45)
  halo(c, x, y, 10, tone + 'bf')
}

function canopy(c: Ctx, y: number, w: number, h: number, tone: string) {
  const glass = grad(c, y, y + h, '#b4f9ff', '#4484c5', '#292245', '#0b0c2f')
  poly(c, black, 0, y - 3, w + 1, y + 4, w, y + h - 2, 0, y + h + 2, -w, y + h - 2, -w - 1, y + 4)
  poly(c, glass, 0, y, w - 1, y + 4, w - 2, y + h - 3, 0, y + h, -w + 2, y + h - 3, -w + 1, y + 4)
  line(c, ivory, 1.15, -w + 1, y + h * 0.54, -w + 1, y + 5, 0, y, w - 2, y + 4)
  line(c, silver, 0.9, 1, y + 5, w - 1, y + 8)
  disk(c, 0, y + h * 0.66, 2.4, black)
  line(c, tone, 1.5, -1.7, y + h * 0.64, 2, y + h * 0.64)
}

// A long delta hydrofoil with a single intake, a shallow twin-hull
// workboat with deployed brakes, and a narrow rim-driven racing shell.
export function raceCraft(c: Ctx, p: Driver, t: number, tone: string) {
  const b = p.branch!
  const { index, action } = p.rival!
  const guard = action === 'guard' || b.guard > 0
  const stop = guard ? ivory : red
  const nose = index === 0 ? -33 : index === 1 ? -20 : -27
  c.save()
  c.scale(1.06, 1.06)
  if (index === 0) {
    // Kai leans into the inside foil. The vanes trail on the outside.
    thrust(c, p, t, 0, 20, tone, 5)
    for (const d of [-1, 1]) {
      const x = d * (22 + Math.max(0, b.roll * d) * 3)
      poly(c, black, d * 2, -19, x, 11, x, 20, d * 10, 13, 0, 11)
      poly(c, tone, d * 5, -12, x - d, 12, x - d, 16, d * 10, 10, d * 6, 7)
      poly(c, steel, d * 8, -3, x - d * 4, 11, d * 9, 8)
      line(c, ivory, 1.2, d * 6, -12, x - d * 2, 9, x - d * 2, 13)
      line(c, silver, 1.25, d * 8, 3, d * 13, 8, d * 8, 6)
      poly(c, black, d * 13, -4, d * 16, 3, d * 16, 15, d * 13, 18, d * 11, 7)
      line(c, tone, 1.5, d * 13, 0, d * 15, 5, d * 15, 13)
      panel(c, d * 14 - 2, 14, 4, 2, stop)
    }
    poly(c, black, 0, -36, 8, -11, 6, 19, 4, 22, -4, 22, -6, 19, -8, -11)
    poly(c, tone, 0, -33, 6, -10, 5, 16, -5, 16, -6, -10)
    line(c, ivory, 1.5, 0, -32, -4, -12, -4, 9)
    line(c, silver, 1, 1, -29, 5, -12)
    canopy(c, -14, 5, 17, tone)
    for (let i = 0; i < 3; i++) line(c, black, 1.5, -4, 9 + i * 3, 0, 7 + i * 3, 4, 9 + i * 3)
    panel(c, -4, 18, 8, 2, ivory)
  } else if (index === 1) {
    for (const d of [-1, 1]) {
      thrust(c, p, t, d * 13, 21, tone, 4)
      c.save()
      c.translate(d * 14, Math.sin(t * 0.23 + d) * 0.9)
      c.scale(d, 1)
      if (guard) {
        poly(c, black, 4, -3, 11, 1, 11, 14, 5, 11)
        line(c, '#66ffeb', 2, 6, -0.5, 9, 2, 9, 11)
      }
      poly(c, black, -6, -17, 1, -24, 7, -17, 7, 9, 4, 22, -5, 22, -6, 6)
      poly(c, tone, -4, -15, 1, -22, 5, -16, 5, 8, 3, 16, -4, 16)
      poly(c, '#983839', -3, -4, 3, -11, 4, 8, -2, 14)
      line(c, ivory, 1.6, -4, -14, 1, -20, 4, -15, 5, -7)
      for (let k = 0; k < 3; k++) line(c, black, 2, -3, 2 + k * 4, 3, -1 + k * 4)
      panel(c, -3, 15, 6, 2, ivory)
      panel(c, -3, 18, 6, 2, stop)
      panel(c, -2, -16, 4, 2, ivory)
      c.restore()
    }
    poly(c, black, -13, -10, -6, -18, 6, -18, 13, -10, 12, 10, 6, 15, -6, 15, -12, 10)
    poly(c, tone, -12, -8, -4, -15, 4, -15, 12, -8, 11, 8, 5, 13, -5, 13, -11, 8)
    panel(c, -8, -8, 16, 15, '#ba5143')
    line(c, ivory, 1.6, -10, -8, -4, -14, 4, -14, 10, -8)
    canopy(c, -10, 7, 13, tone)
    panel(c, -7, 4, 14, 8, black)
    for (let i = 0; i < 4; i++) panel(c, -5 + i * 3, 5, 1.6, 6, silver)
    panel(c, -4, 13, 8, 1.75, stop)
    line(c, black, 2, -9, -8, -9, -18)
    line(c, silver, 0.9, -8, -8, -8, -19)
  } else {
    thrust(c, p, t, 0, 19, tone, 3.8)
    for (const d of [-1, 1]) {
      line(c, black, 5, 0, 7, d * 14, 9, d * 17, 13)
      line(c, silver, 1.35, 0, 7, d * 14, 9, d * 17, 13)
      poly(c, black, d * 10, -33, d * 16, -14, d * 17, 3, d * 13, 12, d * 8, 6, d * 9, -11)
      poly(c, tone, d * 11, -29, d * 14, -12, d * 15, 3, d * 13, 9, d * 10, 3)
      line(c, ivory, 1, d * 11, -24, d * 12, 2)
      line(c, steel, 1.2, d * 14, -8, d * 14, 3)
      line(c, tone, 1.2, d * 17, 10, d * 22, 19, d * 17, 16)
      panel(c, d * 13 - 1.5, 7, 3, 2, stop)
    }
    poly(c, black, 0, -30, 6, -12, 8, 6, 4, 20, -4, 20, -8, 6, -6, -12)
    poly(c, tone, 0, -26, 4, -11, 4, 9, -4, 9, -4, -11)
    line(c, ivory, 1, 0, -25, -2, -13)
    canopy(c, -15, 5, 11, tone)
    disk(c, 0, 7, 11, black)
    disk(c, 0, 7, 9.3, tone)
    disk(c, 0, 7, 7.6, black)
    for (let j = 0; j < 4; j++) {
      const a = p.s * 0.13 + j * Math.PI * 0.5
      line(c, ivory, 1.4, Math.sin(a) * 8, 7 + Math.cos(a) * 8, Math.sin(a + 0.45) * 8, 7 + Math.cos(a + 0.45) * 8)
      line(c, '#4fc3ac', 2, Math.sin(a) * 2, 7 + Math.cos(a) * 2, Math.sin(a - 0.46) * 6, 7 + Math.cos(a - 0.46) * 6)
    }
    disk(c, 0, 7, 2.2, ivory)
    panel(c, -2, 17, 4, 1.5, stop)
  }
  halo(c, 0, nose + 4, 10, ivory + '96')
  if (b.turn || p.hit || Math.abs(b.roll) > 0.16) {
    for (let j = 0; j < 7; j++) {
      const k = mod(53 * j + 1.34 * t, 25),
        d = j % 2 ? 1 : -1
      line(c, p.hit ? '#ffcd72' : ivory, 1.4, d * (18 + k * 0.46), k - 5, d * (19 + k * 0.46), k - 1)
    }
  }
  raceLight(c, p, t, 0, action === 'guard' ? 24 : nose - 5, true)
  c.restore()
}
