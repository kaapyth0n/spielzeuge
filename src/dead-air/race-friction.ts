import type { Driver } from './races'
import { B } from './engine'
import { lip, grade } from './race-switch'
import { carAngle, rainfall } from './race-tyres'

const clip = (v: number) => Math.max(0, Math.min(1, v))
function range(v: number, a: number, b: number) {
  const x = clip((v - a) / (b - a))
  return x * x * (3 - 2 * x)
}

export function clearance(p: Driver) {
  // Flight includes the height of the ramp. The rising axle has traction
  // until it clears the actual lip. The descending axle meets the road.
  const ramp = p.jumpLine && p.pitch > 0
  return Math.max(0, (p.flight ?? 0) - (ramp ? lip * grade : 0))
}

// One contact patch estimate for all three views, replay and sound.
// Read the race clock for impulses so leaving a bend cannot replay a tap.
export function friction(p: Driver, t: number) {
  const brake = p.arrived === undefined ? !!(p.key & B) : t - p.arrived > 37
  const wet = Math.max(p.water ?? 0, rainfall(p.s))
  const speed = range(p.v, 0.14, 1.44)
  const heading = carAngle(p)
  const direction = Math.atan2((p.vx + (p.slide ?? 0)) * 6.3, Math.max(0.45, p.v)) - heading
  const gap = clearance(p)
  const contact = 1 - range(gap, 0.008, 0.153)
  const rolling = contact * range(p.v, 0.036, 0.55)
  const rail = p.arrived === undefined ? Math.sign(p.x) * clip((p.rail ?? 0) / 8) * rolling : 0
  // Slip and lateral load saturate before the tyre slides. A sustained
  // brake slide influences the rear axle, not the front steering rack.
  const slip = p.slip ?? Math.abs(direction) * 3.1
  const demand = range(slip, 0.084, 0.368 - 0.054 * wet)
  const trail = range(p.drift, 0, 13)
  const load = range(Math.abs(p.roll ?? 0), 0.004, 0.022)
  const scrub = rolling * clip(demand * 0.63 + trail * 0.62 + load * 0.34 + (brake ? 0.22 * speed : 0))
  const slide = rolling * range(scrub, 0.382, 0.973)
  const spray = rolling * Math.max(wet, p.cooling ? 0.96 : 0)
  const touch = p.touch
  const age = touch ? t - touch.tick : Infinity
  const force = touch && age >= 0 && age < 14 ? range(touch.force, 0.012, 0.322) * (1 - age / 14) ** 2 : 0
  return { brake, gap, contact, wet, speed, rolling, direction, rail, load, scrub, slide, spray, force }
}
export type Friction = ReturnType<typeof friction>
