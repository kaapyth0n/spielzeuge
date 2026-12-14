import * as T from 'three'
import { grates, undertow } from './undertow'
import type { Tide } from './tide'

// A single, analytical clock runs the lids, water, steam, tickets and the
// passing lights. No physics state is attached to saves, replays or cutaways.
const bend = grates[0].z - grates[1].z
const corner = bend * Math.PI * 0.5
export const stations = grates.map(({ x }, i) => (i ? corner - bend - x : 0))
export const terminus = { x: -44, z: 49 }
const terminal = corner - bend - terminus.x
export function track(s: number) {
  const a = Math.max(0, Math.min(Math.PI * 0.5, s / bend))
  const x = Math.cos(a),
    z = Math.sin(a)
  return { x: bend * (x - 1) - Math.max(0, s - corner), z: grates[0].z - z * bend - Math.min(s, 0), nx: x, nz: -z }
}

export function stillOnGrid(g: Tide, pitch: number) {
  const p = g.p
  return !(
    g.speed > 0.035 ||
    Math.abs(p.x) + Math.abs(p.z - 58) > 0.035 ||
    g.cameraFree ||
    Math.abs(p.bearing) > 0.001 ||
    Math.abs(pitch) > 0.001 ||
    p.ride ||
    p.below ||
    g.battle.active ||
    g.loft.active ||
    g.leap.air ||
    undertow(g).age < -1.31
  )
}

export function drive(reduced: boolean) {
  const uniforms = {
    clock: { value: 0 },
    // lift, light, age from lid recoil, steady colour
    lids: { value: grates.map(() => new T.Vector4()) },
    // distance along rails, direction, light, start of the wake
    pass: { value: new T.Vector4() },
    reveal: { value: new T.Vector3() },
    replyLight: { value: 0 },
    calm: { value: reduced ? 1 : 0 },
  }
  const fade = T.MathUtils.smoothstep
  const hit = (s: number, period: number) => (s < 0 || s > period ? 0 : Math.pow(1 - s / period, 1.3))
  const arc = (s: number, period: number) =>
    s <= 0 || s >= period ? 0 : Math.sin(Math.PI * Math.pow(s / period, 0.67))
  return {
    uniforms,
    update(g: Tide) {
      const { age, found, at, ring, index, press } = undertow(g)
      const reply = at >= 0 && ring >= 0 && ring < 4.2
      const returning = found === 7
      let next = -1
      if (reply)
        for (let step = 1; step < 4; step++) {
          const i = (at + step) % 3
          if (!(found & (1 << i))) {
            next = i
            break
          }
        }
      const route = reply ? (next < 0 ? terminal : stations[next]) : stations[2] + 6
      const origin = reply ? stations[at] : 0
      const elapsed = reply ? ring : age - 1.15
      const duration = reply ? (returning ? 2.2 : 1.4) : 2.79
      const velocity = (route - origin) / (duration - 0.15)
      const s = origin + velocity * Math.max(0, Math.min(duration, elapsed) - 0.15)
      const direction = velocity < 0 ? -1 : 1
      const train = fade(elapsed, 0.08, 0.32) * (1 - fade(elapsed, duration - 0.05, duration + 1.15))
      uniforms.replyLight.value =
        reply && returning ? fade(ring, 1.96, 2.2) * (1 - fade(ring, 2.22, 3.43)) * (reduced ? 0.31 : 1) : 0
      uniforms.clock.value = g.p.clock % 2048
      uniforms.pass.value.set(s, direction, reduced ? 0 : train, origin)
      let live = false
      for (let i = 0; i < 3; i++) {
        const lit = Number(!!(found & (1 << i)))
        const traveled = (stations[i] - origin) * direction
        const dt =
          traveled < 0 || traveled > Math.abs(route - origin) + 0.01 || (!reply && found !== 0)
            ? -100
            : elapsed - (traveled > 0.1 ? 0.15 + traveled / Math.abs(velocity) : 0)
        const start = i === 0 && found === 0
        const taps = start ? hit(age, 0.22) + hit(age - 0.25, 0.29) : 0
        const beat = index === i ? hit(press - 0.115, 0.2) + hit(press - 0.365, 0.23) : 0
        const charge = index === i ? fade(press, 0.38, 1.05 + i * 0.24) : 0
        const close = reply ? 0.46 : 0.53
        // A runner can stand on the hinged leaf. Keep it seated under a boot
        // while releasing steam and light through the fixed gaps either side.
        const clear = fade(
          Math.hypot((g.p.x - grates[i].x) * (i === 0 ? 1.54 : 1), (g.p.z - grates[i].z) * (i === 0 ? 1 : 1.42)),
          0.72,
          1.3
        )
        const lift =
          arc(dt, close) * (i === 0 || reply ? 0.22 : 0.135) + arc(dt - close, 0.14) * 0.04 + 0.066 * (taps + beat)
        const heat =
          lit * 0.54 +
          0.25 * charge +
          (reduced ? 0.41 : 1) * ((taps + beat) * 0.86 + hit(dt, 1.32) * 1.55 + hit(dt - close, 0.3) * 0.36)
        uniforms.reveal.value.setComponent(i, lit * (i === at && ring >= 0 ? fade(ring, 0.46, 1.08) : 1))
        uniforms.lids.value[i].set(reduced ? 0 : clear * lift, heat, dt, lit)
        live ||= dt >= 0 && dt < 2.8
      }
      return { live, reply, elapsed, origin, route, train, quiet: age >= -1.31 && age < 2.72 }
    },
  }
}
export type Waves = ReturnType<typeof drive>['uniforms']
