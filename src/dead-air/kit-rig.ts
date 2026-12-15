import * as T from 'three'
import { Batch, dark, edge, ink, iron, white, sides, type Vec } from './architecture-mesh'
import { unpack } from './kit'
import { model } from './traffic'

// Bolt-on parts fit between the two mirrors. Their shape and location
// identify the socket even in silhouette or under a red brake light.
const copper = 0xe48146,
  brass = 0xffbc4d,
  shell = 0xf3ddae,
  sun = 0xffef85
const turquoise = 0x50fff3,
  cobalt = 0x3584ad,
  pink = 0xff73b3,
  lilac = 0xc49bff
const tau = 2 * Math.PI
const left = 0.317,
  rim = -1.1

// Facing the chase camera (-Z). A capped, bevelled annulus in the YX plane.
function collar(b: Batch, x: number, y: number, z: number, r: number, h: number, tint: number, inside = 0) {
  const ring = (i: number, d: number, offset = 0): Vec => [
    x + Math.sin((i * tau) / 20) * d,
    y + Math.cos((i * tau) / 20) * d,
    z + offset,
  ]
  for (let i = 0; i < 20; i++) {
    const j = i + 1
    b.quad(
      ring(i, r, h),
      ring(j, r, h),
      ring(j, r),
      ring(i, r),
      tint,
      undefined,
      0.65 + Math.cos((i * tau) / 20) * 0.36
    )
    b.quad(
      ring(i, r),
      ring(j, r),
      ring(j, r * 0.88, -0.007),
      ring(i, r * 0.88, -0.007),
      tint,
      undefined,
      1.13 + Math.cos((i * tau) / 20) * 0.68
    )
    b.quad(ring(i, r * 0.88, -0.007), ring(j, r * 0.88, -0.007), ring(j, inside, -0.007), ring(i, inside, -0.007), tint)
  }
}
function support(b: Batch, x: number) {
  const side = Math.sign(x)
  b.beam([side * 0.16, 0.851, -0.662], [x, 0.969, -0.84], 0.033, ink, 6)
  b.beam([side * 0.198, 0.799, -1.022], [x, 0.994, -1.018], 0.026, edge, 6)
  b.box(x, 0.923, -0.91, 0.159, 0.054, 0.366, iron)
  b.box(x, 0.911, -0.98, 0.126, 0.037, 0.146, ink)
}
function gyro(b: Batch) {
  support(b, left)
  collar(b, left, 1.031, rim, 0.122, 0.312, ink)
  collar(b, left, 1.031, rim - 0.012, 0.118, 0.056, brass, 0.091)
  collar(b, left, 1.031, rim + 0.135, 0.117, 0.089, copper)
  for (let i = 0; i < 4; i++) {
    const z = rim + 0.046 + i * 0.027
    b.beam([left, 1.031, z], [left, 1.031, z + 0.012], 0.117, edge, 16)
  }
  b.beam([left, 1.031, -0.82], [left, 1.031, -0.799], 0.106, shell, 14)
  for (const d of sides) b.beam([left + d * 0.09, 1.113, -1.11], [left + d * 0.09, 1.113, -0.844], 0.011, shell, 6)
  const fan = new Batch()
  for (let i = 0; i < 6; i++) {
    const p = (r: number, delta: number): Vec => [
      r * Math.sin(((i + delta) * tau) / 6),
      r * Math.cos(((i + delta) * tau) / 6),
      0,
    ]
    fan.quad(p(0.025, 0.3), p(0.083, 0.02), p(0.083, 0.64), p(0.025, 0.78), i % 2 ? shell : brass)
  }
  collar(fan, 0, 0, -0.005, 0.033, 0.022, copper)
  collar(fan, 0, 0, -0.016, 0.024, 0.009, sun)
  const rotor = model(fan)
  rotor.position.set(left, 1.031, rim - 0.017)
  return rotor
}
function winch(b: Batch) {
  support(b, left)
  // Exposed amber cable on the takeup spool with a forged clevis.
  b.box(left, 0.949, -0.806, 0.213, 0.135, 0.156, copper)
  b.box(left, 1.049, -0.806, 0.157, 0.048, 0.1, brass)
  const axle = (x: number, end: number, r: number, col: number) =>
    b.beam([x, 1.039, -1.015], [end, 1.039, -1.015], r, col, 14)
  axle(left - 0.095, left + 0.095, 0.07, copper)
  for (let j = 0; j < 8; j++) axle(left - 0.078 + j * 0.02, left - 0.064 + j * 0.02, 0.079, brass)
  for (const d of sides) {
    const x = left + 0.093 * d
    axle(x, x + 0.018 * d, 0.104, shell)
    b.box(x, 0.95, -1.033, 0.033, 0.081, 0.192, ink)
    b.box(x, 0.92, -1.09, 0.039, 0.089, 0.043, copper)
  }
  b.beam([left, 1.056, -1.094], [left, 0.971, -1.143], 0.013, brass, 7)
  collar(b, left, 0.93, -1.146, 0.047, 0.017, shell, 0.027)
}
function mirror(b: Batch) {
  const x = -left
  support(b, x)
  b.box(x, 0.964, -0.919, 0.178, 0.139, 0.263, ink)
  for (const d of sides) {
    const s = x + 0.119 * d
    b.beam([s, 0.999, -1.058], [s, 1.101, -0.759], 0.021, turquoise, 6)
    b.quad(
      [x, 1.208, -1.119],
      [s, 1.148, -1.081],
      [x + 0.091 * d, 1.011, -1.088],
      [x, 0.93, -1.119],
      d > 0 ? cobalt : edge
    )
    b.quad(
      [x, 1.161, -1.124],
      [x + 0.084 * d, 1.128, -1.096],
      [x + 0.062 * d, 1.029, -1.104],
      [x, 0.977, -1.124],
      d > 0 ? turquoise : white
    )
    b.beam([x, 1.208, -1.119], [s, 1.148, -1.081], 0.013, turquoise, 6)
    b.beam([s, 1.148, -1.081], [x + 0.091 * d, 1.011, -1.088], 0.012, turquoise, 6)
    b.beam([x + 0.091 * d, 1.011, -1.088], [x, 0.93, -1.119], 0.012, turquoise, 6)
  }
}
function decoy(b: Batch) {
  const x = -left
  support(b, x)
  b.box(x, 0.958, -0.925, 0.196, 0.17, 0.262, ink)
  b.box(x, 1.001, -0.898, 0.201, 0.112, 0.22, cobalt)
  for (const d of sides) {
    const u = x + 0.058 * d
    b.beam([u, 1.105, -0.871], [u + d * 0.044, 1.361, -0.969], 0.012, edge, 6)
    b.beam([u, 1.105, -0.871], [u + d * 0.021, 1.238, -0.922], 0.023, dark, 6)
    b.beam([u + d * 0.036, 1.316, -0.953], [u + d * 0.045, 1.368, -0.975], 0.019, turquoise, 6)
  }
  for (let i = 0; i < 4; i++) b.box(x, 1.012 + i * 0.027, -1.048, 0.148, 0.014, 0.03, turquoise)
  collar(b, x, 1.039, -1.101, 0.116, 0.099, ink)
  collar(b, x, 1.039, -1.115, 0.101, 0.022, turquoise, 0.078)
  collar(b, x, 1.039, -1.122, 0.052, 0.021, cobalt)
  collar(b, x, 1.039, -1.139, 0.034, 0.009, white)
}
function bank(b: Batch, phase: boolean) {
  const tint = phase ? lilac : pink
  b.box(0, 0.949, -0.927, 0.353, 0.151, 0.36, ink)
  b.box(0, 0.971, -0.962, 0.385, 0.094, 0.301, dark)
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.114
    if (phase) {
      b.beam([x, 1.074, -1.107], [x, 1.059, -0.739], 0.054, iron, 8)
      b.beam([x, 1.074, -1.111], [x, 1.074, -1.132], 0.046, tint, 8)
    } else b.box(x, 1.041, -0.91, 0.097, 0.076, 0.359, iron)
    for (let j = 0; j < 4; j++) {
      const z = -1.065 + j * 0.08
      b.box(x, 1.105, z, 0.077, 0.018, 0.032, j === 0 ? tint : edge)
    }
  }
  for (const d of sides) {
    b.box(d * 0.185, 0.965, -0.936, 0.021, 0.14, 0.326, tint)
    b.box(d * 0.181, 1.088, -0.927, 0.032, 0.023, 0.371, white)
  }
  b.box(0, 0.982, -1.119, 0.319, 0.101, 0.049, ink)
  b.box(0, 0.969, -1.139, 0.351, 0.014, 0.03, tint)
}

export type RackState = { code: number; charge: number; drift: number; launch: number; mirror: number; lure?: unknown }
function build(k: number) {
  const [drive, pulse, store] = unpack(k)
  const b = new Batch()
  const fan = drive === 1 ? gyro(b) : undefined
  if (drive === 2) winch(b)
  if (pulse === 1) mirror(b)
  if (pulse === 2) decoy(b)
  if (store) bank(b, store === 2)
  const base = model(b)
  base.name = 'Socket rack'
  if (fan) base.add(fan)
  const diodes = new T.InstancedMesh(new T.BoxGeometry(0.078, 0.046, 0.02), new T.MeshBasicMaterial(), 4)
  const pose = new T.Matrix4()
  let count = 0
  if (store) for (const x of [-0.106, 0, 0.106]) diodes.setMatrixAt(count++, pose.makeTranslation(x, 1.03, -1.151))
  if (pulse)
    diodes.setMatrixAt(count++, pose.makeScale(0.57, 1.02, 1).setPosition(-left, pulse === 1 ? 1.098 : 1.039, -1.151))
  diodes.count = count
  if (count) base.add(diodes)
  const color = new T.Color()
  let phase = 0
  return {
    base,
    update(k: RackState, dt: number, reduced: boolean) {
      if (fan) {
        phase += reduced ? 0 : dt * (k.launch ? 15 : k.drift ? 9 : 1.7)
        fan.rotation.z = phase
      }
      if (store) {
        const tint = k.charge >= 3 ? sun : store === 2 ? lilac : pink
        for (let i = 0; i < 3; i++) {
          const amount = Math.max(0, Math.min(1, k.charge - i))
          diodes.setColorAt(i, color.setHex(tint).multiplyScalar(0.13 + amount * 1.8))
        }
      }
      if (pulse) diodes.setColorAt(count - 1, color.setHex(k.mirror || k.lure ? white : turquoise))
      if (diodes.instanceColor) diodes.instanceColor.needsUpdate = true
    },
    dispose() {
      base.removeFromParent()
      base.geometry.dispose()
      base.material.dispose()
      fan?.geometry.dispose()
      fan?.material.dispose()
      diodes.dispose()
      diodes.geometry.dispose()
      diodes.material.dispose()
    },
  }
}

// A kit changes only on install or preview. Keep the current geometry
// while the clock advances and release it immediately on a wiring change.
export function socketRack(bike: T.Object3D) {
  let code = 0,
    rack: ReturnType<typeof build> | undefined
  return {
    update(k: RackState, dt: number, reduced: boolean) {
      if (k.code !== code) {
        code = k.code
        rack?.dispose()
        rack = code ? build(code) : undefined
        if (rack) bike.add(rack.base)
      }
      rack?.update(k, dt, reduced)
    },
    dispose() {
      rack?.dispose()
    },
  }
}

export const parcelColors = [0x69ffe5, 0xffbd53, 0xff6ead] as const

// Enamel service stars on the curved tail. Receive one at a time, in
// the same order and colours as the three delivery routes.
export function badges(bike: T.Object3D) {
  let previous = 0,
    plate: ReturnType<typeof model> | undefined
  function clear() {
    plate?.removeFromParent()
    plate?.geometry.dispose()
    plate?.material.dispose()
    plate = undefined
  }
  return {
    update(stars: number) {
      if (previous === stars) return
      previous = stars
      clear()
      if (!stars) return
      const b = new Batch()
      b.box(0, 0.78, -1.111, 0.321, 0.106, 0.081, ink)
      b.box(0, 0.781, -1.149, 0.321, 0.009, 0.017, edge)
      for (const [i, col] of parcelColors.entries()) {
        const x = (1 - i) * 0.105
        collar(b, x, 0.834, -1.152, 0.047, 0.018, iron)
        if (!(stars & (1 << i))) continue
        const at = (k: number, r: number): Vec => [
          x + r * Math.sin((k * tau) / 5),
          0.834 + r * Math.cos((k * tau) / 5),
          -1.164,
        ]
        for (let j = 0; j < 5; j++)
          b.quad(at(j, 0.052), at(j + 0.5, 0.024), at(j, 0), at(j - 0.5, 0.024), col, undefined, 1.6)
      }
      plate = model(b)
      plate.name = 'Enamel stars'
      bike.add(plate)
    },
    dispose: clear,
  }
}
