import { A, B, rng } from './road/types'
import { SOLO } from './ride'

// Under the bridge: a side view where every obstacle stands on a beat of the
// song. Same rules as on the road: A strikes, B gets out of the way, a move
// at the last moment fills Drive. The bike keeps its speed, so the picture and
// the music stay together. Only the solo is faster: it runs a whole number of
// bars ahead, and after it every obstacle stands on a beat again.
export const BPM = 106.22
export const beatTicks = 3600 / BPM
export const speed = 12.9
export const beatPx = beatTicks * speed
// A kick reaches this far.
export const kickPx = speed * 15.3
// Off a ramp: the start, and how much B on the ramp adds to it.
const RAMP = { up: 13.8, more: 3.8, pull: 0.55, from: 40 }
// Height above the road so many ticks after the ramp, with B.
const flight = (t: number) => RAMP.from + (RAMP.up + RAMP.more) * t - (RAMP.pull * t * t) / 2
const flightTicks = 64
// The solo speeds up over this part of its time and slows down over the last one.
const EDGE = 0.16

export type Kind = 'barrel' | 'cars' | 'mine' | 'pipe' | 'biker' | 'drone' | 'note' | 'ramp'
export interface Item {
  kind: Kind
  x: number
  y: number
  live: boolean
  // Ticks since it was hit.
  gone: number
  met: boolean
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
  type: 'jump' | 'land' | 'kick' | 'kill' | 'perfect' | 'hurt' | 'splash' | 'note' | 'full' | 'solo' | 'soloEnd' | 'down' | 'ramp' | 'boost' | 'say' | 'check' | 'smash'
  x: number
  y: number
  id?: string
}

// One letter per beat, two beats of silence at most. `_` road, `.` gap,
// lower case stands on the road one beat long:
// b barrels, m mine, c crushed cars, p hanging pipe, k biker, d drone,
// r ramp (flies over the one gap behind it by itself, B on the ramp reaches the notes), n notes, ~ loose deck
const verses = [
  // Learn: jump, then kick, then both.
  '____n_n_b___b___n_b_b___m_n_m___',
  '__._n_._b_._n___k___k___n_k_b___',
  // The pipes punish jumping without looking.
  'n_p___b_p_n_b_p_k_p_n___r.__n_b_',
  'd___d_b_k_._n_._d_p_b_._m_k_r.__',
  // The loose bridge: no rest for long.
  '~~~~n~b~~~k~.~~~n~m~.~~~d~b~r.~~',
  'n_c___k_c_n_d_p_b_k_n_b_._._r.__',
  '~~k~.~b~k~.~n~d~b~.~m~k~d~.~r.~~',
  'n_n_c_k_d_b_n_c_k_._d_k_b_b_n___',
]
export const beats = verses.join('').length + 8
export const checkpoints = [0, 64, 160]
const radio: [number, string][] = [
  [3, 'l2-01'],
  [70, 'l2-02'],
  [166, 'l2-03'],
]

export class Side {
  readonly items: Item[] = []
  readonly decks: Deck[] = []
  readonly level: 0 | 1 | 2
  t = 0
  x: number
  y = 0
  vy = 0
  ground = true
  kick = 0
  rest = 0
  volume: number
  drive = 0
  solo = 0
  safe = 40
  hit = 0
  perfects = 0
  hurts = 0
  combo = 0
  jumped = 99
  glide = false
  // Ticks since the ramp, and whether B was pressed for it.
  air = 0
  boosted = false
  private armed = 0
  private start = 0
  check: number
  result?: 'won' | 'lost'
  private old = 0
  private events: SideEvent[] = []
  private readonly long: number
  // Bars that the solo gains on the song, in beats.
  private readonly gain: number

  constructor(level: 0 | 1 | 2, check = 0, volume = 100, longSolo = false) {
    this.level = level
    this.check = check
    this.volume = volume
    this.long = longSolo ? 480 : 360
    this.gain = longSolo ? 12 : 8
    this.build()
    this.x = checkpoints[check] * beatPx
    this.t = checkpoints[check] * beatTicks
  }
  private build() {
    const rand = rng(89)
    const all = '________' + verses.join('') + '____________'
    const lead = 8
    let start = -900
    const close = (to: number, steel: boolean, loose: boolean) => {
      if (to > start) this.decks.push({ from: start, to, steel, loose, touched: 0 })
    }
    for (let i = 0; i < all.length; i++) {
      const c = all[i]
      const x = (i - lead) * beatPx
      const loose = c === '~' || (verses.join('')[i - lead] !== undefined && '~'.includes(all[i - 1]) && c !== '.' && c !== '_')
      if (c === '.') {
        close(x - beatPx * 0.36, i % 3 === 0, false)
        while (all[i + 1] === '.') i++
        start = (i - lead) * beatPx + beatPx * 0.36
      } else if (loose && start < x - 10 && all[i] === '~') {
        // Short plates with thin joints.
        close(x - beatPx * 0.5, true, this.isLoose(all, i - 1))
        start = x - beatPx * 0.5 + 6
      }
      const put = (kind: Kind, y = 0, dx = 0) => this.items.push({ kind, x: x + dx, y, live: true, gone: 0, met: false })
      if (c === 'b') put('barrel')
      else if (c === 'm') put('mine')
      else if (c === 'c') put('cars')
      else if (c === 'p') put('pipe', 104)
      else if (c === 'k') put('biker')
      else if (c === 'd') put('drone', 46)
      else if (c === 'r') {
        put('ramp', 0, -40)
        // On the way of a rider who pressed B. Without it she passes below most of them.
        for (let k = 1; k < 7; k++) put('note', flight((k * flightTicks) / 7) + 50, (k * flightTicks * speed) / 7 - 40)
      } else if (c === 'n') for (let k = 0; k < 3; k++) put('note', 58 + 14 * rand(), k * 7.2 * speed)
      if (c === 'b' || c === 'c') put('note', c === 'c' ? 226 : 168)
    }
    close((all.length + 20) * beatPx, false, false)
  }
  private isLoose(all: string, i: number) {
    return all[i] === '~' || all[i - 1] === '~'
  }
  get beat() {
    return this.x / beatPx
  }
  // Times the usual speed. The solo speeds up and slows down softly.
  get pace() {
    if (!this.solo) return 1
    const u = 1 - this.solo / this.long
    return 1 + ((this.gain * beatTicks) / this.long) * (Math.min(1, u / EDGE, (1 - u) / EDGE) / (1 - EDGE))
  }
  // The place after so many ticks of the solo.
  private lane(ticks: number) {
    const u = ticks / this.long
    const way = u < EDGE ? (u * u) / (2 * EDGE) : u < 1 - EDGE ? u - EDGE / 2 : 1 - EDGE - (1 - u) ** 2 / (2 * EDGE)
    return this.start + ticks * speed + (this.gain * beatPx * way) / (1 - EDGE)
  }
  // Where the song should be, from 0 to 1 within a beat.
  get phase() {
    return (this.t / beatTicks) % 1
  }
  get progress() {
    return Math.max(0, Math.min(1, this.beat / beats))
  }
  private emit(type: SideEvent['type'], x = this.x, y = this.y, id?: string) {
    this.events.push({ type, x, y, id })
  }
  drain() {
    const out = this.events
    this.events = []
    return out
  }
  private praise(drive: number, volume: number) {
    const before = this.drive
    if (!this.solo) this.drive = Math.min(100, this.drive + drive)
    this.volume = Math.min(100, this.volume + volume)
    if (before < 100 && this.drive >= 100) this.emit('full')
  }
  private hurt(power: number, x = this.x, y = this.y) {
    if (this.safe || this.solo) return
    this.volume = Math.max(0, this.volume - power * [0.62, 1, 1.35][this.level])
    this.safe = 62
    this.hit = 34
    this.hurts++
    this.combo = 0
    this.emit('hurt', x, y)
    if (!this.volume) {
      this.result = 'lost'
      this.emit('down')
    }
  }
  private perfect(x: number, y: number) {
    this.perfects++
    this.combo++
    this.praise(20, 6)
    this.emit('perfect', x, y)
  }
  deckAt(x: number) {
    return this.decks.find((d) => x > d.from && x < d.to && !(d.loose && d.touched > 50))
  }

  tick(keys: number) {
    if (this.result) return
    const press = keys & ~this.old
    this.old = keys
    this.t++
    const was = this.beat
    this.x = this.solo > 1 ? this.lane(this.long - this.solo + 1) : this.x + speed
    for (const [at, id] of radio) if (was < at && this.beat >= at) this.emit('say', this.x, this.y, id)
    for (const [i, at] of checkpoints.entries())
      if (i > this.check && this.beat >= at) {
        this.check = i
        this.praise(0, 30)
        this.emit('check')
      }
    if (this.beat >= beats) {
      this.result = 'won'
      return
    }
    if (this.safe) this.safe--
    if (this.hit) this.hit--
    if (this.kick) this.kick--
    else if (this.rest) this.rest--
    this.jumped++
    if (this.drive >= 100 && !this.solo && press & SOLO) {
      this.solo = this.long
      this.start = this.x
      this.emit('solo')
    }
    // The glowing track holds until there is road below again.
    else if (this.solo > 1 || (this.solo && (this.deckAt(this.x)?.to ?? 0) > this.x + 10 * speed)) {
      this.solo--
      this.drive = (100 * this.solo) / this.long
      if (!this.solo) {
        this.safe = 45
        this.emit('soloEnd')
      }
    }
    // Hitting B or A all the time only makes the next move come later.
    if (press & A) {
      if (!this.kick && !this.rest) {
        this.kick = 15
        this.rest = 20
        this.emit('kick')
      } else if (!this.kick) this.rest = Math.min(40, this.rest + 10)
    }
    const deck = this.deckAt(this.x)
    if (this.armed) this.armed--
    if (press & B && this.ramp(this.ground ? 11 : 0)) {
      // A little early or late counts as well.
      if (this.ground) this.armed = 14
      else this.boost()
    } else if (press & B && this.ground) {
      this.vy = 14.4
      this.ground = false
      this.jumped = 0
      this.emit('jump')
    }
    if (!this.ground) {
      // Holding the button floats further.
      this.air++
      this.vy -= this.glide ? RAMP.pull : this.vy > 0 && keys & B ? 0.62 : 0.98
      this.y += this.vy
      const floor = this.solo ? 0 : deck ? 0 : -1e9
      if (this.vy <= 0 && this.y <= floor && this.y > -46) {
        this.y = 0
        this.vy = 0
        this.ground = true
        this.glide = false
        this.emit('land')
      }
    } else if (!deck && !this.solo) {
      this.ground = false
      this.vy = -1
    }
    for (const d of this.decks) {
      if (d.touched) d.touched++
      else if (d.loose && this.ground && this.x > d.from && this.x < d.to) d.touched = 1
    }
    if (this.y < -230) {
      // Into the water: the next piece of road, much quieter.
      const next = this.decks.find((d) => d.to > this.x + 60)!
      this.emit('splash')
      this.hurt(22)
      this.y = Math.max(0, next.from - this.x > 40 ? 150 : 90)
      this.vy = next.from - this.x > 40 ? 9 : 4
      this.safe = 70
    }
    for (const o of this.items) this.meet(o)
  }

  private meet(o: Item) {
    if (!o.live) {
      o.gone++
      return
    }
    // Bikers ride towards us, everything else waits.
    const px = this.place(o)
    const dx = px - this.x
    if (dx > 900 || dx < -200) return
    const [w, h] = { barrel: [30, 58], cars: [46, 104], mine: [18, 24], pipe: [52, 70], biker: [40, 84], drone: [40, 56], note: [46, 60], ramp: [40, 50] }[o.kind]
    const over = Math.abs(dx) < w + 26 && this.y < o.y + h && this.y + 92 > o.y
    if (o.kind === 'note') {
      if (Math.abs(dx) < 62 && Math.abs(this.y + 50 - o.y) < 84) {
        o.live = false
        this.praise(1.6, 0.8)
        this.emit('note', px, o.y)
      }
      return
    }
    if (o.kind === 'ramp') {
      if (Math.abs(dx) < 26 && this.y < 30) {
        o.met = true
        if (o.gone) return
        o.gone = 1
        this.y = Math.max(this.y, RAMP.from)
        this.vy = RAMP.up
        this.air = 0
        this.boosted = false
        this.glide = true
        this.ground = false
        this.emit('ramp', px, 0)
        if (this.armed) this.boost()
      }
      return
    }
    if (this.solo && Math.abs(dx) < 120) {
      o.live = false
      this.emit(o.kind === 'biker' || o.kind === 'drone' ? 'kill' : 'smash', px, o.y)
      this.praise(0, 2)
      return
    }
    const enemy = o.kind === 'biker' || o.kind === 'drone'
    if (enemy && this.kick && dx > -10 && dx < kickPx && Math.abs(this.y - o.y) < 120) {
      o.live = false
      if (this.kick > 8) this.perfect(px, o.y + 60)
      else this.praise(8, 3)
      this.emit('kill', px, o.y)
      return
    }
    if (!o.met && dx < 0 && !over) {
      // Went by. A late jump over it is a perfect dodge.
      o.met = true
      if (o.kind !== 'pipe' && this.y > 0 && this.jumped < 26) this.perfect(this.x, this.y)
      else if (o.kind === 'pipe') this.praise(4, 1)
      return
    }
    if (over && !o.met) {
      o.met = true
      if (this.safe) return
      if (o.kind !== 'cars' && o.kind !== 'pipe') {
        o.live = false
        this.emit('smash', px, o.y)
      }
      this.hurt(o.kind === 'biker' ? 22 : 18, px, o.y)
    }
  }
  // A ramp so many ticks ahead, or the one she has just left.
  private ramp(ahead: number) {
    if (!ahead) return this.glide && !this.boosted && this.air < 12
    return this.items.some((o) => o.kind === 'ramp' && !o.gone && o.x - this.x > -26 && o.x - this.x < ahead * speed * this.pace)
  }
  private boost() {
    this.boosted = true
    this.armed = 0
    this.vy += RAMP.more
    this.praise(10, 2)
    this.emit('boost')
  }
  // Where a moving thing is right now. It meets the bike exactly on its beat.
  place(o: Item) {
    if (o.kind === 'biker' && o.live) return o.x + Math.max(0, o.x - this.x) * 0.75
    if (o.kind === 'drone' && o.live) return o.x + Math.max(0, o.x - this.x) * 0.3
    return o.x
  }
}
