import { translations } from './voice-lines'
import type { Port, Tide } from './tide'
import { dist } from './port'
import type { Cue } from './port-relics'
import { line } from './story'

export const berth = { x: -75.3, z: 9.12, name: line(...translations('berth-pier')) }
export const arrived = (p: Port) => !!(p.victory & 8) && !!p.radio.vera
export function ashore(g: Tide) {
  const { p } = g
  return !p.below && !p.room && arrived(p) && dist(p, berth) < 3.05
}
export function rendezvous(g: Tide, key = ''): Cue {
  const p = g.p
  const title = line('Вера', 'Vera', 'Vera')
  const choices: Cue['choices'] = []
  const cue = (text: Cue['line'], person = 6) => ({ person, title, line: text, choices })
  if (p.berth === 1 && p.escort >= 0) {
    if (!g.tail || dist(berth, g.tail) > 10) return cue(line(...translations('berth-light')))
    if (key === 'dock') {
      g.deposit(-1)
      return cue(line(...translations('berth-hands')))
    }
    choices.push({ key: 'dock', label: line('Помочь всем на борту', 'Alle an Bord bringen', 'Help everyone aboard') })
    return cue(line(...translations('berth-door')))
  }
  const sprig = !!(p.keepsakes & 4)
  const invited = !!(p.keepsakes & 16)
  const askSprig = () => {
    if (sprig && key !== 'sprig')
      choices.push({
        key: 'sprig',
        label: line('Кирин тамариск', 'Kiras Tamariske', 'Kira’s tamarisk'),
      })
  }
  const aboutSprig = () => cue(line(...translations('berth-plant')))
  if (p.berth && key !== 'remember') {
    choices.push({
      key: 'remember',
      label: line('Снова посмотреть снимок', 'Foto noch mal ansehen', 'See the photograph again'),
    })
    askSprig()
    if (sprig && key === 'sprig') return aboutSprig()
    if (p.ending >= 0 && key !== 'song')
      choices.push({
        key: 'song',
        label: line('Ты слышала эфир?', 'Hast du die Sendung gehört?', 'Did you hear the broadcast?'),
      })
    if (p.ending >= 0 && key === 'song') {
      const recorded = p.airwaves.tapes.at(-1)
      if (!recorded?.vera) return cue(line(...translations('berth-breath')))
      return cue(p.ending === 2 ? line(...translations('berth-mic')) : line(...translations('berth-heard')))
    }
    return cue(
      p.berth === 1
        ? p.saved === 7
          ? line(...translations('berth-safe'))
          : line(...translations('berth-shelter'))
        : line(...translations('berth-listen'))
    )
  }
  if (!p.berth && (p.out >= 0 || p.escort >= 0 || p.job >= 0 || p.train >= 0))
    return cue(line(...translations('berth-home')))
  if (!p.berth && invited && (key === 'rescue' || key === 'tower')) {
    p.berth = key === 'rescue' ? 1 : 2
    p.course = 0
    g.crew.relations[5] = Math.min(3, g.crew.relations[5] + 1)
    g.gain(320, 210)
  }
  if (p.berth) {
    askSprig()
    return cue(
      line(
        '«У меня до сих пор твоя кружка, — говорит Ника. — Только ручки нет». Вера достаёт из кармана белую ручку. «Я как раз за остальным пришла».',
        '„Ich habe noch deine Tasse“, sagt Nika. „Nur der Henkel fehlt.“ Vera holt den weißen Henkel aus der Tasche. „Ich bin ja hier, um den Rest abzuholen.“',
        '“I still have your mug,” Nika says. “It’s missing the handle.” Vera pulls a white handle from her pocket. “I came to get the rest.”'
      ),
      -2
    )
  }
  if (key === 'tea' || invited) {
    p.keepsakes |= 16
    choices.push(
      {
        key: 'rescue',
        label:
          p.saved === 7
            ? line('Согреть каюты на барже', 'Kabinen auf dem Schiff heizen', 'Heat the cabins on the barge')
            : line('Открыть убежище на барже', 'Zuflucht auf dem Schiff öffnen', 'Open a refuge on the barge'),
      },
      {
        key: 'tower',
        label: line(
          'Вернуть маяк · импульс шире на 4 м',
          'Sender an · Puls reicht 4 m weiter',
          'Restore beacon · pulse range +4 m'
        ),
      }
    )
    askSprig()
    if (sprig && key === 'sprig') return aboutSprig()
    return cue(!invited ? line(...translations('berth-step')) : line(...translations('berth-seat')))
  }
  choices.push({ key: 'tea', label: line('Позвать Нику на чай', 'Nika zum Tee holen', 'Invite Nika for tea') })
  askSprig()
  if (sprig && key === 'sprig') return aboutSprig()
  return cue(p.radio.vera === 2 ? line(...translations('berth-words')) : line(...translations('berth-lights')))
}
