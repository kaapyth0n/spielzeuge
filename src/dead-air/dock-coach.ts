import { D, R, U, type Lang } from './engine'
import { approach, canMount } from './dock-run'
import type { Driver, Race } from './races'

// Keep coaching out of the race state. A room already replays each rider's
// inputs on every client. Count only real impacts, never frames of hit stun.
type Mistake = 'block' | 'drone' | 'trick' | 'heat'
const faults = new WeakMap<Driver, Record<Mistake, number>>()
export function dockFault(p: Driver, reason: Mistake) {
  if (!p.human) return
  let log = faults.get(p)
  if (!log) {
    log = { block: 0, drone: 0, trick: 0, heat: 0 }
    faults.set(p, log)
  }
  log[reason]++
}

// Screen button first, physical key in parentheses. A remote player uses
// the first keyboard layout even when racing as P2 or P3.
const controls = [
  { jump: 'B (X)', nitro: 'A (Z)', right: '→', up: '↑', down: '↓' },
  { jump: 'B (G)', nitro: 'A (F)', right: '→ (D)', up: '↑ (W)', down: '↓ (S)' },
  { jump: 'B (P)', nitro: 'A (O)', right: '→ (L)', up: '↑ (I)', down: '↓ (K)' },
]

export function dockTip(race: Race, p: Driver, lang: Lang, layout = 0) {
  const b = p.branch
  if (race.mode !== 'side' || race.relay || !p.human || !b || (p.arrived !== undefined && p.place <= 3)) return ''
  const { jump, nitro, right, up, down } = controls[layout]
  const t = (ru: string, de: string, en: string) => ({ ru, de, en })[lang]
  const log = faults.get(p)
  if (log) {
    // Impacts cost more speed than a single missed rail. On ties, address
    // the mandatory obstacles before optional stunts and nitro.
    const n = Math.max(log.block, log.drone, log.trick, log.heat)
    if (log.block === n)
      return t(
        `Удары о барьеры · ${n}. Нажми ${jump}, когда треугольник под байком войдёт на светлую полосу.`,
        `Hürden getroffen · ${n}. Drücke ${jump}, sobald das Dreieck unter dem Bike den hellen Streifen erreicht.`,
        `Barrier hits · ${n}. Press ${jump} when the triangle under your bike reaches the bright strip.`
      )
    if (log.drone === n)
      return t(
        `Удары о дроны · ${n}. Зажми ${down} до встречи с дроном и отпусти, когда проедешь под ним.`,
        `Drohnen getroffen · ${n}. Halte ${down} schon vor der Drohne, bis du unter ihr durch bist.`,
        `Drone hits · ${n}. Hold ${down} before the drone and release once you’ve passed under it.`
      )
    if (log.trick === n)
      return t(
        `Падения после сальто · ${n}. Начинай трюк, пока горит стрелка. Не жми ${down} до конца вращения.`,
        `Stürze beim Salto · ${n}. Starte, solange der Pfeil leuchtet. Drücke ${down} erst nach der Drehung.`,
        `Failed flips · ${n}. Start while the arrow is lit. Keep off ${down} until you finish rotating.`
      )
    return t(
      `Перегревы · ${n}. Отпускай нитро ${nitro}, когда шкала краснеет. Для разгона нажми снова.`,
      `Überhitzt · ${n}. Lass Nitro ${nitro} los, sobald die Anzeige rot wird. Drücke dann erneut.`,
      `Overheats · ${n}. Release nitro ${nitro} when the gauge turns red. Press again after cooling.`
    )
  }
  if (b.entered > b.clears)
    return t(
      `Рельсы с ошибками · ${b.entered - b.clears}. Для зачёта держи ${up} или ${down} в момент проезда каждой стрелки.`,
      `Schienen verfehlt · ${b.entered - b.clears}. Halte beim Überfahren jedes Pfeils ${up} oder ${down}. Nur dann zählt die Schiene.`,
      `Incomplete rails · ${b.entered - b.clears}. Hold ${up} or ${down} as you cross each arrow. You need them all for the rail to count.`
    )
  const skipped = (race.branches?.filter((q) => q.s <= p.s).length ?? 0) - b.entered
  if (skipped > 0)
    return t(
      `Пропущено рельсов · ${skipped}. На жёлтой полосе нажми ${jump}, в воздухе держи ${right} до рельса.`,
      `Schienen verpasst · ${skipped}. Drücke auf dem gelben Streifen ${jump}. Halte in der Luft ${right} bis zur Schiene.`,
      `Rails missed · ${skipped}. Press ${jump} on the yellow strip. In the air, hold ${right} until you land on the rail.`
    )
  return t(
    `Обгоны · ${b.passes}. Пристройся за соперником. Когда окажешься у его заднего колеса, жми нитро ${nitro}.`,
    `Überholmanöver · ${b.passes}. Bleib im Windschatten. Drücke Nitro ${nitro}, sobald du am Hinterrad bist.`,
    `Passes · ${b.passes}. Draft behind another bike. Use nitro ${nitro} as you reach its rear wheel.`
  )
}

type RailCue = { text: string; tone: 'guide' | 'jump' | 'hit' | 'miss' }
export function railCue(race: Race, p: Driver, lang: Lang, layout = 0): RailCue | undefined {
  if (race.mode !== 'side' || p.arrived !== undefined || p.hit || !p.branch || !race.branches) return
  const t = (ru: string, de: string, en: string) => ({ ru, de, en })[lang]
  const { jump, right, up, down } = controls[layout]
  const hold = t('ДЕРЖИ', 'HALTEN', 'HOLD')
  const b = p.branch
  if (b.lane >= 0) {
    const q = race.branches[b.lane]
    const next = q.marks.find((m) => m.s > p.s)
    if (!next) {
      const missed = q.marks.find((_, i) => !(b.marks & (1 << i)))
      if (!missed) return { text: t('РЕЛЬС + ТУРБО', 'SCHIENE + TURBO', 'RAIL + BOOST'), tone: 'hit' }
      const key = missed.key === U ? up : down
      return { text: `${t('ПРОПУСК', 'VERPASST', 'MISSED')} · ${key}`, tone: 'miss' }
    }
    const correct = (p.key & (U | D)) === next.key
    const key = next.key === U ? up : down
    return { text: `${hold} ${key} · ${b.hits}/${q.marks.length}`, tone: correct ? 'hit' : 'guide' }
  }
  const rail = race.branches.find((q) => q.s > p.s && q.s - p.s < 120)
  if (!rail) return
  if (p.jump) {
    if ((p.stunt && p.flip) || !canMount(race, p, rail)) return
    return { text: `${t('РЕЛЬС', 'SCHIENE', 'RAIL')} · ${hold} ${right}`, tone: p.key & R ? 'hit' : 'guide' }
  }
  const gate = race.gates.find((g) => g.s > p.s && g.type !== 'pad')
  if (!gate || gate.s + 5 !== rail.s) return
  const zone = approach(race, p, gate)
  if (zone.gap < zone.sweet) return
  const cue = zone.press ? t('ПРЫГАЙ', 'SPRING', 'JUMP') : t('РЕЛЬС', 'SCHIENE', 'RAIL')
  return { text: `${cue} · ${jump} › ${right}`, tone: zone.press ? 'jump' : 'guide' }
}
