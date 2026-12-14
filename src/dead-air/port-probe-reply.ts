import { Batch, type Vec, ink, iron, white, edge, gold } from './architecture-mesh'
import { type Feed, green, rose, amber } from './port-probe-line'

// The first envelope of signalStep(2) is the knock at 88.8 on
// the left. The answer at 91.0 travels over the other pickup.
function receiver(side: number, t: number, step: number, still: boolean) {
  if (still) return 0.33
  return ((t + 1.65) % 5.15 < 1.21 ? -1 : 1) === side ? step : 0
}

// Two grounded mooring cables and their windows of glass run into the
// canal exactly under the receiver. The central shipping lane stays free.
// With the emergency circuit restored the moorings act as landing lights.
// In private mode two phrases answer each other across the water instead.
export function flotilla(b: Batch, fx: Batch, feed: Feed) {
  for (const s of [-1, 1]) {
    const x = 56 + 2.86 * s
    for (const bank of [-1, 1]) {
      const z = 7.39 * bank
      b.box(x, 0.01, z, 0.34, 0.33, 0.32, ink)
      b.box(x, 0.19, z, 0.253, 0.524, 0.245, iron)
      b.box(x, 0.68, z, 0.308, 0.085, 0.282, edge)
      b.box(x, 0.39, z, 0.261, 0.086, 0.254, gold)
      b.beam([x, 0.739, z], [x, 0.071, z * 0.839], 0.038, iron)
      b.beam([x, 0.157, z], [x, 0.105, z * 0.839], 0.056, ink)
    }
    for (let i = 0; i < 6; i++) {
      const z = [6.37, 4.35, 2.29, -2.17, -4.41, -6.45][i]
      const x0 = x + 0.23 * s * Math.sin(z * 0.63)
      b.drum(x0, -0.183, z, 0.209, 0.28, iron, 10)
      b.drum(x0, 0.071, z, 0.197, 0.09, 0xb24e32, 10)
      b.drum(x0, 0.16, z, 0.152, 0.04, edge, 10)
      b.drum(x0, 0.192, z, 0.099, 0.156, 0x292843, 8)
      b.drum(x0, 0.341, z, 0.119, 0.043, ink, 8)
      for (const f of [-1, 1]) b.beam([x0 + 0.142 * f, 0.174, z], [x0 + 0.105 * f, 0.397, z], 0.016, iron)
      for (const mode of [0, 1, 2]) {
        const col = mode === 0 ? 0x52dafa : mode === 1 ? amber : s === 1 ? rose : 0x9d94ff
        const lag = i * 0.161 + (s === -1 ? 0 : 1.168)
        feed(
          2,
          (_, t, step, selected, still) => {
            if (selected !== mode) return 0
            if (!selected) return 0.064 + 0.81 * receiver(s, t, step, still)
            if (still) return 0.73
            const a = (t - (mode === 1 ? (5 - i) * 0.122 : lag)) * Math.PI * (mode === 1 ? 1.18 : 0.844)
            return 0.4 + 0.6 * (0.5 + 0.5 * Math.cos(a)) ** 4
          },
          () => {
            fx.drum(x0, 0.175, z, 0.116, 0.173, col, 8)
            fx.glow(x0, 0.261, z + 0.042, 1.71, 1.42, col, 0.82)
            fx.spill(x0, z + 0.11, 1.96, 3.86, col, 0.62, 0.014)
            fx.spill(x0, z + 0.049, 0.65, 2.16, col, 0.79, 0.016)
            // Deliberately broken, non-concentric bands of light. They read
            // as reflected caustics even with the cheap mobile mirror.
            for (let k = 0; k < 11; k++) {
              const dz = (k - 5) * 0.212
              const dx = 0.065 * Math.sin(x0 * dz)
              fx.top(
                x0 + dx,
                0.015,
                z + dz,
                0.27 + 0.17 * Math.sin(k * 14.43 + i),
                0.019 + 0.013 * Math.cos(k * 11),
                col,
                undefined,
                1,
                0.46
              )
            }
          }
        )
      }
    }
  }
}

export function witness(b: Batch, fx: Batch, feed: Feed) {
  // Redundant pair of locomotive-type position lamps at the charge
  // window. The dust seals stay visible when the receiver is unplugged.
  for (const side of [-1, 1]) {
    const x = 0.243 * side
    b.box(x, 2.301, 0.341, 0.21, 0.139, 0.129, ink)
    b.box(x, 2.33, 0.399, 0.164, 0.081, 0.029, iron)
    for (let i = 0; i < 3; i++) b.front(x + (i - 1) * 0.052, 2.347, 0.418, 0.028, 0.054, 0x372b36)
    feed(
      0,
      (_, t, step, which, still) => {
        if (!which) return step
        if (which === 2) return 0
        return still ? 0.82 : 0.61 + 0.31 * Math.cos(t * 2.7 + side * 0.8)
      },
      () => {
        for (let i = 0; i < 3; i++) fx.front(x + (i - 1) * 0.052, 2.347, 0.42, 0.028, 0.054, white)
        fx.glow(x, 2.379, 0.433, 0.72, 0.56, green, 0.78)
      }
    )
  }
}

// A long cracked shadow grid on the wet stone instead of a UI prompt.
// The filters are above their cast images and their housing is visible.
export function grating(id: number, b: Batch, fx: Batch, feed: Feed) {
  if (id === 3) return
  const w = [0.95, 1.69, 1.25][id],
    y = [1.93, 2.165, 1.024][id],
    z = [0.36, 0.52, 0.426][id]
  for (const sign of [-1, 1]) {
    const x = sign * (w * 0.5 - 0.043)
    b.box(x, y, z, 0.097, 0.083, 0.073, iron)
    b.box(x, y - 0.025, z + 0.018, 0.069, 0.059, 0.042, 0x37294d)
    if (id === 2) {
      // Lit contact under each frequency and a matching bar on its
      // physical clamp remain visible with the receiver HUD closed.
      const tone = sign < 0 ? amber : 0x58ecff
      feed(
        id,
        (_, t, step, choice, still) => (choice ? 0 : receiver(sign, t, step, still)),
        () => {
          fx.front(sign * 0.203, 0.621, 0.551, 0.246, 0.021, tone)
          fx.glow(sign * 0.203, 0.638, 0.56, 0.47, 0.135, tone, 0.83)
          fx.front(x, 0.998, 0.47, 0.077, 0.055, white)
          fx.glow(x, 1.016, 0.485, 0.71, 0.64, tone, 0.9)
          fx.glow(sign * 0.566, 1.342, 0.116, 0.52, 1.6, tone, 0.61)
        }
      )
    }
    for (let j = 0; j < 3; j++) {
      const col = [
        id === 2 ? (sign < 0 ? amber : 0x34ccff) : gold,
        id === 2 ? amber : green,
        id === 2 ? rose : 0xb89aff,
      ][j]
      feed(
        id,
        (_, t, step, choice, still) => {
          if (j !== choice) return 0
          if (choice === 2 && id !== 2) return 0.08
          if (choice === 1 || choice === 2) return still ? 0.78 : 0.71 + 0.15 * Math.sin(t * 2.78)
          if (id === 2) return 0.13 + 0.86 * receiver(sign, t, step, still)
          return 0.25 + 0.63 * step
        },
        () => {
          fx.glow(x, y - 0.015, z + 0.062, 0.43, 0.31, col, 0.69)
          for (let i = 0; i < 13; i++) {
            const ray = (f: number, d: number): Vec => [x + (f / 13 - 0.5) * d * 0.68 + sign * 0.44 * d, 0.015, z + d]
            const a = i / 13
            fx.quad(
              ray(i, 0.09),
              ray(i + 0.51, 0.09),
              ray(i + 0.51, 1.92),
              ray(i, 1.92),
              col,
              undefined,
              1,
              0.124 * Math.sin(Math.PI * a)
            )
          }
          fx.spill(x + sign * 0.39, z + 0.85, 1.829, 2.653, col, 0.27, 0.026)
        }
      )
    }
  }
}
