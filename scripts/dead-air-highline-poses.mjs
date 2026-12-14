// Offline only. Wrist and sole positions in actor-space cm, solved against
// the same skeleton used in close-ups. The handle sits in the right fist.
import { skeleton, pose, mix, read, empty, ramp, bell } from '../src/dead-air/actors-pose.ts'
import { moves } from '../src/dead-air/street-jump-cast.ts'

export function rig(actor, id) {
  const { body, root } = actor
  const { ribbon, locks, ends } = body
  const solve = skeleton(body, id === 1)
  const wide = id === 1,
    kick = id === 2
  const gripWidth = wide ? 26 : 21
  const boot = (s, z, h = 0, tilt = 0, wide = 0) => [s * (11 + wide), h, z, tilt, s * 5, 0, s * (6 + wide)]
  const palm = (s, y, z, bend = -1, open = 0.1, spread = 0) => [
    s * (gripWidth + spread),
    y,
    z,
    s * 0.36,
    -0.79,
    bend,
    -9 * s,
    open,
  ]
  const arms = (side, t) => {
    const a = t * Math.PI * 2
    const power = Math.cos(a - 0.88)
    return palm(side, 109 - 10 * power - 10 * Math.sin(a), 20 - (wide ? 34 : 39) * power, -0.9, 0.18, 2 - 3 * power)
  }
  const stride = (s, t) => {
    // The stance covers 76 cm in 3/8 of a cycle. The return folds the knee
    // first, then extends forward and pulls back slightly on toe contact.
    const k = t / 0.375,
      v = (t - 0.375) / 0.625
    return k <= 1
      ? boot(s, 36 - 76 * k, 0, -8 * (1 - k) ** 4 + 36 * k ** 4)
      : boot(
          s,
          -38 * Math.cos(Math.PI * v) - 2 - 12 * Math.sin(Math.PI * 2 * v),
          (kick ? 51 : wide ? 39 : 45) * Math.sin(Math.PI * v) ** 2 * (1.21 - v),
          36 + 53 * Math.sin(Math.PI * v) - 44 * v
        )
  }
  function run(t) {
    const a = t * Math.PI * 2,
      power = Math.cos(a - 0.86),
      bounce = -Math.cos(2 * a - 2)
    return pose(
      [0, 88 + 4.4 * bounce, 0, 9, -power * 10, 3 * Math.sin(a)],
      [wide ? 24 : kick ? 16 : 21, power * 16, -3 * Math.sin(a)],
      [6 + 2 * bounce, -5, 2 * Math.sin(a)],
      arms(-1, t),
      arms(1, (t + 0.5) % 1),
      stride(-1, t),
      stride(1, (t + 0.5) % 1)
    )
  }
  function air(v) {
    const tuck = bell(0.04, 0.48, 0.96, v)
    const drop = ramp(0.43, 1, v)
    return pose(
      [0, 87 - 8 * tuck, 0, 8 + 9 * tuck, 17 - 27 * v, -5 + 10 * drop],
      [15 + (kick ? 13 : 8) * tuck, 13 - 25 * v, 5 - 9 * drop],
      [-12 + 25 * v, -6, 3 * drop],
      palm(-1, 94 + 22 * drop + 10 * tuck, -26 + 34 * drop, -1, 0.59, 8 + tuck * 20 + drop * 19),
      palm(1, 151 - 38 * drop + 5 * tuck, 37 + 10 * tuck, -1, 0.44, 3 + drop * 30),
      boot(-1, -39 + 24 * drop, 11 + 35 * tuck + 6 * v, 49 + 22 * tuck - 23 * drop, 3 + 6 * drop),
      boot(1, 33 + 7 * tuck, 26 + 19 * tuck - 26 * drop, 12 * drop + 5 * v, 2)
    )
  }
  function hang(t) {
    const f = Math.sin(Math.PI * t),
      pump = ramp(0.13, 0.96, t)
    return pose(
      [0, 83, 0, -10, 12 - pump * 23, 4],
      [-5 - 15 * pump, -17 + 17 * t, 2],
      [-10 - 6 * t, -14, 0],
      palm(-1, 112 + 17 * f, -26 + 22 * t, -1, 0.74, 12 + 12 * f),
      [13, 173, 20, 1, -1, 0.5, -28, 0.05],
      boot(-1, -38 + 44 * pump, 18 + 26 * f, 62 - 29 * t, 4),
      boot(1, 17 + 41 * pump, 13 + 17 * f + 24 * t, 9 + 4 * f, 3)
    )
  }
  const coil = pose(
    [0, 54, -8, 17, -16, 1],
    [43, -8, 3],
    [18, -8, 2],
    palm(-1, 37, 29, -1, 0.8, 11),
    palm(1, 86, -23, -1, 0.7, 9),
    boot(-1, -50, 0, 57, 3),
    boot(1, 21, 0, 0, 5)
  )
  const propel = pose(
    [0, 69, 0, 16, -24, 8],
    [54, -7, 7],
    [13, -4, 0],
    palm(-1, 85, -24, -1, 0.22, 6),
    palm(1, 113, 74, -1, 0.45, 1),
    boot(-1, -63, 3, 68, 2),
    boot(1, 11, 0, 9, 2)
  )
  const stand = pose(
    [0, 91, 0, 3, -8, 2],
    [9, -19, 0],
    [1, -16, 0],
    palm(-1, 84, 12, -1, 0.61, 6),
    palm(1, 87, 28, -1, 0.35),
    boot(-1, -14),
    boot(1, 14)
  )
  const kneel = pose(
    [0, 67, 0, 13, -13, 4],
    [32, -2, -7],
    [23, -7, -4],
    palm(-1, 63, 29, -1, 0.44, 4),
    palm(1, 106, 38, -1, 0.22, 5),
    boot(-1, -33, 0, 33),
    boot(1, 17)
  )
  function salute(t) {
    const reach = ramp(0.18, 0.75, t),
      tip = bell(0.5, 0.8, 1, t)
    const p = pose(
      [0, 91 + 1.6 * tip, 0, 0, -18, 2],
      [1, -27, -3],
      [-13 - 10 * tip, -34 - 16 * t, 4 * tip],
      palm(-1, 95, 17, -1, 0.11, 4),
      [13 + 21 * tip, 168 + 4 * tip, 24, 1, 0, 0, -10, 0.46 + tip * 0.48],
      boot(-1, -17),
      boot(1, 19)
    )
    return read(empty(), kneel, p, reach)
  }
  const transient = empty()
  function play(name, i) {
    const t = i / (moves[name] - 1)
    actor.animate('idle', 0)
    let frame,
      airborne = false
    root.rotation.y = 1.27
    let drag = 0.25
    switch (name) {
      case 'sprint':
        frame = run(i / moves[name])
        drag = 0.58 + 0.14 * Math.sin(Math.PI * 4 * t)
        break
      case 'vault':
        frame = air(t)
        airborne = true
        drag = 0.26 + 0.68 * ramp(0.3, 0.88, t)
        break
      case 'sling':
        frame = hang(t)
        airborne = true
        drag = 0.43 + 0.42 * Math.sin(Math.PI * t)
        break
      case 'launch':
        frame = read(transient, hang(0.79), air(0.08), ramp(0, 1, t))
        frame[4][1] += 14 * Math.sin(t * Math.PI)
        frame[4][2] += 17 * Math.sin(t * Math.PI)
        frame[4][7] = 0.92
        airborne = true
        drag = 0.9 - 0.4 * t
        break
      case 'thrust':
        frame = read(transient, coil, propel, [0.18, 0.92, 1, 0.57][i])
        drag = 1.12
        break
      case 'land':
        frame = t < 0.36 ? read(transient, air(1), coil, t / 0.36) : read(transient, coil, run(0.375), ramp(0.36, 1, t))
        drag = 0.67 - 0.46 * t
        break
      case 'rest': {
        const s = i * Math.PI * 0.5
        frame = read(transient, stand)
        frame[0][1] += 0.9 * Math.sin(s)
        frame[1][0] += 1.7 * Math.cos(s)
        frame[2][1] += 6 * Math.cos(s)
        frame[3][2] += 3 * Math.cos(s)
        frame[4][1] += 4 * Math.sin(s)
        drag = 0.15 + 0.11 * Math.sin(s)
        break
      }
      case 'reply': {
        const s = i * Math.PI * 0.5
        frame = salute(1)
        root.rotation.y -= 0.53
        frame[1][1] += 3 * Math.cos(s)
        frame[2][1] += 5 * Math.cos(s)
        frame[2][0] += (kick ? 5 : 3) * Math.sin(s)
        frame[3][1] += wide ? 23 : 9 + 3 * Math.sin(s)
        frame[3][2] += 6 + 4 * Math.cos(s)
        frame[4][0] += kick ? 18 + 10 * Math.cos(s) : 4 * Math.cos(s)
        frame[4][1] += kick ? 6 * Math.sin(s) : 2 * Math.sin(s)
        frame[4][2] += wide ? -8 : 2 * Math.cos(s)
        drag = 0.1 + 0.09 * Math.sin(s)
        break
      }
      case 'answer':
        frame = t === 0 ? stand : salute(t)
        root.rotation.y -= 0.53 * ramp(0.33, 0.86, t)
        drag = 0.1 + 0.18 * Math.sin(t * Math.PI)
        break
    }
    solve(frame, 1, airborne, 0)
    locks.rotation.set(drag, 0.1 * Math.sin(t * 6.28), -0.11)
    ends.rotation.set(drag * 0.55, 0.08, 0.08)
    ribbon.rotation.set(1.37 * drag, 0, -0.17)
    root.updateMatrixWorld(true)
  }
  return play
}
