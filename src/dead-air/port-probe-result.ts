import * as T from 'three'
import { Batch, type Vec, ink, iron, white, edge, dark, sides, gold } from './architecture-mesh'
import { slip, cups, scuff } from './port-probe-print'
import { fieldObjects, type RadioSave } from './port-probe-state'
import { type Feed, green, rose, amber } from './port-probe-line'
import { clue } from './port-probe-scan'

const black = 0x100d22

// Inactive variants do not even reach the depth buffer. The tiny index list
// is rebuilt only on a save change, never per bulb or per animation frame.
export function consequences(root: T.Group, fx: Batch, feed: Feed, map: T.Texture) {
  const b = new Batch()
  const patches: { start: number; end: number; active: (r: RadioSave) => boolean }[] = []
  function part(id: number, active: (r: RadioSave) => boolean, build: () => void) {
    const first = b.count
    b.origin(fieldObjects[id])
    fx.origin(fieldObjects[id])
    build()
    patches.push({ start: first, end: b.count, active })
  }
  part(
    0,
    (r) => !!(r.clues & clue.contact) || !!r.bus,
    () => {
      b.quad([-0.4, 0.557, 0.407], [-0.137, 0.549, 0.427], [-0.121, 0.843, 0.404], [-0.373, 0.859, 0.387], white, slip)
      b.beam([-0.372, 0.858, 0.387], [-0.12, 0.846, 0.404], 0.022, iron, 4)
    }
  )
  part(
    0,
    (r) => r.bus === 1,
    () => {
      // The operator's window becomes an illuminated bus blind.
      b.front(0.136, 1.34, 0.252, 0.298, 0.186, black)
      b.front(0.136, 1.356, 0.256, 0.269, 0.153, 0xa7ffc1)
      b.front(0.132, 1.373, 0.26, 0.25, 0.122, 0x297460)
      for (let i = 0; i < 5; i++) b.front(0.041 + 0.044 * i, 1.431, 0.265, 0.032, 0.049, white)
      for (const f of sides) b.box(0.133 + f * 0.08, 1.339, 0.258, 0.026, 0.037, 0.014, ink)
      b.box(0.132, 1.352, 0.265, 0.173, 0.018, 0.014, edge)
      feed(
        0,
        (_, t, __, which, still) => (which === 1 ? (still ? 0.7 : 0.68 + 0.22 * Math.sin(t * 2.7)) : 0),
        () => {
          fx.glow(0.135, 1.412, 0.28, 0.84, 0.43, green, 0.48)
          for (const f of sides) fx.front(0.132 + f * 0.099, 1.38, 0.276, 0.021, 0.022, 0xffcb70)
          fx.front(0, 0.255, 0.221, 0.58, 0.02, green)
          fx.glow(0, 0.25, 0.24, 1.2, 0.65, green, 0.39)
        }
      )
    }
  )
  part(
    0,
    (r) => r.bus === 2,
    () => {
      b.front(0.14, 1.341, 0.251, 0.301, 0.178, black)
      // Empty bay. The two cups are painted inside the hinged inspection lid.
      b.box(0.141, 0.806, 0.243, 0.38, 0.483, 0.025, iron)
      b.front(0.141, 0.825, 0.263, 0.351, 0.445, black)
      for (const f of sides) {
        const x = 0.141 + 0.074 * f
        b.box(x - 0.006, 0.852, 0.262, 0.111, 0.389, 0.012, 0x282938)
        for (let i = 0; i < 3; i++) b.box(x - 0.006, 0.87 + i * 0.018, 0.279, 0.069, 0.011, 0.014, edge)
        b.box(x - 0.006, 1.212, 0.271, 0.068, 0.018, 0.028, gold)
      }
      b.box(0.142, 0.802, 0.277, 0.414, 0.051, 0.041, edge)
      b.quad([-0.074, 0.607, 0.466], [0.354, 0.607, 0.466], [0.354, 0.82, 0.283], [-0.074, 0.82, 0.283], white, cups)
      b.box(0.142, 0.59, 0.466, 0.451, 0.026, 0.036, iron)
    }
  )
  for (let i = 0; i < 3; i++) {
    const x = 0.208 + 0.25 * i
    for (const on of [false, true])
      part(
        1,
        (r) => !!(r.patch & (1 << i)) === on,
        () => {
          const y = on ? 1.105 : 0.963
          b.beam([x, 1.033, 0.554], [x, y, 0.602], 0.043, iron, 5)
          b.box(x, y - 0.039, 0.588, 0.136, 0.092, 0.057, on ? gold : 0x534659)
          b.front(x, y + 0.019, 0.62, 0.109, 0.016, on ? white : edge)
        }
      )
  }
  part(
    1,
    (r) => !!r.relay,
    () => {
      b.front(-0.438, 1.151, 0.508, 0.835, 0.363, black)
      for (let i = 1; i < 7; i++) b.front(-0.84 + 0.115 * i, 1.158, 0.512, 0.006, 0.351, 0x183744)
      for (let i = 0; i < 3; i++) b.front(-0.835 + 0.405, 1.23 + 0.095 * i, 0.513, 0.808, 0.007, 0x17384a)
    }
  )
  part(
    1,
    (r) => r.relay === 2,
    () => {
      b.front(-0.437, 1.326, 0.519, 0.812, 0.013, 0xbcb2eb)
      b.box(-0.8, 1.321, 0.52, 0.021, 0.025, 0.007, white)
    }
  )
  part(
    1,
    (r) => r.relay === 1,
    () => {
      const wire: Vec[] = [
        [-0.84, 1.336, 0.518],
        [-0.67, 1.336, 0.518],
        [-0.62, 1.359, 0.518],
        [-0.583, 1.336, 0.518],
        [-0.527, 1.336, 0.518],
        [-0.48, 1.476, 0.518],
        [-0.42, 1.219, 0.518],
        [-0.373, 1.336, 0.518],
        [-0.25, 1.336, 0.518],
        [-0.19, 1.384, 0.518],
        [-0.137, 1.336, 0.518],
        [-0.033, 1.336, 0.518],
      ]
      for (let j = 1; j < wire.length; j++) b.beam(wire[j - 1], wire[j], 0.009, green)
      for (let j = 0; j < 20; j++) {
        const x = -0.82 + j * 0.04
        feed(
          1,
          (_, t, __, choice, still) =>
            choice === 1 ? (still ? 0.31 : Math.pow(0.5 + 0.5 * Math.cos(t * 4.82 - 0.314 * j), 10)) : 0,
          () => fx.glow(x, 1.34, 0.529, 0.19, 0.301, green, 0.33)
        )
      }
      const route: Vec[] = [
        [-0.387, 2.24, -0.03],
        [-0.387, 2.52, -0.03],
        [-0.691, 2.691, -0.06],
        [-1.28, 2.28, -0.427],
        [-1.42, 0.34, -0.427],
        [-1.61, 0.14, -0.38],
        [-1.62, 0, -0.32],
      ]
      for (let j = 1; j < route.length; j++) {
        b.beam(route[j - 1], route[j], 0.049, green, 5)
        if (j % 2) b.box(route[j][0], route[j][1] - 0.041, route[j][2], 0.109, 0.083, 0.101, iron)
      }
    }
  )
  part(
    3,
    (r) => r.muted,
    () => {
      b.front(0, 1.168, 0.233, 0.54, 0.284, black)
      b.front(0, 0.379, 0.18, 0.402, 0.402, edge, scuff)
      b.box(0, 1.569, 0.121, 0.211, 0.074, 0.073, dark)
      b.front(0, 1.59, 0.161, 0.152, 0.027, amber)
    }
  )
  // Each receiver has two copper pickups. Taking a line physically moves
  // its gate into contact, the alternate lead goes dark.
  for (const f of sides) {
    const id = f === 1 ? 2 : 1,
      col = f === 1 ? rose : amber
    part(
      2,
      (r) => r.vera === id,
      () => {
        const x = 0.54 * f
        b.box(x, 0.846, 0.283, 0.132, 0.102, 0.342, 0x774548)
        b.box(x, 0.859, 0.46, 0.077, 0.064, 0.021, col)
        b.beam([x, 0.87, 0.334], [0.24 * f, 1.247, 0.167], 0.032, col, 6)
        b.beam([0.24 * f, 1.247, 0.167], [0.14 * f, 1.556, 0.082], 0.032, col, 6)
        for (let i = 0; i < 3; i++) b.box(0.13 * i - 0.126, 1.019, 0.41, 0.062, 0.047, 0.048, i === 1 ? white : col)
        feed(
          2,
          (_, __, ___, v) => (v === id ? 0.57 : 0),
          () => {
            fx.glow(x, 0.934, 0.483, 0.74, 0.71, col, 0.65)
            fx.glow(0, 1.049, 0.498, 0.88, 0.64, col, 0.41)
          }
        )
      }
    )
  }
  const geo = b.finish(),
    index = geo.index!,
    indices = index.array.slice()
  index.setUsage(T.DynamicDrawUsage)
  const material = new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide })
  const housing = new T.Mesh(geo, material)
  root.add(housing)
  let previous = -1
  return {
    select(r: RadioSave) {
      const key =
        r.patch +
        (r.bus << 4) +
        (r.relay << 6) +
        (r.vera << 8) +
        (Number(r.muted) << 10) +
        (Number(!!(r.clues & clue.contact)) << 11)
      if (key === previous) return
      previous = key
      let length = 0
      for (const p of patches)
        if (p.active(r)) {
          index.array.set(indices.subarray(p.start, p.end), length)
          length += p.end - p.start
        }
      index.needsUpdate = true
      geo.setDrawRange(0, length)
    },
    dispose() {
      geo.dispose()
      material.dispose()
    },
  }
}
