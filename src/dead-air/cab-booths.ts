import * as T from 'three'
import { Fixtures as Batch } from './cab-fixtures'
import { dark, ink, iron, gold, edge, white, sides, type Vec } from './architecture-mesh'
import { lineAt, complete, stops, drops } from './cab-lines'
import { sites, dist } from './port'
import type { Port } from './tide'

import { taxiKiosks } from './port'
function kiosk() {
  const b = new Batch()
  const z = 0.135
  b.box(0, 1.14, 0, 0.16, 2.28, 0.13, dark)
  b.box(0, 0.1, 0, 0.31, 0.2, 0.26, ink)
  b.box(0, 0.21, 0, 0.24, 0.046, 0.183, iron)
  b.box(0, 1.32, 0, 0.576, 1.14, 0.29, ink)
  b.box(0, 1.31, z, 0.537, 1.03, 0.062, 0x964033)
  b.box(0, 1.394, z, 0.51, 0.741, 0.084, 0xff8840)
  for (const s of sides) {
    b.box(0.293 * s, 1.58, 0.11, 0.033, 0.918, 0.64, 0xa64e42)
    b.box(0.295 * s, 1.58, 0.435, 0.048, 0.946, 0.038, gold)
    b.box(0.293 * s, 1.517, 0.45, 0.026, 0.097, 0.023, white)
  }
  b.box(0, 2.031, 0.126, 0.683, 0.064, 0.731, 0xe27538)
  b.box(0, 2.175, 0, 0.624, 0.247, 0.18, dark)
  b.box(0, 2.318, 0, 0.66, 0.032, 0.2, gold)
  for (const s of sides)
    for (let k = 0; k < 8; k++)
      for (let row = 0; row < 2; row++)
        b.box((k - 3.5) * 0.069, 2.136 + row * 0.069, 0.094 * s, 0.069, 0.069, 0.018, (k + row) % 2 ? gold : ink)
  b.box(0.06, 1.617, 0.187, 0.28, 0.138, 0.047, ink)
  b.box(0.06, 1.613, 0.214, 0.24, 0.093, 0.017, 0x37edcd)
  for (let i = 0; i < 8; i++) b.box(-0.04 + i * 0.028, 1.61, 0.225, 0.019, 0.02 + 0.037 * (i % 3), 0.007, 0x104451)
  for (let i = 0; i < 12; i++)
    b.box(
      0.01 + (i % 3) * 0.073,
      1.463 - Math.floor(i / 3) * 0.06,
      0.201,
      0.06,
      0.045,
      0.038,
      i === 11 ? 0x56cfbf : i === 9 ? 0xdc3558 : white
    )
  b.box(0, 1.086, 0.204, 0.41, 0.054, 0.054, dark)
  b.box(0, 1.082, 0.235, 0.32, 0.021, 0.022, iron)
  b.box(0, 0.955, 0.249, 0.559, 0.062, 0.263, edge)
  b.box(-0.14, 1.423, 0.237, 0.067, 0.38, 0.07, dark)
  for (const j of sides) {
    b.box(-0.14, 1.423 + 0.173 * j, 0.222, 0.102, 0.107, 0.099, ink)
    b.box(-0.14, 1.423 + 0.173 * j, 0.181, 0.113, 0.088, 0.087, iron)
  }
  let prev: Vec = [-0.14, 1.24, 0.266]
  for (let i = 1; i <= 38; i++) {
    const u = i / 38,
      v = Math.sin(u * Math.PI)
    const p: Vec = [
      -0.14 + 0.08 * u + 0.01 * Math.sin(i * 3),
      1.24 - 0.38 * u - 0.41 * v,
      0.266 - 0.07 * u + 0.13 * v + 0.006 * Math.cos(i * 3),
    ]
    b.beam(prev, p, 0.011, i % 3 === 0 ? iron : dark)
    prev = p
  }
  return b.finish()
}
export function payphones(scene: T.Scene, reduced: boolean) {
  const geometry = kiosk(),
    base = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  const phones = taxiKiosks.map(([x, z, yaw], k) => {
    const booth = new T.Mesh(geometry, base)
    const light = new T.Mesh(new T.BoxGeometry(0.535, 0.04, 0.034), new T.MeshBasicMaterial({ color: 0xffbe5b }))
    light.position.set(0, 1.971, 0.405)
    booth.add(light)
    booth.position.set(x, 0, z)
    booth.rotation.y = yaw
    booth.visible = false
    scene.add(booth)
    return { booth, light, id: [...stops, ...drops][k] }
  })
  return (p: Port) => {
    for (const { booth, light, id } of phones) {
      const i = lineAt(p, id)
      booth.visible = dist(p, sites[id]) < 52
      if (!booth.visible) continue
      light.visible = i >= 0
      if (!light.visible) continue
      const connected = complete(p, i)
      light.material.color.setHex(connected ? 0x5dffe8 : 0xffeaaa)
      light.scale.y = connected || reduced ? 1 : 1 + 0.64 * Math.sin(p.clock * 5.4)
    }
  }
}
