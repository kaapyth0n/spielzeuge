import * as T from 'three'
import { Batch, aqua, dark, edge, gold, ink, iron, pink, sides, white, type Vec } from './architecture-mesh'
import { instrument } from './port-probe-beacons'
import { distribution, feeders } from './port-probe-line'
import { clue } from './port-probe-scan'
import { flotilla, grating, witness } from './port-probe-reply'
import { consequences } from './port-probe-result'
import {
  cable,
  call,
  grille,
  handset,
  hazard,
  hydro,
  keys,
  lineTest,
  mesh,
  plate,
  phoneDial,
  probePrint,
  signal,
  slip,
  survey,
} from './port-probe-print'
import type { Tide } from './tide'

const enamel = 0xb01838,
  red = 0xff3754,
  ivory = 0xffdbac,
  gunmetal = 0x32304c,
  rust = 0x995147
const arc = Math.PI * 2

function pipe(b: Batch, r: number, color: number, ...points: Vec[]) {
  for (let i = 1; i < points.length; i++) b.beam(points[i - 1], points[i], r, color, 6)
}
function bolt(b: Batch, x: number, y: number, z: number) {
  b.box(x, y, z, 0.056, 0.055, 0.033, iron)
  b.front(x, y + 0.019, z + 0.019, 0.033, 0.011, edge)
}

function callbox(b: Batch) {
  b.box(0, 0.01, 0, 1.083, 0.16, 0.815, ink)
  b.box(0, 0.17, -0.07, 0.919, 1.753, 0.539, enamel, survey)
  b.box(0, 1.911, -0.027, 1.056, 0.396, 0.681, ink)
  b.box(0, 2.303, -0.004, 1.105, 0.091, 0.841, red)
  b.front(0, 1.937, 0.318, 1.006, 0.344, white, handset)
  b.box(0, 1.888, 0.231, 0.914, 0.046, 0.263, ivory)
  for (const f of sides) {
    b.box(0.476 * f, 0.182, -0.034, 0.073, 1.746, 0.666, red)
    b.box(0.476 * f, 0.64, 0.299, 0.049, 1.063, 0.028, 0xdd4a46)
    b.box(0.476 * f, 1.701, 0.294, 0.047, 0.154, 0.027, ivory)
    bolt(b, f * 0.391, 1.777, 0.238)
    bolt(b, f * 0.391, 0.244, 0.228)
  }
  b.front(0, 0.309, 0.205, 0.761, 0.217, white, phoneDial)
  b.box(0, 0.638, 0.178, 0.836, 1.091, 0.077, ink)
  b.box(0.129, 0.691, 0.195, 0.487, 0.921, 0.066, gunmetal, survey)
  b.front(0.139, 0.859, 0.232, 0.304, 0.403, white, keys)
  b.box(0.139, 1.327, 0.223, 0.326, 0.208, 0.043, black)
  b.front(0.139, 1.344, 0.248, 0.299, 0.176, white, signal)
  b.box(0.139, 0.726, 0.234, 0.29, 0.079, 0.035, ink)
  b.front(0.139, 0.752, 0.254, 0.217, 0.015, ivory)
  // Bakelite handset, curved grip and a coiled armoured cord.
  b.box(-0.208, 1.099, 0.257, 0.152, 0.277, 0.133, dark)
  pipe(b, 0.059, red, [-0.232, 0.975, 0.297], [-0.273, 1.061, 0.355], [-0.273, 1.396, 0.355], [-0.232, 1.477, 0.297])
  for (const y of [0.951, 1.452]) {
    b.box(-0.248, y, 0.314, 0.188, 0.128, 0.177, enamel)
    b.box(-0.248, y + 0.014, 0.407, 0.159, 0.097, 0.022, 0xff715d)
    for (let i = 0; i < 4; i++) b.front(-0.248, y + 0.025 + i * 0.018, 0.422, 0.096, 0.008, ink)
  }
  const cord = (i: number): Vec => [
    -0.219 + (0.238 * i) / 28,
    0.929 - (0.134 * i) / 28 - 0.353 * Math.sin((i * Math.PI) / 28),
    0.333 + Math.sin(i * 3) * 0.008,
  ]
  for (let i = 0; i < 28; i++) b.beam(cord(i), cord(i + 1), 0.019, i % 2 ? edge : ink, 5)
  b.box(0, 1.762, 0.225, 0.408, 0.072, 0.059, dark)
  for (let i = -1; i <= 1; i++) b.front(i * 0.122, 1.779, 0.259, 0.095, 0.037, 0x6a2a3c)
  b.top(0, 0.022, 0.337, 1.165, 0.201, dark)
}

const black = 0x0d0b1c
function relay(b: Batch) {
  b.box(0, 0.02, 0, 2.117, 0.18, 1.087, ink)
  b.box(0, 0.195, 0, 2.009, 1.969, 0.947, gunmetal, survey)
  b.box(0, 2.161, 0, 2.073, 0.092, 1.067, edge)
  b.front(0, 1.652, 0.485, 1.668, 0.404, white, plate)
  b.front(0, 0.23, 0.488, 1.852, 0.124, white, hazard)
  b.box(-0.438, 0.431, 0.466, 0.937, 1.159, 0.062, black)
  b.front(-0.437, 1.152, 0.501, 0.835, 0.364, white, lineTest)
  b.front(-0.437, 0.524, 0.503, 0.807, 0.566, white, cable)
  // A ticket protrudes from the cabinet test printer.
  b.box(-0.851, 0.832, 0.524, 0.227, 0.072, 0.077, ink)
  b.front(-0.851, 0.854, 0.568, 0.201, 0.026, edge)
  b.quad([-0.955, 0.617, 0.594], [-0.771, 0.641, 0.621], [-0.773, 0.862, 0.568], [-0.94, 0.862, 0.568], white, slip)
  b.box(0.46, 0.414, 0.454, 0.779, 1.159, 0.096, ink)
  for (let i = 0; i < 3; i++) {
    const x = 0.208 + 0.25 * i
    b.box(x, 0.446, 0.504, 0.221, 1.084, 0.025, iron, survey)
    b.box(x, 0.879, 0.529, 0.172, 0.31, 0.033, dark)

    b.front(x, 0.503, 0.528, 0.147, 0.297, white, grille)
    b.box(x, 1.289, 0.53, 0.151, 0.139, 0.028, ink)
    b.front(x, 1.313, 0.548, 0.105, 0.093, 0x284c50)
    for (let j = 0; j <= i; j++) b.front(x + 0.032 * (j - i / 2), 1.46, 0.528, 0.014, 0.047, ivory)
  }
  for (const f of sides) {
    b.box(0.962 * f, 0.354, 0.476, 0.089, 1.727, 0.063, rust)
    for (let i = 0; i < 3; i++) {
      const y = 0.519 + i * 0.659
      b.box(0.962 * f, y, 0.497, 0.111, 0.144, 0.054, edge)
      bolt(b, 0.962 * f, y + 0.043, 0.53)
    }
    b.front(0.97 * f, 1.763, 0.516, 0.061, 0.313, gold)
  }
  for (let i = 0; i < 5; i++) {
    const x = i * 0.165 - 0.316
    pipe(
      b,
      0.049,
      i === 1 ? enamel : i === 3 ? 0x4ab4c3 : iron,
      [x, 2.239, -0.171],
      [x, 2.469, -0.171],
      [x + 0.117, 2.614, -0.171],
      [x + 0.117, 3.349, -0.171],
      [x + 0.117, 3.587, -0.591]
    )
  }
  b.box(0.126, 2.822, -0.245, 0.967, 0.077, 0.298, ink)
  b.front(0.126, 2.833, -0.092, 0.921, 0.055, edge)
  b.front(0.126, 2.846, -0.085, 0.691, 0.018, gold)
}

function buoy(b: Batch) {
  const orange = 0xf45822
  b.box(0, 0.015, 0, 1.406, 0.113, 1.044, iron)
  b.box(0, 0.114, 0, 1.313, 0.127, 0.967, ink)
  b.drum(0, 0.19, 0.015, 0.497, 0.29, orange, 16)
  b.drum(0, 0.381, 0.015, 0.513, 0.093, ink, 16)
  b.drum(0, 0.475, 0.015, 0.523, 0.092, ivory, 16)
  b.drum(0, 0.562, 0.015, 0.503, 0.386, orange, 16)
  b.drum(0, 0.934, 0.015, 0.527, 0.062, iron, 16)
  b.drum(0, 0.993, 0.015, 0.443, 0.082, orange, 16)
  b.drum(0, 1.075, 0.015, 0.357, 0.141, ink)
  b.drum(0, 1.217, 0.015, 0.263, 0.077, edge)
  b.drum(0, 1.284, 0.015, 0.207, 0.29, orange)
  b.drum(0, 1.575, 0.015, 0.221, 0.053, dark)
  b.drum(0, 1.629, 0.015, 0.134, 0.233, 0x21768e)
  b.drum(0, 1.688, 0.015, 0.138, 0.042, aqua)
  b.drum(0, 1.871, 0.015, 0.183, 0.054, iron)
  b.drum(0, 1.925, 0.015, 0.077, 0.047, aqua)
  for (let i = 0; i < 8; i++) {
    const x = Math.sin((arc * i) / 8),
      z = Math.cos((arc * i) / 8)
    b.drum(x * 0.468, 0.982, 0.015 + z * 0.468, 0.031, 0.048, dark, 6)
    if (i % 2 === 1) b.beam([0.187 * x, 1.621, 0.015 + 0.187 * z], [0.161 * x, 1.89, 0.015 + 0.161 * z], 0.014, edge)
  }
  for (const f of sides) {
    b.box(0.568 * f, 0.186, -0.014, 0.098, 0.826, 0.467, gunmetal, mesh)
    b.box(0.573 * f, 0.877, 0.005, 0.143, 0.123, 0.516, gold)
    pipe(
      b,
      0.024,
      edge,
      [0.579 * f, 0.852, 0.021],
      [0.566 * f, 1.226, 0.021],
      [0.33 * f, 1.506, 0.021],
      [0.185 * f, 1.506, 0.021]
    )
    b.box(0.403 * f, 0.64, 0.376, 0.05, 0.391, 0.059, dark)
    b.box(0.413 * f, 0.709, 0.424, 0.028, 0.138, 0.018, aqua)
    bolt(b, 0.549 * f, 0.584, 0.245)
  }
  // The plastic pocket at the port pickup holds a folded waterfront plan.
  b.box(-0.548, 0.236, 0.383, 0.238, 0.354, 0.068, 0xd66e2d)
  b.front(-0.548, 0.252, 0.42, 0.201, 0.296, ink)
  b.front(-0.549, 0.341, 0.428, 0.178, 0.249, ivory)
  for (let i = 0; i < 5; i++) {
    b.front(-0.551, 0.376 + 0.037 * i, 0.432, 0.158, 0.008, edge)
    b.front(-0.623 + 0.031 * i, 0.371, 0.435, 0.006, 0.178, edge)
  }
  b.front(-0.55, 0.479, 0.437, 0.166, 0.024, 0x4697bc)
  b.front(-0.511, 0.414, 0.439, 0.018, 0.112, enamel)
  b.front(-0.54, 0.414, 0.44, 0.066, 0.013, enamel)
  b.box(-0.546, 0.234, 0.431, 0.237, 0.139, 0.028, 0xffbb33)
  b.box(-0.546, 0.343, 0.442, 0.258, 0.047, 0.03, 0xffd961)
  b.front(-0.546, 0.263, 0.447, 0.116, 0.018, ink)
  b.box(0, 0.635, 0.502, 0.766, 0.244, 0.078, ink)
  b.front(0, 0.658, 0.545, 0.726, 0.194, white, hydro)
  // The transducer is bolted to the quay, its lead descends into the canal.
  pipe(
    b,
    0.043,
    ink,
    [0.064, 1.25, -0.2],
    [0.097, 1.368, -0.48],
    [0.164, 1.318, -0.978],
    [0.363, 0.948, -1.433],
    [0.408, 0.318, -1.604],
    [0.383, -0.44, -1.629]
  )
  b.beam([-0.164, 1.914, 0.033], [-0.247, 2.258, 0.033], 0.014, iron, 6)
  b.box(-0.247, 2.238, 0.033, 0.047, 0.085, 0.044, red)
}

function horn(b: Batch) {
  b.box(0, 0.03, 0, 0.662, 0.176, 0.647, black)
  b.box(0, 0.187, -0.07, 0.572, 1.183, 0.467, iron, survey)
  b.box(0, 0.973, 0.148, 0.603, 0.537, 0.132, ink)
  b.front(0, 1.166, 0.218, 0.534, 0.28, white, signal)
  b.front(0, 1.003, 0.218, 0.534, 0.127, white, call)
  b.front(0, 0.307, 0.168, 0.433, 0.571, white, grille)
  b.drum(0, 1.441, 0, 0.105, 1.787, gunmetal, 8)
  for (const y of [1.579, 1.704, 2.611, 3.011]) b.drum(0, y, 0, 0.122, 0.069, edge, 8)
  b.beam([0, 2.108, -0.466], [0, 2.108, 0.099], 0.061, iron)
  b.box(0, 1.753, 0.024, 0.529, 0.454, 0.262, ink)
  b.front(0, 1.806, 0.161, 0.465, 0.33, white, cable)
  for (const f of sides) {
    b.beam([0, 2.841, 0.096], [f * 0.314, 2.943, 0.096], 0.036, iron)
    // Splayed exponential horns, flared rims and recessed centre cones.
    const point = (u: number, v: number, t: number): Vec => {
      const a = (arc * t) / 16
      const x = Math.cos(a) * u
      return [f * (0.175 + v * 0.45) + x, 2.921 + Math.sin(a) * u - 0.153 * v, 0.076 + v - x * f * 0.45]
    }
    for (let i = 0; i < 16; i++) {
      const band = (u: number, v: number, a: number, d: number, tint: number) => {
        b.quad(
          point(u, v, i),
          point(u, v, i + 1),
          point(a, d, i + 1),
          point(a, d, i),
          tint,
          undefined,
          1 + 0.31 * Math.sin((arc * i) / 16)
        )
      }
      band(0.101, -0.129, 0.174, 0.129, iron)
      band(0.174, 0.129, 0.358, 0.453, 0xc0ad9d)
      band(0.358, 0.453, 0.313, 0.472, red)
      band(0.313, 0.472, 0.109, 0.13, dark)
      band(0.109, 0.13, 0.087, 0.344, black)
      band(0.087, 0.344, 0, 0.365, edge)
    }
  }
}

export function probeArt(scene: T.Scene) {
  const root = new T.Group()
  root.name = 'Dispatch equipment'
  const map = probePrint()
  const b = new Batch(),
    fx = new Batch(true)
  const grid = distribution(b, fx)
  feeders(b, fx, grid.feed)
  flotilla(b, fx, grid.feed)
  const zones: { first: number; end: number; lamp: number; id: number }[] = []
  ;[callbox, relay, buoy, horn].forEach((build, id) => {
    grid.position(id)
    build(b)
    instrument(id, b, fx, grid.feed)
    if (!id) witness(b, fx, grid.feed)
    grating(id, b, fx, grid.feed)
    function mark(lamp: number, add: () => void) {
      const first = (fx.count / 6) * 4
      add()
      zones.push({ first, end: (fx.count / 6) * 4, lamp, id })
    }
    const tone = [red, gold, aqua, pink][id]
    mark(-1, () => {
      fx.spill(0, 0.591, id === 1 ? 3.56 : 2.377, 2.708, tone, 0.37, 0.036)
      fx.glow(
        0,
        [2.09, 1.86, 1.74, 2.858][id],
        [0.353, 0.56, 0.201, 0.498][id],
        id === 1 ? 3.443 : 1.824,
        1.051,
        tone,
        0.27
      )
    })
    for (let i = 0; i < 3; i++)
      mark(i, () => {
        const x = [(i - 1) * 0.122, 0.208 + i * 0.25, 0, (i - 1) * 0.092][id]
        const y = [1.792, 1.36, 1.708, 1.603][id]
        const z = [0.269, 0.554, 0.174, 0.132][id]
        const col = [ivory, aqua, aqua, pink][id]
        fx.front(x, y - 0.022, z, 0.09, id === 1 ? 0.083 : 0.048, col)
        fx.glow(x, y, z + 0.003, 0.427, 0.32, col, 0.77)
      })
  })
  const decisions = consequences(root, fx, grid.feed, map)
  const body = new T.Mesh(b.finish(), new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide }))
  const lights = new T.Mesh(
    fx.finish(),
    new T.MeshBasicMaterial({
      map,
      vertexColors: true,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  lights.material.forceSinglePass = true
  lights.layers.set(2)
  lights.renderOrder = 2
  root.add(body, lights)
  scene.add(root)
  const colors = lights.geometry.getAttribute('color') as T.BufferAttribute
  colors.setUsage(T.DynamicDrawUsage)
  const original = colors.array.slice()
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  let last = -1
  function update(g: Tide) {
    const p = g.p,
      r = p.radio
    const t = reduced ? Math.min(7, Math.floor(p.clock)) : Math.floor(p.clock * 30)
    const key =
      t * 65536 +
      r.patch * 2048 +
      r.bus * 512 +
      r.relay * 128 +
      r.vera * 32 +
      r.taps.length * 4 +
      Number(r.muted) +
      Number(!!(r.clues & clue.contact)) * 2
    if (last === key) return
    last = key
    decisions.select(r)
    grid.supply(colors.array as Float32Array, original as Float32Array, r, p.clock, reduced)
    for (const { first, end, id, lamp } of zones) {
      let alpha = (id === 0 && r.bus === 2) || (id === 1 && r.relay === 2) || (id === 3 && r.muted) ? 0.03 : 0.63
      if (id === 1 && lamp >= 0) alpha = r.patch & (1 << lamp) ? 0.97 : 0.025
      if (id === 0 && lamp >= 0 && !r.bus) alpha = lamp < r.taps.length ? 0.94 : 0.14

      if (!reduced && !r.vera && id === 2 && lamp >= 0) alpha = 0.41 + 0.28 * Math.sin(p.clock * 2.7)
      for (let j = first; j < end; j++) colors.setW(j, original[j * 4 + 3] * alpha)
    }
    colors.needsUpdate = true
  }
  return {
    update,
    dispose() {
      root.removeFromParent()
      decisions.dispose()
      map.dispose()
      for (const m of [body, lights]) {
        m.geometry.dispose()
        m.material.dispose()
      }
    },
  }
}
