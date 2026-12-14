import type { Mode } from './engine'
import type { Port, Tide } from './tide'
import { sites } from './port'
import { line, tracks } from './story'

export const stops = [3, 19, 13],
  drops = [4, 1, 2]
export const signs = ['07', 'M', '✦']
export const services = ['jump', 'run', 'fly'] as const
export function callBits(mode: Mode, mask: number) {
  const offset = services.findIndex((v) => v === mode)
  return offset < 0 ? 0 : (mask & 7) << (3 * offset)
}
export const liveLines = (n: number) => (n | (n >> 3) | (n >> 6)) & 7
export const tapeAt = (p: Port, i: number) => (p.dispatch >> i) & 0b1001001
export const complete = (p: Port, i: number) => !!(p.taxi & (1 << i))
export const lineAt = (p: Port, site: number) => {
  const row = stops.indexOf(site)
  if (row >= 0 && tapeAt(p, row)) return row
  const to = drops.indexOf(site)
  return to >= 0 && complete(p, to) ? to : -1
}
export const otherEnd = (i: number, at: number) => (stops[i] === at ? drops[i] : stops[i])
export function canBoard(g: Tide) {
  const p = g.p
  return (
    !p.below &&
    !p.room &&
    p.escort < 0 &&
    p.job < 0 &&
    p.out < 0 &&
    p.train < 0 &&
    !p.radio.on &&
    !g.battle.active &&
    !g.battle.outcome &&
    !g.patrol.threat &&
    !g.loft.active &&
    !g.leap.elevated &&
    !p.ride
  )
}
export function board(g: Tide, at: number) {
  const p = g.p,
    i = lineAt(p, at)
  if (i < 0 || !complete(p, i) || !canBoard(g) || g.nearest() !== at) return -1
  const goal = otherEnd(i, at)
  p.x = sites[goal].x
  p.z = sites[goal].z
  p.bearing = p.z > 0 ? 0 : Math.PI
  p.yaw = p.z > 0 ? Math.PI : 0
  g.vx = g.vz = g.speed = 0
  g.kit.clear()
  g.leap.reset()
  g.grace = 3
  if (p.target === at) p.target = goal
  return goal
}
export const frequency = line('Ночное такси', 'Nachttaxi', 'Night cab')
export function receipt(mode: Mode, mask: number) {
  const n = callBits(mode, mask)
  const list = stops.flatMap((id, i) => (n & (73 << i) ? [sites[id].name] : []))
  if (!list.length) return
  return line(
    'Таксофон · ' + list.map((s) => s.ru).join(' / ') + ' · Метка в журнале порта (H)',
    'Telefon · ' + list.map((s) => s.de).join(' / ') + ' · Ziel im Hafenlog (H)',
    'Payphone · ' + list.map((s) => s.en).join(' / ') + ' · Pin in the port log (H)'
  )
}
export const exchange = [
  {
    caller: line('Тамара', 'Tamara', 'Tamara'),
    question: line(
      'Я за рулём семёрки. Взяла последнюю пассажирку. Пока искала, чем укрыть, она уснула. Куда её везти?',
      'Ich fahre die Sieben. Mein letzter Fahrgast ist eingeschlafen, als ich eine Decke gesucht habe. Wo muss sie hin?',
      'I drive the Seven. Picked up one last woman. She fell asleep while I was looking for a blanket. Where was she going?'
    ),
    clues: [
      line(
        '«Семёрка, двери не закрывай. Я бегу! У меня ключ от операционной!»',
        '„Sieben, Tür auflassen! Ich komme! Ich habe den OP-Schlüssel!“',
        '“Seven, hold the doors! I’m running! I’ve got the key to the operating room!”'
      ),
      line(
        'К сумке привязана бирка. «Если потеряюсь, верните дежурному хирургу».',
        'Am Koffer hängt ein Schild. „Bei Verlust dem Chirurgen vom Dienst geben.“',
        'Her bag has a tag. “If lost, return to the surgeon on call.”'
      ),
      line(
        'С баржи видели, как она сняла белый халат и перевязала кому-то руку.',
        'Vom Kahn aus sahen wir, wie sie mit ihrem weißen Kittel einen Arm verband.',
        'From the barge we saw her take off her white coat to bandage someone’s arm.'
      ),
    ],
    hint: line(
      'Тише. Она во сне считает пульс.',
      'Pst. Sie zählt im Schlaf den Puls.',
      'Shh. She’s taking a pulse in her sleep.'
    ),
    home: line(
      'Сама открыла операционную. Одеяло я тоже оставила. Вдруг ещё кому холодно.',
      'Sie hat den OP selbst aufgeschlossen. Die Decke hab ich dagelassen. Falls noch jemand friert.',
      'She unlocked the operating room herself. Left the blanket there too. In case anyone else is cold.'
    ),
  },
  {
    caller: line('Раф', 'Raf', 'Raf'),
    question: line(
      'У Рыбного ряда прибило круглые банки. Внутри сухо. Кто их ждёт?',
      'Am Fischmarkt sind runde Dosen angespült worden. Innen ist alles trocken. Wer wartet darauf?',
      'Round metal cans washed up at Fish Market. Bone dry inside. Who’s waiting for them?'
    ),
    clues: [
      line(
        '«В салоне вода. За мной, вниз, в метро! Бобины держи над головой. Это единственная копия».',
        '„Wasser im Bus! Hinter mir her, runter zur Metro! Die Filmrollen hochhalten. Das ist die einzige Kopie.“',
        '“The bus is flooding! Follow me down to the metro! Hold the reels up high. That’s the only print.”'
      ),
      line(
        'Сканер вагона поймал склейку. В каждом кадре девочка бежит за воздушным змеем.',
        'Der Scanner im Wagen sah eine Klebestelle. Bild für Bild rennt ein Mädchen einem Drachen nach.',
        'The car scanner caught a splice. Frame by frame, a girl runs after a kite.'
      ),
      line(
        'Из трюма передали опись. «Три банки, тридцать пять миллиметров, титры отдельно».',
        'Liste aus dem Laderaum. „Drei Dosen, 35 Millimeter, Abspann separat.“',
        'Manifest from the hold. “Three cans, thirty-five millimetre, credits separately.”'
      ),
    ],
    hint: line(
      'На крышке два места. Ряд девятый, середина.',
      'Zwei Plätze auf dem Deckel. Reihe neun, Mitte.',
      'Two seats on the lid. Ninth row, dead centre.'
    ),
    home: line(
      'Дали билет в первый ряд. Соседка узнала себя на экране. Теперь ей семьдесят.',
      'Ich bekam eine Karte für Reihe eins. Die Frau neben mir erkannte sich auf der Leinwand. Sie ist jetzt siebzig.',
      'They gave me a front row seat. Woman next to me recognised herself on screen. She’s seventy now.'
    ),
  },
  {
    caller: line('Юн', 'Yun', 'Yun'),
    question: line(
      'У храма человек сушит на ладони бумажный кораблик. Просит отвезти его на последнюю смену. Ты помнишь куда?',
      'Am Tempel trocknet ein Mann ein Papierschiff in seiner Hand. Er will zu seiner letzten Schicht. Weißt du noch, wohin?',
      'A man at the shrine is drying a paper boat in his palm. Wants a ride to his last shift. Remember where?'
    ),
    clues: [
      line(
        '«Тише! Я слышу, как наверху идёт дождь. Значит, кран опять скользкий».',
        '„Still! Ich höre oben den Regen. Dann ist der Kran wieder glitschig.“',
        '“Quiet! I hear rain up there. The crane will be slippery again.”'
      ),
      line(
        'Вагонный микрофон поймал гудок сухогруза. «Заждались меня».',
        'Im Wagen hört man das Horn eines Frachters. „Die warten schon auf mich.“',
        'The train mic picked up a freighter’s horn. “They’re waiting for me.”'
      ),
      line(
        'Матрос узнал почерк на парусе. «Он нам двадцать лет швартов подавал».',
        'Ein Matrose erkannte die Schrift am Segel. „Zwanzig Jahre hat er unsere Leinen angenommen.“',
        'A sailor knew the writing on the sail. “That man took our lines for twenty years.”'
      ),
    ],
    hint: line(
      'Его будильник ходит по приливам.',
      'Sein Wecker geht nach den Gezeiten.',
      'His alarm clock runs on the tides.'
    ),
    home: line(
      'Они все пришли проводить его на пенсию. Он дал мне кораблик. Сказал, теперь моя вахта.',
      'Alle waren zur Verabschiedung da. Er gab mir das Schiff. Jetzt hätte ich Wache.',
      'They all came for his retirement. He gave me the boat. My watch now, he said.'
    ),
  },
]
export const fragment = (i: number, j: number) => ({ name: tracks[services[j]][0], detail: exchange[i].clues[j] })
// One clue is enough. Other approaches add the witnesses themselves,
// even after the fare has been reunited. No rewards on a repeated call.
export function dispatch(g: Tide, site: number, to: number) {
  const p = g.p,
    i = lineAt(p, site)
  if (
    i < 0 ||
    site !== stops[i] ||
    !tapeAt(p, i) ||
    g.nearest() !== site ||
    p.below ||
    complete(p, i) ||
    !drops.includes(to)
  )
    return -1
  if (to !== drops[i]) return 0
  p.taxi |= 1 << i
  g.gain(45, 35)
  return 1
}
