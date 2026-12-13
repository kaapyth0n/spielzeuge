import { rng, type Lang } from './engine'
import type { Driver, Race } from './races'

export type Ctx = CanvasRenderingContext2D
export type Ink = string | CanvasGradient
export const playerColors = ['#56fffa', '#ff57a5', '#ffcf43', '#9d80ff', '#ff6b3f', '#b6ff59']
export const mod = (x: number, m: number) => ((x % m) + m) % m

export function panel(c: Ctx, x: number, y: number, w: number, h: number, ink: Ink) {
  c.fillStyle = ink
  c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
}
export function line(c: Ctx, ink: Ink, size: number, ...points: number[]) {
  c.strokeStyle = ink
  c.lineWidth = size
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.stroke()
}
export function poly(c: Ctx, ink: Ink, ...points: number[]) {
  c.fillStyle = ink
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  c.fill()
}
export function disk(c: Ctx, x: number, y: number, r: number, ink: Ink) {
  c.fillStyle = ink
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}
export function grad(c: Ctx, top: number, bottom: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, top, 0, bottom)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
export function halo(c: Ctx, x: number, y: number, r: number, color: string) {
  const glow = c.createRadialGradient(x, y, 0, x, y, r)
  glow.addColorStop(0, color)
  glow.addColorStop(1, color.slice(0, 7) + '00')
  panel(c, x - r, y - r, r * 2, r * 2, glow)
}
export function bitmap(w: number, h: number, paint: (c: Ctx) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d')!)
  return canvas
}

const skies = new Map<boolean, HTMLCanvasElement>()

// Pixel-painted skyline, cached separately from all moving geometry.
export function sunset(side: boolean) {
  if (!skies.has(side))
    skies.set(
      side,
      bitmap(1120, 400, (c) => {
        const random = rng(side ? 721 : 8773)
        const sun = side ? 630 : 560
        panel(
          c,
          0,
          0,
          1120,
          170,
          side
            ? grad(c, 0, 170, '#1a123f', '#811851', '#ec2f50', '#ff7a47', '#ffcf71')
            : grad(c, 0, 170, '#090624', '#290f59', '#982280', '#ff437e', '#ff9561')
        )
        for (let i = 0; i < 420; i++) {
          const x = random() * 1120
          const y = random() * 89
          panel(c, x, y, 1, 1, i % 4 === 1 ? '#ffd6dc' : '#f695bc78')
          if (i % 28 === 0) {
            panel(c, x - 2, y, 5, 1, '#fff3f899')
            panel(c, x, y - 2, 1, 5, '#fff3f899')
          }
        }
        const r = side ? 78 : 65
        const cy = side ? 98 : 100
        halo(c, sun, cy, r * 2.45, side ? '#ffb036b7' : '#ff7822a8')
        const solar = side
          ? grad(c, cy - r, cy + r, '#fffdd8', '#ffef82', '#ff8e34')
          : grad(c, cy - r, cy + r, '#fffaa0', '#ff9c45', '#ff3980')
        // Exact one-pixel steps along the edge and progressively wider VHS cutouts.
        for (let y = -r; y < r; y++) {
          const reach = Math.round(Math.sqrt(r ** 2 - y ** 2))
          if (y > -6 && (y + 6) % 10 <= Math.floor((y + 6) / 12)) continue
          panel(c, sun - reach, cy + y, reach * 2, 1, solar)
        }
        for (let i = 0; i < 85; i++) {
          const x = Math.floor(random() * 1120)
          const y = 55 + Math.floor(random() * 96)
          const length = 20 + random() * 100
          panel(c, x, y, length, 1, '#ffb8a344')
          panel(c, x + 7, y + 1, length / 2, 2, '#c1126230')
        }
        for (let i = 0; i < 2; i++) {
          // Broken cliffs on the edge of the drowned city.
          let y = 145
          for (let x = 0; x < 1120; x++) {
            const height =
              145 - Math.min(1, Math.abs(x - sun) / 205) * (27 + Math.sin(x / 30) * 11 + Math.sin(x / 9) * 5)
            y += (height - y) * 0.095 + random() * 3 - 1.5
            panel(c, x, Math.floor(y + i * 18), 1, 35, side ? '#c72f4d75' : '#84248684')
          }
        }
        for (let row = 0; row < 3; row++) {
          const ink = (side ? ['#ad3650', '#6c1740', '#281538'] : ['#a03684', '#63216e', '#231544'])[row]
          for (let x = 0; x < 1120; ) {
            const w = 5 + Math.floor(random() * (9 + row * 6))
            const dist = Math.min(1, Math.abs(x - sun) / 163)
            const h = Math.round((9 + random() ** 2 * 69 + (random() > 0.96 ? 35 : 0)) * (0.25 + 0.75 * dist))
            const y = 152 + row * 9 - h
            panel(c, x, y, w, h + 18, ink)
            panel(c, x, y, 1, h, '#ff9c9855')
            panel(c, x + 2, y - 3, w / 2, 3, ink)
            if (w > 12 && h > 32) {
              panel(c, x + 4, y - 13, 1, 13, ink)
              panel(c, x + 4, y - 13, 1, 2, '#ff6578')
              if (row === 2) {
                panel(c, x + w - 3, y + 1, 2, h / 2, x % 2 ? '#ff2584' : '#6898ff')
                panel(c, x + 3, y + 2, w - 8, 1, '#ee9b7c')
              }
            }
            for (let j = 0; j < h / 5; j++) {
              const wx = x + 2 + Math.floor(random() * (w - 4))
              const wy = y + 3 + 3 * Math.floor((random() * (h - 3)) / 3)
              panel(c, wx, wy, 1 + random() * 2, 1, random() > 0.6 ? '#ffc579ba' : '#ff548c70')
            }
            x += w - 1
          }
        }
        panel(
          c,
          0,
          170,
          1120,
          230,
          side ? grad(c, 170, 250, '#9a2143', '#3b103f', '#151034') : grad(c, 170, 230, '#742571', '#2d1657', '#150934')
        )
        for (let i = 0; i < 1960; i++) {
          const x = random() * 1120
          const y = 170 + random() ** 2 * 99
          const shimmer = Math.abs(x - sun) < random() * 85
          panel(c, x, y, 2 + random() * (y - 160) * 0.53, 1, shimmer ? '#ff946478' : i % 3 ? '#ff5ca72f' : '#140a3940')
        }
      })
    )
  return skies.get(side)!
}

const units = { ru: 'КМ/Ч', de: 'KM/H', en: 'KM/H' }
const nitro = { ru: 'НИТРО', de: 'NITRO', en: 'NITRO' }
const pad = { ru: 'ЗАРЯД', de: 'LADUNG', en: 'CHARGE' }

export function drawHud(c: Ctx, lang: Lang, race: Race, p: Driver, w: number, h: number, count: number, speed: number) {
  const color = playerColors[p.id]
  if (p.hit > 22 || p.flash > 20) {
    const shade = p.hit > 22 ? '#ff3257' : '#54ffea'
    panel(c, 0, 0, w, h, grad(c, 0, h, shade + '68', shade + '00', shade + '00', shade + '56'))
  }
  if (p.boost) {
    for (let i = 0; i < 21; i++) {
      const n = mod(i * 323 + race.t * 37, 197) / 197
      const x = Math.cos(i * 2.4) * w * (0.42 + n * 0.2)
      const y = Math.sin(i * 2.4) * h * (0.42 + n * 0.2)
      line(c, '#faffff60', 1, w / 2 + x, h / 2 + y, w / 2 + x * 1.1, h / 2 + y * 1.1)
    }
  }
  const compact = w < 260 || h < 190
  const size = compact ? 15 : 21
  const top = count === 3 && p.id === 1 && w < 260 ? 28 : 5
  const backing = '#0a0624e6'
  const text = (value: string, x: number, y: number, font: number, ink: Ink) => {
    c.fillStyle = ink
    c.font = 'bold ' + font + 'px "IBM Plex Mono", monospace'
    c.fillText(value, x, y)
  }
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  const y = top + size / 2 + 5
  const left = size * 3.9
  poly(c, backing, 0, top, left, top, left - 12, top + size + 8, 0, top + size + 8)
  poly(c, color, 0, top, 6, top, 3, top + size + 8, 0, top + size + 8)
  text(count > 1 ? 'P' + (p.id + 1) : '►', 8, y, compact ? 11 : 13, color)
  text(String(p.place), compact ? 24 : 30, y, size, '#fffad6')
  text('/' + race.cars.length, compact ? 34 : 45, y + 2, compact ? 11 : 13, '#d6c6ff')
  const right = w - (compact ? 80 : 105)
  poly(c, backing, right + 12, top, w, top, w, top + size + 8, right, top + size + 8)
  text(String(Math.round(p.v * speed)).padStart(3, '0'), right + 14, y, size, p.boost ? color : '#fffad6')
  text(units[lang], right + (compact ? 44 : 56), y + 2, compact ? 11 : 13, '#d6c6ff')

  // Race ribbon shows the whole field even when drivers leave the camera view.
  const length = Math.min(210, w - 24)
  const ox = (w - length) / 2
  const oy = h - (h === 360 ? 17 : 10)
  panel(c, ox - 2, oy - 2, length + 4, 6, backing)
  panel(c, ox, oy, length, 2, '#d1beff8d')
  panel(c, ox, oy, Math.min(1, p.s / race.finish) * length, 2, color)
  for (const o of race.cars) {
    const x = ox + Math.min(1, o.s / race.finish) * length
    if (p === o) continue
    panel(c, x - 1, oy - 3, 3, 8, o.human ? playerColors[o.id] : '#ffe3b3')
  }
  const x = ox + Math.min(1, p.s / race.finish) * length
  poly(c, color, x - 5, oy - 7, x + 5, oy - 7, x, oy + 2)

  const meter = compact ? 68 : 98
  const my = top + size + 11
  panel(c, 0, my, meter, 16, backing)
  for (let i = 0; i < 10; i++) {
    panel(c, 5 + ((meter - 6) * i) / 10, my + 4, (meter - 6) / 10 - 2, 8, p.charge > i * 10 ? color : '#392751')
  }
  if (!compact) {
    const word = p.flash > 0 ? '+' + pad[lang] : nitro[lang]
    panel(c, meter, my, word.length * 7 + 7, 16, backing)
    text(word, meter + 2, my + 9, 11, p.flash ? '#ffffff' : color)
  }
}
