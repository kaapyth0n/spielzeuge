import { bell, mix, pose, ramp, towards, type Frame } from './actors-pose'
import type { Fighter } from './street-fight'

const glance = pose(
  [2, 80, -3, -9, 4, 0],
  [-19, 1, 7],
  [-34, -7, 4],
  [-35, 120, 31, -1, -1, 0.21, 4, 0.86],
  [43, 102, 31, 0.91, -0.76, -0.38, 0, 0.4],
  [-17, 0, 27, 0, -13, 0, -28],
  [22, 0, -21, 5, 39, 0, 46]
)
const ribs = pose(
  [0, 64, -12, 14, 9, 1],
  [32, 17, -6],
  [17, 0, 0],
  [-14, 93, 43, -1, -1, -0.38, 11, 0.48],
  [13, 86, 26, 1, -1, -0.36, -14, 0.27],
  [-14, 0, 21, 0, -14, 0, -31],
  [19, 0, -32, 7, 48, 0, 51]
)
const stumble = pose(
  [4, 63, -12, 16, 19, 3],
  [34, 21, 11],
  [32, 16, 2],
  [-26, 116, 29, -1, -1, -0.24, 4, 0.27],
  [43, 62, 7, 0.99, -0.69, -0.61, -18, 0.45],
  [-16, 0, 17, 0, -14, 0, -24],
  [19, 0, -32, 8, 31, 0, 48]
)

// Remember what landed, as a short stun can outlast the other player's
// attack. A lateral hit carries through the head before the hands come up.
// A body hit takes the hips first. Weight settles onto the trailing leg.
export function reaction(f: Fighter) {
  const mass = f.id === 4 ? 0.61 : f.id === 1 || f.id === 5 ? 0.79 : f.id === 2 ? 1.12 : 1
  let body = false,
    weight = 0,
    spin = 1,
    back = false,
    lead = false
  function impact(field: Fighter[]) {
    const g = field.find((a) => a.swing?.hit.has(f))
    const s = g?.swing
    lead = s?.move === 'jab'
    body = g?.id === 1 || s?.move === 'dash' || g?.skill === 'elbow' || (!g && f.id === 1)
    weight = (s?.counter || s?.move === 'kick' || s?.move === 'dash' || g?.skill === 'elbow' ? 1.26 : 1) * mass
    spin = s?.move === 'cross' || (!s && f.index % 2 === 1) ? -1 : 1
    back = f.dir * f.vx > 0
  }
  function recoil(a: Frame, timer: number, progress: number) {
    const punch = 1 - ramp(0.14, 0.66, progress)
    const catchStep = bell(0.16, 0.59, 1, progress)
    const lag = bell(-0.9, 2, 7, timer)
    const snap = spin * lag * weight
    const force = (weight || mass) * punch
    towards(a, body ? ribs : glance, punch)
    towards(a, stumble, catchStep)
    a[0][2] -= force * 7
    a[1][1] += 29 * snap
    a[1][2] -= 12 * snap
    a[2][1] += 48 * snap
    a[2][2] -= 21 * snap
    a[2][0] += (body ? 22 : -11) * force + 13 * catchStep
    const arm = a[spin === 1 ? 4 : 3]
    arm[2] -= force * (body ? 21 : 54)
    arm[1] += force * (body ? 20 : 28)
    arm[7] = mix(arm[7], 0.97, lag)
    const step = bell(0, 0.28, 0.59, progress)
    a[6][1] += step * 13 * weight
    a[6][2] -= step * 19 * weight
    a[5][3] += 13 * catchStep
    if (back) {
      a[1][0] += 52 * punch
      a[2][0] += 82 * punch
      a[0][2] += 17 * force
    }
    const bob = bell(0, 0.6, 1, progress)
    if (f.id === 0) {
      a[3][0] -= 17 * bob
      a[3][7] = mix(a[3][7], 0.94, bob)
    }
    if (f.id === 2) {
      a[4][1] += 51 * bob
      a[4][2] -= 21 * bob
    }
    if (f.id === 5) {
      a[2][0] -= 27 * bob
      a[0][1] += 11 * bob
    }
  }
  // Delay the head by one tick on a quick jab. The hit-stop frame now
  // shows the palm on the cheek, before the victim visibly pulls away.
  return {
    impact,
    recoil,
    get lead() {
      return lead
    },
  }
}
