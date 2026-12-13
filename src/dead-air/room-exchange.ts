import { art, Kit, rgb, glow, shine, sides, type Vec } from './room-kit'
import { bronze, chrome } from './room-fixtures'
import { print } from './room-prints'
import { placard } from './room-venue-print'
import { prop } from './room-stories'

const { ink, cold, gold, green, brass, steel, red, black, lead } = rgb

// The two workshops were once on a private switchboard. The coloured
// lenses tied to each circuit light up in both rooms.
export function exchange(s: Kit) {
  const enamel = shine(0xb72d2e, 0.56)
  s.box(0, 0, -0.17, 0.77, 0.13, 0.69, ink, 0.06)
  s.box(0, 0.1, -0.17, 0.54, 0.79, 0.48, lead, 0.046)
  s.front(0, 0.19, 0.075, 0.39, 0.61, art(print.grate))
  s.box(0, 0.87, -0.16, 0.95, 0.1, 0.79, bronze, 0.09)
  s.box(0, 0.97, -0.21, 0.85, 1.08, 0.48, ink, 0.066)
  s.box(0, 1.02, -0.16, 0.79, 0.97, 0.41, enamel, 0.06)
  s.front(0, 1.065, 0.053, 0.68, 0.86, 0xe85237)
  s.front(0.108, 1.28, 0.059, 0.391, 0.595, black)
  s.front(0.108, 1.289, 0.063, 0.367, 0.566, art(print.steel))
  s.front(0.108, 1.677, 0.071, 0.322, 0.155, art(placard.number, 0xffffff, 0.82))
  s.front(0.108, 1.413, 0.078, 0.304, 0.163, art(placard.radio, 0xffffff, 0.86))
  for (let i = 0; i < 3; i++) {
    s.box(-0.008 + i * 0.115, 1.327, 0.078, 0.081, 0.033, 0.036, ink)
    s.when(
      (n) =>
        !!(
          n &
          (i === 0
            ? prop.first | prop.second | prop.connected
            : i === 1
              ? prop.second | prop.connected
              : prop.connected)
        ),
      (v) => v.front(-0.008 + i * 0.115, 1.332, 0.101, 0.078, 0.029, glow(green, 2))
    )
  }
  for (const d of sides) {
    const x = 0.108 + d * 0.091
    s.dial(x, 1.62, 0.074, 0.032, 0.017, ink)
    s.when(
      (n) => !!(n & (d < 0 ? prop.car | prop.grid : prop.film | prop.faces)),
      (v) => v.dial(x, 1.62, 0.092, 0.026, 0.008, glow(d < 0 ? cold : gold, 2))
    )
    s.dial(d * 0.29, 1.105, 0.056, 0.022, 0.009, steel)
    s.dial(d * 0.29, 1.898, 0.056, 0.022, 0.009, steel)
    s.box(0.098 + d * 0.074, 1.13, 0.061, 0.11, 0.092, 0.06, lead)
    s.front(0.098 + d * 0.074, 1.15, 0.095, 0.082, 0.043, d < 0 ? chrome : bronze)
    s.tube([d * 0.415, 1.91, -0.21], [d * 0.415, 2.13, -0.09], 0.037, brass)
  }
  s.box(0, 2.071, -0.081, 1.093, 0.138, 0.8, ink, 0.052)
  s.box(0, 2.096, -0.09, 1.112, 0.018, 0.82, bronze)
  s.box(0, 2.044, 0.16, 0.817, 0.032, 0.17, glow(gold, 1.91))
  s.halo(0, 2.028, 0.187, 1.1, 0.37, gold, 0.34)
  s.halo(0.125, 1.559, 0.131, 0.48, 0.47, cold, 0.13)
  s.box(-0.223, 1.532, 0.096, 0.16, 0.076, 0.16, bronze)
  s.tube([-0.218, 1.228, 0.189], [-0.218, 1.705, 0.189], 0.067, shine(0x291e34, 0.4), 10)
  for (const y of [1.223, 1.736]) {
    s.dial(-0.22, y, 0.077, 0.113, 0.148, ink, 14)
    s.dial(-0.22, y, 0.191, 0.116, 0.018, red, 14)
    s.dial(-0.22, y, 0.219, 0.088, 0.024, black, 14)
  }
  const coil: Vec[] = [[-0.23, 1.193, 0.17]]
  for (let j = 0; j <= 96; j++) {
    const a = (j * Math.PI) / 96
    coil.push([
      -0.32 - a * 0.06 + 0.027 * Math.cos(a * 26),
      1.115 - 0.437 * Math.sin(a),
      0.16 - 0.07 * a + 0.027 * Math.sin(a * 26),
    ])
  }
  coil.push([-0.389, 1.222, -0.119])
  s.wire(coil, 0.013, ink, 4)
  s.when(
    (n) => !!(n & prop.connected),
    (v) => {
      v.box(0, 2.218, -0.12, 0.24, 0.084, 0.18, lead)
      v.drum(0, 2.286, -0.12, 0.085, 0.149, glow(green, 2, 4), 12, 0.069)
      v.front(0, 1.98, 0.051, 0.51, 0.035, glow(green, 2))
    }
  )
}
