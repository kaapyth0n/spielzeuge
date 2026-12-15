import { railY, type Branch } from './race-branches'
import { jumpHeight, type Driver } from './races'

export const radius = 12.5
export const axle = 30
export const pivot = 24

// A circular tyre touches a steep rail to the side of the axle. Sample
// the lower arc every 15 degrees, in the same units as the drawing.
const arc = Array.from({ length: 9 }, (_, k) => {
  const angle = ((k - 4) * Math.PI) / 12
  return { x: radius * Math.sin(angle), y: radius * Math.cos(angle) }
})

export function rideRail(q: Branch, s: number, speed: number, wireScale: number) {
  function height(x: number) {
    let y = radius
    for (const pt of arc) {
      const rail = railY(q, s + (x + pt.x) / speed) * wireScale
      y = Math.max(y, rail + pt.y)
    }
    return y
  }
  // The projected wheelbase shortens with pitch. atan2 remains stable on
  // steep descents, where the first height difference can exceed the base.
  let slope = 0,
    lift = 0
  for (let i = 0; i < 4; i++) {
    const x = axle * Math.cos(slope)
    const back = height(-x),
      front = height(x)
    slope = Math.atan2(back - front, 2 * x)
    lift = (back + front) / 2
  }
  return { slope, lift }
}

export function airborne(p: Driver) {
  const b = p.branch!
  // Pitch picks up after separation and returns to zero by touchdown.
  const pitch = 0.29 * Math.sin((Math.PI * 2 * p.jump) / 49)
  const phase = p.flip ? 1 - p.flip / b.duration : 0
  // A stunt that runs out of air unwinds before impact. The red trail
  // signals the failed attempt before the game applies its landing penalty.
  const failed = p.flip > p.jump
  const left = failed ? Math.min(1, p.jump / 16) : 1
  const turn =
    (b.trick === 1 ? 1 : -1) *
    Math.PI *
    2 *
    (phase - 0.065 * Math.sin(phase * Math.PI * 2)) *
    left *
    left *
    (3 - 2 * left)
  const angle = pitch + turn
  const clearance = axle * Math.abs(Math.sin(angle)) + (pivot - radius) * Math.cos(angle) + radius
  return { angle, lift: Math.max(clearance, pivot + jumpHeight(p) * 66), failed }
}
