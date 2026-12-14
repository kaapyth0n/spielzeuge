import * as T from 'three'
import type { Tide } from './tide'

// Samples stay in the street. In a slide the spray leaves the rear tyre in
// the direction of slip, and even a moving camera can't straighten the wake.
export function lightTrail(scene: T.Scene) {
  const count = 33
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const geometry = new T.BufferGeometry()
  const band = new Float32Array(count * 4 * 3)
  const colour = new Float32Array(count * 4 * 3)
  const edges: number[] = []
  for (let i = 1; i < count; i++)
    for (const k of [0, 2]) {
      const j = i * 4 + k
      edges.push(j - 4, j - 3, j, j, j - 3, j + 1)
    }
  const pos = new T.BufferAttribute(band, 3).setUsage(T.DynamicDrawUsage)
  const hue = new T.BufferAttribute(colour, 3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', pos)
  geometry.setAttribute('color', hue)
  geometry.setIndex(edges)
  const mat = new T.MeshBasicMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexColors: true,
    blending: T.AdditiveBlending,
  })
  mat.forceSinglePass = true
  const ribbon = new T.Mesh(geometry, mat)
  ribbon.frustumCulled = ribbon.visible = false
  scene.add(ribbon)
  const recent = new Float64Array(count)
  const tints = new Float32Array(count * 3)
  const spray = new T.BufferGeometry()
  const drops = new T.BufferAttribute(new Float32Array(count * 6 * 3), 3).setUsage(T.DynamicDrawUsage)
  const shine = new T.BufferAttribute(new Float32Array(count * 6 * 3), 3).setUsage(T.DynamicDrawUsage)
  spray.setAttribute('position', drops)
  spray.setAttribute('color', shine)
  const mist = new T.Points(
    spray,
    new T.PointsMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
      size: 0.038,
    })
  )
  mist.frustumCulled = mist.visible = false
  scene.add(mist)
  let last = -1
  const sprayX = new Float32Array(count),
    sprayZ = new Float32Array(count)
  return (g: Tide, visible: boolean) => {
    const { x, z, yaw, clock } = g.p
    if (!visible || clock < last || clock - last > 0.42) {
      mist.visible = ribbon.visible = false
      last = -1
      if (!visible) return
    }
    const turbo = g.overdrive > 0
    const bank = g.bank > 0.06
    const normal = !turbo && !bank
    const power = Math.min(1, Math.max(0, (g.speed - 6) / 12))
    if (clock - last > 1 / 80 && (!normal || (!reduced && power > 0))) {
      const u = Math.cos(yaw),
        v = Math.sin(yaw)
      band.copyWithin(12, 0)
      recent.copyWithin(1, 0)
      tints.copyWithin(3, 0)
      sprayX.copyWithin(1, 0)
      sprayZ.copyWithin(1, 0)
      const slip = (g.vx * u - g.vz * v) * 0.43
      sprayX[0] = u * slip
      sprayZ[0] = -v * slip
      recent[0] = clock
      const gain = normal ? (g.braking ? 0.84 : 0.31) * power : 1
      // Regenerative braking returns to blue as the cell takes current.
      const cyan = turbo || g.recharging
      tints[0] = (cyan ? 0.12 : 0.98) * gain
      tints[1] = (cyan ? 0.84 : bank ? 0.29 : 0.07) * gain
      tints[2] = (cyan ? 1 : bank ? 0.05 : 0.36) * gain
      for (let d = 0; d < 4; d++) {
        const w = (d < 2 ? -1 : 1) * ((d === 0 || d === 3 ? 1 : -1) * (normal ? 0.045 : 0.086) + 0.137)
        pos.setXYZ(d, x + w * u - 0.84 * v, 0.07, z - w * v - 0.84 * u)
      }
      if (!ribbon.visible || Math.hypot(pos.getX(0) - pos.getX(4), pos.getZ(0) - pos.getZ(4)) > 3.1) {
        for (let i = 1; i < count; i++) band.set(band.subarray(0, 12), i * 12)
        recent.fill(-10, 1)
      }
      ribbon.visible = true
      last = clock
      pos.needsUpdate = true
    }
    if (!ribbon.visible) return
    let emitted = 0
    for (let i = 0; i < count; i++) {
      const age = clock - recent[i],
        level = Math.max(0, 1 - age / 0.4) ** 2
      const r = tints[3 * i] * level,
        green = tints[3 * i + 1] * level,
        b = tints[3 * i + 2] * level
      for (let d = 0; d < 4; d++) hue.setXYZ(i * 4 + d, r, green, b)
      if (reduced || age > 0.29) continue
      const q = 12 * i
      const u = band[q + 9] - band[q],
        v = band[q + 11] - band[q + 2]
      const x0 = band[q] + u * 0.5 + age * sprayX[i],
        z0 = band[q + 2] + v * 0.5 + age * sprayZ[i]
      const noise = Math.floor(recent[i] * 90)
      for (let d = 0; d < 6; d++) {
        const seed = ((noise * 37 + d * 29) % 101) / 101
        const rise = 0.075 + age * (0.6 + seed * 1.35 - 6.7 * age)
        if (rise < 0.042) continue
        const spread = (d % 2 ? -1 : 1) * (0.25 + age * (2 + 5 * seed))
        drops.setXYZ(emitted, x0 + spread * u, rise, z0 + spread * v)
        shine.setXYZ(emitted++, r * 0.65 + level * 0.05, green * 0.52 + level * 0.22, b * 0.63 + level * 0.32)
      }
    }
    hue.needsUpdate = true
    mist.visible = emitted > 0
    spray.setDrawRange(0, emitted)
    drops.needsUpdate = shine.needsUpdate = true
  }
}
