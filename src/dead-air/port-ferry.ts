import * as T from 'three'
import { Batch, aqua, dark, iron, edge, gold, sides, ink, white, pink } from './architecture-mesh'
import { model } from './traffic'
import { floatAt, gaps, belayed } from './port-leap'
import type { Tide } from './tide'

// Retired battery rafts still take a charge when a runner lands on
// the central pressure plate. Lamps repeat their colours on the quay.
function pontoon(id: number) {
  const { a, b, lane } = floatAt(id, 0)
  const base = new Batch(),
    lit = new Batch()
  const tone = [0xc25135, 0x6974b6, 0xc17a29][lane]
  base.box(0, -2.62, 0, a * 1.72, 2.14, b * 1.7, tone)
  base.box(0, -0.52, 0, a * 2, 0.39, b * 2, dark)
  base.box(0, -0.14, 0, a * 1.88, 0.13, b * 1.9, iron)
  for (let i = -5; i <= 5; i++) {
    base.box((i * a) / 6, -0.032, 0, a * 0.151, 0.034, b * 1.61, i % 2 ? edge : 0x766c8f)
    for (const s of sides) base.box((i * a) / 6, -0.09, s * (b - 0.121), a * 0.14, 0.12, 0.15, i % 2 ? ink : gold)
  }
  for (const s of sides) {
    const x = (a - 0.1) * s
    base.box(x, -1.7, 0, 0.24, 1.77, b * 1.9, tone)
    lit.box(x, 0.072, 0, 0.053, 0.036, b * 1.44, white)
    for (const f of sides) {
      const z = f * (b - 0.24)
      base.box(x, -2.04, z, 0.36, 2.2, 0.35, ink)
      base.box(x, -0.3, z, 0.38, 0.28, 0.36, iron)
      base.box(x, 0.11, z, 0.34, 0.06, 0.37, edge)
      lit.box(x, 0.18, z, 0.23, 0.06, 0.23, white)
      base.box(x, -0.78, z, 0.4, 0.16, 0.37, 0xf6c783)
      base.box(a * 0.51 * s, -1.46, b * f, 0.44, 1, 0.13, tone)
      base.box(a * 0.52 * s, -0.42, b * f, 0.5, 0.21, 0.08, ink)
      lit.box(a * 0.52 * s, -0.38, b * f, 0.42, 0.12, 0.09, white)
    }
    lit.box(0, -0.21, b * s, a * 1.5, 0.06, 0.038, white)
    for (let i = -7; i <= 7; i++) {
      const x = i * 0.132
      base.box(x, -0.85, b * 0.87 * s, 0.054, 0.43, 0.037, ink)
      base.box(x, -0.81, b * 0.9 * s, 0.039, 0.42, 0.018, tone)
    }
  }
  base.box(0, 0.01, 0, 1.5, 0.039, 1.5, ink)
  for (const s of sides) {
    for (const a of [-1, 1]) {
      base.box(a * 0.62, 0.049, s * 0.61, 0.148, 0.019, 0.16, edge)
      base.box(a * 0.62, 0.065, s * 0.61, 0.068, 0.018, 0.064, dark)
    }
    for (let i = 0; i < 2; i++) {
      const z = s * (i * 0.24 - 0.14)
      for (const d of sides) lit.beam([0, 0.063, z + s * 0.24], [d * 0.44, 0.063, z], 0.061, white)
    }
  }
  const group = model(base),
    lamp = model(lit)
  group.add(lamp)
  group.name = 'Float ' + id
  const wake = new T.Mesh(
    new T.RingGeometry(0.9, 1, 16).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.35,
      color: aqua,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  wake.scale.set(a * 1.8, 1, b * 1.7)
  group.add(wake)
  return { group, lamp, wake }
}
function landingPosts() {
  const batch = new Batch()
  for (const { x } of gaps)
    for (const d of sides) {
      for (const s of sides) {
        const a = x + s * 2.35
        batch.box(a, 0, d * 7.86, 0.42, 0.89, 0.41, ink)
        batch.box(a, 0.06, d * 7.86, 0.45, 0.12, 0.43, gold)
        batch.box(a, 0.85, d * 7.86, 0.4, 0.2, 0.39, aqua)
        batch.box(a, 1, d * 7.86, 0.44, 0.05, 0.43, edge)
        for (let i = 0; i < 4; i++)
          batch.beam(
            [x + s * 0.2, 0.04, d * (8.56 + i * 0.35)],
            [x + s * 0.65, 0.04, d * (8.79 + i * 0.35)],
            0.035,
            gold
          )
      }
      batch.box(x, 0.023, d * 7.84, 4.35, 0.04, 0.17, 0xf77041)
    }
  return model(batch)
}
export function ferries(scene: T.Scene) {
  const floats = Array.from({ length: 9 }, (_, i) => pontoon(i))
  scene.add(landingPosts(), ...floats.map((t) => t.group))
  return (game: Tide, reduced: boolean) => {
    const { p, leap } = game
    floats.forEach(({ group, lamp, wake }, id) => {
      const q = floatAt(id, p.clock, p)
      group.visible = Math.abs(q.x - p.x) < 64 && Math.abs(q.z - p.z) < 60
      if (!group.visible) return
      group.position.set(q.x, q.y, q.z)
      const charged =
        belayed(p, q.lane) || !!(p.ferries & (1 << q.lane) || (leap.lane === q.lane && leap.crossed & (1 << id % 3)))
      lamp.material.color.setHex(q.warn > 0.42 ? pink : charged ? 0x4bffb5 : gold)
      lamp.material.color.multiplyScalar(q.warn && !reduced ? 1 + q.warn * Math.cos(p.clock * 14) * 0.45 : 1.55)
      wake.position.y = -q.y - 0.08
      wake.material.opacity = (q.warn ? 0.17 : 0.066) * (reduced ? 1 : 1 + 0.43 * Math.cos(p.clock * 3.1 + id))
    })
  }
}
