import type { Fx, Lang, Result } from './engine'
import type { Driver, Race } from './races'
import { photoStamp } from './race-lap'
import { forkNear, guideFork, launchLane, lip } from './race-switch'

export const lastChance = 240,
  rollout = 132,
  limit = 90 * 60
const caption = (r: Race, p: Driver, l: Lang) => {
  const lead = '#' + p.place + ' · '
  return p.arrived !== undefined
    ? lead + photoStamp(r, p.arrived)
    : { ru: 'Нет финиша', de: 'Nicht im Ziel', en: 'DNF' }[l]
}

// One clock per transponder on the axle. Interpolate in the crossing tick, after contact,
// so a faster car with a late crossing can't win the race on the run-out.
export function ahead(a: Driver, b: Driver) {
  if (a.arrived !== undefined) return b.arrived === undefined ? -1 : a.arrived - b.arrived
  if (b.arrived !== undefined) return 1
  return (b.dnfStation ?? b.s) - (a.dnfStation ?? a.s)
}
export function lineUp(cars: Driver[]) {
  for (const p of cars) p.place = 1 + cars.filter((q) => ahead(q, p) < 0).length
}
export const flagAge = (r: Race, p: Driver) => (p.arrived === undefined ? -1 : r.t - Math.ceil(p.arrived))
// Read the transponder instant independently of the delayed celebration.
// Key by the race, not the view. A remote camera can select any finisher.
const negatives = new WeakMap<Race, Map<number, Driver[]>>()

function copyCar(p: Driver): Driver {
  const q = { ...p }
  if (p.branch) q.branch = { ...p.branch, track: p.branch.track.map((dot) => ({ ...dot })) }
  if (p.rival) q.rival = { ...p.rival }
  if (p.arc) q.arc = { ...p.arc }
  if (p.call) q.call = { ...p.call }
  if (p.field) q.field = { ...p.field }
  if (p.touch) q.touch = { ...p.touch }
  return q
}

export function atStripe(r: Race, id: number): Driver[] | undefined {
  const frame = negatives.get(r)?.get(id)
  const time = frame?.[id]?.arrived
  // A splice can rewind past a rival's arrival before the human finishes.
  if (time === undefined || time > r.t || time !== r.cars[id]?.arrived) return
  return frame?.map(copyCar)
}

function expose(r: Race, trigger: Driver, previous: Driver[]) {
  const instant = trigger.arrived!
  const fraction = Math.max(0, Math.min(1, instant - (r.t - 1)))
  const lerp = (a: number, b: number) => a + (b - a) * fraction
  const shot = r.cars.map((p) => {
    const a = previous[p.id]
    const q = copyCar(p)
    // Each car advances by the SAME fraction of its actual axle travel.
    // Throttle times dt would discard the last bumper contact.
    q.s = p.arrived === instant ? r.finish : lerp(a.s, p.s)
    q.x = lerp(a.x, p.x)
    q.vx = lerp(a.vx, p.vx)
    q.v = lerp(a.v, p.v)
    q.flight = lerp(a.flight, p.flight)
    q.pitch = lerp(a.pitch, p.pitch)
    q.swing = lerp(a.swing, p.swing)
    if (Math.abs(p.jump - a.jump) <= 3) q.jump = lerp(a.jump, p.jump)
    for (const key of ['heading', 'roll', 'rack', 'slide', 'slip'] as const) {
      if (p[key] !== undefined) q[key] = lerp(a[key] ?? 0, p[key])
    }
    if (a.branch && p.branch && q.branch) {
      q.branch.lean = lerp(a.branch.lean, p.branch.lean)
      q.branch.roll = lerp(a.branch.roll, p.branch.roll)
    }
    if (q.arrived !== undefined && q.arrived > instant) q.arrived = undefined
    return q
  })
  lineUp(shot)
  let frames = negatives.get(r)
  if (!frames) negatives.set(r, (frames = new Map()))
  frames.set(trigger.id, shot)
}

export class Stripe {
  private exposure?: Driver[]
  private before: number[] = []
  private velocity: number[] = []
  private lane: number[] = []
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
    let near = false
    for (const p of r.cars) {
      this.before[p.id] = p.s
      this.velocity[p.id] = p.v
      this.lane[p.id] = p.x
      if (p.arrived === undefined && p.dnfStation === undefined && r.finish - p.s <= 4) near = true
    }
    this.exposure = near && !r.relay ? r.cars.map(copyCar) : undefined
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
    if (age <= 0 && p.dnfStation === undefined) return
    if (r.mode === 'drive') {
      const expired = p.dnfStation !== undefined
      const fork = p.jumpLine && forkNear(p.s)
      const airborne = p.arc || (fork && p.s >= fork.entry + lip)
      if (expired) guideFork(p)
      const rate = Math.max(0, 1 - Math.max(0, age - 37) / 168)
      const brake = this.brake[p.id]
      let flow = expired ? Math.max(0, p.v - brake / 60) : brake * rate
      // Everyone reads the same headway, even when P3 crosses ahead
      // of P1. Approach the queue progressively and keep the momentum
      // of real bumper contact until the brakes can shed it.
      for (const q of r.cars) {
        const gap = this.before[q.id] - p.s
        if (gap <= 0 || gap > 36 || Math.abs(this.lane[q.id] - p.x) > 0.52) continue
        const permitted = this.velocity[q.id] + Math.max(0, (gap - 5.48) * 0.052)
        flow = Math.min(flow, permitted)
      }
      p.v = airborne ? p.v * 0.99948 : Math.min(p.v, Math.max(p.v - 0.034, flow))
      p.s += p.v
      p.rack = (p.rack ?? 0) * 0.79
      p.heading = (p.heading ?? 0) * 0.82
      p.roll = (p.roll ?? 0) * 0.8
      p.slip = (p.slip ?? 0) * 0.72
      p.x += p.vx *= airborne ? 0.99948 : 0.8
      p.vault = p.flight
      // The timer can expire anywhere. Follow the same takeoff deck and
      // flight path without scoring a ring or reactivating the boost.
      if (expired) launchLane(r, p, this.before[p.id], () => {})
      p.settle = p.key = 0
    } else {
      const rate = Math.max(0, 1 - (age - 0.5) / 120)
      p.s += p.v = this.brake[p.id] * rate * rate
      p.x += p.vx *= 0.79
    }
    p.x = Math.max(-0.805, Math.min(0.805, p.x))
    if (p.dnfStation === undefined) {
      p.pitch *= 0.78
      p.flight *= 0.78
    }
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
    let arrivals: Driver[] | undefined
    for (const p of r.cars) {
      if (
        p.arrived !== undefined ||
        p.dnfStation !== undefined ||
        p.s < r.finish ||
        (this.finishAt !== undefined && (p.human || r.t > limit))
      )
        continue
      this.register(t, p, r.finish)
      if (this.exposure) (arrivals ??= []).push(p)
      if (p.human) {
        if (this.first === undefined) {
          this.first = t
          r.closing = Math.min(limit, t + lastChance)
        }
        finishSound = true
      }
    }
    lineUp(r.cars)
    if (arrivals && this.exposure) for (const driver of arrivals) expose(r, driver, this.exposure)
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
    // Keep the DNF distance and order at the buzzer. Their axles can
    // roll across the stripe in the closing shot without clocking a lap.
    if (r.mode === 'drive' && (t === limit || (!final && t === this.finishAt)))
      for (const p of r.cars)
        if (p.arrived === undefined && p.dnfStation === undefined) {
          p.dnfStation = p.s
          this.brake[p.id] = p.v
        }
    if (this.finishAt === undefined || t - this.finishAt < (final ? rollout : 60)) return
    return {
      won: this.crew.some((p) => p.arrived !== undefined && p.place <= 3),
      scores: this.marks,
      highlights: this.crew.map((p) => ({ ru: caption(r, p, 'ru'), de: caption(r, p, 'de'), en: caption(r, p, 'en') })),
    }
  }
}
