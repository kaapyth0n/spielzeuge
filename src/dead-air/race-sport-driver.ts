import { A, B, U, D, L, R, rng } from './engine'
import type { Driver, Gate, Race } from './races'
import { forkNear, lip, target } from './race-switch'
import { lineX } from './race-branches'
import { bankDraft, type SportAction } from './race-sport'

type Mind = {
  style: number
  level: number
  interval: number
  next: number
  shot: number
  wire: number
  gate: number
  fork: number
  ramp: boolean
  coast: number
  protect: number
  recover: number
  rival: number
  seed: number
  action: SportAction
}
const sign = (v: number) => (v < 0 ? L : R)
const near = (p: Driver, g?: Gate) => (g ? g.s - p.s : Infinity)
const bend = (r: Race, p: Driver) => (r.course(p.s + 6) + r.course(p.s - 6) - 2 * r.course(p.s)) / 36
const awake = (r: Race, p: Driver) => p.arrived === undefined && !r.relay?.crew[p.id]?.docked

// A plan is evaluated on the previous tick's road positions, never the
// current human's keys. All decisions fit into a normal controller mask.
// The only public state is an immutable cue for the HUD and replay tape.
export class RivalField {
  readonly buttons: number[]
  private readonly minds: Mind[] = []
  constructor(race: Race, seed: number) {
    this.buttons = race.cars.map(() => 0)
    const random = rng(seed ^ ({ side: 451, top: 9801, drive: 4991 }[race.mode as 'side' | 'top' | 'drive'] ?? 0))
    random()
    random()
    const offset = Math.floor(random() * 3),
      step = random() < 0.5 ? 1 : 2
    for (const p of race.cars) {
      if (p.human) continue
      const style = this.minds.length
      const level = race.league ? 0 : (style * step + offset) % 3
      const interval = race.league ? [5, 4, 4][style] : [5, 7, 10][level]
      p.rival = { index: style, action: 'run', target: -1, since: 0 }
      this.minds.push({
        style,
        level,
        interval,
        next: 0,
        shot: 0,
        wire: -1,
        gate: -1,
        fork: -1,
        ramp: false,
        coast: 0,
        protect: 0,
        recover: 0,
        rival: -1,
        seed: Math.floor(random() * 193),
        action: 'run',
      })
    }
  }
  plan(race: Race) {
    bankDraft(race)
    for (const p of race.cars) {
      if (!p.rival || !awake(race, p)) continue
      const d = this.minds[p.rival.index]
      if (race.t < d.next) {
        if (p.rival.target >= 0 && !awake(race, race.cars[p.rival.target])) {
          p.rival = { index: d.style, action: 'run', target: -1, since: race.t }
        }
        continue
      }
      d.next = race.t + d.interval
      this.buttons[p.id] = choose(race, p, d)
      if (d.action === 'launch' || d.action === 'cool') d.rival = -1
      // A sprint costs a genuine lift and second press. They can't
      // switch input again until their next ordinary reaction window.
      if (
        p.kick === 10 &&
        !p.kickUntil &&
        p.charge >= 14 &&
        p.heat < 97 &&
        !p.lock &&
        !p.hit &&
        (race.mode === 'side' || !(this.buttons[p.id] & B))
      ) {
        if (p.key & A) this.buttons[p.id] &= ~A
        else this.buttons[p.id] |= A
      }
      if (d.action === 'guard' && race.mode !== 'drive') {
        const block = race.mode === 'side' ? D : B
        if (!(this.buttons[p.id] & block)) d.action = 'sprint'
      }
      if (p.kickUntil > race.t) {
        d.action = 'sprint'
        d.rival = -1
      }
      const prev = p.rival
      if (prev.action === d.action && prev.target === d.rival) continue
      p.rival = { index: d.style, action: d.action, target: d.rival, since: race.t }
    }
  }
}

function nearby(r: Race, p: Driver, front: boolean) {
  let car: Driver | undefined,
    dist = 39
  for (const other of r.cars) {
    if (other === p || !awake(r, other) || other.hit || Math.abs(other.flight - p.flight) > 1.24) continue
    const ds = (other.s - p.s) * (front ? 1 : -1)
    if (ds <= 0 || ds >= dist) continue
    if (r.mode === 'side' ? p.branch!.lane !== other.branch!.lane : Math.abs(p.x - other.x) > 0.58) continue
    car = other
    dist = ds
  }
  return car
}

function choose(r: Race, p: Driver, d: Mind) {
  d.action = 'run'
  d.rival = -1
  const g = r.gates.find((g) => g.s > p.s && g.s - p.s < 118 && g.type !== 'pad')
  const ahead = nearby(r, p, true),
    chaser = nearby(r, p, false)
  const remaining = r.finish - p.s
  const gap = near(p, g)
  const kai = d.style === 0,
    ruta = d.style === 1,
    zero = d.style === 2
  const attack =
    ahead &&
    ahead.s - p.s <= (kai ? 18 : 13) &&
    !p.contact &&
    (!p.branch || (p.branch.draft >= 10 && p.branch.target === ahead.id))
  const threat = chaser && p.s - chaser.s < 17 && (chaser.v > p.v + 0.045 || chaser.boost || chaser.burst)
  const shield = !!p.branch?.warning
  const burst = remaining < Math.min(p.charge * 1.93, (99 - p.heat) / 1.12) * 1.3 + 6
  const launch = attack || threat || shield || burst
  const reserve = remaining < 180 ? 0 : zero ? 26 : ruta ? 16 : 9
  const ceiling = r.league ? 91 : [86, 80, 68][d.level]
  const urgent = !!(burst || (d.level < 2 && (attack || shield || (threat && !zero))))
  const less = zero && remaining < 208 && remaining > 115 && p.charge < 65
  // After a sustained push, drivers lift and bank charge for the next gate.
  // A rival alongside or the line in reach justifies spending that reserve.
  const stint = r.league ? (r.mode === 'drive' ? 72 : r.mode === 'top' ? 74 : 69) : [60, 54, 41][d.level]
  const rest = r.league
    ? (r.mode === 'side' ? [84, 71, 81] : r.mode === 'top' ? [66, 54, 62] : [66, 53, 64])[d.style]
    : (r.mode === 'side' ? [98, 104, 121] : r.mode === 'top' ? [83, 94, 123] : [81, 86, 114])[d.level] +
      (kai ? 8 : ruta ? -6 : 0)
  if (p.heat >= ceiling || d.shot >= stint) {
    d.coast = r.t + rest
    d.shot = 0
  }
  const boost = !!(
    !p.lock &&
    (!less || launch) &&
    p.heat < ceiling &&
    p.charge > (launch ? 0 : reserve) &&
    (burst || (urgent && r.t > d.coast - rest + 42) || r.t >= d.coast) &&
    (p.boost || urgent || !p.burst || r.league || p.charge > 84)
  )
  if (boost) d.shot += d.interval
  if (burst && boost) d.action = 'sprint'
  else if (attack && boost) {
    d.action = 'attack'
    d.rival = ahead.id
  } else if ((threat || shield) && boost && chaser) {
    d.action = 'guard'
    d.rival = chaser.id
  } else if (ahead && ahead.s - p.s < 27) {
    d.action = 'tow'
    d.rival = ahead.id
  }
  if (ruta && shield && chaser && !p.hit && !p.jump && gap > 29 && r.t > d.recover) {
    d.protect = r.t + 8
    d.recover = r.t + 75
  }
  const cover = r.t < d.protect
  if (cover) {
    d.action = 'guard'
    d.rival = chaser?.id ?? -1
  }
  if (r.mode === 'side') return side(r, p, d, g, cover) | (boost ? A : 0)
  return road(r, p, d, g, ahead, cover, boost)
}

function wires(r: Race, p: Driver, d: Mind, g?: Gate) {
  const b = p.branch!
  if (b.lane >= 0) return r.branches![b.lane]
  const previous = r.branches![d.wire]
  if (previous && p.s < previous.s && previous.s - p.s < 15) return previous
  if (!g) return
  const q = r.branches!.find((q) => q.s === g.s + (r.mode === 'side' ? 5 : 0))
  if (!q) return
  if (d.gate !== q.id) {
    d.gate = q.id
    const paid = q.marks[0].claim
    const risk = (q.id * 7 + d.seed) % 10
    const inWake = d.style === 2 && r.cars.some((o) => o !== p && o.s > p.s && o.s - p.s < 26 && awake(r, o))
    const coolLine = d.style === 1 && r.mode === 'top' && (r.league || p.heat > 54)
    const bar = inWake ? 10 : (coolLine ? 9 : (r.league ? [9, 7, 9] : [8, 5, 8])[d.style]) - d.level - (paid ? 2 : 0)
    d.wire = risk < bar ? q.id : -1
  }
  if (d.wire === q.id) return q
}
function side(r: Race, p: Driver, d: Mind, g: Gate | undefined, cover: boolean) {
  const b = p.branch!
  const wire = wires(r, p, d, g)
  const gap = near(p, g)
  if (b.lane >= 0 && wire) {
    const point = wire.marks.find((m) => m.s > p.s)
    d.action = 'launch'
    return point ? point.key : 0
  }
  if (g?.type === 'drone' && gap < 21 + d.interval) return D
  if (cover && !p.jump) return D
  const jump = g?.type === 'block' && !p.jump && gap < 19 + d.interval ? B : 0
  if (wire && wire.s - p.s < 43) {
    d.action = 'launch'
    return jump | R
  }
  if (p.jump > 35 && !p.stunt && !p.hit) {
    if (d.level === 2 && d.seed % 2 === 0) return 0
    if (d.level === 0 && b.mix === 5) return U
    if (d.level === 0 && b.mix === 3 && p.heat < 79) return R
    if (d.level === 0 && b.mix === 6) return L
    if (d.style === 1 || p.heat > 64 || p.charge < 23) return L
    if (d.style === 0 && p.heat < 51) return R
    return U
  }
  return jump
}

function road(
  r: Race,
  p: Driver,
  d: Mind,
  g: Gate | undefined,
  ahead: Driver | undefined,
  cover: boolean,
  boost: boolean
) {
  const drive = r.mode === 'drive'
  const gap = near(p, g)
  const pad = g && r.gates.find((t) => t.s === g.s && t.type === 'pad')
  const fork = drive && forkNear(p.s)
  const wire = !drive && wires(r, p, d, g)
  const curve = drive ? bend(r, p) : 0
  let aim = pad?.x ?? 0
  let brake = cover
  if (fork && (!g || g.s >= fork.entry) && p.s < fork.entry + target + 12) {
    const at = p.s - fork.entry
    if (d.fork !== fork.entry) {
      d.fork = fork.entry
      const enough = p.charge > 53 && p.heat < 58
      d.ramp =
        d.style === 0 ||
        (d.style === 1 && fork.sign > 0 && enough) ||
        (d.style === 2 && (r.league || fork.sign < 0 || enough))
    }
    aim = fork.sign * (d.ramp ? (at < lip - 2 ? 0.46 : -0.29) : -0.49)
    if (!d.ramp) {
      // Ruta banks heat just before the gutter and holds the cold side
      // until the very end. A collision can still spoil the exit.
      if (at < 0 && d.style === 1) {
        boost = at > -81 && p.charge > 0 && !p.lock && p.heat < 86
      } else if (at >= 0) boost = true
    }
    d.action = d.ramp ? 'launch' : 'cool'
  } else if (wire) {
    aim = lineX(wire, p.s + 7)
    if (wire.s - p.s < 42 || p.branch!.lane !== -1) d.action = 'launch'
  } else if (ahead && gap > 70 && !p.hit) {
    if (d.action === 'attack' && drive && ahead.s - p.s < 11) {
      aim = ahead.x + (ahead.x > 0 ? -0.4 : 0.4)
    } else if (d.action === 'tow' && d.style === 2) {
      aim = ahead.x
    }
  }
  // Leave the middle of a charging gate open when sharing it. This is
  // a steering target inside the pad tolerance, never a lane correction.
  if (!drive && pad && !wire && gap < 111 && r.cars.some((o) => o !== p && awake(r, o) && Math.abs(o.s - p.s) < 28)) {
    const margin = d.interval > 8 ? 0.09 : d.style === 1 ? 0.105 : 0.145
    const shoulder = d.style === 0 ? -margin : d.style === 1 ? margin : 0
    aim = Math.max(-0.755, Math.min(0.755, aim + shoulder))
  }
  const dx = aim - p.x - 3 * p.vx
  const steer = Math.abs(dx) < 0.058 ? 0 : sign(dx)
  if (!fork && steer && !p.hit && p.v > 0.78) {
    if (drive) {
      const risk = d.style === 1 ? 0.26 : 0.48
      if (Math.abs(dx) > risk && dx * curve > 0 && Math.abs(curve) > 0.00017 && p.drift < 9) brake = true
    } else {
      const b = p.branch!
      const limit = d.style === 1 ? 0.49 : 0.68
      if (!b.cool && b.turn < 9 && ((Math.abs(dx) > limit && p.v > 1.14) || (b.turn > 0 && Math.abs(dx) > 0.09)))
        brake = true
    }
  }
  return steer | (brake ? B : boost ? A : 0)
}
