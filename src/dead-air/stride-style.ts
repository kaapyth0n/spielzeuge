import { Vector3 } from 'three'
import { gestureRig } from './actors-gesture'
import type { Body } from './actors-motion'

// Scale a stride in distance, not time. A lighter, quicker step and a
// heavier, longer step still carry their owners at identical game speeds.
export const neutralGait = {
  stride: 1,
  span: 1,
  track: 0,
  stance: 0,
  restOffset: 0,
  sink: 0,
  lift: 1,
  spring: 1,
  pace: 1,
  forward: 0,
  tuck: 0,
  swing: 1,
  open: 0,
  bend: 0,
  counter: 1,
  lean: 1,
  walkSway: 1,
  heel: 1,
}
export const gaits = [
  // Vega leads with her shoulders. She drives her elbows straight back
  // and keeps her knees close to the centre line on entry to a corner.
  {
    stride: 1.01,
    span: 1,
    track: -0.75,
    stance: -1.6,
    restOffset: 1.8,
    sink: -0.6,
    lift: 1.02,
    spring: 0.94,
    pace: 1.08,
    forward: 5.6,
    tuck: 3,
    swing: 1.12,
    open: -2.8,
    bend: -4,
    counter: 1.09,
    lean: 1.24,
    walkSway: 0.88,
    heel: 1.05,
  },
  // Ruslan settles into a wide base. Longer contact, lower heel recovery,
  // smaller counter-twist, elbows clear of the utility jacket.
  {
    stride: 1.079,
    span: 1.058,
    track: 2.55,
    stance: 2.8,
    restOffset: -2,
    sink: -2.3,
    lift: 0.82,
    spring: 0.79,
    pace: 0.77,
    forward: 0.4,
    tuck: 1,
    swing: 0.82,
    open: 6.7,
    bend: 10,
    counter: 0.78,
    lean: 0.76,
    walkSway: 1.25,
    heel: 0.9,
  },
  // Kira carries her weight high, pumps a bent arm across the body and
  // changes feet quickly. More rise in the air but a shorter stride.
  {
    stride: 0.903,
    span: 0.94,
    track: 0.3,
    stance: -0.8,
    restOffset: -3.6,
    sink: 0.32,
    lift: 1.117,
    spring: 1.1,
    pace: 1.18,
    forward: -3.65,
    tuck: -4,
    swing: 0.94,
    open: 2.6,
    bend: -11,
    counter: 1.18,
    lean: 1.04,
    walkSway: 1.06,
    heel: 1.09,
  },
]

// Quiet attitudes have asymmetric shoulder and finger targets. Transition
// back to the swing before changing to dialogue or a hand-authored action.
export function restPose(body: Body, id: number) {
  const side = id === 2 ? 0 : 1
  const arm = gestureRig(body.limbs[side], id === 1)
  const second = id !== 2 ? gestureRig(body.limbs[0], id === 1) : undefined
  const receiver = new Vector3(-23.3, 7.6, 3.8)
  const cup = new Vector3()
  let resting = 0
  let amount = 0
  let engaged = false
  function clear() {
    if (!engaged) return
    engaged = false
    arm.clear()
    second?.clear()
    if (!second) {
      const free = body.limbs[1 - side].hand!
      free.thumb.rotation.set(0, 0, 0)
      for (const d of free.digits) {
        d.base.rotation.set(0, 0, 0)
        d.tip.rotation.set(0, 0, 0)
      }
    }
    resting = amount = 0
  }
  function apply(idle: boolean, t: number, dt: number, reset: boolean, breath: number, running: number, drive: number) {
    engaged = true
    resting = idle ? (reset ? 1 : resting + dt) : 0
    const u = Math.min(1, Math.max(0, (resting - 0.15) / 0.41))
    const weight = u * u * (3 - 2 * u)
    amount = reset ? weight : amount + (weight - amount) * (1 - Math.exp(-dt * 20))
    // Only during an uninterrupted rest. Vega listens to her receiver,
    // Ruslan resettles his forearms and Kira straightens her collar.
    const window = (resting % (14.5 + id * 1.7)) - 4.5
    const cue = Math.max(0, Math.min(1, 1.9 * window, (2.75 - window) * 2))
    const accent = cue * cue * (3 - 2 * cue)
    if (amount > 0.001 || idle) {
      const sway = Math.sin(t * 0.92 + id)
      if (id === 0) {
        arm.actuate('hip', amount * 0.995, sway, 3.8, 0.4 + 0.3 * breath, 5.6, dt, reset)
        // Place the wrist below the left earcup in the turning head's
        // frame. Ease out if a passer-by draws her gaze too far away.
        const yaw = Math.abs(body.head.rotation.y)
        const listen = accent * Math.min(1, Math.max(0, (0.96 - yaw) / 0.43))
        cup.copy(receiver).applyQuaternion(body.head.quaternion).sub(receiver)
        second?.actuate('headset', listen, 0.12 * breath, -cup.x, cup.y, cup.z, dt, reset)
      }
      if (id === 1) {
        arm.actuate('under', amount, sway, 1 + 2 * accent, -1.7 + breath + 2.7 * accent, 3.8 + 1.6 * accent, dt, reset)
        second?.actuate('folded', amount, breath * 0.28, 1 + 3.1 * accent, -1 + 4 * accent, 4 + 2 * accent, dt, reset)
      }
      if (id === 2)
        arm.actuate(
          'heart',
          amount * 0.96,
          sway * 0.68,
          4 + 2.2 * accent,
          -0.54 + 0.8 * breath + 5.9 * accent,
          3.8,
          dt,
          reset
        )
    } else if (amount > 0) {
      arm.clear()
      second?.clear()
      amount = 0
    }

    // The rear hand relaxes a little as it leaves the forward swing.
    // Curl the last two joints instead of folding a rigid glove flat.
    for (let i = 0; i < 2; i++) {
      const { hand, fingers, s } = body.limbs[i]
      if (!hand) continue
      const w = i === side || id === 1 ? amount : id === 0 ? accent : 0
      const grip = (id === 1 ? 0.79 : id === 0 ? 0.68 : 0.53) * running * (0.93 + s * drive * 0.07)
      const flex = 0.12 + grip + 0.05 * breath
      fingers.rotation.z *= 1 - running * 0.53
      for (let j = 0; j < 4; j++) {
        const { base, tip } = hand.digits[j]
        const close = flex * (1.12 - 0.074 * j)
        base.rotation.x = base.rotation.x * w + (1 - w) * (1.5 - j) * 0.047 * (1 - running)
        base.rotation.z = base.rotation.z * w - (1 - w) * s * close * 0.67
        tip.rotation.z = tip.rotation.z * w - (1 - w) * s * close * 0.96
      }
      const thumb = hand.thumb.rotation
      thumb.set(
        thumb.x * w + grip * 0.21 * (1 - w),
        thumb.y * w - s * 0.47 * grip * (1 - w),
        thumb.z * w - s * 0.29 * grip * (1 - w)
      )
    }
  }
  return { apply, clear }
}
