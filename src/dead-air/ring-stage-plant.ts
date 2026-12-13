import {
  art,
  BandMesh,
  ink,
  iron,
  night,
  marine,
  lit,
  pewter,
  sides,
  steel,
  turn,
  white,
  type Paint,
  type Point,
} from './ring-stage-kit'

// Billboards and luminaires carry separate halos, so a nearby actor can
// occlude the light pool as well as its source.
export function halo(g: BandMesh, x: number, y: number, z: number, w: number, h: number, rgb: number, power = 0.73) {
  g.face(x, y - h * 0.5, z, w, h, art(3, rgb, 1), power)
}
export function marque(
  k: BandMesh,
  g: BandMesh,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  id: number,
  glow: number,
  fade = 1
) {
  k.box(x, y - 0.07, z - 0.143, w + 0.123, h + 0.14, 0.226, iron, true)
  k.face(x, y - 0.033, z - 0.021, w + 0.054, h + 0.071, ink)
  k.face(x, y, z, w, h, art(id, 0xffffff, 4), fade)
  for (const d of sides) {
    k.box(x + d * (w * 0.5 + 0.047), y - 0.048, z, 0.043, h + 0.102, 0.047, steel, true)
    k.face(x + d * (w * 0.5 + 0.049), y + 0.023, z + 0.026, 0.016, h - 0.046, lit(glow, 2))
    k.box(x, y + (d > 0 ? h + 0.017 : -0.05), z, w + 0.093, 0.03, 0.048, night)
    k.face(x, y + (d > 0 ? h + 0.026 : -0.052), z + 0.026, w, 0.014, d > 0 ? pewter : lit(glow))
  }
  halo(g, x, y + h * 0.421, z + 0.041, w * 1.67, h * 2.35, glow, 0.383)
}

export function cooler(k: BandMesh, x: number, y: number, z: number, scale: number) {
  k.at(
    x,
    y,
    z,
    0,
    () => {
      k.box(0, 0, 0, 1.121, 0.787, 0.516, steel, true)
      k.box(0, 0.728, 0, 1.186, 0.099, 0.582, iron, true)
      k.face(0, 0.031, 0.271, 1.077, 0.672, night)
      k.face(0.332, 0.096, 0.292, 0.355, 0.552, art(9))
      k.face(-0.177, 0.069, 0.294, 0.609, 0.601, art(10))
      k.at(-0.176, 0.367, 0.312, 0, () =>
        k.move(5, x * 0.314, () => {
          for (let j = 0; j < 7; j++) {
            const a = (j * turn) / 7
            const pt = (b: number, r: number): Point => [r * Math.sin(a + b), r * Math.cos(a + b), 0]
            k.quad(pt(0, 0.062), pt(0.341, 0.194), pt(0.172, 0.25), pt(-0.33, 0.266), iron)
          }
        })
      )
      k.hoop(-0.176, 0.368, 0.321, 0.256, 0.013, pewter, 14)
      k.hoop(-0.176, 0.368, 0.325, 0.167, 0.017, night, 14)
      k.face(-0.175, 0.328, 0.333, 0.082, 0.081, ink)
      k.face(0.223, 0.521, 0.309, 0.074, 0.032, lit(0xe06336))
      for (const d of sides) k.box(d * 0.391, -0.102, 0.003, 0.138, 0.119, 0.488, night)
      k.bar([0.42, 0.246, 0.14], [0.651, 0.246, 0.18], 0.041, steel)
      k.bar([0.651, 0.246, 0.18], [0.697, -0.276, 0.14], 0.047, iron)
    },
    scale
  )
}
export function lamp(k: BandMesh, g: BandMesh, x: number, y: number, z: number, scale: number, rgb: number) {
  k.at(
    x,
    y,
    z,
    0,
    () => {
      k.box(0, -0.116, 0, 0.661, 0.232, 0.315, ink, true)
      k.face(0, -0.086, 0.164, 0.614, 0.171, iron)
      k.box(0, 0.076, 0.029, 0.688, 0.046, 0.387, steel)
      for (let i = 0; i < 4; i++) {
        const u = (i - 1.5) * 0.148
        k.face(u, -0.064, 0.177, 0.122, 0.128, lit(rgb))
        k.face(u, -0.036, 0.182, 0.098, 0.067, white)
        k.face(u, -0.086, 0.172, 0.12, 0.011, pewter)
      }
      for (const d of sides) {
        k.box(d * 0.324, -0.19, 0, 0.034, 0.163, 0.139, iron)
        k.box(d * 0.312, -0.02, 0.079, 0.077, 0.034, 0.145, night)
      }
      k.box(0, -0.21, 0, 0.661, 0.037, 0.122, iron)
    },
    scale
  )
  halo(g, x, y, z + 0.218 * scale, 1.37 * scale, 0.926 * scale, rgb, 0.619)
}

export function lattice(k: BandMesh, x: number, y: number, z: number, w: number, h: number, p: Paint) {
  const n = Math.max(2, Math.round((h / w) * 0.87))
  const step = h / n
  for (const d of sides) {
    const u = d * w * 0.5
    k.box(x + u, y, z, 0.041, h, 0.136, p, true)
    k.face(x + u, y, z + 0.07, 0.018, h, steel)
    for (let i = 0; i < n; i++)
      k.bar([x + u, y + i * step, z], [x - u, y + (i + 1) * step, z], 0.024, d > 0 ? iron : marine)
  }
  for (const a of [y, y + h * 0.5, y + h]) k.box(x, a, z, w + 0.096, 0.049, 0.169, iron, true)
}
