import * as T from 'three'
import type { Body } from './actors-motion'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (t: number) => {
  const a = clamp(t)
  return a * a * (3 - 2 * a)
}
export const mark = (t: number, from: number, to: number, rise: number) =>
  ease((t - from) / rise) * ease((to - t) / rise)

// Each mark is attached to the concerned object. A change of head
// direction moves both the headset and the reaching fingers as one.
export function handMark(b: Body, id: number) {
  const limb = b.limbs[id === 0 ? 0 : 1]
  const side = limb.s
  const { wrist, shoulder, elbow, fingers, hand } = limb
  const destination = new T.Vector3(),
    wristGoal = new T.Vector3(),
    joint = new T.Vector3()
  const upper = new T.Vector3(),
    lower = new T.Vector3(),
    ray = new T.Vector3(),
    pole = new T.Vector3()
  const bx = new T.Vector3(),
    by = new T.Vector3(),
    bz = new T.Vector3()
  const basis = new T.Matrix4(),
    parent = new T.Quaternion(),
    attach = new T.Quaternion()
  const idleA = new T.Quaternion(),
    idleB = new T.Quaternion(),
    idleC = new T.Quaternion()
  function pose(weight: number, t: number) {
    if (weight <= 0.001) return
    idleA.copy(shoulder.quaternion)
    idleB.copy(elbow.quaternion)
    idleC.copy(wrist.quaternion)
    const flick = Math.sin(t * 5.2)
    const pad = Math.sin(t * 2.7)
    const socket = id === 1 ? b.chest : b.head
    socket.getWorldQuaternion(attach)
    if (id === 0) {
      wristGoal.set(-24.45, 2.861 + 0.44 * pad, 7.11)
      ray.set(0.213, 0.937, -0.33)
      bx.set(1, 0.068, -0.17)
      pole.set(-0.78, -1, 0.74)
    } else if (id === 1) {
      wristGoal.set(11.62, 22.43 + pad * 0.86, 23.12)
      ray.set(-0.91, 0.37, -0.29)
      bx.set(0.16, 0.76, 0.81)
      pole.set(0.52, -1, 0.29)
    } else {
      wristGoal.set(16.96, 2.91 + pad * 0.61, 13.12)
      ray.set(-0.14, 0.91, -0.36)
      bx.set(0.85, -0.16, 0.52)
      pole.set(0.83, -1, 0.63)
    }
    socket.localToWorld(wristGoal)
    shoulder.getWorldPosition(joint)
    destination.subVectors(wristGoal, joint)
    const len = Math.max(9.7, Math.min(50.98, destination.length()))
    destination.normalize()
    pole.addScaledVector(destination, -pole.dot(destination)).normalize()
    const projection = (28 * 28 + len * len - 23.2 * 23.2) / (2 * len)
    upper
      .copy(destination)
      .multiplyScalar(projection)
      .addScaledVector(pole, Math.sqrt(Math.max(0, 28 * 28 - projection * projection)))
    lower.copy(destination).multiplyScalar(len).sub(upper).normalize()
    upper.normalize()
    by.copy(upper).negate()
    bz.crossVectors(by, lower).normalize()
    pole.crossVectors(bz, by)
    shoulder.quaternion.setFromRotationMatrix(basis.makeBasis(bz, by, pole))
    b.chest.getWorldQuaternion(parent)
    shoulder.quaternion.premultiply(parent.invert())
    elbow.rotation.set(-Math.acos(Math.max(-1, Math.min(1, upper.dot(lower)))), 0, 0)
    by.copy(ray.normalize().applyQuaternion(attach)).negate()
    bx.applyQuaternion(attach)
    bz.crossVectors(bx, by).normalize()
    bx.crossVectors(by, bz)
    wrist.quaternion.setFromRotationMatrix(basis.makeBasis(bx, by, bz))
    elbow.getWorldQuaternion(parent)
    wrist.quaternion.premultiply(parent.invert())
    shoulder.quaternion.slerp(idleA, 1 - weight)
    elbow.quaternion.slerp(idleB, 1 - weight)
    wrist.quaternion.slerp(idleC, 1 - weight)
    fingers.rotation.z *= 1 - weight
    const curl = id === 1 ? 0.59 : id === 2 ? 0.41 : 0.23
    for (let i = 0; i < 4; i++) {
      const d = hand!.digits[i]
      const flex = clamp(curl + 0.193 - i * 0.086 + 0.054 * flick)
      d.base.rotation.set((1.5 - i) * 0.112 * weight, 0, -side * (0.871 * flex - 0.064) * weight)
      d.tip.rotation.z = -side * 1.173 * flex * weight
    }
    hand!.thumb.rotation.set(-0.291 * weight, -0.184 * weight, -0.286 * weight)
  }
  return pose
}
