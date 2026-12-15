import { Euler, Quaternion, Vector3, type Group, type Bone } from 'three'
import { setLids, type Features, type HandJoints } from './actors-expression'
import { strandMotion } from './hair-dynamics'
import { lookout, spring } from './actors-attention'
import { performer, type ActorPerformance } from './actors-performance'
import type { Gesture } from './actors'
import { GroundFoot } from './stride-plant'
import { gaits, neutralGait, restPose } from './stride-style'

export type ActorMotion = {
  /** Elapsed seconds. No camera dependence, including when a frame is skipped. */
  dt: number
  /** Optional absolute speed in metres per second. Defaults to observed motion. */
  speed?: number
  /** World-space point of interest, eye level if height is omitted. */
  look?: { x: number; z: number; y?: number }
  /** Moving floor. Both cadence and attachment points are relative to its travel. */
  support?: { id: number; x: number; z: number }
  /** Layer a live response after locomotion, before solving the planted feet.
   * May return lateral wind for the secondary joints. */
  respond?: (r: Body, feet: GroundFoot[], quiet: number, travel: number) => number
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

// The pelvis can yaw and roll under a stationary boot. Solve in pelvis space,
// then cancel the whole chain when setting the orientation of the sole.
function reach(limb: Limb, target: GroundFoot, pelvis: Bone, local: Vector3, inv: Quaternion) {
  const { hip, knee, ankle } = limb
  local.copy(target.ankle).sub(pelvis.position).applyQuaternion(inv).sub(hip.position)
  const { x, y, z } = local
  const down = Math.hypot(x, y)
  // Near full extension a millimetre of travel can otherwise flip a
  // nearly straight knee. Ease the unloaded ankle toward a soft limit.
  const goal = Math.hypot(down, z)
  const length =
    target.supporting || goal < 79 ? clip(goal, 1.01, 82.96) : 79 + 3.45 * (1 - Math.exp((79 - goal) / 3.45))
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

const localGaits: Partial<Record<number, Partial<typeof neutralGait>>> = {
  0: {
    stride: 0.91,
    walkSway: 1.13,
    span: 0.91,
    lift: 0.82,
    heel: 0.88,
    forward: 4.7,
    pace: 0.87,
    track: 2.41,
    stance: 2.6,
    counter: 0.81,
    sink: -0.8,
    open: 2.4,
    swing: 0.85,
  },
  7: {
    stride: 0.937,
    spring: 1.08,
    pace: 1.1,
    tuck: -2.6,
    bend: -9.6,
    swing: 1.11,
    walkSway: 1.23,
    counter: 1.04,
    stance: -1.3,
  },
  15: {
    stride: 1.01,
    stance: 1.2,
    lift: 1.12,
    span: 1.02,
    tuck: -3.2,
    forward: 2.4,
    lean: 1.18,
    bend: -4.6,
    restOffset: 1.41,
    open: 1.97,
  },
  16: {
    stride: 0.916,
    stance: -1.51,
    spring: 1.13,
    pace: 1.12,
    counter: 1.12,
    lift: 1.06,
    walkSway: 0.86,
    swing: 1.13,
    bend: -9.56,
  },
  17: {
    stride: 1.04,
    track: -0.96,
    open: -2.6,
    span: 1.034,
    tuck: 2.6,
    bend: -6.71,
    forward: 7.8,
    pace: 0.97,
    counter: 0.91,
    lean: 1.12,
  },
  18: {
    stride: 0.86,
    span: 0.87,
    track: 1.73,
    stance: 1.7,
    walkSway: 1.16,
    pace: 0.92,
    spring: 0.86,
    lift: 0.76,
    sink: -0.56,
    open: 3.26,
    forward: 4.8,
    bend: -6.46,
  },
  19: {
    stride: 1.03,
    span: 1.05,
    track: 1.93,
    stance: 1.4,
    sink: -1.17,
    lift: 0.93,
    pace: 0.83,
    bend: 7.6,
    open: 3.21,
    counter: 0.76,
    swing: 0.78,
  },
}

// Cadence remains tied to distance for the boarding and cover paths.
// Passengers and the four workers retain their walk even in the cheaper
// background body. A messenger leans into the straps, a sailor keeps his
// feet wider apart and carries weight lower over the forward foot.
function residentStride(look: number) {
  const base = { ...neutralGait }
  if (localGaits[look]) return Object.assign(base, localGaits[look])
  const roll = Math.sin(look * 2.636),
    push = Math.cos(look * 1.631)
  const coat = look === 10 || look === 4 || look === 14
  return {
    ...base,
    stride: 1 + roll * 0.06 - (coat ? 0.087 : 0),
    pace: 0.95 + push * 0.13,
    span: coat ? 0.915 : 1,
    swing: 0.87 + 0.16 * push,
    walkSway: 1 - roll * 0.11,
    counter: 0.91 + roll * 0.19,
    bend: push * 9,
    forward: 2.57 + 3.1 * roll,
    stance: coat ? 1.5 : push * 1.56,
    open: coat ? 2 : 0,
    restOffset: roll * 2.36,
    lift: coat ? 0.85 : 1.02 + push * 0.07,
  }
}

/** Retain per-actor phase and secondary motion. The arcade renderer samples
 * frames out of order, so it deliberately uses independent authored key poses. */
export function performanceRig(r: Body, id: number, wide: boolean, neighbour?: number) {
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
  const feet = [new GroundFoot(), new GroundFoot()]
  const style = neighbour !== undefined ? residentStride(neighbour) : r.face ? gaits[id] : undefined
  const rest = style && neighbour === undefined ? restPose(r, id) : undefined
  let platform: ActorMotion['support']
  let listening = 0
  let quiet = 0,
    pivotYaw = 0,
    previousHeight = 91
  const greeting = limbs.map(() => ({ amount: spring(25), orientation: new Quaternion(), bend: 0 }))
  const scratch = new Vector3(),
    inv = new Quaternion(),
    euler = new Euler()
  const personality = id === 1 || id === 7 ? -1 : 1
  const loose = id === 2 ? 1.2 : wide ? 0.63 : 1
  const neutral =
    neighbour !== undefined ? Math.sin(neighbour * 2.47 + 0.93) : id === 0 ? 1 : id === 2 ? -1 : Math.sin(id * 1.78)
  const soles = wide ? 20 : 18.3

  const comb = strandMotion(r, id, neighbour)
  const watch = lookout(neighbour === undefined ? id : 17 + neighbour)
  let stage: ReturnType<typeof performer> | undefined
  let performing = false,
    stageTime = 0,
    previousElapsed = -1
  function animate(
    pose: Gesture,
    t: number,
    input: ActorMotion,
    landing?: { lead: number; first: boolean; progress: number; from?: { p: Vector3; q: Quaternion } },
    overridden = false
  ) {
    const pos = root.position
    const action = r.face ? input.performance : undefined
    const switchStage = performing !== !!action
    if (action) {
      stage ??= performer(id, r, r.face!, neighbour)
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
    const deck = input.support
    let carryX = 0,
      carryZ = 0
    if (deck && platform && platform.id === deck.id) {
      carryX = deck.x - platform.x
      carryZ = deck.z - platform.z
      for (const foot of feet) foot.carry(carryX, carryZ)
    } else if (platform || deck) {
      for (const foot of feet) foot.clear()
    }
    platform = deck
    const travelX = pos.x - lastX - carryX,
      travelZ = pos.z - lastZ - carryZ
    const ds = Math.hypot(travelX, travelZ)
    const reset = switchStage || ds > 1.8 || (!performing && (t < previous || t - previous > 22))
    const pace = (input.speed ?? (reset ? 0 : ds / dt)) / size
    const active = pose === 'walk' || pose === 'run'
    const walk = pose === 'idle' || active || pose === 'talk' || pose === 'listen' || pose === 'hail'
    const walking = !overridden && !action && walk
    const shape = walking && style ? style : neutralGait
    const down = !!landing?.first
    if (reset || down) for (const foot of feet) foot.clear()
    quiet = active || landing || reset ? 0 : quiet + dt
    // Someone entering the personal space gets a brief acknowledgement.
    // The wrist rises after the eyeline and relaxes even if they stay here.
    listening = !action && pose === 'listen' ? (reset ? 0 : listening) + dt : 0
    const greet = smooth(0.12, 0.67, listening) * (1 - smooth(1.97 + 0.19 * neutral, 2.77 + 0.19 * neutral, listening))
    if (down) phase = landing!.lead === 1 ? 0 : 0.5
    const loadIn = landing?.progress ?? 1
    const compression = smooth(0, 0.41, loadIn) * (1 - smooth(0.41, 1, loadIn))
    const ride = pose === 'ride'
    const blend = reset || down ? 1 : 1 - Math.exp(-dt * 14)
    const now = action ? stageTime : t / 60
    const bigTurn = angle(heading - lastHeading)
    // The game can steer immediately. Keep visual momentum in a hard
    // reversal and solve supports against the same lagging hip frame.
    const seek = angle(bigTurn - pivotYaw)
    const visualTurn = clip(seek * (1 - Math.exp(-dt * 26)), -dt * 12.7, dt * 12.7)
    pivotYaw = reset || !walking || !style || down ? 0 : visualTurn - seek
    rotation = reset ? 0 : mix(rotation, clip(bigTurn / dt, -6.4, 6.4), blend)
    travel = mix(travel, active ? 1 : 0, reset || down ? 1 : 1 - Math.exp(-dt * 19))
    velocity = mix(velocity, active ? clip(pace, 0.6, 8) : 0, blend)
    const ac = reset || down ? 0 : clip((pace - oldSpeed) / dt, -20, 20)
    const lean = kick(ac * (ride ? 0.12 : 0.38), dt, reset)
    const side = bank(rotation * (ride ? 0.44 : 1.74) * smooth(0, 3.4, velocity), dt, reset)
    lastX = pos.x
    lastZ = pos.z
    lastHeading = heading
    oldSpeed = pace
    previous = t

    const breath = Math.sin(now * (wide ? 2.19 : 2.48) * shape.pace + id * 1.4)
    const sway = Math.sin(now * 0.97 + id)
    const run = smooth(1.82, 3.62, velocity)
    const sprint = smooth(4.4, 7.12, velocity)
    // 1.4 m per walk cycle, 2.85 m at cruising speed, 3.8 m in a sprint.
    // The ground contact gets proportionally shorter as the stride lengthens.
    // Foot placement anticipates a strong push-off before the torso has
    // finished leaning into it. Otherwise the first stride is too short.
    const cadence = active ? Math.max(velocity, (1 - smooth(0.68, 0.995, travel)) * Math.min(pace, 8)) : velocity
    const stride = mix(78 + cadence * 42, 112 + cadence * 37, run) * shape.stride
    const contact = Math.min(0.614, ((65 + 6 * run + 5 * sprint) * shape.span) / stride)
    if (active && !reset && !down) phase = (phase + (ds * 100) / (stride * size)) % 1
    const theta = phase * tau
    const drive = Math.cos(theta - 0.092)
    const double = Math.cos(2 * theta - (run * 1.38 + 0.2))

    let interest = 0,
      height = 0
    if (input.look) {
      const dx = input.look.x - pos.x,
        dz = input.look.z - pos.z
      const range = Math.max(0.12, Math.hypot(dx, dz))
      const diff = angle(Math.atan2(dx, dz) - heading - pivotYaw)
      const focus = 1 - smooth(1.84, 2.59, Math.abs(diff))
      interest = clip(diff, -1.02, 1.02) * focus
      const eyeLevel = pos.y + size * (ride ? 1.51 : 1.62)
      // A stage partner may be a raw passenger position at pavement height
      // or a deliberate world-space eye landmark from the two-shot camera.
      const level = action && (input.look.y ?? 0) < pos.y + 0.48 ? 1.662 : input.look.y ?? 1.62
      height = clip(Math.atan2(eyeLevel - level, range), -0.5, 0.55) * focus
    }
    const attention = action
      ? undefined
      : watch(dt, reset, !!input.look, interest, height, walk && !overridden && !landing ? 1 - travel : 0, bigTurn)
    if (attention) {
      interest = attention.yaw
      height = attention.pitch
    }
    const turn = gaze(
      interest * (ride ? 0.49 : 1 - 0.42 * run) + rotation * 0.049 - clip(pivotYaw * 0.21, -0.26, 0.26),
      dt,
      reset
    )
    const tilt = elevation(height, dt, reset)
    const check = attention && input.look ? (attention.accent * 0.011 + attention.notice * 0.014) * neutral : 0
    pupils.rotation.y = clip(0.55 * (interest - turn) + check, -0.057, 0.057)
    pupils.rotation.x = clip(0.53 * (height - tilt), -0.032, 0.032)
    if (attention) {
      const wake = attention.notice
      const open = attention.open * (1 + 0.074 * wake - 0.056 * attention.accent - 0.068 * sprint)
      setLids(eyes, r.face, open, -0.038 * attention.accent + 0.021 * wake)
      if (r.face) {
        const lift = 0.48 * wake - 0.16 * attention.accent
        r.face.brows[0].position.y = 17.42 + lift
        r.face.brows[1].position.y = 17.42 + 0.63 * lift
      }
    }

    // Cinematic moves overwrite every chain. Keep the oscillator clocks
    // running, release old anchors, and avoid solving each limb twice.
    let draft = 0
    if (walk && !overridden) {
      // Counter-rotate the hips and rib cage. The walking weight shift leads
      // the leg going into contact, while the head keeps a stable horizon.
      const shift = -Math.sin(theta + 0.08) * (2.65 - run * 1.12) * shape.walkSway
      const relax = (2.7 + 0.89 * sway) * neutral + shape.restOffset
      const counter = drive * (6 + run * 4) * shape.counter
      const hipYaw = mix(-6.3 * neutral + sway * 1.6, counter, travel)
      const hipRoll = mix(3.2 * neutral + sway, 2.6 * Math.sin(theta + 0.33), travel)
      // A runner keeps travelling through touchdown. A stationary landing
      // absorbs the fall with both knees and a deeper, slower compression.
      const dip = compression * (25 - 13 * run)
      const hipHeight = mix(
        91.08 + 0.33 * breath,
        mix(89.82 - 1.96 * double * shape.spring, 88.64 - 4.39 * double * shape.spring, run),
        travel
      )
      const incoming = landing?.from
      const transfer = smooth(0, 0.56, loadIn)
      const height = incoming
        ? mix(incoming.p.y, hipHeight + shape.sink, smooth(0, 0.42, loadIn))
        : hipHeight + shape.sink
      pelvis.position.set(mix(relax, shift, travel) + side * 0.13 * shape.lean, height - dip, -dip * 0.18)
      pelvis.rotation.set(0, hipYaw * d, hipRoll * d, 'YXZ')
      // The airborne rotation belongs to the pelvis too. Starting a new
      // gait twist immediately would whip both hands on the impact frame.
      if (incoming && transfer < 1) {
        pelvis.position.x = mix(incoming.p.x, pelvis.position.x, transfer)
        pelvis.position.z = mix(incoming.p.z, pelvis.position.z, transfer)
        pelvis.quaternion.slerp(incoming.q, 1 - transfer)
      }
      const gesture = !action && pose === 'talk' ? 3.2 * (attention?.accent ?? 0) : 0
      const pitch =
        mix(
          1.7 + breath * 0.9 + (!action && pose === 'talk' ? 3 : 0),
          4.9 + run * 8 + sprint * 7.3 + double * 1.5 + shape.forward * (0.52 + 0.48 * run),
          travel
        ) +
        lean +
        dip * 1.35
      const bodyTwist =
        mix(9 * neutral + sway * 1.7 + gesture, -counter * (0.95 + 0.4 * run), travel) + side * 0.46 + turn * 9.5
      const roll = mix(-2.08 * neutral, 2.1 * Math.sin(theta - 0.16), travel) - side * shape.lean
      chest.rotation.set(pitch * d, (bodyTwist - hipYaw) * d, (roll - hipRoll) * d, 'YXZ')
      head.rotation.set(
        (-pitch * 0.85 - 0.8 + gesture + breath * 0.6 + 7 * greet) * d + tilt,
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
        let pitchF = angleFoot * travel * shape.heel
        let lift =
          Math.sin(Math.PI * flight) ** 1.38 *
          (7.2 + 28 * run + 6 * sprint) *
          (1.19 - flight * 0.48) *
          shape.lift *
          travel
        const advance =
          q < contact
            ? (0.405 - stance) * span
            : span * (smooth(0, 1, flight) - 0.595) - Math.sin(tau * flight) * (9 + 14 * run)
        const spread = wide ? 4 : 0
        const spreadX = s * (14.2 + spread + shape.stance)
        let x = mix(spreadX, s * (8.69 + spread * 0.5 + shape.track), travel)
        let z = mix(-s * neutral * 10.1, advance, travel)
        let yaw = mix(s * (0.19 + neutral * 0.09), s * 0.037, travel)
        // The airborne pose already chose the leading foot. Continue on
        // that side of the gait and let the trailing heel recover in flight.
        if (landing) {
          const front = s === -landing.lead
          const take = smooth(0, front ? 0.52 : 0.69, loadIn)
          x = mix(s * 14, x, take)
          z = mix(front ? 20.34 : -26.9, z, take)
          yaw = mix(s * (front ? 0.157 : 0.209), yaw, take)
          pitchF = mix(front ? -0.157 : 0.45, pitchF, take)
          lift = mix(front ? 0 : 5, lift, take)
        }
        const settle = quiet > 0.052 && feet[1 - i].supporting
        sole.sample(root, heading + pivotYaw, s, dt, x, z, yaw, pitchF, lift, active, settle, active && travel > 0.54)
        x = sole.x
        z = sole.z
        pitchF = sole.pitch
        yaw = sole.yaw
        lift = sole.lift

        // Roll a planted shoe about the heel or the toe, never its centre.
        const pivot = pitchF >= 0 ? soles : wide ? -8.98 : -7.3
        const sine = Math.sin(pitchF),
          cosine = Math.cos(pitchF)
        const forward = pivot * (1 - cosine) + 8 * sine
        sole.ankle.set(x + forward * Math.sin(yaw), 8 * cosine + pivot * sine + lift, z + forward * Math.cos(yaw))
        sole.goal.setFromEuler(euler.set(pitchF, yaw, 0, 'YXZ'))
        // Start yielding before foot strike. An abrupt ceiling constraint on
        // contact would straighten the knee for a single frame at high fps.
        const arrival = q >= contact ? smooth(0.77, 0.96, flight) : 1 - smooth(0, 0.42, stance)
        pelvis.position.y = Math.min(
          pelvis.position.y,
          height - dip - (2.1 + 1.6 * run) * travel * arrival * smooth(0, 0.29, loadIn)
        )
        if (sole.supporting || !active) {
          scratch.copy(hip.position).applyQuaternion(pelvis.quaternion)
          const dz = sole.ankle.z - pelvis.position.z - scratch.z
          const dx = sole.ankle.x - pelvis.position.x - scratch.x
          const ceiling = sole.ankle.y - scratch.y + Math.sqrt(Math.max(0, 81.68 ** 2 - dz * dz - dx * dx))
          pelvis.position.y = Math.min(pelvis.position.y, Math.max(72, ceiling))
        }

        // Shoulder, elbow and wrist reach their extrema at different times.
        const beat = (q + 0.012) * tau
        const armSwing = Math.cos(beat) * (19.8 + 22 * run + sprint * 7) * shape.swing
        const relaxArm = s === personality ? 15 : 8
        const relaxed = relaxArm + 2.41 * breath + 1.8 * sway
        const flex = (wide ? 22 : 14) + (s === personality ? 4 : 16)
        const arm = mix(relaxed, 9 - 3 * run + armSwing + shape.tuck, load) - compression * (28 - 16 * run)
        const bend = mix(-flex - 4 * breath, -27 - 59 * run + (6 + 8 * run) * Math.cos(beat - 0.48) + shape.bend, load)
        const lateral =
          s *
          (mix((wide ? 12 : 8.2) + breath * 1.63, 8.8 + 7 * run + 3 * Math.cos(beat), load) +
            shape.open +
            compression * (16 - run * 9))
        const yawArm = -s * mix(6.7, 5 + 7 * run, load)
        const gesturing = !action && (((pose === 'talk' || pose === 'listen') && s > 0) || (pose === 'hail' && s < 0))
        const hand = greeting[i]
        const extent = hand.amount(gesturing ? (pose === 'listen' ? greet : 1) : 0, dt, reset)
        if (pose === 'listen' && s > 0) {
          // Leave space for the standing collar. Carry the elbow forward
          // and keep the open hand outside the front of the jacket.
          hand.orientation.setFromEuler(euler.set((-34 + breath * 1.6) * d, -29 * d, (wide ? 25 : 23) * d, 'YZX'))
          hand.bend = (-108 - 1.6 * breath) * d
        } else if (gesturing) {
          hand.orientation.copy(shoulder.quaternion)
          hand.bend = elbow.rotation.x
        }
        shoulder.rotation.set(arm * d, yawArm * d, lateral * d, 'YZX')
        if (extent > 0.001) shoulder.quaternion.slerp(hand.orientation, extent)
        elbow.rotation.x = mix(bend * d, hand.bend, extent)
        shoulder.position.y = 30 + 0.58 * breath + load * Math.sin(beat - 0.2) * 1.28 + s * (1 - load) * neutral * 0.7
        wrist.rotation.set(
          (-4 + load * (9 * Math.sin(beat - 0.64)) + dip * 0.41) * d,
          s * (-0.2 + load * 0.22),
          s * 0.07
        )
        fingers.rotation.z = -s * (0.27 + load * (0.12 + 0.9 * run) + (s === 1 ? 0.06 : 0))
      }
      if (walking && !reset && !landing) pelvis.position.y = Math.min(pelvis.position.y, previousHeight + dt * 164)
      previousHeight = pelvis.position.y
      if (walking) rest?.apply(pose === 'idle' && !landing, now, dt, reset, breath, load * run, drive)
      else rest?.clear()
      if ((walking || action) && input.respond && !landing) draft = input.respond(r, feet, quiet, travel)
      inv.copy(pelvis.quaternion).invert()
      for (let i = 0; i < 2; i++) reach(limbs[i], feet[i], pelvis, scratch, inv)
      if (pivotYaw) {
        const { x, y, z } = pelvis.position
        const sn = Math.sin(pivotYaw),
          cs = Math.cos(pivotYaw)
        pelvis.position.set(cs * x + sn * z, y, cs * z - sn * x)
        pelvis.rotation.y += pivotYaw
      }
    } else {
      rest?.clear()
      for (const f of feet) f.clear()
      if (!overridden) {
        head.rotation.y += turn
        head.rotation.x += tilt
      }
    }
    // Roots, tips and hip tags have distinct response times to a stop,
    // a head turn and the vertical acceleration at foot strike.
    const wind = smooth(0, 9.8, pace)
    const motion = sweep(
      4 + 40 * wind + travel * (7 + 5.3 * Math.sin(2 * theta - 0.91)) + lean * 1.7 + compression * 24,
      dt,
      reset
    )
    const drag = after(motion + 9 * wind + 6.4 * Math.sin(now * 5.1), dt, reset)
    const flick = flutter(rotation * 7.3 + 4.22 * sway + 5 * drive * travel, dt, reset)
    locks.rotation.set((motion + breath * 2) * d, d * flick * 0.21, d * flick * 0.58)
    ends.rotation.set((drag - motion * 0.7) * d, -flick * 0.015, d * flick * loose)
    ribbon.rotation.set(
      (2.3 + wind * 31 + travel * 14 + (1 + travel * 7) * Math.sin(now * 6.62)) * d,
      d * flick * 1.31,
      (-9 + flick * 0.53) * d
    )
    if (draft) {
      locks.rotation.z += 0.19 * draft
      ends.rotation.z += 0.36 * draft
      ribbon.rotation.z += 0.89 * draft
    }
    if (action) stage!.play(action, dt, reset)
    comb(dt, reset || !!action?.reduced)
  }
  // Arcade poses can be sampled directly, without a live motion object.
  // A cut back to one must also release the previous speaking expression.
  function exit() {
    rest?.clear()
    comb(0, true)
    if (!performing) {
      // A passer-by may have raised a brow before the arcade pose sampler.
      if (r.face) for (const brow of r.face.brows) brow.position.y = 17.42
      return
    }
    stage?.clear()
    performing = false
    previous = -Infinity
  }
  return Object.assign(animate, { exit })
}
