// The crossing and the call are independent. Derive dramatic beats from
// committed facts so a detour, an old save or changing heroes cannot erase one.
import { line, type Text } from './story'
import type { Port, Tide } from './tide'
import { sites, dist, counts } from './port'
import { labels, studioLive } from './port-indoors'
import { fieldObjects, switchLine } from './port-probe-state'
import { clue, traced } from './port-probe-scan'
import type { TakeId } from './voice-lines'

const chapters = [
  line('Два стука', 'Zweimal klopfen', 'Two knocks'),
  line('Лишний удар', 'Ein Schlag zu viel', 'One knock too many'),
  line('Обратная линия', 'Die Rückleitung', 'Return channel'),
  line('Сорок третий голос', 'Stimme Nummer 43', 'Voice number 43'),
  line('Место у окна', 'Am Fenster', 'Window seat'),
  line('После титров', 'Nach dem Abspann', 'After the credits'),
]
export const onAir = (p: Port) => !!(p.saved & (p.saved - 1))
export const readyForSeat = (p: Port) => p.saved === 7 && p.ending >= 0 && !!p.radio.vera
export const invite = (p: Port) => readyForSeat(p) && (!p.windowSeat || (!!p.berth && p.windowSeat === 1))
export function actIndex(p: Port) {
  if (invite(p)) return 4
  if (p.windowSeat) return 5
  if (p.saved === 7 || p.radio.vera || p.ending >= 0) return 3
  if (onAir(p) || p.radio.bus || p.radio.relay) return 2
  return p.saved || p.radio.clues & clue.tape ? 1 : 0
}
export const actTitle = (p: Port) => chapters[actIndex(p)]
export const actNumber = (p: Port) => ['I', 'II', 'III', 'IV', 'V', '✦'][actIndex(p)]
export const heroVoice: TakeId[] = ['why-vega', 'why-ruslan', 'why-kira']

// Find a stretch of public pavement by the source. Never feed an unearned
// bearing into the receiver. The last few metres are the player's to solve.
export const signalBase = 26
const approaches = [
  // On the pavement and just outside automatic alignment. Looking
  // towards the handset and taking one real bearing identifies it.
  { x: -50.9, z: 18.5, name: line('Западный склад', 'Westlager', 'West warehouse') },
  { x: 38, z: -14, name: line('Северный берег', 'Nordufer', 'North bank') },
  { x: 47, z: 14, name: line('Южные перила', 'Südgeländer', 'South railing') },
]
const bands = ['89,2', '91,3', '88,8 + 91,0']
const frequency = (n: number) => line(bands[n], bands[n], bands[n].replaceAll(',', '.'))
export function airRoute(p: Port) {
  const n = p.course - signalBase
  if (!approaches[n] || [p.radio.bus, p.radio.relay, p.radio.vera][n]) return
  if (traced(p.radio, n) || p.radio.seen & (1 << n))
    return {
      ...fieldObjects[n],
      z: fieldObjects[n].z + Math.cos(fieldObjects[n].yaw) * 1.6,
      skill: traced(p.radio, n) ? line('Осмотри устройство', 'Gerät untersuchen', 'Inspect the device') : frequency(n),
    }
  const f = frequency(n)
  const range = dist(p, approaches[n])
  const listenHere = n === 0 && range < 1.35
  const skill =
    listenHere && p.ride
      ? line('Слезь с байка', 'Steig ab', 'Dismount')
      : n === 0 && !listenHere
      ? line('Красная трубка · FM 89,2', 'Roter Hörer · FM 89,2', 'Red handset · FM 89.2')
      : range < 12
      ? line('Включи FM · ' + f.ru, 'FM einschalten · ' + f.de, 'Turn on FM · ' + f.en)
      : f
  return { ...approaches[n], skill, listenHere }
}

export type Lead = { label: Text; next: Text; site?: number; signal?: number; course?: number }
const shelterNames = [
  line('Лада · Цех', 'Lada · Werk', 'Lada · Works'),
  line('Майя · Кино', 'Maya · Kino', 'Maya · Cinema'),
  line('Егор · Док', 'Egor · Dock', 'Egor · Dock'),
]
const shelterActions = [
  line(
    'У ворот выбери «Вывести группу». Лада ждёт с десятью рабочими.',
    'Am Tor wartet Lada mit zehn Leuten. Wähle „Gruppe führen“.',
    'Lada and ten workers are at the gate. Choose “Lead group”.'
  ),
  line(
    'Забери труппу Майи у кинотеатра. Путь лежит через западный мост.',
    'Hol Mayas Truppe beim Kino ab. Die Westbrücke führt dorthin.',
    'Meet Maya’s troupe at the cinema by the west crossing.'
  ),
  line(
    'На верфи осталась ночная смена. Егор разбудит их, когда подойдёшь.',
    'Die Nachtschicht ist noch am Dock. Egor weckt sie, wenn du kommst.',
    'The night shift is still at the dock. Egor will wake them when you arrive.'
  ),
]
const receivers = [
  line(
    'За складом ищи красную трубку. Включи FM, выставь 89,2 и сними пеленг у телефона.',
    'Such den roten Hörer am Westlager. Stelle FM auf 89,2 und peile direkt am Telefon.',
    'Find the red handset by the warehouse. Turn on FM, tune to 89.2 and take a bearing at the phone.'
  ),
  line(
    'Найди полосатый шкаф на севере. Сними у него пеленг на 91,3. Внутри три лампы.',
    'Suche den gestreiften Kasten am Nordufer. Peile dort auf 91,3. Drinnen sind drei Lampen.',
    'Find the striped cabinet to the north. Take a bearing at 91.3 beside it. There are three lights inside.'
  ),
  line(
    'У оранжевого буя сними пеленги на 88,8 и 91,0. Ответь на ритм в обратном порядке.',
    'Peile an der orangefarbenen Boje auf 88,8 und 91,0. Klopfe den Rhythmus rückwärts.',
    'Take bearings at 88.8 and 91.0 by the orange buoy. Play the rhythm back in reverse.'
  ),
]
export function investigation(p: Port): Lead | undefined {
  const r = p.radio
  if (r.vera) return
  const n =
    !r.bus && !r.relay && r.focus === 1 && (r.clues & clue.ticket || traced(r, 1)) ? 1 : !r.bus ? 0 : !r.relay ? 1 : 2
  if (n === 0 && !(r.clues & (clue.tape | clue.callbox | clue.contact)) && !traced(r, 0) && !r.relay)
    return {
      site: 7,
      label: line('К Нике · Студия', 'Zu Nika · Studio', 'Meet Nika · Studio'),
      next: line(
        'Войди в студию. Под лампой лежит кассета со звонком Веры.',
        'Geh ins Studio. Unter der Lampe liegt das Band mit Veras Anruf.',
        'Enter the studio. The tape of Vera’s call is under the lamp.'
      ),
    }
  if (n === 1 && !(r.clues & (clue.ticket | clue.cabinet)) && !traced(r, 1))
    return {
      site: 9,
      label: line('Чек из «Соли»', 'Bon aus dem Salz', 'Salt Diner receipt'),
      next: line(
        'Зайди в «Соль». На чеке у столика есть ещё один номер.',
        'Im Imbiss Salz steht auf dem Bon am Tisch noch eine Nummer.',
        'Go inside Salt Diner. There’s another number on the receipt by the table.'
      ),
    }
  return { signal: n, label: fieldObjects[n].name, next: receivers[n] }
}
// Entering a room en route to a different destination must not replace
// a waypoint, an active street investigation or a visit to a neighbour.
export function departureLead(g: Tide, room: number) {
  const { p } = g
  if (p.target !== room || p.course || g.visiting >= 0) return
  if (room === 7 && !studioLive(g) && !p.radio.bus && p.radio.clues & clue.tape) return investigation(p)
  if (room === 9 && !p.radio.relay && p.radio.clues & clue.ticket) return investigation(p)
}
export function studioStep(g: Tide) {
  const { p } = g
  if (p.room !== 7) return
  if (studioLive(g))
    return { target: 'mixer', tip: line('К пульту · выйти в эфир', 'Am Pult auf Sendung', 'Go live at the desk') }
  if (p.radio.bus || p.radio.vera) return
  if (!(p.radio.clues & clue.tape)) return { target: 'tape', tip: labels.tape }
  const phone = departureLead(g, 7)?.signal === 0 || (p.course === signalBase && g.visiting < 0)
  if (!phone)
    return { target: 'door', tip: line('На улицу · к своей цели', 'Hinaus zum Ziel', 'Step outside to continue') }
  const known = traced(p.radio, 0) || p.radio.seen & 1
  const tip = known
    ? line('На улицу · к телефону', 'Hinaus · zum Telefon', 'Step outside · phone')
    : line('На улицу · западный склад', 'Hinaus · Westlager', 'Outside · west warehouse')
  return { target: 'door', tip }
}
export function leads(g: Tide): Lead[] {
  const p = g.p
  const out: Lead[] = []
  if (invite(p))
    out.push({
      site: 3,
      label: sites[3].name,
      next: line(
        'Постучи в стекло семёрки вместе с Никой.',
        'Klopf mit Nika ans Fenster der Sieben.',
        'Knock on the window of the Seven with Nika.'
      ),
    })
  const signal = investigation(p)
  if (signal) out.push(signal)
  if (onAir(p) && p.ending < 0)
    out.push({
      site: 7,
      label: line('Выйти в эфир', 'Auf Sendung', 'Go on air'),
      next: line(
        'У студии выбери эфир. Назвать имена или скрыть людей от патруля?',
        'Wähle am Studio eine Sendung. Namen nennen oder die Leute vor der Patrouille schützen?',
        'Choose a broadcast at the studio. Share the names or shield people from patrols?'
      ),
    })
  for (const i of [0, 1, 2])
    if (!(p.saved & (1 << i)) && (actIndex(p) > 0 || !i || p.target === i)) {
      const name = shelterNames[i],
        suffix = ' · ' + counts[i]
      out.push({ site: i, label: line(name.ru + suffix, name.de + suffix, name.en + suffix), next: shelterActions[i] })
    }
  if (p.radio.vera && !p.berth) {
    const i = [0, 1, 2, 3].find((k) => !(p.victory & (1 << k)))
    out.push(
      i === undefined
        ? {
            course: 9,
            label: line('К Вере', 'Zu Vera', 'Meet Vera'),
            next: line(
              'Баржа у западного пирса. Подойди к красному зонту и пригласи сестёр на чай.',
              'Das Schiff liegt am Westpier. Geh zum roten Schirm und lade die Schwestern zum Tee ein.',
              'The barge is at West Pier. Find the red umbrella and invite the sisters to tea.'
            ),
          }
        : {
            course: i + 1,
            label: line('Открыть Вере путь', 'Weg für Vera', 'Clear Vera’s route'),
            next: line(
              'Баржу держат в заливе. Освободи три причала и победи Смотрителя, чтобы Вера сошла на берег.',
              'Das Schiff sitzt fest. Befreie drei Kais und besiege den Wächter, damit Vera an Land kann.',
              'The barge is trapped. Free three quays and beat the Warden so Vera can come ashore.'
            ),
          }
    )
  }
  if (p.windowSeat && p.ending !== 2)
    out.push({
      site: ((p.found >> 14) & 7) === 7 ? 7 : 13,
      label: line('Хор сорока двух', 'Chor der 42', 'Choir of 42'),
      next: line(
        'Три эха откроют общий эфир. В храме дождя остались подсказки.',
        'Drei Echos ermöglichen den Chor. Hinweise findest du am Regenschrein.',
        'Three echoes unlock a shared broadcast. Look for clues at the Rain Shrine.'
      ),
    })
  const priority = (a: Lead) =>
    a.course === p.course || (a.signal !== undefined && p.course === signalBase + a.signal)
      ? 0
      : a.site === p.target && (a.site !== 7 || !onAir(p) || a !== signal)
      ? 1
      : a === signal
      ? 2
      : 3
  return out.sort((a, b) => priority(a) - priority(b))
}
export function canRoute(g: Tide) {
  const p = g.p
  return !(
    p.room ||
    p.below ||
    p.job >= 0 ||
    p.out >= 0 ||
    p.train >= 0 ||
    p.escort >= 0 ||
    g.battle.active ||
    g.loft.active ||
    g.leap.elevated
  )
}
export function followLead(g: Tide, lead: Lead) {
  if (!canRoute(g)) return false
  const p = g.p
  g.visiting = -1
  p.course = lead.course ?? 0
  p.radio.on = false
  if (lead.signal !== undefined) {
    switchLine(p.radio, lead.signal)
    p.course = signalBase + lead.signal
  } else if (lead.site !== undefined) p.target = lead.site
  return true
}
export function lastLine(p: Port): TakeId {
  if (invite(p)) return 'cue-last'
  if (p.windowSeat) return p.windowSeat === 2 ? 'seat-near' : 'seat-far'
  if (p.escort === 0 && !p.radio.vera) return 'cue-lada'
  if (p.radio.vera || p.radio.clues & clue.reply) return 'cue-line'
  if (p.ending < 0 && onAir(p) && p.saved !== 7) return 'cue-count'
  if (p.radio.bus || p.radio.clues & clue.contact) return 'cue-phone'
  if (p.radio.clues & clue.tape) return 'reel-flip'
  if (p.saved === 1 && !(p.landing & 3) && p.target === 7 && investigation(p)?.site === 7) return 'nika-answer'
  if (p.saved & 1) return 'cue-lada'
  return 'cue-glass'
}
