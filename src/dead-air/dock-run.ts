import type { Driver, Race, Gate } from './races'
import { D, L, R, U } from './engine'

// Read events after contact resolution. The radio never changes a rider's
// input, place, battery, opponents or track.
export const flip = 1,
  rail = 2,
  under = 4
export const districtAt = (race: Race, s: number) => Math.max(0, Math.min(2, Math.floor((3 * s) / race.finish)))

export type DockProgress = { dockLights: number; dockGold: boolean; dockCut: number }
export function readDock(raw?: Partial<DockProgress>): DockProgress {
  const lamps = raw?.dockLights
  const dockLights = typeof lamps === 'number' && Number.isInteger(lamps) && lamps >= 0 && lamps <= 7 ? lamps : 0
  const cut = raw?.dockCut
  return {
    dockLights,
    dockGold: dockLights === 7 && raw?.dockGold === true,
    dockCut: dockLights === 7 && (cut === 1 || cut === 2) ? cut : 0,
  }
}

export class DockRun {
  lights = 0
  moves = 0
  last = -1
  pulse = -100
  move = 0
  private flips = 0
  private rails = 0
  private next = 0
  readonly saved: number
  constructor(saved: number) {
    this.saved = saved
  }
  step(r: Race) {
    const p = r.cars[0],
      b = p.branch!
    if (p.arrived !== undefined || p.dnfStation !== undefined || r.relay || r.league) return
    let move = 0
    if (b.flips > this.flips) move |= flip
    if (b.clears > this.rails) move |= rail
    this.flips = b.flips
    this.rails = b.clears
    while (this.next < r.gates.length && r.gates[this.next].s <= p.s) {
      const g = r.gates[this.next++]
      if (g.type === 'drone' && b.from < g.s && p.duck && p.boost && !p.hit && b.lane < 0) move |= under
    }
    if (!move) return
    const i = districtAt(r, p.s)
    const newLamp = !(this.lights & (1 << i))
    if (newLamp) {
      this.last = i
      this.pulse = r.t
      this.move = move
    }
    this.moves |= move
    this.lights |= 1 << i
  }
  gold(p: Driver) {
    return p.arrived !== undefined && p.place === 1 && this.lights === 7 && this.moves === 7
  }
  finish(p: Driver, tape: DockProgress) {
    if (p.arrived === undefined) return 'dock-finish' as const
    const old = tape.dockLights
    tape.dockLights |= this.lights
    if (this.gold(p)) tape.dockGold = true
    if (tape.dockLights === 7) return old === 7 ? ('dock-again' as const) : ('dock-complete' as const)
    return this.lights & ~old
      ? ('dock-part' as const)
      : this.moves & flip
      ? ('dock-tuck' as const)
      : ('dock-launch' as const)
  }
}

// Advance a shadow speedometer, never the rider. Project an ordinary jump
// with the current throttle. Pads, drafting, traffic and future steering
// can move the landing, hence a band of takeoff distances.
function project(r: Race, p: Driver) {
  const points = [0],
    pull = r.relay?.crew[p.id]?.pull ?? 0
  let speed = p.v,
    boost = p.boost,
    heat = p.heat,
    charge = p.charge
  for (let i = 1; i <= 50; ++i) {
    if (boost) {
      if (charge <= 0 || (heat += 1.12) >= 100) boost = false
      charge -= 0.51
    }
    const rush = p.kickUntil > r.t + i ? 0.56 : p.burst > i ? 0.26 : 0
    const target = p.pace + (boost ? 0.38 : 0) + rush - (p.lock > i || heat >= 100 ? 0.16 : 0) + pull
    speed += (target - speed) * (p.hit - i > 21 ? 0.008 : boost || p.burst > i ? 0.074 : 0.033)
    points.push(points[i - 1] + speed)
  }
  return points
}
export function approach(r: Race, p: Driver, gate: Gate) {
  const gap = gate.s - p.s
  const next = r.gates.find((g) => g.s > gate.s && g.s - gate.s < 66 && g.type !== 'pad')
  const tandem = gate.type === 'block' && next?.type === 'block'
  const mount = gate.type === 'block' && !!r.branches?.some((q) => q.s === gate.s + 5)
  const dist = project(r, p)
  // The takeoff tick covers one step at height zero. On steps 7..44 the
  // chassis clears the barrier. Pad height holds on 9..42, wire on 10..41.
  const tail = tandem ? next.s - gate.s : 0
  const start = dist[6] + 0.001
  const end = dist[44] - tail
  const sweet = Math.max(start, dist[mount ? 9 : 8] - 5 + 0.001)
  const last = Math.min(end, dist[mount ? 41 : 42] - tail - 5)
  const dive = next?.type === 'drone' ? dist[49] - (next.s - gate.s) : 0
  // Right means "flip" before the hook is within 51 m. At high speed a
  // safe barrier jump can start earlier. Reserve gold for takeoffs where
  // even a rider pressing jump and right together can catch the rail.
  const railStart = Math.min(last, 45)
  const now = gap >= start && gap <= end
  const press = mount ? gap >= sweet && gap <= railStart : now
  return { gap, start, end, tandem, mount, next, now, sweet, last, dive, railStart, press }
}
// The hook is 5 m beyond the barrier. Its chord allows 9..40 ticks
// of remaining airtime, measured after the next drop.
export function canMount(r: Race, p: Driver, hook: { s: number }) {
  if (p.jump < 10 || p.hit || p.key & D) return false
  const dist = project(r, p)
  const gap = hook.s - p.s
  return gap < 51 && gap > dist[Math.max(0, p.jump - 41)] && gap <= dist[p.jump - 9]
}
export function spinLength(trick: number) {
  return trick === 1 ? 18 : trick === -1 ? 31 : 25
}
export function airOptions(r: Race, p: Driver) {
  if (p.key & D || !p.jump || p.stunt || p.hit > 1 || p.branch!.lane >= 0) return 0
  // A new command takes effect on the next tick, after the fall advances.
  const remaining = p.jump - 1
  const wire = r.branches?.some((q) => q.s >= p.s && q.s - p.s < 51)
  return (
    (remaining >= spinLength(-1) ? L : 0) |
    (remaining >= spinLength(0) && !r.relay?.crew[p.id]?.reply ? U : 0) |
    (remaining >= spinLength(1) && !wire ? R : 0)
  )
}
