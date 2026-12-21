import { translations } from './voice-lines'
import { atStripe } from './race-flag'
import { nameOf, paint } from './race-photo'
import { photoStamp } from './race-lap'
import { carAngle } from './race-tyres'
import type { Driver, Race } from './races'
import { lang, t } from './ui'

type C = CanvasRenderingContext2D
const scale = 64,
  X = 832,
  Y = 558
const pos = (p: Driver, end: number) => [X + (p.s - end) * scale, Y + p.x * scale * 6.3]
const ice = '#6affdf',
  gold = '#ffcf70',
  ink = '#14142d',
  pearl = '#fff6ea'
function vehicle(c: C, p: Driver, end: number) {
  const [x, y] = pos(p, end)
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.rotate(carAngle(p))
  c.fillStyle = '#06102c'
  c.fillRect(-0.85, -1.23, 4.24, 2.46)
  c.fillStyle = paint(p)
  c.fillRect(-0.77, -1.12, 4.08, 2.24)
  c.fillStyle = '#ffd3bc'
  c.fillRect(-0.6, -0.95, 3.8, 0.07)
  c.fillStyle = '#382a5c'
  c.fillRect(0.08, -0.85, 2.18, 1.7)
  c.fillStyle = '#b3ffff'
  c.fillRect(1.86, -0.82, 0.18, 1.64)
  c.fillStyle = paint(p)
  c.fillRect(0.55, -0.77, 1.05, 1.54)
  for (const i of [-1, 1]) {
    c.fillStyle = '#ff2947'
    c.fillRect(-0.84, i * 0.68 - 0.26, 0.14, 0.52)
    c.fillStyle = pearl
    c.fillRect(3.23, i * 0.7 - 0.24, 0.12, 0.48)
  }
  c.restore()
}
const luma = (s: number) => Math.round((s * 1000) / 60)
function delta(n: number) {
  return (
    (n === 0 ? '±' : n > 0 ? '+' : '−') +
    (n !== 0 && Math.abs(n) < 0.06
      ? (Math.abs(n) * 1000) / 60 < 0.0005
        ? '<0.001'
        : ((Math.abs(n) * 1000) / 60).toFixed(3)
      : luma(Math.abs(n))) +
    t(' мс', ' ms', ' ms')
  )
}
export function lineCard(race: Race, seat: number) {
  const a = race.cars[seat]
  const table = atStripe(race, seat)
  if (!a || a.arrived === undefined || !table) return
  const others = race.cars.filter((p) => p.id !== a.id && p.arrived !== undefined)
  const b = others.sort((u, v) => Math.abs(a.arrived! - u.arrived!) - Math.abs(a.arrived! - v.arrived!))[0]
  const point = a.arrived
  const diff = b ? delta(point - b.arrived!) : ''
  const note = t(...translations('replay-sensor'))
  const readout = (b ? nameOf(a, lang) + ' ' + diff + ' / ' + nameOf(b, lang) + ' · ' : '') + note
  return {
    note: readout,
    async draw(canvas: HTMLCanvasElement) {
      canvas.width = 2 * X
      canvas.height = 2 * Y
      const c = canvas.getContext('2d')
      if (!c) return
      const road = c.createLinearGradient(0, 0, 270, Y * 2)
      road.addColorStop(0, '#1c1c37')
      road.addColorStop(0.21, '#373456')
      road.addColorStop(0.75, '#292747')
      road.addColorStop(1, '#111329')
      c.fillStyle = road
      c.fillRect(0, 0, X * 2, Y * 2)
      const line = (x: number, y: number, w: number, h: number, ink: string) => {
        c.fillStyle = ink
        c.fillRect(x, y, w, h)
      }
      for (let i = 0; i < 1220; i++) {
        const x = (i * 179.09) % (2 * X),
          y = (i * 33.84) % (2 * Y)
        line(x, y, (i % 31) * 2.1, 1, i % 4 === 0 ? '#62ebff18' : '#1f11282e')
      }
      for (const side of [-1, 1]) {
        for (let i = 0; i < 26; i++) {
          line(i * 64, Y + side * 424 - 10, 63.5, 20, i % 2 ? '#facaaa' : '#f2516d')
          if (i % 4 === 1) line(i * 64, Y + side * 136 - 4, 124, 8, '#e1fdff82')
        }
        line(0, Y + side * 408, 2 * X, 4, '#ffa67f')
        line(0, Y + side * 438, 2 * X, 3, ice)
      }
      for (let n = 0; n < 40; n++)
        for (let j = 0; j < 2; j++)
          line(X - 19 + j * 19, Y - 380 + n * 19, 19, 19, (n + j) % 2 ? '#f8f6e8aa' : '#1309207d')
      const group = table.filter((p) => Math.abs(p.s - race.finish) < 16)
      let rendered = false
      try {
        const { overhead } = await import('./stripe-gl')
        if (!canvas.isConnected) return
        rendered = overhead(c, group, race.finish, point, scale)
      } catch {}
      if (!rendered) for (const p of group) vehicle(c, p, race.finish)
      const text = (
        label: string,
        x: number,
        y: number,
        size: number,
        width: number,
        colour: string,
        right = false
      ) => {
        c.fillStyle = colour
        c.font = `${size}px "Russo One",sans-serif`
        c.textAlign = right ? 'right' : 'left'
        c.textBaseline = 'middle'
        c.fillText(label, x, y, width)
      }
      line(X - 2, 100, 4, 920, ice)
      for (let i = -12; i <= 12; i++) {
        if (i === 0) continue
        for (const dir of [-1, 1]) line(X + i * scale, Y + dir * 399, 2, dir * (i % 5 === 0 ? -27 : -14), '#ffffff97')
      }
      for (const p of group) {
        const [x, y] = pos(p, race.finish)
        if (x < -18 || x > X * 2 + 30) continue
        const id = nameOf(race.cars[p.id], lang)
        const col = p.id === seat ? ice : b && p.id === b.id ? gold : pearl
        line(x - 1.6, y - 72, 3.2, 144, col)
        c.beginPath()
        c.arc(x, y, 13, 0, Math.PI * 2)
        c.strokeStyle = ink
        c.lineWidth = 7
        c.stroke()
        c.fillStyle = col
        c.fill()
        const w = 102
        const off = x < 196 ? x + 36 : x - w - 35
        line(off, y - 23, w, 46, ink)
        line(off, y - 23, 5, 46, col)
        text(id, off + 11, y + 2, 29, w - 18, col)
      }
      line(0, 0, X * 2, 110, '#090d21')
      line(0, Y * 2 - 110, X * 2, 110, '#090d21')
      const title = t('НА ЛИНИИ', 'ZIELLINIE', 'ON THE LINE')
      text(title + '   /   ' + nameOf(a, lang), 42, 58, 51, 840, pearl)
      text(photoStamp(race, point), X * 2 - 42, 58, 53, 602, ice, true)
      text(note, 42, Y * 2 - 54, 39, 830, pearl)
      text(b ? diff + '   /   ' + nameOf(b, lang) : '89.9  FM', X * 2 - 42, Y * 2 - 54, 45, 710, gold, true)
      canvas.dataset.render = rendered ? '3d' : '2d'
    },
  }
}
