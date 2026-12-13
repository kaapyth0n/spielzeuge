import * as T from 'three'
import { Batch, ink, iron, dark, pink, aqua, gold, sides, type Vec } from './architecture-mesh'
import { model } from './traffic'
import { rng } from './engine'
import type { Tide } from './tide'

// The outlying breakwaters sit between the playable island and the
// illuminated skyline on the sky dome. Each is a single draw.
const ruby = 0xc64151,
  salmon = 0xff805d,
  china = 0xc4b0b4,
  cerulean = 0x237599,
  navy = 0x293259
function gantry(b: Batch, x: number, z: number, y: number) {
  for (const s of sides) {
    const ax = x + s * 3.1
    for (const f of sides) {
      const zz = z + f * 2.7
      b.box(ax, 1.71, zz, 1.7, 1.6, 2.8, navy)
      b.beam([ax, 2.57, zz], [ax, y, z + 1.77 * f], 0.693, ruby)
      b.beam([ax, 2.84, zz], [x + s * 0.43, y * 0.72, z + f * 1.94], 0.34, iron)
      b.box(ax, y - 0.15, zz, 0.42, 0.71, 0.42, gold)
    }
    b.box(ax, y, z, 1.17, 1.26, 6.43, ruby)
    b.box(ax, y + 1.22, z, 0.83, 0.137, 6.4, china)
    b.beam([ax, y + 1.04, z], [x + s * 0.97, y + 6.01, z], 0.41, ruby)
    b.box(x + s * 0.97, y + 5.73, z, 0.291, 0.67, 0.31, pink)
  }
  b.box(x, y + 0.04, z, 24.21, 1.35, 1.65, ruby)
  b.box(x, y + 1.31, z, 24.32, 0.19, 1.67, china)
  b.box(x - 8.6, y - 0.126, z, 3.8, 2.6, 3.24, iron)
  b.box(x - 8.6, y + 1.19, z, 3.911, 0.47, 3.4, aqua)
  for (const s of sides) {
    b.beam([x + s * 0.83, y + 5.96, z], [x + s * 11.11, y + 1.31, z], 0.124, iron)
    b.beam([x + s * 0.83, y + 5.96, z], [x + s * 6, y + 1.31, z], 0.108, ink)
    b.box(x + s * 11.85, y + 1.39, z, 0.318, 0.597, 0.38, pink)
    b.beam([x + 7 + s * 1.8, y + 0.41, z], [x + 7 + s * 1.8, y * 0.452, z], 0.063, ink)
  }
  b.box(x + 7, y * 0.451 - 1.771, z, 5.64, 1.8, 2.17, cerulean)
  b.front(x + 7, y * 0.451 - 1.225, z + 1.12, 2.22, 0.42, china)
  b.box(x + 7, y * 0.451, z, 4.821, 0.512, 1.81, gold)
}

function rig(id: number, x: number, z: number, angle: number) {
  const b = new Batch(),
    r = rng(68902 + id)
  b.box(0, -0.331, 0, 46.6, 2.2, 12.7, dark)
  b.box(0, 1.861, 0, 46.663, 0.22, 12.8, iron)
  for (let i = 0; i < 12; i++) {
    const u = i * 3.97 - 22
    b.box(u, 0.012, 6.484, 1.01, 2.15, 1.01, ink)
    b.box(u, 1.51, 6.484, 1.17, 0.23, 1.17, i % 3 ? gold : aqua)
  }
  for (let i = 0; i < 3; i++) {
    const tx = -17 + i * 8.46,
      h = 6 + r() * 12
    b.drum(tx, 2, -1.7, 4.16, h, iron)
    for (const y of [2.4, h * 0.58 + 1.9, h + 1.63]) b.drum(tx, y, -1.7, 4.27, 0.28, y === 2.4 ? ink : navy)
    b.drum(tx, h + 2, -1.7, 3.87, 0.37, dark)
    b.box(tx, h + 2.31, -1.7, 0.77, 1.32, 0.68, iron)
    b.box(tx, h + 3.46, -1.7, 0.77, 0.247, 0.69, salmon)
    b.front(tx, h - 0.5, 2.45, 3.48, 0.291, i % 2 ? gold : aqua)
    if (i === 1) {
      for (const s of sides) {
        const top = h + 13 + s * 4
        b.drum(tx + s * 1.44, h + 2, -1.7, 1.139, top - h - 2, navy, 8)
        b.drum(tx + s * 1.44, top - 5, -1.7, 1.187, 2.48, china, 8)
        b.drum(tx + s * 1.44, top - 0.12, -1.7, 1.194, 0.229, pink, 8)
      }
    }
  }
  b.box(-9, 2, 4.33, 24.7, 4.6, 3.711, navy)
  b.box(-9, 6.53, 4.33, 24.93, 0.36, 3.89, iron)
  for (let i = 0; i < 16; i++) {
    b.front(-20.24 + i * 1.5, 4.714, 6.222, 1.32, 0.84, r() < 0.25 ? dark : i % 8 ? salmon : gold)
  }
  gantry(b, 12, 0.21, 13 + r() * 10)
  const mesh = model(b)
  mesh.position.set(x, 0, z)
  mesh.rotation.y = angle
  return mesh
}

function tug() {
  const b = new Batch()
  // Commuter hydrofoil: shaped bows, air intakes, starboard and port lights.
  const part = (s: number, n: number, t: number): Vec => [
    s * [2.1, 2.23, 1.88, 0.113][n] * (1 + t * 0.124),
    t * 1.731 - 0.13,
    [-8, 2.7, 5.4, 8 + t][n],
  ]
  for (const s of sides) {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const lo = [0, 0.51, 0.73, 1][j],
          hi = [0, 0.51, 0.73, 1][j + 1]
        b.quad(part(s, i, lo), part(s, i + 1, lo), part(s, i + 1, hi), part(s, i, hi), [navy, ruby, china][j])
        if (j === 0) b.quad(part(s, i, 1), part(s, i + 1, 1), part(-s, i + 1, 1), part(-s, i, 1), iron)
      }
    b.quad([s * 1.91, 0.068, 5], [s * 4, 0.051, -16], [s * 5.2, 0.051, -22], [s * 4.01, 0.056, -11], 0x77bad7)
    b.quad([s * 0.61, 0.06, -7], [s * 2.15, 0.06, -8], [s * 2.9, 0.05, -20], [s * 1.69, 0.06, -13], 0x4478a7)
    b.box(s * 1.26, 1.6, -6.11, 0.791, 3.26, 1.372, ruby)
    b.box(s * 1.26, 4.77, -6.11, 0.848, 0.43, 1.437, navy)
    b.box(s * 1.233, 1.64, 4, 0.513, 0.226, 0.312, s > 0 ? pink : aqua)
    for (let i = 0; i < 8; i++) b.box(s * 1.909, 2.21, -4.31 + i * 0.986, 0.161, 0.67, 0.807, i % 4 ? gold : china)
  }
  b.box(0, 1.55, -0.84, 3.891, 1.64, 8.603, navy)
  b.box(0, 3.19, -0.84, 4.07, 0.221, 8.941, china)
  b.box(0, 3.32, 1.47, 3.17, 1.06, 2.45, cerulean)
  b.front(0, 3.68, 2.716, 3.09, 0.348, aqua)
  b.box(0, 4.392, 1.47, 3.33, 0.18, 2.77, navy)
  b.box(0, 3.38, -1.66, 0.171, 3.29, 0.217, ink)
  b.box(0, 6.33, -1.66, 1.422, 0.144, 0.186, china)
  b.box(0, 6.657, -1.66, 0.192, 0.301, 0.197, pink)
  return model(b)
}

function turbines(scene: T.Scene) {
  const blade = new Batch(),
    farm = new Batch()
  for (let j = 0; j < 3; j++) {
    const a = (j * 2 * Math.PI) / 3
    const point = (x: number, y: number): Vec => [
      x * Math.cos(a) - y * Math.sin(a),
      x * Math.sin(a) + y * Math.cos(a),
      0,
    ]
    blade.quad(point(-0.28, 0.6), point(0.44, 0.61), point(0.77, 3.8), point(-0.73, 3.8), china)
    blade.quad(point(-0.73, 3.8), point(0.77, 3.8), point(0.25, 10.76), point(-0.27, 10.76), 0xbfacb6)
    blade.quad(point(-0.27, 10.76), point(0.25, 10.76), point(-0.03, 13.114), point(-0.26, 13.115), ruby)
  }
  blade.beam([0, 0, -0.8], [0, 0, 1.04], 1.21, iron, 8)
  blade.box(0, -0.461, 1.02, 0.918, 0.918, 0.12, salmon)
  const rotor = model(blade)
  const masts = [
    [19, 144, 31],
    [-5, 155, 25],
    [91, 143, 41],
    [-41, -129, 26],
    [-64, -158, 36],
    [152, 23, 37],
    [-138, -53, 31],
  ].map(([x, z, y]) => {
    const mesh = rotor.clone()
    const yaw = Math.atan2(-x, -z)
    mesh.position.set(x + Math.sin(yaw) * 1.46, y, z + Math.cos(yaw) * 1.46)
    mesh.rotation.set(0, yaw, 0, 'YXZ')
    farm.drum(x, -0.1, z, 3.56, 2, navy, 8)
    farm.drum(x, 1.92, z, 3.61, 0.39, gold, 8)
    farm.drum(x, 2.211, z, 1.51, 5.51, iron, 8)
    farm.drum(x, 7.44, z, 0.784, y - 7.31, china, 8)
    farm.box(x, y - 0.88, z, 2.14, 1.81, 2.01, iron)
    farm.box(x, y + 1, z, 0.362, 0.461, 0.358, pink)
    scene.add(mesh)
    return mesh
  })
  scene.add(model(farm))
  return (time: number) => {
    for (let i = 0; i < masts.length; i++) {
      const m = masts[i]
      m.rotation.z = time * (0.41 + (i % 3) * 0.131) + i * 1.63
    }
  }
}

export function portBay(scene: T.Scene, reduced: boolean) {
  const pi = Math.PI
  for (const [i, [x, z, a]] of [
    [-83, -119, 0.29],
    [47, -138, -0.17],
    [115, -101, -0.91],
    [138, -24, -1.79],
    [127, 74, -2.16],
    [64, 117, pi + 0.06],
    [-26, 134, pi - 0.16],
    [-121, 111, 1.93],
    [-138, 8, 1.66],
  ].entries())
    scene.add(rig(i, x, z, a))
  const spin = turbines(scene)
  const ferry = tug()
  const fleet = [0, 1, 2, 3].map((i) => {
    const mesh = ferry.clone()
    mesh.rotation.y = ((i - 1) * pi) / 2
    scene.add(mesh)
    return mesh
  })
  return (g: Tide) => {
    const t = reduced ? 0 : g.p.clock
    spin(t)
    for (let i = 0; i < 4; i++) {
      const mesh = fleet[i],
        track = 316 - ((t * (3.74 + i * 0.62) + i * 137 + 291) % 632)
      const x = [track, 108, -track, -111][i],
        z = [98, -track, -105, track][i]
      mesh.position.set(x, 0.054 * Math.cos(t * 2.3 + i), z)
      mesh.rotation.z = 0.024 * Math.sin(t * 2.29 + i)
    }
  }
}
