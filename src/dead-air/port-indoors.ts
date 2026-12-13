import { clamp, dist, mix, pt, sites, turn } from './port'
import { roomOpen, roomSpots, type RoomId } from './room-plan'
import { line, type Text } from './story'
import type { Port, Tide, DriverInput } from './tide'

export type InteriorId = RoomId | 0
export const threshold = { id: 'door', x: 0, z: 5.54, y: 1.55 }
export const details = {
  7: [
    { id: 'power', x: -6.44, z: 0.19, y: 2.27 },
    { id: 'picture', x: -4.73, z: 2.88, y: 0.64 },
  ],
  9: [
    { id: 'letter', x: -5.4, z: 5.56, y: 1.3 },
    { id: 'cup', x: 4.93, z: -1.34, y: 1.13 },
  ],
}
export const furnishings: Record<RoomId, { x: number; y: number; z: number; id: string }[]> = {
  7: [...Object.values(roomSpots[7]), ...details[7], threshold],
  9: [...Object.values(roomSpots[9]), ...details[9], threshold],
}
export const labels: Record<string, Text> = {
  nika: line('Ника', 'Nika', 'Nika'),
  kira: line('Кира', 'Kira', 'Kira'),
  mixer: line('Монтажный пульт', 'Mischpult', 'Mixing desk'),
  jukebox: line('Радиола', 'Musikbox', 'Jukebox'),
  tape: line('Кассета под лампой', 'Kassette unter der Lampe', 'Tape under the lamp'),
  ticket: line('Чек со штампом', 'Bon mit Stempel', 'Stamped receipt'),
  power: line('План электросети', 'Stromnetz', 'Power grid'),
  picture: line('Три снимка', 'Drei Fotos', 'Three photos'),
  cup: line('Бумажный кораблик', 'Papierschiff', 'Paper boat'),
  letter: line('Незапечатанный конверт', 'Offener Umschlag', 'Unsealed envelope'),
  door: line('На улицу', 'Nach draußen', 'Back outside'),
}
export function resident(g: Tide) {
  return g.p.room === 7 ? 5 : g.crew.hero === 2 ? 1 : 2
}
export function admission(g: Tide, id: number) {
  const { p } = g
  return (
    (id === 7 || id === 9) &&
    !p.room &&
    !g.battle.active &&
    !g.leap.elevated &&
    !p.below &&
    p.escort < 0 &&
    p.job < 0 &&
    p.out < 0 &&
    p.train < 0 &&
    g.nearest() === id
  )
}
export function changeRoom(g: Tide, id: InteriorId) {
  const p = g.p
  if (id && !admission(g, id)) return false
  if (!id && !p.room) return false
  if (id) {
    p.rx = 0
    p.rz = 3.12
    p.ra = 0
    p.ry = Math.PI
    p.entered |= id === 7 ? 1 : 2
  } else {
    p.bearing = p.room === 7 ? Math.PI : 0
    p.yaw = Math.PI - p.bearing
    g.grace = Math.max(g.grace, 2.4)
  }
  p.room = id
  p.ride = false
  g.vx = g.vz = g.lean = g.speed = g.impact = g.flash = g.scan = 0
  g.sprint = false
  g.inform({ message: id ? sites[id].name : labels.door, fx: id ? 'jump' : 'select' })
  return true
}
export function localPoint(p: Port) {
  return pt(p.rx, p.rz)
}
export function furniture(g: Tide) {
  const p = g.p
  if (!p.room) return
  let d = 99
  let current
  for (const item of furnishings[p.room]) {
    const distance = Math.hypot(p.rx - item.x, p.rz - item.z)
    const near = item.id === 'door' ? 1.73 : item.id === 'nika' || item.id === 'kira' ? 2.48 : 1.98
    if (distance <= near && distance < d) {
      current = item
      d = distance
    }
  }
  return current
}
// Players can move at walking speed, or cross the room at a jog. Keeping
// a separate local pose preserves the street checkpoint while inside.
export function roomStep(g: Tide, dt: number, input: DriverInput) {
  const p = g.p,
    id = p.room
  if (!id) return
  const host = roomSpots[id].host
  const s = Math.sin(p.ra),
    c = Math.cos(p.ra)
  const scale = (input.sprint ? 4.16 : 2.63) / Math.max(1, Math.hypot(input.x, input.z))
  const k = 1 - Math.exp(-dt * 17)
  g.vx = mix(g.vx, (input.x * c - input.z * s) * scale, k)
  g.vz = mix(g.vz, (input.z * c + input.x * s) * scale, k)
  const free = (x: number, z: number) => roomOpen(id, x, z, 0.32) && Math.hypot(x - host.x, z - host.z) > 0.74
  const x = p.rx,
    z = p.rz
  if (free(x + dt * g.vx, z)) p.rx += dt * g.vx
  else g.vx = 0
  if (free(p.rx, z + dt * g.vz)) p.rz += dt * g.vz
  else g.vz = 0
  g.speed = dist(localPoint(p), pt(x, z)) / dt
  g.walk += dt * g.speed
  if (g.speed > 0.08) p.ry = turn(p.ry, Math.atan2(g.vx, g.vz), k)
  g.sprint = g.speed > 3
  p.integrity = clamp(p.integrity + dt * 4, 0, 100)
  g.stamina = clamp(g.stamina + dt * 18, 0, 100)
  g.exhaustion = false
}
