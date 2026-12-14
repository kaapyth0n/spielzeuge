import type { Race, Driver } from './races'
import { U, type Fx } from './engine'
import type { Relay } from './relay-race'
export const catchup = 240,
  curtain = 107
export interface Finish {
  at: number
  stamp: number
  gap: number
  closing: number
  winner: number
}
export const returned = (q: Relay) => q.crew.filter((s) => s.time !== undefined && s.driven > 160).length
export function dock(q: Relay, p: Driver) {
  const s = q.crew[p.id]
  if (s.docked || p.arrived === undefined) return
  s.docked = true
  s.time = p.arrived
  s.used = !s.active
  s.request = 0
  s.remote = !!(p.key & U)
}
export function assist(q: Relay, r: Race) {
  if (!q.end && !q.crew[q.owner].docked) return q.owner
  const last = q.crew.reduce((n, s, i) => (s.docked || !s.active ? n : n < 0 || r.cars[i].s < r.cars[n].s ? i : n), -1)
  return last
}
// Freeze the winner at the precise delivery instant, independently of
// the four-second personal run-in and any post-line contacts.
export function finish(q: Relay, r: Race, fx: (s: Fx) => void) {
  const end = q.end!
  for (const s of q.crew.keys()) {
    const p = r.cars[s]
    if (p.arrived !== undefined && !q.crew[s].docked) {
      dock(q, p)
      if (r.t > end.at) fx('coin')
    }
  }
  const more = q.crew.some((s) => !s.docked && (s.active || (s.driven > 160 && s.idle < 300)))
  if (!end.closing && (!more || r.t - end.at >= catchup)) {
    end.closing = r.t
    r.deadline = r.t
  }
  const age = r.t - end.closing
  if (!end.closing) return false
  if (age === 16 && q.outcome === 'won') fx('crowd')
  if (age === 41) fx('taps')
  return age >= curtain
}
