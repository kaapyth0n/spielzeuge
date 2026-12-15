import type { Driver } from './races'
import { B, L, R, type Lang } from './engine'

export const releaseAt = 7
export const settleTicks = 26
const threshold = 0.00017

// One clean exit per bend, for every driver. The change of curvature on
// the next bend unlocks a second boost. Crossing the lane marker doesn't.
export function banked(p: Driver, bend: number) {
  return (p.banked ?? 0) * bend > 0
}

export function readyToRelease(p: Driver) {
  return p.drift >= releaseAt && p.sideSlip !== p.banked && (p.heading ?? 0) * (p.sideSlip ?? 0) > 0.097
}

// One prompt for the WebGL and software instruments. These states
// reflect the live tyre load, including the instant it is lost.
const messages = {
  hold: { ru: 'ДЕРЖИ B', de: 'B HALTEN', en: 'HOLD B' },
  release: { ru: 'ОТПУСТИ B', de: 'B LOSLASSEN', en: 'RELEASE B' },
  centre: { ru: 'ВЫРОВНЯЙ', de: 'GERADE LENKEN', en: 'STRAIGHTEN' },
  clean: { ru: 'ЧИСТЫЙ ВЫХОД', de: 'DRIFT-SCHUB', en: 'DRIFT BOOST' },
}
export function turnCue(p: Driver, lang: Lang) {
  if (p.settle) return messages.centre[lang]
  if (readyToRelease(p)) return messages.release[lang]
  if (p.drift && p.sideSlip !== p.banked) return messages.hold[lang]
  if (p.event === 'skid' && p.flash) return messages.clean[lang]
  return ''
}

// Called after the gate and both contact passes. A car shoved straight by
// the rail or by a neighbour hasn't caught its slide. The release window
// belongs to the steering model, so a player can unwind OR countersteer.
export function cornerExit(p: Driver, bend: number) {
  const steering = Number(!!(p.key & R)) - Number(!!(p.key & L))
  if ((p.banked ?? 0) * bend < -threshold) p.banked = 0
  if (
    p.hit ||
    p.lock ||
    p.arc ||
    p.jumpLine ||
    p.cooling ||
    p.rail ||
    p.scrape ||
    p.contact ||
    p.arrived !== undefined
  ) {
    p.drift = p.settle = 0
    return 0
  }
  if (p.key & B) {
    p.settle = 0
    if (bend * steering > threshold && p.v > 0.71) {
      if (p.sideSlip !== steering) p.drift = 0
      p.sideSlip = steering
      p.drift = Math.min(28, p.drift + 1)
    } else p.drift = Math.max(0, p.drift - 1)
    return 0
  }
  if (p.drift) {
    if (readyToRelease(p)) {
      p.settle = settleTicks
      p.impulse = 34 + Math.round(0.8 * p.drift)
    }
    p.drift = 0
  }
  if (!p.settle) return 0
  p.settle--
  if (Math.abs(p.heading ?? 0) > 0.112 || Math.abs(p.vx + (p.slide ?? 0)) > 0.015 || (p.slip ?? 0) > 0.25) return 0
  p.banked = p.sideSlip
  p.settle = 0
  return p.impulse ?? 0
}
