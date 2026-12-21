import { door, freight, plates, shutter, taxiDoor, windows, windshield } from './port-livery'
import { Batch, aqua, pink, gold, dark, edge, iron, white, ink, sides, type Vec } from './architecture-mesh'

const rubber = 0x0d0b1c,
  glass = 0x1d2542,
  glint = 0x416697
const circle = Math.PI * 2

// Tyre, rim, recessed turbine spokes and hub are a single rotating unit.
// Local X is the axle, w is the half-width of the tyre.
export function wheel(
  b: Batch,
  x: number,
  y: number,
  z: number,
  r: number,
  w: number,
  accent = edge,
  count = 16,
  runner = false
) {
  function at(s: number, i: number, k: number): Vec {
    const a = (circle * i) / count
    return [x + s, y + r * k * Math.cos(a), z + r * k * Math.sin(a)]
  }
  for (let i = 0; i < count; i++) {
    if (!runner)
      b.quad(at(-w * 0.8, i, 1), at(w * 0.8, i, 1), at(w * 0.8, i + 1, 1), at(-w * 0.8, i + 1, 1), i % 3 ? rubber : ink)
    for (const f of sides) {
      const l = f * w
      function ring(a: number, k: number, t: number, d: number, color: number) {
        b.quad(at(l * a, i, k), at(l * a, i + 1, k), at(l * t, i + 1, d), at(l * t, i, d), color)
      }
      if (runner) {
        // Crown the tyre for cornering. Mirrored chevrons run outwards
        // from the centre channel and rotate with the individual axle.
        ring(0, 0.986, 0.045, 0.986, 0x151128)
        const tread = (a: number, ka: number, t: number, kt: number, col: number) => {
          const p = i + a * 0.86,
            q = i + t * 0.86
          b.quad(at(l * a, p, ka), at(l * a, p + 0.74, ka), at(l * t, q + 0.74, kt), at(l * t, q, kt), col)
          b.quad(at(l * a, p + 0.74, ka), at(l * a, p + 1, ka), at(l * t, q + 1, kt), at(l * t, q + 0.74, kt), 0x0d0a1f)
        }
        tread(0.045, 1, 0.39, 0.992, i % 8 ? 0x3e395a : 0x565573)
        tread(0.39, 0.992, 0.78, 0.924, i % 8 ? 0x2a2847 : 0x42426a)
        tread(0.78, 0.924, 0.95, 0.878, 0x4a466a)
        ring(0.95, 0.878, 1, 0.84, dark)
        ring(1.002, 0.826, 1.002, 0.8, i % 12 === 1 || i % 12 === 2 ? gold : 0x514f76)
      } else ring(0.8, 1, 1, 0.84, dark)
      ring(1, 0.84, 1, 0.72, rubber)
      ring(1, 0.72, 1.035, 0.64, accent)
      ring(1.035, 0.64, 0.98, 0.2, i % 2 ? iron : ink)
      if (i % 2 === 0)
        b.quad(
          at(l * 1.04, i, 0.62),
          at(l * 1.04, i + 0.64, 0.62),
          at(l * 1.04, i + 1.6, 0.18),
          at(l * 1.04, i + 0.56, 0.18),
          edge
        )
      ring(1.04, 0.2, 1.1, 0, i % 4 ? dark : accent)
    }
  }
}

// Cross sections run tail to nose. The shoulder reflects more of the sky
// than the skirt. Window sections use the same profile at a steeper rake.
type Slice = [z: number, width: number, floor: number, shoulder: number, roof: number, taper: number]
function shell(b: Batch, sections: Slice[], paint: number, highlight: number, tint = paint) {
  function profile([z, w, y, m, h, n]: Slice): Vec[] {
    return [
      [-w * 0.88, y, z],
      [-w, m, z],
      [-n, h, z],
      [n, h, z],
      [w, m, z],
      [w * 0.88, y, z],
    ]
  }
  let prev = profile(sections[0])
  function end(p: Vec[]) {
    b.quad(p[0], p[1], p[4], p[5], paint)
    b.quad(p[1], p[2], p[3], p[4], highlight)
  }
  end(prev)
  for (const s of sections.slice(1)) {
    const p = profile(s)
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6
      b.quad(
        prev[i],
        prev[j],
        p[j],
        p[i],
        [paint, highlight, tint, highlight, paint, ink][i],
        undefined,
        [0.6, 0.94, 1.24, 1.25, 0.84, 0.6][i]
      )
    }
    prev = p
  }
  end(prev)
}

function rider(b: Batch) {
  shell(
    b,
    [
      [-0.38, 0.13, 0.83, 1.04, 1.22, 0.13],
      [0.05, 0.23, 0.96, 1.32, 1.45, 0.17],
      [0.24, 0.14, 1.12, 1.32, 1.45, 0.1],
    ],
    ink,
    iron
  )
  b.drum(0, 1.37, 0.22, 0.174, 0.26, ink)
  b.drum(0, 1.48, 0.22, 0.183, 0.09, 0x3461bb)
  b.drum(0, 1.53, 0.22, 0.185, 0.021, aqua)
  b.drum(0, 1.6, 0.22, 0.15, 0.07, iron)
  b.drum(0, 1.665, 0.22, 0.093, 0.027, edge)
  for (const f of sides) {
    b.beam([0.17 * f, 1.35, 0.04], [0.32 * f, 1.11, 0.2], 0.113, iron, 6)
    b.beam([0.32 * f, 1.11, 0.2], [0.31 * f, 1.14, 0.6], 0.081, dark, 6)
    b.beam([0.32 * f, 1.11, 0.49], [0.31 * f, 1.13, 0.53], 0.089, aqua, 6)
    b.beam([0.12 * f, 0.91, -0.21], [0.29 * f, 0.67, 0.26], 0.14, ink, 6)
    b.beam([0.29 * f, 0.67, 0.26], [0.31 * f, 0.32, -0.23], 0.097, dark, 6)
    b.box(0.31 * f, 0.29, -0.15, 0.146, 0.1, 0.25, rubber)
    b.beam([0.14 * f, 1.29, -0.12], [0.03 * f, 1.17, -0.265], 0.022, aqua)
  }
}

export function fairing(b: Batch, player: boolean, moving: boolean, livery?: { paint: number; trim: number }) {
  const paint = livery?.paint ?? (player ? 0xef2464 : 0x6046ce),
    hot = livery?.trim ?? (player ? 0xff6348 : 0xb480ff)
  b.box(0, 0.27, -0.015, 0.42, 0.42, 1.04, dark)
  b.box(0, 0.253, -0.06, 0.46, 0.046, 0.78, aqua)
  shell(
    b,
    [
      [-1.11, 0.179, 0.86, 0.94, 0.98, 0.15],
      [-0.65, 0.24, 0.63, 0.89, 0.95, 0.18],
      [-0.24, 0.21, 0.6, 0.77, 0.812, 0.14],
      [0.04, 0.19, 0.62, 0.75, 0.79, 0.13],
    ],
    paint,
    hot,
    ink
  )
  shell(
    b,
    [
      [0.02, 0.16, 0.37, 0.7, 0.785, 0.145],
      [0.26, 0.27, 0.325, 0.8, 0.97, 0.18],
      [0.57, 0.246, 0.48, 0.89, 0.988, 0.18],
      [0.765, 0.19, 0.84, 0.966, 1, 0.163],
    ],
    paint,
    hot
  )
  shell(
    b,
    [
      [0.54, 0.26, 0.88, 1.04, 1.09, 0.21],
      [0.89, 0.215, 0.87, 1.01, 1.04, 0.18],
      [0.96, 0.14, 0.88, 0.95, 0.97, 0.109],
    ],
    ink,
    paint,
    hot
  )
  b.beam([-0.4, 1.146, 0.6], [0.4, 1.146, 0.6], 0.039, ink, 8)
  for (const f of sides) {
    const x = f * 0.21
    // Upside-down forks, swing arm, rear damper and twin exhausts
    b.beam([f * 0.16, 0.34, 0.92], [f * 0.16, 1.14, 0.6], 0.049, edge, 8)
    b.beam([f * 0.16, 0.64, 0.8], [f * 0.16, 1.12, 0.608], 0.062, gold, 8)
    b.beam([x, 0.36, -0.84], [x, 0.49, 0.05], 0.067, iron)
    b.beam([x, 0.38, -0.6], [x, 0.71, -0.32], 0.042, edge)
    for (let j = 0; j < 5; j++)
      b.beam([x, 0.42 + j * 0.052, -0.568 + j * 0.044], [x, 0.443 + j * 0.052, -0.549 + j * 0.044], 0.056, gold)
    b.beam([x, 0.39, -0.06], [x, 0.87, -0.79], 0.05, paint)
    b.beam([x, 0.4, -0.17], [f * 0.25, 0.667, -1.02], 0.081, dark, 8)
    b.beam([f * 0.25, 0.664, -1], [f * 0.25, 0.68, -1.048], 0.09, edge, 8)
    b.beam([f * 0.25, 0.68, -1.048], [f * 0.25, 0.688, -1.068], 0.078, aqua, 8)
    b.beam([x, 0.79, -0.445], [f * 0.18, 0.95, -1.11], 0.024, white)
    b.beam([x, 0.97, 0.811], [f * 0.16, 1.3, 0.57], 0.016, edge)
    b.beam([f * 0.24, 1.06, 0.63], [f * 0.37, 1.23, 0.69], 0.014, iron)
    b.box(0.37 * f, 1.213, 0.68, 0.122, 0.066, 0.044, ink)
    b.front(0.37 * f, 1.22, 0.655, 0.105, 0.047, glint)
    b.box(0.174 * f, 0.932, 0.955, 0.16, 0.06, 0.02, white)
    b.box(0.22 * f, 0.854, 0.894, 0.071, 0.036, 0.048, gold)
    b.box(f * 0.223, 0.601, 0.2, 0.04, 0.055, 0.35, ink)
    b.box(f * 0.222, 0.682, 0.24, 0.05, 0.021, 0.34, aqua)
    if (player) {
      // Twin coolant scoops, three recessed light louvres and a
      // split tail rack. Keep the centre plate visible at full lean.
      const rail = f * 0.255
      b.beam([x, 0.654, -0.63], [rail, 0.833, -1.099], 0.052, ink, 8)
      b.beam([rail, 0.816, -1.099], [f * 0.31, 0.819, -0.91], 0.044, edge, 8)
      b.beam([rail, 0.844, -1.099], [f * 0.31, 0.846, -0.91], 0.022, aqua, 8)
      b.beam([rail, 0.69, -1.072], [f * 0.266, 0.713, -1.139], 0.112, 0x4e506d, 12)
      b.beam([f * 0.266, 0.714, -1.138], [f * 0.266, 0.718, -1.164], 0.098, ink, 12)
      b.beam([f * 0.266, 0.718, -1.162], [f * 0.266, 0.724, -1.177], 0.074, aqua, 12)
      b.beam([f * 0.266, 0.724, -1.176], [f * 0.266, 0.725, -1.183], 0.05, 0x342538, 12)
      for (let j = 0; j < 3; j++) {
        const a = f * (0.145 + j * 0.03)
        b.beam([a, 0.898, -1.12], [a + 0.044 * f, 0.954, -1.108], 0.019, ink, 6)
        b.beam([a, 0.898, -1.136], [a + 0.044 * f, 0.954, -1.124], 0.011, j === 2 ? gold : white, 6)
        b.box(f * 0.269, 0.59 + j * 0.052, -0.584 - j * 0.093, 0.051, 0.035, 0.149, j === 1 ? iron : dark)
      }
      b.beam([x, 0.379, -0.84], [f * 0.287, 0.379, -0.84], 0.073, ink, 9)
      b.beam([f * 0.287, 0.379, -0.84], [f * 0.297, 0.379, -0.84], 0.052, gold, 9)
      b.beam([f * 0.23, 0.49, 0.051], [f * 0.255, 0.492, 0.051], 0.13, edge, 12)
      b.box(f * 0.241, 0.334, -0.099, 0.14, 0.043, 0.19, iron)
      for (let j = 0; j < 4; j++) b.box(f * 0.22, 0.84 + j * 0.02, -0.77 - j * 0.056, 0.051, 0.038, 0.029, ink)
    }
  }
  b.box(0, 0.858, -1.123, 0.352, 0.092, 0.03, ink)
  b.front(0, 0.901, -1.143, 0.317, 0.033, pink)
  b.front(0, 0.872, -1.143, 0.257, 0.012, gold)
  b.box(0, 0.744, -1.039, 0.213, 0.106, 0.022, dark)
  b.front(0, 0.761, -1.052, -0.168, 0.069, white, plates[3])
  b.quad([-0.23, 0.97, 0.81], [0.23, 0.97, 0.81], [0.16, 1.3, 0.57], [-0.16, 1.3, 0.57], 0x246e99)
  b.quad([-0.156, 1.27, 0.593], [0.156, 1.27, 0.593], [0.16, 1.3, 0.57], [-0.16, 1.3, 0.57], aqua)
  b.box(0, 1.001, 0.51, 0.23, 0.07, 0.092, ink)
  b.front(0, 1.018, 0.459, 0.164, 0.03, aqua)
  // Follow the tyre with a curved mudguard.
  for (let i = -3; i < 4; i++) {
    const p = (j: number, x: number): Vec => [x, 0.34 + 0.403 * Math.cos(j * 0.23), 0.92 + 0.403 * Math.sin(j * 0.23)]
    b.quad(p(i, -0.135), p(i, 0.135), p(i + 1, 0.135), p(i + 1, -0.135), i === 2 ? hot : paint)
  }
  if (moving) rider(b)
  else if (!player) b.beam([-0.184, 0.38, -0.23], [-0.423, 0, -0.394], 0.027, edge)
}

export function carShell(kind: number) {
  const b = new Batch()
  if (kind === 3 || kind === 5) {
    fairing(b, false, kind === 3)
    return b.finish()
  }
  const taxi = kind === 1,
    cargo = kind === 2,
    gt = kind === 4
  const paint = [0xc82c5d, 0xe8892f, 0x26848e, 0, 0x9babc9][kind]
  const hot = [0xff586c, 0xffcb55, 0x64ced5, 0, 0xe7dafa][kind]
  const h = cargo ? 1.91 : taxi ? 1.47 : gt ? 1.18 : 1.27
  const belt = cargo ? 0.97 : taxi ? 0.894 : 0.769
  const end = cargo ? -1.98 : taxi ? -1.65 : -1.45
  const rear = cargo ? -1.875 : taxi ? -0.98 : -0.718
  const front = cargo ? 0.93 : taxi ? 0.493 : 0.325
  shell(
    b,
    [
      [-2.116, 0.771, 0.24, belt - 0.104, belt, 0.693],
      [-1.854, 0.928, 0.209, belt - 0.064, belt + 0.019, 0.813],
      [1.201, 0.918, 0.182, belt - 0.08, belt, 0.801],
      [1.91, 0.889, 0.201, 0.607, 0.681, 0.763],
      [2.102, 0.775, 0.222, 0.584, 0.629, 0.698],
    ],
    paint,
    hot
  )
  b.box(0, 0.156, 0, 1.678, 0.116, 3.988, ink)
  b.box(0, 0.192, 2.067, 1.663, 0.085, 0.179, dark)
  b.box(0, 0.213, -2.047, 1.622, 0.133, 0.178, dark)
  // Wraparound glass, chrome rain rails and a continuous reflected skyline.
  shell(
    b,
    [
      [end, 0.792, belt - 0.045, belt, belt + 0.044, 0.782],
      [rear, 0.81, belt - 0.012, belt + 0.02, h - 0.023, 0.59],
      [front, 0.803, belt - 0.013, belt + 0.02, h - 0.023, 0.599],
      [1.273, 0.759, belt - 0.033, belt, belt + 0.023, 0.743],
    ],
    glass,
    glass,
    0x303d6b
  )
  b.quad(
    [-0.751, belt + 0.024, 1.282],
    [0.751, belt + 0.024, 1.282],
    [0.596, h - 0.017, front + 0.011],
    [-0.596, h - 0.017, front + 0.011],
    white,
    windshield
  )
  b.box(0, h - 0.038, (rear + front) / 2, 1.236, 0.064, front - rear + 0.033, paint)
  b.box(0, belt - 0.04, -2.123, 1.56, 0.055, 0.032, ink)
  b.front(0, 0.402, -2.125, 1.61, 0.189, ink)
  b.front(0, 0.505, -2.135, 1.497, 0.022, pink)
  b.front(0, 0.333, -2.151, -0.377, 0.119, white, plates[kind])
  b.front(0, 0.268, 2.127, 0.357, 0.111, white, plates[kind])
  b.front(0, 0.273, 2.115, 0.998, 0.172, ink)
  for (let j = 0; j < 3; j++) b.front(0, 0.296 + 0.05 * j, 2.119, 0.9, 0.011, iron)
  for (const f of sides) {
    const back = cargo ? -0.146 : end + 0.074
    const cap = cargo ? -0.146 : rear + 0.022
    const foot = (z: number): Vec => [0.816 * f, belt + 0.028, z]
    const roof = (z: number): Vec => [0.606 * f, h - 0.022, z]
    const left = foot(f > 0 ? 1.208 : back),
      right = foot(f > 0 ? back : 1.208)
    b.quad(left, right, roof(f > 0 ? cap : front), roof(f > 0 ? front : cap), white, windows)
    const panel = (z: number, y: number): Vec => [0.925 * f, y, z * f]
    b.quad(
      panel(0.918, 0.277),
      panel(-0.918, 0.277),
      panel(-0.918, belt - 0.117),
      panel(0.918, belt - 0.117),
      paint,
      taxi ? taxiDoor : door
    )
    b.box(0.947 * f, belt - 0.21, -0.162, 0.039, 0.037, 0.195, rubber)
    b.box(0.948 * f, belt - 0.205, -0.162, 0.041, 0.013, 0.162, edge)
    b.beam([0.796 * f, belt, end], [0.592 * f, h, rear], 0.052, paint)
    b.beam([0.765 * f, belt, 1.252], [0.599 * f, h, front], 0.043, hot)
    b.beam([0.61 * f, h, rear], [0.61 * f, h, front], 0.025, hot)
    b.beam([0.823 * f, belt, -0.321], [0.612 * f, h, -0.321], 0.04, ink)
    b.beam([0.731 * f, belt + 0.015, 1.274], [0.577 * f, h - 0.008, front], 0.013, glint)
    b.beam([0.928 * f, belt - 0.116, -1.79], [0.924 * f, belt - 0.133, 1.439], 0.019, hot)
    b.box(0.912 * f, 0.218, 0, 0.063, 0.071, 1.949, dark)
    b.box(0.949 * f, 0.224, 0, 0.026, 0.023, 1.514, gt ? pink : aqua)
    b.beam([0.781 * f, belt, 0.815], [0.947 * f, belt + 0.127, 0.82], 0.036, ink)
    b.box(0.962 * f, belt + 0.091, 0.811, 0.211, 0.105, 0.139, paint)
    b.front(0.962 * f, belt + 0.101, 0.736, 0.176, 0.072, ink)
    b.front(0.962 * f, belt + 0.117, 0.731, 0.148, 0.046, glint)
    b.front(0.962 * f, belt + 0.115, 0.882, 0.127, 0.016, gold)
    b.front(0.594 * f, 0.462, 2.108, 0.408, 0.132, ink)
    b.front(0.59 * f, 0.494, 2.113, 0.352, 0.07, white)
    b.front(0.77 * f, 0.494, 2.117, 0.054, 0.07, gold)
    b.front(0.561 * f, 0.448, -2.144, 0.367, 0.112, pink)
    b.front(0.561 * f, 0.517, -2.147, 0.318, 0.02, 0xffc2c4)
    b.front(0.584 * f, 0.245, -2.148, 0.237, 0.065, ink)
    for (const z of [-1.365, 1.365]) {
      const arc = (a: number): Vec => [f * 0.932, 0.343 + 0.395 * Math.sin(a), z + 0.395 * Math.cos(a)]
      for (let i = 0; i < 6; i++) b.beam(arc((i * Math.PI) / 6), arc(((i + 1) * Math.PI) / 6), 0.028, ink)
    }
    if (cargo) {
      b.box(f * 0.76, 0.82, -1.061, 0.262, 1.075, 1.829, paint)
      const side = (z: number, y: number): Vec => [0.904 * f, y, -1.061 + f * z]
      b.quad(side(0.876, 1.003), side(-0.876, 1.003), side(-0.876, 1.839), side(0.876, 1.839), white, freight)
      b.box(0.918 * f, 0.946, -0.14, 0.043, 0.953, 0.035, ink)
      b.box(0.922 * f, 1.824, -1.068, 0.038, 0.035, 1.838, edge)
      b.box(0.908 * f, 0.95, -1.942, 0.049, 0.949, 0.044, dark)
      b.box(0.94 * f, 1.732, -1.934, 0.054, 0.048, 0.095, gold)
      b.box(0.941 * f, 0.669, -0.064, 0.051, 0.056, 0.197, rubber)
      b.box(0.93 * f, 1.132, -0.208, 0.062, 0.197, 0.037, iron)
      b.box(0.931 * f, 0.344, -0.147, 0.038, 0.482, 0.017, ink)
      for (let i = 0; i < 3; i++) b.box(0.933 * f, 0.592 + i * 0.05, -1.78, 0.036, 0.027, 0.194, dark)
      b.box(0.372 * f, 1.022, -1.993, 0.702, 0.762, 0.043, iron)
      b.box(0.126 * f, 1.172, -2.023, 0.053, 0.349, 0.036, edge)
    }
    if (gt) b.box(f * 0.574, belt, -1.849, 0.072, 0.161, 0.132, ink)
  }
  if (taxi) {
    b.box(0, h + 0.016, -0.16, 0.68, 0.16, 0.257, ink)
    b.box(0, h + 0.065, -0.16, 0.626, 0.093, 0.27, gold)
    for (let i = -2; i <= 2; i++) b.box(i * 0.095, h + 0.09, -0.16, 0.039, 0.043, 0.283, ink)
  } else if (cargo) {
    b.front(0, 1.026, -2.025, -1.374, 0.775, white, shutter)
    b.box(0, h + 0.022, -0.69, 1.111, 0.131, 1.621, dark)
    for (let j = 0; j < 5; j++) b.box(0, h + 0.145, -1.26 + j * 0.24, 1.043, 0.045, 0.099, iron)
  } else {
    if (gt) b.box(0, belt + 0.15, -1.85, 1.803, 0.064, 0.272, ink)
    for (let j = 0; j < 5; j++) {
      const k = (j + 0.5) / 5
      b.box(0, belt + 0.045 + (h - belt - 0.048) * k, end + (rear - end) * k, 1.487 - 0.275 * k, 0.026, 0.085, dark)
    }
    b.top(0, h + 0.031, -0.139, 0.897, 0.622, glass)
  }
  return b.finish()
}
