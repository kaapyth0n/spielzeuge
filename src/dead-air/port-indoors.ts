import { clamp, dist, mix, pt, sites, turn } from './port'
import { isRoomId, roomOpen, roomSpots, type RoomId } from './room-plan'
import { line, type Text } from './story'
import { clue } from './port-probe-scan'
import type { Port, Tide, DriverInput } from './tide'

export type InteriorId = RoomId | 0
export const threshold = { id: 'door', x: 0, z: 5.54, y: 1.55 }
export const details = {
  1: [
    { id: 'seat', x: 4.36, z: -1.42, y: 0.84 },
    { id: 'booth', x: -5.59, z: -4.58, y: 1.49 },
  ],
  8: [
    { id: 'waybill', x: -4.22, z: 3.64, y: 1.07 },
    { id: 'dispatch', x: -5.87, z: -2.77, y: 1.49 },
  ],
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
  1: [...Object.values(roomSpots[1]), ...details[1], threshold],
  8: [...Object.values(roomSpots[8]), ...details[8], threshold],
  7: [...Object.values(roomSpots[7]), ...details[7], threshold],
  9: [...Object.values(roomSpots[9]), ...details[9], threshold],
}
export const labels: Record<string, Text> = {
  grom: line('Гром', 'Grom', 'Grom'),
  vega: line('Вега', 'Vega', 'Vega'),
  projector: line('Кинопроектор', 'Filmprojektor', 'Film projector'),
  canister: line('Коробка с плёнкой', 'Filmdose', 'Film can'),
  seat: line('Кресло B14', 'Sitz B14', 'Seat B14'),
  booth: line('Телефон киномеханика', 'Vorführtelefon', 'Projectionist’s phone'),
  starter: line('Пусковой блок', 'Starterbatterie', 'Starter pack'),
  helmet: line('Шлем Веги', 'Vegas Helm', 'Vega’s helmet'),
  waybill: line('Путевой лист', 'Fahrtenbuch', 'Driver’s log'),
  dispatch: line('Телефон диспетчера', 'Leitstellentelefon', 'Dispatch phone'),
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
export const isHost = (id: string) => id === 'nika' || id === 'kira' || id === 'vega' || id === 'grom'
export function resident(g: Tide) {
  if (g.p.room === 1) return 4
  if (g.p.room === 8) return g.crew.hero === 0 ? 1 : 0
  return g.p.room === 7 ? 5 : g.crew.hero === 2 ? 1 : 2
}
export function admission(g: Tide, id: number) {
  const { p } = g
  return (
    isRoomId(id) &&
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
export function studioLive(g: Tide) {
  const { p } = g
  return p.target === 7 && !p.course && g.visiting < 0 && p.ending < 0 && !!(p.saved & (p.saved - 1))
}
export const waitingForTape = (g: Tide) => !studioLive(g) && !g.p.radio.bus && !(g.p.radio.clues & clue.tape)

// The first crossing of the studio door opens the wider view. A restored
// save inside the room has no entrance cue, including on older profiles.
const entranceZ = 3.12
const arrivals = new WeakMap<Tide, number>()
export function studioFrame(g: Tide) {
  const prior = arrivals.get(g)
  if (!prior) return 0
  const p = g.p
  // Only the player's movement or turn narrows the view. Pausing, looking
  // up and pinching never pan the camera or alter the walking direction.
  const t = Math.min(1, Math.max(Math.hypot(p.rx, p.rz - entranceZ) / 3.87, Math.abs(p.ra)))
  const amount = Math.min(prior, 1 - t * t * (3 - 2 * t))
  if (amount) arrivals.set(g, amount)
  else arrivals.delete(g)
  return amount
}
export function changeRoom(g: Tide, id: InteriorId) {
  const p = g.p
  if (id && !admission(g, id)) return false
  if (!id && !p.room) return false
  arrivals.delete(g)
  if (id === 7 && !(p.entered & 1) && waitingForTape(g)) arrivals.set(g, 1)
  if (id) {
    p.rx = 0
    p.rz = entranceZ
    p.ra = 0
    p.ry = Math.PI
    p.entered |= { 7: 1, 9: 2, 8: 4, 1: 8 }[id]
  } else {
    p.bearing = p.room === 7 || p.room === 1 || p.room === 8 ? Math.PI : 0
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
    const near = item.id === 'door' ? 1.73 : isHost(item.id) ? 2.48 : 1.98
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
