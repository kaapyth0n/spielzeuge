import { rng, type Fx } from './engine'
import { dist, open, clearView, type Point } from './port'
import type { Runner, Family } from './surge-model'
import type { Shift } from './surge-sim'

// The three street circuits are optional. A family carries its own lamp
// and can wake only one socket. A teammate can operate the socket while
// someone else leads the family all the way to 07.
export interface Lamp extends Point {
  id: number
  family: number
  on: number // tick, zero until switched on
  hands: number // bit per operator
  leader: number
}
export type Call = 'rise' | 'guard' | 'group' | 'power' | 'here'
export const sendCost = 31
export const safeRadius = 15
export const ringRadius = 3.35
const tap = 17,
  lifetime = 360

type Receipt = {
  kind: 'rescued' | 'revived' | 'sent' | 'got' | 'lamp' | 'spent' | 'late' | 'request' | 'answered'
  peer: number
  until: number
}
type Radio = {
  held: number
  reply: number
  opened: number
  calls: number
  last: number
  partner: number
  repairs: number
  favours: number
  thanked: number
  paid: number
  receipt?: Receipt
}
export type Network = { lamps: Lamp[]; radios: Radio[] }
export const openPath = (from: Point, to: Point) => {
  const n = Math.ceil(dist(from, to) / 0.39)
  for (let i = 1; i < n; i++)
    if (!open(from.x + ((to.x - from.x) * i) / n, from.z + ((to.z - from.z) * i) / n, true, 0.55)) return false
  return true
}
export function network(seed: number, groups: Family[], crew: Runner[]): Network {
  const random = rng(seed ^ 0x306dca7)
  const pick = (ids: number[]) => ids[Math.floor(random() * ids.length)]
  // One light on each leg. Put the socket on a real road, slightly off
  // the bus lane. Never roll over a family or across the sea wall.
  const ids = [pick([1, 2]), pick([3, 4]), pick([5, 6, 7, 8])]
  const lamps: Lamp[] = []
  for (const [id, family] of ids.entries()) {
    const q = groups[family]
    const axis = id === 1
    const sign = random() < 0.5 ? -1 : 1,
      drift = random() < 0.5 ? -1 : 1
    let best: Point | undefined
    for (const n of [11, 14, 9, 16, 7]) {
      for (const k of [1, -1]) {
        for (const y of [drift * 3.1, -drift * 3.1, 0]) {
          const x = n * k * sign
          const a = { x: q.x + (axis ? y : x), z: q.z + (axis ? x : y) }
          if ((a.z < 9 && a.z > -9) || !open(a.x, a.z, true, 1.35) || !clearView(q, a, false) || !openPath(q, a))
            continue
          if (groups.some((g) => dist(a, g) < 6) || lamps.some((l) => dist(a, l) < 9)) continue
          if (dist(a, { x: 0, z: 44 }) < 6) continue
          best = a
          break
        }
        if (best) break
      }
      if (best) break
    }
    // A group must be able to walk to its lamp even after a level edit.
    if (!best) best = { x: q.x, z: q.z }
    lamps.push({ ...best, id, family, on: 0, hands: 0, leader: -1 })
  }
  return {
    lamps,
    radios: crew.map(() => ({
      held: 0,
      reply: -1,
      opened: 0,
      calls: 0,
      last: 0,
      partner: -1,
      repairs: 0,
      favours: 0,
      thanked: 0,
      paid: 0,
    })),
  }
}
export const currentLamp = (s: Shift, p: Runner) =>
  s.net.lamps.find((l) => s.drivers[p.id].convoy === l.family && !l.on)
export const litStreet = (s: Shift, q: Point) => s.net.lamps.some((l) => l.on && dist(q, l) < safeRadius)
export const litCount = (s: Shift) => s.net.lamps.filter((l) => l.on).length
export const carriesLight = (s: Shift, p: Runner) =>
  s.net.lamps.some((l) => l.on && l.family === s.drivers[p.id].convoy)
export const receipt = (s: Shift, p: Runner) => {
  const a = s.net.radios[p.id].receipt
  return a && a.until > s.tick ? a : undefined
}
export function callReason(s: Shift, p: Runner): Call {
  if (p.down) return 'rise'
  if (s.drones.some((d) => d.warn > 0 && dist(d.hit, p) < 8)) return 'guard'
  if (s.drivers[p.id].convoy >= 0) return 'group'
  if (p.energy < 69) return 'power'
  return 'here'
}
export function requesting(s: Shift, p: Runner) {
  const start = s.net.radios[p.id].opened
  return start > 0 && start + lifetime > s.tick && !p.voted
}
// Choose once on the down edge. A worse emergency can appear before
// release without stealing a rescue from the person shown in the HUD.
export function incoming(s: Shift, p: Runner) {
  if (p.down) return
  const notice = receipt(s, p)
  if (notice && notice.kind !== 'request') return
  const rank = { rise: 5, guard: 4, group: 3, power: 2, here: 1 }
  let best: Runner | undefined,
    score = -Infinity
  for (const q of s.runners) {
    const data = s.net.radios[q.id]
    if (q === p || !requesting(s, q) || s.tick - data.opened < 15) continue
    const value = rank[callReason(s, q)] * 1000 - data.opened
    if (value > score) {
      best = q
      score = value
    }
  }
  return best
}
function tell(s: Shift, id: number, kind: Receipt['kind'], peer = -1, duration = 128) {
  s.net.radios[id].receipt = { kind, peer, until: s.tick + duration }
}
function flare(p: Runner, time: number) {
  p.wave = Math.max(0.65, p.wave)
  p.shell = Math.max(p.shell, time)
}

export function linkCrew(
  s: Shift,
  input: number[],
  restore: (s: Shift, p: Runner, help: boolean) => void,
  fx: (id: Fx) => void
) {
  const { radios } = s.net
  let actions: number[] | undefined
  for (const p of s.runners) {
    const r = radios[p.id]
    if (input[p.id] & 64) {
      if (!r.held) {
        r.reply = incoming(s, p)?.id ?? -1
        const d = s.drivers[p.id]
        if (!d.ping && r.reply === -1) {
          d.ping = 6
          fx('select')
        }
      }
      r.held++
    } else if (r.held) {
      // A long press only opens the map. It can never transfer energy.
      if (r.held <= tap && s.runners.length > 1) (actions ??= []).push(p.id)
      r.held = 0
    }
  }
  if (!actions) return
  const gifts = s.runners.map(() => [] as Runner[])
  for (const id of actions) {
    const r = radios[id],
      p = s.runners[id],
      q = s.runners[r.reply]
    if (!q || p.down) {
      if (!p.voted && (!r.calls || s.tick - r.calls >= lifetime || (p.down && s.tick - r.calls > 60))) {
        r.opened = r.calls = s.tick
        s.drivers[id].ping = 6
        tell(s, id, 'request')
      }
    } else if (!requesting(s, q)) tell(s, id, 'late')
    else if (p.energy < sendCost) tell(s, id, 'spent')
    else gifts[q.id].push(p)
  }
  // Debit first, then deliver. Two simultaneous replies in opposite
  // directions must not favour the first recipient at the stamina cap.
  for (const crew of gifts) for (const helper of crew) helper.energy -= sendCost / crew.length
  for (const [id, crew] of gifts.entries()) {
    if (!crew.length) continue
    const p = s.runners[id],
      data = radios[id]
    const rescue = p.down > 0
    const family = s.groups[s.drivers[id].convoy]
    data.opened = 0
    s.drivers[id].ping = 0
    if (rescue) {
      restore(s, p, true)
      p.life = 65
      p.energy = 64
    }
    if (family) family.panic = Math.max(0, family.panic - 0.64)
    flare(p, 3.2)
    p.stun = 0
    p.energy = Math.min(100, p.energy + sendCost)
    data.last = s.tick
    data.partner = crew[0].id
    tell(s, id, rescue ? 'revived' : 'got', crew.length > 1 ? -1 : crew[0].id)
    for (const helper of crew) {
      const a = radios[helper.id]
      a.last = s.tick
      a.partner = id
      a.favours++
      a.paid += sendCost / crew.length
      // A chain of beacon taps must not produce points. One personal
      // thank-you per actual family still in the street or fallen peer.
      const stamp = rescue ? 1 << (9 + id) : family ? 1 << family.id : 0
      if (stamp && !(a.thanked & stamp)) {
        helper.points += Math.floor((rescue ? 260 : 110) / crew.length)
        a.thanked |= stamp
      }
      if (rescue) helper.revives++
      tell(s, helper.id, rescue ? 'rescued' : 'sent', id)
    }
  }
}

// A relay is resolved in a single batch after motion, before boarding
// or drone strikes. Walking into a circle on the delivery tick counts.
export function wireStreets(s: Shift, fx: (id: Fx) => void) {
  for (const lamp of s.net.lamps) {
    if (lamp.on) continue
    const group = s.groups[lamp.family]
    if (group.saved || group.leader < 0) continue
    const hands = s.runners.filter(
      (p) => !p.down && !p.voted && dist(p, lamp) < ringRadius && clearView(p, lamp, false)
    )
    if (!hands.length) continue
    const lead = s.runners[group.leader]
    lamp.on = s.tick
    lamp.leader = lead.id
    group.panic = 0
    lead.points += 260
    lead.energy = 100
    flare(lead, 4.2)
    for (const p of hands) {
      lamp.hands |= 1 << p.id
      s.net.radios[p.id].repairs++
      p.points += Math.floor(360 / hands.length)
      p.energy = 100
      flare(p, 4.2)
      if (!hands.includes(lead)) tell(s, p.id, 'answered', lead.id)
    }
    tell(s, lead.id, 'lamp', hands.includes(lead) ? -1 : hands[0].id)
    for (const d of s.drones)
      if (dist(d, lamp) < safeRadius || (d.warn && dist(d.hit, lamp) < safeRadius)) {
        d.warn = d.strike = 0
        d.mark = -1
        d.stun = Math.max(d.stun, 5.25)
      }
    fx('dynamo')
  }
}
