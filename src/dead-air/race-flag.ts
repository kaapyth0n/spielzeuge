import type { Fx, Lang, Result } from './engine'
import type { Driver, Race } from './races'
import { stamp } from './race-lap'

export const lastChance = 240,
  rollout = 132,
  limit = 90 * 60
const caption = (p: Driver, l: Lang) => {
  const lead = '#' + p.place + ' · '
  return p.arrived !== undefined ? lead + stamp(p.arrived) : { ru: 'Нет финиша', de: 'Nicht im Ziel', en: 'DNF' }[l]
}

// One clock per transponder on the axle. Interpolate in the crossing tick, after contact,
// so a faster car with a late crossing can't win the race on the run-out.
export function ahead(a: Driver, b: Driver) {
  if (a.arrived !== undefined) return b.arrived === undefined ? -1 : a.arrived - b.arrived
  if (b.arrived !== undefined) return 1
  return b.s - a.s
}
export function lineUp(cars: Driver[]) {
  for (const p of cars) p.place = 1 + cars.filter((q) => ahead(q, p) < 0).length
}
export const flagAge = (r: Race, p: Driver) => (p.arrived === undefined ? -1 : r.t - Math.ceil(p.arrived))
export class Stripe {
  private before: number[] = []
  private brake: number[] = []
  private crew: Driver[]
  private first: number | undefined
  private finishAt: number | undefined
  private fx: (id: Fx) => void
  private view: number | undefined
  private marks: number[] = []
  constructor(cars: Driver[], fx: (id: Fx) => void, slot?: number) {
    this.crew = cars.filter((p) => p.human)
    this.view = slot
    this.fx = fx
  }
  capture(r: Race) {
    for (const p of r.cars) this.before[p.id] = p.s
  }
  frozen(r: Race) {
    // Let the rest of the field race one another in the finish shot.
    // An expired clock, unlike a podium, cuts off all unclassified drivers.
    return (
      r.t > limit ||
      (this.finishAt !== undefined &&
        (this.crew.some((p) => p.arrived === undefined) || r.cars.every((p) => p.arrived !== undefined)))
    )
  }
  // The transponder locks the time, not the geometry. Keep driving through
  // the stripe. The car behind starts braking as its own leader slows.
  coast(r: Race, p: Driver) {
    const age = flagAge(r, p)
    if (age <= 0) return
    if (r.mode === 'drive') {
      const slow = Math.max(0, age - 37)
      const rate = Math.max(0, 1 - slow / 168)
      const free = this.brake[p.id] * rate
      let flow = free
      for (const q of r.cars) {
        const gap = q.s - p.s
        if (q === p || gap <= 0 || gap > 36 || Math.abs(q.x - p.x) > 0.52) continue
        const permitted = q.v + Math.max(0, (gap - 5.48) * 0.052)
        flow = Math.min(flow, permitted)
      }
      p.v = Math.min(p.v, Math.max(0, flow))
      p.s += p.v
      p.rack = (p.rack ?? 0) * 0.79
      p.heading = (p.heading ?? 0) * 0.82
      p.roll = (p.roll ?? 0) * 0.8
      p.slip = (p.slip ?? 0) * 0.72
      p.x += p.vx *= 0.8
      p.key = 0
    } else {
      const rate = Math.max(0, 1 - (age - 0.5) / 120)
      p.s += p.v = this.brake[p.id] * rate * rate
      p.x += p.vx *= 0.79
    }
    p.x = Math.max(-0.805, Math.min(0.805, p.x))
    p.pitch *= 0.78
    p.flight *= 0.78
    p.scrape = p.contact = p.swing = p.burst = p.hit = p.drift = p.flash = p.flip = 0
    p.heat = Math.max(0, p.heat - 1.6)
    p.boost = p.duck = p.draft = false
    p.jump = Math.max(0, p.jump - 1)
    p.call = undefined
  }
  get photo() {
    const p =
      this.view === undefined ? this.crew.filter((p) => p.arrived !== undefined).sort(ahead)[0] : this.crew[this.view]
    return p?.arrived
  }
  // Both solo and relay transponders latch the same rear-axle instant
  // and give their cars the same braking curve through the run-out.
  register(t: number, p: Driver, finish: number) {
    const prev = this.before[p.id]
    const q = prev >= finish ? 0 : (finish - prev) / (p.s - prev)
    p.arrived = t - 1 + Math.min(1, Math.max(0, q))
    this.brake[p.id] = Math.max(0.16, Math.min(2, p.v))
  }
  step(r: Race): Result | undefined {
    const t = r.t
    let finishSound = false
    for (const p of r.cars) {
      if (p.arrived !== undefined || p.s < r.finish || (this.finishAt !== undefined && (p.human || r.t > limit)))
        continue
      this.register(t, p, r.finish)
      if (p.human) {
        if (this.first === undefined) {
          this.first = t
          r.closing = Math.min(limit, t + lastChance)
        }
        finishSound = true
      }
    }
    lineUp(r.cars)
    if (finishSound) this.fx('chequer')
    if (this.first !== undefined) {
      const beat = t - this.first
      if (beat === 21) this.fx('crowd')
      if (beat === 54) this.fx('taps')
    }
    const final = this.crew.every((p) => p.arrived !== undefined)
    if (this.finishAt === undefined && (final || t >= (r.closing ?? limit))) {
      this.finishAt = t
      r.deadline = t
      this.marks = this.crew.map(
        (p) =>
          Math.round(Math.min(p.s, r.finish) * 3) +
          Math.max(0, 4 - p.place) * 100 +
          Math.max(0, r.finish + 360 - Math.ceil(p.arrived ?? t)) +
          p.best * 6 +
          p.clean * 4
      )
    }
    if (this.finishAt === undefined || t - this.finishAt < (final ? rollout : 60)) return
    return {
      won: this.crew.some((p) => p.arrived !== undefined && p.place <= 3),
      scores: this.marks,
      highlights: this.crew.map((p) => ({ ru: caption(p, 'ru'), de: caption(p, 'de'), en: caption(p, 'en') })),
    }
  }
}
