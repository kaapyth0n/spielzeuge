import { halo } from './architecture-atlas'
import { Batch, type Vec, ink, iron, white, edge, sides } from './architecture-mesh'
import { plugs } from './port-probe-print'
import { fieldObjects, type RadioSave } from './port-probe-state'
import { lineChoice, signalStep } from './port-probe-pulse'

// Distinct colours survive the blue night grade. The shared amber return
// and rhythm of three glass studs also work without identifying a colour.
export const tones = [0xff6244, 0xffb538, 0x37edff, 0xff5d9c]
export const green = 0x51ffaf,
  rose = 0xff6587,
  amber = 0xffce73
export type Drive = (r: RadioSave, clock: number, step: number, choice: number, reduced: boolean) => number
type Range = { id: number; first: number; end: number; drive: Drive }
export type Feed = (id: number, drive: Drive, build: () => void) => void
const zero = { x: 0, z: 0, yaw: 0 }

// All animated glass, wire, spill and instruments share the city's existing
// draw calls. Only the alpha channel changes. No texture uploads per frame.
export function distribution(b: Batch, fx: Batch) {
  const ranges: Range[] = []
  const feed: Feed = (id, drive, build) => {
    const first = (fx.count * 2) / 3
    build()
    ranges.push({ id, first, end: (fx.count * 2) / 3, drive })
  }
  const position = (id: number) => {
    b.origin(fieldObjects[id])
    fx.origin(fieldObjects[id])
  }
  function supply(data: Float32Array, original: Float32Array, r: RadioSave, t: number, reduced: boolean) {
    for (let i = 0; i < 4; i++) {
      const choice = lineChoice(i, r)
      const beat = reduced ? (choice ? 0 : 0.32) : signalStep(i, r, t)
      for (const q of ranges)
        if (q.id === i) {
          const alpha = q.drive(r, t, beat, choice, reduced)
          for (let j = q.first * 4 + 3, end = q.end * 4; j < end; j += 4) data[j] = original[j] * alpha
        }
    }
  }
  return { feed, position, supply }
}

// Restrict the street hardware to existing kerbs and bollards. No new
// collision volumes or bands floating above the drawbridge when it opens.
export function feeders(b: Batch, fx: Batch, feed: Feed) {
  const live =
    (id: number, lag: number, branch = 0): Drive =>
    (r, t, _, choice, reduced) => {
      const gain = Math.max(0, Math.min(1, (t - 4.9) * 0.69))
      if (branch && branch !== choice) return 0
      if (reduced) return gain * (choice && !branch ? 0.13 : 0.61)
      if (choice) {
        if (!branch) return 0.075
        const u = (t - lag + 32) % 3.2
        return 0.34 + 0.58 * Math.pow(0.5 + 0.5 * Math.cos(u * 1.9635), 7)
      }
      // A cold pre-charge is followed by travelling pulses which arrive
      // at the actual transducer at the same instant as its sound.
      return gain * (0.34 + 0.66 * Math.max(signalStep(id, r, t + lag), 0.61 * signalStep(id, r, t + lag - 0.13)))
    }
  function studs(id: number, points: number[][], tail = 0, branch = 0) {
    const col = branch ? (id === 2 ? amber : green) : tones[id]
    let d = tail
    for (let j = points.length - 1; j > 0; j--) {
      const [x, z] = points[j],
        dx = points[j - 1][0] - x,
        dz = points[j - 1][1] - z
      const length = Math.hypot(dx, dz),
        count = Math.max(1, Math.round(length / 2.54))
      const q = { x, z, yaw: Math.atan2(dx, dz) }
      b.origin(q)
      fx.origin(q)
      for (let i = 0; i < count; i++) {
        const m = ((i + 0.5) * length) / count
        const lag = (d + m) * 0.111
        b.top(0, 0.01, m, 0.25, 0.71, ink)
        for (const f of sides) {
          b.top(0.115 * f, 0.011, m, 0.014, 0.61, iron)
          b.top(0, 0.012, m + 0.303 * f, 0.111, 0.032, edge)
        }
        for (let k = -1; k <= 1; k++) {
          const v = m + k * 0.155
          b.top(0, 0.013, v, 0.158, 0.149, white, plugs)
          feed(id, live(id, lag + 0.02 * k, branch), () => {
            fx.top(0, 0.018, v, 0.111, 0.084, k ? col : white)
            fx.spill(0, v, 0.56, 0.47, col, 0.43, 0.02)
          })
        }
        feed(id, live(id, lag, branch), () => fx.spill(0, m, 1.75, 1.86, col, 0.255, 0.019))
      }
      d += length
    }
    b.origin(zero)
    fx.origin(zero)
  }
  // Existing store eaves, suspension insulators and speaker mast.
  function cable(id: number, path: Vec[], tail = 0, branch = 0) {
    const col = branch ? green : tones[id]
    let d = tail
    for (let j = path.length - 1; j > 0; j--) {
      const [x, y, z] = path[j],
        dx = path[j - 1][0] - x,
        dy = path[j - 1][1] - y,
        dz = path[j - 1][2] - z
      const l = Math.hypot(dx, dy, dz),
        n = Math.max(5, Math.round(l / 0.81))
      const sag = Math.min(0.91, 0.065 * l)
      const curve = (u: number, high = 0): Vec => [x + dx * u, y + dy * u - sag * 4 * u * (1 - u) + high, z + dz * u]
      const pole = (x: number, y: number, z: number) => {
        b.box(x, y - 0.22, z, 0.235, 0.41, 0.26, ink)
        for (const v of [-0.132, 0.012, 0.162]) b.box(x, y + v, z, 0.299, 0.058, 0.291, iron)
        b.box(x, y - 0.06, z, 0.278, 0.078, 0.279, edge)
      }
      if (j === 1) pole(x + dx, y + dy, z + dz)
      if (j !== path.length - 1 || x !== -13 || dx >= 0) pole(x, y, z)
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n
        const start = i / n,
          end = (i + 1) / n
        b.beam(curve(start), curve(end), 0.034, ink, 4)
        b.beam(curve(start, 0.124), curve(end, 0.124), 0.017, iron, 3)
        const lead = live(id, (d + u * l) * 0.11, branch)
        feed(id, lead, () => fx.beam(curve(start, 0.064), curve(end, 0.064), 0.023, col, 3))
        if (i % 4 !== 2) continue
        const [px, py, pz] = curve(u)
        b.beam([px, py + 0.15, pz], [px, py - 0.3, pz], 0.024, ink, 4)
        b.drum(px, py - 0.13, pz, 0.085, 0.085, iron, 5)
        b.drum(px, py - 0.332, pz, 0.065, 0.201, 0x522d49, 6)
        b.drum(px, py - 0.37, pz, 0.079, 0.047, ink, 5)
        feed(id, lead, () => {
          fx.glow(px, py - 0.226, pz - 0.041, 0.472, 0.416, col, 0.62)
          fx.drum(px, py - 0.33, pz, 0.068, 0.186, col, 6)
          fx.glow(px, py - 0.246, pz + 0.038, 1.06, 1.18, col, 0.5)
          fx.quad(
            [px, py - 0.82, pz - 0.55],
            [px, py - 0.82, pz + 0.55],
            [px, py + 0.28, pz + 0.55],
            [px, py + 0.28, pz - 0.55],
            col,
            halo,
            1,
            0.41
          )
          fx.spill(px, pz, 2.77, 2.88, col, 0.1, 0.036)
        })
      }
      d += l
    }
  }
  // Salt diner to the western telephone via the market, and the bus
  // stop to the horn at the north end of the service alley.
  studs(0, [
    [-31.88, 38.85],
    [-39.53, 38.85],
    [-39.53, 19.5],
    [-57, 19.5],
    [-57, 20.68],
  ])
  studs(3, [
    [11.68, 38.88],
    [-4.97, 38.88],
    [-4.97, 19.6],
    [-13, 19.6],
    [-13, 21.73],
  ])
  studs(
    3,
    [
      [-30.1, 38.87],
      [-22.55, 38.87],
      [-22.55, 19.6],
      [-13.46, 19.6],
    ],
    2.56
  )
  studs(1, [
    [-12.12, 18.99],
    [40.58, 18.99],
    [40.58, -19.57],
    [31, -19.57],
    [31, -21.56],
  ])
  studs(2, [
    [41.19, 17.39],
    [41.19, 9.12],
    [56, 9.12],
    [56, 8.85],
  ])
  // Remote return at the shore and at the clinic. These are physically
  // different circuits from the lit approach to the dispatch controls.
  studs(
    1,
    [
      [-31, -21.89],
      [-31, -19.4],
      [17.31, -19.4],
      [18.41, -20.47],
      [30, -20.47],
    ],
    0,
    1
  )
  studs(
    0,
    [
      [-23, 38.26],
      [-38.36, 38.26],
    ],
    0,
    1
  )
  cable(0, [
    [-38.9, 4.81, 35],
    [-37.94, 4.63, 22.3],
    [-50.34, 4.81, 21.5],
    [-57, 3.8, 20.92],
  ])
  cable(3, [
    [5.1, 5.08, 35],
    [-6.58, 4.86, 35.04],
    [-6.63, 4.85, 22.53],
    [-13, 3.84, 22.13],
  ])
  cable(3, [
    [-23.94, 4.18, 35.51],
    [-23.98, 4.38, 22.4],
    [-13, 3.84, 22.13],
  ])
  cable(1, [
    [23.81, 4.36, -22.33],
    [30.94, 3.63, -21.65],
  ])
  cable(1, [
    [49.77, 4.49, -22.12],
    [38.42, 4.81, -22.57],
    [31.06, 3.63, -21.65],
  ])
  cable(2, [
    [49.1, 5.23, 35],
    [50.11, 5, 22.32],
    [56, 3.86, 8.39],
  ])
  cable(
    1,
    [
      [-6.92, 4.84, -21.87],
      [-19.42, 4.43, -21.95],
      [-24.55, 4.75, -22.17],
      [-31, 4.24, -22.22],
    ],
    0,
    1
  )
}
