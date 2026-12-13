import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import type { Body } from './actors-motion'

// Positions are authored in centimetres in actor coordinates. A hand is a
// wrist target, elbow pole, forearm roll, and a number from fist to open palm.
// A foot is a sole target, pitch, yaw, roll, and knee bearing. Angles in degrees.
export type Arm = [number, number, number, number, number, number, number, number]
export type Leg = [number, number, number, number, number, number, number]
type Angles = [number, number, number]
type Hub = [number, number, number, number, number, number]
export type Frame = [Hub, Angles, Angles, Arm, Arm, Leg, Leg]
export const rad = Math.PI / 180
export const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const ramp = (a: number, b: number, t: number) => {
  const w = clamp((t - a) / (b - a))
  return w * w * (3 - 2 * w)
}
export const bell = (a: number, peak: number, b: number, t: number) => ramp(a, peak, t) * (1 - ramp(peak, b, t))

export function pose(p: Hub, chest: Angles, head: Angles, a: Arm, b: Arm, l: Leg, r: Leg): Frame {
  return [p, chest, head, a, b, l, r]
}
export function empty(): Frame {
  return pose(
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0]
  )
}
export function read(out: Frame, base: Frame, goal = base, t = 0) {
  for (let n = 0; n < out.length; n++)
    for (let j = 0; j < out[n].length; j++) out[n][j] = mix(base[n][j], goal[n][j], t)
  return out
}
export function towards(out: Frame, goal: Frame, t: number) {
  return read(out, out, goal, t)
}

// Solve the two link chains against the same actor-space targets, including
// the moving chest and hip transforms. The elbow and knee use opposite bend
// signs. Capping the range just short of full extension stabilises the plane.
export function skeleton(body: Body, wide: boolean) {
  const { pelvis, chest, head, limbs } = body
  const to = new Vector3(),
    pole = new Vector3(),
    upper = new Vector3(),
    fore = new Vector3()
  const x = new Vector3(),
    y = new Vector3(),
    z = new Vector3()
  const matrix = new Matrix4(),
    euler = new Euler()
  const q = new Quaternion(),
    trunk = new Quaternion(),
    rootInv = new Quaternion(),
    chestInv = new Quaternion()
  const center = new Vector3(),
    origin = new Vector3(),
    target = new Vector3()
  const soles = [new Vector3(), new Vector3()]
  const axis = new Vector3(1, 0, 0)
  function solve(base: Quaternion, hinge: Quaternion, inverse: Quaternion, thigh: boolean) {
    const l = thigh ? 41 : 28,
      r = thigh ? 42 : 23.2
    const len = clamp(to.length(), thigh ? 13 : 8, l + r - 0.065)
    if (to.lengthSq() < 0.001) to.set(0, -1, 0)
    to.normalize()
    pole.addScaledVector(to, -pole.dot(to))
    if (pole.lengthSq() < 0.0001) pole.set(to.z, 0, -to.x)
    pole.normalize()
    const adjacent = (l * l + len * len - r * r) / (2 * len)
    upper
      .copy(to)
      .multiplyScalar(adjacent)
      .addScaledVector(pole, Math.sqrt(Math.max(0, l * l - adjacent * adjacent)))
    fore.copy(to).multiplyScalar(len).sub(upper).normalize()
    upper.normalize()
    y.copy(upper).negate()
    x.crossVectors(y, fore).normalize()
    if (thigh) x.negate()
    z.crossVectors(x, y)
    base.setFromRotationMatrix(matrix.makeBasis(x, y, z)).premultiply(inverse)
    hinge.setFromAxisAngle(axis, (thigh ? 1 : -1) * Math.acos(clamp(upper.dot(fore), -1, 1)))
  }

  return function apply(frame: Frame, mirror: number, air: boolean, flat: number) {
    const [hip, spine, neck] = frame
    const left = mirror < 0 ? 1 : 0
    const r = rad * mirror
    pelvis.position.set(hip[0] * mirror, hip[1], hip[2])
    pelvis.rotation.set(hip[3] * rad, hip[4] * r, hip[5] * r, 'YXZ')
    rootInv.copy(pelvis.quaternion).invert()
    trunk.setFromEuler(euler.set(spine[0] * rad, spine[1] * r, spine[2] * r, 'YXZ'))
    chestInv.copy(trunk).invert()
    chest.quaternion.copy(rootInv).multiply(trunk)
    head.quaternion.setFromEuler(euler.set(neck[0] * rad, neck[1] * r, neck[2] * r, 'YXZ')).premultiply(chestInv)

    for (let i = 0; i < 2; i++) {
      const leg = frame[i === left ? 5 : 6]
      const pitch = leg[3] * rad,
        yaw = leg[4] * r
      const ankle = soles[i]
      // A grounded heel can rise without the toe slipping into the pavement.
      const pivot = pitch >= 0 ? (wide ? 20 : 18.3) : -7.3
      const h = 8 * Math.cos(pitch) + pivot * Math.sin(pitch)
      const off = air || leg[1] > 2 ? 0 : pivot * (1 - Math.cos(pitch)) + 8 * Math.sin(pitch)
      ankle.set(mirror * leg[0] + off * Math.sin(yaw), leg[1] + Math.max(7.98, h), leg[2] + off * Math.cos(yaw))
      if (leg[1] < 2 && !air && flat < 0.1) {
        origin.copy(limbs[i].hip.position).applyQuaternion(pelvis.quaternion)
        const d = (ankle.z - pelvis.position.z - origin.z) ** 2 + (ankle.x - pelvis.position.x - origin.x) ** 2
        const limit = ankle.y - origin.y + Math.sqrt(Math.max(0, 82.84 ** 2 - d))
        pelvis.position.y = Math.min(pelvis.position.y, Math.max(58, limit))
      }
    }
    center.copy(chest.position).applyQuaternion(pelvis.quaternion).add(pelvis.position)
    for (let i = 0; i < 2; i++) {
      const { s, hip, knee, ankle, shoulder, elbow, wrist, fingers, hand } = limbs[i]
      const leg = frame[i === left ? 5 : 6]
      const arm = frame[i === left ? 3 : 4]
      origin.copy(hip.position).applyQuaternion(pelvis.quaternion).add(pelvis.position)
      to.subVectors(soles[i], origin)
      const bearing = leg[6] * r
      pole.set(Math.sin(bearing), 0.093 + flat * 2.83, Math.cos(bearing))
      solve(hip.quaternion, knee.quaternion, rootInv, true)
      q.setFromEuler(euler.set(leg[3] * rad, leg[4] * r, leg[5] * r, 'YXZ'))
      ankle.quaternion.copy(pelvis.quaternion).multiply(hip.quaternion).multiply(knee.quaternion).invert().multiply(q)
      // Reach from the shoulder blade, then flex the elbow. This keeps the
      // glove attached to the sleeve at full extension and on the way back.
      shoulder.position.set(s * (19.8 + (wide ? 5 : 0)), 30, 0)
      target.set(arm[0] * mirror, arm[1], arm[2])
      origin.copy(shoulder.position).applyQuaternion(trunk).add(center)
      to.subVectors(target, origin)
      const reach = clamp((to.length() - 46) / 9)
      shoulder.position.y += reach * 1.71
      shoulder.position.z += reach * 3.92
      origin.copy(shoulder.position).applyQuaternion(trunk).add(center)
      to.subVectors(target, origin)
      pole.set(arm[3] * mirror, arm[4], arm[5])
      solve(shoulder.quaternion, elbow.quaternion, chestInv, false)
      const open = clamp(arm[7])
      wrist.rotation.set((-4 - 10 * open) * rad, arm[6] * r, s * (0.04 + open * 0.12), 'YXZ')
      fingers.rotation.z = -s * mix(1.32, 0.08, open)
      if (hand) {
        hand.thumb.rotation.set(0.16 - 0.52 * open, -s * (0.55 * open - 0.43), -s * 0.36 * (1 - open))
        for (let j = 0; j < 4; j++) {
          const { base, tip } = hand.digits[j]
          base.rotation.set((1.5 - j) * 0.14 * open, 0, -s * 0.08 * (1 - open))
          tip.rotation.z = -s * mix(0.86, 0.06 * (3 - j), open)
        }
      }
    }
  }
}
