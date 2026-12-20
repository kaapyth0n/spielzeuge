import type { Fx } from './engine'
import type { Race, Driver } from './races'
import { carAngle, edgeOfRoad, deckRise, bankAngle, apronLimit } from './race-tyres'

// Bounds are taken from the finished body meshes, including spoilers and
// mirrors. Local origin is the centre of the REAR axle in both renderers.
const width = 1.35,
  centre = 1.31,
  half = 6.3
export { width as hullWidth, centre as hullCentre }
export function footprint(race: Pick<Race, 'course'>, p: Driver) {
  const u = half * (race.course(p.s + 0.5) - race.course(p.s - 0.5))
  const road = Math.atan(u)
  const angle = road + carAngle(p)
  const c = Math.cos(angle),
    s = Math.sin(angle)
  let offset = p.x * half
  let shift = 0
  if (p.flight > 0) {
    // Lifting off the deck also moves a car to the inside of a banked
    // corner. Project the viaduct normal into the horizontal contact plane.
    const slope = deckRise(p.s + 0.5) - deckRise(p.s - 0.5)
    const bank = bankAngle((race.course(p.s + 6) + race.course(p.s - 6) - 2 * race.course(p.s)) / 36)
    offset = offset * Math.cos(bank) - p.flight * Math.sin(bank)
    shift = (-p.flight * Math.cos(bank) * slope) / Math.sqrt((1 + u * u + slope * slope) * (1 + u * u))
  }
  offset /= Math.sqrt(1 + u * u)
  return {
    x: half * race.course(p.s) + offset + centre * s + shift * u,
    z: p.s - offset * u + centre * c + shift,
    c,
    s,
    length: p.chassis === 4 ? 2.49 : 2.41,
  }
}
type Hull = ReturnType<typeof footprint>
function overlap(a: Hull, b: Hull) {
  // Four axes of the two oriented rectangles. Use horizontal coordinates
  // in the actual curved viaduct, not an axis-aligned lane approximation.
  const dx = b.x - a.x,
    dz = b.z - a.z
  const c = Math.abs(a.s * b.s + a.c * b.c)
  const s = Math.abs(a.s * b.c - a.c * b.s)
  const near = dx * a.c - dz * a.s,
    along = dx * a.s + dz * a.c
  const sa = width * (1 + c) + b.length * s - Math.abs(near)
  if (sa <= 0) return
  const aa = a.length + b.length * c + width * s - Math.abs(along)
  if (aa <= 0) return
  const far = dx * b.c - dz * b.s,
    behind = dx * b.s + dz * b.c
  const sb = width * (1 + c) + a.length * s - Math.abs(far)
  if (sb <= 0) return
  const ab = b.length + a.length * c + width * s - Math.abs(behind)
  if (ab <= 0) return
  const cross = Math.min(sa, sb),
    length = Math.min(aa, ab)
  return { cross, length, sign: (sa < sb ? near : far) < 0 ? -1 : 1, forward: (aa < ab ? along : behind) < 0 ? -1 : 1 }
}
const clamp = (p: Driver, v: number) =>
  apronLimit(p, Math.abs(v) > 0.646 ? Math.sign(v) * Math.min(Math.abs(v), edgeOfRoad(p, Math.sign(v))) : v)
const live = (p: Driver) => p.arrived === undefined && p.dnfStation === undefined
const smooth = (a: number, b: number, t: number) => a + (b - a) * t

function response(r: Race, a: Driver, b: Driver, side: boolean, sign: number, fx: (id: Fx) => void) {
  const leader = a.s >= b.s ? a : b
  const follower = leader === a ? b : a
  const closing = follower.v - leader.v
  if (!live(leader) || !live(follower)) {
    // The classified car, and only that car, gives way when the second
    // participant has yet to cross. Never transfer an artificial boost to it.
    if (side) {
      if (!live(a)) a.vx = Math.min(0, a.vx * sign) * sign
      if (!live(b)) b.vx = Math.max(0, b.vx * sign) * sign
    }
    return
  }
  const impact = side ? Math.max(0, (a.vx - b.vx) * sign * half) : Math.max(0, closing)
  if (side) {
    const j = (impact * 0.58) / half
    a.vx -= sign * j
    b.vx += sign * j
  } else if (closing > 0) {
    // Inelastic bumper contact. A glancing scrape carries more momentum.
    const impulse = Math.min(closing * 0.54, 0.135)
    leader.v += impulse
    follower.v = Math.min(leader.v, follower.v - impulse)
  }
  if (a.contact || b.contact || impact < 0.03) return
  const touch = { tick: r.t, force: Math.min(0.6, impact) }
  a.touch = { ...touch, x: side ? sign : 0, z: side ? -1.3 : leader === a ? 0.95 : -3.4 }
  b.touch = { ...touch, x: side ? -sign : 0, z: side ? -1.3 : leader === b ? 0.95 : -3.4 }
  const dir = follower === b ? sign : -sign
  const attack = (follower.boost || follower.burst > 0) && !follower.hit && closing > 0.036
  a.contact = b.contact = 27
  leader.scrape = follower.scrape = 15
  const jolt = Math.min(0.076, impact * 0.32)
  follower.swing = dir * jolt
  leader.swing = -dir * jolt
  if (attack) {
    const clear = Math.abs(leader.x + dir * 0.46) < edgeOfRoad(leader, dir) ? dir : -dir
    // Load the outside tyres. Getting past still needs an open lane.
    follower.vx = smooth(follower.vx, 0.025 * clear, 0.62)
    if (r.relay && follower.human && leader.human) r.relay.draft(r, follower, leader)
    follower.call = { type: 'contact', until: r.t + 25 }
    if (follower.human) fx('snap')
  } else {
    if (!side) follower.call = { type: 'contact', until: r.t + 25 }
    if (a.human || b.human) fx(impact > 0.19 ? 'hit' : 'snap')
  }
}

// Measure both overhangs from the rear axle. The tall roof rack on
// chassis 4 reaches 2.075 m. A nose-down landing adds up to another
// half metre even on the lower cars. Include room for suspension roll.
function clearance(upper: Driver, lower: Driver) {
  const roof = lower.chassis === 4 ? 2.16 : 1.65
  const drop = Math.max(-3.76 * upper.pitch, 1.14 * upper.pitch)
  const lift = Math.max(3.76 * lower.pitch, -1.14 * lower.pitch)
  return Math.max(1.86, roof + drop + lift)
}
function above(a: Driver, b: Driver) {
  const h = a.flight - b.flight
  return Math.abs(h) > 1.86 && (h > 0 ? h > clearance(a, b) : -h > clearance(b, a))
}

// A slower car can pass under the jumper. If it is still underneath
// during descent, skim above the roof and slide into a free slot instead
// of projecting a metre sideways when the height threshold is crossed.
function landing(r: Race, p: Driver) {
  const was = p.vault ?? 0
  if (was <= 0 || p.flight >= was) return
  const drop = Math.max(0, was - 0.295)
  p.flight = Math.max(p.flight, drop)
  let floor = p.flight
  let clear = 0
  let shape: Hull | undefined
  for (const q of r.cars) {
    if (p === q || Math.abs(q.s - p.s) > 6.75 || was - (q.vault ?? 0) < 1.86) continue
    const roof = q.flight + clearance(p, q) + 0.025
    if (roof > was + 0.045 || roof < p.flight || !overlap((shape ??= footprint(r, p)), footprint(r, q))) continue
    floor = Math.max(floor, roof)
    clear = p.x > q.x ? 1 : -1
    if (Math.abs(q.x + clear * 0.465) > 0.78) clear *= -1
  }
  if (clear) {
    p.flight = floor
    p.vx = smooth(p.vx, clear * 0.026, 0.37)
    p.v = Math.min(1.9, p.v + 0.019)
    p.pitch = Math.max(p.pitch, Math.min(-0.035, p.pitch + 0.046))
  }
}
// Resolve a queue from both ends. The velocity response can only remove
// closing speed. The positional pass never writes to the race clock.
export function paintTrade(r: Race, fx: (id: Fx) => void, settle = false) {
  const cars = r.cars
  if (!settle)
    for (const p of cars)
      if (p.vault) {
        if (!p.jumpLine) {
          p.flight = 0
          p.pitch = 0
        }
        landing(r, p)
      }
  const poses: (Hull | undefined)[] = []
  let planned: number[] | undefined
  for (const p of cars)
    if (!live(p)) {
      planned ??= []
      planned[p.id] = p.s
      p.x = clamp(p, p.x)
    }
  // Normally the first unchanged sweep exits. A six-car bunch on a
  // banked run-out can take 39 alternating passes to unload the tail.
  for (let n = 0; n < 48; n++) {
    let changed = false
    for (let i = 0; i < cars.length; i++) {
      const a = cars[n % 2 ? cars.length - 1 - i : i]
      for (let j = i + 1; j < cars.length; j++) {
        const b = cars[n % 2 ? cars.length - 1 - j : j]
        if (Math.abs(a.s - b.s) > 7.1 || above(a, b)) continue
        const hit = overlap((poses[a.id] ??= footprint(r, a)), (poses[b.id] ??= footprint(r, b)))
        if (!hit) continue
        let { cross, length, sign, forward } = hit
        const mixed = live(a) !== live(b)
        const wa = mixed ? Number(!live(a)) : 0.5,
          wb = 1 - wa
        // A quick rear impact at a corner can close over half a metre
        // in one tick. Resolve along the approach when a lateral shift
        // would force the rear car sideways through the guard rail.
        // The next car in a run-out queue also inherits the distance
        // pushed from behind. Ignoring it turns a bumper hit into a
        // sideways pass that cuts the corner between two clear frames.
        const va = planned && !live(a) ? a.v + a.s - planned[a.id] : a.v
        const vb = planned && !live(b) ? b.v + b.s - planned[b.id] : b.v
        const closing = (va - vb) * forward
        // A slower, already classified car must keep rolling out of
        // the way even on a narrow bumper clip. A sideways correction
        // can leave the noses intersecting at the transponder instant.
        const rearHit = (mixed || cross > (closing > 0.28 ? 0.095 : 0.17)) && closing > 0.14 && length < closing + 0.16
        let side = cross < length && !rearHit && (n < 14 || cross < 0.01 || length > 0.2)
        if (mixed && side) {
          const room = (wa ? edgeOfRoad(a, -sign) + sign * a.x : edgeOfRoad(b, sign) - sign * b.x) * half
          if (room < cross + 0.01) side = false
        }
        if (side) {
          const delta = (sign * (cross * 1.028 + 0.0004)) / half
          let x = clamp(a, a.x - wa * delta),
            y = clamp(b, b.x + wb * delta)
          if (!mixed) {
            const blockedA = x - (a.x - wa * delta)
            const blockedB = y - (b.x + wb * delta)
            x = clamp(a, x + blockedB)
            y = clamp(b, y + blockedA)
          }
          // Parallel traffic between the tapered kerb and the outer
          // wall has no lateral escape. Scrub yaw before separating.
          if ((a.channel || b.channel) && !mixed && (y - x - b.x + a.x) * sign * half < cross - 0.0002) {
            for (const p of [a, b]) {
              p.heading = carAngle(p) * 0.79
              p.rack = (p.rack ?? 0) * 0.81
            }
          }
          a.x = x
          b.x = y
        } else {
          const delta = forward * (length * 0.995 + 0.0004)
          if (mixed) {
            if (wa) a.s -= delta
            else b.s += delta
          } else if (live(a)) {
            // Never undo a gate already crossed this tick or reverse an axle.
            const front = forward > 0 ? b : a,
              back = forward > 0 ? a : b
            const move = Math.min(back.v * 0.28, Math.abs(delta) * 0.55)
            back.s -= move
            front.s += Math.abs(delta) - move
          } else {
            a.s -= wa * delta
            b.s += wb * delta
          }
        }
        // The confirmation pass closes only the residual gap after
        // applying suspension height. Never impulse both bumpers twice.
        if (!settle) response(r, a, b, side, sign, fx)
        poses[a.id] = poses[b.id] = undefined
        changed = true
      }
    }
    if (!changed) break
  }
  // Transfer the distance actually displaced by bumper contact, once
  // for the whole queue. A door rub transfers no forward impulse. Never
  // change the throttle or crossing time of a driver still on the clock.
  if (planned && !settle)
    for (const p of cars) {
      if (live(p)) continue
      const push = p.s - planned[p.id]
      p.v = Math.max(0, p.v + Math.max(-0.135, Math.min(0.135, push)))
      if (Math.abs(push) > 0.08 && r.t - (p.touch?.tick ?? -Infinity) > 24)
        p.touch = { tick: r.t, x: 0, z: push > 0 ? 0.95 : -3.4, force: Math.min(Math.abs(push), 0.6) }
    }
}

// Arm once the other axle has a clear lead. Rocking side to side or
// touching its rear bumper never earns a pass, power-up or tape marker.
export function countPasses(r: Race) {
  for (const p of r.cars) {
    if (!live(p)) continue
    for (const q of r.cars) {
      if (p === q || !live(q)) continue
      const gap = p.s - q.s
      const bit = 1 << q.id
      if (gap < -3.1) p.trailing = (p.trailing ?? 0) | bit
      else if ((p.trailing ?? 0) & bit && (gap > 1.3 || (p.s >= r.finish && q.s < r.finish))) {
        p.passes++
        p.trailing = (p.trailing ?? 0) & ~bit
        if (!p.call || p.call.until <= r.t) p.call = { type: 'duel', until: r.t + 37 }
      }
    }
  }
}
