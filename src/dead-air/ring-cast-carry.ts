import { Vector3 } from 'three'
import { bell, clamp, mix, pose, rad, ramp, read, towards, type Frame } from './actors-pose'
import type { Body } from './actors-motion'
import type { Fighter } from './street-fight'

// A shoulder throw is one animation with two skeletons. The simulation owns
// the arc, release and score. This smaller arc is the centre of the belt,
// fourteen centimetres above the hip joint, expressed in the thrower's lane.
const belt = new Vector3()
const joint = new Vector3()

function path(age: number, heavy: boolean) {
  const phi = clamp(age / 16) * Math.PI
  const lift = Math.sin(phi)
  const x = Math.cos(phi) * (69 + 13 * ramp(9, 16, age))
  const y = 93 + (heavy ? 101 : 89) * lift - 21 * ramp(11, 16, age)
  return belt.set(x, y, (heavy ? 27 : 21) * bell(0, 9, 17, age))
}

const caught = pose(
  [1, 76, 0, 5, 8, 2],
  [13, 7, 3],
  [2, 4, 0],
  [-21, 128, 44, -1, -0.97, 0.25, 12, 0.87],
  [25, 137, 37, 1, -1, 0.1, -11, 0.64],
  [-15, 0, 21, 0, -12, 0, -25],
  [17, 0, -20, 17, 28, 2, 38]
)
const vaulted = pose(
  [0, 61, 1, 1, 6, 0],
  [-10, 9, 3],
  [12, 7, 5],
  [-43, 109, -23, -1, -0.8, -0.4, 8, 1],
  [49, 110, 28, 0.98, -0.3, -0.48, 18, 0.89],
  [-19, 27, -49, 37, -12, -6, -19],
  [14, 2, -31, 17, 13, 6, 22]
)
const released = pose(
  [1, 48, 1, -4, -1, 6],
  [-8, -19, 8],
  [6, -12, 4],
  [-51, 73, 28, -1, -0.13, -0.55, 0, 0.92],
  [41, 98, -35, 0.92, -0.48, -0.5, 26, 1],
  [-17, 16, 43, -17, -8, -3, -12],
  [21, 4, 2, 21, 19, 8, 24]
)

export function carried(frame: Frame, age: number) {
  read(frame, caught, vaulted, ramp(0, 7, age))
  towards(frame, released, ramp(8, 16, age))
  const flight = bell(1, 10, 16, age)
  frame[6][2] += 48 * flight
  frame[6][1] += 27 * flight
  frame[3][2] -= 12 * flight
  // Accelerate into the turnover, then let the legs whip through after release.
  return 226 * (0.54 * clamp(age / 16) + 0.46 * ramp(2, 18, age))
}

// Both hands travel with the belt, wrapping on opposite sides. When the
// thrower pivots the elbows go round, never through, the ribs.
export function lift(frame: Frame, f: Fighter, age: number) {
  const body = f.id === 4 ? 1.11 : f.id === 5 ? 1.23 : 1
  const { x, y, z } = path(age, !!f.swing?.signature)
  const w = ramp(-2, 0, age) * (1 - ramp(12, 16, age))
  const turn = ramp(5, 15, age)
  const middle = bell(2, 8, 14, age)
  frame[0][1] -= middle * 5
  frame[0][2] = mix(frame[0][2], 13 * Math.cos(turn * Math.PI), w)
  frame[0][4] = mix(frame[0][4], 7 + 140 * turn, w)
  frame[1][0] = mix(frame[1][0], 24 - 26 * middle, w)
  frame[1][1] = mix(frame[1][1], 9 + 155 * turn, w)
  frame[2][0] = mix(frame[2][0], 12 - 29 * middle, w)
  frame[2][1] = mix(frame[2][1], 168 * ramp(4, 13, age), w)
  const a = frame[1][1] * rad
  for (const s of [-1, 1]) {
    const arm = frame[s < 0 ? 3 : 4]
    arm[0] = mix(arm[0], z / body + s * 18 * Math.cos(a), w)
    arm[1] = mix(arm[1], y / body - 10 - 4 * middle - s * 8, w)
    arm[2] = mix(arm[2], x / body - 7 * Math.cos(a) - s * 10 * Math.sin(a), w)
    arm[3] = mix(arm[3], s * Math.cos(a) - 0.38 * Math.sin(a), w)
    arm[4] = mix(arm[4], -0.68, w)
    arm[5] = mix(arm[5], -s * Math.sin(a) - 0.38 * Math.cos(a), w)
    arm[6] = mix(arm[6], -s * (13 + 12 * middle), w)
    arm[7] = mix(arm[7], 0.18 + 0.48 * ramp(11, 15, age), ramp(-2, 1, age))
  }
}

export function centre(body: Body, f: Fighter, by: Fighter, age: number, duel: boolean) {
  const k = 1 - ramp(12, 17, age)
  if (!k) return
  const u = duel ? 90 : 54
  const sin = duel ? 0.2 : 0.32
  const { x, y, z } = path(age, !!by.swing?.signature)
  const { root, pelvis } = body
  const dir = f.fall?.direction ?? by.dir
  const mesh = pelvis.parent!
  const target = joint.set(
    (by.x - 320) / u + dir * x * 0.01,
    y * 0.01,
    (by.y - (duel ? 319 : 269)) / (u * sin) + z * 0.01
  )
  target.sub(root.position).applyAxisAngle(up, -root.rotation.y).divide(root.scale).divide(mesh.scale)
  target.sub(belt.set(0, 14, 0).applyQuaternion(pelvis.quaternion))
  pelvis.position.lerp(target, k)
}
const up = new Vector3(0, 1, 0)
