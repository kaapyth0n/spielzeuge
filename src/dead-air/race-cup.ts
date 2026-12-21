import type { Race } from './races'
import { slots, writeProgress } from './progress'

export const courses = ['side', 'top', 'drive'] as const
export const cupSlot = slots.cup
type Leg = {
  course: number
  pick: number
  ranks: number[]
  time: number
  read: boolean
}
const seat = (v: unknown): v is number => Number.isInteger(v) && Number(v) >= 0 && Number(v) < 3
const validLeg = (o: Leg) =>
  o &&
  seat(o.pick) &&
  seat(o.course) &&
  Array.isArray(o.ranks) &&
  o.ranks.length === 4 &&
  o.ranks.every((n) => Number.isInteger(n) && n >= 1 && n <= 4) &&
  o.ranks.every((n) => o.ranks.filter((v) => v < n).length === n - 1) &&
  Number.isFinite(o.time) &&
  o.time >= 0 &&
  o.time <= 5400 &&
  typeof o.read === 'boolean'
const got = (leg: Leg) => leg.time > 0 && leg.ranks[0] < leg.ranks[leg.pick + 1]
const score = (leg: Leg, i: number) => {
  const n = leg.ranks[i]
  if (!i && !leg.time) return 0
  return [0, 5, 3, 1, 0][n] + Number(!i && leg.read && got(leg))
}
export class Midnight {
  private run = 0
  private legs: Leg[] = []
  season = 1
  wins = 0
  learned = 0
  tune = -1
  course = 0
  pick = 0
  constructor(restore = true) {
    this.run = Math.floor(Math.random() * 80000000) + 421
    if (!restore) return
    try {
      const x = JSON.parse(localStorage.getItem(cupSlot) ?? 'null')
      if (
        !x ||
        !Number.isSafeInteger(x.run) ||
        x.run < 1 ||
        x.run > 90000000 ||
        !Number.isSafeInteger(x.season) ||
        x.season < 1 ||
        !Number.isSafeInteger(x.wins) ||
        x.wins < 0 ||
        x.wins > x.season ||
        !Array.isArray(x.legs) ||
        x.legs.length > 3
      )
        return
      const l: Leg[] = x.legs
      if (
        !l.every(validLeg) ||
        new Set(l.map((k) => k.pick)).size !== l.length ||
        new Set(l.map((k) => k.course)).size !== l.length
      )
        return
      this.run = x.run
      this.legs = l
      this.learned = (x.learned | 0) & 7
      if (seat(x.tune) && this.learned & (1 << x.tune)) this.tune = x.tune
      this.season = x.season
      this.wins = x.wins
      this.chooseNext(x.course, x.pick)
    } catch {
      /* The series still works in memory. */
    }
  }
  get round() {
    return this.legs.length
  }
  get last() {
    return this.legs.at(-1)
  }
  get mode() {
    return courses[this.course]
  }
  get end() {
    return this.round === 3
  }
  get rounds(): readonly Leg[] {
    return this.legs
  }
  get seed() {
    return this.run + this.course * 43387
  }
  get table() {
    return [0, 1, 2, 3]
      .map((id) => {
        const points = this.legs.reduce((s, k) => s + score(k, id), 0)
        const first = this.legs.filter((k) => k.ranks[id] === 1 && !!(id || k.time)).length
        const closer = this.legs.reduceRight((s, k) => s * 5 + 5 - k.ranks[id], 0)
        return { id, points, first, closer }
      })
      .sort((a, b) => b.points - a.points || b.first - a.first || b.closer - a.closer)
  }
  get champion() {
    return this.end && this.table[0].id === 0
  }
  get challengeWon() {
    return !!this.last && got(this.last)
  }
  private store() {
    const { tune, run, legs, learned, wins, season, course, pick } = this
    writeProgress(cupSlot, { tune, run, legs, learned, wins, season, course, pick })
  }
  fit(i: number) {
    if (i === -1 || (seat(i) && this.learned & (1 << i))) {
      this.tune = i
      this.store()
    }
  }
  hasDriver(id: number) {
    return this.legs.some((l) => l.pick === id)
  }
  hasRoute(id: number) {
    return this.legs.some((l) => l.course === id)
  }
  private chooseNext(c?: number, p?: number) {
    if (this.end) {
      this.course = this.last!.course
      this.pick = this.last!.pick
      return
    }
    this.course = seat(c) && !this.hasRoute(c) ? c : [0, 1, 2].find((i) => !this.hasRoute(i))!
    this.pick = seat(p) && !this.hasDriver(p) ? p : [0, 1, 2].find((i) => !this.hasDriver(i))!
  }
  choose(course: number, pick: number) {
    if (this.end || !seat(course) || !seat(pick) || this.hasRoute(course) || this.hasDriver(pick)) return
    this.course = course
    this.pick = pick
    this.store()
  }
  finish(r: Race) {
    if (
      this.end ||
      r.mode !== this.mode ||
      r.cars.length !== 4 ||
      !r.league ||
      r.cars[0].human !== true ||
      r.deadline === undefined ||
      r.hunt?.pick !== this.pick
    )
      return false
    const player = r.cars[0]
    const ranks = [player, ...[0, 1, 2].map((n) => r.cars.find((p) => p.rival?.index === n)!)].map((p) => p?.place)
    const record: Leg = { course: this.course, pick: this.pick, ranks, time: player.arrived ?? 0, read: r.hunt.read }
    if (!validLeg(record)) return false
    this.legs.push(record)
    if (got(record)) this.learned |= 1 << this.pick
    if (this.champion) this.wins++
    this.chooseNext()
    this.store()
    return true
  }
  newRun() {
    if (!this.end) return
    this.run = ((this.run * 48271) % 80000000) + 1
    this.legs = []
    this.season++
    this.chooseNext()
    this.store()
  }
}

// Hold a real slipstream for one second before passing the chosen driver.
// A break costs twice the charge rate. Once heard, that signal is yours.
export type Hunt = { pick: number; ticks: number; read: boolean; flashed: number }
export function lockOn(r: Race) {
  const h = r.hunt
  if (!h || h.read || r.relay) return
  const p = r.cars[0],
    q = r.cars.find((a) => a.rival?.index === h.pick)
  if (!q || q.arrived !== undefined || p.arrived !== undefined || r.t < 90) return
  const d = q.s - p.s
  const lined =
    r.mode === 'side'
      ? p.duck === q.duck && !p.jump && !q.jump && p.branch?.lane === q.branch?.lane
      : Math.abs(q.x - p.x) < 0.22
  h.ticks = Math.max(0, h.ticks + (lined && d > 4 && d < 26 && !p.hit && p.draft ? 1 : -2))
  if (h.ticks >= 60) {
    h.read = true
    h.flashed = r.t
    p.charge = Math.min(100, p.charge + 24)
    return true
  }
  return false
}
