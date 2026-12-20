import { A, B, L, R, type Lang } from './engine'
import type { Driver, Race } from './races'

const words = (ru: string, de: string, en: string) => ({ ru, de, en })

// Counters belong to the local coach. They never enter a car snapshot,
// a replay, opponent planning or a packet sent to other players.
const logs = new WeakMap<Driver, ReturnType<typeof log>>()
function log() {
  return { wall: 0, brake: 0, boost: 0, steering: 0, braking: 0, burns: 0, crashes: 0, scrape: 0 }
}
export function readCanal(p: Driver) {
  if (!p.human || p.arrived !== undefined) return
  let stats = logs.get(p)
  if (!stats) {
    stats = log()
    logs.set(p, stats)
  }
  if (Math.abs(p.x) >= 0.838) stats.wall++
  stats.scrape = Math.abs(p.x) > 0.815 ? stats.scrape + 1 : 0
  if (p.key & (L | R)) stats.steering++
  if (p.key & B) {
    stats.brake++
    stats.braking++
  } else stats.braking = 0
  if (p.boost) stats.boost++
  if (p.lock === 100) stats.burns++
  if (p.hit === 42) stats.crashes++
}

export function topTip(race: Race, p: Driver, lang: Lang, layout = 0) {
  if (race.mode !== 'top' || race.relay || (p.arrived !== undefined && p.place <= 3) || !p.human) return ''
  const stats = logs.get(p)
  const brake = ['B (X)', 'B (G)', 'B (P)'][layout]
  const boost = ['A (Z)', 'A (F)', 'A (O)'][layout]
  if (stats && stats.brake > race.t * 0.18)
    return words(
      `Тормоз отнимал скорость. Жми ${brake} только в крутом повороте. Отпусти на выходе, и катер сам разгонится.`,
      `Du hast zu lange gebremst. Drücke ${brake} nur in engen Kurven. Lass am Ausgang los und das Boot gibt selbst Gas.`,
      `You spent too long braking. Hold ${brake} only in tight turns and release on the way out. The boat accelerates on its own.`
    )[lang]
  if (stats?.burns)
    return words(
      `Нитро перегрелось. Отпусти ${boost}, иначе оно не включится снова. Ускоряйся коротко, пока полоска нагрева оранжевая.`,
      `Nitro ist überhitzt. Lass ${boost} los, sonst bleibt es gesperrt. Gib kurze Schübe, solange die Hitzeleiste orange ist.`,
      `Your nitro overheated. Release ${boost} to reset it. Use short bursts while the heat bar is still orange.`
    )[lang]
  if (stats && !stats.steering)
    return words(
      'Течение сносит катер. Подруливай в сторону голубых стрелок короткими нажатиями. Они заряжают нитро для обгона.',
      'Die Strömung trägt dich ab. Lenke mit kurzen Impulsen zu den blauen Pfeilen. Sie laden Nitro zum Überholen nach.',
      'The current pushes the boat sideways. Tap left or right to reach the blue arrows. They refill your nitro for overtaking.'
    )[lang]
  if (stats && stats.wall > race.t * 0.2)
    return words(
      `У берега катер терял скорость. Отпускай руль чуть раньше. Если течение сносит к стене, коротко нажми тормоз ${brake}.`,
      `Am Ufer verlierst du Tempo. Hör etwas früher auf zu lenken. Drückt die Strömung dich zur Mauer, bremse kurz mit ${brake}.`,
      `The bank slowed you down. Ease off the steering a little earlier and tap the brake ${brake} if the current pushes you into the wall.`
    )[lang]
  if ((stats && stats.crashes >= 3) || p.clean < 3)
    return words(
      'Смотри на проход между красными барьерами. Заходи на голубые стрелки заранее, они заряжают нитро.',
      'Achte auf die Lücke zwischen den roten Sperren. Steuere früh auf die blauen Pfeile zu. Sie laden Nitro nach.',
      'Look for a gap past the red barriers. Line up early with the blue arrows to refill your nitro.'
    )[lang]
  if (stats && stats.boost < race.t * 0.12)
    return words(
      `Соперники обгоняют на нитро. Жми ${boost} после голубых стрелок и отпускай до перегрева.`,
      `Du hast Nitro kaum genutzt. Drücke direkt nach den blauen Pfeilen ${boost}, um auf der Geraden zu überholen.`,
      `You barely used nitro. Press ${boost} right after the blue arrows to pass on the straight.`
    )[lang]
  return words(
    'На развилке пройди через три золотых буя подряд. Последний даст рывок для обгона.',
    'Nimm am Abzweig drei goldene Bojen in Folge. Die letzte gibt dir Schub zum Überholen.',
    'At a fork, take all three gold buoys in a row. The last one gives you a burst to overtake.'
  )[lang]
}

// A loose target gives the player room to choose another line. Once the
// bow crosses a gold marker, guide them along that route to its final buoy.
export function canalRoute(race: Race, p: Driver) {
  if (race.relay || race.league || p.arrived !== undefined || !p.human) return
  const branch = race.branches?.[p.branch!.lane]
  const target = branch ? branch.marks.find((m) => m.s > p.s) : race.gates.find((g) => g.type === 'pad' && g.s > p.s)
  if (!target || target.s - p.s > 138) return
  const delta = target.x - p.x - 3 * p.vx
  const steer = Math.abs(p.x) > 0.815 ? (p.x < 0 ? R : L) : Math.abs(delta) < 0.13 ? 0 : delta < 0 ? L : R
  return { target, steer, gold: !!branch }
}

export function canalCue(race: Race, p: Driver, lang: Lang, boost: string, brake: string) {
  if (race.relay || race.league || !p.human || p.arrived !== undefined || race.closing !== undefined) return ''
  if (race.t < 48 && !p.boost)
    return boost + words(' · Нитро на старте', ' · Nitro zum Start', ' · Nitro off the line')[lang]
  const stats = logs.get(p)
  if ((p.lock && p.key & A) || (p.boost && p.heat > 63))
    return words('Отпусти ', 'Loslassen · ', 'Release ')[lang] + boost
  if (stats && stats.scrape > 16) {
    const arrow = p.x < 0 ? '→ ' : '← '
    return arrow + words('Рули от стены', 'Weg vom Ufer', 'Steer away from the bank')[lang]
  }
  if (stats && stats.braking >= 34) return words('Отпусти тормоз', 'Bremse lösen', 'Release the brake')[lang]
  if (p.hit) return words('Обходи красные барьеры', 'Roten Sperren ausweichen', 'Avoid red barriers')[lang]
  if (p.branch!.lane >= 0)
    return words('Три золотых буя дают рывок', 'Drei goldene Bojen geben Schub', 'Three gold buoys give a burst')[lang]
  if (!p.lock && !p.boost && p.charge >= 14 && p.heat < 42 && p.place > 1)
    return boost + words(' · Нитро для обгона', ' · Nitro zum Überholen', ' · Nitro to overtake')[lang]
  if (Math.abs(race.current(p.s)) > 0.006 && Math.abs(p.x) > 0.5 && race.current(p.s) * p.x > 0)
    return brake + words(' · Тормози против сноса', ' · Gegen Abdrift bremsen', ' · Brake to fight the current')[lang]
  return ''
}
