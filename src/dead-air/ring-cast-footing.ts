import { empty, read, towards, clamp, mix, rad, ramp, type Frame } from './actors-pose'
import type { Body } from './actors-motion'

// A turn reverses which side leads. Express the previous pose in the
// new local basis before any blend so the actual joints don't exchange
// places. Keep the world-space toe anchors with their physical feet.
export function reverseGuard(a: Frame) {
  ;[a[3], a[4]] = [a[4], a[3]]
  ;[a[5], a[6]] = [a[6], a[5]]
  for (const j of [0, 4, 5]) a[0][j] *= -1
  for (const row of [a[1], a[2]]) {
    row[1] *= -1
    row[2] *= -1
  }
  for (const row of [a[3], a[4]]) {
    row[0] *= -1
    row[3] *= -1
    row[6] *= -1
  }
  for (const row of [a[5], a[6]]) {
    row[0] *= -1
    row[4] *= -1
    row[5] *= -1
    row[6] *= -1
  }
}

// We author the airborne part of a shuffle in the direction of travel, then
// solve contact separately, in world space after all animation blends.
export function footwork(r: Body, id: number) {
  const mesh = r.pelvis.parent!
  const feet = Array.from({ length: 2 }, () => ({ x: 0, z: 0, set: false, settle: 0 }))
  const prior = empty()
  let crossed = false,
    landing = false,
    starting = 0,
    stopping = 7
  let lastX = 0,
    lastZ = 0,
    vx = 0,
    vz = 0,
    speed = 0,
    phase = 0.07,
    wasWalking = false
  const toe = id === 1 || id === 5 ? 20 : 18.3
  const heavy = id === 1 || id === 4 || id === 5
  function walk(
    frame: Frame,
    mirror: number,
    run: boolean,
    dt: number,
    reset: boolean,
    allow: boolean,
    scroll: number
  ) {
    const { position, rotation, scale } = r.root
    const px = position.x + scroll,
      dx = px - lastX,
      dz = position.z - lastZ
    const dist = Math.hypot(dx, dz)
    lastX = px
    lastZ = position.z
    if (!allow || reset) {
      speed = 0
      wasWalking = false
      stopping = 7
    }
    if (!allow || !run || reset || dist < 0.0001) {
      if (wasWalking) stopping = 0
      if (stopping < 6) {
        stopping += dt
        towards(frame, prior, 1 - ramp(0, 6, stopping))
      }
      speed *= Math.exp(-dt * 0.4)
      wasWalking = false
      return
    }
    const k = wasWalking ? 1 - Math.exp(-dt * 0.46) : 1
    vx = mix(vx, dx / dist, k)
    vz = mix(vz, dz / dist, k)
    speed = mix(speed, clamp((dist * 60) / dt, 0, 5), k)
    const forward = vx * Math.sin(rotation.y) + vz * Math.cos(rotation.y)
    starting = wasWalking ? starting + dt : dt
    const amount = ramp(0.05, 1, speed) * ramp(0, 4.4, starting)
    const stride = ((heavy ? 0.74 : 0.64) + (heavy ? 0.202 : 0.178) * speed) * scale.x
    const support = 0.52 + clamp(0.092 - 0.022 * speed, 0, 0.09)
    if (!wasWalking) phase = forward > 0 ? 0.755 : 0.255
    phase = (phase + Math.min(dist / stride, 0.32)) % 1
    wasWalking = true
    const rhythm = Math.sin(phase * Math.PI * 2)
    const c = Math.cos(rotation.y),
      s = Math.sin(rotation.y)
    const weight = amount * (id === 2 ? 1.12 : heavy ? 0.89 : 1)
    frame[0][1] -= weight * (3.25 + 3 * Math.cos(phase * Math.PI * 4))
    frame[0][0] += weight * rhythm * 3.43
    frame[0][4] += weight * rhythm * 6
    frame[1][0] += weight * (1.9 + 6.5 * forward)
    frame[1][1] += weight * rhythm * 9.1
    frame[2][1] -= weight * rhythm * 3
    frame[3][2] -= weight * rhythm * 9
    frame[4][2] += weight * rhythm * 9
    frame[3][1] -= weight * rhythm * 4
    frame[4][1] += weight * rhythm * 4
    for (let i = 0; i < 2; i++) {
      const leg = frame[i === 0 ? 5 : 6]
      const u = (phase + i * 0.5) % 1
      const lift = clamp((u - support) / (1 - support))
      const step = (0.5 - clamp(u / support) + ramp(0, 1, lift)) * stride * support * amount
      const swing = Math.sin(lift * Math.PI) ** 2
      leg[0] += (mirror * (vx * c - vz * s) * step) / (scale.x * mesh.scale.x)
      leg[2] = leg[2] * (1 - 0.52 * amount) + ((vx * s + vz * c) * step) / (scale.z * mesh.scale.z)
      leg[1] += weight * (7.2 + speed * 2.7) * swing
      leg[3] = mix(
        leg[3],
        8 * ramp(0.68, 1, u / support) * (1 - ramp(0.12, 0.48, lift)) + 21 * Math.sin(lift * Math.PI * 2),
        amount
      )
    }
    read(prior, frame)
  }

  // The target stored by the rig is the flat sole, including a heel pivot.
  // Anchor the ball of the foot so changes of yaw and pitching up the heel
  // cannot drag it sideways. A lost stance is recovered one boot at a time.
  function pin(frame: Frame, mirror: number, dt: number, reset: boolean, allow: boolean, scroll: number, turn = 1) {
    const { position, rotation, scale } = r.root
    const px = position.x + scroll,
      pz = position.z
    const c = Math.cos(rotation.y),
      s = Math.sin(rotation.y)
    const sx = scale.x * mesh.scale.x,
      sz = scale.z * mesh.scale.z
    const pivot = (turn < 1 || landing) && allow && !wasWalking && !reset
    landing = pivot && turn < 1
    for (let i = 0; i < 2; i++) {
      const leg = frame[i === 0 ? 5 : 6],
        foot = feet[i]
      const grounded = allow && leg[1] <= 0.22 && leg[3] >= -1 && Math.abs(leg[5]) <= 6
      if (reset || (!grounded && !pivot)) {
        foot.set = false
        foot.settle = 0
      }
      if (!grounded && !pivot) continue
      const yaw = leg[4] * rad,
        tx = toe * Math.sin(yaw),
        tz = toe * Math.cos(yaw)
      const ax = mirror * (leg[0] + tx) * sx,
        az = (leg[2] + tz) * sz
      const x = px + ax * c + az * s,
        z = pz + az * c - ax * s
      if (!foot.set) {
        foot.x = x
        foot.z = z
        foot.set = true
      }
      const error = (foot.x - x) ** 2 + (foot.z - z) ** 2
      if (error > 0.45 ** 2 * scale.x ** 2 && !pivot) {
        foot.set = false
        foot.settle = 0
        continue
      }
      if (
        !pivot &&
        !feet[1 - i].settle &&
        !wasWalking &&
        error > (0.198 * scale.x) ** 2 &&
        !foot.settle &&
        frame[i === 0 ? 6 : 5][1] < 0.3
      )
        foot.settle = 0.01
      let k = 0
      if (pivot) {
        // Transfer the weight once, even at frame rates that skip the
        // instant the fighter faces the camera.
        foot.settle = 0
        if (i === 0) k = ramp(0.52, 0.96, turn)
        else if (!crossed) {
          k = ramp(0, 0.44, turn)
          crossed = k === 1
        }
      } else if (foot.settle) {
        foot.settle = clamp(foot.settle + dt / (heavy ? 8 : 6))
        k = ramp(0, 1, foot.settle)
        const lift = Math.sin(foot.settle * Math.PI)
        leg[1] += lift * 7.4
        leg[3] += lift * 9
        if (foot.settle === 1) {
          foot.settle = 0
          foot.x = x
          foot.z = z
        }
      }
      if (pivot && k >= 1) {
        foot.x = x
        foot.z = z
      }
      const dx = mix(foot.x, x, k) - px,
        dz = mix(foot.z, z, k) - pz
      leg[0] = (mirror * (dx * c - dz * s)) / sx - tx
      leg[2] = (dz * c + dx * s) / sz - tz
    }
  }
  function reverse() {
    crossed = false
    reverseGuard(prior)
    feet.reverse()
    phase = (phase + 0.5) % 1
  }
  return { walk, pin, reverse }
}
