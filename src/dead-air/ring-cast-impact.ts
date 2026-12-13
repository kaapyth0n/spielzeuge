import { bell, pose, ramp, read, towards, empty, type Frame } from './actors-pose'
import { sample } from './actors-moves'
import type { Fighter } from './street-fight'
import { tossedBy, type Cue } from './ring-cast-moves'

// Each exit starts at a different point of contact. Wrists lag behind the
// shoulders, heels overtake the hips and the neck tucks before the mat.
const arch = pose(
  [5, 83, -1, -11, 11, 3],
  [-31, 20, 7],
  [-48, 8, 16],
  [-37, 117, 43, -0.93, -0.62, -0.51, 14, 0.86],
  [41, 132, 22, 0.86, -0.52, -0.72, -17, 0.57],
  [-15, 4, 36, -8, -21, -8, -26],
  [22, 1, -17, 13, 48, 3, 44]
)
const fold = pose(
  [5, 65, -3, 14, 16, 6],
  [24, 31, 11],
  [31, 6, 9],
  [-34, 73, 39, -0.91, -0.77, -0.32, 21, 0.79],
  [30, 84, 38, 0.68, -0.52, -0.67, 11, 0.58],
  [-16, 2, 23, -3, -5, -3, -31],
  [17, 0, -33, 34, 32, 8, 43]
)
const cut = pose(
  [-4, 68, 1, -3, 13, -8],
  [-14, -16, -7],
  [-9, -23, -1],
  [-53, 89, -10, -1, -0.7, 0.16, -14, 0.95],
  [63, 115, 31, 0.81, -0.55, 0.03, 31, 0.74],
  [-12, 9, 47, -18, -8, -8, -16],
  [18, 33, 66, -31, 30, 18, 41]
)
const lifted = pose(
  [1, 63, -3, -24, -12, 7],
  [-47, -23, 14],
  [-57, -10, 24],
  [-51, 68, 4, -0.78, -0.56, -0.63, 19, 0.83],
  [51, 96, 39, 0.91, -0.74, -0.43, 27, 0.91],
  [-17, 12, 47, -13, -13, -6, -21],
  [18, 6, 5, 21, 24, 16, 32]
)
const falling = pose(
  [0, 41, 0, -62, -6, 9],
  [-75, -8, 8],
  [-61, 9, 24],
  [-53, 36, -17, -0.91, -0.61, -0.58, 4, 0.79],
  [43, 73, 0, 0.92, -0.49, -0.41, 31, 0.89],
  [-26, 23, 63, -38, -19, -7, -37],
  [21, 38, 61, -29, 34, 19, 28]
)
const shoulders = pose(
  [2, 17, 1, -81, -3, 4],
  [-89, 1, 1],
  [-76, -12, 19],
  [-55, 9, -22, -0.95, 0.11, -0.93, 19, 0.94],
  [51, 11, -8, 0.85, 0.11, -0.52, -29, 0.83],
  [-18, 9, 73, -62, -17, -18, -31],
  [27, 22, 63, -57, 19, 8, 34]
)
const supine = pose(
  [1, 16, -2, -85, 1, 2],
  [-90, 3, 1],
  [-84, -11, 24],
  [-57, 8, -33, -0.91, 0.07, -0.71, 19, 0.95],
  [45, 9, -9, 0.98, 0.12, -0.44, -17, 0.62],
  [-19, 1, 76, -65, -14, -23, -29],
  [24, 1, 70, -66, 21, 21, 31]
)
const raised = empty()

export function collapse(out: Frame, f: Fighter, cue: Cue) {
  const d = f.fall
  const age = f.death
  const duration = d?.duration ?? 19
  const p = age / duration
  const type = d?.kind
  const rolled = type === 'throw'
  const first = type === 'sweep' ? cut : type === 'pulse' || type === 'stagger' ? fold : arch
  const second = type === 'sweep' ? falling : lifted
  read(out, first, second, ramp(0.07, 0.53, p))
  towards(out, falling, ramp(0.43, 0.84, p))
  towards(out, shoulders, ramp(0.71, 1, p))
  let flat = ramp(0.23, 0.82, p)
  if (rolled && age < duration) {
    const uncoil = ramp(11, duration, age)
    const spin = tossedBy(raised, age)
    towards(out, raised, 1 - uncoil)
    cue.spin = spin + (360 - spin) * uncoil
    flat *= uncoil
  }
  if (age >= duration) {
    const t = age - duration
    const recoil = bell(0, 3.8, 11, t)
    const rest = ramp(1, 14, t)
    towards(out, supine, rest)
    // The Warden and Ruslan have a rigid pack. It props their ribs
    // above their belt while the neck continues onto the mat.
    const pack = f.id === 1 ? 10 : f.id === 4 ? 8 : f.id === 5 ? 4 : 0
    out[0][1] += pack
    out[1][0] -= pack * 0.94
    out[2][0] -= pack * 0.51
    out[3][1] += 4
    out[4][1] += 5
    // Compress first, then let the chest and the unsupported heel rebound
    // later than the pelvis. Keep weight in the arm on the mat.
    out[0][1] += recoil * 1.6
    out[1][0] += recoil * 4.1
    out[2][0] += 7 * bell(1, 5, 13, t)
    out[4][1] += recoil * 10
    out[6][1] += recoil * 11
    out[5][1] += 6 * bell(2, 7, 15, t)
    const side = (f.id + f.index) % 3
    if (side === 1 || type === 'sweep') {
      out[6][2] -= 24 * rest
      out[6][0] += 14 * rest
      out[6][3] += 38 * rest
      out[2][2] -= 41 * rest
      out[3][2] += 18 * rest
    } else if (side === 2 || type === 'knockback') {
      out[5][2] -= 13 * rest
      out[3][2] -= 25 * rest
      out[4][0] -= 11 * rest
      out[4][2] += 14 * rest
      out[2][2] += 11 * rest
    }
    const breath = Math.sin(0.081 * t + f.id)
    out[0][1] += 0.44 * breath * rest
    out[1][0] += 0.78 * breath * rest
    out[4][7] += 0.095 * breath * rest
    if (f.stand > 0) {
      const revive = ramp(0, 39, f.stand)
      const lift = sample(raised, f.id, { move: 'down', progress: 0.526 + 0.444 * revive, dt: 0 }, 0)
      towards(out, raised, ramp(0, 0.29, revive))
      flat = lift
    }
  }
  return flat
}
