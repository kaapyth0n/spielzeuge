import type { Vector3 } from 'three'
import type { Solid } from './village-ground.ts'

// An elevated canopy can cover the camera even when both feet and the
// rider's head fit underneath. Only the trunk blocks walking.
export type Obstacle = Solid & { base?: number }

// Clip the camera boom to the nearest solid along the target-to-eye ray.
export function viewDistance(solids: readonly Obstacle[], target: Vector3, desired: Vector3, boundary = Infinity) {
  const dx = desired.x - target.x,
    dy = desired.y - target.y,
    dz = desired.z - target.z
  const length = Math.hypot(dx, dy, dz)
  let t = 1
  // Keep the entire camera boom within the gap between the fence and the
  // distant forest, including at the four corners and at maximum zoom.
  if (Math.abs(desired.x) > boundary) t = (Math.sign(dx) * boundary - target.x) / dx
  if (Math.abs(desired.z) > boundary) t = Math.min(t, (Math.sign(dz) * boundary - target.z) / dz)
  for (const s of solids) {
    if (Math.min(target.y, desired.y) > s.h || s.h < 0.8) continue
    const x = target.x - s.x,
      z = target.z - s.z
    if (Math.abs(x) > s.w / 2 + Math.abs(dx) || Math.abs(z) > s.d / 2 + Math.abs(dz)) continue
    const a = dx * dx + dz * dz
    let hit = 0,
      end = 1
    if (s.round && a > 1e-8) {
      const b = x * dx + z * dz
      const disc = b * b - a * (x * x + z * z - (s.w * s.w) / 4)
      if (disc < 0) continue
      hit = (-b - Math.sqrt(disc)) / a
      end = (-b + Math.sqrt(disc)) / a
    } else {
      const ax = (-s.w / 2 - x) / (dx || 1e-8),
        bx = (s.w / 2 - x) / (dx || 1e-8)
      const az = (-s.d / 2 - z) / (dz || 1e-8),
        bz = (s.d / 2 - z) / (dz || 1e-8)
      hit = Math.max(Math.min(ax, bx), Math.min(az, bz))
      end = Math.min(Math.max(ax, bx), Math.max(az, bz))
    }
    if (dy < 0) hit = Math.max(hit, (s.h - target.y) / dy)
    if (dy > 0) end = Math.min(end, (s.h - target.y) / dy)
    if (s.base !== undefined) {
      if (dy > 0) hit = Math.max(hit, (s.base - target.y) / dy)
      else if (target.y < s.base) continue
      else if (dy < 0) end = Math.min(end, (s.base - target.y) / dy)
    }
    // A wide canopy can enclose the target itself when the pet lands.
    // Keep a padded trunk visible if the player is looking towards it.
    if (hit < 0 && s.base === undefined && x * dx + z * dz >= 0) continue
    if (end >= 0 && hit <= end && hit < t) t = Math.max(hit, 0)
  }
  return t === 1 ? length : Math.max(0, length * t - 0.23)
}
