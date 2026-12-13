import { Euler, Quaternion, Vector3, type Group, type Bone } from 'three'
import type { Features, HandJoints } from './actors-expression'
import { performer, type ActorPerformance } from './actors-performance'
import type { Gesture } from './actors'

export type ActorMotion = {
  /** Elapsed seconds. No camera dependence, including when a frame is skipped. */
  dt: number
  /** Optional absolute speed in metres per second. Defaults to observed motion. */
  speed?: number
  /** World-space point of interest, eye level if height is omitted. */
  look?: { x: number; z: number; y?: number }
  performance?: ActorPerformance
}

export type Limb = {
  hand?: HandJoints
  s: number
  shoulder: Bone
  elbow: Bone
  wrist: Bone
  fingers: Bone
  hip: Bone
  knee: Bone
  ankle: Bone
}
export type Body = {
  face?: Features
  root: Group
  pelvis: Bone
  chest: Bone
  head: Bone
  eyes: Bone
  pupils: Bone
  locks: Bone
  ends: Bone
  ribbon: Bone
  limbs: Limb[]
}

const tau = Math.PI * 2
const d = Math.PI / 180
const mix = (x: number, y: number, t: number) => x + (y - x) * t
const clip = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
const angle = (x: number) => Math.atan2(Math.sin(x), Math.cos(x))
function smooth(a: number, b: number, val: number) {
  const x = clip((val - a) / (b - a), 0, 1)
  return x * x * (3 - 2 * x)
}

function foot() {
  return { ankle: new Vector3(), goal: new Quaternion(), world: new Vector3(), planted: false, yaw: 0 }
}

type Foot = ReturnType<typeof foot>

// The pelvis can yaw and roll under a stationary boot. Solve in pelvis space,
// then cancel the whole chain when setting the orientation of the sole.
function reach(limb: Limb, target: Foot, pelvis: Bone, local: Vector3, inv: Quaternion) {
  const { hip, knee, ankle } = limb
  local.copy(target.ankle).sub(pelvis.position).applyQuaternion(inv).sub(hip.position)
  const { x, y, z } = local
  const down = Math.hypot(x, y)
  const length = clip(Math.hypot(down, z), 1.01, 82.96)
  const flex = Math.acos((41 * 41 + length * length - 42 * 42) / (82 * length))
  hip.rotation.set(-Math.atan2(z, down) - flex, 0, Math.atan2(x, -y), 'ZXY')
  knee.rotation.x = Math.PI - Math.acos((41 * 41 + 42 * 42 - length * length) / (2 * 41 * 42))
  ankle.quaternion
    .copy(pelvis.quaternion)
    .multiply(hip.quaternion)
    .multiply(knee.quaternion)
    .invert()
    .multiply(target.goal)
}

// A continuously damped follow-through without a frame-rate dependent force.
// Same form for gaze, the end of the ponytail and the free tab on the belt.
function spring(k: number) {
  let x = 0,
    v = 0
  return (goal: number, dt: number, snap: boolean) => {
    const f = Math.exp(-k * dt)
    const err = x - goal,
      a = v + k * err
    x = snap ? goal : goal + (err + dt * a) * f
    v = snap ? 0 : (v - dt * k * a) * f
    return x
  }
}

/** Retain per-actor phase and secondary motion. The arcade renderer samples
 * frames out of order, so it deliberately uses independent authored key poses. */
export function performanceRig(r: Body, id: number, wide: boolean) {
  const { root, pelvis, chest, head, eyes, pupils, locks, ends, ribbon, limbs } = r
  let lastX = 0,
    lastZ = 0,
    lastHeading = 0,
    previous = -Infinity
  let phase = 0,
    velocity = 0,
    oldSpeed = 0,
    travel = 0,
    rotation = 0
  const gaze = spring(15),
    elevation = spring(13),
    bank = spring(15),
    kick = spring(17)
  const sweep = spring(18),
    after = spring(10),
    flutter = spring(15),
    weight = spring(18)
  const feet = [foot(), foot()]
  const greeting = limbs.map(() => ({ amount: spring(25), orientation: new Quaternion(), bend: 0 }))
  const scratch = new Vector3(),
    inv = new Quaternion(),
    euler = new Euler()
  const personality = id === 1 || id === 7 ? -1 : 1
  const loose = id === 2 ? 1.2 : wide ? 0.63 : 1
  const neutral = id === 0 ? 1 : id === 2 ? -1 : Math.sin(id * 1.78)
  const soles = wide ? 20 : 18.3

  let stage: ReturnType<typeof performer> | undefined
  let performing = false,
    stageTime = 0,
    previousElapsed = -1
  function animate(pose: Gesture, t: number, input: ActorMotion) {
    const pos = root.position
    const action = r.face ? input.performance : undefined
    const switchStage = performing !== !!action
    if (action) {
      stage ??= performer(id, r, r.face!)
      if (input.look) {
        const dx = input.look.x - pos.x,
          dz = input.look.z - pos.z
        if (Math.hypot(dx, dz) > 0.01) root.rotation.y = Math.atan2(dx, dz)
      }
      if (!switchStage && input.dt <= 0 && previousElapsed === action.elapsed) return
      stageTime = switchStage ? t / 60 : stageTime + clip(input.dt, 0, 0.16)
      previousElapsed = action.elapsed
    } else if (performing) stage?.clear()
    performing = !!action
    const heading = root.rotation.y
    const dt = clip(input.dt, 0.0001, 0.16)
    const size = root.scale.x
    const travelX = pos.x - lastX,
      travelZ = pos.z - lastZ
    const ds = Math.hypot(travelX, travelZ)
    const reset = switchStage || ds > 1.8 || (!performing && (t < previous || t - previous > 22))
    const pace = (input.speed ?? (reset ? 0 : ds / dt)) / size
    const active = pose === 'walk' || pose === 'run'
    const ride = pose === 'ride'
    const blend = reset ? 1 : 1 - Math.exp(-dt * 14)
    const walk = pose === 'idle' || active || pose === 'talk' || pose === 'listen' || pose === 'hail'
    const now = action ? stageTime : t / 60
    const bigTurn = angle(heading - lastHeading)
    rotation = reset ? 0 : mix(rotation, clip(bigTurn / dt, -6.4, 6.4), blend)
    travel = mix(travel, active ? 1 : 0, reset ? 1 : 1 - Math.exp(-dt * 19))
    velocity = mix(velocity, active ? clip(pace, 0.6, 8) : 0, blend)
    const ac = reset ? 0 : clip((pace - oldSpeed) / dt, -20, 20)
    const lean = kick(ac * (ride ? 0.12 : 0.38), dt, reset)
    const side = bank(rotation * (ride ? 0.44 : 1.74) * smooth(0, 3.4, velocity), dt, reset)
    lastX = pos.x
    lastZ = pos.z
    lastHeading = heading
    oldSpeed = pace
    previous = t

    const breath = Math.sin(now * (wide ? 2.19 : 2.48) + id * 1.4)
    const sway = Math.sin(now * 0.97 + id)
    const run = smooth(1.82, 3.62, velocity)
    const sprint = smooth(4.4, 7.12, velocity)
    // 1.4 m per walk cycle, 2.85 m at cruising speed, 3.8 m in a sprint.
    // The ground contact gets proportionally shorter as the stride lengthens.
    const stride = mix(78 + velocity * 42, 112 + velocity * 37, run)
    const contact = Math.min(0.614, (65 + 6 * run + 5 * sprint) / stride)
    if (active && !reset) phase = (phase + (ds * 100) / (stride * size)) % 1
    const theta = phase * tau
    const drive = Math.cos(theta - 0.092)
    const double = Math.cos(2 * theta - (run * 1.38 + 0.2))

    let interest = 0,
      height = 0
    if (input.look) {
      const dx = input.look.x - pos.x,
        dz = input.look.z - pos.z
      const range = Math.max(0.12, Math.hypot(dx, dz))
      const diff = angle(Math.atan2(dx, dz) - heading)
      const focus = 1 - smooth(1.84, 2.59, Math.abs(diff))
      interest = clip(diff, -1.02, 1.02) * focus
      const eyeLevel = pos.y + size * (ride ? 1.51 : 1.62)
      height = clip(Math.atan2(eyeLevel - (action ? 1.662 : input.look.y ?? 1.62), range), -0.5, 0.55) * focus
    } else {
      interest = (1 - travel) * (0.044 * sway + 0.17 * Math.sin(now * 0.53 + id) ** 9)
      height = 0.035 * Math.sin(now * 0.7)
    }
    const turn = gaze(interest * (ride ? 0.49 : 1 - 0.42 * run) + rotation * 0.049, dt, reset)
    const tilt = elevation(height, dt, reset)
    const glance = clip(interest - turn, -0.066, 0.066) + Math.sin(now * 3.8 + id) * 0.006
    pupils.rotation.y = glance
    pupils.rotation.x = clip(height - tilt, -0.03, 0.03)
    eyes.position.y = 14.4 + 0.032 * Math.sin(now * 4.3)
    const blink = (now + id * 0.44 + 19.7) % 5.86
    const dist = Math.min(Math.abs(blink - 1.68), Math.abs(blink - 4.91))
    eyes.scale.y = 0.026 + 0.974 * smooth(0.009, 0.081, dist)

    if (walk) {
      // Counter-rotate the hips and rib cage. The walking weight shift leads
      // the leg going into contact, while the head keeps a stable horizon.
      const shift = -Math.sin(theta + 0.08) * (2.65 - run * 1.12)
      const relax = (2.7 + 0.89 * sway) * neutral
      const counter = drive * (6 + run * 4)
      const hipYaw = mix(-6.3 * neutral + sway * 1.6, counter, travel)
      const hipRoll = mix(3.2 * neutral + sway, 2.6 * Math.sin(theta + 0.33), travel)
      const hipHeight = mix(91.08 + 0.22 * breath, mix(89.82 - 1.96 * double, 88.64 - 4.39 * double, run), travel)
      pelvis.position.set(mix(relax, shift, travel), hipHeight, 0)
      pelvis.rotation.set(0, hipYaw * d, hipRoll * d, 'YXZ')
      const gesture = pose === 'talk' ? Math.sin(now * 5.7) * 4 : 0
      const pitch =
        mix(1.7 + breath * 0.9 + (pose === 'talk' ? 3 : 0), 4.9 + run * 8 + sprint * 7.3 + double * 1.5, travel) + lean
      const bodyTwist =
        mix(9 * neutral + sway * 1.7 + gesture, -counter * (0.95 + 0.4 * run), travel) + side * 0.46 + turn * 9.5
      const roll = mix(-2.08 * neutral, 2.1 * Math.sin(theta - 0.16), travel) - side
      chest.rotation.set(pitch * d, (bodyTwist - hipYaw) * d, (roll - hipRoll) * d, 'YXZ')
      head.rotation.set(
        (-pitch * 0.85 - 0.8 + gesture + breath * 0.6 + (pose === 'listen' ? 7 : 0)) * d + tilt,
        -bodyTwist * d * 0.84 + turn,
        (-roll * 0.71 - side * 0.39 + 1.45 * sway) * d,
        'YXZ'
      )
      const load = weight(travel, dt, reset)
      for (let i = 0; i < 2; i++) {
        const { s, hip, shoulder, elbow, wrist, fingers } = limbs[i]
        const sole = feet[i]
        const q = (phase + i * 0.5) % 1
        const stance = q / contact
        const flight = clip((q - contact) / (1 - contact), 0, 1)
        const span = contact * stride
        const drop = smooth(0.63, 1, stance)
        const pitchA = -0.19 * (1 - smooth(0, 0.25, stance)) + (0.56 + 0.22 * run) * drop
        const angleFoot =
          mix(pitchA, -0.19, smooth(0.08, 0.86, flight)) + Math.sin(Math.PI * flight) * (0.24 + 0.68 * run)
        const pitchF = angleFoot * travel
        const lift = Math.sin(Math.PI * flight) ** 1.38 * (7.2 + 28 * run + 6 * sprint) * (1.19 - flight * 0.48)
        const advance =
          q < contact
            ? (0.405 - stance) * span
            : span * (smooth(0, 1, flight) - 0.595) - Math.sin(tau * flight) * (9 + 14 * run)
        const spread = wide ? 4 : 0
        let x = mix(s * (14.2 + spread), s * (8.69 + spread * 0.5), travel)
        let z = mix(-s * neutral * 10.1, advance, travel)
        let yaw = mix(s * (0.19 + neutral * 0.09), s * 0.037, travel)
        const cs = Math.cos(heading),
          sn = Math.sin(heading)

        if (q < contact && active && !reset && travel > 0.87) {
          if (!sole.planted) {
            sole.world.set(pos.x + size * 0.01 * (cs * x + sn * z), 0, pos.z + size * 0.01 * (cs * z - sn * x))
            sole.yaw = yaw + heading
            sole.planted = true
            root.userData.step = { x: sole.world.x, z: sole.world.z, side: i ? 1 : -1 }
          }
          const dx = ((sole.world.x - pos.x) * 100) / size,
            dz = ((sole.world.z - pos.z) * 100) / size
          // Release the anchor on a sharp reversal or an interrupted sprint.
          if (Math.hypot(dx, dz) < 52 && Math.abs(angle(sole.yaw - heading)) < 0.64) {
            x = dx * cs - dz * sn
            z = dz * cs + dx * sn
            yaw = angle(sole.yaw - heading)
          } else {
            // Rebase after pivoting without a second footfall in this stance.
            sole.world.set(pos.x + size * 0.01 * (cs * x + sn * z), 0, pos.z + size * 0.01 * (cs * z - sn * x))
            sole.yaw = yaw + heading
          }
        } else sole.planted = false

        // Roll a planted shoe about the heel or the toe, never its centre.
        const pivot = pitchF >= 0 ? soles : -7.3
        const sine = Math.sin(pitchF),
          cosine = Math.cos(pitchF)
        const forward = pivot * (1 - cosine) + 8 * sine
        sole.ankle.set(
          x + forward * Math.sin(yaw),
          8 * cosine + pivot * sine + lift * travel,
          z + forward * Math.cos(yaw)
        )
        sole.goal.setFromEuler(euler.set(pitchF, yaw, 0, 'YXZ'))
        if (q < contact || !active) {
          scratch.copy(hip.position).applyQuaternion(pelvis.quaternion)
          const dz = sole.ankle.z - scratch.z
          const dx = sole.ankle.x - pelvis.position.x - scratch.x
          const ceiling = sole.ankle.y - scratch.y + Math.sqrt(Math.max(0, 82.64 ** 2 - dz * dz - dx * dx))
          pelvis.position.y = Math.min(pelvis.position.y, Math.max(79, ceiling))
        }

        // Shoulder, elbow and wrist reach their extrema at different times.
        const beat = (q + 0.012) * tau
        const armSwing = Math.cos(beat) * (19.8 + 22 * run + sprint * 7)
        const relaxArm = s === personality ? 15 : 8
        const relaxed = relaxArm + 2.41 * breath + 1.8 * sway
        const flex = (wide ? 22 : 14) + (s === personality ? 4 : 16)
        const arm = mix(relaxed, 9 - 3 * run + armSwing, load)
        const bend = mix(-flex - 4 * breath, -27 - 59 * run + (6 + 8 * run) * Math.cos(beat - 0.48), load)
        const lateral = s * mix((wide ? 12 : 8.2) + breath * 1.63, 8.8 + 7 * run + 3 * Math.cos(beat), load)
        const yawArm = -s * mix(6.7, 5 + 7 * run, load)
        const gesturing = ((pose === 'talk' || pose === 'listen') && s > 0) || (pose === 'hail' && s < 0)
        const hand = greeting[i]
        const extent = hand.amount(gesturing ? 1 : 0, dt, reset)
        if (gesturing) {
          hand.orientation.copy(shoulder.quaternion)
          hand.bend = elbow.rotation.x
        }
        shoulder.rotation.set(arm * d, yawArm * d, lateral * d, 'YZX')
        if (extent > 0.001) shoulder.quaternion.slerp(hand.orientation, extent)
        elbow.rotation.x = mix(bend * d, hand.bend, extent)
        shoulder.position.y = 30 + 0.58 * breath + load * Math.sin(beat - 0.2) * 1.28 + s * (1 - load) * neutral * 0.7
        wrist.rotation.set((-4 + load * (9 * Math.sin(beat - 0.64))) * d, s * (-0.2 + load * 0.22), s * 0.07)
        fingers.rotation.z = -s * (0.27 + load * (0.12 + 0.9 * run) + (s === 1 ? 0.06 : 0))
      }
      inv.copy(pelvis.quaternion).invert()
      for (let i = 0; i < 2; i++) reach(limbs[i], feet[i], pelvis, scratch, inv)
    } else {
      for (const f of feet) f.planted = false
      head.rotation.y += turn
      head.rotation.x += tilt
    }
    // Roots, tips and hip tags have distinct response times to a stop,
    // a head turn and the vertical acceleration at foot strike.
    const wind = smooth(0, 9.8, pace)
    const motion = sweep(4 + 40 * wind + travel * (7 + 5.3 * Math.sin(2 * theta - 0.91)) + lean * 1.7, dt, reset)
    const drag = after(motion + 9 * wind + 6.4 * Math.sin(now * 5.1), dt, reset)
    const flick = flutter(rotation * 7.3 + 4.22 * sway + 5 * drive * travel, dt, reset)
    locks.rotation.set((motion + breath * 2) * d, d * flick * 0.21, d * flick * 0.58)
    ends.rotation.set((drag - motion * 0.7) * d, -flick * 0.015, d * flick * loose)
    ribbon.rotation.set(
      (2.3 + wind * 31 + travel * 14 + (1 + travel * 7) * Math.sin(now * 6.62)) * d,
      d * flick * 1.31,
      (-9 + flick * 0.53) * d
    )
    if (action) stage!.play(action, dt, reset)
  }
  // Arcade poses can be sampled directly, without a live motion object.
  // A cut back to one must also release the previous speaking expression.
  function exit() {
    if (!performing) return
    stage?.clear()
    performing = false
    previous = -Infinity
  }
  return Object.assign(animate, { exit })
}
