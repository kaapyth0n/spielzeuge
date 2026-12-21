import { Matrix4, MathUtils, PerspectiveCamera, Quaternion, Vector3 } from 'three'
import type { Driver, Race } from './races'
import { carAngle } from './race-tyres'
import { roadFrame, half, railFace } from './viaduct-course'
import { sprintForce } from './race-photo'

const { min, max, abs, sin, cos, atan, atan2, tan, hypot, exp, PI } = Math
const { clamp, lerp } = MathUtils
const X = new Vector3(1, 0, 0),
  Y = new Vector3(0, 1, 0)
const ramp = (t: number, a = 0, b = 1) => MathUtils.smoothstep(t, a, b)
const nose = 3.78,
  tail = 1.15,
  wide = 1.35
const centre = (nose - tail) / 2
const wall = railFace - 0.53
const DEG = PI / 180

type Ride = { pitch: number; roll: number; heave: number; shock: number }

// Critical spring integrated exactly. Advance in simulation ticks and
// reset on a tape seek. Repainting a paused frame adds no movement.
function spring(hz: number) {
  const w = 2 * PI * hz
  let p = 0,
    v = 0
  return (to: number, dt: number) => {
    if (dt < 0) {
      p = to
      v = 0
    }
    if (dt > 0) {
      const x = p - to,
        a = v + w * x,
        k = exp(-w * dt)
      p = to + k * (x + dt * a)
      v = k * (v - dt * w * a)
    }
    return p
  }
}
function carriage() {
  return {
    clock: -Infinity,
    arm: 0,
    station: 0,
    lift: 0,
    mode: -1,
    elevation: 0,
    boom: spring(3.24),
    kick: spring(4.95),
    side: spring(1.47),
    zoom: spring(2.84),
    speed: spring(3.2),
    yaw: spring(3.6),
    load: spring(3.1),
    throttle: spring(4.1),
    pitch: spring(3.7),
    twist: spring(3.3),
    slip: spring(3.7),
  }
}
type Rail = ReturnType<typeof carriage>

// The camera, rear-view mirror and model all pivot around the rear axle.
// The eye stays in the car even in an off-centre lane or on a bank.
export function viaductCamera(race: Race, reduced: boolean) {
  const rails: Rail[] = []
  const eye = new Vector3(),
    target = new Vector3(),
    car = new Vector3(),
    axis = new Vector3()
  const q = new Quaternion(),
    pitch = new Quaternion()
  const inv = new Matrix4()
  const origin = new Vector3(),
    test = new Vector3(),
    forward = new Vector3()
  const movement = reduced ? 0 : 1

  function axle(p: Driver) {
    origin.set(p.x * half, p.flight, 0)
    q.setFromAxisAngle(Y, -carAngle(p)).multiply(pitch.setFromAxisAngle(X, p.pitch))
  }
  function mount(point: Vector3, x: number, y: number, z: number) {
    return point.set(x, y, z).applyQuaternion(q).add(origin)
  }
  function rear(camera: PerspectiveCamera, p: Driver) {
    const base = roadFrame(race, p.s)
    axle(p)
    mount(eye, -0.065, 1.31, 0.45)
    target.set(p.x * half - 1.42 * carAngle(p), 1.016 + 0.82 * p.flight, 11.3)
    camera.position.copy(eye).applyMatrix4(base)
    camera.up.setFromMatrixColumn(base, 1)
    camera.lookAt(target.applyMatrix4(base))
  }

  // Work in the road tangent plane. A short crane follows the ray from
  // the car's windscreen to the eye. Test the other cars' projected widths
  // and their actual bank and pitch, with a second hard exclusion volume
  // for the lens itself. No car is repositioned or faded for this shot.
  function clearance(p: Driver, base: Matrix4, rail: Rail, dt: number, photo = false) {
    const dx = eye.x - car.x,
      dz = eye.z - car.z,
      reach = max(0.01, hypot(dx, dz))
    const ux = dx / reach,
      uz = dz / reach
    // Anticipate one spring response when landing behind another car.
    // Their roof stops dropping before ours as we approach the asphalt.
    const aim = 1.17 + max(0, p.flight + min(0, p.pitch) * p.v * 4.75)
    let boom = 0,
      floor = 0
    inv.copy(base).invert()
    for (const other of race.cars) {
      if (p === other || p.id === other.id || abs(other.s - p.s) > reach + 6 + max(0, other.flight - p.flight)) continue
      const road = roadFrame(race, other.s)
      const a = carAngle(other),
        c = cos(a),
        s = sin(a)
      test
        .set(other.x * half + centre * s, other.flight, -centre * c)
        .applyMatrix4(road)
        .applyMatrix4(inv)
      axis.set(c, 0, s).transformDirection(road).transformDirection(inv)
      const h = test.y + 1.74 + max(-other.pitch * tail, other.pitch * nose)
      const x = test.x - car.x,
        z = test.z - car.z
      const along = x * ux + z * uz,
        across = abs(x * uz - z * ux)
      const sa = abs(axis.x * ux + axis.z * uz)
      const ca = abs(axis.x * uz - axis.z * ux)
      const span = wide * ca + 2.52 * sa
      const cover = wide * sa + 2.52 * ca
      const ex = eye.x - test.x,
        ez = eye.z - test.z
      const side = abs(ex * axis.x + ez * axis.z) - wide
      const end = abs(ez * axis.x - ex * axis.z) - 2.52
      const d = max(side, end)
      // A jumping car crosses several sight lines. Start the pan earlier
      // than we do when a bumper is only passing underneath.
      const air = ramp(other.flight - 0.89 * p.flight, 0, 1.67)
      const gain = air * min(1.19, abs(p.v - other.v))
      const under = 1 - ramp(d, 0.84 + 1.24 * air + 3 * gain, 2.46 + 2.32 * air + 4.4 * gain)
      floor = max(floor, (h + 0.28 - eye.y) * (1 - ramp(d, 0.18, 2.17)))
      const passes = ramp(along, 0.05, 2.24) * (1 - ramp(along - reach - cover, 0.76, 2.87))
      const crossing = passes * (1 - ramp(across - span, 0.32 + 0.64 * air, 1.81 + 1.47 * air))
      const front = max(1.47, along - cover * 0.61)
      const needed = aim + (max(0.06, h - aim + 0.19 * air) * reach) / front
      // At the flag keep room for a glimpse of the wheels and the gap
      // between bumpers on a three-wide finish.
      const apron = photo ? 1.18 : 0
      const top = lerp(eye.y, min(p.flight + 5.33, needed + 0.21 + apron), crossing)
      boom = max(boom, top - eye.y, under * (h + 0.29 - eye.y))
    }
    // The red beacons sit just below the travelling side camera. Ease
    // over the near stanchion as it passes between the lens and the car.
    if (rail.mode === 5)
      for (const gate of race.gates) {
        const offset = p.s - gate.s
        if (gate.type === 'pad' || offset < -19 || offset > 12) continue
        const x = abs(half * gate.x - lerp(eye.x, car.x, 0.26))
        const weight = (1 - ramp(x, 1.35, 3.98)) * ramp(offset, -19, -2) * (1 - ramp(offset, 2, 12))
        boom = max(boom, 0.984 * weight)
      }
    // Anticipate with a soft volume. The inner bound is independent of
    // spring history, even on a seek or on the first frame after a cut.
    const y = eye.y + rail.boom(boom, dt)
    // Keep the lens from diving when an airborne car vacates the lane.
    const swing = dt < 0 ? y : clamp(y, rail.elevation - 15 * dt, rail.elevation + 17.1 * dt)
    rail.elevation = max(eye.y + floor, swing)
    rail.lift = rail.elevation - eye.y
    eye.y = rail.elevation
  }

  // Fit all eight corners, leaving the timing strip above the roof.
  // Used for front/rear replay shots and the live run-out on split screens.
  const corner = new Vector3()
  function frame(camera: PerspectiveCamera, base: Matrix4, minFov: number, headline: boolean, rail: Rail, dt: number) {
    camera.updateMatrixWorld(true)
    const tight = headline ? 0.596 : 0.826
    let fit = 0
    for (const x of [-wide, wide])
      for (const y of [0, 1.63])
        for (const z of [-nose, tail]) {
          mount(corner, x, y, z).applyMatrix4(base).applyMatrix4(camera.matrixWorldInverse)
          const depth = max(0.46, -corner.z)
          fit = max(fit, abs(corner.x) / (0.897 * camera.aspect * depth), abs(corner.y) / (tight * depth))
        }
    const required = (2 * atan(fit)) / DEG
    const goal = max(minFov, required * 1.024)
    camera.fov = min(96, max(required * 0.925, rail.zoom(goal, dt)))
    if (headline) camera.rotateX(atan(0.128 * tan(camera.fov * 0.5 * DEG)))
  }

  function follow(
    camera: PerspectiveCamera,
    p: Driver,
    countdown: number,
    n: number,
    shot: number,
    driving?: number,
    ride?: Ride,
    entrance?: number
  ) {
    const base = roadFrame(race, p.s)
    const compact = n > 1 || camera.aspect < 1.46
    const m = movement
    const age = !shot && driving !== undefined && p.arrived !== undefined ? race.t - p.arrived : -1
    const finish = age > 10 && !reduced
    const mode = shot === 4 ? 2 : shot ? 0 : driving ?? 0
    const board = mode === 2 || mode === 3
    const inside = mode === 2 && !finish
    const low = mode === 1
    const rail = (rails[p.id] ??= carriage())
    const key = finish ? 10 : shot ? 4 + shot : mode
    const clock = race.t - countdown
    const ticks = clock - rail.clock
    const reset = ticks < 0 || ticks > 12 || abs(p.s - rail.station) > 38 || key !== rail.mode
    const dt = reset ? -1 : ticks / 60
    rail.clock = clock
    rail.mode = key
    rail.station = p.s
    const v = ramp(p.v, 0.74, 1.81)
    const speed = rail.speed(v, dt)
    const heading = carAngle(p)
    const travel = atan2((p.vx + (p.slide ?? 0)) * half, max(0.67, p.v))
    const slip = rail.slip(clamp(heading - travel, -0.19, 0.19), dt)
    const steering = rail.yaw(clamp(heading * 0.52 + travel * 0.48, -0.226, 0.226), dt)
    const twist = rail.twist((p.roll ?? 0) + (ride?.roll ?? 0) * 0.35, dt)
    const accel = rail.throttle((p.v ?? 0) - 0.7, dt)
    const brake = rail.load(clamp(8 * (accel - p.v + 0.7), -1, 1), dt)
    const hoodPitch = rail.pitch(ride?.pitch ?? 0, dt)
    const kick = m * rail.kick(shot ? 0 : sprintForce(race, p), dt)
    const shake = m * max(ramp(p.hit, 30, 44), ride?.shock ?? 0)
    const look = m * steering
    const sway = look * 3.24 + m * slip * 0.77
    const bump = m * (0.003 + 0.009 * speed) * sin(p.s * 0.322) + shake * 0.048 * cos(race.t * 1.72)
    const roll = m * clamp(-twist * 0.46 - look * 0.077, -0.042, 0.042)
    axle(p)
    mount(car, 0, 0.81, -centre)
    camera.up.setFromMatrixColumn(base, 1).lerp(Y, 0.42).normalize()
    let reverse = shot === 3

    if (entrance !== undefined) {
      // The right lane starts 5.8 m ahead, the left 9.5 m. Come round
      // the left lamp so the lens never passes through a rival's boot.
      const arc = ramp(entrance, -0.07, 0.96)
      const crane = ramp(entrance, 0.43, 1)
      const narrow = 1 - ramp(camera.aspect, 0.45, 1.65)
      const az = lerp(-2.87, 1.04, arc)
      const radius = 4.93 + 0.62 * sin(PI * arc) + 0.2 * crane + 0.6 * narrow
      eye.set(clamp(radius * sin(az), -wall, wall), 0.68 + arc * 0.57 + crane * 0.97, radius * cos(az) - 1.21 * (1 - crane))
      target.set(-0.54 * (1 - arc), 0.57 + 0.44 * crane, -2.94 + 1.62 * ramp(arc, 0, 0.45) + 0.77 * crane)
      camera.position.copy(eye).applyMatrix4(base)
      camera.lookAt(target.applyMatrix4(base))
      camera.rotateZ(-0.049 * sin(PI * arc))
      camera.fov = 33.6 + 9.5 * arc + 10.4 * crane + narrow * 31
      reverse = az < -PI / 2
    } else if (finish) {
      // Latch the side of the passing shot once. A contact across x=0 on
      // the run-out cannot switch the camera to the opposite side.
      if (reset || !rail.arm) rail.arm = p.x + p.vx * 3.4 > 0 ? -1 : 1
      const a = ramp(age, 10, 88)
      const b = ramp(age, 67, 172)
      const phi = 1.048 + a * 1.579 + b * 0.31
      const radius = (compact ? (n > 2 ? 10.92 : 9.19) : 7.38) + 0.89 * b
      const dx = radius * sin(phi) * rail.arm
      const offset = clamp(car.x + dx, -wall, wall)
      const lift = max(0, abs(dx) - abs(offset - car.x)) * 0.64
      eye.set(offset, min(5.18, 2.46 - 0.82 * sin(a * PI) + 0.57 * b + lift) + p.flight, car.z + radius * cos(phi))
      clearance(p, base, rail, dt, true)
      target.copy(car)
      camera.position.copy(eye).applyMatrix4(base)
      camera.lookAt(target.applyMatrix4(base))
      frame(camera, base, compact ? 42 : 31.3, true, rail, dt)
      reverse = phi > 1.51
    } else if (board) {
      const hood = mode === 3
      const rock = m * ((ride?.heave ?? 0) * 0.42 + hoodPitch * (hood ? 1.52 : 1.04)) + bump * 0.33
      mount(eye, hood ? 0 : -0.21, (hood ? 1.37 : 1.34) + rock, hood ? -2.14 : -1.48)
      const lead = roadFrame(race, p.s + 16)
      const x = p.x * half + (hood ? 0 : -0.21) + m * (heading * (hood ? 8.31 : 6.62) + steering * 2.83 - slip * 1.4)
      target.set(x, 0.44 + p.flight * 0.78 + m * (p.pitch * 3.48 + hoodPitch * 1.62 - brake * 0.13), -0.18)
      camera.position.copy(eye).applyMatrix4(base)
      camera.lookAt(target.applyMatrix4(lead))
      camera.rotateZ(roll)
      camera.fov = (compact ? (n === 3 ? 78 : 68) : hood ? 59 : 63) + m * speed * 6 + kick * (inside ? 1.7 : 2.6)
    } else if (shot > 0) {
      const side = rail.side(-clamp(0.65 + p.x * 1.73, -1, 1), dt)
      const t = race.t / 60
      if (shot === 1)
        eye.set(
          clamp(p.x * half + side * (4.48 + 0.38 * sin(t * 0.83)), -wall, wall),
          1.71 + p.flight,
          5.04 - 1.31 * side * side + 0.32 * cos(t * 0.92)
        )
      else if (shot === 2) eye.set(p.x * 4.3, 5.16 + p.flight * 0.68, 3.98)
      else eye.set(clamp(p.x * half + side * 2.88, -wall, wall), 1.92 + p.flight, -9.41)
      clearance(p, base, rail, dt)
      target.copy(car)
      camera.position.copy(eye).applyMatrix4(base)
      camera.lookAt(target.applyMatrix4(base))
      frame(camera, base, shot === 1 ? 38.2 : shot === 2 ? 52 : 34, false, rail, dt)
    } else {
      const intro = m * ramp(countdown, 22, 120)
      const az = intro * (p.id === 2 ? -0.96 : 1.04)
      const back =
        (compact ? 7.93 : 7.16) +
        m * (0.4 * speed - 0.36 * brake) +
        kick * (compact ? 0.29 : 0.52) -
        2.03 * intro -
        (low ? 1.3 : 0)
      const height =
        (low ? 1.86 : 3.26) -
        (low ? 0.18 : 1.04) * intro +
        m * (-0.147 * speed + 0.137 * brake) +
        kick * 0.16 +
        p.flight * (low ? 0.978 : 0.78)
      eye.set(
        clamp(origin.x - sway + sin(az) * back + shake * 0.053 * cos(race.t * 1.41), -5.67, 5.67),
        height + bump,
        cos(az) * back
      )
      clearance(p, base, rail, dt)
      camera.position.copy(eye).applyMatrix4(base)
      forward.setFromMatrixColumn(roadFrame(race, p.s + 17), 2)
      target
        .set(
          p.x * 5.87 + look * 4.18,
          (low ? 0.86 : 1.01) + p.flight * 0.76 - rail.lift * 0.91 + m * (hoodPitch * 0.93 - brake * 0.16),
          -0.55
        )
        .applyMatrix4(base)
      target.addScaledVector(forward, -11 * (1 - intro))
      camera.lookAt(target)
      camera.rotateZ(roll)
      camera.fov = (compact ? 56 + (n - 2) * 5 : 50.5) + m * speed * 5.9 + kick * 3.4 + intro * 3 + (low ? 5.5 : 0)
    }
    camera.updateProjectionMatrix()
    return { speed: finish ? 0 : speed * m, inside, reverse, finish }
  }
  return { follow, rear }
}
