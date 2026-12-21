import type { Driver, Race } from './races'
import { slots, writeProgress } from './progress'

export const club = 899031
const interval = 5
type Frame = [number, number, number, number, number]
type Tape = { time: number; frames: Frame[]; headings?: number[] }
export type Mirage = Pick<Driver, 's' | 'x' | 'vx' | 'flight' | 'pitch' | 'heading'> & { delta: number }
const frame = ({ s, x, vx, flight, pitch }: Driver): Frame => [
  Math.round(s * 10),
  Math.round(x * 1000),
  Math.round(vx * 1e4),
  Math.round(flight * 100),
  Math.round(pitch * 1e3),
]
const at = (a: Frame, b: Frame, amount: number, k: number) => a[k] + (b[k] - a[k]) * amount
export function stamp(t: number) {
  return clock(Math.round((t * 1000) / 60))
}

function clock(ms: number) {
  return (
    Math.floor(ms / 60000) +
    ':' +
    String(Math.floor(ms / 1000) % 60).padStart(2, '0') +
    '.' +
    String(ms % 1000).padStart(3, '0')
  )
}
// Normal laps keep the compact millisecond dial. At the line we can
// resolve two times in the same display bin from their interpolated tick.
// Round once before splitting, including across a second or minute boundary.
export function photoClose(r: Race, time: number) {
  return r.cars.some((q) => q.arrived !== undefined && q.arrived !== time && Math.abs(q.arrived - time) < 0.06)
}
export function photoStamp(r: Race, time: number) {
  if (!photoClose(r, time)) return stamp(time)
  const us = Math.round((time * 1e6) / 60)
  return clock(Math.floor(us / 1000)) + String(us % 1000).padStart(3, '0')
}

function restore(key: string): Tape | undefined {
  try {
    const tape = JSON.parse(localStorage.getItem(key) || 'null')
    if (
      !tape ||
      !Number.isFinite(tape.time) ||
      tape.time < 1200 ||
      tape.time > 5400 ||
      !Array.isArray(tape.frames) ||
      tape.frames.length !== Math.ceil(tape.time / interval) + 1
    )
      return
    let s = -1
    for (const f of tape.frames) {
      if (
        !Array.isArray(f) ||
        f.length !== 5 ||
        !f.every(Number.isSafeInteger) ||
        f[0] <= s ||
        f[0] > 36000 ||
        Math.abs(f[1]) > 930 ||
        Math.abs(f[2]) > 2000 ||
        Math.abs(f[3]) > 700 ||
        Math.abs(f[4]) > 500
      )
        return
      s = f[0]
    }
    if (
      !Array.isArray(tape.headings) ||
      tape.headings.length !== tape.frames.length ||
      tape.headings.some((v: number) => !Number.isSafeInteger(v) || Math.abs(v) > 540)
    )
      delete tape.headings
    return tape as Tape
  } catch {
    return
  }
}
export class Timelapse {
  best?: Tape
  // Keep the old moving-start tape intact. It can pace the first lap
  // but cannot veto a standing-start personal record on either road.
  archive?: Tape
  private readonly key: typeof slots.sunset | typeof slots.breakwater
  constructor(breakwater = false) {
    this.key = breakwater ? slots.breakwater : slots.sunset
    this.archive = restore(breakwater ? slots.breakwaterArchive : slots.sunsetArchive)
    this.best = restore(this.key)
  }
  forget() {
    this.best = this.archive = this.rival = undefined
    this.take = []
    this.headings = []
    this.record = this.active = false
  }
  private take: Frame[] = []
  private headings: number[] = []
  private line = 0
  record = false
  rival: Mirage | undefined
  active = false
  select(race: Race, clubMode: boolean) {
    this.active = clubMode
    this.record = false
    this.rival = undefined
    this.line = 0
    this.headings = clubMode ? [0] : []
    this.take = clubMode ? [frame(race.cars[0])] : []
  }
  tick(race: Race) {
    if (!this.active) return
    const { t, cars, finish } = race
    const p = cars[0]
    if (p.dnfStation !== undefined || (p.arrived !== undefined && t > Math.ceil(p.arrived))) {
      this.rival = undefined
      return
    }
    const end = p.s >= finish
    if (t % interval === 0 || end) {
      this.take.push(frame(p))
      this.headings.push(Math.round((p.heading ?? p.vx * 4.85) * 1000))
    }
    const pace = this.best ?? this.archive
    if (pace && t < pace.time) {
      const { time, frames } = pace
      const index = Math.floor(t / interval)
      const f = frames[index],
        g = frames[index + 1],
        part = (t % interval) / Math.min(interval, time - index * interval)
      while (this.line < frames.length - 2 && frames[this.line + 1][0] < p.s * 10) this.line++
      const x = frames[this.line][0],
        y = frames[this.line + 1][0]
      const cross = this.line * interval + ((p.s * 10 - x) / (y - x)) * Math.min(interval, time - this.line * interval)
      const yaw = pace.headings
      this.rival = {
        heading: yaw ? (yaw[index] + (yaw[index + 1] - yaw[index]) * part) * 0.001 : undefined,
        s: at(f, g, part, 0) * 0.1,
        x: at(f, g, part, 1) * 0.001,
        vx: at(f, g, part, 2) * 0.0001,
        flight: at(f, g, part, 3) * 0.01,
        pitch: at(f, g, part, 4) * 0.001,
        delta: (t - cross) / 60,
      }
    } else if (pace && !end) {
      const f = pace.frames.at(-1)!
      this.rival = { s: finish, x: f[1] / 1000, vx: 0, flight: 0, pitch: 0, delta: (t - pace.time) / 60 }
    } else this.rival = undefined
    const crossed = p.arrived ?? t
    if (end && (!this.best || crossed < this.best.time)) {
      this.best = { time: crossed, frames: this.take.slice(), headings: this.headings.slice() }
      this.record = true
      writeProgress(this.key, this.best)
    }
  }
}
