import { approach } from './dock-run'
import { turnCue } from './race-corner'
import { paint, sprintCue } from './race-photo'
import { approachNeedle } from './race-sport-guide'
import { branchHud } from './race-side-hud'
import { A, B, rng, type Lang } from './engine'
import { gateX, nextGate, type Driver, type Race } from './races'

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
const events = {
  charge: { ru: 'ЗАРЯД', de: 'LADUNG', en: 'CHARGE' },
  stunt: { ru: 'САЛЬТО', de: 'SALTO', en: 'FLIP' },
  skid: { ru: 'ДРИФТ', de: 'DRIFT', en: 'DRIFT' },
  close: { ru: 'НА ГРАНИ', de: 'KNAPP', en: 'CLOSE' },
  crash: { ru: 'УДАР', de: 'CRASH', en: 'CRASH' },
  draft: { ru: 'В ПОТОКЕ', de: 'WINDSCHATTEN', en: 'DRAFT' },
  burn: { ru: 'ПЕРЕГРЕВ', de: 'ÜBERHITZT', en: 'OVERHEAT' },
}
const hot = { ru: 'ЖАР', de: 'HEISS', en: 'HOT' }
const release = { ru: 'ОТПУСТИ A', de: 'A LOSLASSEN', en: 'RELEASE A' }
const brake = { ru: 'ТОРМОЗ', de: 'BREMSE', en: 'BRAKE' }

export function drawHud(c: Ctx, lang: Lang, race: Race, p: Driver, w: number, h: number, count: number, speed: number) {
  const color = paint(p)
  if (p.hit > 22 || p.flash > 20) {
    const shade = p.hit > 22 || p.lock ? '#ff3257' : '#54ffea'
    panel(c, 0, 0, w, h, grad(c, 0, h, shade + '68', shade + '00', shade + '00', shade + '56'))
  }
  if (p.boost || p.burst) {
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
    panel(c, x - 1, oy - 3, 3, 8, paint(o))
  }
  const x = ox + Math.min(1, p.s / race.finish) * length
  poly(c, color, x - 5, oy - 7, x + 5, oy - 7, x, oy + 2)

  const meter = compact ? 68 : 98
  const my = top + size + 11
  panel(c, 0, my, meter, 16, backing)
  for (let i = 0; i < 10; i++) {
    panel(c, 5 + ((meter - 6) * i) / 10, my + 4, (meter - 6) / 10 - 2, 8, p.charge > i * 10 ? color : '#392751')
  }
  const warning = p.lock > 0 || p.heat > 74
  panel(c, 0, my + 16, meter, 6, backing)
  panel(c, 4, my + 16, meter - 8, 3, '#392751')
  panel(c, 4, my + 16, ((meter - 8) * p.heat) / 100, 3, warning ? '#ff3b4e' : '#ffb25c')
  panel(c, meter * 0.74, my + 15, 2, 6, '#ffe7ce')
  if (!compact) {
    const word = p.lock ? events.burn[lang] : warning ? hot[lang] : nitro[lang]
    panel(c, meter, my, word.length * 7 + 7, 22, backing)
    text(word, meter + 2, my + 11, 11, warning ? '#ffa278' : color)
  }

  const side = race.mode === 'side'
  const gate = gateStrip(c, lang, race, p, w, h, my, compact, text)
  const driving = race.mode === 'drive'
  const special = sprintCue(race, p, lang) || gate || (driving && turnCue(p, lang))
  const note =
    p.lock && p.key & A
      ? release[lang]
      : p.lock
      ? events.burn[lang]
      : special
      ? special
      : !driving && p.drift >= 7
      ? events.skid[lang] + ' +'
      : p.flash
      ? events[p.event][lang]
      : p.draft
      ? events.draft[lang]
      : !side && p.key & B
      ? brake[lang]
      : ''
  if (note || p.chain >= 2) {
    const word = note + (p.chain >= 2 && !p.lock ? ' ×' + p.chain : '')
    const eventY = h < 190 ? h - 20 : h - 40
    const eventX = side && h < 190 && word.length > 9 ? 432 : 3
    panel(c, eventX, eventY, word.length * 7 + 11, 16, backing)
    const lost = special && (p.branch?.sign === 'spray' || p.branch?.sign === 'miss')
    text(word, eventX + 5, eventY + 8.5, 11, p.lock || p.hit || lost ? '#ff7892' : p.drift || special ? '#ffcf6a' : '#abfff9')
  }
}

export function gateStrip(
  c: Ctx,
  lang: Lang,
  race: Race,
  p: Driver,
  w: number,
  h: number,
  my: number,
  compact: boolean,
  text: (s: string, x: number, y: number, n: number, tint: Ink) => void
) {
  const backing = '#0a0624e6'
  // The approach strip shows actual gate positions. Drift markers slide with
  // the pontoons. A white triangle marks the driver's cross-track position.
  const next = nextGate(race, p.s)
  const side = race.mode === 'side'
  const span = compact ? 75 : 101
  const mx = w - span - 4
  if (next && next.s - p.s < 118 && (p.branch?.lane ?? -1) < 0) {
    const gap = next.s - p.s
    panel(c, mx - 3, my, span + 7, 25, backing)
    if (side) {
      const gate = approach(race, p, next)
      const item = next.type === 'drone' ? '↓' : p.jump || gap < gate.start ? '·' : 'B'
      const combo = gate.next && !gate.tandem ? (gate.next.type === 'drone' ? ' › ↓' : ' › B') : ''
      text(item + combo, mx + 8, my + 10, 14, gate.mount ? '#ffd77a' : gate.now ? '#a2fff5' : '#efdfde')
      // Two crates under a single arc. A second B press has no effect in flight.
      if (gate.tandem) {
        const x = mx + span - 24
        line(c, '#fff3c8', 1.6, x - 18, my + 16, x - 10, my + 6, x, my + 3, x + 10, my + 6, x + 18, my + 16)
        for (const dx of [-9, 1]) panel(c, x + dx, my + 11, 7, 7, '#ff6968')
      }
    } else {
      const px = (x: number) => mx + span * (0.5 + 0.47 * x)
      for (let j = 0; j < 3; j++) panel(c, mx + (span * j) / 3 + 1, my + 3, span / 3 - 2, 9, '#32355d')
      for (const g of race.gates)
        if (g.s === next.s) {
          const x = px(gateX(g, race.t))
          const size = span * 0.098
          if (g.type === 'pad') line(c, '#5affea', 3, x - size, my + 10, x, my + 5, x + size, my + 10)
          else panel(c, x - size, my + 4, size * 2, 7, '#ff334b')
        }
      const fork = race.branches?.find((q) => q.s === next.s)
      if (fork) {
        const x = px(fork.marks[0].x)
        poly(c, '#ffd77a', x, my + 3, x + 5, my + 7, x, my + 12, x - 5, my + 7)
      }
      const x = px(p.x)
      if (race.mode === 'drive') approachNeedle(c, p, px, my + 11)
      else poly(c, '#fffcdd', x - 4, my + 19, x, my + 12, x + 4, my + 19)
    }
    panel(c, mx, my + 21, span, 2, '#3e2f59')
    panel(c, mx, my + 21, span * (1 - gap / 118), 2, gap < 34 ? '#ffae46' : '#78faf5')
  }
  return p.branch ? branchHud(c, lang, race, p, w, h, mx, my, span, text) : ''
}
