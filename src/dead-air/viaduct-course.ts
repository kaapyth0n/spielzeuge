import { Matrix4, MathUtils } from 'three'
import type { Race } from './races'

export const half = 6.3
export const heading = (race: Race, s: number) => half * (race.course(s + 0.5) - race.course(s - 0.5))
export const bend = (race: Race, s: number) => (race.course(s + 6) + race.course(s - 6) - 2 * race.course(s)) / 36
export const rise = (s: number) =>
  3.14 * Math.sin(s / 143 + 0.921) + 1.594 * Math.sin(s / 204 - 0.421) + 1.181 * Math.sin(s / 98 - 1.612)
export const tintTube = (s: number) => MathUtils.smoothstep(s, 869, 890) * (1 - MathUtils.smoothstep(s, 1187, 1214))
export const blueTube = (s: number) => MathUtils.smoothstep(s, 2388, 2415) * (1 - MathUtils.smoothstep(s, 2653, 2679))
export const jumping = (s: number) => (s >= 1440 && s <= 1780) || (s >= 2890 && s <= 3260)

// Bank into the corner. X is the driver's right and local -Z follows
// increasing station. The cross-products are written out to avoid temporary
// vectors when the car rigs request several frames each simulation tick.
export function roadFrame(race: Race, s: number) {
  const u = heading(race, s),
    v = rise(s + 0.5) - rise(s - 0.5)
  const l = 1 / Math.sqrt(1 + u * u),
    m = 1 / Math.sqrt(1 + u * u + v * v)
  const x = l,
    z = u * l
  const p = -m * v * z,
    q = (1 + u * u) * l * m,
    r = m * v * x
  const a = MathUtils.clamp(-bend(race, s) * 61, -0.063, 0.063)
  const c = Math.cos(a),
    b = Math.sin(a)
  return new Matrix4().set(
    x * c + p * b,
    p * c - x * b,
    -u * m,
    half * race.course(s),
    q * b,
    q * c,
    -v * m,
    rise(s),
    z * c + r * b,
    r * c - z * b,
    m,
    -s,
    0,
    0,
    0,
    1
  )
}

// Reserve the chord across the inside of a turn. Tall objects cannot sit on
// that chord or a driver hugging the apex could lose the next pair of gates.
export function clearWidth(race: Race, s: number, d: number) {
  const near = half * (race.course(s - 48) + race.course(s + 48) - 2 * race.course(s))
  return 8.6 + MathUtils.clamp(d * near * 0.55 + 1.23, 0, 8.1)
}

// Station, not elapsed time, is the common clock for the changing light.
// Split-screen drivers can be in three different weather systems at once.
export const midnight = (s: number) => MathUtils.smoothstep(s, 967, 1117) * (1 - MathUtils.smoothstep(s, 2461, 2593))

export const rainfall = (s: number) =>
  (0.32 * MathUtils.smoothstep(s, 1214, 1253) + 0.68 * MathUtils.smoothstep(s, 1268, 1560)) *
  (1 - 0.36 * MathUtils.smoothstep(s, 2150, 2374)) *
  (1 - MathUtils.smoothstep(s, 2361, 2390))
