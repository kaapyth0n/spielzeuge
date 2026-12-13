import { Quaternion, Vector3, type Bone } from 'three'
import type { Body } from './actors-motion'

type Joint = (parent: Bone, x: number, y: number, z: number) => Bone
type Brush = { left: Bone; right: Bone; fan: Bone; tips: Bone }
const cuts = new WeakMap<Bone, Brush>()
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ramp = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
type Weights = [Bone, number][]

// Append only to close rigs. Bone numbers already used for the face,
// accessories, arcade poses and shadows remain the same.
export function rigHair(add: Joint, head: Bone, hair: Bone, ends: Bone) {
  const left = add(head, -7.08, 24, 9.81)
  const right = add(head, 7.08, 24, 9.81)
  const fan = add(hair, 0, 0, 0)
  const tips = add(ends, 0, 0, 0)
  left.name = 'Left fringe'
  right.name = 'Right fringe'
  fan.name = 'Nape'
  tips.name = 'Loose ends'
  cuts.set(hair, { left, right, fan, tips })
}

// Keep the lock and its underside together. These weights also apply to
// finer contouring fibres built from the same stroke.
export function flowing(hair: Bone, total: number, tip: number, softness = 0.5): Weights {
  const head = hair.parent as Bone,
    ends = hair.children[0] as Bone
  const cut = cuts.get(hair)
  if (!cut)
    return [
      [head, 1 - total],
      [hair, total - tip],
      [ends, tip],
    ]
  const calm = total - tip
  return [
    [head, 1 - total],
    [hair, calm * (0.36 - 0.26 * softness)],
    [cut.fan, calm * (0.64 + 0.26 * softness)],
    [cut.tips, tip],
  ]
}

export function tipSkin(hair: Bone | undefined, x: number, y: number, z: number, swing: number, phase: number) {
  if (!hair) return
  const head = hair.parent as Bone,
    cut = cuts.get(hair)
  const loose = 0.5 + 0.5 * Math.sin(phase * 1.52)
  const front = z > 1.17 && y < 24 && Math.abs(x) < 20
  const weight = ramp((26 - y) / 15)
  if (cut && front) {
    // Separate partings. The tips nearest an eyelid have a short lever.
    const blend = ramp((x + 3) / 6)
    const max = (0.46 + 0.33 * ramp((Math.abs(x) - 4.5) / 7)) * (0.62 + 0.23 * loose + 0.15 * weight)
    return (v: number): Weights => {
      const w = max * ramp((v - 0.14) / 0.86)
      return [
        [head, 1 - w],
        [cut.left, w * (1 - blend)],
        [cut.right, w * blend],
      ]
    }
  }
  if (!(swing > 0 || (cut && weight > 0))) return
  const max = Math.min(0.59, Math.max(0.39 * swing, weight * (0.27 + 0.11 * loose)))
  const tail = 0.54 * ramp((hair.position.y - y - 6) / 17)
  return (v: number): Weights => {
    const w = max * ramp((v - 0.14) / 0.86)
    return flowing(hair, w, w * tail * ramp((v - 0.27) / 0.73), loose)
  }
}

// Exact damped spring solution for a piecewise constant forcing term.
// A slower, independent second hinge keeps travelling after the head
// has stopped. No random loop or dependence on the rendering camera.
function suspension(joint: Bone, rate: number, damping: number, limit: number) {
  const p = new Vector3(),
    v = new Vector3(),
    target = new Vector3()
  const a = rate * damping,
    w = Math.sqrt(rate * rate - a * a)
  const clear = () => {
    p.setScalar(0)
    v.setScalar(0)
    joint.rotation.set(0, 0, 0)
  }
  function step(dt: number, x: number, y: number, z: number) {
    const c = Math.cos(dt * w),
      s = Math.sin(dt * w) / w,
      gain = Math.exp(-a * dt)
    target.set(x, y, z).clampLength(0, limit)
    p.sub(target)
    joint.rotation.set(
      target.x + gain * ((c + a * s) * p.x + s * v.x),
      target.y + gain * ((c + a * s) * p.y + s * v.y),
      target.z + gain * ((c + a * s) * p.z + s * v.z),
      'YXZ'
    )
    v.multiplyScalar(c - a * s)
      .addScaledVector(p, -s * rate * rate)
      .multiplyScalar(gain)
    p.setFromEuler(joint.rotation)
  }
  return { clear, step, p }
}

const silent = (_dt: number, _reset: boolean) => {}
export function strandMotion(body: Body, id: number, neighbour?: number) {
  const cut = cuts.get(body.locks)
  if (!cut) return silent
  const long = neighbour === 7 || (neighbour === undefined && (id === 8 || id === 0 || id === 6))
  const bob = neighbour === 15 || id === 2 || id === 9
  const length = long ? 1 : bob ? 0.73 : 0.51
  const left = suspension(cut.left, 22, 0.58, 0.161)
  const right = suspension(cut.right, 18.3, 0.65, 0.156)
  const fan = suspension(cut.fan, 18 - 5 * length, 0.65, 0.379)
  const tips = suspension(cut.tips, 14 - 5 * length, 0.54, 0.52)
  const previous = new Quaternion(),
    orient = new Quaternion(),
    q = new Quaternion()
  const prevJoint = new Vector3(),
    origin = new Vector3(),
    move = new Vector3(),
    down = new Vector3()
  let armed = false
  return (dt: number, reset: boolean) => {
    if (!reset && dt <= 0) return
    const { head, root, chest, pelvis } = body
    orient.copy(root.quaternion).multiply(pelvis.quaternion).multiply(chest.quaternion).multiply(head.quaternion)
    // Local translation includes the dip of a shoulder or nod across the
    // table, but ignores room changes, moving platforms and cutscene scale.
    origin
      .copy(head.position)
      .applyQuaternion(chest.quaternion)
      .add(chest.position)
      .applyQuaternion(pelvis.quaternion)
      .add(pelvis.position)
    q.copy(orient).invert()
    down.set(0, -1, 0).applyQuaternion(q)
    move.subVectors(origin, prevJoint).applyQuaternion(root.quaternion).applyQuaternion(q)
    q.multiply(previous)
    previous.copy(orient)
    prevJoint.copy(origin)
    if (!armed || reset || dt > 0.165 || Math.abs(q.w) < 0.84 || move.lengthSq() > 400) {
      armed = dt > 0
      left.clear()
      right.clear()
      fan.clear()
      tips.clear()
      return
    }
    const gain = (q.w < 0 ? -2 : 2) / Math.max(0.006, dt)
    const pitch = q.x * gain,
      yaw = q.y * gain,
      roll = q.z * gain
    move.multiplyScalar(1 / Math.max(0.006, dt)).clampLength(0, 185)
    const x = -down.z * 0.34 + pitch * 0.133 + 0.00099 * move.z
    const z = down.x * 0.41 + roll * 0.17 - 0.0011 * move.x
    const drag = yaw * 0.102
    left.step(dt, x * 0.5 + 0.00037 * move.y, drag * 0.52, z * 0.51 + drag * 0.44)
    right.step(dt, x * 0.42 - 0.00023 * move.y, drag * 0.49, z * 0.47 + drag * 0.69)
    const lag = length * (1 + 0.07 * down.y)
    fan.step(dt, x * lag, drag * lag * 1.53, lag * (z - 0.64 * drag))
    tips.step(
      dt,
      fan.p.x * 1.06 + lag * x * 0.42,
      fan.p.y * 1.26 + lag * drag * 0.53,
      fan.p.z * 1.34 + 0.42 * lag * (z - drag)
    )
  }
}
