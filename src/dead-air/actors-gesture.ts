import { Matrix4, Quaternion, Vector3 } from 'three'
import type { Limb } from './actors-motion'
import type { V } from './actors-mesh'

// End-effector positions are local to the sternum, in centimetres. The
// finger ray and palm normal specify the roll at the wrist, independently
// of the elbow. Negative X coordinates reach across the body.
type Shape = { at: V; palm: V; toward: V; pole: V; curl: number; spread: number; index?: number }
const shapes = {
  // Direct the listener's gaze towards an object at the speaker's side.
  show: {
    at: [49, 23, 20],
    palm: [-0.08, 0.93, 0.43],
    toward: [0.92, 0.17, 0.28],
    pole: [0.73, -1, -0.13],
    curl: 0.17,
    spread: 0.83,
  },
  trace: {
    at: [43, 48, 20],
    palm: [-0.27, -0.52, 0.68],
    toward: [0.77, 0.63, -0.14],
    pole: [0.68, -0.89, 0.69],
    curl: 0.82,
    spread: 0.17,
    index: 0.04,
  },
  release: {
    at: [46, 31, 24],
    palm: [0.23, -0.84, 0.24],
    toward: [0.85, -0.44, -0.03],
    pole: [0.37, -0.94, 0.32],
    curl: 0.24,
    spread: 0.6,
  },
  offer: {
    at: [20, 32, 37],
    palm: [-0.27, 0.93, -0.12],
    toward: [-0.36, 0.28, 0.86],
    pole: [0.96, -1, 0.27],
    curl: 0.16,
    spread: 0.82,
  },
  open: {
    at: [28, 34, 32],
    palm: [-0.67, 0.62, 0.18],
    toward: [0.17, 0.78, 0.62],
    pole: [0.81, -1, 0.66],
    curl: 0.23,
    spread: 0.72,
  },
  stop: {
    at: [20, 39, 32],
    palm: [-0.16, -0.1, 1],
    toward: [-0.24, 1, 0.11],
    pole: [0.83, -1, 0.51],
    curl: 0.055,
    spread: 1.04,
  },
  point: {
    at: [16, 38, 38],
    palm: [-0.92, -0.27, 0.14],
    toward: [-0.24, 0.4, 0.91],
    pole: [0.9, -1, 0.52],
    curl: 0.81,
    spread: 0.12,
    index: 0.04,
  },
  fist: {
    at: [17, 37, 27],
    palm: [-0.89, 0.14, -0.38],
    toward: [-0.36, 0.89, 0.06],
    pole: [0.55, -1, 0.86],
    curl: 0.96,
    spread: 0,
  },
  heart: {
    at: [11, 29.3, 20.54],
    palm: [-0.04, -0.04, -1],
    toward: [-0.71, 0.68, -0.16],
    pole: [0.72, -1, 0.83],
    curl: 0.25,
    spread: 0.49,
  },
  chin: {
    at: [6.5, 37.2, 22],
    palm: [-0.67, 0.04, -0.75],
    toward: [-0.38, 0.79, -0.56],
    pole: [0.45, -1, 0.86],
    curl: 0.71,
    spread: 0.12,
    index: 0.21,
  },
  folded: {
    at: [-13, 24, 21],
    palm: [-0.04, -0.66, -0.81],
    toward: [-1, -0.12, -0.29],
    pole: [0.85, -0.37, 0.81],
    curl: 0.29,
    spread: 0.36,
  },
  under: {
    at: [-12, 11, 19],
    palm: [-0.1, 0.88, -0.44],
    toward: [-1, 0.17, -0.37],
    pole: [0.74, -0.94, 0.76],
    curl: 0.49,
    spread: 0.21,
  },
  headset: {
    at: [23.3, 52.6, 5.3],
    palm: [-0.99, 0.11, -0.09],
    toward: [0.02, 0.92, -0.36],
    pole: [1, -0.5, 0.5],
    curl: 0.28,
    spread: 0.45,
  },
  hip: {
    at: [18, -6, 5],
    palm: [-0.88, -0.01, -0.33],
    toward: [-0.29, -0.89, 0.36],
    pole: [0.92, -0.22, -0.92],
    curl: 0.46,
    spread: 0.21,
  },
} satisfies Record<string, Shape>
export type GestureName = keyof typeof shapes

const minmax = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(x, hi))
const ease = (x: number) => x * x * (3 - 2 * x)
const mix = (x: number, y: number, t: number) => x + (y - x) * t

export function gestureRig(limb: Limb, wide: boolean, dialogue = false) {
  const { s, shoulder, elbow, wrist, fingers, hand } = limb
  const destination = new Vector3(),
    pole = new Vector3()
  const x = new Vector3(),
    y = new Vector3(),
    z = new Vector3()
  const upper = new Vector3(),
    lower = new Vector3(),
    palm = new Vector3(),
    ray = new Vector3()
  const basis = new Matrix4()
  const armQ = new Quaternion(),
    wristQ = new Quaternion(),
    elbowQ = new Quaternion()
  const previous = new Quaternion(),
    previousWrist = new Quaternion()
  const axis = new Vector3(1, 0, 0)
  let active: GestureName | undefined,
    rate = 0
  let amount = 0,
    bend = 0,
    curl = 0,
    splay = 0,
    index = 0,
    handWeight = 0

  function clear() {
    active = undefined
    rate = amount = bend = curl = splay = index = handWeight = 0
    if (!hand) return
    hand.thumb.rotation.set(0, 0, 0)
    for (const d of hand.digits) {
      d.base.rotation.set(0, 0, 0)
      d.tip.rotation.set(0, 0, 0)
    }
  }

  function actuate(
    name: GestureName,
    strength: number,
    gesture: number,
    dx: number,
    dy: number,
    dz: number,
    dt: number,
    snap: boolean
  ) {
    if (!hand) return
    // A reply can interrupt the raised hand at any point in its arc.
    // Finish lowering it with the original elbow pole before aiming at the
    // next key pose, instead of swinging through the chest in one frame.
    if (!dialogue || !active || amount < 0.012 || snap) active = name
    const leaving = active !== name
    const t = leaving ? 0 : minmax(strength, 0, 1)
    if (leaving) {
      name = active
      gesture = dx = dy = dz = 0
    }
    const pose: Shape = shapes[name]
    const w = wide ? 1.12 : 1
    const up = 28,
      fore = 23.2
    const lift = name === 'hip' || name === 'under' ? 0 : gesture
    destination
      .set(s * (w * pose.at[0] + dx), pose.at[1] + dy + 2.7 * lift, pose.at[2] + dz + 1.12 * lift + (wide ? 1.4 : 0))
      .sub(shoulder.position)
    const range = minmax(destination.length(), 7.7, up + fore - 0.13)
    destination.normalize()
    pole.set(s * pose.pole[0], pose.pole[1], pose.pole[2])
    pole.addScaledVector(destination, -destination.dot(pole)).normalize()
    const c = (up * up + range * range - fore * fore) / (2 * range)
    upper
      .copy(destination)
      .multiplyScalar(c)
      .addScaledVector(pole, Math.sqrt(Math.max(0, up * up - c * c)))
    lower.copy(destination).multiplyScalar(range).sub(upper).normalize()
    upper.normalize()
    // In bind space the arm runs down -Y. Flexion carries the forearm
    // towards +Z, so reconstruct the basis from both segment directions.
    y.copy(upper).negate()
    x.crossVectors(y, lower).normalize()
    z.crossVectors(x, y)
    armQ.setFromRotationMatrix(basis.makeBasis(x, y, z))
    const elbowAngle = -Math.acos(minmax(upper.dot(lower), -1, 1))
    elbowQ.setFromAxisAngle(axis, elbowAngle)
    ray.set(s * pose.toward[0], pose.toward[1] + 0.077 * gesture, pose.toward[2]).normalize()
    // Restrict flexion about the wrist when a gesture gets near the face.
    const facing = ray.dot(lower)
    if (facing < 0.46) ray.lerp(lower, minmax((0.46 - facing) * 0.9, 0, 0.81)).normalize()
    palm.set(s * pose.palm[0], pose.palm[1], pose.palm[2]).multiplyScalar(-s)
    y.copy(ray).negate()
    z.crossVectors(palm, y).normalize()
    x.crossVectors(y, z).normalize()
    wristQ.setFromRotationMatrix(basis.makeBasis(x, y, z))
    wristQ.premultiply(elbowQ.premultiply(armQ).invert())
    const bodyBlend = snap ? 1 : 1 - Math.exp(-dt * 17)
    const jointBlend = snap ? 1 : 1 - Math.exp(-dt * 14)
    const delay = snap ? 1 : 1 - Math.exp(-dt * 11)
    if (snap || amount < 0.008) {
      previous.copy(armQ)
      previousWrist.copy(wristQ)
      bend = elbowAngle
    } else {
      previous.slerp(armQ, bodyBlend)
      previousWrist.slerp(wristQ, jointBlend)
      bend = mix(bend, elbowAngle, bodyBlend)
    }
    // Headset and salute travel furthest. Keep both reach and recovery
    // bounded when a cue is skipped or a word boundary jumps forward.
    const top = name === 'headset' ? 2.08 : 2.61
    if (!dialogue) amount = mix(amount, t, bodyBlend)
    else if (snap) {
      amount = t
      rate = 0
    } else if (dt > 0) {
      const target = minmax(((t - amount) * bodyBlend) / dt, -top, top)
      rate += minmax(target - rate, -25 * dt, 25 * dt)
      amount = minmax(amount + rate * dt, 0, 1)
    }
    handWeight = mix(handWeight, amount, jointBlend)
    shoulder.quaternion.slerp(previous, amount)
    elbow.rotation.x = mix(elbow.rotation.x, bend, amount)
    wrist.quaternion.slerp(previousWrist, handWeight)
    fingers.rotation.z *= 1 - handWeight
    curl = mix(curl, pose.curl, delay)
    index = mix(index, pose.index ?? pose.curl, delay)
    splay = mix(splay, pose.spread, delay)
    const act = ease(handWeight)
    for (let j = 0; j < 4; j++) {
      const d = hand.digits[j]
      const flex = minmax((j === 3 ? index : curl) + 0.048 * gesture + 0.05 * (2 - j), 0, 1)
      d.base.rotation.set((1.5 - j) * splay * 0.143 * act, 0, -s * act * (1.16 * flex - 0.064))
      d.tip.rotation.z = -s * act * (1.43 * flex - (wide ? 0.39 : 0.17))
    }
    hand.thumb.rotation.set(
      act * (0.24 * curl - 0.69 * splay),
      -s * act * (0.31 * splay - 0.62 * curl),
      -s * act * 0.32 * curl
    )
  }
  return { actuate, clear }
}
