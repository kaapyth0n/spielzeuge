import type { Mode } from './engine'
import { lamps } from './night-lights'
import { tracks } from './story'
import { t, lang } from './ui'
import { drawBoothSeat } from './air-booth'

import { seawall } from './breakwater-copy'
export type Take = {
  breakwater?: boolean
  mode: Mode
  team: boolean
  won: boolean
  points: number[]
  frame?: HTMLCanvasElement
}

export function printSleeve(items: Take[], hits: number) {
  const out = document.createElement('canvas')
  out.width = 1800
  out.height = 792
  out.setAttribute('role', 'img')
  out.setAttribute('aria-label', items.map((r) => (r.breakwater ? seawall[0] : tracks[r.mode][0])[lang]).join(', '))
  const context = out.getContext('2d')
  if (!context) return out
  const c = context
  const colors = ['#48f6eb', '#fbc565', '#ff6fbe']
  function rect(x: number, y: number, w: number, h: number, fill: string) {
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
  }
  function label(value: string, x: number, y: number, size: number, width: number, color: string, mono = false) {
    c.fillStyle = color
    c.font = size + 'px ' + (mono ? '"IBM Plex Mono",monospace' : '"Russo One",sans-serif')
    c.fillText(value, x, y, width)
  }
  const ink = '#110e25',
    paper = '#ffeacc',
    lime = '#d0ff72'
  rect(0, 0, out.width, out.height, ink)
  for (let i = 0; i < 6; i++) rect(32, 26 + 13 * i, 420 - i * 18, 10, colors[2 - Math.floor(i / 2)])
  label('DEAD AIR　89.9', 466, 95, 89, 760, paper)
  label(t('НОЧНОЙ ЭФИР', 'NACHTSENDUNG', 'NIGHT SHOW'), 1220, 62, 47, 525, colors[1])
  label(
    t('СТОРОНА ', 'SEITE ', 'SIDE ') +
      (hits >= 2 ? 'A' : 'B') +
      '  /  ' +
      items[0].points.length +
      'P   ●   0' +
      hits +
      ' / 03',
    1220,
    106,
    32,
    545,
    paper,
    true
  )
  for (let i = 0; i < 3; i++) {
    const q = items[i],
      x = 32 + 584 * i,
      col = lamps(q.mode)[i % q.points.length]
    rect(x, 140, 568, 593, paper)
    label('0' + (i + 1), x + 12, 198, 54, 90, ink)
    c.save()
    c.translate(x + 104, 146)
    c.scale(0.27, 0.27)
    drawBoothSeat(c, i % q.points.length)
    c.restore()
    rect(x + 163, 146, 84, 65, ink)
    label('P' + ((i % q.points.length) + 1), x + 181, 193, 35, 64, col)
    label(q.won ? t('В ЭФИРЕ', 'AUF SENDUNG', 'ON AIR') : t('ПРОБА', 'PROBE', 'DEMO'), x + 267, 196, 40, 286, ink)
    rect(x + 14, 218, 540, 304, ink)
    if (q.frame) c.drawImage(q.frame, x + 14, 218, 540, 304)
    label((q.breakwater ? seawall[0] : tracks[q.mode][0])[lang], x + 16, 582, 44, 532, ink)
    q.points.forEach((v, j) => {
      const px = x + 16 + j * 180
      rect(px, 616, 168, 88, ink)
      label('P' + (j + 1), px + 12, 651, 30, 140, lamps(q.mode)[j], true)
      label(String(v).padStart(6, '0'), px + 12, 688, 36, 142, paper, true)
    })
    if (q.points.length === 2) {
      const end = x + 376
      for (let j = 0; j < 39; j++) rect(end + 4 * j, 612, 1 + ((j * 17) % 3), 86, ink)
    }
    if (q.team) {
      rect(x + 364, 227, 180, 48, ink)
      label(q.mode === 'surge' ? '07' : '89.9', x + 383, 265, 38, 146, lime)
    }
  }
  for (let i = 0; i < 60; i++) rect(32 + i * 29, 750, 16, 15, i % 12 === 0 ? colors[(i / 12) % 3] : paper)
  return out
}
