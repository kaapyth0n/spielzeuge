import { streetLine, type Crossings } from './port-bike-route'
import { fieldObjects } from './port-probe-state'
import { parkedObstacles } from './port-parking'
import type { Block, Prop } from './architecture'
import { rng, type Mode } from './engine'
import { line, type Text } from './story'

export type Point = { x: number; z: number }
export const pt = (x: number, z: number) => ({ x, z })
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const turn = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
export const roadsX = [-88, -44, 0, 44, 88],
  roadsZ = [-76, -44, -14, 14, 44, 76]
export const blocks: Block[] = [],
  props: Prop[] = []
export const seed = rng(89901)
const kinds: Block['kind'][][] = [
  ['ruin', 'apartments', 'depot', 'hotel', 'tower', 'apartments', 'warehouse', 'pump'],
  ['hotel', 'market', 'clinic', 'apartments', 'ruin', 'tower', 'arcade', 'club'],
  ['depot', 'warehouse', 'cafe', 'apartments', 'depot', 'hotel', 'ruin', 'garage'],
  ['apartments', 'shrine', 'warehouse', 'pump', 'radio', 'club', 'market', 'apartments'],
]
const add = (kind: Prop['kind'], x: number, z: number, yaw = 0) =>
  props.push({ kind, x, z, yaw, seed: props.length + 3 })
// Fronts alternate at the waterfront. Back alleys remain traversable.
for (const [row, z] of [-60, -29, 29, 60].entries()) {
  for (let j = 0; j < 8; j++) {
    const x = (Math.floor(j / 2) - 1.5) * 44 + (j % 2 ? 9 : -9),
      kind = kinds[row][j]
    const high = kind === 'tower' || kind === 'hotel' || kind === 'apartments'
    const yaw = row === 0 || row === 2 || (row === 3 && j === 1) ? 0 : Math.PI
    blocks.push({
      kind,
      x,
      z,
      w: 13 + seed() * 2.2,
      d: 12 + seed() * 3.5,
      h: high ? 16 + seed() * 24 : kind === 'ruin' ? 5 : kind === 'radio' ? 13 : 6 + seed() * 5,
      yaw,
      seed: row * 38 + j + 1,
    })
    const f = Math.cos(yaw)
    add(['vending', 'bench', 'crate', 'sign'][j % 4] as Prop['kind'], x + 4.8, z + f * 8.6, yaw)
    if (!high && j % 2 === 0) add('crate', x - 4, z - f * 8.7)
  }
  for (const x of roadsX) {
    add('lamp', x + (x === 88 ? -5.1 : 5.1), z + 6, x === 88 ? -Math.PI / 2 : Math.PI / 2)
    if (Math.abs(x) !== 88) add('palm', x - 5.3, z - 6)
  }
}
for (const f of [-1, 1]) {
  for (const x of [-83, -71, -59, -31, -18, -8, 8, 18, 31, 59, 71, 83]) {
    add('palm', f === 1 && (x === -18 || x === -31) ? x + (x === -18 ? 6 : -2) : x, f * 8.5)
    if (x % 2 === 1) add('bench', x + 3, f * 8.8, f === 1 ? Math.PI : 0)
  }
  for (const x of [-81, -50, -15, 21, 54, 76]) add('lamp', x, f * 80, f === 1 ? Math.PI : 0)
  for (const x of [-74, -66, -58, 58, 66, 74]) add('stall', x, f * 39, f === 1 ? 0 : Math.PI)
  for (const z of [-75, -65, -25, 0, 25, 55, 75]) if (z) add('tank', f * 92, z)
}
export const obstacles = blocks.map(({ x, z, w, d }) => ({ x, z, a: w / 2 + 0.38, b: d / 2 + 0.38 }))
for (const p of props) {
  const a =
    p.kind === 'stall'
      ? 1.65
      : p.kind === 'bench'
      ? 0.98
      : p.kind === 'tank'
      ? 1.45
      : p.kind === 'vending'
      ? 0.62
      : 0.35
  obstacles.push({ x: p.x, z: p.z, a, b: p.kind === 'bench' ? 0.35 : p.kind === 'stall' ? 0.87 : a })
}
obstacles.push({ x: 13, z: 36.5, a: 4.32, b: 1.36 })
// Small dispatch kiosks beside existing public stops, away from moving lanes.
export const taxiKiosks = [
  [15.51, 38.67, -0.64],
  [-46.04, 48.02, 1.09],
  [-51.04, 68.42, -0.22],
  [-33.7, -37.72, 2.52],
  [-72.95, -51.03, -0.74],
  [72.95, -50.79, 0.65],
]
const added = [
  ...taxiKiosks.map(([x, z]) => ({ x, z, a: 0.33, b: 0.33 })),
  ...parkedObstacles,
  ...fieldObjects.map(({ x, z }, i) => ({
    x,
    z,
    a: [0.56, 1.04, 0.72, 0.39][i],
    b: [0.43, 0.56, 0.55, 0.4][i],
  })),
]
obstacles.push(...added)

// Checkpoints made before the service bays were occupied may be inside
// a parked car. Keep the route and progression, moving just to the kerb.
export function unpark(q: Point, bridge: boolean) {
  const box = added.find((o) => Math.abs(q.x - o.x) < o.a + 0.38 && Math.abs(q.z - o.z) < o.b + 0.38)
  if (!box) return
  const sides = [
    pt(box.x - box.a - 0.4, q.z),
    pt(box.x + box.a + 0.4, q.z),
    pt(q.x, box.z - box.b - 0.4),
    pt(q.x, box.z + box.b + 0.4),
  ]
  const free = sides.filter((o) => open(o.x, o.z, bridge)).sort((a, b) => dist(a, q) - dist(b, q))[0]
  if (free) Object.assign(q, free)
  else {
    // At a corner two edges may touch walls and the others a prop.
    for (let d = 0.4; d < 6; d += 0.22)
      for (let i = 0; i < 24; i++) {
        const x = q.x + Math.sin((i * Math.PI) / 12) * d,
          z = q.z + Math.cos((i * Math.PI) / 12) * d
        if (open(x, z, bridge)) {
          Object.assign(q, { x, z })
          return
        }
      }
  }
}
export const spans = [-44, 0, 44]
export function open(x: number, z: number, bridge: boolean, r = 0.38) {
  if (Math.abs(x) > 93 - r || Math.abs(z) > 84 - r) return false
  if (Math.abs(z) < 7.5 + r && !spans.some((v) => (v !== 0 || bridge) && Math.abs(v - x) < 4.4 - r)) return false
  for (const o of obstacles) if (Math.abs(o.x - x) < o.a + r && Math.abs(o.z - z) < o.b + r) return false
  return true
}
export function lineOfSight(a: Point, b: Point) {
  const n = dist(a, b) / 1.2
  for (let i = 1; i < n; i++) {
    const x = mix(a.x, b.x, i / n),
      z = mix(a.z, b.z, i / n)
    for (let k = 0; k < blocks.length; k++) {
      const o = obstacles[k]
      if (Math.abs(x - o.x) < o.a && Math.abs(z - o.z) < o.b) return false
    }
  }
  return true
}
export const names = [
  line('Восточный док', 'Ostpier', 'East Pier'),
  line('Соляной рынок', 'Salzmarkt', 'Salt Market'),
  line('Старая дамба', 'Alter Damm', 'Old Levee'),
  line('Квартал антенн', 'Antennenviertel', 'Aerial Row'),
]
export const district = (p: Point) => (p.x < 0 ? 1 : 0) + (p.z < 0 ? 2 : 0)
export type Place = Point & { name: Text; glyph: string; actor?: number; mode?: Mode; secret?: boolean }
const site = (x: number, z: number, glyph: string, name: Text, actor?: number, mode?: Mode, secret = false): Place => ({
  x,
  z,
  glyph,
  name,
  actor,
  mode,
  secret,
})
export const sites: Place[] = [
  site(-31, 49, 'Ⅰ', line('Укрытие • Цех', 'Schutzraum • Werk', 'Shelter • The Works'), 1, 'brawl'),
  site(-75, -49, 'Ⅱ', line('Укрытие • Кино', 'Schutzraum • Kino', 'Shelter • Cinema'), 4, 'duel'),
  site(75, -49, 'Ⅲ', line('Укрытие • Док', 'Schutzraum • Dock', 'Shelter • Dock'), 3, 'top'),
  site(13, 39, '✚', line('Автобус №7', 'Bus Nr. 7', 'Bus No. 7')),
  site(-31, -39, '✚', line('Клиника', 'Klinik', 'Clinic')),
  site(-4, 10, '⇅', line('Разводной мост', 'Klappbrücke', 'Drawbridge')),
  site(31, -39, 'ϟ', line('Глушитель', 'Störsender', 'Jammer'), undefined, 'fly'),
  site(10, 50, '◉', line('Студия 89.9', 'Studio 89.9', 'Studio 89.9'), 5),
  site(75, 41, '⚙', line('Бокс Веги', 'Vegas Garage', 'Vega’s garage'), 0, 'drive'),
  site(-31, 39, '☕', line('Закусочная «Соль»', 'Imbiss Salz', 'Salt Diner'), 2, 'side'),
  site(-31, -70, '▲', line('Крыша депо', 'Depotdach', 'Depot roof'), undefined, 'jump'),
  site(-75, 18, '◆', line('Контейнер 07', 'Container 07', 'Container 07'), undefined, 'run'),
  site(-4, -10, '⇅', line('Разводной мост', 'Klappbrücke', 'Drawbridge')),
  site(-53, 70, '✦', line('Храм дождя', 'Regentempel', 'Rain Shrine')),
  site(-22, 28, '♫', line('Глухой переулок', 'Sackgasse', 'Blind Alley'), undefined, undefined, true),
  site(91, -14, '♫', line('Сломанный маяк', 'Kaputter Leuchtturm', 'Broken beacon'), undefined, undefined, true),
  site(-88, -78, '♫', line('Станция «Море»', 'Station Meer', 'Sea Station'), undefined, undefined, true),
  site(58, 81, 'ϟ', line('Запас прилива', 'Flutreserve', 'Tide reserve'), undefined, undefined, true),
  site(-67, -10, 'ϟ', line('Паромная касса', 'Fährtickets', 'Ferry office'), undefined, undefined, true),
  site(-44, 49, 'M', line('Метро • Рыбный ряд', 'Metro • Fischmarkt', 'Metro • Fish Market')),
  site(44, 49, 'M', line('Метро • Эфир', 'Metro • Studio', 'Metro • Airwaves')),
  site(-44, -49, 'M', line('Метро • Экран', 'Metro • Leinwand', 'Metro • Silver Screen')),
  site(44, -49, 'M', line('Метро • Верфь', 'Metro • Werft', 'Metro • Shipyard')),
  site(-44, 0, 'ϟ', line('Западная помпа', 'Westpumpe', 'West pump')),
  site(44, 0, 'ϟ', line('Восточная помпа', 'Ostpumpe', 'East pump')),
  site(0, -44, 'ϟ', line('Северная помпа', 'Nordpumpe', 'North pump')),
  site(0, 0, '⑦', line('Поезд-призрак', 'Geisterzug', 'Ghost train')),
  site(0, 44, '✦', line('Касса забытого', 'Fundbüro', 'Lost property')),
  site(31, 81, '♥', line('Соль на капоте', 'Salz auf der Haube', 'Salt on the bonnet')),
  site(-81, 75, '♥', line('Старое кольцо', 'Wendeschleife', 'The old terminus')),
  site(31, 70, '♥', line('Танцпол на двоих', 'Tanzfläche für zwei', 'Dance for two')),
  site(63, 10, '♥', line('Звезда над водой', 'Stern am Wasser', 'Star on the water')),
  site(-62, -76, '♥', line('Двор с качелями', 'Hof mit Schaukel', 'Swing yard')),
  site(-10, 11, '♥', line('Обратная сторона', 'Rückseite', 'The flip side')),
]
export const counts = [11, 14, 17]
export const colors = [
  '#ffc469',
  '#ffc469',
  '#ffc469',
  '#66ffbf',
  '#66ffbf',
  '#5affff',
  '#5affff',
  '#ff639e',
  '#5affff',
  '#ff639e',
  '#ff639e',
  '#ff639e',
  '#5affff',
  '#ff639e',
]
export const tone = (id: number) =>
  id >= 28 ? '#ff8daa' : id >= 19 && id < 23 ? '#b59aff' : id >= 23 ? '#65f0e2' : colors[id] || '#fff3a4'

export const stations = [19, 20, 21, 22],
  pumps = [23, 24, 25],
  stopFor = [19, 21, 22]
export const axes = [-44, 0, 44]
export const onPlatform = (q: Point) =>
  Math.abs(q.x - 44 * Math.round(q.x / 44)) < 8 && Math.abs(q.z - 44 * Math.round(q.z / 44)) < 8
export function tunnel(x: number, z: number, r = 0.38) {
  const dx = Math.abs(x - 44 * Math.round(x / 44)),
    dz = Math.abs(z - 44 * Math.round(z / 44))
  return Math.max(Math.abs(x), Math.abs(z)) < 52 - r && (Math.min(dx, dz) < 4 - r || Math.max(dx, dz) < 8 - r)
}
export function clearView(a: Point, b: Point, below: boolean) {
  if (!below) return lineOfSight(a, b)
  const n = dist(a, b)
  for (let i = 1; i < n; i++) if (!tunnel(mix(a.x, b.x, i / n), mix(a.z, b.z, i / n), 0)) return false
  return true
}

// The same map is used by the escape route planner and NPC navigation.
const width = 95,
  height = 85
const grids = new Map<number, Uint8Array>()
function grid(bridge: boolean, below: boolean) {
  const key = below ? 2 : +bridge
  let m = grids.get(key)
  if (!m) {
    m = new Uint8Array(width * height)
    for (let i = 0; i < m.length; i++)
      m[i] = below
        ? +tunnel((i % width) * 2 - 94, Math.floor(i / width) * 2 - 84, 1)
        : +open((i % width) * 2 - 94, Math.floor(i / width) * 2 - 84, bridge, 1.15)
    grids.set(key, m)
  }
  return m
}
export function route(a: Point & { ride?: boolean }, b: Point, bridge: boolean, below = false, crossings?: Crossings) {
  const m = grid(bridge, below)
  function nearest(p: Point) {
    const center = Math.round((p.z + 84) / 2) * width + Math.round((p.x + 94) / 2)
    if (m[center]) return center
    let i = 0,
      d = Infinity
    for (let n = 0; n < m.length; n++)
      if (m[n]) {
        const q = ((n % width) * 2 - 94 - p.x) ** 2 + (Math.floor(n / width) * 2 - 84 - p.z) ** 2
        if (q < d) {
          i = n
          d = q
        }
      }
    return i
  }
  const start = nearest(a),
    end = nearest(b)
  // Only the surface compass and bikes need traffic guidance. Pedestrian
  // simulation and short follower paths still use the shortest grid walk.
  if ((a.ride || crossings) && !below) {
    const path = streetLine(m, width, start, end, a.ride ? undefined : crossings).map((i) =>
      pt((i % width) * 2 - 94, Math.floor(i / width) * 2 - 84)
    )
    path.push(pt(b.x, b.z))
    return path
  }
  const prev = new Int16Array(m.length).fill(-1)
  const queue = [start]
  prev[start] = start
  for (let i = 0; i < queue.length && prev[end] < 0; i++) {
    const curr = queue[i]
    for (const next of [curr + width, curr - width, curr + 1, curr - 1]) {
      if (m[next] && prev[next] === -1) {
        prev[next] = curr
        queue.push(next)
      }
    }
  }
  const path = [pt(b.x, b.z)]
  if (prev[end] >= 0)
    for (let k = end; k !== start; k = prev[k]) path.push(pt((k % width) * 2 - 94, Math.floor(k / width) * 2 - 84))
  return path.reverse()
}
