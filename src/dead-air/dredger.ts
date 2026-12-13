import * as T from 'three'
import { release } from './quay-types'
import { fallout } from './dredger-fallout'
import { relay } from './dredger-relay'
import { arm, station, type PodState } from './dredger-arms'
import { Forge, sides, TAU } from './dredger-forge'
import { hullArt } from './dredger-hull'
import { bodywork } from './dredger-enamel'
import { undertow } from './dredger-spray'

type Point = { x: number; z: number }
export type DredgerAction = Point & {
  phase: 'idle' | 'wake' | 'tell' | 'slam' | 'recover' | 'wave' | 'stun' | 'rest' | 'down'
  progress: number
  side: -1 | 1
  hp: number
  flash?: number
  vulnerable?: boolean
}
const { lerp: mix, smoothstep: s, clamp } = T.MathUtils
const { sin, cos } = Math
const center = -22

export function dredger(scene: T.Scene) {
  const f = new Forge()
  const main = hullArt(f)
  const { hull, head, wheel, rotor, lens, iris, latches, shutters } = main
  const arms = sides.map((side) => arm(f, hull, side))
  const pods = sides.map((side) => station(f, side))
  const transmitter = relay(f, main)
  const shell = bodywork(scene, f)
  const spray = undertow(scene, main, arms)
  const plume = fallout(scene, transmitter.fragments)
  const previous = arms.map(() => new T.Vector3())
  let before = '',
    lastTime = -1,
    previousProgress = 0
  let bearing = 0,
    wheelAngle = 0
  const u = shell.u
  let motor = 0
  function update(
    clock: number,
    night: number,
    player: Point,
    a: DredgerAction,
    reduced: boolean,
    low: boolean,
    stations?: readonly PodState[]
  ) {
    const dx = player.x - center,
      distance = Math.hypot(dx, player.z)
    const { phase: p, hp, side } = a
    const t = reduced ? 0 : clock
    const q = clamp(a.progress, 0, 1)
    const dt = clock - lastTime
    const discontinuity = lastTime < 0 || dt < 0 || dt > 0.45
    const entered = before !== p || q < previousProgress - 0.1
    if (entered) for (const [i, arm] of arms.entries()) previous[i].copy(arm.hand.position)
    lastTime = clock
    before = p
    previousProgress = q
    const wave = p === 'wave'
    const second = wave && hp <= 0.5 && q > 0.59
    const beat = second ? 0.888 : 0.5
    const load = wave ? s(q, second ? 0.595 : 0, beat - 0.113) * (1 - s(q, beat - 0.103, beat)) : 0
    const breakTime = second ? 0.092 : 0.162
    const splash = wave && q >= beat ? 1 - s(q, beat, beat + breakTime) : 0
    const raise = p === 'tell' ? s(q, 0, 0.917) : p === 'slam' ? 1 - Math.pow(q, 2.38) : 0
    const charge = Math.max(load, raise)
    const wake = p === 'wake' ? sin(q * Math.PI) : 0
    const stun = p === 'stun' ? s(q, 0, 0.14) * (1 - s(q, 0.765, 1)) : 0
    const hit = p === 'recover' ? 1 - s(q, 0, 0.213) : 0
    const age = p === 'down' ? q * release.clear : -1
    const peaceful = p === 'rest' ? 1 : s(age, release.water - 0.19, release.service + 0.3)
    const pressure = s(age, release.crack, release.blast) * (1 - s(age, release.blast, release.blast + 0.44))
    const bright =
      (reduced ? 0.31 : 1) *
      (s(age, release.blast - 0.08, release.blast + 0.04) * (1 - s(age, release.blast + 0.04, release.blast + 0.59)))
    const outage = s(age, release.blast + 0.08, release.blast + 0.55) * (1 - peaceful)
    const collapse = s(age, release.blast - 0.04, 2.1) * (1 - s(age, 2.67, 3.8))
    const recoil = reduced ? 0 : pressure * 0.066 * Math.sin(age * 36)
    u.fracture.value.set(pressure, bright, outage, s(age, 2.7, 3.1) * (1 - s(age, 3.47, 3.75)))
    u.hero.value.set(player.x, 1.036, player.z)

    const shock = reduced ? 0 : Math.max(hit, splash)
    const kick = shock * 0.553 + stun * 0.64 + collapse * 1.468 + recoil - pressure * 0.43
    const fight = p !== 'idle' && p !== 'down' && p !== 'rest'
    const speed = fight ? 1.64 + (1 - hp) * 1.6 : 1 + pressure * 3 - outage * 0.96
    const yaw = clamp(Math.atan2(dx, Math.max(3, player.z)), -1.02, 1.02)
    const want = mix(
      sin(t * 0.347) * 0.611,
      yaw,
      (1 - s(distance, 17, 48)) * (1 - peaceful * 0.86) * s(player.z, -5, 2)
    )
    bearing = discontinuity ? want : mix(bearing, want, 1 - Math.exp(-dt * 2.86))
    const rock = 0.123 * sin(t * 1.46) + 0.063 * sin(t * 0.736)
    hull.position.set(
      0.131 * sin(t * 0.72),
      10.914 + rock + wake * 0.921 + charge * 0.486 - kick - peaceful * 0.936,
      0.49 + shock * 0.253
    )
    hull.rotation.set(
      0.044 + 0.014 * sin(t * 1.018) + kick * 0.041 - 0.103 * charge,
      bearing * 0.161 - 0.071 * raise * side,
      0.026 * sin(t * 0.75) + 0.123 * raise * side - 0.042 * shock * side,
      'YXZ'
    )
    if (discontinuity) {
      wheelAngle = t * 0.236
      motor = t * 1.622
    } else if (!reduced) {
      wheelAngle = (wheelAngle + dt * (0.223 + charge * 0.441) * speed * (1 - 0.83 * stun - 0.41 * peaceful)) % TAU
      motor = (motor + dt * (1.907 + charge * 2.439) * speed * (1 - 0.611 * stun)) % TAU
    }
    wheel.rotation.z = wheelAngle
    rotor.rotation.z = -motor
    const lock = fight ? 0.954 : 1 - s(distance, 16, 42)
    head.rotation.set(
      0.084 + lock * 0.288 + stun * 0.219 + collapse * 0.22 - 0.143 * charge,
      bearing * 0.79,
      -0.062 * cos(t * 1.42) + stun * 0.19,
      'YXZ'
    )
    iris.rotation.z = motor * 0.61
    lens.position.x = 0.138 * sin(t * 1.169) * (1 - lock) + 0.093 * bearing
    lens.position.y = -0.088 * lock + 0.066 * cos(t * 0.81)
    const blink = (1 - sin(t * 1.247)) * 0.018 + Math.pow(Math.max(0, cos(t * 0.81)), 73) * 0.486 * (fight ? 0 : 1)
    const shutter = clamp(0.127 + blink + stun * 0.454 + collapse * 0.503 + peaceful * 0.249 - charge * 0.289, 0, 1)
    for (const i of [0, 1]) {
      const d = sides[i]
      shutters[i].position.y = d * (1.111 - 0.894 * shutter)
      latches[i].rotation.z = d * (0.049 + wake * 0.334 + stun * 0.346 + charge * 0.559 + peaceful * 0.433)
    }
    hull.updateMatrixWorld()
    transmitter.update(age, p === 'rest', reduced)
    u.signal.value.set(charge, peaceful, stun, reduced ? 0 : Math.max(shock, a.flash || 0))
    const chargeSide = u.hands.value
    const serves = u.stations.value
    for (const [i, arm] of arms.entries()) {
      const d = arm.side,
        chosen = d === side
      const scoop = 0.5 + 0.5 * cos(t * 0.923 + d * 1.632)
      const dip = (1 - s(scoop, 0.062, 0.64)) * (fight ? 0.36 : 1)
      const homeX = d * (5.17 + 0.162 * sin(t * 0.847 + d) + 0.36 * dip)
      const homeY = 1.714 - dip * 1.791 + 0.5 * scoop + peaceful * 0.223 + wake * 0.963
      const homeZ = 4.023 + 0.493 * cos(t * 0.916 + d) + dip * 0.657
      let x = homeX,
        y = homeY,
        z = homeZ,
        roll = d * (0.069 + 0.16 * scoop),
        yaw = d * 0.032
      let grip = (0.18 + 0.616 * scoop) * (fight ? 0.52 : 1)
      let jam = 0
      if (wave) {
        const lift = q < beat ? load : 0
        const reach =
          q < beat
            ? s(q, second ? 0.577 : 0, beat - 0.077)
            : 1 - s(q, beat + 0.012, second ? 0.999 : hp <= 0.5 ? 0.595 : 0.94)
        x = mix(homeX, d * 3.403, reach)
        z = mix(homeZ, 5.531, reach)
        y = mix(homeY, -0.364, reach) + lift * (second ? 5.533 : 6.833)
        roll *= 1 - reach
        grip *= 1 - reach
      } else if (chosen && (p === 'tell' || p === 'slam' || p === 'recover' || p === 'stun')) {
        const tx = a.x - center,
          tz = a.z
        const prepX = homeX * 0.634 + tx * 0.366 + d * 0.992
        const prepZ = clamp(tz * 0.547, 6.422, 9.52)
        const height = 9.697
        if (p === 'tell' || p === 'slam') {
          const push = p === 'slam' ? s(q, 0.01, 0.852) : 0
          const reach = p === 'tell' ? s(q, 0, 0.928) : 1
          x = mix(mix(homeX, prepX, reach), tx, push)
          z = mix(mix(homeZ, prepZ, reach), tz, push)
          y = mix(homeY, height, reach)
          if (p === 'slam') y = 0.017 + (height - 0.017) * raise
          roll = roll * (1 - reach) - d * 0.113 * raise
          yaw = d * 0.252 * raise
          grip = grip * (1 - reach)
        } else {
          const retract = p === 'recover' ? s(q, 0.798, 1) : s(q, 0.846, 1)
          const seat = p === 'stun' ? s(q, 0, 0.17) : 1
          const old = previous[i]
          const lift = sin(retract * Math.PI) * 2.799
          x = mix(mix(old.x, tx, seat), homeX, retract)
          z = mix(mix(old.z, tz, seat), homeZ, retract)
          y = mix(mix(old.y, 0.017, seat), homeY, retract) + lift + sin(seat * Math.PI) * 0.82
          if (discontinuity && seat < 1) {
            x = tx
            z = tz
            y = 0.017
          }
          roll *= retract
          grip *= retract
          yaw *= retract
          jam = p === 'recover' ? 1 - s(q, 0.785, 0.847) : s(q, 0.12, 0.178) * (1 - s(q, 0.828, 0.88))
        }
      } else if (p === 'down' || p === 'stun') {
        const settle = p === 'down' ? s(age, 0.19, 1.08) : s(q, 0, 0.31)
        const old = previous[i]
        if (!discontinuity) {
          if (p === 'down' && chosen) {
            grip *= settle
            yaw *= settle
            roll *= settle
            jam = 1 - s(age, 0.22, 0.47)
          }
          x = mix(old.x, x, settle)
          y = mix(old.y, y, settle) + sin(settle * Math.PI) * 1.85
          z = mix(old.z, z, settle)
        }
      }
      if (a.vulnerable === false && p !== 'down') jam = 0
      arm.pose(x, y, z, roll, yaw, grip, jam)
      const open = chosen && a.vulnerable ? 1 : jam
      chargeSide.setComponent(i * 2, open)
      chargeSide.setComponent(i * 2 + 1, chosen || wave ? charge : 0)
      const pod = stations?.find((v) => v.side === d)
      pods[i](pod, p === 'rest' ? 1 : s(age, release.breaker, release.blast))
      serves.setComponent(i * 2, Math.max(peaceful, Number(!!pod?.active && pod.open)))
      serves.setComponent(i * 2 + 1, reduced ? 0 : pod?.flash || 0)
    }
    shell.update(t, night, distance, low, clock)
    plume.update(age, transmitter.aim, arms[side === 1 ? 1 : 0].hand.position, low, reduced)
    spray.update(t, night, distance, charge, peaceful, splash, hit, a, low, reduced)
  }
  return {
    update,
    dispose() {
      plume.dispose()
      spray.dispose()
      shell.dispose()
    },
  }
}
