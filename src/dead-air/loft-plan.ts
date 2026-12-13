import { blocks, dist, type Point } from './port'
import { line } from './story'
import type { Tide } from './tide'

// The coordinates and absolute deck heights are shared by both renderers,
// the wing's swept collision tests, the residents and the air mail routes.
const names = [
  line('Кинотеатр', 'Kino', 'Cinema'),
  line('Депо', 'Depot', 'Depot'),
  line('Дом крановщиков', 'Kranführerhaus', 'Crane House'),
  line('Отель «Орион»', 'Hotel Orion', 'Orion Hotel'),
  line('Клиника', 'Klinik', 'Clinic'),
  line('Автоматы', 'Spielhalle', 'Arcade'),
  line('Крыша «Соли»', 'Salzdach', 'Salt roof'),
  line('Автопарк', 'Busdepot', 'Bus garage'),
  line('Бокс Веги', 'Vegas Garage', 'Vega’s garage'),
  line('Цех', 'Werk', 'The Works'),
  line('Студия 89.9', 'Studio 89.9', 'Studio 89.9'),
  line('Рынок', 'Markt', 'Market'),
]
export const roofs = [0, 2, 5, 8, 10, 14, 18, 20, 23, 26, 28, 30].map((block, id) => {
  const b = blocks[block]
  return { id, block, name: names[id], x: b.x, z: b.z, y: b.h + 1.84, a: b.w / 2, b: b.d / 2 }
})
export type Roof = (typeof roofs)[number]
export const roofEquipment = (r: Roof, x: number, z: number, radius = 0.32) =>
  x < r.x - r.a + 2.35 + radius && (r.id === 10 ? z > r.z + r.b - 2.65 - radius : z < r.z - r.b + 2.65 + radius)

export const locals = [10, 6, 3, 2].map((roof, id) => {
  const r = roofs[roof]
  const name = [
    line('Лина', 'Lina', 'Lina'),
    line('Иво', 'Ivo', 'Ivo'),
    line('Нора', 'Nora', 'Nora'),
    line('Вадим', 'Wadim', 'Vadim'),
  ][id]
  return { id, name, roof, actor: [2, 12, 10, 3][id], x: r.x + 2.5, y: r.y, z: r.z - 2.35 }
})
export const toward = (a: Point, b: Point) => Math.atan2(b.x - a.x, a.z - b.z)
export const launch = [
  [4.1, 50.1, 19.8],
  [-48.6, 39, 19],
  [-66.25, -48.25, 36.5],
  [48.25, -38.5, 35.8],
].map(([x, z, y], id) => ({ id, x, z, y, angle: toward({ x, z }, roofs[locals[id].roof]) }))
export const radius = 2.4
const ring = (id: number, x: number, z: number, y: number, angle: number) => ({ id, x, z, y, angle })
export const rings = [
  ...launch.map(({ id, x, z, y, angle }) => {
    const d = dist(launch[id], roofs[locals[id].roof]) * 0.55
    return ring(id, x + d * Math.sin(angle), z - d * Math.cos(angle), y + 1.14 - d * 0.21, angle)
  }),
  ring(4, -9, 60, 13.3, -Math.PI / 2),
  ring(5, -31, 5, 9.3, 0),
  ring(6, -31, -14, 13.95, 0),
  ring(7, -38, -41, 25.9, Math.PI / 2),
  ring(8, -1, -41, 26.35, Math.PI / 2),
  ring(9, 53, -15, 12.4, Math.PI),
  ring(10, 63.4, 2, 17.8, Math.PI - 0.62),
  ring(11, 65, 46, 18.3, Math.PI + 0.56),
]
export function windAt(g: Tide) {
  const t = g.p.clock,
    { x, z } = g.p
  return {
    x: 0.86 * Math.sin(t * 0.34 + z * 0.042) + 0.72 * Math.sin(t * 0.106 + x * 0.019),
    z: 0.67 * Math.cos(t * 0.25 - x * 0.068) + 0.58 * Math.sin(t * 0.085 - z * 0.064),
  }
}
