import { bell, clamp, empty, mix, pose, ramp, read, towards, type Frame } from './actors-pose'
import { sample } from './actors-moves'
import type { Fighter } from './street-fight'

// Centimetres in fighter space. Front hand, rear hand, planted foot and
// travelling foot are authored separately. Reflection happens at the IK pass.
const vega = pose(
  [-3, 81, 1, 3, 26, -4],
  [9, 39, -6],
  [-3, 11, 4],
  [-12, 127, 53, -0.96, -1, 0.19, 11, 0.81],
  [24, 123, 25, 0.75, -1, -0.38, -23, 0],
  [-14, 0, 27, 0, -13, 0, -22],
  [17, 0, -28, 3, 49, 0, 48]
)
const ruslan = pose(
  [4, 78, 3, 7, 9, 3],
  [16, 21, 5],
  [3, 12, -5],
  [-19, 127, 45, -0.75, -1, -0.39, 8, 0],
  [15, 117, 33, 0.93, -1, -0.31, -22, 0],
  [-19, 0, 23, 0, -18, 0, -26],
  [19, 0, -25, 0, 37, 0, 39]
)
const kira = pose(
  [8, 83, -4, 1, 34, 2],
  [-2, 53, 4],
  [-4, 12, -4],
  [-21, 146, 33, -1, -0.48, 0.93, 61, 0.64],
  [37, 112, -8, 1, -1, 0.45, -41, 0.4],
  [-15, 0, 35, 19, -9, 0, -17],
  [20, 0, -18, 0, 64, 0, 64]
)
const stances = [vega, ruslan, kira]
export function stance(out: Frame, f: Fighter, t: number) {
  const n = f.id
  if (n >= 3) sample(out, n, { move: 'ready', progress: 0, dt: 0 }, t / 60)
  else read(out, stances[n])
  const time = t * [0.149, 0.113, 0.163, 0.182, 0.087, 0.102][n] + n * 2.17 + f.index * 0.72
  const bounce = Math.sin(time)
  const weave = Math.cos(time * 0.48)
  const weight = n === 4 ? 0.44 : n === 2 ? 1.26 : n === 1 ? 0.79 : 1
  out[0][1] += weight * (2.45 * bounce - 1.6)
  out[0][2] += weight * 3.1 * weave
  out[0][0] += weight * 1.7 * weave
  out[1][1] += weight * 4.3 * weave
  out[1][0] += weight * 1.97 * bounce
  out[1][2] += weight * 2.8 * weave
  out[2][0] -= bounce * 1.75
  out[2][1] -= Math.sin(time * 0.6) * 3
  out[3][2] += weight * (weave * 4.1 + Math.cos(time - 0.45) * 2)
  out[3][1] += weight * 4.6 * bounce
  out[4][1] += weight * 2.6 * Math.sin(time + 0.94)
  out[4][2] -= weight * 2.8 * weave
  if (n === 2) {
    out[5][3] += bounce * 9
    out[3][7] += 0.26 * weave
    out[4][2] += 9 * Math.cos(time * 0.5)
  }
  if (n === 5 && f.fury) {
    out[0][1] -= 6
    out[1][0] += 13
    out[3][0] -= 14
    out[4][0] += 16
    out[4][1] -= 7
  }
}
const coil = pose(
  [4, 62, -8, 12, 34, -8],
  [27, 58, -14],
  [17, 12, 4],
  [-21, 127, 41, -0.52, -1, -0.12, 12, 0.14],
  [22, 76, -2, 1, -0.51, -0.89, 37, 0],
  [-17, 0, 26, 0, -18, 0, -29],
  [19, 0, -28, 8, 51, 0, 55]
)
const rising = pose(
  [-8, 81, 22, -4, -27, 6],
  [-9, -49, 5],
  [-13, -11, 5],
  [-37, 95, -3, -1, -0.93, -0.7, 34, 0.21],
  [1, 152, 84, 1, -1, 0.31, 5, 0],
  [-14, 0, 26, 0, -27, 0, -46],
  [16, 0, -21, 49, -5, 0, 7]
)
const sky = pose(
  [-9, 95, 24, -3, -44, 11],
  [-12, -65, 11],
  [-24, -6, 9],
  [-48, 107, 14, -0.96, -0.41, -0.86, 14, 0.62],
  [1, 193, 51, 0.77, -0.7, 0.66, 31, 0],
  [-13, 11, 26, 42, -26, 0, -49],
  [31, 39, -27, 59, 18, -7, 31]
)
const hook = pose(
  [4, 70, -6, 7, 43, 3],
  [14, 63, -7],
  [6, 14, -7],
  [-12, 122, 56, -0.56, -0.83, 0.24, 32, 0.61],
  [56, 126, 0, 0.98, -0.25, -0.61, 64, 0],
  [-14, 0, 29, 0, -21, 0, -31],
  [19, 0, -26, 0, 48, 0, 46]
)
const elbow = pose(
  [-9, 72, 29, 14, -47, 11],
  [35, -62, 2],
  [9, -14, 9],
  [-19, 119, 38, -0.79, 0.16, 0.29, -12, 0.14],
  [-22, 132, 49, 0.46, 0.31, 1, 22, 0],
  [-15, 0, 31, 0, -13, 0, -29],
  [17, 0, -23, 54, -8, 0, 3]
)
const through = pose(
  [-10, 69, 20, 19, -74, 9],
  [39, -89, 7],
  [9, -19, 8],
  [-31, 126, 18, -1, -0.24, -0.78, -12, 0.09],
  [-41, 114, 42, -0.14, 0.36, 1, -9, 0],
  [-15, 0, 31, 0, -13, 0, -41],
  [17, 0, -23, 59, -31, 0, -8]
)
const load = pose(
  [9, 56, -11, 13, 39, -9],
  [34, 56, -8],
  [9, 6, 6],
  [-22, 83, 61, -0.94, -1, -0.31, 23, 0.82],
  [29, 71, -8, 0.81, -1, -0.35, 20, 0],
  [-19, 0, 26, 0, -21, 0, -35],
  [18, 0, -35, 7, 39, 0, 45]
)
const rocket = pose(
  [-1, 63, 8, 18, -24, 7],
  [56, -29, 7],
  [11, -6, 2],
  [-29, 63, -21, -1, -0.81, -0.43, 18, 0.5],
  [-6, 113, 116, 0.87, -0.67, -0.23, -4, 0],
  [-16, 21, 25, 24, -29, -14, -44],
  [13, 12, -54, 61, 13, 2, 23]
)
const ram = pose(
  [1, 67, 13, 15, 41, 7],
  [48, 67, 4],
  [12, 21, 7],
  [7, 106, 82, -1, -0.22, 0.96, -53, 0],
  [27, 95, 52, 0.91, -1, 0.44, 13, 0],
  [-16, 2, 23, 37, -12, -6, -37],
  [17, 6, -54, 44, 28, -1, 35]
)
const missile = pose(
  [-2, 81, 4, 1, -51, 9],
  [-18, -38, 12],
  [4, -7, 4],
  [-25, 141, 12, -0.86, -1, 0.26, 28, 0.26],
  [48, 107, -22, 0.94, -0.77, -0.54, -28, 0.57],
  [-21, 32, -39, 31, -31, -18, -49],
  [7, 96, 98, 1, -12, -71, 24]
)
const skid = pose(
  [-5, 56, 19, 15, -9, 2],
  [38, -14, 4],
  [11, -3, 3],
  [-27, 72, 62, -1, -0.93, 0.35, 18, 0.57],
  [36, 61, 5, 1, -1, -0.57, -26, 0.21],
  [-16, 0, 31, 0, -19, 0, -28],
  [18, 0, -42, 49, 19, 0, 27]
)
const frontKnee = pose(
  [-8, 84, 12, 4, -20, 7],
  [8, -13, 4],
  [8, -3, 2],
  [-21, 144, 31, -0.62, -1, -0.22, 18, 0.08],
  [23, 130, 38, 1, -1, -0.21, 6, 0.12],
  [-16, 0, 24, 0, -24, 0, -35],
  [22, 54, 24, 58, 18, -16, 16]
)
const push = pose(
  [-10, 85, 21, -4, -43, 12],
  [-16, -26, 13],
  [1, -10, 5],
  [-22, 148, 34, -0.67, -1, -0.31, 18, 0.19],
  [54, 91, -19, 1, -1, 0.42, -16, 0.38],
  [-16, 0, 24, 0, -41, 0, -62],
  [-1, 114, 109, 3, -4, -32, 7]
)
const highKick = pose(
  [-11, 84, 17, -16, -54, 18],
  [-34, -35, 19],
  [-5, -11, 11],
  [-13, 136, 18, -0.55, -1, 0.4, 6, 0.19],
  [47, 73, -16, 1, -1, 0.29, 41, 0.79],
  [-16, 0, 20, 0, -69, 0, -72],
  [10, 136, 94, -8, -16, -73, 14]
)
const reach = pose(
  [3, 67, 11, 11, 11, -4],
  [32, 18, 3],
  [11, 4, 2],
  [-17, 118, 69, -1, -0.21, -0.51, 13, 1],
  [19, 96, 68, 1, -1, 0.16, -14, 1],
  [-16, 0, 31, 0, -16, 0, -34],
  [17, 0, -19, 11, 42, 0, 49]
)
const overhead = pose(
  [0, 86, -4, -8, 24, -6],
  [-7, 14, 0],
  [-24, 9, 6],
  [-18, 173, 9, -1, -0.42, 0.51, 33, 0.13],
  [15, 177, -5, 0.94, 0.2, -0.63, -28, 0.14],
  [-16, 0, 31, 0, -32, 0, -37],
  [17, 0, -19, 3, 54, 0, 67]
)
const slam = pose(
  [1, 64, -15, 18, 121, 5],
  [47, 164, -12],
  [24, 171, -3],
  [13, 81, -69, 0.81, -1, -0.53, 7, 0.79],
  [-23, 58, -46, -1, -0.8, 0.22, -31, 0.87],
  [-16, 0, 29, 42, 102, 0, 115],
  [17, 0, -33, 0, 161, 0, 155]
)
const grab = pose(
  [-2, 53, 2, 21, 9, 2],
  [59, 18, -3],
  [47, 5, 6],
  [-37, 34, -13, -0.97, -0.66, -0.67, 18, 0.59],
  [41, 37, 21, 1, -0.48, 0.32, -18, 0.61],
  [-16, 0, 18, 6, -16, 0, -27],
  [16, 0, -26, 33, 26, 0, 31]
)
const tuck = pose(
  [0, 44, 0, 8, 8, 3],
  [57, 8, -5],
  [108, 3, 1],
  [-24, 52, 48, -1, -0.68, 0.22, -5, 0.51],
  [24, 49, 41, 1, -0.79, 0.22, 14, 0.53],
  [-17, 18, 12, 41, -17, -8, -23],
  [17, 12, 9, 49, 22, 8, 29]
)
const folded = pose(
  [1, 39, 1, 7, 17, 2],
  [54, 13, -2],
  [76, 4, -2],
  [-24, 25, 34, -1, -0.33, 0.23, -7, 0.41],
  [29, 26, 26, 0.93, -0.59, 0.23, 18, 0.37],
  [-17, 19, 11, 51, -11, -6, -27],
  [17, 41, 24, 22, 18, 9, 26]
)
const tossed = pose(
  [3, 42, 4, -9, 4, 9],
  [-17, -19, 11],
  [-19, -18, 26],
  [-38, 54, -41, -0.82, -0.43, -0.33, 16, 0.91],
  [35, 14, -3, 0.82, -0.58, -0.34, 6, 0.87],
  [-17, 7, 56, -26, -18, -12, -24],
  [19, 9, 48, 31, 22, 17, 36]
)
const floating = pose(
  [1, 69, -6, -19, -6, 7],
  [-42, -28, 15],
  [-52, -23, 18],
  [-55, 65, 21, -1, -1, -0.3, 1, 0.92],
  [53, 75, 35, 1, -0.39, 0.83, 19, 0.78],
  [-21, 26, 45, -11, -14, -21, -29],
  [16, 12, -9, 23, 18, 8, 22]
)
const kneel = pose(
  [2, 44, -6, 11, 24, -1],
  [34, 31, -2],
  [24, 2, 1],
  [-24, 28, 57, -0.9, -1, -0.72, 14, 0.76],
  [19, 49, 51, 1, -0.95, 0.58, 11, 0.82],
  [-17, 0, 34, 0, -24, 0, -33],
  [18, 0, -43, 56, 32, 1, 48]
)
const win = pose(
  [1, 89, 0, -3, 38, 0],
  [-5, 44, 3],
  [-13, 34, -2],
  [-27, 86, 28, -1, -0.93, -0.52, -15, 0.57],
  [46, 176, -16, 1, -0.17, -0.76, 33, 0],
  [-14, 0, 21, 0, -13, 0, -21],
  [18, 0, -12, 0, 52, 0, 57]
)
const salute = pose(
  [6, 88, 0, -3, 26, 1],
  [-6, 41, -3],
  [-3, 44, 2],
  [-33, 91, 9, -1, -0.73, -0.37, 36, 0.72],
  [8, 153, 16, 1, -0.86, -0.2, 38, 0.96],
  [-14, 0, 22, 0, -16, 0, -19],
  [19, 0, -19, 0, 56, 0, 54]
)

export function tossedBy(out: Frame, age: number) {
  const t = clamp(age / 16)
  read(out, grab, folded, ramp(0, 0.27, t))
  towards(out, tossed, ramp(0.38, 0.93, t))
  return 157 * ramp(0.03, 0.93, t)
}
export function aider(out: Frame, t: number) {
  read(out, kneel)
  out[3][1] += 3.8 * Math.sin(t * 0.27)
  out[4][1] += 4.2 * Math.sin(t * 0.27 + 0.8)
}
export function juggle(out: Frame, f: Fighter) {
  read(out, floating)
  out[0][3] += clamp(-f.vz * 2.1, -13, 17)
  out[3][1] += clamp(-f.vz * 3.7, -23, 46)
  out[6][2] += clamp(-f.vz * 4.2, -28, 29)
  out[5][1] += 24 * f.airHits
  out[2][2] *= f.airHits % 2 ? -1 : 1
}
const command = pose(
  [1, 85, 0, 2, 2, 0],
  [5, 11, 4],
  [12, 8, 2],
  [18, 119, 42, -1, -0.32, 0.19, 21, 0.14],
  [-20, 112, 44, 0.89, -0.53, 0.39, -18, 0.16],
  [-21, 0, 17, 0, -12, 0, -26],
  [17, 0, -14, 0, 38, 0, 39]
)
const conductor = pose(
  [0, 89, -1, -4, 12, 2],
  [-7, 21, -4],
  [-14, 12, 7],
  [-61, 114, 10, -0.91, -0.44, -0.16, -39, 0.94],
  [69, 157, 24, 0.81, -0.65, -0.66, 47, 0.88],
  [-21, 0, 17, 0, -12, 0, -26],
  [17, 0, -14, 0, 38, 0, 39]
)
export function winPose(out: Frame, f: Fighter, transition: number) {
  const t = clamp(1 - transition / 82)
  if (f.id >= 3) {
    towards(out, command, ramp(0.07, 0.38, t))
    if (f.id === 5) {
      towards(out, conductor, ramp(0.44, 0.77, t))
      out[2][0] += 13 * ramp(0.69, 0.97, t)
    }
    return
  }
  towards(out, coil, bell(0.04, 0.21, 0.38, t))
  towards(out, f.id === 2 ? salute : win, ramp(0.19, 0.42, t))
  if (f.id === 1) {
    out[3][0] -= 46 * ramp(0.29, 0.57, t)
    out[3][1] += 63 * ramp(0.29, 0.57, t)
    out[3][7] = 0
    out[4][0] += 28 * ramp(0.4, 0.59, t)
    out[4][1] -= 18 * ramp(0.48, 0.93, t)
  } else if (f.id === 2) {
    out[4][0] += 42 * ramp(0.53, 0.87, t)
    out[4][1] += 14 * ramp(0.51, 0.91, t)
    out[3][1] += 13 * ramp(0.41, 0.72, t)
  } else {
    out[4][0] -= 28 * ramp(0.48, 0.92, t)
    out[4][1] += 15 * ramp(0.44, 0.82, t)
    out[4][2] += 17 * ramp(0.54, 0.91, t)
  }
  out[2][0] += 13 * ramp(0.53, 0.95, t)
}

export type Arc =
  | 'jab'
  | 'cross'
  | 'roundhouse'
  | 'sweep'
  | 'elbow'
  | 'smash'
  | 'uppercut'
  | 'dash'
  | 'dive'
  | 'vault'
  | 'roll'
  | 'grip'
  | 'parry'
  | 'none'
export type Cue = {
  arc: Arc
  // Wrist/arm and boot indices before mirroring.
  point: 'lead' | 'rear' | 'boot' | 'elbow' | 'shoulder'
  pre: number
  post: number
  charge: number
  flare: number
  strength: number
  turn: number
  spin: number
  beat: number
}
export function clearCue(): Cue {
  return { arc: 'none', point: 'rear', pre: 0, post: 0, charge: 0, flare: 0, strength: 1, turn: 0, spin: 0, beat: 0 }
}

// Work on the simulation's actual ticks. The AI holds its anticipation longer
// but takes the same final six ticks to release. Freezing time on contact holds
// both the fully extended limb and the painted arc at precisely that frame.
function beat(tick: number, wind: number) {
  const rise = Math.min(6, wind * 0.64)
  const body = 0.51 * ramp(0, wind - rise, tick)
  const draw = 0.49 * clamp((tick - wind + rise) / rise)
  return body + draw
}
const recalled = empty(),
  rest = empty()
function legacy(
  out: Frame,
  f: Fighter,
  stroke: 'jab' | 'cross' | 'kick' | 'heavy' | 'sweep',
  pre: number,
  post: number,
  air = false
) {
  sample(recalled, f.id, { move: stroke, progress: 0.5 * (pre + post), impact: 0.5, dt: 0, air }, 0)
  // The sweep is one full revolution. Unwrap the final bearing before
  // blending towards the fighter's own guard or it will spin back again.
  if (stroke === 'sweep' && post > 0.65) {
    recalled[0][4] += 360
    recalled[1][1] += 360
    recalled[2][1] += 360
    for (const leg of [recalled[5], recalled[6]]) {
      leg[4] += 360
      leg[6] += 360
    }
  }
  towards(out, recalled, ramp(0, 0.35, pre) * (1 - ramp(0.66, 1, post)))
}

function superMove(out: Frame, cue: Cue, f: Fighter, at: number, wind: number) {
  const { id } = f
  const stage = at < 4 ? 0 : at < 14 ? 1 : 2
  cue.beat = stage
  const time = at - stage * 10
  const pre = stage === 0 ? beat(Math.max(0, at + wind), wind) : ramp(-6, 0, time)
  const post = clamp(time / (stage === 2 ? 22 : 5))
  const cycle = pre + post
  cue.pre = pre
  cue.post = post
  cue.strength = stage === 2 ? 1.67 : 1.32
  cue.flare = bell(-3, 0, 6, time)
  cue.charge = ramp(-wind, -4, at) * (1 - ramp(22, 38, at))
  cue.turn = ramp(-wind, -1, at) * (1 - ramp(22, 37, at))
  if (stage === 0) {
    towards(out, load, ramp(0, 0.51, pre))
    if (id === 1 || id === 4) {
      legacy(out, f, 'heavy', pre, 0.29 * post)
      cue.arc = 'smash'
    } else if (id === 2 || id === 5) {
      towards(out, frontKnee, ramp(0.33, 0.63, pre))
      towards(out, push, ramp(0.53, 0.98, pre))
      out[6][1] -= 28 * post
      cue.point = 'boot'
      cue.arc = 'roundhouse'
    } else {
      towards(out, rocket, ramp(0.54, 0.986, pre))
      cue.arc = 'dash'
    }
  } else if (stage === 1) {
    if (id === 1 || id === 4) {
      towards(out, hook, 1)
      towards(out, elbow, ramp(0, 0.91, pre))
      towards(out, through, ramp(0.14, 1, post))
      cue.point = 'elbow'
      cue.arc = 'elbow'
    } else {
      legacy(out, f, 'jab', pre, 0.36 * post)
      out[3][1] -= 19 * bell(0.27, 1, 2.4, cycle)
      out[0][1] -= 9
      cue.point = 'lead'
      cue.arc = 'jab'
    }
  } else if (id === 1 || id === 4) {
    read(out, coil)
    towards(out, rising, ramp(0.21, 0.98, pre))
    towards(out, sky, ramp(0, 0.21, post))
    towards(out, skid, ramp(0.29, 0.64, post))
    towards(out, rest, ramp(0.62, 1, post))
    cue.arc = 'uppercut'
  } else {
    towards(out, frontKnee, ramp(0, 0.53, pre))
    towards(out, highKick, ramp(0.51, 0.97, pre))
    if (id === 2 || id === 5) {
      out[0][1] += bell(0.35, 1, 1.52, cycle) * 19
      out[5][1] += bell(0.23, 1.09, 1.56, cycle) * 31
      out[5][2] -= bell(0.25, 1.09, 1.56, cycle) * 44
      out[6][1] -= bell(0.19, 1, 1.54, cycle) * 16
    }
    out[6][0] -= 48 * ramp(0.043, 0.39, post)
    out[6][1] -= 48 * ramp(0.19, 0.62, post)
    towards(out, skid, ramp(0.24, 0.62, post))
    towards(out, rest, ramp(0.61, 1, post))
    cue.arc = 'roundhouse'
    cue.point = 'boot'
  }
}

// Close strikes bend into the ribs, keeping the wrist outside the far side
// of the target even when the two fighters are nose to nose. The height bias
// follows an airborne opponent for a juggle without changing their hit box.
function track(out: Frame, cue: Cue, range: number, rise: number) {
  const k = ramp(0.47, 0.95, cue.pre) * (1 - ramp(0.035, 0.43, cue.post))
  if (k === 0 || cue.arc === 'grip' || cue.arc === 'roll' || cue.arc === 'sweep') return
  const target = out[cue.point === 'lead' ? 3 : cue.point === 'boot' ? 6 : 4]
  const close = clamp((100 - range) / 47) * k
  out[0][2] -= (cue.point === 'boot' ? 22 : 14) * close
  out[1][0] -= 6 * close
  out[5][2] -= 8 * close
  if (cue.point === 'boot') out[6][6] += 18 * close
  if (cue.point !== 'elbow' && cue.point !== 'shoulder') {
    if (range < 123) {
      const hit = clamp(range - (cue.point === 'boot' ? 6 : 9), 43, 113)
      target[2] = mix(target[2], Math.min(target[2], hit), k)
    }
    if (cue.arc !== 'dive') target[1] += k * clamp(rise, -63, 43)
  }
  out[2][0] -= clamp(rise, -50, 60) * 0.34 * k
}
export function strike(out: Frame, cue: Cue, f: Fighter, range: number, rise: number, follow = 0) {
  const s = f.swing!
  const tick = s.tick + follow
  const at = tick - s.wind
  const pre = beat(tick, s.wind)
  const post = clamp(at / Math.max(1, s.length - s.wind))
  const cycle = pre + post
  const dash = s.move === 'dash'
  const id = f.id
  read(rest, out)
  cue.pre = pre
  cue.post = post
  cue.strength = s.counter ? 1.46 : s.linked ? 1.14 : f.fury ? 1.32 : 1
  cue.charge = ramp(0.14, 0.86, pre) * (1 - ramp(0, 0.59, post)) * (dash ? 0.93 : f.skill ? 0.76 : 0.36)
  cue.flare = bell(0.73, 1, 1.32, cycle)
  cue.turn = ramp(0.31, 0.98, pre) * (1 - ramp(0.11, 0.65, post))
  if (f.skill === 'super') superMove(out, cue, f, at, s.wind)
  else if (f.skill === 'throw') {
    cue.arc = 'grip'
    cue.point = 'lead'
    towards(out, reach, ramp(0.03, 0.94, pre))
    if (s.landed || s.hit.size) {
      towards(out, overhead, ramp(0, 8, at))
      towards(out, slam, ramp(8, 17, at))
      out[3][2] -= 9 * Math.sin(at * 0.26)
      out[4][1] += 12 * bell(1, 6, 9, at)
      // The controller flips facing at tick 33. Recover through the same
      // heading so the foot pivot remains continuous across that change.
      if (s.hit.values().next().value?.fall ? at >= 25 : tick >= 33) read(out, rest)
      else if (at > 17) {
        const w = ramp(17, 25, at)
        towards(out, rest, w)
        out[0][4] += 180 * w
        out[1][1] += 180 * w
        out[2][1] += 180 * w
        for (const j of [3, 4, 5, 6]) out[j][2] *= 1 - 2 * w
        for (const j of [5, 6] as const) {
          out[j][4] += 180 * w
          out[j][6] += 180 * w
        }
      }
    } else towards(out, rest, ramp(0.15, 0.83, post))
  } else if (f.skill === 'roll') {
    const t = clamp(at / 14)
    towards(out, grab, ramp(0, 0.83, pre))
    towards(out, tuck, ramp(-1, 2.4, at))
    towards(out, grab, ramp(11, 15, at))
    towards(out, rest, ramp(15, 24, at))
    cue.spin = -360 * (0.62 * t + 0.38 * ramp(0, 1, t))
    cue.arc = 'roll'
    cue.charge = 0.44 * bell(-3, 5, 18, at)
    cue.flare = 0
    cue.turn = 0
  } else if (f.skill === 'uppercut') {
    towards(out, coil, ramp(0, 0.53, pre))
    towards(out, rising, ramp(0.52, 0.98, pre))
    towards(out, sky, ramp(0, 0.16, post))
    towards(out, skid, ramp(0.25, 0.62, post))
    towards(out, rest, ramp(0.61, 0.96, post))
    cue.arc = 'uppercut'
  } else if (f.skill === 'elbow') {
    towards(out, hook, ramp(0, 0.53, pre))
    towards(out, elbow, ramp(0.54, 0.98, pre))
    towards(out, through, ramp(0.04, 0.31, post))
    towards(out, rest, ramp(0.32, 0.93, post))
    cue.arc = 'elbow'
    cue.point = 'elbow'
  } else if (f.skill === 'sweep') {
    legacy(out, f, 'sweep', pre, post)
    cue.arc = 'sweep'
    cue.point = 'boot'
  } else if (f.skill === 'air' || (f.z > 0 && s.move === 'kick')) {
    legacy(out, f, 'kick', pre, post, true)
    const impulse = bell(0.62, 0.986, 1.44, cycle)
    out[6][1] -= 12 * impulse
    out[5][1] += 9 * impulse
    out[2][0] += 9 * impulse
    cue.arc = 'dive'
    cue.point = 'boot'
  } else if (dash) {
    const frame = id === 1 || id === 4 ? ram : id === 2 ? missile : rocket
    towards(out, load, ramp(0.03, 0.56, pre))
    towards(out, frame, ramp(0.48, 0.98, pre))
    const speed = bell(-2, 3, 14, at)
    out[0][1] += speed * (id === 2 ? 16 : 6)
    out[5][1] += speed * 7
    out[6][1] -= speed * 4
    out[1][0] += speed * 3
    out[2][0] -= speed * 3
    towards(out, skid, ramp(10, 16, at))
    towards(out, rest, ramp(16, s.length - s.wind, at))
    cue.arc = 'dash'
    cue.point = frame === ram ? 'shoulder' : frame === missile ? 'boot' : 'rear'
    cue.charge = ramp(0.03, 0.72, pre) * (1 - ramp(12, 21, at))
    cue.flare = bell(-3, 0, 15, at)
    cue.turn = ramp(0.35, 0.91, pre) * (1 - ramp(10, 18, at))
  } else if (s.move === 'jab' || s.move === 'cross') {
    const jab = s.move === 'jab'
    legacy(out, f, s.move, pre, post)
    cue.arc = s.move
    cue.point = jab ? 'lead' : 'rear'
    const hand = out[jab ? 3 : 4]
    const strike = bell(0.54, 0.98, 1.61, cycle)
    if (id === 0 && jab) hand[7] += 0.84 * strike
    if (id === 1) {
      out[0][1] -= 6 * strike
      out[1][0] += 7 * strike
      hand[1] -= (jab ? 15 : 4) * strike
    }
    if (id === 2) {
      hand[6] += 42 * strike
      hand[7] += (jab ? 0.21 : 0.73) * strike
      out[0][2] += 3 * strike
    }
  } else if (id === 4) {
    legacy(out, f, 'heavy', pre, post)
    cue.arc = 'smash'
  } else if (id === 1) {
    towards(out, frontKnee, ramp(0.1, 0.62, pre))
    towards(out, push, ramp(0.58, 0.98, pre))
    out[6][1] -= 12 * bell(0.56, 1, 1.71, cycle)
    towards(out, frontKnee, ramp(0.13, 0.56, post))
    towards(out, rest, ramp(0.55, 0.96, post))
    cue.point = 'boot'
    cue.arc = 'roundhouse'
  } else {
    legacy(out, f, 'kick', pre, post)
    const rise = bell(0.69, 1, 1.51, cycle)
    if (id === 2 || id === 3) {
      out[0][1] += 13 * rise
      out[5][1] += 18 * rise
      out[5][2] -= 29 * rise
      out[6][1] += 9 * rise
    } else if (id === 5) {
      out[6][1] -= 46 * rise
      out[0][1] -= 5 * rise
    } else towards(out, highKick, 0.64 * rise)
    cue.point = 'boot'
    cue.arc = 'roundhouse'
  }
  track(out, cue, range, rise)
}
