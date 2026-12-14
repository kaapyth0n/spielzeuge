import type { Tide } from './tide'
import { dist, pt } from './port'

// The steam valves sit on the maintenance spur under Works Road.
// Nothing in this vignette owns the camera, the pathfinder or a quest slot.
export const grates = [pt(0, 54.4), pt(-10.9, 48.66), pt(-23.7, 48.66)]
const hidden = -100
interface Echo {
  index: number
  press: number
  tries: number
  at: number
  ring: number
  missed: number
  planted: number
}
function empty(): Echo {
  return { index: -1, press: Infinity, tries: 0, at: -1, ring: Infinity, missed: Infinity, planted: Infinity }
}
const memory = new WeakMap<Tide, Echo>()
function state(g: Tide) {
  let s = memory.get(g)
  if (!s) memory.set(g, (s = empty()))
  return s
}
const ageSince = (clock: number, t: number) => (clock < t ? hidden : clock - t)
export function undertow(g: Tide) {
  const p = g.p,
    s = state(g)
  const age = p.clock - 1.3
  return {
    age: p.below || p.room || p.drained || p.trainUsed || p.saved || age < -1.3 ? hidden : age,
    found: p.sluice,
    ring: ageSince(p.clock, s.ring),
    at: s.at,
    press: ageSince(p.clock, s.press),
    index: s.index,
  }
}
export function nearGrate(g: Tide) {
  const p = g.p
  if (
    p.room ||
    p.below ||
    p.sluice === 7 ||
    p.ride ||
    p.train >= 0 ||
    p.escort >= 0 ||
    p.job >= 0 ||
    p.radio.on ||
    g.loft.active ||
    g.leap.air ||
    g.leap.elevated ||
    g.battle.active ||
    g.battle.outcome
  )
    return -1
  return grates.findIndex((q, i) => !(p.sluice & (1 << i)) && dist(q, p) < (i ? 2.45 : 2.17))
}
export function beat(g: Tide) {
  const s = state(g)
  const elapsed = ageSince(g.p.clock, s.press)
  const target = [1.15, 1.42, 1.65][s.index] || 1.15
  const span = [0.35, 0.3, 0.26][s.index] || 0.35
  const margin = span + Math.min(0.35, s.tries * 0.14)
  const ready = elapsed >= target - margin && elapsed <= target + margin
  return { elapsed, target, margin, ready, retry: s.tries > 0, missed: ageSince(g.p.clock, s.missed) }
}
function release(s: Echo) {
  s.index = -1
  s.press = Infinity
  s.tries = 0
  s.missed = Infinity
  s.planted = Infinity
}
export function onGrate(g: Tide, i: number) {
  if (i < 0 || g.speed > 0.5) return false
  const q = grates[i],
    p = g.p
  return Math.abs(p.x - q.x) < (i ? 1.18 : 0.64) && Math.abs(p.z - q.z) < (i ? 0.8 : 1.28)
}
function collect(g: Tide, i: number, manual: boolean) {
  const s = state(g)
  release(s)
  s.at = i
  s.ring = g.p.clock
  g.p.sluice |= 1 << i
  if (manual) g.p.synchrony |= 1 << i
  if (g.p.sluice === 7) g.gain(60, 0)
  return 'answer' as const
}
export function advanceGrate(g: Tide) {
  const s = state(g)
  const near = nearGrate(g)
  if (s.index < 0) {
    // Crossing at speed has no cost or compulsory interaction. Standing on
    // the plate supplies a third knock even for a player who cannot time it.
    if (onGrate(g, near)) {
      if (!Number.isFinite(s.planted)) s.planted = g.p.clock
      if (g.p.clock - s.planted >= 0.45) tapGrate(g)
    } else s.planted = Infinity
    return
  }
  if (near !== s.index) {
    release(s)
    return
  }
  const b = beat(g)
  if (b.elapsed > b.target + b.margin) {
    if (onGrate(g, near)) return collect(g, near, false)
    // Do not keep chiming by an idle listener at the edge of a valve.
    if (s.tries >= 2) {
      release(s)
      return
    }
    s.tries++
    s.missed = g.p.clock
    s.press = g.p.clock + 0.82
  }
}
export function tapGrate(g: Tide) {
  const i = nearGrate(g)
  if (i < 0) return
  const s = state(g)
  if (s.index !== i) {
    release(s)
    s.index = i
    s.press = g.p.clock
    return 'start'
  }
  const b = beat(g)
  if (!b.ready) {
    // Ignore key repeat, touch bounce and a second hit in the same beat.
    if (b.elapsed < 0.24) return 'rest'
    s.tries++
    s.missed = g.p.clock
    s.press = g.p.clock + 0.82
    return 'early'
  }
  return collect(g, i, true)
}
