import { rng } from './engine'
import {
  art,
  BandMesh,
  ink,
  iron,
  night,
  marine,
  pink,
  lit,
  steel,
  sides,
  turn,
  type Paint,
  type Point,
} from './ring-stage-kit'

// Small articulated rigs for people behind the barricade. Sleeves share the
// torso's movement until the elbow. Above it the shader can swing each hand
// around the shoulder without disconnecting the limbs.
const coats = [0x452367, 0x98245e, 0xa15e32, 0x1a5d78, 0x322b4a, 0x442e61, 0x20525d, 0x8e344e, 0x294872, 0x773765]
const neon = [0xff427d, 0x26ddef, 0xea7833, 0xba56fa, 0x54f6bd, 0x4393fa]
const skins = [0xb27370, 0xba7970, 0x955357, 0x753e4b, 0xcd8881, 0x854d50]
const hair = [0x321933, 0x271932, 0x170f22, 0x73417e, 0x612744, 0xad6939, 0x25558a, 0x92264f]

function umbrella(k: BandMesh, x: number, y: number, z: number, r: number, tone: number) {
  k.bar([x, y - 0.632, z], [x, y + 0.063, z], 0.019, iron)
  const pt = (i: number, q: number): Point => [
    x + Math.sin((i * turn) / 12) * q * r,
    y - 0.358 * r * q * q,
    z + Math.cos((i * turn) / 12) * q * r,
  ]
  for (let i = 0; i < 12; i++) {
    const p = i % 2 ? tone : night
    k.quad(pt(i, 0), pt(i, 0.6), pt(i + 1, 0.6), pt(i + 1, 0), p, 1.237)
    k.quad(pt(i, 0.6), pt(i, 1), pt(i + 1, 1), pt(i + 1, 0.6), p)
    k.bar(pt(i, 1), pt(i + 1, 1), 0.014, 0xffb486)
    if (i > 9 || i < 3) k.bar(pt(i, 0), pt(i, 1), 0.008, 0xb2647b)
  }
  k.bar([x, y, z], [x, y + 0.048, z], 0.027, ink)
}

export function crowd(
  k: BandMesh,
  x: number,
  y: number,
  z: number,
  count: number,
  spacing: number,
  seed: number,
  rain = false,
  size = 1
) {
  const rand = rng(seed * 71311)
  const pick = <T>(list: T[]) => list[Math.floor(rand() * list.length)]
  const low = k.low
  for (let j = 0; j < count; j++) {
    const large = rand() > 0.543
    const scale = size * (0.87 + 0.222 * rand())
    const jacket = pick(coats),
      skin = pick(skins),
      stripe = pick(neon),
      locks = pick(hair)
    const style = Math.floor(rand() * 7)
    const dance = rand()
    const mood = rand()
    const umbrellaOpen = rain && count > 3 && j === (seed % 2 ? 2 : 3)
    const side = rand() < 0.5 ? -1 : 1
    const angle = (j / count - 0.5) * -0.621 + rand() * 0.741 - 0.371
    const cheering = mood > 0.363 && !umbrellaOpen
    const face = rand() > 0.684
    const n = low ? 5 : 7
    const w = large ? 1.18 : 0.934
    const offset = x + (j - (count - 1) * 0.5) * spacing
    k.at(
      offset,
      y,
      z + (rand() - 0.5) * 0.117,
      angle,
      () => {
        k.top(0, 0.006, 0.02, 0.326, 0.177, ink)
        // The exposed groups catch more of the quay lights. Keep the
        // audience behind the fighters on the roof in shadow.
        k.gain((large ? 0.598 : 0.669) * (rain ? 1.26 : 1), () => {
          k.move(1, dance, () => {
            for (const d of sides) {
              const sock = d * 0.086
              k.bar([d * 0.058, 0.46, 0], [sock, 0.238, 0.024], 0.117, night, 0.094, true)
              k.bar([sock, 0.238, 0.024], [d * 0.091, 0.033, 0], 0.094, ink, 0.073)
              k.box(d * 0.091, 0, 0.036, 0.098, 0.067, 0.137, ink, true)
              k.face(sock, 0.081, 0.061, 0.071, 0.016, stripe)
            }
            k.lathe(
              [
                [0.369, 0.101 * w, 0.071],
                [0.549, 0.091 * w, 0.064],
                [0.699, 0.138 * w, 0.073],
                [0.754, 0.109 * w, 0.069],
                [0.782, 0.059, 0.044],
              ],
              jacket,
              n
            )
            k.face(0.001, 0.419, 0.072, 0.062, 0.326, night)
            k.face(-0.031, 0.446, 0.074, 0.011, 0.293, steel)
            k.face(0.069, 0.634, 0.071, 0.044, 0.022, stripe)
            k.box(0.003, 0.396, 0.011, 0.211 * w, 0.037, 0.158, ink, true)
            if (j % 3 === 0) {
              k.face(0, 0.544, 0.081, 0.216 * w, 0.062, stripe)
              k.bar([-0.099 * w, 0.633, 0.054], [0.099 * w, 0.381, 0.066], 0.037, ink)
            } else {
              k.bar([-0.079, 0.771, 0.027], [0, 0.718, 0.091], 0.043, stripe)
              k.bar([0.079, 0.771, 0.027], [0, 0.718, 0.091], 0.043, stripe)
            }
            if (!low && j % 3 !== 0) {
              k.bar([-0.12, 0.717, 0.061], [-0.021, 0.651, 0.081], 0.018, stripe, 0.012)
              k.bar([0.12, 0.717, 0.061], [0.022, 0.647, 0.08], 0.018, stripe, 0.012)
              k.box(-0.09, 0.365, 0.05, 0.074, 0.084, 0.093, iron, true)
            }
            k.bar([0, 0.728, 0], [0, 0.824, 0.021], 0.089, skin, 0.073)
            // Distinct hair silhouettes and a small lit side to the cheek.
            k.lathe(
              [
                [0.779, 0.035, 0.041, 0, 0.053],
                [0.816, 0.066, 0.073, 0, 0.029],
                [0.889, 0.078, 0.073, 0, 0.012],
                [0.927, 0.056, 0.055, 0, 0],
              ],
              skin,
              n
            )
            k.lathe(
              [
                [0.832, 0.079, 0.049, 0, -0.034],
                [0.895, 0.09, 0.089],
                [0.959, 0.076, 0.079, 0, -0.01],
                [0.984, 0.027, 0.039, 0, -0.023],
              ],
              locks,
              n
            )
            k.face(0.002, 0.858, 0.101, 0.121, 0.011, night)
            if (cheering) {
              k.face(0.005, 0.802, 0.102, 0.052, 0.026, 0x451330)
              k.face(0.005, 0.823, 0.104, 0.047, 0.009, 0xf5c1a8)
            } else k.face(0.005, 0.815, 0.102, 0.049, 0.008, 0x632438)
            if (!low) {
              k.face(-0.058, 0.823, 0.101, 0.016, 0.009, 0xe88987)
              k.face(0.058, 0.823, 0.101, 0.016, 0.009, 0xe88987)
              k.face(-0.071, 0.88, 0.054, 0.017, 0.041, 0xe0a47c)
              k.face(0.074, 0.801, 0.046, 0.017, 0.034, lit(stripe))
            }
            if (face) {
              k.face(0, 0.841, 0.107, 0.143, 0.038, ink)
              k.face(0, 0.859, 0.111, 0.144, 0.012, lit(stripe))
            } else {
              for (const d of sides) k.face(d * 0.035, 0.842, 0.103, 0.027, 0.008, ink)
              k.face(0.062, 0.856, 0.102, 0.011, 0.031, 0xe29b9c)
            }
            if (style === 0 || style === 4) {
              k.lathe(
                [
                  [0.881, 0.102, 0.067, 0, -0.001],
                  [0.933, 0.097, 0.097],
                  [0.987, 0.086, 0.084],
                  [1.008, 0.04, 0.045],
                ],
                large ? jacket : iron,
                n
              )
              k.top(0.004, 0.904, 0.088, 0.178, 0.128, jacket)
              k.face(0.002, 0.895, 0.098, 0.193, 0.018, stripe)
            } else if (style === 1 || style === 6) {
              for (const d of sides)
                k.bar([d * 0.063, 0.913, 0.018], [d * 0.108, 0.674, 0.009], 0.076, locks, 0.038, true)
              k.lathe(
                [
                  [0.968, 0.053, 0.046, 0.039, -0.04],
                  [1.011, 0.062, 0.061, 0.047, -0.044],
                  [1.062, 0.037, 0.039, 0.047, -0.048],
                ],
                locks,
                n
              )
              k.face(0.018, 0.956, 0.068, 0.107, 0.012, stripe)
            } else if (style === 2) {
              for (const d of sides) {
                k.bar([d * 0.074, 0.923, 0.012], [d * 0.07, 0.838, 0.019], 0.048, night, 0.069)
                k.face(d * 0.083, 0.852, 0.067, 0.031, 0.019, stripe)
              }
              k.bar([-0.09, 0.937, 0.017], [0.053, 0.998, -0.03], 0.031, stripe)
            } else if (style === 3) {
              for (let f = 0; f < 3; f++)
                k.bar(
                  [f * 0.03 - 0.032, 0.931, 0.001],
                  [f * 0.048 - 0.042, 1.048 - Math.abs(f - 1) * 0.035, -0.054],
                  0.057,
                  locks,
                  0.008
                )
            } else k.face(-0.012, 0.906, 0.094, 0.145, 0.024, stripe)
          })
          for (const d of sides) {
            const lifted = cheering && (side === d || mood > 0.838)
            const filming = !cheering && !umbrellaOpen && mood < 0.158 && side === d
            const shoulder: Point = [d * 0.128 * w, 0.71, 0.005]
            const elbow: Point = lifted ? [d * 0.231, 0.823, 0.077] : [d * 0.154, 0.534, 0.099]
            const hand: Point = lifted
              ? [d * 0.207, 0.994 + (mood - 0.65) * 0.169, 0.145]
              : umbrellaOpen && side === d
              ? [d * 0.109, 0.674, 0.077]
              : filming
              ? [d * 0.147, 0.821, 0.157]
              : [d * (side === d ? 0.098 : 0.051), 0.611, 0.164]
            k.move(lifted ? (d < 0 ? 2 : 3) : 1, dance, () => {
              k.bar(shoulder, elbow, 0.093, jacket, 0.073, true)
              k.bar(elbow, hand, 0.079, style % 2 ? jacket : skin, 0.05, true)
              k.box(hand[0], hand[1] - 0.041, hand[2], 0.062, 0.074, 0.064, skin, true)
              if (!low) {
                const band: Point = [elbow[0] * 0.27 + hand[0] * 0.73, elbow[1] * 0.27 + hand[1] * 0.73, 0.177]
                k.face(...band, 0.059, 0.017, stripe)
              }
              if (!low && lifted) {
                for (let i = 0; i < 3; i++) {
                  k.face(hand[0] + (i - 1) * 0.018, hand[1] + 0.016, hand[2] + 0.035, 0.014, 0.028, 0xcd876a)
                }
                k.face(hand[0] - d * 0.034, hand[1], hand[2] + 0.031, 0.02, 0.036, skin)
                k.face(hand[0], hand[1] - 0.041, hand[2] + 0.037, 0.067, 0.017, ink)
              }
              if (filming) {
                k.box(hand[0], hand[1] - 0.052, hand[2] + 0.039, 0.061, 0.112, 0.02, ink)
                k.face(hand[0], hand[1] + 0.027, hand[2] + 0.051, 0.029, 0.019, lit(0x75edff, 13))
              }
              if (lifted && mood > 0.582 && d === side) {
                const bright: Paint = lit(stripe, 2)
                k.bar(
                  [hand[0], hand[1] + 0.023, hand[2]],
                  [hand[0] + d * 0.035, hand[1] + 0.218, hand[2] + 0.04],
                  0.029,
                  bright,
                  0.024
                )
                k.face(hand[0] + d * 0.029, hand[1] - 0.036, hand[2] + 0.036, 0.016, 0.081, ink)
              }
            })
          }
          if (umbrellaOpen)
            k.move(1, dance, () =>
              umbrella(k, 0.109 * side, 1.252, 0.077, 0.374 + 0.058 * dance, style % 2 ? 0xd4376a : 0x257ba0)
            )
        })
      },
      scale
    )
  }
}

export function fences(k: BandMesh, x: number, y: number, z: number, length: number, bars: number) {
  const start = x - length * 0.5
  const w = length / bars
  for (let i = 0; i < bars; i++) {
    const a = start + i * w
    k.bar([a, y, z], [a, y + 0.649, z], 0.041, steel, 0.037, true)
    k.bar([a + 0.03, y + 0.076, z], [a + w - 0.05, y + 0.076, z], 0.035, iron)
    k.face(a + w * 0.5, y + 0.094, z - 0.034, w, 0.461, art(14, 0xa37fbc))
    k.box(a, y, z, 0.086, 0.144, 0.106, iron)
    k.face(a, y + 0.544, z + 0.023, 0.055, 0.034, i % 2 ? pink : 0x7d516b)
  }
  k.bar([x + length * 0.5, y, z], [x + length * 0.5, y + 0.634, z], 0.041, steel, 0.037, true)
  k.box(x, y + 0.568, z, length, 0.041, 0.046, marine)
  k.face(x, y + 0.603, z + 0.026, length, 0.011, 0xb47c9a)
}
