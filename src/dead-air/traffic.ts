import * as T from 'three'
import { Batch, aqua, pink, gold, dark, edge, iron, white, ink, sides } from './architecture-mesh'
import { spans } from './port'

export function model(b: Batch) {
  return new T.Mesh(b.finish(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
}
function wheel(b: Batch, x: number, y: number, z: number, r: number, w: number) {
  for (const f of sides) {
    b.beam([x, y, z], [x + f * w, y, z], r, ink, 18)
    b.beam([x + f * w, y, z], [x + f * (w + 0.014), y, z], r * 0.73, aqua, 18)
    const l = x + f * (w + 0.021)
    for (let i = 0; i < 18; i++) {
      const a = (i / 9) * Math.PI,
        next = a + Math.PI / 9
      b.quad(
        [l, y, z],
        [l, y + r * 0.71 * Math.sin(a), z + r * 0.71 * Math.cos(a)],
        [l, y + r * 0.71 * Math.sin(next), z + r * 0.71 * Math.cos(next)],
        [l, y, z],
        i % 3 === 0 ? iron : dark
      )
    }
    b.beam([l, y, z], [l + f * 0.02, y, z], r * 0.24, pink, 10)
  }
}
export function motor() {
  const b = new Batch()
  wheel(b, 0, 0.36, -0.84, 0.36, 0.19)
  wheel(b, 0, 0.34, 0.92, 0.34, 0.127)
  b.box(0, 0.27, -0.03, 0.41, 0.42, 1.08, dark)
  b.box(0, 0.29, -0.12, 0.46, 0.046, 0.85, aqua)
  b.box(0, 0.68, 0, 0.22, 0.11, 0.68, ink)
  b.box(0, 0.4, 0.45, 0.5, 0.5, 0.59, pink)
  b.box(0, 0.89, 0.41, 0.44, 0.078, 0.41, 0xff8844)
  b.box(0, 0.87, 0.72, 0.47, 0.16, 0.34, ink)
  b.box(0, 0.9, 0.899, 0.41, 0.08, 0.04, white)
  b.beam([-0.34, 1.15, 0.6], [0.34, 1.15, 0.6], 0.035, ink)
  for (const f of sides) {
    const x = f * 0.21
    b.beam([x, 0.32, 0.92], [x, 1.11, 0.6], 0.047, gold)
    b.beam([x, 0.36, -0.84], [x, 0.54, 0.07], 0.063, iron)
    b.beam([x, 0.3, -0.13], [x, 0.86, -0.83], 0.092, pink)
    b.beam([x, 0.5, -0.4], [x, 0.64, -1.13], 0.074, dark, 8)
    b.beam([x, 0.64, -1.13], [x, 0.65, -1.17], 0.062, aqua, 8)
    b.beam([x, 0.69, -0.21], [x, 0.91, -0.97], 0.09, pink)
    b.beam([x, 0.79, -0.41], [x, 0.93, -0.9], 0.025, white)
    b.beam([x, 0.93, 0.75], [f * 0.15, 1.28, 0.6], 0.02, edge)
  }
  b.box(0, 0.8, -0.81, 0.49, 0.11, 0.42, ink)
  b.box(0, 0.852, -1.03, 0.42, 0.048, 0.03, 0xff3759)
  b.box(0, 0.8, -1.03, 0.31, 0.025, 0.03, 0xff9666)
  b.quad([-0.23, 0.97, 0.78], [0.23, 0.97, 0.78], [0.15, 1.29, 0.6], [-0.15, 1.29, 0.6], 0x246e99)
  return model(b)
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
export function van() {
  const b = new Batch()
  b.box(0, 0.37, 0, 2.52, 2.36, 8.5, 0xc96a49)
  b.box(0, 0.67, 0, 2.58, 0.22, 8.54, 0xf5c281)
  b.box(0, 1.32, 0, 2.58, 1.16, 8.56, dark)
  b.box(0, 2.73, 0, 2.63, 0.18, 8.63, edge)
  b.box(0, 2.89, -0.5, 1.78, 0.27, 4.2, dark)
  for (const f of sides) {
    for (const z of [-2.7, 2.6]) wheel(b, f * 1.22, 0.47, z, 0.47, 0.18)
    for (let i = -3; i <= 3; i++) {
      b.box(1.3 * f, 1.45, i * 1.15, 0.02, 0.94, 1.03, i === 0 ? 0x49577b : 0x334362)
      b.box(1.32 * f, 2.24, i * 1.15, 0.02, 0.088, 0.99, gold)
    }
    b.box(0.88 * f, 0.68, 4.31, 0.45, 0.19, 0.05, white)
    b.box(0.94 * f, 0.68, -4.31, 0.33, 0.24, 0.08, pink)
  }
  b.box(0, 2.44, 4.3, 1.5, 0.36, 0.06, ink)
  b.box(0, 2.71, 4.34, 0.21, 0.043, 0.04, gold)
  b.box(0.06, 2.49, 4.34, 0.044, 0.23, 0.04, gold)
  return model(b)
}

export function canal() {
  const fixed = new Batch(),
    moving = new Batch()
  for (const f of sides) {
    for (let x = -93; x <= 93; x += 2) {
      if (spans.some((s) => Math.abs(s - x) < 5.4)) continue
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
