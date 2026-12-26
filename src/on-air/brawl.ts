import { A, B, D, L, R, U, rng } from './road/types'
import { SOLO } from './ride'

// Episode two: a fight in a club where nobody may make a noise. Vega walks
// freely, and the song plays without its bass. The bass is what she hits.
//
// Every beat asks one question: strike or dodge? The guards strike in turn, on
// beats that follow a pattern of two bars, and warn two beats ahead. All other
// beats are hers. A press on the beat opens the bass for exactly that beat. A
// press beside it makes her slip in her felt slippers, and the next beat is
// lost, so hammering is useless. The song never stops because of a mistake.
export const BPM = 109
export const beatTicks = 3600 / BPM
// The room in pixels of a picture 720 high. `z` is the depth, from -1 at the
// counter to 1 at the front.
export const room = { width: 2160, from: 110, to: 2050 }

// Ticks around the beat in which a press counts, per level.
export const windows = { hit: [8.5, 7, 5], dodge: [10, 8, 6], exact: 2.6, close: [5, 4, 3] } as const
export const SHIFT = 7
// A strike is announced so many beats ahead.
export const TELL = 2
// How far she leaps to an enemy, and how close she then stands.
const LEAP = 400
const NEAR = 104
// Four hits in a row end with a throw.
export const SERIES = 4
const SOLO_BEATS = 8
const HURT = { loud: [12, 24, 20], quiet: [6, 6, 10] } as const
const PEACE = [8, 8, 3] as const

export type Mark = 'hit' | 'exact' | 'air' | 'dodge' | 'close' | 'step' | 'hurt' | 'off' | 'chord'
export type Mood = 'come' | 'idle' | 'tell' | 'blow' | 'hurt' | 'dizzy' | 'flung' | 'down' | 'gone'
export interface Foe {
  id: number
  x: number
  z: number
  // Where he looks: 1 is right.
  face: 1 | -1
  hp: number
  mood: Mood
  // The beat on which this mood began, and on which it ends.
  since: number
  until: number
  // The beat of his blow.
  due?: number
  // The last beat on which he struck, so that they take turns.
  struck: number
  // Thrown: from, to, and how high.
  from: number
  to: number
  high: number
  thrown: boolean
  // Whom he has already bowled over on this flight.
  met: Set<number>
}
export interface Prop {
  x: number
  kind: 'coats' | 'table'
  broken?: number
}
export interface Hero {
  x: number
  z: number
  face: 1 | -1
  volume: number
  drive: number
  // The last beat of a Solo.
  solo: number
  // What she is doing, since which tick, and for how long.
  act: 'idle' | 'run' | 'hit' | 'dodge' | 'hurt' | 'slip' | 'chord' | 'win' | 'lost'
  // Which hit of the series this is, 1 to 4.
  kind: number
  since: number
  until: number
  dash?: { from: number; to: number; start: number; end: number }
}
export interface BrawlEvent {
  type:
    | 'swing' | 'air' | 'land' | 'throw' | 'fall' | 'crash' | 'bowl' | 'out' | 'tell' | 'blow' | 'dodge' | 'hurt' | 'slip' | 'step'
    | 'full' | 'solo' | 'chord' | 'soloEnd' | 'wave' | 'clear' | 'won' | 'lost' | 'hole' // prettier-ignore
  x: number
  z: number
  // Beats from now until it is due, below 0 when it is late.
  ahead: number
  foe?: Foe
  n?: number
  exact?: boolean
  // How many ticks beside the beat, for a slip and for learning the delay.
  off?: number
}

// --- the evening --------------------------------------------------------------

// Two bars per line, `x` is a blow. The easy level keeps to the first line.
export interface Wave {
  sides: string
  beat: string[]
  // Bars without a blow at the start.
  calm: number
  // How many hits each of them takes. The first one is a teacher and lasts.
  hp: number
}
export const waves: Wave[] = [
  { sides: 'r', beat: ['...x...x'], calm: 1, hp: 11 },
  { sides: 'lr', beat: ['...x...x', '...x..x.'], calm: 0, hp: 6 },
  { sides: 'rlr', beat: ['...x..x.', '...x.x.x'], calm: 0, hp: 6 },
  { sides: 'lrlr', beat: ['..x..x.x', '...x..xx'], calm: 0, hp: 6 },
  { sides: 'lrlrlr', beat: ['..x..x.x', '.x.x..xx', '..x.x.xx'], calm: 1, hp: 6 },
]
export const guards = waves.reduce((n, w) => n + w.sides.length, 0)
const props = (): Prop[] => [{ x: 470, kind: 'coats' }, { x: 1090, kind: 'table' }, { x: 1690, kind: 'coats' }]

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

export interface Setup {
  level: 0 | 1 | 2
  // Starts with this wave, on this beat of the song.
  wave?: number
  beat?: number
  // Usual delay of the player's hands and speakers, in ticks.
  shift?: number
  seed?: number
  // What was reached before a defeat.
  past?: Brawl
}

export class Brawl {
  // The beat of the song that reaches the ear, a whole number right on it.
  beat: number
  t = 0
  shift: number
  readonly level: 0 | 1 | 2
  readonly hero: Hero = { x: 880, z: 0, face: 1, volume: 100, drive: 0, solo: -1, act: 'idle', kind: 0, since: 0, until: 0 }
  readonly foes: Foe[] = []
  readonly props: Prop[]
  readonly marks = new Map<number, Mark>()
  readonly halves = new Set<number>()
  // Beats on which a blow was announced, whether it comes or not.
  readonly promised = new Set<number>()
  wave: number
  // The beat on which the wave came in, or will come in.
  start: number
  fighting = false
  series = 0
  // The best series of throws and hits without a hole.
  flow = 0
  best = 0
  result?: 'won' | 'lost'
  // For the score: beats with an enemy in reach, and those she has answered.
  asked: number
  answered: number
  exacts: number
  hurts: number
  slips: number
  out: number
  solos: number
  private last = -99
  private rest = -1
  private peace = -1
  private owed = false
  private count: number
  private keys = 0
  private serial = 0
  private pending: { at: number; foe?: Foe; kind: number; dir: 1 | -1; exact: boolean; power: number }[] = []
  private events: BrawlEvent[] = []
  private readonly rand: () => number

  constructor(setup: Setup) {
    const { past } = setup
    this.level = setup.level
    this.wave = setup.wave ?? 0
    this.beat = setup.beat ?? 0
    this.count = Math.floor(this.beat)
    this.shift = setup.shift ?? 0
    this.start = Math.ceil((this.beat + (this.wave ? 3 : 7)) / 4) * 4
    this.rand = rng(setup.seed ?? 7 + this.wave)
    this.props = past ? past.props : props()
    this.asked = past?.asked ?? 0
    this.answered = past?.answered ?? 0
    this.exacts = past?.exacts ?? 0
    this.hurts = past?.hurts ?? 0
    this.slips = past?.slips ?? 0
    // Those who lay on the floor before a defeat stay there.
    this.out = waves.slice(0, this.wave).reduce((n, w) => n + w.sides.length, 0)
    this.solos = past?.solos ?? 0
    if (past) this.hero.x = clamp(past.hero.x, 500, room.width - 500)
  }

  drain() {
    const out = this.events
    this.events = []
    return out
  }
  private emit(type: BrawlEvent['type'], more: Partial<BrawlEvent> = {}) {
    this.events.push({ type, x: this.hero.x, z: this.hero.z, ahead: 0, ...more })
  }

  get percent() {
    return this.asked ? Math.round((100 * this.answered) / this.asked) : 0
  }
  // Like the three kinds of tape: 0 normal, 1 chrome, 2 metal.
  get rank(): 0 | 1 | 2 {
    return this.percent >= 92 && this.hurts <= 1 ? 2 : this.percent >= 75 && this.hurts <= 5 ? 1 : 0
  }
  // Is somebody about to strike on this beat?
  striker(beat: number) {
    return this.foes.find((f) => f.mood === 'tell' && f.due === beat)
  }
  // Whom the next hit is for. With the stick to one side only that side counts.
  prey(dir = 0): Foe | undefined {
    const { hero } = this
    const reach = (f: Foe) => Math.abs(f.x - hero.x) < LEAP && !['flung', 'down', 'gone'].includes(f.mood)
    const side = (f: Foe) => (f.x >= hero.x ? 1 : -1)
    const cost = (f: Foe) => Math.abs(f.x - hero.x) + (dir || side(f) === hero.face ? 0 : 130) - (f.mood === 'dizzy' ? 60 : 0) +
      // Who draws back his fist is a question for the other button.
      (f.mood === 'tell' && f.due! - this.beat > 0.5 ? 160 : 0)
    return this.foes.filter((f) => reach(f) && (!dir || side(f) === dir)).sort((a, b) => cost(a) - cost(b))[0]
  }

  tick(keys: number) {
    this.t++
    this.beat += 1 / beatTicks
    const press = keys & ~this.keys
    this.keys = keys
    const { hero } = this
    if (this.result) return this.fly()
    const dir = (keys & R ? 1 : 0) - (keys & L ? 1 : 0)
    if (press & SOLO) this.solo()
    if (press & B) this.dodge(dir)
    else if (press & A) this.attack(dir)
    this.walk(dir, (keys & D ? 1 : 0) - (keys & U ? 1 : 0))
    this.land()
    this.blows()
    this.fly()
    for (const f of this.foes) this.think(f)
    const now = Math.floor(this.beat)
    if (now > this.count) {
      this.count = now
      this.tock(now)
    }
    this.judge()
    if (hero.solo >= 0 && this.beat > hero.solo + 0.5) {
      hero.solo = -1
      this.emit('soloEnd')
    }
    if (hero.volume <= 0) {
      hero.volume = 0
      this.result = 'lost'
      this.set('lost', 99)
      this.emit('lost')
    }
  }

  // --- her side -----------------------------------------------------------------

  private set(act: Hero['act'], beats: number, kind = 0) {
    Object.assign(this.hero, { act, kind, since: this.beat, until: this.beat + beats })
  }
  // Ticks between the press and a beat, seen through the habits of the player.
  private off(beat: number) {
    return (this.beat - beat) * beatTicks - this.shift
  }
  private slip(off: number) {
    // She slides on the parquet until the next beat is over.
    this.rest = Math.round(this.beat) + (off > 0 ? 1 : 0) + (windows.hit[this.level] + this.shift) / beatTicks
    this.series = 0
    this.slips++
    this.set('slip', 0.7)
    const beat = Math.round(this.beat)
    if (!this.marks.has(beat)) this.marks.set(beat, 'off')
    this.emit('slip', { off })
  }

  private attack(dir: number) {
    const { hero, level } = this
    const beat = Math.round(this.beat - this.shift / beatTicks)
    const off = this.off(beat)
    if (hero.solo >= 0) return this.chord(beat, off)
    if (this.beat < this.rest) return
    const mark = this.marks.get(beat)
    const good = Math.abs(off) <= windows.hit[level]
    // Twice as fast, for those who can: the half beat after a good one.
    const half = Math.floor(this.beat - this.shift / beatTicks)
    const between = this.off(half + 0.5)
    const before = this.marks.get(half)
    if (Math.abs(between) <= windows.hit[level] * 0.62 && before && ['hit', 'exact', 'dodge', 'close'].includes(before) && !this.halves.has(half)) {
      const foe = this.prey(dir)
      if (!foe) return
      this.halves.add(half)
      this.leap(foe, half + 0.5, dir)
      this.set('hit', 0.42, 1 + (half % 2))
      this.pending.push({ at: Math.max(half + 0.5, this.beat + 2 / beatTicks), foe, kind: 0, dir: hero.face, exact: false, power: 0.5 })
      return this.emit('swing', { ahead: half + 0.5 - this.beat, n: 0, foe })
    }
    // A finger that bounces is no second press.
    if (mark && good && mark !== 'off') return Math.abs(off) > 3.5 || mark === 'hurt' ? undefined : this.slip(off)
    if (!good || mark) return this.slip(off)
    // The wrong answer: he strikes on this beat, and her arm is too late.
    if (this.striker(beat)) return
    const ahead = beat - this.beat
    const exact = Math.abs(off) <= windows.exact
    const foe = this.prey(dir)
    if (dir) hero.face = dir as 1 | -1
    if (!foe) {
      this.marks.set(beat, 'air')
      this.set('hit', 0.5, 1 + (beat % 2))
      return this.emit('air', { ahead, off })
    }
    this.marks.set(beat, exact ? 'exact' : 'hit')
    if (exact) this.exacts++
    // One silent beat does not end a series, a second one does.
    this.series = beat - this.last <= 2 ? this.series + 1 : 1
    this.last = beat
    // Whoever has drawn back his fist stands like a wall. The throw waits until
    // she has dodged him.
    if (this.series >= SERIES && foe.mood === 'tell') this.series = SERIES - 1
    const kind = this.series
    if (kind >= SERIES) this.series = 0
    this.leap(foe, beat, dir)
    this.set('hit', kind >= SERIES ? 0.8 : 0.55, kind)
    const way = (kind >= SERIES && dir ? dir : hero.face) as 1 | -1
    this.pending.push({ at: Math.max(beat, this.beat + 3 / beatTicks), foe, kind, dir: way, exact, power: 1 })
    hero.drive = Math.min(100, hero.drive + (exact ? 2 : 1.5))
    this.emit('swing', { ahead, n: kind, exact, off, foe })
  }
  // She flies to him and arrives on the beat, or right after a late press.
  private leap(foe: Foe, beat: number, dir: number) {
    const { hero } = this
    const side = dir || (foe.x >= hero.x ? 1 : -1)
    hero.face = side as 1 | -1
    const to = clamp(foe.x - side * NEAR, room.from, room.to)
    hero.dash = { from: hero.x, to, start: this.beat, end: Math.max(beat, this.beat + 3 / beatTicks) }
  }

  private dodge(dir: number) {
    const { hero, level } = this
    if (hero.solo >= 0) return
    const beat = Math.round(this.beat - this.shift / beatTicks)
    const off = this.off(beat)
    const foe = this.striker(beat)
    if (this.beat < this.rest && !(foe && level === 0)) return
    const mark = this.marks.get(beat)
    if (foe && Math.abs(off) <= windows.dodge[level] && (!mark || mark === 'off')) {
      const close = Math.abs(off) <= windows.close[level]
      this.marks.set(beat, close ? 'close' : 'dodge')
      if (close) this.exacts++
      this.last = beat
      this.rest = -1
      // Under his arm and behind his back.
      const side = foe.x >= hero.x ? 1 : -1
      const to = clamp(foe.x + side * NEAR, room.from, room.to)
      hero.dash = { from: hero.x, to, start: this.beat, end: Math.max(beat, this.beat) + 0.34 }
      hero.face = -side as 1 | -1
      this.set('dodge', 0.62)
      hero.drive = Math.min(100, hero.drive + (close ? 6 : 4))
      hero.volume = Math.min(100, hero.volume + (close ? 4 : 2))
      this.check()
      return this.emit('dodge', { ahead: beat - this.beat, exact: close, off, foe })
    }
    if (Math.abs(off) > windows.dodge[level] || mark) return mark && mark !== 'off' ? undefined : this.slip(off)
    // She has thrown him before he could strike. Who trusted the ring was right.
    if (this.promised.has(beat)) {
      this.marks.set(beat, 'dodge')
      this.last = beat
      this.set('dodge', 0.5)
      return this.emit('dodge', { ahead: beat - this.beat, off })
    }
    // Nobody strikes: a step aside. It costs the beat.
    this.marks.set(beat, 'step')
    const way = dir || -hero.face
    hero.dash = { from: hero.x, to: clamp(hero.x + way * 150, room.from, room.to), start: this.beat, end: this.beat + 0.4 }
    this.set('dodge', 0.5)
    this.emit('step', { ahead: beat - this.beat, off })
  }
  private full = false
  private check() {
    const now = this.hero.drive >= 100 && this.hero.solo < 0
    if (now && !this.full) this.emit('full')
    this.full = now
  }

  // Eight beats that are all hers: every chord hits everybody around.
  private solo() {
    const { hero } = this
    if (hero.drive < 100 || hero.solo >= 0) return
    hero.drive = 0
    this.full = false
    this.solos++
    const beat = Math.ceil(this.beat)
    hero.solo = beat + SOLO_BEATS - 1
    this.rest = -1
    for (const f of this.foes) if (f.mood === 'tell') Object.assign(f, { mood: 'dizzy', since: this.beat, until: beat + 1, due: undefined })
    this.set('chord', 0.6)
    this.emit('solo', { ahead: beat - this.beat, n: beat })
  }
  private chord(beat: number, off: number) {
    if (this.marks.has(beat) || beat > this.hero.solo) return
    if (Math.abs(off) > windows.hit[this.level] + 1) {
      this.marks.set(beat, 'off')
      return this.emit('slip', { off })
    }
    this.marks.set(beat, 'chord')
    this.set('chord', 0.7)
    const at = Math.max(beat, this.beat + 2 / beatTicks)
    for (const f of this.foes)
      if (Math.abs(f.x - this.hero.x) < 620 && !['down', 'gone', 'flung'].includes(f.mood))
        this.pending.push({ at, foe: f, kind: 9, dir: f.x >= this.hero.x ? 1 : -1, exact: true, power: 1.5 })
    this.emit('chord', { ahead: beat - this.beat, n: beat, off })
  }

  private walk(dir: number, deep: number) {
    const { hero } = this
    if (hero.dash) {
      const { from, to, start, end } = hero.dash
      const u = clamp((this.beat - start) / Math.max(0.001, end - start), 0, 1)
      hero.x = from + (to - from) * (1 - (1 - u) ** 2)
      if (u >= 1) hero.dash = undefined
      return
    }
    if (this.beat < hero.until && ['hurt', 'slip'].includes(hero.act)) {
      // Felt on parquet.
      hero.x = clamp(hero.x - hero.face * (hero.act === 'slip' ? -1.6 : 1.2) * (1 - (this.beat - hero.since) / (hero.until - hero.since)), room.from, room.to)
      return
    }
    const busy = this.beat < hero.until && hero.act !== 'run'
    if (busy) return
    if (dir || deep) {
      if (hero.act !== 'run') this.set('run', 99)
      hero.x = clamp(hero.x + dir * 5.4, room.from, room.to)
      hero.z = clamp(hero.z + deep * 0.036, -1, 1)
      if (dir) hero.face = dir as 1 | -1
    } else if (hero.act !== 'idle') this.set('idle', 99)
  }

  // Her hits arrive.
  private land() {
    const due = this.pending.filter((p) => this.beat >= p.at)
    if (!due.length) return
    this.pending = this.pending.filter((p) => this.beat < p.at)
    for (const p of due) {
      const f = p.foe!
      if (['down', 'gone', 'flung'].includes(f.mood)) continue
      const throws = p.kind >= SERIES
      const power = (throws && p.kind !== 9 ? 2 : p.power) * (f.mood === 'dizzy' ? 1.5 : 1)
      f.hp -= power
      if (f.mood === 'tell' && p.kind !== 9) f.hp = Math.max(0.5, f.hp)
      f.face = -p.dir as 1 | -1
      this.emit('land', { x: f.x, z: f.z, n: p.kind, foe: f, exact: p.exact })
      if (throws) {
        if (p.kind !== 9) this.hero.volume = Math.min(100, this.hero.volume + 3)
        this.fling(f, p.dir, p.kind === 9 ? 330 : 520, 1, p.kind !== 9)
      } else if (f.hp <= 0) this.fling(f, p.dir, 210, 1, false)
      else {
        f.x = clamp(f.x + p.dir * 16, 40, room.width - 40)
        // Whoever has drawn back his fist does not let go of it.
        if (f.mood !== 'tell') Object.assign(f, { mood: 'hurt', since: this.beat, until: Math.floor(this.beat) + 1.1 })
      }
    }
    this.check()
  }

  // --- their side -----------------------------------------------------------------

  private fling(f: Foe, dir: 1 | -1, far: number, beats: number, thrown: boolean) {
    // They come down on a beat, too.
    const until = Math.round(this.beat) + beats
    Object.assign(f, {
      mood: 'flung', since: this.beat, until, due: undefined, from: f.x, to: clamp(f.x + dir * far, 30, room.width - 30), high: thrown ? 170 : 90, thrown, face: -dir, met: new Set([f.id]),
    }) // prettier-ignore
    if (thrown) this.emit('throw', { x: f.x, z: f.z, foe: f, ahead: until - this.beat })
  }
  private fly() {
    for (const f of this.foes) {
      if (f.mood !== 'flung') continue
      const u = clamp((this.beat - f.since) / Math.max(0.1, f.until - f.since), 0, 1)
      f.x = f.from + (f.to - f.from) * u
      const way = f.to > f.from ? 1 : -1
      if (f.thrown) {
        for (const o of this.foes) {
          if (f.met.has(o.id) || Math.abs(o.x - f.x) > 62 || ['flung', 'down', 'gone'].includes(o.mood)) continue
          f.met.add(o.id)
          o.hp -= 2
          this.emit('bowl', { x: o.x, z: o.z, foe: o, n: f.met.size - 1 })
          this.fling(o, way, 190, 1, false)
          o.met = f.met
        }
        const prop = this.props.find((p) => p.broken === undefined && Math.abs(p.x - f.x) < 60)
        if (prop) {
          prop.broken = this.beat
          f.hp -= 2
          this.hero.volume = Math.min(100, this.hero.volume + 5)
          this.emit('crash', { x: prop.x, z: f.z, foe: f })
        }
      }
      if (u < 1) continue
      const gone = f.hp <= 0
      Object.assign(f, { mood: gone ? 'gone' : 'down', since: this.beat, until: Math.round(this.beat) + 2 })
      this.emit('fall', { x: f.x, z: f.z, foe: f })
      if (gone) {
        this.out++
        this.emit('out', { x: f.x, z: f.z, foe: f, n: this.out })
      }
    }
  }

  private think(f: Foe) {
    const { hero } = this
    if (['flung', 'gone'].includes(f.mood)) return
    if (['hurt', 'dizzy', 'down', 'blow'].includes(f.mood)) {
      if (this.beat >= f.until) Object.assign(f, { mood: 'idle', since: this.beat })
      return
    }
    f.face = hero.x >= f.x ? 1 : -1
    const side = f.x >= hero.x ? 1 : -1
    // The nearest two on each side stand in front, the others wait behind them.
    const rank = this.foes.filter(
      (o) => o !== f && !['flung', 'gone', 'down'].includes(o.mood) && (o.x >= hero.x ? 1 : -1) === side && Math.abs(o.x - hero.x) < Math.abs(f.x - hero.x)
    ).length
    const tell = f.mood === 'tell'
    const goal = clamp(hero.x + side * (tell ? 128 : 150 + rank * 96), 40, room.width - 40)
    const most = tell ? 8 : f.mood === 'come' ? 7 : 3.1
    const way = goal - f.x
    f.x += clamp(way, -most, most)
    const deep = tell ? hero.z : clamp(hero.z + [0.1, -0.7, 0.75, -0.3][(rank + f.id) % 4], -1, 1)
    f.z += clamp(deep - f.z, -0.03, 0.03)
    if (f.mood === 'come' && Math.abs(way) < 20) Object.assign(f, { mood: 'idle', since: this.beat })
  }

  // The blows of this moment: the arm comes down on the beat, and whether it has
  // hit is decided when it is too late for a dodge.
  private blows() {
    const { hero, level } = this
    for (const f of this.foes) {
      if (f.mood !== 'tell' || f.due === undefined) continue
      const mark = this.marks.get(f.due)
      const saved = mark === 'dodge' || mark === 'close'
      if (saved && this.beat >= f.due) {
        // He hits the air, and after a close one he does not know where she is.
        this.emit('blow', { x: f.x, z: f.z, foe: f })
        const lost = mark === 'close'
        Object.assign(f, { mood: lost ? 'dizzy' : 'blow', since: this.beat, until: f.due + (lost ? 2.1 : 0.9), struck: f.due, due: undefined })
        continue
      }
      if (this.off(f.due) <= windows.dodge[level]) continue
      this.emit('blow', { x: f.x, z: f.z, foe: f })
      const due = f.due
      Object.assign(f, { mood: 'blow', since: this.beat, until: due + 0.9, struck: due, due: undefined })
      if (hero.solo >= 0 || Math.abs(f.x - hero.x) > 250) continue
      this.marks.set(due, 'hurt')
      this.hurts++
      this.series = 0
      this.flow = 0
      // The quieter it is, the less a blow takes: the last bars are a fight.
      hero.volume -= (hero.volume > 50 ? HURT.loud : HURT.quiet)[level]
      // After a hit nobody strikes for a while. Whoever is good never needs it.
      this.peace = due + PEACE[level]
      hero.dash = undefined
      hero.face = f.x >= hero.x ? 1 : -1
      this.set('hurt', 0.62)
      this.pending = this.pending.filter((p) => p.at < this.beat)
      this.emit('hurt', { foe: f })
    }
  }

  // A new beat: who strikes in two beats, and does the next wave come in?
  private tock(now: number) {
    const { hero } = this
    if (!this.fighting) {
      if (now < this.start) return
      this.fighting = true
      const { sides, hp } = waves[this.wave]
      for (const [i, s] of [...sides].entries()) {
        const side = s === 'r' ? 1 : -1
        const far = 720 + Math.floor(i / 2) * 150
        this.foes.push({
          id: ++this.serial, x: clamp(hero.x + side * far, -140, room.width + 140), z: (this.rand() - 0.5) * 1.4, face: -side as 1 | -1, hp, mood: 'come',
          since: this.beat, until: 0, struck: -9 - i, from: 0, to: 0, high: 0, thrown: false, met: new Set(),
        }) // prettier-ignore
      }
      return this.emit('wave', { n: this.wave })
    }
    const alive = this.foes.filter((f) => f.mood !== 'gone')
    if (!alive.length) {
      this.fighting = false
      this.owed = false
      this.emit('clear', { n: this.wave })
      if (++this.wave >= waves.length) {
        this.result = 'won'
        this.set('win', 99)
        return this.emit('won')
      }
      hero.volume = Math.min(100, hero.volume + 12)
      this.start = Math.ceil((now + 2) / 4) * 4
      return
    }
    if (hero.solo >= now + TELL || now + TELL < this.peace) return
    const { beat, calm } = waves[this.wave]
    const at = now + TELL - this.start
    if (at < calm * 4) return
    const lines = this.level ? beat : beat.slice(0, 1)
    const line = lines[Math.floor((at - calm * 4) / 8) % lines.length]
    if (line[at % 8] !== 'x' && !this.owed) return
    const ready = alive.filter((f) => ['idle', 'hurt'].includes(f.mood) && Math.abs(f.x - hero.x) < 380)
    const f = ready.sort((a, b) => a.struck - b.struck || Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0]
    // Everybody lies on the floor: the blow comes as soon as one of them stands.
    this.owed = !f
    if (!f) return
    Object.assign(f, { mood: 'tell', since: this.beat, due: now + TELL })
    this.promised.add(now + TELL)
    this.emit('tell', { x: f.x, z: f.z, foe: f, ahead: now + TELL - this.beat })
  }

  // A beat is over: was it answered?
  private judged = -1
  private judge() {
    const beat = Math.floor(this.beat - (windows.dodge[this.level] + this.shift + 1) / beatTicks)
    if (beat <= this.judged) return
    this.judged = beat
    const mark = this.marks.get(beat)
    const good = mark && ['hit', 'exact', 'dodge', 'close', 'chord'].includes(mark)
    if (good) this.best = Math.max(this.best, ++this.flow)
    else if (mark !== 'air') this.flow = 0
    // Only beats on which there was somebody to answer.
    if (!this.fighting || beat < this.start + 4 || !(good || mark === 'hurt' || mark === 'off' || this.prey())) return
    this.asked++
    if (good) this.answered++
    else this.emit('hole', { n: beat })
    for (const key of this.marks.keys()) if (key < beat - 12) this.marks.delete(key)
  }
}
