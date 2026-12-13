import * as T from 'three'
import { Batch, aqua, pink, gold, dark, edge, iron, white, ink, sides } from './architecture-mesh'
import { spans } from './port'
import { fairing, wheel } from './port-cars'
import { badge, plates, windows, windshield } from './port-livery'

export function model(b: Batch) {
  return new T.Mesh(b.finish(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
}
export function motor() {
  const b = new Batch()
  fairing(b, true, false)
  const bike = model(b)
  bike.name = 'Runner bike'
  for (const [radius, z, width] of [
    [0.36, -0.84, 0.19],
    [0.34, 0.92, 0.127],
  ]) {
    const tyre = new Batch()
    wheel(tyre, 0, 0, 0, radius, width, aqua, 24)
    const disk = model(tyre)
    disk.position.set(0, radius, z)
    disk.userData.radius = radius
    bike.add(disk)
  }
  return bike
}

export function flyer() {
  const b = new Batch()
  b.box(0, -0.055, 0, 0.66, 0.28, 0.59, dark)
  b.box(0, 0.19, 0, 0.55, 0.09, 0.38, edge)
  b.box(0, -0.14, 0.11, 0.33, 0.13, 0.35, iron)
  b.box(0, 0.015, 0, 0.73, 0.079, 0.62, pink)
  for (const f of sides) {
    b.beam([0, 0.04, 0], [0.82 * f, 0.17, 0], 0.07, iron)
    b.drum(0.66 * f, 0.11, 0, 0.317, 0.14, ink)
    b.drum(0.66 * f, 0.14, 0, 0.325, 0.035, pink)
    b.drum(0.66 * f, 0.26, 0, 0.18, 0.032, edge)
    b.beam([0.17 * f, 0.18, -0.21], [0.21 * f, 0.47, -0.36], 0.016, white)
    b.box(0.2 * f, 0.034, 0.318, 0.142, 0.037, 0.04, white)
  }
  return model(b)
}
// The old evacuation coach was rebuilt with parts from the port ferry.
export function van() {
  const b = new Batch()
  const copper = 0xbe5233,
    paint = 0xe18549,
    cream = 0xffd392,
    rubber = 0x100e23
  b.box(0, 0.27, 0, 2.38, 0.29, 8.34, ink)
  b.box(0, 0.41, 0, 2.51, 0.91, 8.42, copper)
  b.box(0, 0.69, 0, 2.547, 0.23, 8.448, paint)
  b.box(0, 0.906, 0, 2.553, 0.052, 8.452, cream)
  b.box(0, 1.284, 0, 2.54, 1.404, 8.416, rubber)
  b.box(0, 2.52, 0, 2.583, 0.243, 8.43, paint)
  b.box(0, 2.763, 0, 2.63, 0.092, 8.52, iron)
  b.box(0, 2.855, 0, 2.49, 0.083, 8.358, edge)
  b.box(0, 2.937, -0.514, 1.845, 0.161, 4.212, dark)
  for (const z of [-1.52, 0.352]) {
    b.drum(0, 3.073, z, 0.716, 0.062, edge, 16)
    b.drum(0, 3.131, z, 0.643, 0.027, ink, 16)
    for (let i = 0; i < 6; i++)
      b.beam(
        [0, 3.178, z],
        [0.571 * Math.cos((i * Math.PI) / 3), 3.178, z + 0.571 * Math.sin((i * Math.PI) / 3)],
        0.063,
        iron
      )
    b.drum(0, 3.18, z, 0.174, 0.071, paint)
  }
  // Flip-dot 07, visible above the entrance and from both ends of the street.
  function sign(x: number, z: number, side = false) {
    const dot = (u: number, v: number, w: number, h: number, tint: number) => {
      u *= side ? -Math.sign(x) : Math.sign(z)
      if (side) b.box(x + Math.sign(x) * 0.027, 2.421 + v, z + u, 0.026, h, w, tint)
      else b.front(x + u, 2.421 + v, z + Math.sign(z) * 0.027, w, h, tint)
    }
    if (side) b.box(x, 2.377, z, 0.043, 0.356, 1.292, ink)
    else b.box(x, 2.377, z, 1.292, 0.356, 0.043, ink)
    for (const f of sides) {
      dot(-0.153 + f * 0.092, 0, 0.043, 0.266, gold)
      dot(-0.153, 0.11 + f * 0.111, 0.18, 0.044, gold)
      dot(f * 0.421, 0.11, 0.119, 0.024, cream)
    }
    dot(0.154, 0.222, 0.227, 0.043, gold)
    dot(0.238, 0.129, 0.048, 0.105, gold)
    dot(0.191, 0.069, 0.047, 0.069, gold)
    dot(0.144, 0, 0.047, 0.073, gold)
  }
  for (const f of sides) {
    // Divided carriage windows. Interior light falls on the seats, hand
    // rails and commuters in different proportions in each bay.
    for (let i = -3; i <= 3; i++) {
      const z = 1.16 * i
      if (!i) continue
      const x = 1.286 * f
      b.box(x, 1.396, z, 0.032, 0.984, 1.054, i === 3 ? 0x37536e : 0x493655)
      b.box(1.307 * f, 1.485, z, 0.014, 0.788, 0.987, i === 3 ? 0x2a4663 : 0x75445e)
      const glass = (dz: number, y: number): [number, number, number] => [1.316 * f, y, z + f * dz]
      b.quad(glass(0.487, 1.485), glass(-0.487, 1.485), glass(-0.487, 2.213), glass(0.487, 2.213), 0xffe6dd, windows)
      b.box(1.319 * f, 2.194, z, 0.012, 0.043, 0.979, cream)
      b.box(1.318 * f, 1.464, z - 0.265, 0.026, 0.713, 0.029, paint)
      b.box(1.318 * f, 1.436, z + 0.166, 0.021, 0.236, 0.51, dark)
      if (i === 3 || i === -2 || i === f) {
        b.box(1.332 * f, 1.45, z + 0.098, 0.012, 0.25, 0.348, ink)
        b.box(1.332 * f, 1.677, z + 0.119, 0.012, 0.177, 0.211, ink)
        b.box(1.332 * f, 1.839, z + 0.082, 0.012, 0.057, 0.137, dark)
      }
      b.beam([f * 1.345, 1.419, z - 0.431], [f * 1.345, 2.329, z - 0.064], 0.017, 0x966b90)
      b.box(1.285 * f, 1.039, z, 0.024, 0.185, 1.061, i === -3 ? dark : copper)
    }
    for (const z of [-2.734, 2.683]) {
      wheel(b, f * 1.163, 0.474, z, 0.47, 0.164, edge, 24)
      const arc = (a: number): [number, number, number] => [
        f * 1.302,
        0.48 + 0.533 * Math.sin(a),
        z + 0.533 * Math.cos(a),
      ]
      for (let j = 0; j < 10; j++) b.beam(arc((j * Math.PI) / 10), arc(((j + 1) * Math.PI) / 10), 0.063, dark)
      b.box(f * 1.201, 0.153, z - 0.553, 0.221, 0.314, 0.048, rubber)
    }
    b.box(1.292 * f, 1.28, 0, 0.042, 0.063, 8.266, iron)
    b.box(1.315 * f, 2.564, 0, 0.029, 0.056, 8.337, cream)
    b.box(1.281 * f, 0.294, 0, 0.07, 2.123, 1.254, rubber)
    for (const a of sides) {
      const z = a * 0.291
      b.box(f * 1.326, 0.372, z, 0.036, 1.957, 0.52, iron)
      b.box(f * 1.347, 1.169, z, 0.023, 1.094, 0.446, 0x254062)
      b.box(f * 1.359, 0.618, z, 0.013, 0.431, 0.384, dark)
      b.box(f * 1.358, 0.466, z, 0.012, 0.047, 0.423, aqua)
      b.box(f * 1.367, 1.057, a * 0.114, 0.019, 0.416, 0.025, cream)
      b.box(f * 1.27, 0.352, 1.436 * a, 0.051, 0.23, 1.275, dark)
      for (let j = 0; j < 3; j++) b.box(f * 1.299, 0.367 + j * 0.074, 1.436 * a, 0.035, 0.04, 1.22, iron)
      b.box(f * 1.31, 0.691, a * 3.811, 0.046, 0.078, 0.373, gold)
    }
    b.box(f * 1.294, 0.129, 0, 0.161, 0.136, 1.277, iron)
    b.box(f * 1.363, 0.247, 0, 0.044, 0.036, 1.267, aqua)
    sign(f * 1.322, 0, true)
    // Roof rack, wing mirrors and bumper guards.
    for (const z of [-3.61, -2.61, 1.59, 2.65]) b.box(f * 0.959, 2.935, z, 0.059, 0.322, 0.081, dark)
    b.box(f * 0.959, 3.227, -0.46, 0.079, 0.068, 6.419, edge)
    b.beam([f * 1.193, 2.485, 4.098], [f * 1.414, 2.13, 4.237], 0.044, iron)
    b.box(f * 1.409, 1.857, 4.205, 0.122, 0.367, 0.12, dark)
    b.front(f * 1.409, 1.89, 4.143, 0.096, 0.292, edge)
    b.box(0, 0.318, 4.22 * f, 2.521, 0.195, 0.149, iron)
    b.box(0, 0.388, 4.287 * f, 2.539, 0.048, 0.041, ink)
    b.box(0, 1.368, 4.219 * f, 2.297, 0.984, 0.043, 0x294362)
    b.front(0, 1.37, 4.245 * f, 2.287 * f, 0.972, white, f === 1 ? windshield : windows)
    b.front(0, 0.362, 4.321 * f, 0.436 * f, 0.132, white, plates[2])
    if (f < 0) b.front(0, 0.644, -4.293, -0.87, 0.405, white, badge)
    b.box(0, 2.224, 4.255 * f, 2.211, 0.035, 0.018, cream)
    b.box(0, 1.344, 4.254 * f, 0.051, 1.03, 0.026, iron)
    b.box(0, 0.608, 4.233 * f, 1.373, 0.443, 0.054, ink)
    for (let j = 0; j < 5; j++) b.box(0, 0.646 + j * 0.081, 4.268 * f, 1.295, 0.036, 0.027, iron)
    b.box(0, 0.35, 4.305 * f, 0.486, 0.118, 0.028, cream)
    sign(0, 4.228 * f)
    b.beam([f * 0.2, 1.366, 4.265], [f * 1.02, 1.607, 4.265], 0.022, rubber)
    b.beam([f * 0.593, 1.377, 4.269], [f * 0.713, 1.527, 4.269], 0.017, rubber)
    b.box(0.949 * f, 0.647, 4.24, 0.43, 0.294, 0.072, dark)
    b.box(0.949 * f, 0.791, 4.285, 0.38, 0.119, 0.037, white)
    b.box(1.027 * f, 0.679, 4.285, 0.2, 0.068, 0.035, gold)
    b.box(0.949 * f, 0.627, -4.24, 0.37, 0.391, 0.072, dark)
    for (let j = 0; j < 3; j++) b.box(0.949 * f, 0.669 + j * 0.112, -4.281, 0.31, 0.069, 0.027, j === 2 ? gold : pink)
    b.box(0.978 * f, 2.605, -4.24, 0.34, 0.062, 0.047, pink)
    b.box(0.978 * f, 2.605, 4.24, 0.34, 0.062, 0.047, gold)
  }
  const coach = model(b)
  coach.name = 'Evacuation coach'
  return coach
}

export function canal() {
  const fixed = new Batch(),
    moving = new Batch()
  for (const f of sides) {
    for (let x = -93; x <= 93; x += 2) {
      if (spans.some((s) => Math.abs(s - x) < 5.4) || [22, 65, -65].some((a) => Math.abs(a - x) < 2.4)) continue
      fixed.box(x, 0, f * 7.58, 2, 0.19, 0.26, iron)
      fixed.box(x, 0.12, f * 7.58, 0.06, 0.65, 0.065, dark)
      fixed.box(x, 0.76, f * 7.58, 2, 0.065, 0.09, edge)
      if (x % 5 === 0) fixed.box(x, 0.78, f * 7.58, 1.68, 0.04, 0.09, aqua)
    }
    for (const x of spans) {
      const b = x === 0 ? moving : fixed
      b.box(x + f * 4.32, 0.04, 0, 0.22, 0.4, 15.2, iron)
      b.box(x + f * 4.32, 0.45, 0, 0.255, 0.06, 15.2, aqua)
      for (let j = -7; j <= 7; j += 2) {
        b.box(x + f * 4.32, 0.5, j, 0.1, 0.6, 0.1, dark)
        b.box(x + f * 4.32, 1.03, j, 0.15, 0.07, 2, edge)
      }
      for (const z of [-7, 7]) {
        fixed.box(x + f * 4.74, 0, z, 0.55, 2.6, 0.59, dark)
        fixed.box(x + f * 4.74, 2.35, z, 0.6, 0.19, 0.61, x === 0 ? pink : aqua)
      }
    }
  }
  const closed = new Batch()
  for (const f of sides) {
    closed.box(0, 0.57, f * 7.55, 8, 0.35, 0.22, ink)
    for (let i = -4; i < 4; i++) closed.beam([i, 0.54, f * 7.55], [i + 0.42, 0.97, f * 7.55], 0.13, gold)
    closed.box(0, 1.04, f * 7.55, 8, 0.1, 0.21, pink)
  }
  return { fixed: model(fixed), moving: model(moving), closed: model(closed) }
}
