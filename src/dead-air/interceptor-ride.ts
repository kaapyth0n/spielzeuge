import { D } from './engine'
import type { Driver } from './races'
import type { Friction } from './race-friction'
import { forkNear, grade, lip } from './race-switch'
import { axle } from './interceptor-shell'
import { clamp, tau } from './interceptor-mesh'

// The hull and race dynamics belong to the simulation. These independent
// dampers move only the sprung parts, around a pivot near the centre of mass.
// Work in seconds. Use the underdamped solution so split-screen, skips and
// half-speed playback never integrate a large Euler step.
class Damper {
  x = 0
  v = 0
  reset(x: number) {
    this.x = x
    this.v = 0
  }
  move(target: number, h: number, w: number, zeta: number) {
    const d = zeta * w
    const f = Math.sqrt(w * w - d * d)
    const s = Math.sin(h * f) / f
    const c = Math.cos(h * f)
    const fade = Math.exp(-d * h)
    const x = this.x - target
    this.x = target + fade * ((c + d * s) * x + s * this.v)
    this.v = fade * ((c - d * s) * this.v - s * w * w * x)
  }
}

function ease(x: number) {
  const v = clamp(x)
  return v * v * (3 - 2 * v)
}
export function runningGear(reduced: boolean, wheelbase = 2.64) {
  const pitch = new Damper(),
    roll = new Damper(),
    height = new Damper()
  let previous = -Infinity,
    velocity = 0,
    station = 0,
    air = 0,
    hit = 0,
    angular = 0
  const state = {
    turn: 0,
    steer: 0,
    pitch: 0,
    roll: 0,
    heave: 0,
    shock: 0,
    brake: 0,
    boost: 0,
    rotor: 0,
    front: 0,
    rear: 0,
    spin: 0,
    lift: 0,
    rearHub: 0,
    frontHub: 0,
    landing: 0,
  }
  function advance(p: Driver, t: number, road: Friction) {
    const ticks = t - previous
    if (!ticks && p.s === station) return state
    const distance = p.s - station
    const cut = ticks <= 0 || ticks > 8 || Math.abs(distance) > 16
    const dt = cut ? 0 : ticks / 60
    const acceleration = cut ? 0 : (p.v - velocity) / ticks
    const flight = road.gap
    const travel = road.contact
    const turn = Math.tanh((p.rack ?? p.vx * 5.2) * 7.94)
    const braking = Number(road.brake)
    const boost = Number(p.boost || p.burst > 0)
    const lifting = Number(!!(p.key & D))
    const corner = p.roll ?? p.vx * 0.48
    const settle = cut ? 1 : 1 - Math.exp(-dt * 23)
    state.brake += (braking - state.brake) * settle
    state.boost += (boost - state.boost) * settle
    // At full lock the inside steering arm traces a tighter path. As the
    // back steps out the rack appears to unwind into the velocity vector.
    const angle = (p.rack ?? p.vx * 5.2) - (p.heading ?? 0)
    const steer = 0.121 * turn + 0.64 * angle + 0.38 * road.direction * travel
    state.steer += (0.23 * Math.tanh(steer / 0.212) - state.steer) * settle
    state.turn += (turn - state.turn) * settle
    const isMoving = clamp(p.v * 2.35)
    const brakeEnergy = state.brake * road.rolling * (0.28 + road.speed * 0.72)
    const hot = brakeEnergy * (1 - 0.63 * road.spray)
    state.rotor +=
      (hot - state.rotor) * (cut ? 1 : 1 - Math.exp(-dt * (hot > state.rotor ? 4.7 : 1.59 + 2.1 * road.wet)))

    // Keep an unwrapped angular velocity through the jump. A missed tape
    // interval or seek starts from station, not the previous shot's speed.
    if (cut) {
      state.front = state.rear = (-p.s / axle) % tau
      angular = t <= 0 ? 0 : p.v
    } else {
      const body = distance / ticks
      const rollSpeed = Math.max(0, Math.min(p.v + 0.085, Math.max(p.v - 0.085, body)))
      angular += (rollSpeed - angular) * (1 - Math.exp(-dt * (travel * 75 + 0.73)))
      const step = (angular * ticks) / axle
      state.front = (state.front - step * (1 - brakeEnergy * 0.099)) % tau
      state.rear =
        (state.rear - step * (1 - road.slide * 0.146 - state.brake * road.speed * 0.041 + boost * 0.057)) % tau
    }
    state.spin = angular
    state.lift = clamp((flight - 0.046) * 4.5) * (1 - travel) * 0.029

    const jolted = !cut && p.hit > hit
    const land = !cut && air > 0.082 && flight <= 0.082 && air > flight
    const touch = p.touch
    const fresh = !cut && touch && touch.tick > previous && touch.tick <= t
    if (cut) {
      state.landing = 0
      state.shock = 0
    } else {
      state.landing = land ? clamp(0.24 + 0.76 * p.v) : state.landing * Math.exp(-dt * 15.3)
      state.shock = Math.max(jolted ? 0.91 : 0, road.force, state.landing * 0.57, state.shock * Math.exp(-dt * 12.7))
    }
    const gain = reduced ? 0.42 : 1
    const g = Math.tanh(46 * acceleration)
    const longitudinal =
      (0.0161 * g + 0.0042 * state.boost - 0.0073 * state.brake - 0.003 * lifting) * travel * isMoving
    const lateral = 0.039 * Math.tanh(corner * 89 + turn * 0.156) * isMoving * travel
    const roadGrain = (0.00134 * Math.sin(p.s * 0.64) + 0.00108 * Math.sin(p.s * 0.29)) * road.speed
    const downforce = -0.00433 * road.speed
    const y = travel * (downforce + roadGrain) + 0.006 * (1 - travel)
    if (cut) {
      pitch.reset(longitudinal)
      roll.reset(lateral)
      height.reset(y)
    } else {
      if (fresh) {
        const jolt = Math.min(1, Math.sqrt(touch.force * 2.91))
        if (touch.x) roll.v -= touch.x * 0.94 * jolt
        else pitch.v += Math.sign(touch.z) * 0.61 * jolt
        height.v -= 0.34 * jolt
      }
      if (land) {
        height.v -= 1.63 * state.landing
        pitch.v -= 0.379 * state.landing
      }
      if (jolted) {
        pitch.v -= 0.73
        height.v -= 0.57
      }
      pitch.move(longitudinal, dt, 18.9, 0.663)
      roll.move(lateral, dt, 16.9, 0.602)
      height.move(y, dt, 24.3, 0.539)
    }
    // The timing beam is on the rear axle. On the first metre of the
    // ramp the front wheels have already climbed the steel plate, but
    // the tail still overhangs level asphalt. Measure both clearances
    // against the deck, without moving the physics datum or the camera.
    const fork = forkNear(p.s)
    state.rearHub = state.frontHub = 0
    let bow = 0,
      stern = 0,
      deck = 0,
      transition = 0
    if (fork) {
      const d = p.s - fork.entry
      const lane = p.x * fork.sign
      if (d < lip + 3 && (p.jumpLine || (d < 0 && p.pitch > 0))) {
        const release = 1 - ease((d - lip) * 0.4)
        const slope = Math.sin(p.pitch)
        // Tread on the 22 mm steel plate. Preserve another 13 mm
        // above the painted strips and room for yaw across the slope.
        const steel = 0.022
        const level = (offset: number) => Math.max(0, steel + (d + offset) * grade) - p.flight - offset * slope
        const base = clamp((steel + d * grade - p.flight) / steel)
        transition = ease((d + 4) * 0.36) * (1 - ease(d * 0.52))
        deck = steel * release * Math.max(base, transition)
        bow = release * Math.max(0, level(3.55)) + 0.022 * ease(d + 3.7) * release
        stern = release * Math.max(0, level(-0.99)) + 0.022 * ease(d + 3.7) * release
        state.rearHub = steel * base * release
        state.frontHub = release * Math.max(-0.043, Math.min(0.041, d > 0 ? steel * base : level(wheelbase)))
      } else if (!p.jumpLine && lane < -0.005) {
        // Water covers the rubber in the cold line. The sill stays dry.
        const water = 0.041 * ease((-lane - 0.005) * 10.4)
        bow = water * ease((d + 6) * 0.52) * (1 - ease((d - 87) * 0.41))
        stern = water * ease((d + 2) * 0.52) * (1 - ease((d - 91) * 0.41))
      }
    }
    // Reserve room for the low front splitter and rear diffuser. Combined
    // cornering and braking share the available bump travel on each corner.
    const x = Math.min(0.025, Math.max(-0.022, pitch.x)) * gain * (1 - 0.48 * transition)
    const z = Math.min(0.04, Math.max(-0.04, roll.x)) * gain * (1 - 0.57 * transition)
    const span = 1.12 * Math.abs(z) + 2.44 * Math.abs(x)
    const stop = span > 0.068 ? 0.068 / span : 1
    state.pitch = x * stop
    state.roll = z * stop
    state.heave = Math.max(
      deck + height.x * gain,
      1.16 * Math.abs(state.roll) + Math.max(bow - 2.39 * state.pitch - 0.036, stern + 2.44 * state.pitch - 0.055)
    )
    previous = t
    station = p.s
    velocity = p.v
    air = flight
    hit = p.hit
    return state
  }
  return { state, advance }
}
export type Ride = ReturnType<typeof runningGear>['state']
