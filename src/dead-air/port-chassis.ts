import { obstacles, spans, open, type Point } from './port'
import { clipsEquipment } from './street-work'
import type { Tide } from './tide'

// Extents include the tyres. The player origin is between the axles.
const width = 0.44,
  length = 1.27

// A stallholder makes space for an approaching bike without moving the
// interaction anchor. Prefer the side already taken if the wheel turns.
export function stepAside(q: Point, previous: Point, p: Point & { yaw: number }, bridge: boolean) {
  const u = Math.sin(p.yaw),
    v = Math.cos(p.yaw)
  const along = (q.x - p.x) * u + (q.z - p.z) * v
  const across = (q.x - p.x) * v - (q.z - p.z) * u
  const advance = Math.max(0, Math.abs(along) - length - 0.58)
  if (advance >= 1.55 || Math.abs(across) >= width + 0.78) return q
  const blend = Math.min(1, 1 - advance / 1.55)
  const amount = blend * blend * (3 - 2 * blend)
  const was = (previous.x - q.x) * v - (previous.z - q.z) * u
  const side = (Math.abs(across) > 0.35 || Math.abs(was) > 1.65 ? across : across + was) < 0 ? -1 : 1
  for (const sign of [side, -side]) {
    const offset = (sign * (width + 0.78) - across) * amount
    const x = q.x + v * offset,
      z = q.z - u * offset
    if (open(x, z, bridge, 0.36)) return { x, z }
  }
  return q
}

export function roomForBike(x: number, z: number, yaw: number, bridge: boolean) {
  const dx = Math.sin(yaw),
    dz = Math.cos(yaw)
  const u = Math.abs(dx),
    v = Math.abs(dz)
  const a = length * u + width * v,
    b = length * v + width * u
  if (Math.abs(x) > 93 - a || Math.abs(z) > 84 - b) return false
  if (Math.abs(z) < 7.5 + b && !spans.some((q) => (q || bridge) && Math.abs(q - x) < 4.4 - a)) return false
  // Separating axes of the kerb and the two axes of the chassis. In
  // particular a diagonal bike can nose around a corner, not through it.
  for (const o of obstacles) {
    const rx = o.x - x,
      rz = o.z - z
    if (Math.abs(rx) >= o.a + a || Math.abs(rz) >= o.b + b) continue
    if (
      Math.abs(rx * dx + rz * dz) < length + u * o.a + v * o.b &&
      Math.abs(rx * dz - rz * dx) < width + v * o.a + u * o.b
    )
      return false
  }
  return true
}

function fits(g: Tide, x: number, z: number, yaw: number) {
  return roomForBike(x, z, yaw, g.bridge) && !clipsEquipment(g, x, z) && (!g.trafficFree || g.trafficFree(x, z, yaw))
}

// Use the parking angle closest to the camera. Never move a checkpoint
// just because an old save was made with only the rider footprint.
export function parkAngle(g: Tide, yaw: number) {
  const { x, z } = g.p
  for (let i = 0; i <= 24; i++) {
    const a = yaw + (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 24
    if (fits(g, x, z, a)) return a
  }
  return undefined
}

export function steerBike(g: Tide, delta: number) {
  const p = g.p
  const to = p.yaw + delta
  if (!delta || fits(g, p.x, p.z, to)) return true
  // At walking speed roll the bike around its blocked wheel. The other
  // wheel has room to swing out, even with the nose against a wall.
  if (g.speed > 5) return false
  const dx = Math.sin(p.yaw) - Math.sin(to),
    dz = Math.cos(p.yaw) - Math.cos(to)
  const setback = width * Math.abs(Math.sin(delta))
  for (const sign of [1, -1]) {
    const x = p.x + sign * (dx * length - Math.sin(p.yaw) * setback)
    const z = p.z + sign * (dz * length - Math.cos(p.yaw) * setback)
    if (fits(g, x, z, to)) {
      p.x = x
      p.z = z
      return true
    }
  }
  return false
}
