import { bell, clamp, empty, pose, rad, ramp, read, towards, type Frame } from './actors-pose'
import type { ActionMotion } from './actors-fighting'

// Key poses of the body at release, contact and recovery. The in-between
// poses run on the simulation timeline: a hit freeze also freezes the arc.
// Boot positions of the supporting leg are shared by all grounded poses.
const ready = pose(
  [0, 86, 0, 2, 16, -2],
  [9, 27, -4],
  [2, 4, 0],
  [-11, 137, 40, -0.48, -1, 0.18, 12, 0],
  [12, 141, 25, 0.66, -1, -0.38, -14, 0],
  [-16, 0, 18, 0, -12, 0, -19],
  [16, 0, -20, 0, 41, 0, 41]
)
const rush = pose(
  [-4, 80, 2, 8, 26, -6],
  [19, 41, -8],
  [6, 9, 3],
  [-15, 112, 53, -0.71, -1, 0.4, 27, 0.74],
  [27, 123, 1, 0.97, -1, -0.58, -21, 0],
  [-17, 0, 21, 0, -9, 0, -31],
  [19, 0, -26, 13, 35, 0, 42]
)
const wall = pose(
  [1, 82, -1, 1, 6, 0],
  [5, 11, 0],
  [4, 2, 0],
  [13, 132, 34, -1, -0.4, 0.48, -15, 0],
  [-13, 110, 33, 1, -0.7, 0.61, 20, 0],
  [-19, 0, 16, 0, -17, 0, -26],
  [19, 0, -20, 0, 31, 0, 41]
)
const monk = pose(
  [1, 86, 0, 1, 23, 1],
  [5, 29, -1],
  [5, 5, 0],
  [-13, 135, 47, -0.28, -1, -0.1, 17, 1],
  [2, 133, 26, 0.76, -1, 0.29, -39, 0.86],
  [-16, 0, 18, 0, -14, 0, -23],
  [16, 0, -20, 0, 41, 0, 41]
)
const guard = pose(
  [2, 78, -3, 6, 12, 5],
  [19, 19, 8],
  [14, 2, -1],
  [-3, 143, 39, -0.61, -1, 0.27, 12, 0],
  [6, 137, 33, 0.52, -1, 0.26, -21, 0],
  [-16, 0, 18, 0, -12, 0, -22],
  [16, 0, -20, 4, 41, 0, 44]
)
const iron = pose(
  [1, 77, -5, 2, 4, 0],
  [11, 8, 0],
  [11, 1, 0],
  [9, 133, 40, -1, -0.86, 0.43, 11, 0],
  [-10, 135, 29, 1, -0.94, 0.52, -9, 0],
  [-19, 0, 16, 0, -17, 0, -29],
  [19, 0, -20, 0, 31, 0, 42]
)
const deflect = pose(
  [6, 82, 2, 4, 29, -6],
  [13, 43, -9],
  [6, 8, 4],
  [-37, 147, 50, -0.54, -1, 0.78, 27, 0.56],
  [6, 117, 25, 0.42, -0.49, -1, -12, 0],
  [-16, 0, 18, 0, -12, 0, -20],
  [16, 0, -20, 12, 35, 0, 43]
)
const brace = pose(
  [-7, 78, -5, 3, -4, -1],
  [11, -6, -2],
  [7, -2, -3],
  [-5, 126, 37, -0.7, -1, 0.31, 11, 0],
  [3, 136, 35, 0.61, -1, 0.42, -23, 0],
  [-16, 0, 18, 0, -12, 0, -20],
  [16, 0, -20, 2, 41, 0, 43]
)
const jabPrep = pose(
  [3, 82, -6, 3, 7, -4],
  [11, 10, -8],
  [6, 2, -5],
  [-15, 126, 23, -0.76, -1, -0.48, -3, 0],
  [7, 135, 36, 0.36, -1, -0.48, -29, 0],
  [-16, 0, 18, 0, -12, 0, -19],
  [16, 0, -20, 0, 41, 0, 44]
)
const jab = pose(
  [-5, 83, 12, 4, 34, -5],
  [18, 57, -5],
  [6, 8, 6],
  [1, 138, 103, -0.78, -1, 0.22, -52, 0],
  [14, 133, 28, 0.86, -1, -0.46, -3, 0],
  [-16, 0, 18, 0, -12, 0, -14],
  [16, 0, -20, 26, 30, 0, 29]
)
const cock = pose(
  [6, 77, -9, 1, 32, -7],
  [12, 51, -11],
  [8, 11, 4],
  [-8, 134, 54, -0.54, -1, 0.08, 17, 0.24],
  [28, 114, -7, 0.99, -0.67, -0.77, 14, 0],
  [-16, 0, 18, 0, -12, 0, -17],
  [16, 0, -20, 2, 41, 0, 45]
)
const cross = pose(
  [-9, 81, 18, 8, -35, 7],
  [20, -59, 6],
  [9, -7, -5],
  [-21, 124, 27, -0.78, -1, -0.44, -17, 0],
  [-4, 141, 113, 0.93, -0.62, 0.08, 74, 0],
  [-16, 0, 18, 0, -12, 0, -22],
  [16, 0, -20, 46, -15, 0, 8]
)
const follow = pose(
  [-12, 77, 16, 8, -48, 7],
  [23, -74, 9],
  [8, -13, -6],
  [-23, 119, 24, -0.69, -1, -0.54, 16, 0],
  [-33, 131, 84, 0.95, -0.31, 0.53, 54, 0],
  [-16, 0, 18, 0, -12, 0, -32],
  [16, 0, -20, 42, -19, 0, 6]
)
const gather = pose(
  [8, 72, -12, 6, 43, -6],
  [20, 65, -13],
  [9, 15, 7],
  [-6, 124, 61, -0.3, -1, 0.47, 19, 0.74],
  [57, 139, -26, 0.92, -0.41, -0.8, 21, 0],
  [-16, 0, 18, 0, -12, 0, -26],
  [16, 0, -20, 7, 48, 0, 52]
)
const hook = pose(
  [3, 78, -2, 4, 20, -7],
  [9, 28, -7],
  [5, 5, 2],
  [-19, 118, 36, -0.5, -1, 0.1, 3, 0.12],
  [71, 149, 42, 1, -0.26, -0.59, 39, 0],
  [-16, 0, 18, 0, -12, 0, -17],
  [16, 0, -20, 18, 29, 0, 34]
)
const heavy = pose(
  [-9, 77, 16, 7, -44, 7],
  [26, -57, 8],
  [13, -11, 0],
  [-38, 102, 17, -1, -0.62, -0.3, 1, 0.14],
  [4, 122, 104, 1, 0.12, 0.02, 83, 0],
  [-16, 0, 18, 0, -12, 0, -30],
  [16, 0, -20, 49, -29, 0, 9]
)
const finish = pose(
  [-13, 70, 19, 11, -66, 12],
  [39, -86, 17],
  [16, -26, -4],
  [-53, 94, 5, -0.87, -0.57, -1, 3, 0.07],
  [-72, 91, 61, 0.38, -0.13, 1, 42, 0],
  [-16, 0, 18, 0, -21, 0, -36],
  [16, 0, -20, 53, -49, 0, -17]
)
const chamber = pose(
  [-10, 81, 2, -2, 22, -4],
  [2, 44, -6],
  [4, 7, 4],
  [-14, 130, 45, -0.66, -1, 0.1, 19, 0],
  [21, 139, 23, 0.91, -1, 0.34, -7, 0],
  [-16, 0, 18, 0, -26, 0, -31],
  [24, 34, 11, 50, 24, -18, 36]
)
const arc = pose(
  [-12, 87, 9, -7, -13, 7],
  [-13, 17, 9],
  [2, -1, -3],
  [-15, 149, 31, -0.62, -1, 0.1, 32, 0.23],
  [35, 119, -4, 1, -1, 0.21, 3, 0],
  [-16, 0, 18, 0, -46, 0, -53],
  [61, 67, 43, 12, 28, -36, 43]
)
const kick = pose(
  [-10, 89, 20, -9, -56, 13],
  [-24, -37, 18],
  [3, -7, 0],
  [-17, 146, 21, -0.51, -1, -0.21, 6, 0.1],
  [43, 90, -17, 1, -0.58, -0.06, 22, 0.58],
  [-16, 0, 18, 0, -82, 0, -66],
  [1, 105, 107, 9, -13, -81, 35]
)
const cutoff = pose(
  [-13, 84, 21, -7, -74, 11],
  [-17, -57, 21],
  [4, -12, 0],
  [-21, 134, 25, -0.68, -1, 0.14, 4, 0],
  [41, 91, 16, 1, -0.34, -0.16, 19, 0.38],
  [-16, 0, 18, 0, -87, 0, -73],
  [-46, 83, 99, 5, -43, -78, 9]
)
const lifted = pose(
  [-9, 82, 12, -2, -27, 4],
  [-7, -23, 8],
  [4, -6, -1],
  [-16, 134, 29, -0.74, -1, 0.15, 9, 0],
  [18, 126, 39, 0.63, -1, 0.46, 13, 0],
  [-16, 0, 18, 0, -38, 0, -42],
  [12, 45, 33, 47, 6, -13, 28]
)

const spring = pose(
  [1, 87, 3, 7, -14, 3],
  [15, -24, 5],
  [0, -4, 3],
  [-19, 93, -27, -1, -0.65, -0.84, 16, 0.47],
  [14, 121, 42, 1, -1, 0.31, -8, 0.42],
  [-9, 12, 16, 30, 0, -7, -6],
  [9, 1, -25, 38, 12, 6, 12]
)
const launch = pose(
  [1, 90, -1, 4, 11, -5],
  [19, -27, 4],
  [-7, -5, -5],
  [-26, 103, -33, -0.74, -0.29, -1, -14, 0.66],
  [9, 168, 38, 0.68, -1, 0.59, -21, 0.22],
  [-13, 28, 21, 54, -9, -9, -24],
  [13, 13, -44, 52, 15, 5, 18]
)
const flight = pose(
  [2, 91, 1, 4, 13, -6],
  [22, -18, 2],
  [5, -3, -5],
  [-42, 106, -28, -1, -0.67, -0.5, -31, 0.82],
  [17, 161, 53, 0.78, -1, 0.52, -13, 0.25],
  [-18, 52, 28, 35, -8, -12, -29],
  [16, 34, -58, 67, 12, 8, 23]
)
const apex = pose(
  [-1, 90, 1, 3, 7, 3],
  [11, -6, -7],
  [3, 0, 4],
  [-58, 150, 13, -0.94, -1, -0.61, 21, 0.98],
  [44, 171, 29, 0.92, -1, 0.36, -44, 0.73],
  [-24, 43, 1, 36, -21, -14, -44],
  [21, 25, -36, 56, 17, 11, 35]
)
const spread = pose(
  [0, 88, 0, 3, -3, -2],
  [14, 14, -4],
  [17, 7, 3],
  [-63, 125, -6, -0.87, -1, 0.27, -22, 0.94],
  [49, 142, -22, 1, -1, -0.3, 22, 0.93],
  [-13, 16, 34, -6, -11, -7, -19],
  [17, 23, -45, 49, 12, 4, 24]
)
const falling = pose(
  [0, 89, 0, 4, -9, 0],
  [19, 12, 4],
  [12, 2, -3],
  [-46, 109, -16, -1, -0.77, -0.32, -14, 1],
  [39, 119, -16, 1, -0.86, -0.25, 4, 0.93],
  [-14, 0, 19, -9, -9, 0, -14],
  [14, 5, -22, 26, 12, 2, 27]
)
const crouch = pose(
  [-6, 54, 0, 13, -14, -7],
  [54, 8, 13],
  [25, 3, 6],
  [-24, 24, 57, -1, -0.54, -0.05, -5, 0.93],
  [38, 88, -8, 1, 0.54, -0.88, 23, 0.61],
  [-14, 0, 24, 0, -9, 0, -23],
  [17, 0, -32, 41, 21, 0, 35]
)
const returnToRun = pose(
  [0, 86, 0, 5, -4, 0],
  [14, 13, 2],
  [3, 0, 0],
  [-18, 89, 6, -1, -1, -0.15, 12, 0.54],
  [22, 104, 31, 1, -1, 0.03, -16, 0.53],
  [-12, 0, 16, 0, -8, 0, -11],
  [14, 0, -16, 5, 17, 0, 22]
)
const sidestep = pose(
  [-9, 59, 2, 11, 19, 19],
  [38, 44, 28],
  [12, 7, 18],
  [-5, 93, 33, -0.77, -1, 0.22, -1, 0.55],
  [44, 77, -26, 1, -0.86, -0.32, 22, 0.91],
  [-34, 8, 19, 1, -25, 0, -43],
  [41, 6, -34, 41, 27, 6, 42]
)
const dive = pose(
  [2, 69, 2, 19, -6, 3],
  [57, 13, 2],
  [14, 2, -1],
  [-33, 85, -11, -0.8, -1, -0.31, 23, 0.89],
  [27, 90, -20, 0.83, -1, -0.62, -11, 0.86],
  [-17, 14, 18, 11, -11, -7, -28],
  [12, 0, -52, 47, 8, 3, 12]
)
const impact = pose(
  [3, 79, -8, -9, -9, 8],
  [-29, -22, 13],
  [-38, -15, 14],
  [-52, 112, 19, -0.87, -1, -0.34, 6, 0.77],
  [46, 123, 29, 1, -1, -0.22, -9, 0.76],
  [-16, 0, 18, 0, -12, 0, -19],
  [16, 0, -20, 0, 41, 0, 41]
)
const stagger = pose(
  [6, 70, -12, 7, 9, 4],
  [41, 29, -11],
  [54, 9, -19],
  [7, 98, 36, -1, -0.34, -0.25, -22, 0.38],
  [28, 81, 2, 1, -0.51, -0.24, 21, 0.69],
  [-19, 0, 13, 0, -17, 0, -27],
  [19, 0, -31, 5, 39, 0, 47]
)
const crash = pose(
  [5, 58, -4, -31, 5, 14],
  [-56, 7, 13],
  [-61, 13, 14],
  [-43, 83, -54, -0.7, -1, 0.12, 16, 0.84],
  [54, 74, -27, 0.67, -1, -0.24, -3, 0.88],
  [-17, 20, 52, -7, -14, -1, -6],
  [16, 4, 19, -33, 17, 8, 19]
)
const prone = pose(
  [2, 16, -3, -82, 1, 3],
  [-92, 4, 1],
  [-83, 3, 26],
  [-54, 8, -25, -0.81, -0.44, -0.48, 1, 0.85],
  [46, 7, -3, 0.94, -0.39, -0.48, 4, 0.59],
  [-21, 2, 77, -62, -6, -21, -7],
  [23, 1, 74, -63, 12, 21, 29]
)
const recoil = pose(
  [0, 18, -6, -78, 6, 2],
  [-84, 10, -2],
  [-62, 10, 19],
  [-54, 17, -21, -0.81, -0.41, -0.33, 1, 0.97],
  [46, 12, -13, 0.94, -0.43, -0.29, -9, 0.91],
  [-24, 12, 71, -58, -17, -25, -23],
  [24, 19, 63, -55, 19, 21, 27]
)
const sit = pose(
  [2, 18, -8, -32, 7, 6],
  [-29, 3, -4],
  [2, 5, -13],
  [-28, 13, -37, -1, -0.53, 0.1, 4, 1],
  [25, 11, 22, 1, -0.71, 0.1, 3, 0.92],
  [-21, 0, 58, -22, -9, 0, -18],
  [21, 0, 26, 0, 24, 0, 32]
)
const kneel = pose(
  [4, 34, -7, 19, 8, -11],
  [46, 17, -16],
  [29, 7, -4],
  [-22, 25, 48, -1, -0.34, 0.14, -14, 0.83],
  [30, 11, 18, 1, -0.39, 0.14, 3, 1],
  [-17, 0, 26, 0, -6, 0, -17],
  [27, 1, -23, 59, 47, 0, 62]
)

const spin = empty()
function sweep(out: Frame, base: Frame, pre: number, post: number) {
  // One continuous rotation on the support leg. Drive the free heel along
  // a low arc instead of interpolating through the middle of the body.
  const wind = pre < 1 ? ramp(0.29, 1, pre) : 1
  const turn = pre < 1 ? 2.45 * (1 - wind) : -3.83 * ramp(0, 0.657, post)
  const c = Math.cos(turn),
    s = Math.sin(turn)
  const h = bell(0.57, 0.98, 1.58, pre + post)
  read(spin, kneel)
  const p = spin[0]
  p[0] = -9
  p[1] = 36 - 7 * h
  p[2] = 9
  p[3] = 9
  p[4] = turn / rad - 63
  p[5] = 12
  const rib = spin[1]
  rib[0] = 27 + 10 * h
  rib[1] = turn / rad - 51
  rib[2] = 20
  const face = spin[2]
  face[0] = 15
  face[1] = turn / rad - 17
  face[2] = 11
  spin[3][0] = -13 - 43 * c - 19 * s
  spin[3][1] = 22
  spin[3][2] = 16 + 43 * s - 19 * c
  spin[4][0] = -6 + 43 * c + 18 * s
  spin[4][1] = 79
  spin[4][2] = 11 - 43 * s + 18 * c
  spin[5][0] = -17
  spin[5][2] = 10
  spin[5][4] = turn / rad - 31
  spin[5][6] = turn / rad - 54
  const sole = spin[6]
  sole[0] = -9 + 86 * s
  sole[1] = 6 + 3 * h
  sole[2] = 9 + 86 * c
  sole[3] = -8
  sole[4] = turn / rad + 3
  sole[5] = -69
  sole[6] = turn / rad + 19
  read(out, base, spin, ramp(0, 0.42, pre))
  if (post > 0.65) {
    // Retain the completed turn while easing back up to the guard.
    const blend = ramp(0.65, 1, post)
    towards(out, base, blend)
    out[0][4] -= 360 * blend
    out[1][1] -= 360 * blend
    out[2][1] -= 360 * blend
    for (const leg of [out[5], out[6]]) {
      leg[4] -= 360 * blend
      leg[6] -= 360 * blend
    }
  }
}

export function contactOf(v: ActionMotion) {
  return clamp(v.impact ?? (v.move === 'jab' ? 0.42 : v.move === 'heavy' ? 0.65 : 0.52), 0.08, 0.94)
}
export function sample(out: Frame, id: number, v: ActionMotion, now: number, release = 0) {
  const base = id === 3 ? rush : id === 4 ? wall : id === 5 ? monk : ready
  const t = clamp(v.progress),
    at = contactOf(v)
  const pre = clamp(t / at),
    post = clamp((t - at) / (1 - at))
  const breath = Math.sin(now * 3.58 + id * 0.682)
  const run = ramp(0.72, 4.21, v.speed ?? 0)
  let flat = 0
  read(out, base)
  switch (v.move) {
    case 'jab':
      towards(out, jabPrep, ramp(0, 0.47, pre))
      towards(out, jab, ramp(0.36, 0.965, pre))
      towards(out, base, ramp(0.18, 0.95, post))
      break
    case 'cross':
      towards(out, cock, ramp(0, 0.46, pre))
      towards(out, cross, ramp(0.42, 0.98, pre))
      towards(out, follow, ramp(0.02, 0.31, post))
      towards(out, base, ramp(0.3, 0.96, post))
      break
    case 'kick':
      towards(out, chamber, ramp(0, 0.48, pre))
      towards(out, arc, ramp(0.4, 0.759, pre))
      towards(out, kick, ramp(0.69, 0.98, pre))
      towards(out, cutoff, ramp(0, 0.26, post))
      towards(out, lifted, ramp(0.24, 0.57, post))
      towards(out, base, ramp(0.53, 0.98, post))
      break
    case 'heavy':
      // Releasing a held strike should continue from the drawn-back hand.
      // Only a quick tap needs a preparatory backswing.
      towards(out, gather, Math.max(ramp(0, 0.62, release), ramp(0, 0.48, pre)))
      towards(out, hook, ramp(0.59 - 0.34 * ramp(0.13, 0.74, release), 0.86, pre))
      towards(out, heavy, ramp(0.81, 0.985, pre))
      towards(out, finish, ramp(0, 0.37, post))
      towards(out, base, ramp(0.37, 0.99, post))
      break
    case 'wind':
    case 'charge':
      towards(out, gather, ramp(0, 0.62, t))
      out[4][1] += breath * 3
      out[1][2] -= t * 1.6
      break
    case 'sweep':
      sweep(out, base, pre, post)
      break
    case 'guard':
      read(out, id === 4 ? iron : guard)
      out[0][1] += 1.12 * breath
      out[1][1] += 2 * breath
      break
    case 'parry':
      read(out, brace, deflect, ramp(0, 0.36, t))
      towards(out, base, ramp(0.56, 1, t))
      break
    case 'jump': {
      const k = clamp(v.vy === undefined ? t : 0.5 - v.vy / 17.6)
      read(out, spring, launch, ramp(0.015, 0.237, k))
      towards(out, apex, ramp(0.17, 0.48, k))
      towards(out, flight, ramp(0.19, 0.42, k) * run)
      towards(out, spread, ramp(0.49, 0.812, k))
      towards(out, falling, ramp(0.76, 0.985, k))
      const fall = clamp((-(v.vy ?? 0) - 8.8) * 0.16)
      out[3][1] += fall * 41
      out[4][1] += fall * 38
      break
    }
    case 'land':
      read(out, falling, crouch, ramp(0, 0.36, t))
      towards(out, returnToRun, ramp(0.38, 1, t))
      break
    case 'dash':
    case 'dodge': {
      const strafe = Math.abs(v.strafe ?? 0)
      towards(out, dive, ramp(0, 0.29, t))
      towards(out, sidestep, strafe * ramp(0, 0.3, t))
      if (id === 3 && v.move === 'dash') {
        // The flanker coils before he actually moves. Carry the shoulder
        // through contact instead of turning a stationary tell into a run.
        const release = ramp(at - 0.15, at - 0.059, t)
        read(out, guard, crouch, ramp(0, at - 0.175, t))
        towards(out, dive, release)
        out[3][0] -= 13 * release
        out[3][1] += 16 * release
        out[3][2] += 48 * release
        out[5][1] += 5 * release
        out[6][1] += 8 * release
        towards(out, base, ramp(at + 0.12, 0.93, t))
      } else towards(out, base, ramp(0.58, 1, t))
      break
    }
    case 'hurt':
      read(out, impact, stagger, ramp(0.2, 0.62, t))
      towards(out, base, ramp(0.54, 1, t))
      break
    case 'stun':
      read(out, stagger)
      out[1][2] += 8 * breath
      out[2][1] += 14 * Math.sin(5.1 * now)
      out[2][2] += 10 * Math.sin(3.2 * now)
      out[4][1] += 4 * breath
      break
    case 'down': {
      const clock = v.ko ? t * 0.526 : t
      read(out, impact, crash, ramp(0.03, 0.16, clock))
      towards(out, prone, ramp(0.135, 0.288, clock))
      towards(out, recoil, bell(0.284, 0.347, 0.45, clock))
      towards(out, sit, ramp(0.526, 0.69, clock))
      towards(out, kneel, ramp(0.68, 0.81, clock))
      towards(out, base, ramp(0.8, 1, clock))
      flat = ramp(0.04, 0.24, clock) * (1 - ramp(0.62, 0.85, clock))
      break
    }
    default:
      out[0][1] += 1.12 * breath
      out[1][2] += 1.28 * Math.sin(now * 2.6)
      out[2][0] += 0.78 * breath
      out[3][1] += 1.73 * breath
      out[4][1] -= 1.44 * breath
      out[3][2] += 2 * Math.cos(now * 3.71)
      out[4][2] += 0.79 * breath
      break
  }
  if (v.air && (v.move === 'kick' || v.move === 'heavy')) {
    // A diagonal aerial kick tucks the free leg. The descending smash
    // travels from above the head and leads into the same landing pose.
    const tuck = out[5]
    tuck[0] = -16
    tuck[1] = 27
    tuck[2] = -35
    tuck[3] = 43
    tuck[4] = -13
    tuck[6] = -26
    if (v.move === 'kick') {
      const lower = ramp(0.57, 0.98, pre) * (1 - ramp(0.14, 0.66, post))
      out[6][1] -= 61 * lower
      out[0][3] += 9 * lower
      out[1][0] += 18 * lower
      out[2][0] += 29 * lower
    } else {
      out[6][1] += 22
      out[6][2] -= 18
      out[6][3] += 24
      out[4][1] += 45 * bell(0.13, 0.74, 1, pre)
      out[1][0] += 18 * ramp(0.68, 1, pre)
      out[2][0] += 19
    }
  }
  return flat
}
