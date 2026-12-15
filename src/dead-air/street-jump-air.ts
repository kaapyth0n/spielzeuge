import { A, B, D, L, R, U } from './engine'
import { clamp } from './street-art'
import type { Runner, Ledge } from './street-jump'
import type { ReturnLine } from './street-jump-relay'

export const phaseLength = 174
export const closed = 112
export const phase = (time: number, index: number) => (time + 37 * index) % phaseLength
export const levelDash = (vy: number) => Math.abs(vy) <= 4
export const direction = (keys: number) => Number(!!(keys & R)) - Number(!!(keys & L))

// Use the same 60 Hz step for the landing lights and the runner. Keep
// steering responsive while a spring or cable is carrying extra speed.
type Body = Pick<Runner, 'x' | 'y' | 'vx' | 'vy' | 'dash' | 'face' | 'rocket'>
export function steer(p: Body, axis: number, power: number, rail = false) {
  const speed = (rail ? 5.3 : 2.91 + power * 0.035) * axis
  const control = p.rocket && axis * p.vx >= 0 ? 0.057 : 0.69
  p.vx += clamp(speed - p.vx, -control, control)
}
export function fly(p: Body, tide: boolean) {
  if (p.dash) {
    p.dash--
    p.x += 7.6 * p.face
    if (!tide || levelDash(p.vy)) {
      p.vy = 0
      return
    }
  } else p.x += p.vx
  p.vy = Math.min(11, p.vy + 0.42)
  p.y += p.vy
}

export const travelPhase = (l: Ledge, tick: number, seed: number) => (tick + l.index * 53 + (seed >>> 0)) % 180
export function offset(l: Ledge, tick: number, seed: number) {
  const cycle = Math.abs(90 - travelPhase(l, tick, seed)) / 45 - 1
  return Math.round(cycle * (l.deck === 'lift' ? 26 : 33))
}

export function catches(vy: number, prior: number, feet: number, top: number, lift: boolean) {
  return vy >= 0 && prior <= top + (lift ? 1.2 : 0) && feet >= top
}

export function lip(x: number, start: number, prior: number, y: number, top: number) {
  return x >= start - 5 && x <= start + 3 && prior > top + 1 && prior <= top + 11 && y < top + 21
}

export function danger(l: Ledge, x: number, y: number, tick: number, look = 0) {
  if (y >= l.y + 4) return false
  const d = Math.abs(x - l.x - l.w / 2)
  return (
    (l.deck === 'spikes' && d < 21 && y > l.y - 22) ||
    (l.deck === 'shutter' && d < 9 && (l.breaker ?? 0) <= look && phase(tick, l.index) < closed)
  )
}

export type Target = { x: number; y: number; inTicks: number } & (
  | { kind: 'deck'; deck: Ledge; left: number }
  | { kind: 'spring' | 'danger' | 'water' }
)

// Forecast a single free-flight arc assuming unchanged controls. While a
// cable catch or a teammate's lift is pending, the player controls the exit.
export function aim(
  p: Runner,
  road: Ledge[],
  lines: ReturnLine[],
  time: number,
  goal: number,
  seed: number,
  power: number,
  tide: boolean
): Target | undefined {
  if (
    p.ledge ||
    p.arrival ||
    p.rescue ||
    p.zip ||
    p.line ||
    p.stun ||
    p.reserved ||
    (p.held & U && (tide || !(p.held & (A | B))))
  )
    return
  const q = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, face: p.face, dash: p.dash, rocket: p.rocket }
  const axis = direction(p.held)
  const drop = p.held & D
  let queue = p.queue
  for (let n = 1; n <= 60; n++) {
    if (q.rocket) q.rocket--
    if (queue) queue--
    const dash = q.dash > 0
    if (!dash) {
      steer(q, axis, power)
      if (queue && p.jumps) {
        queue = 0
        q.y--
        q.vy = -8.6
      }
    }
    const prior = q.y
    fly(q, tide)
    q.x = clamp(q.x, 21, goal + 92)
    if (q.y < 93) {
      q.y = 93
      q.vy = Math.max(0, q.vy)
    }
    for (const l of road) {
      if (q.x < l.anchor - 38 || q.x > l.anchor + l.w + 38 || (l.deck === 'rail' && drop)) continue
      const left = l.deck === 'skiff' ? l.anchor + offset(l, time + n, seed) : l.x
      if (q.x < left - 5 || q.x > left + l.w + 5) continue
      const top = l.deck === 'lift' ? l.base + offset(l, time + n, seed) : l.y
      const edge = !dash && q.vy > 1 && q.vx > 0 && l.deck !== 'rail' && lip(q.x, left, prior, q.y, top)
      const floor = edge || catches(q.vy, prior, q.y, top, l.deck === 'lift')
      if (!dash && p.flash <= n && danger(l, q.x, floor ? top : q.y, time + n, n))
        return { kind: 'danger', x: q.x, y: floor ? top : q.y, inTicks: n }
      if (floor) return { kind: 'deck', x: q.x, y: top, inTicks: n, deck: l, left }
    }
    if (q.vy < 0) continue
    for (const line of lines) {
      const b = line.bridge
      if (
        line.opened &&
        line.opened + n > 48 &&
        q.x >= b.x - 5 &&
        q.x <= b.x + b.w + 5 &&
        prior <= b.base &&
        q.y >= b.base
      )
        return { kind: 'spring', x: q.x, y: b.base, inTicks: n }
    }
    if (q.y > 327) return { kind: 'water', x: q.x, y: 300, inTicks: n }
  }
}
