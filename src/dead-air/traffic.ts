import { brakeDisc, runnerTrim } from './kit-frame'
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
  runnerTrim(b)
  const bike = model(b)
  bike.name = 'Runner bike'
  for (const [radius, z, width] of [
    [0.36, -0.84, 0.19],
    [0.34, 0.92, 0.127],
  ]) {
    const tyre = new Batch()
    wheel(tyre, 0, 0, 0, radius, width, aqua, 32, true)
    brakeDisc(tyre, width)
    const disk = model(tyre)
    disk.position.set(0, radius, z)
    disk.userData.radius = radius
    bike.add(disk)
  }
  return bike
}

// Harbour search drone. The shrouds, sloping hull and undercarriage
// are one static mesh. Blades and navigation lights are shared by all scouts.
export function flyer() {
  const b = new Batch(),
    lights = new Batch(),
    blades = new Batch()
  const ivory = 0xb3a7af,
    carbon = 0x171929,
    paint = 0x825c52
  b.box(0, -0.17, -0.035, 0.63, 0.36, 0.91, carbon)
  b.box(0, 0.125, -0.025, 0.6, 0.096, 0.76, iron)
  b.box(0, 0.166, -0.035, 0.45, 0.085, 0.38, ink)
  for (let i = 0; i < 5; i++) b.box(0, 0.23, -0.16 + i * 0.064, 0.38, 0.034, 0.022, edge)
  for (const f of sides) {
    b.quad([f * 0.125, 0.26, -0.46], [f * 0.31, 0.22, -0.38], [f * 0.295, 0.25, 0.23], [f * 0.1, 0.275, 0.39], ivory)
    b.quad([f * 0.32, 0.23, -0.43], [f * 0.43, 0.08, -0.28], [f * 0.406, 0.09, 0.295], [f * 0.29, 0.25, 0.23], paint)
    b.quad(
      [f * 0.43, 0.08, -0.28],
      [f * 0.29, -0.175, -0.36],
      [f * 0.265, -0.175, 0.32],
      [f * 0.406, 0.09, 0.295],
      dark
    )
    for (const z of [-0.25, 0.25]) {
      b.beam([0.25 * f, 0.03, z], [0.78 * f, 0.155, z * 0.5], 0.097, iron, 6)
      b.beam([0.25 * f, 0.09, z], [0.78 * f, 0.215, z * 0.5], 0.031, ivory)
      b.beam([0.28 * f, -0.11, z], [0.39 * f, -0.34, z * 1.17], 0.026, edge)
    }
    b.beam([0.39 * f, -0.34, -0.36], [0.39 * f, -0.34, 0.4], 0.041, ink)
    b.box(0.39 * f, -0.367, 0.29, 0.082, 0.054, 0.147, gold)
    const x = 0.81 * f
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        t = a + Math.PI / 8
      const u = Math.sin(a),
        v = Math.cos(a),
        r = Math.sin(t),
        s = Math.cos(t)
      const outer = i % 4 === 0 ? ivory : i % 4 === 1 ? iron : dark
      b.quad(
        [x + u * 0.44, 0.205, v * 0.44],
        [x + r * 0.44, 0.205, s * 0.44],
        [x + r * 0.44, 0.086, s * 0.44],
        [x + u * 0.44, 0.086, v * 0.44],
        outer
      )
      b.quad(
        [x + u * 0.44, 0.205, v * 0.44],
        [x + r * 0.44, 0.205, s * 0.44],
        [x + r * 0.38, 0.24, s * 0.38],
        [x + u * 0.38, 0.24, v * 0.38],
        ivory
      )
      b.quad(
        [x + u * 0.38, 0.24, v * 0.38],
        [x + r * 0.38, 0.24, s * 0.38],
        [x + r * 0.39, 0.081, s * 0.39],
        [x + u * 0.39, 0.081, v * 0.39],
        carbon
      )
      if (i % 4 !== 2)
        lights.quad(
          [x + u * 0.442, 0.107, v * 0.442],
          [x + r * 0.442, 0.107, s * 0.442],
          [x + r * 0.442, 0.143, s * 0.442],
          [x + u * 0.442, 0.143, v * 0.442],
          white
        )
    }
    b.drum(x, 0.01, 0, 0.108, 0.27, iron)
    b.drum(x, 0.27, 0, 0.082, 0.027, ivory)
    b.beam([0.2 * f, 0.17, -0.38], [0.28 * f, 0.49, -0.56], 0.019, iron)
    b.box(0.28 * f, 0.466, -0.56, 0.036, 0.058, 0.043, f < 0 ? pink : aqua)
    b.front(0.218 * f, 0.004, 0.43, 0.128, 0.097, ivory)
    b.front(0.218 * f, 0.089, 0.435, 0.146, 0.019, carbon)
    b.front(0.22 * f, -0.098, 0.431, 0.091, 0.073, iron)
    for (let i = 0; i < 3; i++) b.front(0.22 * f, -0.092 + i * 0.022, 0.434, 0.084, 0.013, ink)
    b.beam([0.25 * f, 0.11, 0.44], [0.195 * f, 0.209, 0.357], 0.014, edge)
    b.beam([0.17 * f, -0.174, 0.193], [0.302 * f, -0.263, 0.118], 0.018, paint)
    b.beam([0.28 * f, -0.263, 0.117], [0.835 * f, 0.05, -0.067], 0.015, paint)
    b.beam([0.81 * f, 0.04, -0.04], [1.18 * f, 0.13, -0.12], 0.019, iron)
    b.beam([0.79 * f, 0.05, 0.06], [0.77 * f, 0.13, 0.42], 0.016, iron)
    for (let j = 0; j < 4; j++) {
      const left = 0.49 + j * 0.055
      b.quad(
        [left * f, 0.095, 0.105],
        [(left + 0.029) * f, 0.098, 0.105],
        [(left + 0.062) * f, 0.19, 0.113],
        [(left + 0.028) * f, 0.19, 0.113],
        gold
      )
    }
    lights.front(0.218 * f, 0.024, 0.434, 0.084, 0.052, white)
    for (let i = 0; i < 3; i++) b.front(0.18 * f, -0.015 + i * 0.049, -0.494, 0.154, 0.021, gold)
  }
  for (let i = 0; i < 5; i++) {
    const a = (2 * Math.PI * i) / 5
    blades.origin({ x: 0, z: 0, yaw: a })
    blades.quad([-0.025, 0, 0.07], [0.021, 0.009, 0.073], [0.091, 0.02, 0.371], [0.025, -0.006, 0.37], edge)
    blades.quad([0.018, -0.003, 0.323], [0.078, 0.026, 0.325], [0.091, 0.023, 0.37], [0.026, -0.004, 0.37], ivory)
  }
  // Forward optical drum and radial iris.
  for (const [z, r, c] of [
    [0.422, 0.163, iron],
    [0.452, 0.133, dark],
    [0.484, 0.109, carbon],
    [0.505, 0.079, white],
  ]) {
    const lens = c === white ? lights : b
    lens.beam([0, -0.078, z - 0.1], [0, -0.078, z], r, c, 12)
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6,
        k = a + Math.PI / 6
      lens.quad(
        [0, -0.078, z],
        [r * Math.cos(a), -0.078 + r * Math.sin(a), z],
        [r * Math.cos(k), -0.078 + r * Math.sin(k), z],
        [0, -0.078, z],
        c
      )
    }
  }
  // Small offset highlights keep the lens legible as a glass eye.
  b.front(-0.021, -0.078, 0.511, 0.034, 0.029, white)
  b.front(0.038, -0.121, 0.51, 0.017, 0.013, ivory)
  for (let i = 0; i < 12; i++) {
    const a = (2 * Math.PI * i) / 12
    b.front(Math.sin(a) * 0.147, -0.085 + Math.cos(a) * 0.147, 0.448, 0.015, 0.013, i % 3 === 0 ? gold : edge)
  }
  b.front(0, 0.098, 0.427, 0.25, 0.015, iron)
  b.front(0, 0.127, 0.427, 0.24, 0.012, ink)
  for (let i = -1; i <= 1; i++) b.front(0.048 * i, 0.14, 0.428, 0.03, 0.021, i === 1 ? aqua : edge)
  const shell = model(b),
    lamp = model(lights),
    fan = model(blades)
  shell.name = 'Harbour search drone'
  lamp.name = 'Beacon'
  shell.add(lamp)
  for (const side of sides) {
    const rotor = fan.clone()
    rotor.position.set(0.81 * side, 0.185, 0)
    shell.add(rotor)
  }
  return shell
}
// The old evacuation coach was rebuilt with parts from the port ferry.
export function van() {
  const b = new Batch()
  const copper = 0xbe5233,
    paint = 0xe18549,
    cream = 0xffd392,
    rubber = 0x100e23
  // The curb side is an open shell. Passengers cross two actual treads,
  // walk the centre aisle and turn towards the street in their seats.
  b.box(0, 0.27, 0, 2.38, 0.238, 8.34, ink)
  b.box(-1.22, 0.41, 0, 0.08, 2.125, 8.42, rubber)
  b.box(0, 2.365, 0, 2.54, 0.257, 8.416, rubber)
  for (const s of sides) {
    b.box(0, 0.41, s * 4.137, 2.51, 2.13, 0.139, rubber)
    b.box(0, 0.41, s * 4.16, 2.51, 0.91, 0.11, copper)
    for (const f of sides) {
      b.box(1.195 * f, 0.41, 2.394 * s, 0.12, 0.91, 3.632, copper)
      b.box(1.249 * f, 0.69, 2.394 * s, 0.051, 0.23, 3.66, paint)
      b.box(1.249 * f, 0.906, 2.394 * s, 0.056, 0.052, 3.664, cream)
      b.box(1.249 * f, 1.284, 2.394 * s, 0.063, 0.104, 3.642, rubber)
      b.box(1.292 * f, 1.28, 2.394 * s, 0.042, 0.063, 3.64, iron)
    }
    for (let i = 0; i < 4; i++) {
      const z = s * (i * 1.16 + 0.58)
      b.box(1.242, 1.31, z, 0.115, 1.168, 0.109, rubber)
      b.box(1.298, 1.323, z, 0.023, 1.111, 0.048, iron)
      b.box(1.297, 1.372, z, 0.025, 0.982, 0.012, cream)
    }
    b.box(1.186, 0.234, s * 0.578, 0.355, 2.185, 0.069, dark)
    b.box(1.272, 0.361, s * 0.558, 0.055, 2.027, 0.044, cream)
    b.box(-0.61, 2.312, s * 2, 0.24, 0.066, 3.54, 0xffd072)
  }
  b.box(1.284, 0.116, 0, 0.481, 0.105, 1.155, dark)
  b.box(1.53, 0.174, 0, 0.042, 0.044, 1.13, cream)
  for (let i = 0; i < 5; i++) b.box(1.51 - 0.065 * i, 0.219, 0, 0.02, 0.017, 1.07, iron)
  b.box(-1.134, 0.861, 0, 0.094, 0.92, 8.122, 0x52384f)
  b.box(-1.094, 1.792, 0, 0.045, 0.147, 8.117, 0xff8962)
  b.box(-1.094, 1.932, 0, 0.046, 0.054, 8.117, 0xffd596)
  b.box(-0.43, 2.21, 0, 0.036, 0.034, 8.081, cream)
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
      if (f < 0) {
        b.box(x, 1.396, z, 0.032, 0.984, 1.054, 0x37536e)
        b.box(-1.307, 1.485, z, 0.014, 0.788, 0.987, 0x75445e)
        b.box(-1.319, 2.194, z, 0.012, 0.043, 0.979, cream)
        b.box(-1.318, 1.464, z - 0.265, 0.026, 0.713, 0.029, paint)
      } else {
        b.box(x, 1.323, z, 0.03, 0.063, 1.062, paint)
        b.box(x, 2.294, z, 0.03, 0.083, 1.05, edge)
        b.box(0.34, 0.546, z, 0.072, 0.417, 0.712, iron)
        b.box(0.46, 0.856, z, 0.537, 0.106, 1.06, 0x474065)
        b.box(0.215, 0.87, z, 0.087, 0.519, 1.07, 0x473a63)
        b.box(0.216, 1.366, z, 0.097, 0.171, 1.064, 0x7d4d70)
        b.box(0.226, 1.51, z, 0.099, 0.063, 1.028, cream)
        for (const d of sides) {
          b.box(-0.45, 2.019, z + d * 0.296, 0.033, 0.22, 0.031, iron)
          b.box(-0.45, 1.996, z + d * 0.296, 0.061, 0.053, 0.155, cream)
        }
      }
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
    b.box(1.315 * f, 2.564, 0, 0.029, 0.056, 8.337, cream)
    if (f < 0) b.box(1.281 * f, 0.294, 0, 0.07, 2.123, 1.254, rubber)
    for (const a of sides) {
      if (f < 0) {
        b.box(-1.326, 0.372, a * 0.291, 0.036, 1.957, 0.52, iron)
        b.box(-1.347, 1.169, a * 0.291, 0.023, 1.094, 0.446, 0x254062)
      }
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
      if (x === -77 && f === 1) continue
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
