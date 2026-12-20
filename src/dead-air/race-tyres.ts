import type { Driver } from './races'

const bound = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
const weight = (x: number, a: number, b: number) => {
  const d = bound((x - a) / (b - a), 0, 1)
  return d * d * (3 - 2 * d)
}
// The renderers and all clients traverse exactly the same wet patches.
// Keeping this here avoids pulling Three.js into the rules or server.
export const rainfall = (s: number) =>
  (0.32 * weight(s, 1214, 1253) + 0.68 * weight(s, 1268, 1560)) *
  (1 - 0.36 * weight(s, 2150, 2374)) *
  (1 - weight(s, 2361, 2390))

export const deckRise = (s: number) =>
  3.14 * Math.sin(s / 143 + 0.921) + 1.594 * Math.sin(s / 204 - 0.421) + 1.181 * Math.sin(s / 98 - 1.612)
export const bankAngle = (bend: number) => bound(-bend * 61, -0.063, 0.063)
export const carAngle = (p: Pick<Driver, 'vx' | 'heading'>) => p.heading ?? p.vx * 4.85
export const shoulder = 0.805
const axis = 6.3
export function edgeOfRoad(p: Driver, direction: number) {
  const angle = carAngle(p)
  const outward = Math.sin(angle) * direction
  const reach = 1.35 * Math.abs(Math.cos(angle)) + outward * (outward > 0 ? 3.77 : -1.15)
  return Math.min(shoulder, (6.68 - reach) / axis)
}
// The outer ramp edge is at 1.62 m. Reserve a little extra space
// for body roll and the curvature across the wheelbase.
export function besideRamp(p: Driver, side: number) {
  const turn = carAngle(p)
  const reach = side * Math.sin(turn)
  return (1.56 - 1.35 * Math.cos(turn) - reach * (reach > 0 ? 3.77 : -1.15)) / axis
}
export function apronLimit(p: Driver, x: number) {
  if (p.channel) x = p.channel * Math.max(p.curb ?? -1, p.channel * x)
  if (!p.apron) return x
  return p.apron * Math.min(p.apron * x, besideRamp(p, p.apron))
}
export function driveTyres(
  p: Driver,
  steering: number,
  bend: number,
  braking: boolean,
  lift: boolean,
  breakwater = false
) {
  if (p.arc) {
    // The rack and body can still yaw slightly in flight, but the
    // launch vector cannot change direction until a physical contact.
    p.rack = (p.rack ?? 0) * 0.8 + steering * 0.021
    const yaw = p.arc.heading + 0.045 * steering
    const heading = p.heading ?? 0
    p.heading = heading + bound((yaw - heading) * 0.098, -0.004, 0.004)
    p.roll = (p.roll ?? 0) * 0.92 + steering * 0.0007
    p.vx *= 0.99948
    p.x += p.vx
    p.slip = p.slide = 0
    railContact(p, p.vx)
    p.pressure = 0
    return p.v
  }
  // Road frame. Positive yaw points right. The rear axle travels along
  // its own velocity vector and takes time to follow the steering rack.
  const rain = rainfall(p.s),
    v = p.v
  const into = Math.sign(bend) * steering
  const fast = weight(v, 0.88, 1.66)
  const load = bound(Math.abs(bend) * v * v * 1030, 0, 1)
  const traction = (1 - (p.water ?? 0) * 0.32) * (1 - rain * 0.15) * (1 - 0.14 * fast - 0.125 * load)
  const air = p.flight > 1.82
  const target = steering * (braking ? 0.208 : lift ? 0.169 : 0.149) * (1 - 0.22 * fast)
  const steer = p.rack ?? 0
  p.rack = steer + bound((target - steer) * 0.47, -0.047, 0.047)
  // The rack can move at rest. The tyres need forward travel to turn
  // the body or carry it sideways, even on a full-lock grid start.
  const rolling = bound(v / 0.72, 0, 1)
  const angle = carAngle(p)
  const turn = braking && into > 0 ? 0.076 * steering : 0
  const align = air ? 0.18 : braking ? 0.36 : 0.29
  const slipYaw = bound(p.swing, -0.11, 0.11)
  const goal = p.rack + turn + slipYaw
  p.heading = angle + rolling * bound((goal - angle) * align, -0.036, 0.036)
  if (p.channel && p.curb !== undefined && p.curb > 0 && p.channel * p.x > 0 && p.contact)
    p.heading = bound(p.heading, -Math.max(0.074, Math.abs(angle) - 0.027), Math.max(0.074, Math.abs(angle) - 0.027))
  // Contact patches saturate sooner when loaded or wet. Vary load with
  // steering speed and drive torque, then transfer braking weight forwards.
  // The ribbed take-off panel trades steering lock for longitudinal
  // stability. A longer press while on it sets the departure angle.
  const ramp = breakwater && p.jumpLine
  const grip = ramp ? 0.41 : air ? 0.124 : (braking ? 0.403 : lift ? 0.33 : 0.27) * traction
  const radius = braking ? 0.0355 : lift ? 0.029 : 0.026
  const effectiveTurn = (p.rack * 0.65 + p.heading * 0.35) / (braking ? 0.208 : lift ? 0.169 : 0.149)
  const lateral = ramp
    ? (0.0122 * v * effectiveTurn) / (1 - 0.22 * fast)
    : rolling * radius * effectiveTurn * (1 - 0.09 * load) * (1 - 0.048 * rain)
  const inertia = bound(
    (1 + (p.water ?? 0) * 0.22) * -bend * 6.3 * v * v * (braking ? 0.36 : lift ? 0.62 : 1) * (1 + rain * 0.14),
    -0.0116,
    0.0116
  )
  const flow = (p.slide ?? 0) + (inertia - (p.slide ?? 0)) * (air ? 0.082 : 0.25)
  p.slide = flow
  const impulse = bound((lateral - p.vx) * grip, -0.0085, 0.0085)
  p.vx = bound(p.vx + impulse, -0.037, 0.037)
  const slip = Math.atan2((p.vx + flow) * axis, Math.max(0.45, v)) - p.heading
  p.slip = air ? 0 : Math.min(1, Math.abs(slip) * 3.1)
  p.roll = bound((p.roll ?? 0) * 0.81 + impulse * 0.71 + bend * v * v * 0.99, -0.036, 0.036)
  const dx = bound(p.vx + flow, -0.041, 0.041)
  const initial = p.x
  p.x += dx
  const guarded = apronLimit(p, p.x)
  if (guarded !== p.x) {
    p.vx *= 0.38
    p.rack *= 0.55
    p.heading *= 0.87
    p.x = guarded
  }
  railContact(p, dx, steering)

  // Contacts can skip a frame as the suspension settles. Give a glancing
  // brush 150 ms of grace. Scrub only while pushing into the barrier,
  // never when a rival shoves us there or the driver unwinds the wheel.
  const pressing = steering * p.x > 0 && (p.rail ?? 0) >= 7 && !p.contact && !p.jumpLine && !p.flight
  p.pressure = bound((p.pressure ?? 0) + (pressing ? 1 : -5), 0, 30)
  if (pressing) p.v *= 1 - 0.008 * weight(p.pressure, 9, 30)
  if (p.jumpLine || p.flight || p.channel || p.apron) return p.v

  // A tighter radius covers more centreline stations per metre. In
  // road units curvature is bend * axis, lateral offset is x * axis.
  // Project the actual change of lane onto the forward axis. Soften
  // both corrections to keep short digital steering taps forgiving.
  const arc = bound(bend * axis * axis * (p.x + initial) * 0.5, -0.03, 0.03)
  const crossing = ((p.x - initial) * axis) / Math.max(0.45, p.v)
  return p.v / (1 - 0.8 * arc) / Math.sqrt(1 + 0.5 * crossing * crossing)
}
function railContact(p: Driver, dx: number, steering = 0) {
  const limit = edgeOfRoad(p, Math.sign(p.x))
  const edge = Math.abs(p.x) - limit
  if (edge > 0) {
    // Scrub once on an angled hit, then maintain tangent velocity on a
    // glancing rub. Holding a direction against a rail must still cost time.
    const outward = Math.sign(p.x)
    p.x = outward * limit
    const force = Math.max(0, dx * outward)
    const impact = force > 0.007 && !p.rail
    p.v *= impact ? 1 - Math.min(0.105, force * 2.7) : 0.9994
    // On the outside of a bend the slide can still push the body into
    // the rail while the tyres pull away. Preserve that inward grip so
    // it can build across ticks and overcome the slide.
    const away = steering * outward < 0
    if (!away || p.vx * outward > 0) p.vx = -outward * Math.min(0.009, Math.abs(p.vx) * (impact ? 0.23 : 0.04))
    if (!away || (p.rack ?? 0) * outward > 0) p.rack = (p.rack ?? 0) * 0.53
    if (!away || (p.heading ?? 0) * outward > 0) p.heading = (p.heading ?? 0) * 0.82
    p.rail = 9
    if (!p.jumpLine) p.scrape = 8
    p.drift = 0
  } else if (p.rail) p.rail--
}
