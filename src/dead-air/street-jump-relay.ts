import { A, B, D, type Fx, type Lang } from './engine'
import type { Ledge, Runner } from './street-jump'
import { clamp, words } from './street-art'

type Play = (s: Fx) => void
export type ReturnLine = {
  id: number
  rail: Ledge
  end: number
  exit: number
  to: Ledge
  bridge: Ledge
  active: boolean
  opened: number
  caught: number
  pulse: number
}
export type Ride = { track: ReturnLine; ticks: number }

export function nameOf(id: number, lang: Lang) {
  if (id === 1) return words(lang, 'Двери', 'Türen', 'Doors')
  if (id === 2) return words(lang, 'Спуск', 'Abgang', 'Stairs')
  return words(lang, 'Дождь', 'Regen', 'Rain')
}
export const mark = (id: number) => ['07', 'M', '✦'][id - 1]

export function stations(road: Ledge[]) {
  // Each recording operates an insulated return line across the next
  // live shutter, and a catch deck in the spillway further downstream.
  const rails = road.filter((l) => l.deck === 'rail')
  return [5, 13, 23].map((n, i): ReturnLine => {
    const left = road[n].anchor + road[n].w
    const gap = road[n + 1].anchor - left
    const x = left + 9,
      base = Math.max(road[n].base, road[n + 1].base) + 31
    const bridge: Ledge = {
      x,
      anchor: x,
      base,
      y: 341,
      w: gap - 18,
      deck: 'return',
      drift: 0,
      index: n,
      waterway: false,
    }
    const to = road[[5, 12, 22][i]]
    return {
      id: i + 1,
      rail: rails[i],
      to,
      end: to.anchor - 29,
      exit: [164, 134, 148][i],
      bridge,
      active: false,
      opened: 0,
      caught: 0,
      pulse: 0,
    }
  })
}

// A loaded cable sags in the middle. This is the same curve sampled for
// the line drawn on screen. The cable runs 60 px above the foot anchor.
export function rideY(l: ReturnLine, x: number) {
  const a = l.rail.x + l.rail.w * 0.47
  const f = clamp((x - a) / (l.end - a), 0, 1)
  return l.rail.y + (l.exit - l.rail.y) * f + f * (1 - f) * 53
}

export function boarding(p: Runner, lines: ReturnLine[], edge: number, fx: Play) {
  if (p.zip || p.stun || p.dash) return
  const track = lines.find((l) => l.active && p.checkpoint === l.rail)
  if (!track || (!p.ledge && !p.grace) || p.x < track.rail.x + track.rail.w * 0.46) return
  if (!(edge & B) && !p.board) return
  p.zip = { track, ticks: 0 }
  p.ledge = null
  p.line = undefined
  p.lock = p.rocket = p.board = p.queue = p.grace = p.charge = 0
  p.jumps = 1
  p.face = 1
  p.vx = Math.max(4, p.vx)
  p.vy = 0
  fx('cable')
}

export const launchWindow = 132
export function ride(p: Runner, edge: number, fx: Play) {
  const z = p.zip!
  const { track } = z
  z.ticks++
  const before = p.y
  p.vx = Math.min(9.7, p.vx + 0.29)
  p.x = Math.min(track.end, p.x + p.vx)
  const y = rideY(track, p.x)
  p.y += clamp(y - p.y, -6, 3.8)
  p.vy = p.y - before
  p.face = 1
  // Drop early for a different landing, or ride past the barrier. A bonus
  // is per cable, so returning to either station can't manufacture points.
  const stop = z.ticks > 5 && edge & (A | D)
  if (p.x < track.end && !stop) return
  const charged = !!(edge & A) && track.end - p.x <= launchWindow && z.ticks > 5
  const bit = 1 << (track.id - 1)
  if ((!stop || charged) && !(p.lines & bit)) {
    p.lines |= bit
    p.gear.gain = charged ? 860 : 480
    p.bonus += p.gear.gain
    p.gear.trick = 49
  }
  p.zip = undefined
  p.lock = 12
  p.vx = stop && edge & D ? 3.5 : 5.7
  p.vy = stop ? (edge & A ? -7.7 : 4) : 0.25
  p.jumps = stop && edge & A ? 0 : 1
  p.rocket = stop ? 13 : 7
  p.gear.released = 8
  if (charged) {
    // Spring launch across the spike bed. Choose the initial impulse
    // from the visible landing mark. Gravity and drag still run each tick,
    // so braking, a second jump or a dash remain fully under player control.
    const dy = track.to.y - p.y
    const aim = track.to.x + track.to.w * (track.id === 2 ? 0.62 : 0.78)
    p.vy = -5.97
    const ticks = Math.ceil((5.76 + Math.sqrt(5.76 ** 2 + 0.84 * dy)) / 0.42)
    p.vx = clamp((aim - p.x) / ticks + 0.057 * (ticks + 1) * 0.5, 3.8, 9.87)
    p.rocket = ticks + 1
    p.jumps = 1
    fx('catapult')
  } else fx(stop ? 'rush' : 'sling')
}

export function raise(lines: ReturnLine[], front: number, fx: Play) {
  for (const l of lines) {
    if (l.pulse) l.pulse--
    if (!l.active || front < l.bridge.x - 420 || l.opened >= 48) continue
    if (++l.opened === 1) fx('dynamo')
    const a = l.opened / 48
    l.bridge.y = Math.round(341 + (l.bridge.base - 341) * a * a * (3 - 2 * a))
  }
}

export function recover(p: Runner, l: ReturnLine, fx: Play) {
  const b = l.bridge
  p.y = b.y
  p.vy = 0
  p.ledge = b
  p.line = undefined
  p.jumps = 2
  p.charge = 0
  p.rocket = 0
  p.grace = 6
  if (p.reserved) return
  p.reserved = 6
  p.distress = 53
  l.pulse = 33
  const bit = 1 << p.index
  if (!(l.caught & bit)) {
    l.caught |= bit
    p.catches++
    fx('whistle')
  } else fx('snap')
}

// The landing compresses the return spring. A buffered jump releases
// immediately. Otherwise the deck launches after six ticks, with lateral
// control intact so a late arrival can still brake before the next hazard.
export function spring(p: Runner, axis: number, edge: number, fx: Play) {
  if (!p.reserved) return
  if (!p.ledge || p.ledge.deck !== 'return') {
    p.reserved = 0
    return
  }
  if (--p.reserved && !(edge & A) && !p.queue) return
  p.reserved = p.queue = 0
  p.vy = -9.2
  p.face = axis < 0 ? -1 : 1
  p.vx = p.face * clamp((p.ledge.x + p.ledge.w + 54 - p.x) / 37 + 1.04, 3.8, 8.35)
  p.rocket = 38
  p.y -= 1
  p.ledge = null
  p.grace = 0
  p.jumps = 1
  p.gear.released = 0
  fx('sling')
}
