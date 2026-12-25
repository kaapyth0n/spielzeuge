import { A, B, D, rng } from './road/types'
import { SOLO } from './ride'

// Under the bridge: a beat runner in five stages, seen from the side. The bike
// rides by itself. Every obstacle has a cue, and every cue stands on the grid
// of the song: the moment to press is the beat, not the obstacle. A press in
// time plays a note of the melody. Whatever else can be heard stands on the grid
// as well: she lands on the next beat, an enemy bursts on the beat, the notes
// above a ramp are sixteenths.
//
// The song never stops and never changes its tempo. After a slip the picture
// runs back while the beat goes on, and she lands on a whole beat. There the
// song jumps to the same place, see `leap` in sound.ts. The solo runs a whole
// number of bars ahead, and the song follows with the same kind of jump.
export const BPM = 106.22
export const beatTicks = 3600 / BPM
export const speed = 12.9
export const beatPx = beatTicks * speed

export type Move = 'jump' | 'gap' | 'kick' | 'slide' | 'ramp' | 'rail' | 'off'
export type Kind = 'barrel' | 'cars' | 'mine' | 'fence' | 'pipe' | 'hook' | 'biker' | 'drone' | 'eye' | 'note' | 'ramp'
export interface Item {
  kind: Kind
  x: number
  y: number
  live: boolean
  // Ticks since it was hit.
  gone: number
  cue?: Cue
}
export interface Cue {
  move: Move
  button: number
  // Beats from the start of the level, and the same place in pixels.
  beat: number
  x: number
  stage: number
  // MIDI number of its note in the melody.
  note: number
  state: 'ahead' | 'hit' | 'missed' | 'swept'
  // How many ticks too early (below 0) or too late it was pressed.
  off: number
  item?: Item
  // The ramp before a long gap: without B she does not get across.
  far?: boolean
  // A rail belongs to two cues, getting on and hopping off.
  mate?: Cue
}
export interface Deck {
  from: number
  to: number
  steel: boolean
  // Falls into the water shortly after the wheels touch it.
  loose: boolean
  touched: number
}
export interface SideEvent {
  type:
    | 'jump' | 'land' | 'kick' | 'slide' | 'hit' | 'stray' | 'sweep' | 'kill' | 'smash' | 'hurt' | 'splash' | 'note' | 'full'
    | 'solo' | 'soloEnd' | 'leap' | 'down' | 'ramp' | 'boost' | 'grind' | 'off' | 'say' | 'check' | 'rewind' | 'stage' | 'done' // prettier-ignore
  x: number
  y: number
  id?: string
  // The cue behind a note, and whether the press was right on the beat.
  cue?: Cue
  exact?: boolean
  // Beat, stage or combo. For a stray press: how many ticks it was off its
  // cue, below 0 when it came too early.
  n?: number
  // For a jump of the song: it happens on this beat and goes on at beat `n`.
  at?: number
}

// --- the map ----------------------------------------------------------------

// Two letters per beat, 32 per part, one part is four bars. The last two beats
// of a part stay empty: that is where the tape starts again after a slip.
//   jump   b barrels, m mine, c cars, f fence, g gap in the road
//   kick   k biker, d drone, e drone high up, to be hit during a jump
//   slide  p hanging pipe, h hook of a crane
//   ramp   r flies over the gap by itself, R only with B
//   rail   [ jump on and hold B, ] let go; between them - and pipes
// A part is a rhythm of two bars and the same rhythm again with another end,
// like a line of a song: whoever has heard the first half knows the second.
// Beats 31, 151, 183, 255 and 287 of the song have no drum, so no cue stands there.
const stages: { map: string[]; tune: string; loose?: boolean }[] = [
  {
    map: ['____b___b_b_b___b___b___b_b_____', 'g___b___m_m_g___g___b___m_m_____', 'b__b__b_g_m_c___b__b__b_g_g_____'],
    tune: 'aaaaeeeeggeecceeaaaaeeeeddccaaaa',
  },
  {
    map: ['____k___k_k_k___k___k___kkk_____', 'f_k_f_k_d_d_f___f_k_f_k_kkf_____', 'f__k__k_fe__f___f__k__k_fe______'],
    tune: 'eeeeggggAAggeeggeeeeggggddccaaaa',
  },
  {
    map: ['____p___p_p_p___p___p___h_h_____', 'p_b_p_b_h_k_h___p_b_p_b_kkp_____', 'p__b__k_fep_g___p__b__k_fep_____'],
    tune: 'aacceeccggeeddccaacceeccddbbaaaa',
  },
  {
    map: [
      '____r___r_______R___b___R_______',
      'k_d_b___R_______k_d_b___R_______',
      'g_g_R___ddf_____g_g_R___ddf_____',
      'b__b__R___k_p_b_b__b__R___k_____',
    ],
    tune: 'aaeeAAeeggeeddeeaaeeAACCAAggeeaa',
    loose: true,
  },
  {
    map: [
      '____[---]___[---]___[-]_[-]_____',
      '[---]_k_[-]_b_b_[---]_k_[-]_____',
      '[--p--]_b_k_b___[--h--]_R_______',
      'b_k_p_b_[-]_b___b_k_p_b_[-]_____',
      'fek_b___[-h-]_k_fek_b___R_______',
    ],
    tune: 'AAAAggggeeggAAggCCCCAAAAggeeAAAA',
  },
]
const LETTERS: Record<string, [Move, Kind?]> = {
  b: ['jump', 'barrel'], m: ['jump', 'mine'], c: ['jump', 'cars'], f: ['jump', 'fence'], g: ['gap'],
  k: ['kick', 'biker'], d: ['kick', 'drone'], e: ['kick', 'eye'], p: ['slide', 'pipe'], h: ['slide', 'hook'],
  r: ['ramp', 'ramp'], R: ['ramp', 'ramp'], '[': ['rail'], ']': ['off'],
} // prettier-ignore
const BUTTON: Record<Move, number> = { jump: B, gap: B, kick: A, slide: D, ramp: B, rail: B, off: B }
// The song rests on A with a major third and a low second.
const TUNE: Record<string, number> = { a: 69, b: 70, c: 73, d: 74, e: 76, g: 79, A: 81, B: 82, C: 85, D: 86, E: 88 }
export const PART = 16
// The first beat of every stage, and the end of the last one.
export const starts = stages.reduce((all, s) => [...all, all.at(-1)! + s.map.length * PART], [0])
export const finish = starts.at(-1)! + 4
export const stageAt = (beat: number) => Math.max(0, starts.findLastIndex((at, i) => beat >= at && i < stages.length))
// The song plays at least so many beats before the first cue after a slip.
export const LEAD = 2
// The way back takes a beat or two, until the next whole beat of the song.
export const BACK = 1

// Everything below counts in ticks after the cue.
const SPOT: Partial<Record<Kind, number>> = { barrel: 14.7, mine: 14.7, cars: 14.7, fence: 14.7, pipe: 16, hook: 16, biker: 8, drone: 8, eye: 8 }
const TOUCH: Record<Move, number> = { jump: 10.2, gap: 5.5, kick: 6, slide: 7, ramp: 99, rail: 5.5, off: 5.5 }
export const GAP = [5.5, 24]
// She is on the rail half a beat after the cue. A jump lands on the next beat.
export const RAIL = { on: 13, off: 5.5, road: 19.5, high: 46, arrive: 16.9, land: 32 }
const JUMP = { up: 14.4, land: 32 }
const RAMP = { up: 13.8, more: 3.8, pull: 0.55, from: 40, edge: 4.6, short: 44, long: 58 }
const SLIDE = 26
// Height above the road so many ticks after the ramp, with B.
const flight = (t: number) => RAMP.from + (RAMP.up + RAMP.more) * t - (RAMP.pull * t * t) / 2
const notesOnRamp = 6
// The solo speeds up over this part of its time and slows down over the last one.
const EDGE = 0.16
// By difficulty: how early and how late a press still counts, what a slip and
// a needless press cost, how much a hit gives.
export const reach = [
  [11, 11],
  [7.5, 5.9],
  [5, 4.5],
] as const
const COST = [14, 14, 20]
const NOISE = [4, 3, 4]
const GAIN = [4, 4, 3]
// A press this close to a cue was meant for it.
const NEAR = 17
// Some hands, headphones and screens are always a little late. The windows may
// move that far with them, in ticks.
export const SHIFT = 3.6
export const EXACT = 2.5

function chart() {
  const cues: Cue[] = []
  for (const [stage, { map, tune }] of stages.entries())
    for (const [part, row] of map.entries()) {
      let open: Cue | undefined
      for (const [i, c] of [...row].entries()) {
        const known = LETTERS[c]
        if (!known) continue
        const beat = starts[stage] + part * PART + i / 2
        const cue: Cue = { move: known[0], button: BUTTON[known[0]], beat, x: beat * beatPx, stage, note: TUNE[tune[i]], state: 'ahead', off: 0 }
        if (c === 'R') cue.far = true
        if (c === '[') open = cue
        if (c === ']' && open) {
          cue.mate = open
          open.mate = cue
          open = undefined
        }
        if (known[1]) {
          const high = cue.move === 'slide' ? 104 + (open ? RAIL.high : 0) : known[1] === 'drone' ? 46 : known[1] === 'eye' ? 78 : 0
          cue.item = { kind: known[1], x: cue.x + (SPOT[known[1]] ?? 0) * speed, y: high, live: true, gone: 0, cue }
        }
        cues.push(cue)
      }
    }
  return cues
}

// Where the tape can start again. Easy: every two bars, unless she would be in
// the air there. Normal: every part. Hard: every other part of a stage.
export function marksOf(level: 0 | 1 | 2) {
  const marks: number[] = []
  const cues = chart()
  for (const [s, { map }] of stages.entries())
    for (let part = 0; part < map.length; part++) {
      const at = starts[s] + part * PART
      if (level < 2 || part % 2 === 0) marks.push(at)
      const half = at + PART / 2
      const busy = cues.some((c) => c.beat < half && ((c.mate && c.mate.beat > half - LEAD - 2) || (c.move === 'ramp' && c.beat > half - LEAD - 3)))
      if (!level && !busy) marks.push(half)
    }
  return marks
}

const radio: [number, string][] = [
  [starts[0] + 2, 'l2-01'],
  [starts[1], 'l2-04'],
  [starts[2], 'l2-05'],
  [starts[3], 'l2-06'],
  [starts[4], 'l2-03'],
  // The song bursts out one last time.
  [starts[4] + 3 * PART, 'l2-02'],
]

// --- the rider --------------------------------------------------------------

export class Side {
  readonly items: Item[] = []
  readonly decks: Deck[] = []
  readonly cues = chart()
  readonly marks: number[]
  readonly level: 0 | 1 | 2
  // Ticks of the song, not of the clock: a rewind takes them back.
  t = 0
  // Ticks since the start.
  clock = 0
  x = 0
  y = 0
  vy = 0
  ground = true
  kick = 0
  slide = 0
  // The rail she stands on.
  rail?: Cue
  volume: number
  drive = 0
  solo = 0
  // Road made of light: after a solo and before a mark nothing can happen.
  glow = 0
  safe = 0
  hit = 0
  combo = 0
  exacts = 0
  slips = 0
  // Slips per stage.
  readonly tries = stages.map(() => 0)
  // The tape runs back for so many more ticks.
  back = 0
  mark: number
  stage: number
  result?: 'won' | 'lost'
  // How late this player usually is.
  shift = 0
  // How long the way back is altogether, in ticks.
  way = 0
  private from = 0
  private to = 0
  private start = 0
  private pull = 0.98
  // The rail she is flying to, and what is left of the way.
  private aim?: { cue: Cue; left: number }
  private loosely = 0
  private armed = false
  private launched?: Cue
  private old = 0
  private next = 0
  private events: SideEvent[] = []
  private readonly end: number
  private readonly long: number
  // Beats that the solo gains on the song.
  private readonly gain: number

  // `until` is the last stage of a short ride. After a defeat `past` brings along
  // what was already played before the mark.
  constructor(level: 0 | 1 | 2, options: { mark?: number; until?: number; volume?: number; longSolo?: boolean; past?: Side; shift?: number } = {}) {
    this.level = level
    this.marks = marksOf(level)
    this.mark = this.marks.findLast((m) => m <= (options.mark ?? 0)) ?? 0
    this.end = options.until === undefined ? finish : starts[options.until + 1]
    this.volume = options.volume ?? 100
    this.long = options.longSolo ? 480 : 360
    this.gain = options.longSolo ? 12 : 8
    this.shift = Math.max(-SHIFT, Math.min(SHIFT, options.shift ?? 0))
    this.build()
    this.stage = stageAt(this.mark)
    for (const [i, c] of options.past?.cues.entries() ?? []) if (c.beat < this.mark) this.cues[i].state = c.state
    for (const [i, n] of options.past?.tries.entries() ?? []) if (i <= this.stage) this.tries[i] = n
    this.land()
  }
  private build() {
    let from = -40 * beatPx
    const rand = rng(89)
    // The road from `from` to `to`. On the bridge it is made of loose plates.
    const lay = (to: number, next: number) => {
      const cuts = [from]
      for (const [s, { loose }] of stages.entries())
        if (loose) for (let b = starts[s]; b <= starts[s + 1]; b++) if ((b - 0.3) * beatPx > from + 150 && (b - 0.3) * beatPx < to - 150) cuts.push((b - 0.3) * beatPx)
      cuts.push(to)
      for (let i = 1; i < cuts.length; i++) {
        const beat = (cuts[i - 1] + cuts[i]) / 2 / beatPx
        const loose = !!stages[stageAt(beat)].loose && beat < finish
        this.decks.push({ from: cuts[i - 1] + (i > 1 ? 6 : 0), to: cuts[i], steel: loose || rand() < 0.35, loose, touched: 0 })
      }
      from = next
    }
    for (const c of this.cues) {
      if (c.item) this.items.push(c.item)
      if (c.move === 'gap') lay(c.x + GAP[0] * speed, c.x + GAP[1] * speed)
      else if (c.move === 'rail') lay(c.x + GAP[0] * speed, c.mate!.x + RAIL.road * speed)
      else if (c.move === 'ramp') {
        lay(c.x + RAMP.edge * speed, c.x + (c.far ? RAMP.long : RAMP.short) * speed)
        // On the way of a rider who pressed B. Without it she passes below most of them.
        for (let k = 2; k < 2 + notesOnRamp; k++)
          this.items.push({ kind: 'note', x: c.x + (k * beatPx) / 4, y: flight((k * beatTicks) / 4) + 50, live: true, gone: 0, cue: c })
      }
    }
    lay((finish + 40) * beatPx, 0)
    this.items.sort((a, b) => a.x - b.x)
  }

  // --- what the picture and the sound ask ---

  get beat() {
    return this.x / beatPx
  }
  // Is she on a rail, or about to land on it?
  get holding() {
    return !!(this.rail || this.aim)
  }
  // Where the song should be, in beats of its file. Below 0 the song is still
  // somewhere else, on the same beat of a bar.
  get songBeat() {
    return this.t / beatTicks
  }
  // Times the usual speed. The solo speeds up and slows down softly.
  get pace() {
    if (this.back) return 0
    if (!this.solo) return 1
    const u = 1 - this.solo / this.long
    return 1 + ((this.gain * beatTicks) / this.long) * (Math.min(1, u / EDGE, (1 - u) / EDGE) / (1 - EDGE))
  }
  get progress() {
    return Math.max(0, Math.min(1, this.beat / finish))
  }
  // Ticks until a cue, below 0 once it is over.
  left(c: Cue) {
    return (c.x - this.x) / (speed * Math.max(1, this.pace))
  }
  // The cue the player has to answer next.
  get ahead() {
    for (let i = this.next; i < this.cues.length; i++) {
      const c = this.cues[i]
      if (c.state === 'ahead' && this.left(c) > -this.late) return c
    }
    return undefined
  }
  // How many ticks after a cue a press still counts.
  private get late() {
    return reach[this.level][1] + this.shift
  }
  // Notes of a stage: played and in total. A slip counts like one more note
  // that was missed, so only a clean ride makes 100 percent.
  score(stage: number) {
    const all = this.cues.filter((c) => c.stage === stage)
    const got = all.filter((c) => c.state === 'hit' || c.state === 'swept').length
    const slips = this.tries[stage]
    return { got, of: all.length, slips, percent: Math.floor((100 * got) / (all.length + slips)) }
  }
  deckAt(x: number) {
    return this.decks.find((d) => x > d.from && x < d.to)
  }
  // Where a moving thing is right now. It meets the bike exactly on its spot.
  place(o: Item) {
    const far = Math.max(0, o.x - this.x)
    if (o.kind === 'biker' && o.live) return o.x + far * 0.75
    if ((o.kind === 'drone' || o.kind === 'eye') && o.live) return o.x + far * 0.3
    return o.x
  }
  drain() {
    const out = this.events
    this.events = []
    return out
  }
  private emit(type: SideEvent['type'], more: Partial<SideEvent> = {}) {
    this.events.push({ type, x: this.x, y: this.y, ...more })
  }

  // --- the rules ---

  // Starts, or starts again, a little before the mark.
  private land(at = Math.max(0, this.mark - LEAD)) {
    this.x = at * beatPx
    this.t = at * beatTicks
    this.y = this.vy = this.kick = this.slide = this.hit = this.solo = this.next = 0
    this.ground = true
    this.rail = this.aim = this.launched = undefined
    this.armed = false
    this.safe = 0
    for (const c of this.cues) {
      if (c.beat >= this.mark) c.state = 'ahead'
      else if (c.state === 'ahead') c.state = 'missed'
    }
    for (const o of this.items) {
      o.live = (o.cue?.beat ?? o.x / beatPx) >= this.mark
      o.gone = o.live ? 0 : 999
    }
    for (const d of this.decks) d.touched = 0
    // Nothing in the way until the mark, not even a gap.
    this.glow = Math.max(0, (this.mark - at) * beatTicks - 8)
  }
  private lane(ticks: number) {
    const u = ticks / this.long
    const way = u < EDGE ? (u * u) / (2 * EDGE) : u < 1 - EDGE ? u - EDGE / 2 : 1 - EDGE - (1 - u) ** 2 / (2 * EDGE)
    return this.start + ticks * speed + (this.gain * beatPx * way) / (1 - EDGE)
  }
  private praise(drive: number, volume: number) {
    const before = this.drive
    if (!this.solo) this.drive = Math.min(100, this.drive + drive)
    this.volume = Math.min(100, this.volume + volume)
    if (before < 100 && this.drive >= 100) this.emit('full')
  }
  private quieter(by: number) {
    this.volume = Math.max(0, this.volume - by)
    if (this.volume) return false
    this.result = 'lost'
    this.emit('down')
    return true
  }
  // Something went wrong. On the easy level a blow only costs volume. The
  // water, and every slip on the other levels, takes the tape back.
  private fail(water: boolean) {
    if (this.solo || this.glow) return
    if (this.safe && !water) return
    this.slips++
    this.tries[this.stage]++
    this.combo = 0
    this.hit = 34
    this.emit(water ? 'splash' : 'hurt')
    if (this.quieter(COST[this.level])) return
    if (!this.level && !water) {
      this.safe = 40
      return
    }
    this.drive = Math.max(0, this.drive - 25)
    // The song goes on. She is back on a whole beat of it, and the mark comes
    // on the first or third beat of a bar, as always.
    const now = this.songBeat
    const down = Math.ceil(now + BACK)
    const cue = 2 * Math.ceil((down + LEAD) / 2)
    this.from = this.x
    this.to = this.mark - (cue - down)
    this.back = this.way = Math.round((down - now) * beatTicks)
    this.emit('rewind', { n: this.to, at: down })
  }
  private leap(y: number, ticks: number) {
    // The arc always comes down on the same beat, a little early or late press
    // only makes it longer or shorter.
    this.vy = JUMP.up
    this.pull = (2 * (this.y + JUMP.up * ticks - y)) / ticks ** 2
    this.ground = false
    this.slide = 0
    this.rail = undefined
    this.launched = undefined
    this.emit('jump')
  }

  // A button went down, or B went up on a rail.
  private press(button: number, up = false) {
    if (this.solo) return
    const [early, late] = reach[this.level].map((n, i) => (i ? n + this.shift : n - this.shift))
    let cue: Cue | undefined,
      off = NEAR
    for (let i = this.next; i < this.cues.length; i++) {
      const c = this.cues[i]
      const d = (this.x - c.x) / speed
      if (d < -beatTicks) break
      if (c.state !== 'ahead' || c.button !== button || up !== (c.move === 'off') || Math.abs(d) >= Math.abs(off)) continue
      cue = c
      off = d
      // Of two quick beats the older one comes first, even if the next is closer.
      if (d >= -early && d <= late) break
    }
    if (cue && off >= -early && off <= late) return this.play(cue, off)
    if (up) return this.drop(cue)
    // Back on the rail after a tap.
    if (button === B && this.rail) return
    // Not in time. Close to a cue it was meant for it, and that note is gone.
    const near = cue ?? this.cues.find((c, i) => i >= this.next && c.state === 'ahead' && Math.abs(c.x - this.x) < beatPx)
    if (cue && this.level) cue.state = 'missed'
    if (near && !this.glow) {
      this.combo = 0
      this.emit('stray', { cue, n: cue && off })
      if (this.quieter(NOISE[this.level])) return
    }
    // The move comes anyway, but a hasty one is too short to help.
    if (button === A && !this.kick) this.kick = 8
    if (button === D && this.ground && !this.slide) this.slide = 12
    if (button === B && this.ground && !this.rail) {
      this.leap(0, JUMP.land)
      if (cue) {
        this.vy = 8.5
        this.pull = 0.98
      }
    }
  }
  private play(c: Cue, off: number) {
    c.state = 'hit'
    c.off = off
    const exact = Math.abs(off - this.shift) <= EXACT
    this.combo++
    if (exact) this.exacts++
    this.praise(exact ? 8 : 6, GAIN[this.level] + (exact ? 1 : 0))
    this.emit('hit', { cue: c, exact, n: this.combo })
    if (c.move === 'jump' || c.move === 'gap') this.leap(0, JUMP.land - off)
    else if (c.move === 'rail') {
      this.leap(RAIL.high, RAIL.arrive - off)
      this.aim = { cue: c, left: Math.round(RAIL.arrive - off) }
    } else if (c.move === 'off') {
      const t = RAIL.land - off
      this.leap(0, t)
      this.pull = 0.98
      this.vy = (0.49 * t * t - this.y) / t
      this.emit('off')
    } else if (c.move === 'kick') {
      this.kick = 16
      this.emit('kick')
    } else if (c.move === 'slide') {
      this.slide = SLIDE - off
      this.emit('slide')
    } else if (c.move === 'ramp') {
      if (this.launched === c) this.boost()
      else this.armed = true
    }
  }
  private boost() {
    this.armed = false
    this.vy += RAMP.more
    this.emit('boost')
  }
  // Let go too early. The easy level holds her on the rail.
  private drop(cue?: Cue) {
    if (!this.rail) return
    const off = this.rail.mate!
    if (cue ?? off) off.state = 'missed'
    this.combo = 0
    this.emit('stray')
    if (!this.level) return
    this.rail = undefined
    this.ground = false
    this.vy = -1
    this.pull = 0.98
  }

  tick(keys: number) {
    if (this.result) return
    const press = keys & ~this.old,
      release = this.old & ~keys
    this.old = keys
    this.clock++
    if (this.hit) this.hit--
    if (this.back) {
      this.back--
      // The song does not wait.
      this.t++
      // A moment of shock, then the whole way back.
      const gone = this.way - this.back
      if (gone > 9) {
        const k = (gone - 9) / (this.way - 9)
        this.x = this.from + (this.to * beatPx - this.from) * k * k * (3 - 2 * k)
        this.y *= 0.86
      } else if (this.y > 0) this.y = Math.max(0, this.y - 3)
      if (!this.back) this.land(this.to)
      return
    }
    this.t++
    const was = this.beat
    this.x = this.solo > 1 ? this.lane(this.long - this.solo + 1) : this.x + speed
    this.travel(was)
    if (this.result) return
    if (this.safe) this.safe--
    if (this.kick) this.kick--
    if (this.slide) this.slide = Math.max(0, this.slide - 1)
    if (this.drive >= 100 && !this.solo && press & SOLO) {
      this.solo = this.long
      this.start = this.x
      this.rail = this.aim = this.launched = undefined
      this.emit('solo')
    } else if (this.solo) {
      this.solo--
      this.drive = (100 * this.solo) / this.long
      if (!this.solo) {
        this.glow = Math.round(beatTicks * 1.5)
        this.emit('soloEnd')
        // The song catches up on its next beat.
        const at = Math.ceil(this.songBeat + 0.2)
        this.emit('leap', { at, n: at + this.gain })
        this.t += this.gain * beatTicks
      }
    } else if (this.glow) {
      // The track of light holds until there is road below again.
      if (this.glow > 1 || (this.deckAt(this.x)?.to ?? 0) > this.x + 8 * speed) this.glow = Math.max(0, this.glow - 1)
    }
    for (const button of [B, A, D]) if (press & button && !this.result && !this.back) this.press(button)
    if (release & B && this.rail && !this.result) this.press(B, true)
    if (this.result || this.back) return
    this.move(keys)
    if (this.result || this.back) return
    this.pass()
    for (const o of this.items) this.meet(o)
  }
  // Marks, stages, the radio and the end.
  private travel(was: number) {
    const now = this.beat
    for (const [at, id] of radio) if (was < at && now >= at) this.emit('say', { id })
    const mark = this.marks.findLast((m) => m <= now)
    if (mark !== undefined && mark > this.mark) {
      this.mark = mark
      this.praise(0, 8)
      this.emit('check', { n: mark })
    }
    const stage = now >= starts.at(-1)! ? stages.length : stageAt(now)
    if (stage > this.stage) {
      this.emit('done', { n: this.stage })
      this.stage = Math.min(stage, stages.length - 1)
      if (stage < stages.length && now < this.end) this.emit('stage', { n: stage })
      // Only once.
      if (stage === stages.length) this.stage = stage
    }
    if (now >= this.end) this.result = 'won'
  }
  private move(keys: number) {
    for (const d of this.decks) {
      if (d.touched) d.touched++
      else if (d.loose && this.x > d.from && this.x < d.to && (this.ground || this.y < 6) && !this.rail) d.touched = 1
    }
    if (this.rail) {
      const off = this.rail.mate!
      this.y = RAIL.high
      // A tap is not enough: B has to be down soon after the wheels touch.
      this.loosely = keys & B ? 0 : this.loosely + 1
      if (this.level && this.loosely > 8) return this.drop()
      if ((this.x - off.x) / speed > Math.max(RAIL.off, this.late + 0.5)) {
        if (off.state === 'ahead') off.state = 'missed'
        this.rail = undefined
        this.ground = false
        this.pull = 0.98
        // The easy level hops off by itself.
        this.vy = this.level ? -1 : 8
        if (!this.level) this.emit('off')
      }
      return
    }
    // Whoever lands on the last planks still takes off from them.
    const ramp = this.cues.find((c, i) => i >= this.next && c.move === 'ramp' && c.x > this.x - (RAMP.edge - 0.2) * speed && c.x < this.x + 130)
    const light = this.solo || this.glow
    if (this.ground && !light) {
      // Up the planks, and off.
      this.y = ramp ? RAMP.from * Math.max(0, 1 - (ramp.x - this.x) / 120) ** 1.5 : 0
      if (ramp && this.x >= ramp.x) {
        this.launched = ramp
        this.ground = false
        this.slide = 0
        this.y = RAMP.from
        this.vy = RAMP.up
        this.pull = RAMP.pull
        this.emit('ramp', { cue: ramp })
        if (this.armed) this.boost()
        return
      }
      if (!this.solid()) {
        this.ground = false
        this.vy = -1
        this.pull = 0.98
      }
      return
    }
    if (this.ground) return void (this.y = 0)
    this.vy -= this.pull
    this.y += this.vy + this.pull / 2
    if (this.aim) {
      if (--this.aim.left > 0) return
      this.rail = this.aim.cue
      this.aim = undefined
      this.loosely = 0
      this.y = RAIL.high
      this.vy = 0
      this.ground = true
      return this.emit('grind', { cue: this.rail })
    }
    if (this.slide && this.y > 0) this.y = Math.max(0, this.y - 14)
    if (this.vy <= 0 && this.y <= 0 && this.y > -46 && (light || this.solid())) {
      this.y = this.vy = 0
      this.ground = true
      this.launched = undefined
      this.emit('land')
    }
    if (this.y < -130) this.fail(true)
  }
  // Is there road? The wheels hold on for a moment behind the edge.
  private solid() {
    const more = Math.max(0, this.late + 0.5 - GAP[0]) * speed
    return this.decks.some((d) => this.x > d.from - 8 && this.x < d.to + more)
  }
  // Cues that nobody answered.
  private pass() {
    const late = this.late + 0.5
    for (let i = this.next; i < this.cues.length; i++) {
      const c = this.cues[i]
      const d = (this.x - c.x) / speed
      if (d < 0) break
      if (c.state === 'ahead') {
        if (this.solo) {
          // The guitar plays the whole melody.
          c.state = 'swept'
          this.emit('sweep', { cue: c })
        } else if (d > late) {
          c.state = this.glow ? 'swept' : 'missed'
          if (!this.glow) this.combo = 0
        }
      }
      if (c.state === 'missed' && c.item?.live && c.move !== 'ramp' && d >= Math.max(TOUCH[c.move], late)) {
        c.item.live = false
        this.emit('smash', { x: c.item.x, y: c.item.y })
        this.fail(false)
        if (this.back || this.result) return
      }
      if (d > 80 && i === this.next) this.next++
    }
  }
  private meet(o: Item) {
    if (!o.live) return void o.gone++
    const dx = o.x - this.x
    if (dx > 900 || dx < -300) return
    if (o.kind === 'note') {
      if (Math.abs(dx) < 62 && Math.abs(this.y + 50 - o.y) < 84) {
        o.live = false
        this.praise(1, 0.5)
        this.emit('note', { x: o.x, y: o.y, n: Math.round((o.x - o.cue!.x) / (beatPx / 4)) - 2 })
      }
      return
    }
    if (o.kind === 'ramp') return
    const foe = o.kind === 'biker' || o.kind === 'drone' || o.kind === 'eye'
    if ((this.solo || this.glow) && this.beat >= this.mark && dx < 120) {
      o.live = false
      this.emit(foe ? 'kill' : 'smash', { x: this.place(o), y: o.y })
    } else if (foe && o.cue!.state === 'hit' && this.x >= o.cue!.x) {
      o.live = false
      this.emit('kill', { x: this.place(o), y: o.y })
    }
  }
}
