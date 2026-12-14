import type { Driver } from './races'
import { deckRise } from './race-tyres'

// Captured exactly once, immutable even when a splice crosses the lip.
// The road is level across the ramp's width and straight through landing.
export type Arc = Readonly<{
  entry: number
  time: number
  vy: number
  gravity: number
  slope: number
  heading: number
}>

const slope = (s: number) => deckRise(s + 0.5) - deckRise(s - 0.5)
export function vault(p: Driver, t: number, entry: number, lip: number, grade: number) {
  const from = entry + lip
  if (!p.arc) {
    // Interpolate the instant the rear axle cleared the lip. The sprung
    // deck unloads the suspension. Downforce limits the fastest launches.
    const v = p.v
    p.arc = {
      entry,
      time: t - Math.max(0, Math.min(1, (p.s - from) / Math.max(0.05, v))),
      vy: 0.088 + 0.037 * v,
      gravity: 0.00345 + 0.00034 * Math.max(0, v * v - 1.44) + 0.00047 * Math.max(0, v * v - 2.56),
      slope: slope(from),
      heading: p.heading ?? 0,
    }
    p.vx += p.slide ?? 0
    p.slide = 0
    p.curb = p.apron = p.channel = 0
  }
  const arc = p.arc
  const age = Math.max(0, t - arc.time)
  const rise = deckRise(from) - deckRise(p.s) + arc.slope * (p.s - from)
  const h = lip * grade + rise + age * (arc.vy - 0.5 * arc.gravity * age)
  p.flight = Math.max(0, h)
  if (h <= 0) {
    p.arc = undefined
    p.jumpLine = p.pitch = 0
    return false
  }
  const climb = (arc.vy - arc.gravity * age) / Math.max(0.5, p.v) + arc.slope - slope(p.s)
  // Follow velocity in the air. Level before the front tyres touch down.
  const goal = Math.atan(Math.max(-h * 0.2, climb))
  p.pitch += Math.max(-0.022, Math.min(0.039, goal - p.pitch))
  p.pitch = Math.max(p.pitch, Math.atan(-h * 0.201))
  return true
}
