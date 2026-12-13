import { PerspectiveCamera } from 'three'
import { clamp, dist, mix, obstacles, open, pt, turn, type Point } from './port'
import { destinations } from './street-rounds'
import type { Take } from './port-stage'

export type Mask = Point & { a: number; b: number; fixed?: boolean }

// A working installation, once unpacked, is part of the street. Include
// the rotated lamp housing, clinic case and the tip of the winch handle.
const bounds = [
  [0.38, 0.33],
  [0.4, 0.44],
  [0.43, 0.28],
  [0.47, 0.28],
]
export function installationMasks(fitted: number) {
  const fixtures: Mask[] = []
  for (const [id, locations] of destinations.entries()) {
    const q = locations[((fitted >>> (id * 2)) & 3) - 2]
    if (q) fixtures.push({ ...q, a: bounds[id][0], b: bounds[id][1], fixed: true })
  }
  return fixtures
}

// Slab test for the *whole* sightline. Sampling from only the camera end
// misses a thin post right next to a cheek. Distances are in metres.
function cuts(a: Point, b: Point, o: Mask, pad: number) {
  const x = b.x - a.x,
    z = b.z - a.z
  let lo = 0,
    hi = 1
  if (Math.abs(x) < 0.00001) {
    if (Math.abs(a.x - o.x) > o.a + pad) return false
  } else {
    const c = (o.x - a.x) / x,
      d = (o.a + pad) / Math.abs(x)
    lo = Math.max(lo, c - d)
    hi = Math.min(hi, c + d)
  }
  if (Math.abs(z) < 0.00001) {
    if (Math.abs(a.z - o.z) > o.b + pad) return false
  } else {
    const c = (o.z - a.z) / z,
      d = (o.b + pad) / Math.abs(z)
    lo = Math.max(lo, c - d)
    hi = Math.min(hi, c + d)
  }
  return lo <= hi
}

type Positions = {
  other: Point
  eye: Point
  side: number
  clearance: number
}
function stand(q: Point, x: number, z: number, step: number) {
  return pt(q.x + x * step, q.z + z * step)
}

// A mark is chosen once at the start of the exchange. If the player leans
// in from a distance, the two-shot starts at the end of that step. This
// is a performance mark only, never a move of the simulated player.
export function findMarks(a: Point, p: Point, yaw: number, extras: Mask[], aspect: number): Positions {
  const distance = dist(a, p)
  const base = distance > 0.08 ? Math.atan2(p.x - a.x, p.z - a.z) : yaw
  const depth = aspect < 0.83 ? 1.76 : 1.42
  const range = clamp(distance, 1.08, 1.21)
  const nearby = obstacles.filter((o) => Math.abs(o.x - a.x) < o.a + 4.4 && Math.abs(o.z - a.z) < o.b + 4.4)
  const soft: Mask[] = []
  for (const o of extras) {
    if (Math.abs(o.x - a.x) >= o.a + 4.4 || Math.abs(o.z - a.z) >= o.b + 4.4) continue
    // A migrated save can put a worker inside a newly placed item. Avoid
    // it where possible but never let that force the camera into concrete.
    if (o.fixed && (Math.abs(o.x - a.x) > o.a + 0.22 || Math.abs(o.z - a.z) > o.b + 0.22)) nearby.push(o)
    else soft.push(o)
  }
  let mark: Positions | undefined
  let cost = Infinity
  for (const add of [0, 0.38, -0.38, 0.8, -0.8, 1.42, -1.42, 2.14, -2.14, Math.PI]) {
    const x = Math.sin(base + add),
      z = Math.cos(base + add)
    if (Math.abs(add) * 2.8 > cost) break
    for (const step of [range, 1.01, 0.89]) {
      const other = stand(a, x, z, step)
      if (!open(other.x, other.z, true, 0.31) || nearby.some((o) => cuts(a, other, o, 0.18))) continue
      const price =
        Math.abs(add) * 2.8 + Math.abs(step - range) * 2.1 + (soft.some((o) => cuts(a, other, o, 0.19)) ? 3 : 0)
      if (price > cost) continue
      const centre = stand(a, x, z, step * 0.5)
      for (const side of [1, -1]) {
        for (const along of [-0.055, 0.16, -0.32, 0.37]) {
          for (const distance of [depth, 1.48, 1.19, 0.99, 0.73]) {
            const score =
              price + (side < 0 ? 0.29 : 0) + Math.abs(depth - distance) * 1.12 + Math.abs(along + 0.055) * 1.34
            if (score >= cost) continue
            const eye = stand(stand(centre, x, z, along), z * side, -x * side, distance)
            if (nearby.some((o) => cuts(a, eye, o, 0.19) || cuts(other, eye, o, 0.19))) continue
            let total = score
            for (const o of soft) if (cuts(a, eye, o, 0.21) || cuts(other, eye, o, 0.21)) total += 4.2
            if (total >= cost) continue
            // Keep the whole rail inside the safe cone, including the two
            // extreme positions used for a reaction and a reply.
            let clearance = 0
            for (const d of [0.29, 0.135]) {
              if ([...nearby, ...soft].every((o) => !cuts(a, eye, o, d + 0.21) && !cuts(other, eye, o, d + 0.21))) {
                clearance = d
                break
              }
            }
            mark = { other, eye, side, clearance }
            if (total < 0.001) return mark
            cost = total
          }
        }
      }
    }
  }
  // The footpaths leave room on at least one side. Guard also against a
  // restored save in a coincident or temporarily inaccessible position.
  if (!mark) {
    const x = Math.sin(base),
      z = Math.cos(base)
    const other = stand(a, x, z, 1.01)
    mark = { other, eye: stand(a, z, -x, 0.57), side: 1, clearance: 0 }
  }
  return mark
}

export function twoShot(camera: PerspectiveCamera, reduced: boolean) {
  const original = new PerspectiveCamera()
  let mark: Positions | undefined,
    id = -1,
    aspect = 0
  let age = 0,
    focus = 0,
    push = 0,
    shift = 0,
    readable = 0
  function reset() {
    if (!mark) return
    const ratio = camera.aspect
    camera.copy(original)
    camera.aspect = ratio
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    mark = undefined
    age = push = focus = shift = readable = 0
  }
  function prepare(q: Point, yaw: number, p: Point, take: Take, extras: () => Mask[]) {
    if (!mark || id !== take.street || Math.abs(aspect - camera.aspect) > 0.45) {
      if (!mark) original.copy(camera)
      id = take.street!
      aspect = camera.aspect
      readable = 0
      mark = findMarks(q, p, yaw, extras(), aspect)
    }
    return mark
  }
  function aim(q: Point, take: Take, residentEye: number, heroEye: number) {
    const { other, eye: source, clearance } = mark!
    const dt = clamp(take.dt, 0, 0.1)
    age += dt
    const compose = take.human ? 1 : -1
    const active = take.elapsed < take.duration
    // Reaction goes back to the listener as the speaker trails off. No
    // reverse cut, and a short rail tested against both ends of the shot.
    const bias = compose * (active ? 1 : -0.61)
    focus = mix(focus, reduced ? 0 : bias * 0.035, 1 - Math.exp(-dt * 3.1))
    shift = mix(shift, reduced ? 0 : -bias * clearance, 1 - Math.exp(-dt * 2.7))
    push = mix(push, reduced ? 0 : active ? 0.046 : 0.015, 1 - Math.exp(-dt * 1.73))
    const gap = dist(q, other)
    const eye = stand(source, (other.x - q.x) / gap, (other.z - q.z) / gap, shift)
    const bearing = (p: Point) => Math.atan2(p.x - eye.x, p.z - eye.z)
    const a = bearing(q),
      b = bearing(other)
    const axis = turn(a, b, 0.5 + focus)
    const cosine = Math.cos(axis),
      sine = Math.sin(axis)
    const plane = (p: Point) => (p.x - eye.x) * sine + (p.z - eye.z) * cosine
    const front = Math.max(0.31, Math.min(plane(q), plane(other)))
    const depth = (plane(q) + plane(other)) * 0.5
    const span = 2 * Math.tan(Math.abs(turn(a, b, 1) - a) * 0.5) * depth
    const high = Math.max(residentEye, heroEye)
    const low = Math.min(residentEye, heroEye)
    const average = (residentEye + heroEye) * 0.5
    const clearHeight = clamp(1 - take.bottom, 0.39, 0.86)
    readable = !readable || reduced ? clearHeight : mix(readable, clearHeight, 1 - Math.exp(-dt * 8))
    const width = span + (0.61 * depth) / front
    const windowHeight = Math.max(width / camera.aspect, (0.796 + high - low) / readable)
    const height = windowHeight * (1 - push)
    const drift = reduced ? 0 : Math.sin(0.86 * age) * 0.008
    const line = average + 0.018 + drift
    camera.position.set(eye.x, line, eye.z)
    camera.lookAt(eye.x + depth * sine, average, eye.z + depth * cosine)
    // Shift the film gate instead of tilting down. The heights of the heads
    // and the line of eye contact survive subtitle wrapping and phone rotation.
    const horizontal = 1000 * camera.aspect
    const eyeLine = Math.max(((high - average + 0.275) * depth) / (height * front), 0.326 * readable)
    camera.fov = (Math.atan2(height * 0.5, depth) * 360) / Math.PI
    camera.setViewOffset(horizontal, 1000, 0, (0.5 - eyeLine) * 1000, horizontal, 1000)
    camera.updateMatrixWorld()
    return Math.max(dist(eye, q), dist(eye, other)) + 0.39
  }
  return { reset, prepare, aim }
}
