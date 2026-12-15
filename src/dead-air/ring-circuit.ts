import type { Fighter } from './street-fight'
import type { Lang } from './engine'
import { script } from './voice-lines'
import { ease } from './ring-impact'
import { blue, box, clamp, dark, gold, path, rose, white, words, type Ctx } from './street-art'

export type PierCall = { id: 'pier-warn' | 'pier-knock' | 'pier-keep' | 'pier-hand'; tick: number }
export type Discharge = { age: number; lane: number; grounded: boolean; victims: number[]; owner: number }

// In software mode the rail goes under the sprites, as on the wet deck.
// Both views get their afterglow from the last real discharge. Scrubbing
// over a skipped frame must never manufacture a flash.
export function dockStrip(c: Ctx, alarm: number, lane: number, current: Discharge | undefined, reduced: boolean) {
  if (!alarm && !current) return
  c.save()
  const y = current?.lane ?? lane
  const color = current?.grounded ? blue : rose
  const t = current?.age ?? 0
  const charge = current ? 1 : 1 - alarm / 76
  c.globalAlpha = 1 - ease(6, 47, t)
  box(c, color + (current ? '87' : '48'), 0, y - 16, 640, 32)
  for (const d of [-1, 1]) {
    const edge = y + 15 * d
    box(c, color, 0, edge - 1, 640, 2)
    box(c, white, 0, edge - 1, 320 * charge, 2)
    box(c, white, 640 - 320 * charge, edge - 1, 320 * charge, 2)
    if (current || (d < 0 ? y < 252 : y > 311)) continue
    for (let x = 12; x < 640; x += 53) {
      const cy = edge - 7 * d + d * (reduced ? 0 : ((76 - alarm) % 8) * 0.54)
      path(c, white, x - 7, cy - d * 4, x, cy, x + 7, cy - d * 4, x + 7, cy - d, x, cy + d * 3, x - 7, cy - d)
    }
  }
  if (current) {
    for (let x = 0; x < 640; x += 10) {
      const a = reduced ? 0 : Math.floor(t / 3)
      const h = (v: number) => y + Math.sin(v * 0.19 + a) * 9
      path(c, white, x, h(x), x + 10, h(x + 10), x + 10, h(x + 10) + 3, x, h(x) + 3)
    }
  }
  c.restore()
}

export function postLight(c: Ctx, f: Fighter, elapsed: number, reduced: boolean) {
  const x = Math.round(f.x),
    y = Math.round(f.y)
  c.save()
  c.strokeStyle = gold
  c.lineWidth = 1.5
  c.beginPath()
  c.ellipse(x, y, 53, 10, 0, 0, 2 * Math.PI)
  c.stroke()
  // Arrowheads enter the guard post along the two accessible approaches.
  for (const side of [-1, 1]) {
    const step = reduced ? 3 : (elapsed % 36) * 0.26
    for (let j = 0; j < 2; j++) {
      const px = x + side * (63 + j * 12 - step)
      path(
        c,
        gold,
        px,
        y,
        px + side * 8,
        y - 5,
        px + side * 8,
        y - 1,
        px + side * 6,
        y,
        px + side * 8,
        y + 1,
        px + side * 8,
        y + 5
      )
    }
  }
  c.restore()
}

export function radioCaption(c: Ctx, msg: PierCall, lang: Lang, tick: number, reduced: boolean) {
  const a = tick - msg.tick
  const caller = script[msg.id]
  const nika = caller.speaker === 'nika'
  const color = nika ? blue : gold
  const name = nika ? words(lang, 'НИКА', 'NIKA', 'NIKA') : words(lang, 'СМОТРИТЕЛЬ', 'WÄCHTER', 'WARDEN')
  const width = nika ? 80 : 127
  c.save()
  c.globalAlpha = reduced ? 1 : clamp((a + 1) / 6, 0, 1)
  path(c, '#09071ff2', 0, 334, 607, 334, 640, 344, 640, 360, 0, 360)
  path(c, color, 0, 334, width + 9, 334, width, 360, 0, 360)
  for (let j = 0; j < 5; j++) {
    const h = reduced ? [2, 4, 6, 4, 2][j] : 2 + 5 * Math.abs(Math.sin(a * 0.21 + j * 1.22))
    box(c, dark, 7 + j * 3, 347 - h, 2, h * 2)
  }
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  c.font = '14px "Russo One", sans-serif'
  c.fillStyle = dark
  c.fillText(name, 27, 347, width - 29)
  c.font = '600 16px "IBM Plex Mono", monospace'
  c.fillStyle = white
  c.fillText(caller[lang], width + 17, 347, 604 - width)
  c.restore()
}
