import { U, type Fx } from './engine'
import type { Race } from './races'
import type { Relay } from './relay-race'

// Exchange current travels back down the induction line. The recipient
// can let it cool both coils, or time a fresh press for a tandem launch.
// One other pilot may feed 12 units into the same circuit. This trades
// their personal boost for a shield or a stronger kick for all three.
export const cellCost = 12,
  pulseStart = 18,
  goldStart = 45,
  goldEnd = 78
export interface Wave {
  from: number
  to: number
  at: number
  helper: number
  fed: boolean
}
export interface Flash {
  from: number
  to: number
  at: number
  team: number
  mode: 'boost' | 'triple' | 'charge' | 'shield'
}

export function linkWave(q: Relay, r: Race, from: number) {
  const to = q.owner
  const i = q.crew.findIndex(
    (s, id) => id !== to && id !== from && !s.docked && s.active && r.cars[id].charge >= cellCost
  )
  return { from, to, at: r.t, helper: i >= 0 ? i : from, fed: false }
}
export function receive(q: Relay, r: Race, keys: number[], fx: (s: Fx) => void) {
  const w = q.wave
  if (!w) return
  const age = r.t - w.at
  if (age < pulseStart) return
  const { from, to, helper } = w
  const source = r.cars[helper]
  const press = (i: number) => !!(keys[i] & U) && !(r.cars[i].key & U) && !q.crew[i].docked
  const send = press(helper) && !w.fed && source.charge >= cellCost && q.crew[helper].active
  const launch = press(to) && age >= goldStart && age <= goldEnd
  if (send) {
    q.crew[helper].reply = true
    w.fed = true
    source.charge -= cellCost
    fx('cable')
  }
  if (age === goldStart && !launch) fx('select')
  if (launch) {
    q.crew[to].reply = true
  }
  if (!launch && age < goldEnd) return
  const team = (1 << from) | (1 << to) | (w.fed ? 1 << helper : 0)
  const shield = !launch && w.fed && q.guard < 0
  if (shield) q.install(helper)
  for (let i = 0; i < q.crew.length; i++) {
    const p = r.cars[i],
      s = q.crew[i]
    if (!(team & (1 << i)) || s.docked) continue
    if (launch) {
      // Only change the throttle target. All acceleration, braking and
      // bumpers continue to be resolved by the race's ordinary tyres.
      const trailing = p.s + 12 < Math.max(r.cars[from].s, r.cars[to].s)
      p.burst = Math.max(p.burst, (w.fed ? 67 : 48) + (trailing ? 14 : 0))
      p.heat = Math.max(0, p.heat - 8)
    } else {
      p.heat = Math.max(0, p.heat - (w.fed ? 46 : 22))
      p.charge = Math.min(100, p.charge + (w.fed ? (i === helper ? 0 : 20) : 8))
    }
  }
  if (launch) q.crew[to].sync++
  if (w.fed) q.crew[helper].feeds++
  q.flash = { from, to, team, at: r.t, mode: launch ? (w.fed ? 'triple' : 'boost') : shield ? 'shield' : 'charge' }
  q.wave = undefined
  if (launch) fx(w.fed ? 'catapult' : 'slipstream')
  else if (w.fed) fx('brace')
}
