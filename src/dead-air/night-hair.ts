import type { Bone } from 'three'
import { Pattern, sides } from './actors-mesh'
import { brush, berry, front, fuel, moon, radio, smoke } from './hair-cut'

// Extra calligraphic contours on the locks closest to the window. Their
// tips are deliberately short of the cheek, glasses and moving lashes.
export function detailHair(g: Pattern, id: number, locks?: Bone) {
  if (id === 1) return
  g.rim = 0.83
  const paint = brush(g, id === 0 ? fuel : id === 2 ? berry : id === 6 ? moon : id === 7 ? smoke : radio, locks)
  if (id === 0 || id === 2) {
    const shift = id === 0 ? 0 : -1.6
    paint(
      [
        [-2, 27, 13, 0.08],
        [-2.31, 24.21, 14.61, 0.21],
        [-2.7 + shift * 0.2, 21.21, 14.88, 0.14],
        [-2.14 + shift * 0.51, 18.42, 14.87, 0.13],
        [-2.29 + shift * 0.61, 16.16, 14.54, 0.02],
      ],
      front,
      3
    )
    paint(
      [
        [1.03, 26.61, 12.41, 0.03],
        [1.84, 23.41, 14.52, 0.23],
        [2.61 + shift * 0.8, 20.61, 14.09, 0.21],
        [1.51 + shift, 17.14, 13.71, 0.11],
        [1.71 + shift, 15.1, 13.64, 0.01],
      ],
      front,
      1
    )
  }
  if (id === 7) {
    paint(
      [
        [-2, 31, 11.44, 0.14],
        [-5, 29.3, 14.74, 0.34],
        [-4.7, 26.13, 15.26, 0.21],
        [-3.14, 23.13, 15, 0.24],
        [-3.4, 20.64, 14.11, 0.01],
      ],
      front,
      3
    )
    return
  }
  for (const s of sides) {
    if (id === 2 && s > 0) continue
    const n = id === 6 ? 0.36 : 1
    const z = id === 6 ? 5.87 : 8.61
    paint(
      [
        [s * 11.37, 23.41, 7.23, 0.12],
        [s * 13.23, 18.67, z + 0.61, 0.23],
        [s * 12.01, 14.77, z + 0.43, 0.14],
        [s * (12.42 - 2 * n), 11.91, z + 0.03, 0.09],
        [s * (12.28 - 2 * n), 10.02, z - 0.56, 0.01],
      ],
      front,
      2
    )
  }
}
