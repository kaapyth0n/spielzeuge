import * as T from 'three'
import type { Tide } from './tide'

// Ribbon samples are fixed in the street. On a tight bend the light still
// follows the rear axle, even as the rider turns to face the camera.
export function lightTrail(scene: T.Scene) {
  const count = 21
  const geo = new T.BufferGeometry()
  const band = new Float32Array(count * 2 * 3)
  const colour = new Float32Array(count * 2 * 3)
  const edges: number[] = []
  for (let i = 1; i < count; i++) {
    const j = i * 2
    edges.push(j - 2, j - 1, j, j, j - 1, j + 1)
  }
  const pos = new T.BufferAttribute(band, 3).setUsage(T.DynamicDrawUsage)
  const hue = new T.BufferAttribute(colour, 3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position', pos)
  geo.setAttribute('color', hue)
  geo.setIndex(edges)
  const mat = new T.MeshBasicMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexColors: true,
    blending: T.AdditiveBlending,
  })
  const ribbon = new T.Mesh(geo, mat)
  ribbon.frustumCulled = false
  ribbon.visible = false
  scene.add(ribbon)
  const recent = new Float64Array(count)
  let last = -1
  return (g: Tide, visible: boolean) => {
    const { x, z, yaw, clock } = g.p
    if (!visible) {
      ribbon.visible = false
      last = -1
      return
    }
    const turbo = g.overdrive > 0
    const light = turbo || g.bank > 0.06
    if (!light && clock - last > 0.39) {
      ribbon.visible = false
      last = -1
      return
    }
    if (!ribbon.visible && !light) return
    if (light && clock - last > 1 / 80) {
      const u = Math.cos(yaw),
        v = Math.sin(yaw)
      band.copyWithin(6, 0)
      recent.copyWithin(1, 0)
      recent[0] = clock
      for (const i of [0, 1]) {
        const w = i === 0 ? -0.19 : 0.19
        pos.setXYZ(i, x + w * u - 0.79 * v, 0.105, z - w * v - 0.79 * u)
      }
      if (!ribbon.visible || last < 0 || Math.hypot(pos.getX(0) - pos.getX(2), pos.getZ(0) - pos.getZ(2)) > 2.6) {
        for (let i = 1; i < count; i++) band.set(band.subarray(0, 6), i * 6)
        recent.fill(clock)
      }
      ribbon.visible = true
      last = clock
      pos.needsUpdate = true
    }
    for (let i = 0; i < count; i++) {
      const level = Math.max(0, 1 - (clock - recent[i]) / 0.38) ** 2
      for (const d of [0, 1])
        hue.setXYZ(
          i * 2 + d,
          ...((turbo ? [level * 0.09, level * 0.84, level] : [level * 0.77, level * 0.19, level * 0.047]) as [
            number,
            number,
            number
          ])
        )
    }
    hue.needsUpdate = true
  }
}
