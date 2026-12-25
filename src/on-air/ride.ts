import { A, B, L, R, driver, rng, type Driver, type Race } from './road/types'
import { bend, half } from './road/viaduct-course'
import { forks, lip, runout, grade } from './road/race-switch'

// The rules of every ride, in 60 Hz ticks and without any drawing. The same
// two buttons work in every genre of the game: A attacks or accelerates,
// B dodges. A dodge at the last moment fills Drive, full Drive is a Solo.
//
// There is no health bar. `volume` is how loud the rider's own music is.
// Each hit turns it down, and under it the Signal can be heard.
export const SOLO = 64
export const cruise = 0.92
const rush = 1.42
const soloSpeed = 1.52
// Timing windows, in ticks. A dodge protects for `dodgeLength` ticks. When it
// started at most `perfectWindow` ticks before the blow, it is a perfect one.
export const dodgeLength = 17
export const perfectWindow = 12
const dodgeRest = 24

export type Tape = 'graze' | 'ram'
export type FoeKind = 'gang' | 'van' | 'drone' | 'jammer' | 'iskra' | 'kai'
export type Phase = 'enter' | 'cruise' | 'tell' | 'strike' | 'recover' | 'stagger' | 'dead' | 'leave'
export type EventName =
  | 'perfect'
  | 'dodge'
  | 'hurt'
  | 'kill'
  | 'ram'
  | 'clank'
  | 'tell'
  | 'strike'
  | 'shot'
  | 'boost'
  | 'choke'
  | 'full'
  | 'solo'
  | 'soloEnd'
  | 'note'
  | 'smash'
  | 'jump'
  | 'land'
  | 'mine'
  | 'wave'
  | 'down'
  | 'back'
  | 'say'
  | 'touch'
  | 'phase'
  | 'jam'
  | 'clear'
export interface RideEvent {
  type: EventName
  hero: number
  s: number
  x: number
  id?: string
  power?: number
}

export interface Hero extends Driver {
  volume: number
  drive: number
  gas: number
  solo: number
  choke: number
  dodge: number
  dodgeDir: number
  rest: number
  safe: number
  // Ticks until the return, and how often that has happened.
  down: number
  falls: number
  // A friend has done something since the fall, so the return is earned.
  called: boolean
  // Ticks since the last fall.
  lying: number
  lean: number
  combo: number
  kills: number
  perfects: number
  hurts: number
  notes: number
  tape: Tape
  // Set while the front wheel is in the air: ramp side, or 0.
  air: number
}
export interface Foe {
  id: number
  kind: FoeKind
  s: number
  x: number
  vx: number
  v: number
  lean: number
  hp: number
  max: number
  phase: Phase
  age: number
  side: number
  target: number
  wait: number
  // Where a drone or a van has aimed. Fixed when the warning begins.
  aim: number
  shots: number
  spin: number
  flight: number
  stage: number
  pattern: number
}
export interface Thing {
  id: number
  kind: 'barrier' | 'mine' | 'note' | 'wave'
  s: number
  x: number
  v: number
  live: boolean
  age: number
  passed: number
  // Somebody has answered this wave of the drums.
  met?: boolean
}

export type Beat =
  | { at: number; do: 'gang'; side: -1 | 1; n?: number }
  | { at: number; do: 'van'; x?: number }
  // Drains everybody's volume until somebody has rammed it off the road.
  | { at: number; do: 'jammer'; x?: number }
  | { at: number; do: 'drone'; x?: number }
  | { at: number; do: 'wall'; gap: -1 | 0 | 1 }
  | { at: number; do: 'block'; x: number }
  | { at: number; do: 'mines'; row: number[] }
  | { at: number; do: 'notes'; x: number; n?: number; to?: number }
  // `foes`: a warning, heard when those it warns of have room to come.
  // `jammers`: only said while at least so many are on the road.
  | { at: number; do: 'say'; id: string; foes?: boolean; jammers?: number }
  | { at: number; do: 'boss'; kind: 'iskra' | 'kai' }
  // Fills Drive, so that everybody gets to play the first Solo.
  | { at: number; do: 'gift' }

export interface Leg {
  seed: number
  // Metres. Longer rides use several legs with a checkpoint between them.
  length: number
  beats: Beat[]
  // 'chase' ends at the length, 'boss' when the boss gives up.
  goal: 'chase' | 'boss'
}
export interface RideSetup {
  players: number
  level: 0 | 1 | 2
  tapes: Tape[]
  // Nika keeps the Solo going after an evening together.
  longSolo?: boolean
  // The opening chase cannot be lost: the music gets quiet, never silent.
  gentle?: boolean
  // Defeats so far on the easiest level: each of the first three takes a
  // quarter off the blows.
  mercy?: number
  // Volume, Drive and gas carried over from the previous leg.
  carry?: { volume: number; drive: number; gas: number }[]
}

// How long each opponent warns before a blow, by difficulty.
const warnings = { gang: [46, 38, 32], van: [58, 50, 42], drone: [62, 52, 44], jammer: [40, 40, 40], kai: [50, 42, 36], iskra: [28, 28, 28] }
export function warning(f: Foe, level: 0 | 1 | 2) {
  if (f.kind !== 'kai') return warnings[f.kind][level]
  const all = warnings.kai[level] - f.stage * 4
  return f.aim === 9 ? 40 : f.shots ? all * 0.62 : all
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
// How far a moves away from b in one tick. It fades out towards `room`: a push
// of one size would switch on and off there and make both of them shiver.
const apart = (a: number, b: number, room: number) => (a < b ? -1 : 1) * Math.max(0, room - Math.abs(a - b)) * 0.06
const edge = 0.8
const lanes = [-0.52, 0, 0.52]

export function courseOf(seed: number) {
  const rand = rng(seed * 7919 + 17)
  const a = rand() * 6,
    b = rand() * 6,
    flip = rand() < 0.5 ? -1 : 1
  return (s: number) =>
    flip * (4.2 * Math.sin(s / 118 + a) + 1.6 * Math.sin(s / 61 + b) + 6 * Math.sin(s / 236 + a * 0.5)) -
    flip * (4.2 * Math.sin(a) + 1.6 * Math.sin(b) + 6 * Math.sin(a * 0.5))
}

export class Ride {
  readonly race: Race
  readonly heroes: Hero[]
  readonly foes: Foe[] = []
  readonly things: Thing[] = []
  events: RideEvent[] = []
  t = 0
  // Slow motion after a perfect dodge. Only with a single rider.
  slow = 0
  result?: 'won' | 'lost'
  // STILL is drowning out the music on this stretch.
  jammed = false
  // The leader's distance. Beats are placed along it.
  lead = 0
  readonly leg: Leg
  readonly setup: RideSetup
  private readonly rand: () => number
  private readonly queue: Beat[]
  private serial = 0
  private turn = 0
  // No overdue attacker before this tick.
  private room = 0

  constructor(leg: Leg, setup: RideSetup) {
    this.leg = leg
    this.setup = setup
    this.rand = rng(leg.seed)
    this.queue = [...leg.beats].sort((a, b) => a.at - b.at)
    this.heroes = Array.from({ length: setup.players }, (_, id) => ({
      ...driver(id, 24, setup.players === 1 ? 0 : (id - (setup.players - 1) / 2) * 0.5, cruise),
      human: true,
      volume: 100,
      drive: 0,
      gas: 100,
      solo: 0,
      choke: 0,
      dodge: 0,
      dodgeDir: 0,
      rest: 0,
      safe: 60,
      down: 0,
      falls: 0,
      called: false,
      lying: 0,
      lean: 0,
      combo: 0,
      kills: 0,
      perfects: 0,
      hurts: 0,
      notes: 0,
      tape: setup.tapes[id] ?? 'graze',
      air: 0,
      ...setup.carry?.[id],
    }))
    this.race = { gates: [], cars: this.heroes, t: 0, finish: leg.length + 90, course: courseOf(leg.seed) }
  }

  get boss() {
    return this.foes.find((f) => f.kind === 'kai' || f.kind === 'iskra')
  }

  private emit(type: EventName, h: Hero | undefined, at: { s: number; x: number }, id?: string, power?: number) {
    this.events.push({ type, hero: h?.id ?? -1, s: at.s, x: at.x, id, power })
  }

  // The view and the sound collect what happened since the last tick.
  drain() {
    const out = this.events
    this.events = []
    return out
  }

  // `steer` is how far each stick is pushed. Without it L and R steer fully.
  tick(keys: number[], steer: (number | undefined)[] = []) {
    if (this.result) return
    this.t++
    this.race.t = this.t
    const slow = this.slow > 0 ? 0.36 : 1
    if (this.slow > 0) this.slow--
    for (const h of this.heroes) this.ride(h, keys[h.id] ?? 0, slow, steer[h.id])
    const active = this.heroes.filter((h) => !h.down)
    if (!active.length) {
      this.result = 'lost'
      return
    }
    this.lead = Math.max(...active.map((h) => h.s))
    // Friends stay in one fight: whoever falls behind gets a gentle tow.
    for (const h of active) if (this.lead - h.s > 9) h.s += Math.min(0.5, (this.lead - h.s - 9) * 0.02)
    this.script()
    const drag = slow * (this.heroes.some((h) => h.solo) ? 0.55 : 1)
    for (const f of this.foes) this.fight(f, drag, slow)
    for (const o of this.things) this.obstacle(o, drag)
    this.jam()
    this.crowd()
    for (let i = this.foes.length - 1; i >= 0; i--) {
      const f = this.foes[i]
      const gone = f.phase === 'dead' && f.age > 70
      const lost = f.phase === 'leave' && Math.abs(f.s - this.lead) > 60
      if (gone || lost) this.foes.splice(i, 1)
    }
    // What lies on the road stays there until the last rider is past it.
    const last = Math.min(...active.map((h) => h.s))
    for (let i = this.things.length - 1; i >= 0; i--) if (this.things[i].s < last - 22) this.things.splice(i, 1)
    if (this.leg.goal === 'chase' && this.lead >= this.leg.length) this.result = 'won'
  }

  // --- riders -------------------------------------------------------------

  private ride(h: Hero, input: number, dt: number, push?: number) {
    const press = input & ~h.key
    h.key = input
    if (h.down) {
      h.lying++
      // A silenced rider comes back when a friend on the road keeps fighting,
      // and sooner when that goes well.
      if (this.heroes.length > 1 && (h.down > 1 || h.called) && --h.down <= 0) {
        h.down = 0
        h.volume = 45
        h.safe = 120
        h.s = Math.max(...this.heroes.filter((o) => o !== h && !o.down).map((o) => o.s), h.s) - 3
        h.x = 0
        this.emit('back', h, h)
      }
      return
    }
    const side = Number(!!(input & R)) - Number(!!(input & L))
    const steer = push === undefined ? side : clamp(push, -1, 1)
    if (h.safe > 0) h.safe--
    if (h.hit > 0) h.hit--
    if (h.flash > 0) h.flash--
    if (h.choke > 0) h.choke--

    // Only its own button: A is held all the time, so A+B would turn a dodge into a solo.
    if (h.drive >= 100 && !h.solo && press & SOLO) {
      h.solo = this.setup.longSolo ? 480 : 360
      h.gas = 100
      h.choke = 0
      this.emit('solo', h, h)
    }
    if (h.solo > 0) {
      h.solo--
      h.drive = Math.max(0, h.drive - 100 / (this.setup.longSolo ? 480 : 360))
      if (!h.solo) {
        h.drive = 0
        h.safe = Math.max(h.safe, 40)
        this.emit('soloEnd', h, h)
      }
    }

    // Dodge. Pressing it all the time never lands in the perfect window:
    // an early press makes the pause longer.
    if (h.dodge > 0) h.dodge--
    else if (h.rest > 0) h.rest--
    if (press & B) {
      if (!h.dodge && !h.rest) {
        const close = this.foes.find((f) => f.phase === 'tell' && f.target === h.id && f.kind !== 'drone')
        h.dodge = dodgeLength
        h.rest = dodgeRest
        h.dodgeDir = side || (close ? Math.sign(h.x - close.x) : 0) || (h.x > 0 ? -1 : 1)
        if (Math.abs(h.x + h.dodgeDir * 0.3) > edge) h.dodgeDir *= -1
        this.emit('dodge', h, h)
      } else if (!h.dodge) h.rest = Math.min(48, h.rest + 12)
    }

    const wants = !!(input & A)
    const was = h.boost
    h.boost = !!h.solo || (wants && !h.choke && h.hit < 18 && h.gas > (was ? 0 : 12))
    if (h.boost && !was) this.emit('boost', h, h)
    if (!h.solo) {
      h.gas = clamp(h.gas + (h.boost ? -0.42 : 0.2) * dt, 0, 100)
      if (h.boost && h.gas <= 0) {
        h.choke = 80
        h.boost = false
        this.emit('choke', h, h)
      }
    }
    const goal = h.solo ? soloSpeed : h.boost ? rush : h.choke ? 0.74 : cruise
    h.v += (goal - h.v) * (h.v < goal ? 0.028 : 0.02) * dt

    if (!h.air) {
      const target = steer * (0.0245 + 0.006 * h.v)
      h.vx += (target - h.vx) * 0.17 * dt
    } else h.vx *= 1 - 0.02 * dt
    const slide = h.air ? 0 : -bend(this.race, h.s) * half * h.v * h.v * 0.5
    const hop = h.dodge > 0 ? h.dodgeDir * 0.032 * Math.sin((Math.PI * h.dodge) / dodgeLength) : 0
    h.x += (h.vx + clamp(slide, -0.006, 0.006) + hop) * dt
    if (Math.abs(h.x) > edge) {
      h.x = Math.sign(h.x) * edge
      if (h.vx * h.x > 0) h.vx = 0
      h.v *= 0.99
      h.scrape = 6
    } else if (h.scrape > 0) h.scrape--
    const tilt = clamp(h.vx * 34 + hop * 14 - bend(this.race, h.s) * 140, -1, 1)
    h.lean += (tilt - h.lean) * 0.2
    h.heading = h.vx * 3.4
    h.s += h.v * dt
    this.ramp(h)
  }

  // Two decks of scaffolding stand on every highway. Riding up one of them is
  // a jump over whatever is on the road below.
  private ramp(h: Hero) {
    const f = forks.find((k) => h.s >= k.entry && h.s < k.entry + runout)
    if (!f) {
      if (h.air) {
        h.air = h.flight = h.pitch = 0
        this.emit('land', h, h)
      }
      return
    }
    const d = h.s - f.entry
    if (!h.air) {
      if (d < 4 && h.x * f.sign > 0.18) {
        h.air = f.sign
        this.emit('jump', h, h)
      } else {
        // The side of the deck is solid.
        if (d < lip && h.x * f.sign > 0.1) h.x = f.sign * 0.1
        return
      }
    }
    if (d < lip) {
      h.x = f.sign * Math.max(0.3, h.x * f.sign)
      h.flight = d * grade
      h.pitch = Math.atan(grade)
      return
    }
    const u = (d - lip) / (runout - lip)
    h.flight = Math.max(0, lip * grade * (1 - u) + 14.4 * u * (1 - u))
    h.pitch = Math.atan((14.4 * (1 - 2 * u) - lip * grade) / (runout - lip))
  }

  private hurt(h: Hero, power: number, from: { s: number; x: number }) {
    if (h.safe || h.solo || h.down) return false
    const damage = power * [0.62, 1, 1.35][this.setup.level] * 0.75 ** Math.min(3, this.setup.mercy ?? 0)
    h.volume = Math.max(this.setup.gentle ? 22 : 0, h.volume - damage)
    h.safe = 72
    h.hit = 38
    h.hurts++
    h.combo = 0
    h.boost = false
    h.v *= 0.62
    h.vx = Math.sign(h.x - from.x || 1) * 0.022
    this.emit('hurt', h, h, undefined, damage)
    if (h.volume <= 0) {
      // Everybody who falls again stays away longer.
      h.down = 330 + 270 * h.falls++
      h.lying = 0
      h.called = false
      this.emit('down', h, h)
    }
    return true
  }

  private rescue(ticks = 0) {
    for (const o of this.heroes)
      if (o.down) {
        o.called = true
        o.down = Math.max(1, o.down - ticks)
      }
  }

  private praise(h: Hero, drive: number, volume: number, gas = 0) {
    const before = h.drive
    if (!h.solo) h.drive = Math.min(100, h.drive + drive)
    h.volume = Math.min(100, h.volume + volume)
    h.gas = Math.min(100, h.gas + gas)
    if (before < 100 && h.drive >= 100) this.emit('full', h, h)
  }

  // A blow arrives. Returns true when it has been dealt with.
  private blow(h: Hero, power: number, from: Foe | Thing) {
    if (h.down || h.solo) return 'solo'
    if (h.dodge > 0) {
      const age = dodgeLength - h.dodge
      this.rescue(age > perfectWindow ? 0 : 120)
      if (age > perfectWindow) return 'dodge'
      h.perfects++
      h.combo++
      if (this.heroes.length === 1) this.slow = 16
      // The later the dodge, the more Drive.
      this.praise(h, Math.round(42 - (14 * age) / perfectWindow), 7, 26)
      this.emit('perfect', h, from)
      if (h.tape === 'graze') this.shock(h)
      return 'perfect'
    }
    return this.hurt(h, power, from) ? 'hurt' : 'safe'
  }

  // Cassette "Close call": a perfect dodge sets off a wave that throws
  // everyone nearby off balance.
  private shock(h: Hero) {
    for (const f of this.foes)
      if (Math.abs(f.s - h.s) < 9 && f.phase !== 'dead' && f.kind !== 'kai' && f.kind !== 'iskra' && f.kind !== 'jammer')
        this.stagger(f)
  }

  // --- opponents ----------------------------------------------------------

  private add(kind: FoeKind, s: number, x: number, hp: number): Foe {
    const f: Foe = {
      id: ++this.serial,
      kind,
      s,
      x,
      vx: 0,
      v: cruise,
      lean: 0,
      hp,
      max: hp,
      phase: 'enter',
      age: 0,
      side: x < 0 ? -1 : 1,
      target: this.turn++ % this.heroes.length,
      wait: 0,
      aim: 0,
      shots: 0,
      spin: 0,
      flight: 0,
      stage: 0,
      pattern: 0,
    }
    this.foes.push(f)
    return f
  }
  private put(kind: Thing['kind'], s: number, x: number, v = 0) {
    this.things.push({ id: ++this.serial, kind, s, x, v, live: true, age: 0, passed: 0 })
  }

  // The music fades by itself while a jammer is on the road. It never kills:
  // the last bit has to be taken by a blow. A Solo is louder than any jammer.
  private jam() {
    const on = this.foes.some((f) => f.kind === 'jammer' && f.phase !== 'dead' && f.phase !== 'leave' && f.phase !== 'enter')
    if (on && !this.jammed) this.emit('jam', undefined, { s: this.lead, x: 0 })
    if (!on && this.jammed) this.emit('clear', undefined, { s: this.lead, x: 0 })
    this.jammed = on
    if (!on) return
    const drain = [0.045, 0.072, 0.092][this.setup.level]
    for (const h of this.heroes) if (!h.down && !h.solo && h.volume > 16) h.volume = Math.max(16, h.volume - drain)
  }

  private script() {
    // New attackers come only when the fight has thinned out, so nobody can
    // drown in them. The road, the notes and the story go on, and so do the
    // jammers. Those who had to wait come one after the other.
    for (let i = 0; i < this.queue.length && this.lead >= this.queue[i].at; ) {
      const b = this.queue[i]
      const attack = ['gang', 'van', 'drone'].includes(b.do)
      if (attack || (b.do === 'say' && b.foes)) {
        const busy = this.foes.filter((f) => f.phase !== 'dead' && f.phase !== 'leave').length
        if (busy >= 3 + this.heroes.length || (this.lead - b.at > 30 && this.t < this.room)) {
          i++
          continue
        }
        if (attack) this.room = this.t + 45
      }
      this.queue.splice(i, 1)
      const ahead = this.lead + 96
      if (b.do === 'say' && this.foes.filter((f) => f.kind === 'jammer' && f.phase !== 'dead').length < (b.jammers ?? 0)) continue
      if (b.do === 'say') this.emit('say', undefined, { s: this.lead, x: 0 }, b.id)
      else if (b.do === 'gift') for (const h of this.heroes) !h.solo && this.praise(h, 100, 0, 100)
      else if (b.do === 'gang')
        for (let i = 0; i < (b.n ?? 1) + (this.heroes.length > 2 ? 1 : 0); i++)
          this.add('gang', this.lead - 16 - i * 7, clamp(b.side * (0.62 - i * 0.1), -edge, edge), 2)
      else if (b.do === 'van') this.add('van', this.lead + 74, b.x ?? 0, 3)
      else if (b.do === 'jammer') this.add('jammer', this.lead + 62, b.x ?? 0, 3)
      else if (b.do === 'drone') this.add('drone', this.lead + 58, b.x ?? 0, 1)
      else if (b.do === 'wall') for (const [i, x] of lanes.entries()) i - 1 !== b.gap && this.put('barrier', ahead, x)
      else if (b.do === 'block') this.put('barrier', ahead, b.x)
      else if (b.do === 'mines') for (const x of b.row) this.put('mine', ahead, x)
      else if (b.do === 'notes')
        for (let i = 0; i < (b.n ?? 6); i++)
          this.put('note', ahead + i * 7, b.x + ((b.to ?? b.x) - b.x) * (i / Math.max(1, (b.n ?? 6) - 1)))
      else {
        const f = this.add(b.kind, this.lead + 40, 0, b.kind === 'kai' ? 18 : 4)
        f.target = 0
      }
    }
  }

  private stagger(f: Foe, ticks = 0) {
    if (f.phase === 'dead') return
    f.phase = 'stagger'
    f.age = -ticks
  }

  private wound(f: Foe, h: Hero, damage: number) {
    f.hp -= damage
    h.v = Math.max(h.v, cruise)
    if (f.hp > 0) {
      this.rescue()
      this.stagger(f)
      this.emit('ram', h, f)
      this.praise(h, 6, 2, f.kind === 'jammer' ? 34 : 0)
      return
    }
    f.phase = 'dead'
    f.age = 0
    f.spin = Math.sign(f.x - h.x || 1)
    h.kills++
    h.combo++
    this.rescue(120)
    // With the jammer gone the music is back for everybody.
    if (f.kind === 'jammer') for (const o of this.heroes) if (!o.down) this.praise(o, 10, 40, 40)
    this.praise(h, 12, 6, 22)
    this.emit('kill', h, f)
  }

  private aimAt(f: Foe) {
    const own = this.heroes[f.target]
    if (own && !own.down) return own
    const next = this.heroes.find((h) => !h.down)
    if (next) f.target = next.id
    return next
  }

  private steerTo(f: Foe, x: number, force: number, dt: number) {
    const want = clamp((x - f.x) * 0.14, -force, force)
    f.vx += (want - f.vx) * 0.16 * dt
    f.x = clamp(f.x + f.vx * dt, -0.84, 0.84)
    f.lean += (clamp(f.vx * 34 - bend(this.race, f.s) * 140, -1, 1) - f.lean) * 0.18
  }
  private follow(f: Foe, s: number, dt: number, top = 1.7, h?: Hero) {
    const base = h ? h.v : cruise
    const want = clamp(base + (s - f.s) * 0.06, 0.35, top)
    f.v += (want - f.v) * 0.09 * dt
    f.s += f.v * dt
  }

  private fight(f: Foe, dt: number, flow: number) {
    f.age += dt
    if (f.phase === 'dead') {
      f.v *= 0.965
      f.s += f.v * dt
      f.x = clamp(f.x + f.spin * 0.012 * dt, -0.9, 0.9)
      return
    }
    if (f.phase === 'leave') {
      f.v += (0.5 - f.v) * 0.02
      f.s += f.v * dt
      return
    }
    const h = this.aimAt(f)
    if (!h) return
    if (f.kind === 'gang') this.gang(f, h, dt)
    else if (f.kind === 'van') this.van(f, h, dt)
    else if (f.kind === 'jammer') this.jammer(f, h, dt)
    else if (f.kind === 'drone') this.drone(f, h, dt)
    else if (f.kind === 'iskra') this.iskra(f, h, dt)
    else this.kai(f, h, dt)
    // Nobody drops out of the picture. A fight against somebody behind the
    // camera is no fight.
    // A Solo slows everybody else down, so this counts in the rider's ticks,
    // and keeps the enemy in front of the wheel where the Solo can hit.
    // The nearer the limit, the slower an enemy may fall back, down to
    // nothing. A push that starts only beyond it shakes them to and fro.
    const lag = h.s + (h.solo ? 4 : -4) - f.s
    f.s += Math.max(0, (h.v + clamp(lag * 0.09, -1, 1)) * flow - f.v * dt)
    if (f.kind !== 'drone') this.contact(f)
  }

  // Only one blow at a time is announced to the same rider.
  private free(h: Hero, f: Foe) {
    return !this.foes.some(
      (o) => o !== f && o.target === h.id && (o.phase === 'tell' || o.phase === 'strike' || (o.phase === 'recover' && o.age < 24))
    )
  }

  private gang(f: Foe, h: Hero, dt: number) {
    const tell = warning(f, this.setup.level)
    const reach = 0.36
    if (f.phase === 'stagger') {
      this.steerTo(f, f.x + 0.1 * Math.sin(f.age * 0.4), 0.012, dt)
      f.v += (h.v - 0.06 - f.v) * 0.05
      f.s += f.v * dt
      if (f.age > 84) this.go(f, 'cruise')
      return
    }
    // Pass on the outside when there is no room on this side.
    if (h.x + f.side * reach > 0.84 || h.x + f.side * reach < -0.84) f.side *= -1
    const beside = h.x + f.side * reach
    if (f.phase === 'enter' || f.phase === 'cruise') {
      const queue = this.foes.filter((o) => o.kind === 'gang' && o.id < f.id && o.phase !== 'dead' && o.side === f.side)
      this.steerTo(f, beside, 0.02, dt)
      this.follow(f, h.s + (queue.length ? 5 + queue.length * 6 : 0.6), dt, 1.75, h)
      const close = Math.abs(f.s - h.s) < 2 && Math.abs(f.x - beside) < 0.12
      if (close && f.age > 40 + f.wait && !h.air && this.free(h, f)) {
        this.go(f, 'tell')
        this.emit('tell', h, f)
      }
    } else if (f.phase === 'tell') {
      this.steerTo(f, beside, 0.017, dt)
      this.follow(f, h.s + 0.4, dt, 1.8, h)
      if (f.age >= tell) {
        this.go(f, 'strike')
        this.emit('strike', h, f)
        if (Math.abs(f.s - h.s) < 3.4 && Math.abs(f.x - h.x) < 0.66 && !h.air) {
          if (this.blow(h, 21, f) === 'perfect') this.stagger(f)
        }
      }
    } else if (f.phase === 'strike') {
      this.follow(f, h.s, dt, 1.6, h)
      if (f.age > 14) this.go(f, 'recover')
    } else {
      this.steerTo(f, h.x + f.side * 0.52, 0.015, dt)
      this.follow(f, h.s - 1.5, dt, 1.6, h)
      if (f.age > 34) {
        f.wait = 20 + this.rand() * 50
        this.go(f, 'cruise')
      }
    }
  }

  private van(f: Foe, h: Hero, dt: number) {
    const tell = warning(f, this.setup.level)
    if (f.phase === 'stagger') {
      this.steerTo(f, f.x, 0.004, dt)
      f.v += (h.v - 0.1 - f.v) * 0.05
      f.s += f.v * dt
      if (f.age > 50) this.go(f, 'cruise')
      return
    }
    if (f.phase === 'enter' || f.phase === 'cruise') {
      this.steerTo(f, clamp(h.x + 0.34 * f.side, -0.6, 0.6), 0.006, dt)
      this.follow(f, h.s + 11, dt, 1.12)
      if (f.phase === 'enter' && f.s - h.s > 30) f.age = 0
      if (f.age > 90 + f.wait && f.s - h.s < 17 && !h.air && this.free(h, f)) {
        this.go(f, 'tell')
        this.emit('tell', h, f)
      }
    } else if (f.phase === 'tell') {
      // Drops back alongside with the doors open, then swerves.
      this.steerTo(f, clamp(h.x + 0.46 * f.side, -0.66, 0.66), 0.012, dt)
      this.follow(f, h.s + 1.8, dt, 1.5, h)
      if (f.age >= tell) {
        this.go(f, 'strike')
        f.aim = h.x
        this.emit('strike', h, f)
        if (Math.abs(f.s - h.s) < 5.4 && Math.abs(f.x - h.x) < 0.7 && !h.air) {
          if (this.blow(h, 26, f) === 'perfect') {
            f.hp--
            if (f.hp <= 0) {
              f.hp = 1
              this.wound(f, h, 1)
            } else this.stagger(f)
          }
        }
      }
    } else if (f.phase === 'strike') {
      this.steerTo(f, f.aim, 0.03, dt)
      this.follow(f, h.s + 3, dt, 1.6, h)
      if (f.age > 22) this.go(f, 'recover')
    } else {
      this.steerTo(f, f.side * 0.5, 0.008, dt)
      this.follow(f, h.s + 11, dt, 1.6, h)
      if (f.age > 60) {
        f.side *= -1
        f.wait = 30 + this.rand() * 50
        this.go(f, 'cruise')
      }
    }
  }

  // The jammer never strikes. It keeps its distance, rolls mines at whoever
  // sits right behind it, and has to be caught again and again with a boost.
  private jammer(f: Foe, h: Hero, dt: number) {
    if (f.phase === 'stagger') {
      this.steerTo(f, f.x > h.x ? 0.6 : -0.6, 0.014, dt)
      f.v += (1.62 - f.v) * 0.06
      f.s += f.v * dt
      if (f.s - h.s > 19 || f.age > 110) this.go(f, 'cruise')
      return
    }
    if (f.phase === 'enter') {
      this.follow(f, h.s + 15, dt, 1.5)
      this.steerTo(f, f.x, 0.01, dt)
      if (f.s - h.s < 24) this.go(f, 'cruise')
      return
    }
    // Two of them share the road.
    const other = this.foes.find((o) => o !== f && o.kind === 'jammer' && o.phase !== 'dead')
    const middle = other ? (f.id < other.id ? -0.36 : 0.36) : 0
    this.steerTo(f, middle + (other ? 0.18 : 0.5) * Math.sin(this.t * 0.016 + f.id), 0.011, dt)
    this.follow(f, h.s + 15, dt, h.boost ? 1.12 : 1.75, h.boost ? undefined : h)
    if (f.phase === 'cruise' && f.age > 130 && f.s - h.s > 8 && Math.abs(f.x - h.x) < 0.3) {
      this.go(f, 'tell')
      this.emit('tell', undefined, f)
    } else if (f.phase === 'tell' && f.age > 40) {
      this.put('mine', f.s - 2.4, f.x, 0.56)
      this.emit('mine', undefined, f)
      this.go(f, 'cruise')
    }
  }

  private drone(f: Foe, h: Hero, dt: number) {
    const tell = warning(f, this.setup.level)
    f.flight = 2.5 + 0.25 * Math.sin(this.t * 0.07 + f.id)
    this.follow(f, h.s + 13, dt, 1.9, h)
    if (f.phase === 'stagger') f.phase = 'cruise'
    if (f.phase === 'enter' || f.phase === 'cruise') {
      this.steerTo(f, h.x + 0.2 * Math.sin(this.t * 0.03 + f.id), 0.012, dt)
      if (f.age > 70 + f.wait && Math.abs(f.s - h.s - 13) < 4 && !h.air && this.free(h, f)) {
        if (f.shots >= 3) return this.go(f, 'leave')
        this.go(f, 'tell')
        this.emit('tell', h, f)
      }
    } else if (f.phase === 'tell') {
      // The beam follows, then locks for the last part of the warning.
      if (f.age < tell * 0.62) f.aim = h.x
      this.steerTo(f, f.aim, 0.02, dt)
      if (f.age >= tell) {
        f.shots++
        this.go(f, 'strike')
        this.emit('shot', h, { s: h.s, x: f.aim })
        for (const o of this.heroes) {
          const d = Math.abs(o.x - f.aim)
          if (o.air || o.down || Math.abs(o.s - h.s) > 6) continue
          // Leaving the beam early is safe. Dodging through it returns it.
          if (d < 0.2 || (o.dodge > 0 && d < 0.42)) {
            if (this.blow(o, 19, f) === 'perfect') {
              this.wound(f, o, 9)
              return
            }
          }
        }
      }
    } else if (f.age > 30) {
      f.wait = this.rand() * 40
      this.go(f, 'cruise')
    }
  }

  // Iskra never fights. She drops mines and dares you to touch her.
  private iskra(f: Foe, h: Hero, dt: number) {
    const gap = f.phase === 'stagger' ? 46 : 21 - f.stage
    if (f.phase === 'stagger') {
      this.steerTo(f, 0, 0.01, dt)
      f.v += (1.75 - f.v) * 0.05
      f.s += f.v * dt
      if (f.s - h.s > gap || f.age > 190) this.go(f, 'cruise')
      return
    }
    const near = f.s - h.s
    // A boost catches her, best right after she has thrown something.
    // Without one she keeps her distance.
    const top = f.phase === 'recover' ? 0.98 : 1.1 + f.stage * 0.03
    this.follow(f, h.s + gap, dt, h.boost ? top : 1.75, h.boost ? undefined : h)
    const flee = near < 9 ? (f.x > h.x ? 0.62 : -0.62) : 0.5 * Math.sin(this.t * 0.022 + f.stage * 2)
    this.steerTo(f, flee, 0.017 + f.stage * 0.003, dt)
    if (f.phase === 'enter' || f.phase === 'cruise') {
      if (f.age > 62 - f.stage * 8 && near > 8) {
        this.go(f, 'tell')
        this.emit('tell', undefined, f)
      }
    } else if (f.phase === 'tell' && f.age > 28) {
      this.go(f, 'recover')
      const free = Math.floor(this.rand() * 3)
      const spread = f.stage === 0 ? [f.x] : lanes.filter((_, i) => i !== free).slice(0, Math.min(2, f.stage + 1))
      // They roll along behind her, so there is time to see them coming.
      for (const x of spread) this.put('mine', f.s - 2, x, 0.56)
      this.emit('mine', undefined, f)
    } else if (f.phase === 'recover' && f.age > 16) this.go(f, 'cruise')
    for (const o of this.heroes) {
      if (o.down || !o.boost || o.air || Math.abs(o.s - f.s) > 3 || Math.abs(o.x - f.x) > 0.2) continue
      f.hp--
      f.stage++
      this.emit('touch', o, f, undefined, f.stage)
      this.rescue()
      this.praise(o, 18, 10, 8)
      if (f.hp <= 0) {
        this.result = 'won'
        return
      }
      this.go(f, 'stagger')
      return
    }
  }

  // Kai shrugs off a frontal ram. Only a perfect dodge, or answering his
  // drums to the last beat, opens him up.
  private kai(f: Foe, h: Hero, dt: number) {
    const fast = f.stage * 4
    const next = (phase: Phase) => this.go(f, phase)
    if (f.phase === 'stagger') {
      this.steerTo(f, f.x + 0.06 * Math.sin(f.age * 0.4), 0.01, dt)
      this.follow(f, h.s + 7, dt, 1.12)
      // Driving past him without a hit wastes the opening.
      if (f.age > 130 || f.s < h.s - 4) next('cruise')
      return
    }
    if (f.phase === 'enter' || f.phase === 'cruise') {
      const drums = f.pattern % 3 === 2 && f.stage > 0
      if (drums) {
        // Rides ahead and turns the loudspeakers on us, off to one side: in
        // the middle the rider in front of the camera would hide him.
        this.steerTo(f, h.x > 0 ? -0.42 : 0.42, 0.014, dt)
        this.follow(f, h.s + 21, dt, 1.9, h)
        if (f.s - h.s > 17 && f.age > 50) {
          next('tell')
          f.aim = 9
          f.shots = 0
          this.emit('tell', undefined, f, 'drums')
        }
        return
      }
      if (h.x + f.side * 0.38 > 0.84 || h.x + f.side * 0.38 < -0.84) f.side *= -1
      this.steerTo(f, h.x + f.side * 0.38, 0.022, dt)
      this.follow(f, h.s + 0.5, dt, 1.85, h)
      if (f.age > 46 - fast && Math.abs(f.s - h.s) < 2.2 && Math.abs(f.x - h.x) < 0.56 && !h.air) {
        next('tell')
        f.aim = 0
        this.emit('tell', h, f)
      }
      return
    }
    if (f.aim === 9) {
      // One wave per beat of the drums, 121 to the minute.
      this.steerTo(f, h.x > 0 ? -0.42 : 0.42, 0.01, dt)
      this.follow(f, h.s + 21, dt, 1.9, h)
      const count = 3 + f.stage
      if (f.phase === 'tell' && f.age > 40) next('strike')
      if (f.phase === 'strike') {
        const beat = 59.5 - f.stage * 4
        if (f.shots < count && f.age >= f.shots * beat) {
          f.shots++
          this.put('wave', f.s - 2, 0, -0.35)
          this.emit('wave', undefined, f)
        }
        if (f.shots >= count && f.age > count * beat + 50) {
          f.pattern++
          // Every wave answered: he is out of breath.
          if (f.wait >= count) this.stagger(f)
          else next('cruise')
          f.wait = 0
          // The drums are over. Without this he would never leave the wave.
          f.aim = 0
          f.shots = 0
        }
      }
      return
    }
    if (f.phase === 'tell') {
      this.steerTo(f, h.x + f.side * 0.38, 0.02, dt)
      this.follow(f, h.s + 0.4, dt, 1.9, h)
      if (f.age >= warning(f, this.setup.level)) {
        next('strike')
        this.emit('strike', h, f)
        if (Math.abs(f.s - h.s) < 4 && Math.abs(f.x - h.x) < 0.72 && !h.air) {
          if (this.blow(h, 24, f) === 'perfect') {
            f.shots = 0
            f.pattern++
            this.stagger(f)
          }
        }
      }
    } else if (f.phase === 'strike') {
      this.follow(f, h.s, dt, 1.7, h)
      if (f.age > 14) {
        // From the second verse on he strikes twice.
        if (f.shots < f.stage) {
          f.shots++
          f.side *= Math.abs(h.x - f.side * 0.38) < 0.84 ? 1 : -1
          next('tell')
          this.emit('tell', h, f)
        } else next('recover')
      }
    } else {
      this.steerTo(f, h.x + f.side * 0.6, 0.014, dt)
      this.follow(f, h.s + 4, dt, 1.6, h)
      if (f.age > 46) {
        f.shots = 0
        f.pattern++
        next('cruise')
      }
    }
  }

  private go(f: Foe, phase: Phase) {
    f.phase = phase
    f.age = 0
  }

  private contact(f: Foe) {
    const big = f.kind === 'van' || f.kind === 'jammer'
    const wide = big ? 0.3 : 0.2
    const long = big ? 4.4 : 2.7
    for (const h of this.heroes) {
      // Two riders cannot both finish off the same enemy.
      if (f.phase === 'dead') return
      if (h.down || h.air || h.contact > 0) continue
      const dx = f.x - h.x,
        ds = f.s - h.s
      if (Math.abs(dx) > wide || ds > long || ds < -2) continue
      if (f.kind === 'iskra' || (f.kind === 'jammer' && f.phase === 'stagger')) continue
      h.contact = 26
      const open = f.phase === 'stagger'
      const side = Math.sign(dx || 1)
      h.vx -= side * 0.012
      f.vx += side * 0.02
      if (f.kind === 'kai') {
        if (!open || !(h.boost || h.solo)) {
          h.v *= 0.9
          this.emit('clank', h, f)
          continue
        }
        const before = f.stage
        f.hp -= h.tape === 'ram' ? 1.5 : 1
        if (h.solo) f.hp -= 0.5
        f.stage = f.hp <= 6 ? 2 : f.hp <= 12 ? 1 : 0
        this.rescue()
        this.praise(h, 10, 5, 20)
        this.emit('ram', h, f)
        if (f.hp <= 0) {
          this.result = 'won'
          return
        }
        if (f.stage > before) {
          f.pattern = 2
          this.emit('phase', undefined, f, undefined, f.stage)
          this.go(f, 'cruise')
        } else if (f.age > 60) this.go(f, 'recover')
        continue
      }
      if (f.kind === 'jammer') {
        if (h.boost) this.wound(f, h, h.solo || h.tape === 'ram' ? 1.5 : 1)
        else this.emit('clank', h, f)
      } else if (h.solo || (h.boost && (open || ds > -1))) this.wound(f, h, open || h.solo ? 9 : h.tape === 'ram' ? 2 : 1)
      else if (open) this.wound(f, h, f.kind === 'van' ? 1 : 9)
      else {
        h.v *= 0.94
        this.emit('clank', h, f)
      }
    }
  }

  // Riders of the gang don't drive through each other.
  private crowd() {
    for (const h of this.heroes) if (h.contact > 0) h.contact--
    for (const a of this.heroes)
      for (const b of this.heroes) {
        if (a.id >= b.id || a.down || b.down || Math.abs(a.s - b.s) > 2.4 || Math.abs(a.x - b.x) > 0.2) continue
        const push = apart(a.x, b.x, 0.2)
        a.x = clamp(a.x + push, -edge, edge)
        b.x = clamp(b.x - push, -edge, edge)
      }
    for (const a of this.foes)
      for (const b of this.foes) {
        if (a.id >= b.id || a.phase === 'dead' || b.phase === 'dead') continue
        if (Math.abs(a.s - b.s) > 2.6 || Math.abs(a.x - b.x) > 0.24 || a.kind === 'drone' || b.kind === 'drone') continue
        const push = apart(a.x, b.x, 0.24)
        a.x = clamp(a.x + push, -0.84, 0.84)
        b.x = clamp(b.x - push, -0.84, 0.84)
      }
  }

  private obstacle(o: Thing, dt: number) {
    o.age += dt
    if (!o.live) return
    o.s += o.v * dt
    for (const h of this.heroes) {
      if (h.down || !o.live) continue
      const bit = 1 << h.id
      const ds = o.s - h.s
      const dx = Math.abs(o.x - h.x)
      if (o.kind === 'note') {
        if (ds < 1.6 && ds > -2 && dx < 0.24 && h.flight < 1.4) {
          o.live = false
          h.notes++
          this.praise(h, 1.6, 0.8, 3)
          this.emit('note', h, o)
        }
        continue
      }
      if (o.passed & bit || ds > (o.kind === 'wave' ? 0.6 : 1.1)) continue
      o.passed |= bit
      if (h.flight > 1.1) continue
      if (o.kind === 'wave') {
        const answer = this.blow(h, 20, o)
        const kai = this.foes.find((f) => f.kind === 'kai')
        if (kai && !o.met && (answer === 'perfect' || answer === 'dodge' || answer === 'solo')) {
          o.met = true
          kai.wait++
        }
        continue
      }
      const size = o.kind === 'mine' ? 0.17 : 0.225
      if (dx > size + 0.12) continue
      if (dx > size) {
        // Close enough to feel it.
        if (o.kind === 'barrier') this.praise(h, 6, 1, 6)
        continue
      }
      o.live = o.kind === 'barrier' && !h.solo
      if (h.solo) {
        this.emit('smash', h, o)
        continue
      }
      if (o.kind === 'mine') {
        this.emit('smash', h, o)
        this.blow(h, 22, o)
        continue
      }
      // Concrete ignores a dodge that ends inside it.
      if (!h.safe) this.emit('smash', h, o)
      this.hurt(h, 25, o)
    }
  }
}
