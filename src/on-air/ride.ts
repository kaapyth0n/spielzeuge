import { A, B, L, R, driver, rng, type Driver, type Race } from './road/types'
import { bend, half } from './road/viaduct-course'
import { Finale } from './finale'
import { forks, hoop, lip, runout, grade, target } from './road/race-switch'

// The rules of every ride, in 60 Hz ticks and without any drawing. The same
// two buttons work in every genre of the game: A attacks or accelerates,
// B dodges. A dodge at the last moment fills Drive, full Drive is a Solo.
//
// There is no health bar. `volume` is how loud the rider's own music is.
// Each hit turns it down, and under it the Signal can be heard.
//
// Everything that wants an answer keeps the beat of the song. A warning begins
// on a beat and the blow is meant for a later one: whoever dodges right on that
// beat stands in the middle of the perfect window. `beat` counts them, and the
// scene keeps it level with what is heard.
export const SOLO = 64
export const cruise = 0.92
const rush = 1.42
const soloSpeed = 1.52
// Timing windows, in ticks. A dodge protects for `dodgeLength` ticks. When it
// started at most `perfectWindow` ticks before the blow, it is a perfect one.
export const dodgeLength = 17
export const perfectWindow = 12
const dodgeRest = 24
// A blow lands this many ticks after its beat, so the beat itself is the middle
// of the perfect window.
export const grace = 5
// How long a warning lasts, in beats, by difficulty.
const warnings = [2, 2, 1.5]
// A Solo is played for so many beats, a long one for `encore`.
export const soloBeats = 12
export const encore = 16
// In a Solo every press on the beat is a chord. So many ticks beside it count.
export const chordWindow = [8, 6.5, 5.5]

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
  | 'ring'
  | 'chord'
  | 'fluff'
  // After the victory, see finale.ts.
  | 'final'
  | 'blast'
  | 'fall'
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
  // The last beat of the Solo that got its chord, or was spoiled.
  struck: number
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
  // The beat of the song on which the announced blow comes down.
  due: number
  // It has already swung out.
  swung: boolean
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
  // The beat on which a wave arrives, and how far it had to go.
  due?: number
  way?: number
  // Notes that hang over a jump.
  h?: number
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
  // The tempo of the song.
  bpm?: number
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

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
// How far a moves away from b in one tick. It fades out towards `room`: a push
// of one size would switch on and off there and make both of them shiver.
const apart = (a: number, b: number, room: number) => (a < b ? -1 : 1) * Math.max(0, room - Math.abs(a - b)) * 0.06
const edge = 0.8
const lanes = [-0.52, 0, 0.52]
// The way through the air over a ramp, `d` metres after its foot.
const arc = (d: number) => {
  if (d < lip) return d * grade
  const u = (d - lip) / (runout - lip)
  return Math.max(0, lip * grade * (1 - u) + 14.4 * u * (1 - u))
}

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
  // Beats of the song since the start, and the length of one in ticks.
  beat = 0
  readonly beatTicks: number
  // Slow motion after a perfect dodge. Only with a single rider.
  slow = 0
  result?: 'won' | 'lost'
  // The victory is won, and the ride goes on for its last picture.
  finale?: Finale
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
  // The last beat that has begun, and whether that was in this very tick.
  private count = 0
  private tock = false
  // The ramps whose notes already hang in the air.
  private hung = 0

  constructor(leg: Leg, setup: RideSetup) {
    this.leg = leg
    this.setup = setup
    this.beatTicks = 3600 / (setup.bpm ?? 121)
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
      struck: -1,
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

  // Ticks until the blow that somebody has announced.
  left(f: Foe | Thing) {
    return ((f.due ?? 0) - this.beat) * this.beatTicks
  }
  // The beat of the song that reaches the ear right now. As long as nobody is
  // waiting for a beat the count may jump to the same place in the bar. After
  // that it is only pushed gently, or a blow would come out of turn.
  hear(song: number) {
    const d = song - this.beat
    const bar = d - 4 * Math.round(d / 4)
    const near = d - Math.round(d)
    const waiting =
      !!this.result || this.foes.some((f) => f.phase === 'tell' || f.aim === 9) || this.things.some((o) => o.kind === 'wave') || this.heroes.some((h) => h.solo)
    if (!waiting && Math.abs(bar) > 0.3) this.beat += bar
    else this.beat += clamp(near * 0.12, -0.02, 0.02)
  }

  // `steer` is how far each stick is pushed. Without it L and R steer fully.
  tick(keys: number[], steer: (number | undefined)[] = []) {
    if (this.result === 'lost') return
    this.t++
    this.race.t = this.t
    // The song has no slow motion.
    this.beat += 1 / this.beatTicks
    if (this.result) {
      this.finale ??= new Finale(this)
      this.finale.tick(keys)
      return
    }
    const count = Math.floor(this.beat)
    this.tock = count > this.count
    if (this.tock || count < this.count - 1) this.count = count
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
      h.solo = this.soloLength
      h.gas = 100
      h.choke = 0
      // The first chord belongs to the next beat.
      h.struck = Math.floor(this.beat + 0.35)
      this.emit('solo', h, h)
    }
    if (h.solo > 0) {
      h.solo--
      h.drive = Math.max(0, h.drive - 100 / this.soloLength)
      this.riff(h, !!(press & A))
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

  private get soloLength() {
    return Math.round((this.setup.longSolo ? encore : soloBeats) * this.beatTicks)
  }

  // The Solo is played: A on the beat is a chord, and every chord throws the
  // next enemy off the road. A press beside the beat spoils the next one, so
  // hammering is no solo. Whoever only listens is safe and fast, and everybody
  // near gets out of step on every second beat, but nobody falls.
  private riff(h: Hero, press: boolean) {
    const near = Math.round(this.beat)
    if (press && h.struck < near) {
      h.struck = near
      if (Math.abs(this.beat - near) * this.beatTicks > chordWindow[this.setup.level]) this.emit('fluff', h, h)
      else this.chord(h, near)
    }
    if (!this.tock || this.count % 2) return
    for (const f of this.foes)
      if (!['dead', 'leave', 'stagger'].includes(f.phase) && ['gang', 'van'].includes(f.kind) && Math.abs(f.s - h.s) < 12) this.stagger(f)
  }
  // Whom the next chord hits: the nearest enemy, or else what lies on the road.
  prey(h: Hero): { foe?: Foe; thing?: Thing } {
    const reach = (o: { s: number }) => o.s > h.s - 6 && o.s < h.s + 34
    const by = (a: { s: number }, b: { s: number }) => Math.abs(a.s - h.s) - Math.abs(b.s - h.s)
    const foe = this.foes.filter((o) => !['dead', 'leave'].includes(o.phase) && !(o.kind === 'iskra' && o.phase === 'stagger') && reach(o)).sort(by)[0]
    if (foe) return { foe }
    return { thing: this.things.filter((k) => k.live && (k.kind === 'mine' || k.kind === 'barrier') && k.s > h.s && reach(k)).sort(by)[0] }
  }
  private chord(h: Hero, beat: number) {
    const { foe: f, thing: o } = this.prey(h)
    const hit = f ?? o
    // `power` is the beat it belongs to, `id` says that it has hit somebody.
    this.emit('chord', h, hit ?? { s: h.s + 24, x: h.x }, hit ? 'hit' : undefined, beat)
    if (f?.kind === 'kai') this.crack(f, 0.2)
    // She stumbles, and that is the moment to reach her.
    else if (f?.kind === 'iskra') {
      this.go(f, 'recover')
      f.age = -4
    }
    else if (f) this.wound(f, h, f.kind === 'jammer' ? 1 : 9)
    else if (o) {
      o.live = false
      this.emit('smash', h, o)
    }
  }

  // Two decks of scaffolding stand on every highway. Riding up one of them is
  // a jump over whatever is on the road below, and through the ring above it:
  // full gas, a good piece of Drive and some volume.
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
    h.flight = arc(d)
    if (d < lip) {
      h.x = f.sign * Math.max(0.3, h.x * f.sign)
      h.pitch = Math.atan(grade)
      return
    }
    if (d >= target && d - h.v < target && Math.abs(h.x - f.sign * hoop.x) < hoop.wide) {
      h.choke = 0
      h.v = Math.max(h.v, rush + 0.1)
      this.praise(h, 35, 15, 100)
      this.rescue()
      this.emit('ring', h, { s: h.s, x: f.sign * hoop.x })
    }
    const u = (d - lip) / (runout - lip)
    h.pitch = Math.atan((14.4 * (1 - 2 * u) - lip * grade) / (runout - lip))
  }

  private hurt(h: Hero, power: number, from: { s: number; x: number }) {
    if (h.safe || h.solo || h.down) return false
    // Friends help each other up, so mercy weighs less among them.
    const damage = power * [0.62, 1.25, 1.8][this.setup.level] * (0.72 + 0.03 * this.heroes.length) ** Math.min(3, this.setup.mercy ?? 0)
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
      // Whoever hits the beat is ready again for the next one.
      h.rest = Math.min(h.rest, 6)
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
      due: 0,
      swung: false,
    }
    this.foes.push(f)
    return f
  }
  private put(kind: Thing['kind'], s: number, x: number, v = 0, more: Partial<Thing> = {}) {
    this.things.push({ id: ++this.serial, kind, s, x, v, live: true, age: 0, passed: 0, ...more })
  }
  // A warning begins on a beat and says how many of them are left.
  private announce(f: Foe, h: Hero | undefined, beats = warnings[this.setup.level]) {
    this.go(f, 'tell')
    f.due = this.count + beats + grace / this.beatTicks
    f.swung = false
    this.emit('tell', h, f, undefined, beats)
  }
  // The arm comes down on the beat, and right after it the blow lands.
  private falls(f: Foe, h: Hero) {
    const left = this.left(f)
    if (left <= grace && !f.swung) {
      f.swung = true
      if (f.kind === 'drone') this.emit('shot', h, { s: h.s, x: f.aim })
      else this.emit('strike', h, f)
    }
    return left <= 0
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
    // A trail of notes leads up every ramp and through its ring.
    const fork = forks[this.hung]
    if (fork && this.lead > fork.entry - 96) {
      this.hung++
      if (this.lead < fork.entry && this.leg.length > fork.entry + runout)
        for (let d = 4; d < target + 34; d += this.step) this.put('note', fork.entry + d, fork.sign * hoop.x, 0, { h: arc(d) })
    }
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
          this.put('note', ahead + i * this.step, b.x + ((b.to ?? b.x) - b.x) * (i / Math.max(1, (b.n ?? 6) - 1)))
      else {
        const f = this.add(b.kind, this.lead + 40, 0, b.kind === 'kai' ? 24 : 4)
        f.target = 0
      }
    }
  }

  // Notes lie a sixteenth apart for whoever rides at cruising speed.
  private get step() {
    return (cruise * this.beatTicks) / 4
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
    // and keeps the enemy at the front wheel, where the Solo can hit. The two
    // bosses hold their distance: there it is the chords that count.
    // The nearer the limit, the slower an enemy may fall back, down to
    // nothing. A push that starts only beyond it shakes them to and fro.
    const boss = f.kind === 'kai' || (f.kind === 'iskra' && f.phase !== 'recover')
    if (h.solo && boss) {
      // Beside her, or she would hide the one who takes the chords.
      if (Math.abs(h.x + f.side * 0.45) > 0.84) f.side *= -1
      this.steerTo(f, h.x + f.side * 0.45, 0.034, dt)
    }
    const lag = h.s + (!h.solo ? -4 : boss ? 6 : 1.6) - f.s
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
      if (this.tock && close && f.age > 16 + f.wait && !h.air && this.free(h, f)) this.announce(f, h)
    } else if (f.phase === 'tell') {
      this.steerTo(f, beside, 0.017, dt)
      this.follow(f, h.s + 0.4, dt, 1.8, h)
      if (this.falls(f, h)) {
        this.go(f, 'strike')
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
        // More riders on the road, more work for the gang.
        f.wait = (this.rand() * 40) / this.heroes.length
        this.go(f, 'cruise')
      }
    }
  }

  private van(f: Foe, h: Hero, dt: number) {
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
      if (this.tock && f.age > 60 + f.wait && f.s - h.s < 17 && !h.air && this.free(h, f)) this.announce(f, h)
    } else if (f.phase === 'tell') {
      // Drops back alongside with the doors open, then swerves.
      this.steerTo(f, clamp(h.x + 0.46 * f.side, -0.66, 0.66), 0.012, dt)
      this.follow(f, h.s + 1.8, dt, 1.5, h)
      if (this.falls(f, h)) {
        this.go(f, 'strike')
        f.aim = h.x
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
    f.flight = 2.5 + 0.25 * Math.sin(this.t * 0.07 + f.id)
    this.follow(f, h.s + 13, dt, 1.9, h)
    if (f.phase === 'stagger') f.phase = 'cruise'
    if (f.phase === 'enter' || f.phase === 'cruise') {
      this.steerTo(f, h.x + 0.2 * Math.sin(this.t * 0.03 + f.id), 0.012, dt)
      if (this.tock && f.age > 44 + f.wait && Math.abs(f.s - h.s - 13) < 4 && !h.air && this.free(h, f)) {
        if (f.shots >= 3) return this.go(f, 'leave')
        this.announce(f, h)
      }
    } else if (f.phase === 'tell') {
      // The beam follows, then locks for the last part of the warning.
      if (this.left(f) > 20) f.aim = h.x
      this.steerTo(f, f.aim, 0.02, dt)
      if (this.falls(f, h)) {
        f.shots++
        this.go(f, 'strike')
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
        // The drums come in on a strong beat.
        if (this.tock && !(this.count % 2) && f.s - h.s > 17 && f.age > 40) {
          next('tell')
          f.aim = 9
          f.shots = 0
          f.due = this.count + 2
          this.emit('tell', undefined, f, 'drums', 2)
        }
        return
      }
      if (h.x + f.side * 0.38 > 0.84 || h.x + f.side * 0.38 < -0.84) f.side *= -1
      this.steerTo(f, h.x + f.side * 0.38, 0.022, dt)
      this.follow(f, h.s + 0.5, dt, 1.85, h)
      if (this.tock && f.age > 34 - fast && Math.abs(f.s - h.s) < 2.2 && Math.abs(f.x - h.x) < 0.56 && !h.air) {
        f.aim = 0
        this.announce(f, h)
      }
      return
    }
    if (f.aim === 9) {
      // He strikes on every second beat of the song, and two beats later the wave
      // is here. That is time enough to see it come.
      this.steerTo(f, h.x > 0 ? -0.42 : 0.42, 0.01, dt)
      this.follow(f, h.s + 21, dt, 1.9, h)
      const count = 3 + f.stage
      if (f.phase === 'tell' && this.beat >= f.due) next('strike')
      if (f.phase === 'strike') {
        if (f.shots < count && this.beat >= f.due) {
          f.shots++
          this.put('wave', f.s - 2, 0, -0.35, { due: f.due + 2 + grace / this.beatTicks, way: f.s - 2 - this.lead })
          f.due += 2
          this.emit('wave', undefined, f, undefined, f.shots)
        }
        // The last wave is through, and a beat to breathe.
        if (f.shots >= count && this.beat >= f.due + 1) {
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
      if (this.falls(f, h)) {
        next('strike')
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
      // From the second verse on he strikes twice, and the second blow comes as
      // many beats after the first as the first after its warning.
      if (f.shots < f.stage) {
        if (this.tock) {
          f.shots++
          f.side *= Math.abs(h.x - f.side * 0.38) < 0.84 ? 1 : -1
          this.announce(f, h, warnings[this.setup.level] === 2 ? 1 : 1.5)
        }
      } else if (f.age > 14) next('recover')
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
        this.rescue()
        this.praise(h, 10, 5, 20)
        this.emit('ram', h, f)
        const later = f.age > 60
        if (!this.crack(f, (h.tape === 'ram' ? 1.5 : 1) + (h.solo ? 0.5 : 0)) && later) this.go(f, 'recover')
        if (this.result) return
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

  // Kai loses strength. Answers true when that begins the next verse.
  private crack(f: Foe, damage: number) {
    const before = f.stage
    f.hp -= damage
    if (f.hp <= 0) {
      this.result = 'won'
      return true
    }
    f.stage = f.hp <= f.max / 3 ? 2 : f.hp <= (f.max * 2) / 3 ? 1 : 0
    if (f.stage === before) return false
    f.pattern = 2
    f.aim = f.shots = f.wait = 0
    this.emit('phase', undefined, f, undefined, f.stage)
    this.go(f, 'cruise')
    return true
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
    // A wave keeps the beat, however fast anybody rides. After that it flies on.
    const left = o.due === undefined ? 0 : this.left(o)
    if (left > 0) o.s = this.lead + 0.6 + ((o.way! - 0.6) * left) / (2 * this.beatTicks + grace)
    else o.s += o.v * dt
    for (const h of this.heroes) {
      if (h.down || !o.live) continue
      const bit = 1 << h.id
      const ds = o.s - h.s
      const dx = Math.abs(o.x - h.x)
      if (o.kind === 'note') {
        if (ds < 1.6 && ds > -2 && dx < (o.h === undefined ? 0.24 : hoop.wide) && Math.abs(h.flight - (o.h ?? 0)) < 1.4) {
          o.live = false
          h.notes++
          this.praise(h, o.h === undefined ? 1.6 : 0.4, 0.8, 3)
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
