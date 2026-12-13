import { line as l, type Text } from './story'
import { dist, type Point, clearView } from './port'
import type { Tide } from './tide'
import type { Sleeve } from './sleeve'

// Recorder drones hover by the sound source, above the walkable area. Each
// object has both a spoken/visual description and a synthesized sound.
const point = (x: number, z: number, name: Text, where: Text) => ({ x, z, name, where })
export const listens = [
  point(
    25,
    47,
    l('Щелчок реле', 'Relaisklick', 'Relay click'),
    l('К юго-востоку от студии', 'Südöstlich vom Studio', 'Southeast of the studio')
  ),
  point(72, -81, l('Рёв трибун', 'Fangesang', 'Crowd roar'), l('Северная насыпь', 'Norddamm', 'North embankment')),
  point(
    -16,
    41,
    l('Ложка в стакане', 'Teelöffel', 'Tea spoon'),
    l('У старого буфета', 'Am alten Kiosk', 'By the old buffet')
  ),
  point(
    -60,
    81,
    l('Звонок кондуктора', 'Schaffnerglocke', 'Conductor’s bell'),
    l('Конечная на юге', 'Südliche Endstation', 'South terminus')
  ),
  point(
    33,
    50,
    l('Шаг на паркете', 'Schritt auf Parkett', 'Parquet step'),
    l('Служебный вход в клуб', 'Hintereingang des Clubs', 'Club service entrance')
  ),
  point(
    90,
    -36,
    l('Шорох конвертов', 'Papierrascheln', 'Paper shuffle'),
    l('Восточная почта', 'Postamt Ost', 'East post office')
  ),
  point(
    14,
    10,
    l('Стена каюты', 'Kabinenwand', 'Cabin wall'),
    l('Между мостом и рынком', 'Zwischen Brücke und Markt', 'Between the bridge and the market')
  ),
  point(
    -25,
    -10,
    l('Гудок буксира', 'Schleppersignal', 'Tug horn'),
    l('На северном берегу', 'Am Nordufer', 'North canal bank')
  ),
  point(
    -84,
    -52,
    l('Пружина', 'Uhrfeder', 'Watch spring'),
    l('За кинотеатром', 'Hinter dem Kino', 'Behind the cinema')
  ),
  point(
    -63,
    -19,
    l('Отбой по металлу', 'Metallklopfen', 'Metal knocks'),
    l('К западу от моста', 'Westlich der Brücke', 'West of the bridge')
  ),
  point(4, 61, l('Стоп винила', 'Plattenstopp', 'Vinyl stop'), l('В переулке студии', 'Studiogasse', 'Studio alley')),
  point(
    -15,
    82,
    l('Балконный хор', 'Balkonchor', 'Balcony choir'),
    l('Над южной дорогой', 'Über der Südstraße', 'Over the south road')
  ),
]
export function available(g: Tide) {
  const p = g.p
  return (
    p.out < 0 && p.job < 0 && p.escort < 0 && p.train < 0 && !p.room && !p.below && !g.battle.active && !g.leap.elevated
  )
}
export function approachSound(g: Tide, s: Sleeve) {
  const p = g.p
  if (!available(g) || p.radio.on) return -1
  return listens.findIndex((q, i) => !(s.found & (1 << i)) && dist(p, q) < 2.78 && clearView(q, p, false))
}
export function onMap(p: Point, item: Point, course: number, scan: number, id: number, found: number) {
  return !(found & (1 << id)) && (course === id + 10 || dist(p, item) < (scan ? 45 : 14))
}
