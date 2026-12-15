import { paint } from './race-photo'
import { U } from './engine'
import { bitmap, grad, halo, line, mod, panel, poly, type Ctx } from './race-art'
import { railY } from './race-branches'
import type { Driver, Race } from './races'
import { crossing, districts } from './race-dock-city'
const steel = '#140f30'
const reduced = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : undefined

export function sideCity(c: Ctx, race: Race, p: Driver, h: number, road: number, scale: number) {
  crossing(c, p.s / race.finish, reduced?.matches ? 0 : race.t, h, road, scale, race.dock)
}
const girderWidth = 376
function superstructure(color: string) {
  return bitmap(girderWidth, 68, (c) => {
    const night = '#0d0922'
    panel(c, 0, 0, girderWidth, 20, night)
    panel(c, 0, 0, girderWidth, 2, color)
    panel(c, 0, 2, girderWidth, 8, grad(c, 2, 10, color + 'a5', '#301539'))
    panel(c, 0, 10, girderWidth, 3, '#683054')
    for (let i = 0; i < 2; i++) {
      const x = i * 188
      panel(c, x + 7, 3, 152, 1, color + '96')
      panel(c, x + 14, 4, 48, 1, '#fbecc2')
      panel(c, x + 93, 5, 23, 1, color)
      panel(c, x + 73, 7, 65, 2, '#120a29')
      panel(c, x + 2, 10, 184, 2, color + '97')
      for (let k = 0; k < 12; k++) panel(c, x + 17 * k, 14, 10, 1, color + '45')
      line(c, night, 2, x + 10, 2, x + 7, 10)
      panel(c, x + 164, 3, 12, 6, '#1f1033')
      for (let j = 0; j < 3; j++) panel(c, x + 166 + j * 3, 4, 2, 3, j === 2 ? color : '#764376')
    }
    // Maintenance trunk and braces bolted to the underside of the ride.
    for (let k = 0; k < 2; k++) {
      c.save()
      c.translate(188, 0)
      c.scale(k === 0 ? -1 : 1, 1)
      line(c, night, 8, 35, 53, 75, 17)
      line(c, '#432043', 2, 36, 50, 72, 18)
      poly(c, night, 0, 18, 107, 18, 62, 25, 22, 51, 19, 68, 0, 68)
      panel(c, 21, 26, 5, 41, '#2c1838')
      panel(c, 15, 43, 2, 20, '#513052')
      panel(c, 16, 25, 21, 3, '#321838')
      line(c, color + '40', 1, 54, 25, 25, 44, 21, 54)
      panel(c, 87, 20, 44, 3, night)
      panel(c, 92, 21, 30, 1, color)
      halo(c, 113, 22, 23, color + '88')
      for (let j = 0; j < 5; j++) line(c, '#3d1d46', 2, 83 + j * 11, 17, 87 + j * 11, 13)
      c.restore()
    }
    c.beginPath()
    c.moveTo(2, 19)
    c.quadraticCurveTo(42, 42, 110, 19)
    c.strokeStyle = night
    c.lineWidth = 1.5
    c.stroke()
    for (let j = 0; j < 3; j++) {
      panel(c, 173 + j * 10, 31, 7, 3, '#1e1632')
      panel(c, 174 + j * 10, 31, 4, 1, j === 0 ? '#ffd67c' : color)
    }
  })
}
const under: HTMLCanvasElement[] = []
const lamps = ['#ff558d', '#51dafa', '#ff59a6']
export function sideDeck(c: Ctx, race: Race, p: Driver, h: number, road: number, speed: number, scale: number) {
  const moving = p.s * speed
  const s = (p.s / race.finish) * 3
  const wet = reduced?.matches ? 0 : Math.max(0, Math.min(1, 6 * (s - 1), 6 * (2 - s)))
  districts(c, p.s / race.finish, h, (id) => {
    const ink = lamps[id]
    const back = road - Math.round(53 * scale)
    panel(c, 0, back + 1, 640, road - back - 1, grad(c, back, road, ink + '18', '#0a082a30', ink + '1d'))
    // Street lamps and the pump's spillway reflected in the asphalt.
    const bright = id === 1
    for (let x = -mod(moving * 0.31, 313); x < 693; x += 313) {
      halo(c, x, back + 6, 46, bright ? '#57b6fc55' : ink + '39')
      for (let j = 0; j < 9; j++) {
        const y = (j + 0.5) / 9
        panel(c, x - 21 - y * 38 + Math.sin(j * 3) * 10, back + y * (road - back), 34 + y * 29, 1, ink + '34')
      }
    }
    const bank = (under[id] ??= superstructure(ink))
    panel(
      c,
      0,
      road + 18,
      640,
      h - road - 18,
      h > 180 ? grad(c, road + 18, h, '#181030', '#3e1853', '#1b0b2b') : '#130c26'
    )
    if (h > 180) {
      for (let x = -mod(p.s * 0.96, 190); x < 680; x += 190) {
        halo(c, x, road + 47, 39, ink + '5b')
        for (let k = 0; k < 13; k++) {
          const wave = mod(k * 27 + (reduced?.matches ? 0 : race.t / 14), 23)
          panel(c, x + wave - 22, road + 25 + k * 3, 13 + wave, 1, k % 3 ? '#11093488' : ink + '6c')
        }
      }
    }
    for (let x = -mod(moving, girderWidth); x < 642; x += girderWidth) c.drawImage(bank, Math.floor(x), road)
  })
  if (!p.jump && p.branch!.lane < 0) {
    const x = 127,
      accent = paint(p),
      pulse = p.burst || p.boost
    halo(c, x, road + 1, pulse ? 46 : 30, accent + (pulse ? 'b7' : '56'))
    if (h > 180 && !reduced?.matches) {
      for (let j = 0; j < 15; j++) {
        const off = mod(j * 71 + moving, 110)
        panel(c, x - 72 + off, road + mod(7 * j, 11), 7 + off * 0.16, 1, j % 3 ? accent + '94' : '#ffeebb73')
      }
    }
    if (wet > 0 && p.v > 0.6) {
      const tail = x - 30 * scale
      c.save()
      c.globalAlpha = wet * 0.63
      for (let j = 0; j < 12; j++) {
        const d = mod(j * 23 + race.t * 3, 68)
        const y = road - 1 - d * 0.29 * Math.sin(j * 99) ** 2 * scale
        line(c, j % 3 ? '#65a4d585' : '#9bf9ffbc', 1, tail - d, y, tail - d - 7, y - 1)
      }
      c.restore()
    }
  }
}
export function cables(c: Ctx, race: Race, p: Driver, road: number, scale: number, speed: number) {
  for (const q of race.branches!) {
    const x = (s: number) => 127 + (s - p.s) * speed
    if (x(q.s) > 684 || x(q.end) < -61) continue
    const y = (s: number) => road - railY(q, s) * scale
    const selected = p.branch!.lane === q.id
    const ink = selected ? '#fff8c5' : '#ffd072'
    const path = []
    for (let s = q.s; s < q.end; s += 2) path.push(x(s), y(s))
    path.push(x(q.end), y(q.end))
    for (let s = q.s + 22; s < q.end - 15; s += 55) {
      const k = x(s),
        height = y(s)
      line(c, '#160d31b8', 5, k, height, k + 11, road)
      line(c, '#bf5d5999', 1, k + 2, height, k + 13, road)
      panel(c, k - 4, height + 2, 9, 4, '#100d2b')
    }
    line(c, steel, 10, ...path)
    line(c, '#d7754c', 5, ...path)
    line(c, ink, 2, ...path)
    for (let s = q.s + mod(race.t * 0.32, 7); s < q.end; s += 7) panel(c, x(s) - 3, y(s) + 2, 6, 1, '#fff9c7')
    for (const m of q.marks) {
      const px = x(m.s),
        py = y(m.s) - 24 * scale
      if (px < -40 || px > 682) continue
      const claimed = !!m.claim
      const color = claimed ? '#ac96af' : ink
      const enter = m.s === q.s
      c.save()
      c.translate(px, py)
      c.scale(Math.max(0.86, scale * 0.86), Math.max(0.86, scale * 0.86))
      halo(c, 0, 0, 23, claimed ? '#7883ab8b' : '#ffb63190')
      poly(c, color, -12, -6, -6, -12, 6, -12, 12, -6, 12, 6, 6, 12, -6, 12, -12, 6)
      poly(c, steel, -10, -5, -5, -10, 5, -10, 10, -5, 10, 5, 5, 10, -5, 10, -10, 5)
      c.rotate(enter ? 0 : m.key === U ? -Math.PI / 2 : Math.PI / 2)
      line(c, color, 2.4, -7, 0, 6, 0)
      line(c, color, 2.4, 0, -6, 6, 0, 0, 6)
      c.restore()
    }
  }
}
