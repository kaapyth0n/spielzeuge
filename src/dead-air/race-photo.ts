import type { Lang } from './engine'
import type { Driver, Race } from './races'
import { flagAge, ahead } from './race-flag'
import { photoStamp } from './race-lap'
import { roster } from './race-sport'

const paper = '#fff2dd',
  gold = '#ffc568',
  ice = '#51fff3',
  night = '#0c0823f6'
type C = CanvasRenderingContext2D
const word = (l: Lang, ru: string, de: string, en: string) => (l === 'ru' ? ru : l === 'de' ? de : en)
const smooth = (t: number) => {
  const a = Math.max(0, Math.min(1, t))
  return a * a * (3 - 2 * a)
}
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
let faces: HTMLImageElement | undefined
export function loadRoster() {
  if (!faces && typeof Image !== 'undefined') {
    faces = new Image()
    faces.decoding = 'async'
    faces.src = '/dead-air/art/midnight.webp'
  }
}
function rect(c: C, x: number, y: number, w: number, h: number, fill: string) {
  c.fillStyle = fill
  c.fillRect(x, y, w, h)
}
function ink(
  c: C,
  msg: string,
  x: number,
  y: number,
  color: string,
  size: number,
  max: number,
  center = false,
  face = false
) {
  c.font = face ? size + 'px "Russo One",sans-serif' : '600 ' + size + 'px "IBM Plex Mono",monospace'
  c.fillStyle = color
  c.textAlign = center ? 'center' : 'left'
  c.textBaseline = 'middle'
  c.fillText(msg, x, y, max)
}
export function paint(p: Driver) {
  return p.rival
    ? roster[p.rival.index].color
    : ['#56fffa', '#ff57a5', '#ffcf43', '#9d80ff', '#ff6b3f', '#b6ff59'][p.id]
}
export const nameOf = (p: Driver, l: Lang) => (p.rival ? roster[p.rival.index].name[l] : 'P' + (p.id + 1))
export function finishGap(a: number, b: number, fine = false) {
  const delta = Math.abs(a - b) / 60
  return delta === 0
    ? '±0.000'
    : (a > b ? '+' : '−') + (delta < 0.0000005 ? '<0.000001' : delta.toFixed(fine || delta < 0.001 ? 6 : 3))
}
export function scoreboard(c: C, r: Race, p: Driver, l: Lang, w: number, h: number) {
  const a = flagAge(r, p)
  if (a < 0 && r.deadline === undefined) return false
  const short = h < 200
  const t = a < 0 ? r.t - r.deadline! : a
  const compact = w < 310 || short
  const won = p.place === 1 && a >= 0
  const tone = won ? gold : a >= 0 ? ice : '#ff92a7'
  const peers = r.cars
    .filter((q) => q.arrived !== undefined && q !== p)
    .sort((a, b) => Math.abs(a.arrived! - p.arrived!) - Math.abs(b.arrived! - p.arrived!))
  const q = peers[0]
  const dt = q && p.arrived !== undefined ? finishGap(p.arrived, q.arrived!) : ''
  const photo = q && dt && Math.abs(q.arrived! - p.arrived!) < 11
  const title =
    a < 0
      ? word(l, 'ВРЕМЯ ВЫШЛО', 'ZEIT ABGELAUFEN', 'TIME UP')
      : photo
      ? word(l, 'ФОТОФИНИШ', 'FOTOFINISH', 'PHOTO FINISH')
      : won
      ? word(l, 'ПОБЕДА', 'SIEG', 'WINNER')
      : word(l, 'ФИНИШ', 'ZIEL', 'FINISH')
  c.save()
  const cut = reduced() ? 1 : smooth(t / 22)
  if (!short) {
    rect(c, 0, 0, w, 9 * cut, night)
    rect(c, 0, h - 9 * cut, w, 9 * cut, night)
  }
  const scale = compact ? 0.79 : 1
  const y = short ? 6 : 14
  c.translate(compact && short ? 9 : w * 0.5, y)
  c.scale(scale, scale)
  const bw = compact ? Math.min(236, (w - 12) / scale) : 294
  c.translate(short ? 0 : -bw / 2, 0)
  const bx = p.id + 1
  c.globalAlpha = reduced() ? 1 : smooth(t / 7)
  rect(c, 0, 0, bw, 48, night)
  rect(c, 0, 0, 5, 48, tone)
  rect(c, 5, 45, (bw - 5) * cut, 3, tone)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) rect(c, bw - 14 + j * 6, 2 + i * 6, 6, 6, paper)
  ink(c, a < 0 ? '×' : '#' + p.place, 13, 22, tone, 29, 52, false, true)
  ink(c, 'P' + bx + '　' + title, 71, 13, paper, 14, bw - 93, false, true)
  ink(
    c,
    a < 0 ? Math.ceil(r.finish - (p.dnfStation ?? p.s)) + (l === 'ru' ? ' м' : ' m') : photoStamp(r, p.arrived!),
    71,
    33,
    tone,
    17,
    bw - 90
  )
  if (t > 28 && q && dt) {
    const label = nameOf(q, l)
    rect(c, 0, 48, bw, 20, night)
    ink(c, dt + '　/　' + label, 10, 58, paint(q), 13, bw - 20)
  }
  c.restore()
  if (a >= 0 && r.closing && t > 70 && r.deadline === undefined) {
    const tail = r.cars.filter((o) => o.human && o.arrived === undefined).sort(ahead)
    const seconds = Math.max(0, (r.closing - r.t) / 60).toFixed(1)
    if (tail.length) {
      const x = short ? w - 102 : w / 2,
        y = h - (short ? 17 : 31)
      rect(c, x - 85, y - 10, 170, 21, night)
      ink(c, tail.map((p) => 'P' + (p.id + 1)).join('  ') + '　›　' + seconds, x, y, paper, 13, 163, true)
    }
  }
  return true
}
function portrait(c: C, k: number, x: number, y: number, size: number) {
  const image = faces
  if (!image?.naturalWidth) return false
  const col = image.naturalWidth / 3
  c.drawImage(image, k * col + 3, image.naturalHeight * 0.085, col - 6, col - 6, x, y, size, size)
  return true
}
const attacks: Record<string, [string, string, string]> = {
  launch: ['Трамплин', 'Rampe', 'Ramp'],
  guard: ['Защищается', 'Verteidigt', 'Defending'],
  attack: ['Идёт на обгон', 'Überholt', 'Passing'],
  sprint: ['Финишный рывок', 'Endspurt', 'Final push'],
  tow: ['В твоём следе', 'Windschatten', 'Drafting'],
}
// Only one competitor speaks through the race display. Avoid obscuring
// upcoming gates and the moving lane in a three-way split.
export function racingCall(c: C, r: Race, p: Driver, l: Lang, w: number, h: number) {
  if (r.relay) return
  speedLines(c, r, p, w, h)
  const compact = w < 306 || h < 200
  if (r.closing !== undefined) {
    const left = Math.max(0, r.closing - r.t) / 60
    const y = h < 190 ? 23 : r.mode === 'drive' && compact ? 273 : 45
    rect(c, w / 2 - 49, y - 9, 98, 19, night)
    ink(c, '⚑  ' + left.toFixed(2), w / 2, y, gold, 13, 92, true)
    return
  }
  if (r.hunt) {
    const hunt = r.hunt,
      id = hunt.pick
    const info = roster[id],
      rival = r.cars.find((a) => a.rival?.index === id)!
    const delta = rival.s - p.s
    const y = r.mode === 'drive' ? (w >= 306 && w < 460 ? 55 : 48) : 92
    const flash = hunt.read && r.t - hunt.flashed < 70
    const tone = hunt.read ? gold : info.color
    const hint = flash
      ? '+24'
      : hunt.read
      ? delta <= 0
        ? '◆ +1'
        : word(l, 'ОБОЙДИ', 'VORBEI', 'PASS')
      : word(l, 'СЛЕД', 'SOG', 'DRAFT')
    const gap = (delta > 0 ? '+' : '−') + Math.round(Math.abs(delta)) + (l === 'ru' ? ' м' : ' m')
    c.save()
    if (r.mode === 'side') c.translate(197, 4 - y)
    rect(c, 8, y, 139, 38, night)
    portrait(c, id, 10, y + 1, 32)
    ink(c, info.name[l].toUpperCase(), 47, y + 9, info.color, 12, 52, false, true)
    ink(c, hint, 47, y + 24, tone, 11, 52)
    ink(c, rival.arrived !== undefined ? '⚑' : gap, 96, y + 14, paper, 12, 48)
    rect(c, 8, y + 34, 139, 4, '#40334b')
    rect(c, 8, y + 34, (139 * hunt.ticks) / 60, 4, tone)
    c.restore()
    return
  }
  // On the first green frame an AI may already plan an attack while
  // everyone is motionless. Let the grid get moving before driver calls.
  if (r.mode === 'drive' && r.t <= 18) return
  const list = r.cars.filter((q) => q.rival && q.arrived === undefined)
  if (!list.length) return
  const opening = r.t > 18 && r.t < 163
  const target = opening
    ? list[Math.min(2, Math.floor((r.t - 18) / 49))]
    : list
        .filter(
          (q) =>
            q.rival!.since <= r.t &&
            r.t - q.rival!.since < 76 &&
            q.rival!.target === p.id &&
            Math.abs(p.s - q.s) < 50 &&
            attacks[q.rival!.action]
        )
        .sort((a, b) => Math.abs(a.s - p.s) - Math.abs(b.s - p.s))[0]
  if (!target?.rival) return
  const other = target.rival
  const info = roster[other.index]
  const y = h < 190 ? 4 : r.mode === 'drive' ? (compact ? 266 : w < 460 ? 55 : 43) : 92
  const size = compact ? 22 : 34
  const wid = compact ? 74 : 146
  const x = compact ? (h < 190 ? 100 : 6) : 8
  if (compact && r.mode === 'drive' && w < 230 && !opening) return
  c.save()
  if (r.mode === 'side') c.translate((compact ? 230 : 205) - x, 4 - y)
  rect(c, x, y, wid, size, night)
  rect(c, x, y, 2, size, info.color)
  portrait(c, other.index, x + 2, y, size)
  const delta = target.s - p.s
  const name = info.name[l].toUpperCase()
  ink(c, name, x + size + 7, y + (compact ? 11 : 10), info.color, compact ? 10 : 12, wid - size - 11, false, true)
  if (!compact) {
    const line = attacks[other.action]
    const note = opening
      ? (delta >= 0 ? '+' : '−') + Math.round(Math.abs(delta)) + (l === 'ru' ? ' м' : ' m')
      : line
      ? line[l === 'ru' ? 0 : l === 'de' ? 1 : 2]
      : ''
    ink(c, note, x + size + 7, y + 24, paper, 11, wid - size - 11)
  }
  c.restore()
}

export function sprintCue(r: Race, p: Driver, l: Lang) {
  if (r.relay || p.hit || p.lock || r.finish - p.s > 165) return ''
  if (p.kickUntil > r.t) return word(l, 'РЫВОК!', 'SPRINT!', 'SPRINT!')
  if (p.kickUntil > 0 || p.kick < 1) return ''
  if (p.kick < 10) return word(l, 'ДЕРЖИ СЛЕД', 'IM SOG BLEIBEN', 'HOLD DRAFT')
  if (!p.boost && p.charge < 14) return word(l, 'ЗАРЯД <14', 'LADUNG <14', 'CHARGE <14')
  return word(l, 'В СТОРОНУ + A СНОВА', 'RAUS + NOCHMAL A', 'PULL OUT + RETAP A')
}

// Playback must recover the same optical response from any point on the tape.
// The short lunge precedes the long roll-off. Never drive this with wall time.
export function sprintForce(r: Race, p: Driver) {
  const left = p.kickUntil - r.t
  return left > 0 && p.arrived === undefined && !p.hit ? smooth((54 - left) / 8) * smooth(left / 28) : 0
}
function speedLines(c: C, r: Race, p: Driver, w: number, h: number) {
  const force = sprintForce(r, p)
  if (!force || reduced()) return
  c.save()
  const side = r.mode === 'side',
    top = r.mode === 'top'
  // Reserve the entire centre for the driving line, upcoming hazards and traffic.
  for (let i = 0; i < 34; i++) {
    const k = ((i * 43 + r.t * (3 + (i % 4))) % 59) / 59
    const j = ((i * 113) % 37) / 37
    const d = i % 2 ? 1 : -1
    const pulse = 4 * k * (1 - k) * force
    let x: number, y: number, dx: number, dy: number
    if (side) {
      y = h * (0.5 + d * (0.34 + 0.14 * j))
      x = (1 - k) * w
      dx = (0.03 + 0.09 * j) * w * pulse
      dy = 0
    } else if (top) {
      x = w * (0.5 + d * (0.37 + 0.11 * j))
      y = k * h
      dy = -(0.03 + 0.07 * j) * h * pulse
      dx = 0
    } else {
      x = w * (0.5 + d * (0.39 + 0.11 * k))
      y = h * (0.43 + (j - 0.54) * (0.81 + 0.22 * k))
      dx = (w * 0.5 - x) * pulse * 0.18
      dy = (h * 0.43 - y) * pulse * 0.18
    }
    c.globalAlpha = pulse * (i % 3 ? 0.48 : 0.31)
    c.strokeStyle = i % 3 ? ice : gold
    c.lineWidth = 0.6 + (i % 4) * 0.43
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + dx, y + dy)
    c.stroke()
  }
  c.restore()
}
