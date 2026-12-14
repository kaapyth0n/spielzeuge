import { Batch, type Vec, ink, iron, white, edge, sides, dark, pink } from './architecture-mesh'
import { hearing } from './port-probe-print'
import { type Feed, type Drive, tones, green, rose, amber } from './port-probe-line'
import { halo } from './architecture-atlas'

const tau = Math.PI * 2
function arc(
  b: Batch,
  x: number,
  y: number,
  z: number,
  r: number,
  width: number,
  first: number,
  end: number,
  color: number,
  segments = 32
) {
  let a: Vec = [x + Math.cos(first) * r, y + Math.sin(first) * r, z]
  for (let i = 1; i <= segments; i++) {
    const u = first + (end - first) * (i / segments)
    const v: Vec = [x + Math.cos(u) * r, y + Math.sin(u) * r, z]
    b.beam(a, v, width, color, 5)
    a = v
  }
}

// Port communications were built around armoured ship's instruments. A
// ceramic lead-in, cast housing and enamel visor support each neon clock.
export function instrument(id: number, b: Batch, fx: Batch, feed: Feed) {
  const tone = tones[id]
  const height = [3.04, 3.06, 3.11, 3.84][id]
  const y0 = [2.39, 2.25, 1.05, 3.19][id]
  const z0 = [0.04, 0.21, -0.022, 0][id]
  const pending: Drive = (_, __, step, choice) => (choice ? 0 : 0.32 + step * 0.67)
  const haloStep: Drive = (_, __, step, choice) => (choice ? 0 : 0.07 + step * 0.92)
  const arrived: Drive = (_, t, __, choice, still) => (choice === 1 ? 0.59 + (still ? 0 : 0.1 * Math.sin(t * 2.35)) : 0)
  const privateLine: Drive = (_, t, __, choice, still) =>
    choice === 2 ? 0.49 + (still ? 0 : 0.07 * Math.sin(t * 1.76)) : 0
  const answered = id === 2 ? amber : green
  const hidden = id === 2 ? rose : 0xb39cff
  const z = id === 3 ? 0.008 : z0
  if (id === 3) {
    b.drum(0, 3.21, 0, 0.068, 0.66, iron, 8)
    b.drum(0, 3.36, 0, 0.081, 0.139, edge, 8)
    for (const f of sides) {
      const x = 0.385 * f
      const burst: Drive = (_, t, step, choice, still) =>
        choice ? 0 : still ? 0.47 : ((t + 0.96) % 4.32 < 0.36 ? -1 : 1) === f ? step : 0
      feed(id, burst, () => {
        fx.front(x, 2.703, 0.52, 0.139, 0.139, 0xffdbcb)
        fx.glow(x, 2.78, 0.59, 1.73, 1.68, pink, 0.57)
        fx.spill(x * 2, 1.42, 2.7, 3.42, pink, 0.34, 0.032)
        for (let i = 0; i < 16; i++) {
          const point = (j: number): Vec => {
            const a = (j * tau) / 16,
              dx = Math.cos(a) * 0.333
            return [x + dx, 2.85 + Math.sin(a) * 0.333, z + 0.548 - dx * f * 0.45]
          }
          fx.beam(point(i), point(i + 1), 0.027, 0xffb276, 4)
        }
      })
      // Two superposed light footprints with the same delay as the repeat.
      for (let j = 0; j < 4; j++)
        feed(
          id,
          (r, t, s, v, still) => burst(r, t, s, v, still) * (0.39 - 0.07 * j),
          () => {
            for (let i = 0; i < 12; i++) {
              const point = (u: number, d: number): Vec => {
                const a = (u / 12 - 0.5) * 1.01 + f * 0.42
                return [x + Math.sin(a) * d, 0.021, 0.63 + Math.cos(a) * d]
              }
              const d = 1.07 + j * 0.42
              fx.quad(point(i, d), point(i + 1, d), point(i + 1, d + 0.058), point(i, d + 0.058), pink)
            }
          }
        )
    }
    feed(id, pending, () => {
      fx.front(0, 0.761, 0.176, 0.4, 0.033, amber)
      fx.glow(0, 0.78, 0.197, 1.63, 0.65, pink, 0.54)
    })
    return
  }
  for (const s of sides) {
    const x = (id === 2 ? 0.566 : 0.321) * s
    b.drum(x, y0, z, 0.045, height - y0, iron, 8)
    b.beam([x, height - 0.39, z], [s * 0.23, height - 0.09, z + 0.188], 0.057, edge)
    for (const at of [y0 + 0.02, height - 0.581]) b.drum(x, at, z, 0.072, 0.077, ink, 8)
    if (id === 2) for (let k = 0; k < 4; k++) b.drum(x, 1.08 + k * 0.082, z, 0.061, 0.041, amber, 6)
    b.beam([x, height, z], [0, height + 0.73, z], 0.042, iron)
    b.beam([x, height - 0.37, z], [0, height - 0.41, z], 0.046, ink)
  }
  b.drum(0, height + 0.24, z, 0.036, 0.562, iron, 8)
  for (let k = 0; k < 3; k++) b.drum(0, height + 0.49 + k * 0.11, z, 0.091, 0.054, edge, 8)
  b.beam([0, height, z - 0.16], [0, height, z + 0.214], 0.548, iron, 32)
  b.beam([0, height, z - 0.193], [0, height, z - 0.14], 0.51, ink, 28)
  b.beam([0, height, z + 0.17], [0, height, z + 0.246], 0.565, ink, 32)
  // Fill the cap of the tube on both sides, including behind the lip.
  for (const [d, shade] of [
    [-0.19, ink],
    [0.241, dark],
  ]) {
    const p = (j: number): Vec => [0.558 * Math.cos((j * tau) / 32), height + 0.558 * Math.sin((j * tau) / 32), z + d]
    for (let i = 0; i < 16; i++) b.quad(p(i), p(i + 1), p(31 - i), p(32 - i), shade)
  }
  b.front(0, height - 0.417, z + 0.25, 0.834, 0.834, white, hearing[id])
  b.front(0, height - 0.344, z - 0.203, -0.688, 0.688, edge, hearing[id])
  arc(b, 0, height, z + 0.203, 0.524, 0.048, 0, tau, iron)
  arc(b, 0, height, z + 0.245, 0.447, 0.041, 0, tau, edge)
  arc(b, 0, height, z + 0.261, 0.497, 0.026, 0, tau, dark)
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12
    b.box(0.545 * Math.cos(a), height + 0.545 * Math.sin(a) - 0.029, z + 0.235, 0.051, 0.056, 0.037, edge)
  }
  for (let i = 0; i < 22; i++) {
    const point = (u: number, d: number): Vec => {
      const a = 0.27 + (u / 22) * (Math.PI - 0.54)
      return [Math.cos(a) * 0.57, height + 0.57 * Math.sin(a), z + d]
    }
    b.quad(point(i, -0.18), point(i, 0.4), point(i + 1, 0.4), point(i + 1, -0.18), i % 4 ? iron : dark)
  }
  for (const [drive, tint] of [
    [pending, tone],
    [arrived, answered],
    [privateLine, hidden],
  ] as const) {
    feed(id, drive, () => {
      arc(fx, 0, height, z + 0.283, 0.497, 0.023, 0, tau, tint)
      fx.glow(0, height, z + 0.32, 2.57, 2.46, tint, 0.31)
      fx.glow(0, height, z - 0.245, 2.33, 2.22, tint, 0.35)
      fx.spill(0, 1.01, 4.327, 4.63, tint, 0.43, 0.037)
      for (const f of sides) {
        // Three forward-facing louvers fold round to the side. The
        // small profile can be seen along the quay at grazing angles.
        const x = f * 0.51
        for (let k = 0; k < 3; k++) {
          const yy = height - 0.119 + k * 0.119
          fx.beam([x, yy, z - 0.17], [x, yy, z + 0.223], 0.036, tint, 4)
        }
        fx.quad(
          [x, height - 1, z - 1],
          [x, height - 1, z + 1],
          [x, height + 1, z + 1],
          [x, height + 1, z - 1],
          tint,
          halo,
          1,
          0.31
        )
      }
    })
  }
  feed(id, haloStep, () => {
    fx.glow(0, height, z + 0.36, 3.63, 3.47, tone, 0.25)
    for (const f of sides) {
      const x = [0.52, 1.02, 0.58][id] * f
      const a = id === 2 ? 1.12 : 0.17,
        d = [2.06, 1.99, 1.54][id],
        w = [0.39, 0.552, 0.047][id]
      fx.beam([x, a, w], [x, a + d, w], 0.027, tone)
      fx.glow(x, a + 0.5 * d, w + 0.014, 0.85, 2.76, tone, 0.52)
    }
  })
}
