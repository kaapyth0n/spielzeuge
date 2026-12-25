import { bend } from './road/viaduct-course'
import { forks, lip } from './road/race-switch'
import { A, B } from './road/types'
import { cruise, SOLO, type EventName, type Foe, type Hero, type Ride } from './ride'

// What happens after the victory, before the picture changes. Nothing can be
// won or lost any more, the riders steer themselves, and everybody can see how
// it ended.
//
// Kai: the last blow stops the picture. The song keeps its beat, and on every
// beat another loudspeaker of his bursts. On a strong beat he is thrown off, and
// there the song breaks off. He slides along the road and stops on one knee. She
// brakes behind him, and he raises his hand.
// Iskra: she turns round, laughs and shows the way.
// A chase: she leaves everybody behind, the camera too.
export interface Body {
  s: number
  x: number
  h: number
  turn: number
  // 0 in the air, 1 sliding, 2 at rest, 3 he looks up.
  pose: number
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const smooth = (v: number) => {
  const u = clamp(v, 0, 1)
  return u * u * (3 - 2 * u)
}
// So far behind him she comes to a stop, in metres.
export const respect = 3.6
// How long the last picture stands, in ticks.
const rest = 150

export class Finale {
  readonly kind: 'kai' | 'iskra' | 'away'
  // When the ride was won. The clock stops there.
  readonly since: number
  // Ticks since the last blow.
  t = 0
  // How fast the world runs: 1 is normal, 0 a frozen picture.
  flow = 0
  // From 0 at the fall to 1 when everything stands still.
  calm = 0
  over = false
  man?: Body
  bike?: Body
  private readonly ride: Ride
  private readonly foe?: Foe
  private readonly side: number
  // Which way he flies, for the drawing.
  get lean() {
    return this.side
  }
  private count: number
  private readonly fall: number
  private bursts = 0
  // World ticks since the fall, how many he slides, and how far.
  private slid = 0
  private time = 1
  private far = 0
  private from = { s: 0, x: 0 }
  private gaps: number[] = []
  private still = 0
  private keys: number[] = []

  constructor(ride: Ride) {
    this.ride = ride
    this.since = ride.t
    this.foe = ride.leg.goal === 'boss' ? ride.boss : undefined
    this.kind = this.foe?.kind === 'kai' ? 'kai' : this.foe ? 'iskra' : 'away'
    const lead = ride.heroes.reduce((a, b) => (b.s > a.s ? b : a))
    this.side = this.foe && this.foe.x < lead.x ? -1 : 1
    this.count = Math.floor(ride.beat)
    // On the first or third beat of a bar, with one or more beats before it.
    this.fall = 2 * Math.ceil((ride.beat + 2.6) / 2)
    for (const o of ride.things) if (o.kind !== 'note') o.live = false
    for (const f of ride.foes) if (f !== this.foe && f.phase !== 'dead') f.phase = 'leave'
    if (this.foe) this.foe.phase = 'stagger'
    for (const h of ride.heroes) {
      // Friends get up for the last picture.
      if (h.down) Object.assign(h, { down: 0, s: lead.s - 2.5, x: (h.id - 1) * 0.5, v: lead.v })
      Object.assign(h, { solo: 0, dodge: 0, hit: 0, safe: 0, choke: 0, scrape: 0, boost: this.kind === 'away' })
    }
    if (this.kind !== 'away') this.emit('final', this.foe!, this.kind)
  }
  private emit(type: EventName, at: { s: number; x: number }, id?: string, power?: number, hero = 0) {
    this.ride.events.push({ type, hero, s: at.s, x: at.x, id, power })
  }

  tick(keys: number[]) {
    this.t++
    const { ride } = this
    // Whoever has seen enough goes on with any button.
    const pressed = keys.some((k, i) => k & ~(this.keys[i] ?? 0) & (A | B | SOLO))
    this.keys = [...keys]
    if (pressed && this.still > 12) this.over = true
    const count = Math.floor(ride.beat)
    const tock = count > this.count
    this.count = count
    for (const h of ride.heroes) {
      // The music is back, and with it the colours.
      h.volume = Math.min(100, h.volume + 1.4)
      h.key = keys[h.id] ?? 0
    }
    if (this.kind === 'kai') this.duel(tock)
    else if (this.kind === 'iskra') this.friend(tock)
    else this.escape()
    for (const f of ride.foes) {
      if (f === this.foe) continue
      f.age += this.flow
      f.v *= 1 - 0.03 * this.flow
      f.s += f.v * this.flow
    }
    ride.lead = Math.max(...ride.heroes.map((h) => h.s))
  }

  // --- three endings --------------------------------------------------------

  private escape() {
    this.flow = 1
    for (const h of this.ride.heroes) {
      h.boost = true
      this.steer(h, h.x * 0.6, 1)
      h.v += (1.95 - h.v) * 0.05
      h.s += h.v
      this.drop(h, 1)
    }
    if (this.t > 78) this.over = true
  }

  private friend(tock: boolean) {
    const f = this.foe!
    const { t } = this
    this.flow = t < 7 ? 0 : t < 62 ? 0.5 : 1
    const dt = this.flow
    const [lead] = this.ride.heroes
    // First she laughs at the front wheel, then she shows the way.
    const gone = t > 128
    f.phase = 'recover'
    f.age += dt
    for (const h of this.ride.heroes) {
      h.boost = t > 146
      this.steer(h, clamp(this.free(h.s, -this.side * 0.3) + (h.id - (this.ride.heroes.length - 1) / 2) * 0.3, -0.7, 0.7), dt)
      h.v += ((h.boost ? 1.6 : cruise) - h.v) * 0.04 * dt
      h.s += h.v * dt
      this.drop(h, dt)
    }
    this.glide(f, lead.s + (gone ? 26 : 2.4), clamp(lead.x + this.side * 0.42, -0.8, 0.8), lead.v, dt, gone ? 0.03 : 0.07)
    if (tock && t > 7 && !gone) this.emit('blast', f, 'iskra', ++this.bursts)
    if (t > 196) this.over = true
  }

  private duel(tock: boolean) {
    const f = this.foe!
    const [lead] = this.ride.heroes
    if (!this.man) {
      this.flow = this.t < 10 ? 0 : 0.42
      const dt = this.flow
      f.phase = 'stagger'
      f.age += dt * 2.2
      for (const h of this.ride.heroes) {
        this.steer(h, this.free(h.s, this.lane(h)), dt)
        h.v += (cruise - h.v) * 0.05 * dt
        h.s += h.v * dt
        this.drop(h, dt)
      }
      // Out in front and beside her, where one sees him.
      this.glide(f, lead.s + 5.6, this.free(f.s, this.side * 0.4), lead.v, dt, 0.09)
      if (tock && this.count >= this.fall) this.throw(f)
      else if (tock && this.t > 10) this.emit('blast', f, 'kai', ++this.bursts)
      return
    }
    const past = this.t
    this.flow = past < 7 ? 0 : 0.36 + 0.64 * smooth((past - 7) / 70)
    const dt = this.flow
    this.slid += dt
    const u = clamp(this.slid / this.time, 0, 1)
    const way = 1 - (1 - u) ** 3
    this.calm = smooth((u - 0.1) / 0.8)
    const { man, bike } = this
    man.s = this.from.s + this.far * way
    man.x = this.free(man.s, this.from.x + (this.side * 0.24 - this.from.x) * way)
    const air = clamp(this.slid / 32, 0, 1)
    man.h = 4 * 1.9 * air * (1 - air)
    man.turn = -this.side * 0.9 * Math.sin(air * Math.PI)
    man.pose = this.still > 42 ? 3 : u >= 0.86 ? 2 : air >= 1 ? 1 : 0
    // The heavy machine slides further, and jumps once on the way.
    bike!.s = this.from.s + (this.far + 5) * way
    bike!.x = this.free(bike!.s, this.from.x + (-this.side * 0.04 - this.from.x) * way)
    const hop = clamp((this.slid - 8) / 22, 0, 1)
    bike!.h = 0.7 * 4 * hop * (1 - hop)
    bike!.turn = this.side * 0.5 * Math.sin(this.slid * 0.24) * (1 - u) ** 2
    bike!.pose = u >= 0.95 ? 2 : 1
    for (const [i, h] of this.ride.heroes.entries()) {
      this.steer(h, this.free(h.s, this.lane(h)), dt * Math.min(1, 0.2 + h.v))
      const goal = man.s - (this.gaps[i] + (respect - this.gaps[i]) * smooth(u * 1.1))
      const step = clamp(goal - h.s, 0, 2)
      h.s += step
      // For the engine, the wind in her hair and the camera.
      h.v += ((dt ? step / dt : h.v) - h.v) * 0.3
      this.drop(h, dt)
    }
    if (u >= 1) {
      this.still++
      for (const h of this.ride.heroes) h.v *= 0.8
    }
    if (this.still > rest) this.over = true
  }

  private throw(f: Foe) {
    const { ride } = this
    const speed = Math.max(0.8, f.v)
    this.t = 0
    this.from = { s: f.s, x: f.x }
    // Not on a ramp and not beside one: the last picture needs a free road.
    this.far = 26
    while (forks.some((k) => f.s + this.far > k.entry - 14 && f.s + this.far < k.entry + lip + 16)) this.far += 4
    this.time = (3 * this.far) / speed
    this.gaps = ride.heroes.map((h) => f.s - h.s)
    this.man = { s: f.s, x: f.x, h: 0, turn: 0, pose: 0 }
    this.bike = { s: f.s, x: f.x, h: 0, turn: 0, pose: 1 }
    f.phase = 'dead'
    this.emit('fall', f, 'kai', 1)
  }

  // --- riding by itself -----------------------------------------------------

  private lane(h: Hero) {
    return -this.side * (0.24 + 0.24 * h.id)
  }
  // The deck of a ramp takes one half of the road. Everybody passes beside it.
  private free(s: number, x: number) {
    const k = forks.find((o) => s > o.entry - 60 && s < o.entry + lip + 1)
    return k && x * k.sign > -0.12 ? k.sign * -0.12 : x
  }
  private steer(h: Hero, x: number, dt: number) {
    h.vx += (clamp((x - h.x) * 0.07, -0.016, 0.016) - h.vx) * 0.14 * dt
    h.x += h.vx * dt
    h.lean += (clamp(h.vx * 34 - bend(this.ride.race, h.s) * 140 * Math.min(1, h.v), -1, 1) - h.lean) * 0.2 * dt
    h.heading = h.vx * 3.4
  }
  private glide(f: Foe, s: number, x: number, v: number, dt: number, force: number) {
    f.vx += (clamp((x - f.x) * 0.08, -0.03, 0.03) - f.vx) * 0.16 * dt
    f.x += f.vx * dt
    f.v = Math.max(0.3, v + clamp((s - f.s) * force, -0.5, 0.7))
    f.s += f.v * dt
    f.lean += (clamp(f.vx * 30, -1, 1) - f.lean) * 0.18 * dt
  }
  // Whoever was in the air comes down softly.
  private drop(h: Hero, dt: number) {
    if (!h.air) return
    h.flight = Math.max(0, h.flight - 0.11 * dt)
    h.pitch *= 0.9
    if (h.flight) return
    h.air = h.pitch = 0
    this.emit('land', h, undefined, undefined, h.id)
  }
}
