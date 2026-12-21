import { translations, script } from './voice-lines'
import type { RadioSave } from './port-probe-state'
import type { RadioTalk } from './port-probe-dialog'
import type { Tide } from './tide'
import { line, contacts, type Text } from './story'

// The first three bits are physical finds at the studio, not story progress.
// The upper three bits remember whether Nika has shared this conversation.
const heard = 8192,
  entrusted = 16384
export const thirdCup = 32768
type Question = RadioTalk['choices'][number]
const q = (key: string, ru: string, de: string, en: string): Question => ({ key, label: line(ru, de, en) })
const tea = q('tea', 'А какая твоя?', 'Welche ist deine?', 'Which one is yours?')
const knock = q('knocks', 'Что за стук?', 'Was klopft da?', 'What’s that tapping?')
const invite = q('brew', 'Позвать на чай', 'Zum Tee rufen', 'Call her for tea')
const again = q('back', 'К Нике', 'Zu Nika', 'Back to Nika')
const game = q('game', 'Что за игра?', 'Was für ein Spiel?', 'What game?')
const roll = q('roll', 'Где хранятся звонки?', 'Wer speichert die Anrufe?', 'Who keeps the calls?')
const vase = q('vase', 'Для кого ромашка?', 'Für wen ist die Blume?', 'Who’s the daisy for?')

function atWindow(words: Text, ...choices: Question[]): RadioTalk {
  return { title: contacts[5][0], person: 5, line: words, choices }
}

function question(r: RadioSave): Text {
  if (r.clues & 4096 && !r.relay) return line(...translations('kitchen-receipt'))
  if (r.relay) return line(...translations('kitchen-seven'))
  if (r.clues & 128) return line(...translations('kitchen-dial'))
  if (r.clues & 4) return line(...translations('kitchen-splice'))
  if (r.seen & 4) return line(...translations('kitchen-buoy'))
  if (r.seen & 1) return line(...translations('kitchen-knot'))
  if (r.seen & 2 || r.clues & 56) return line(...translations('kitchen-paper'))
  if (r.seen & 8) return line(...translations('kitchen-salt'))
  if (r.clues & heard) return script['fm-turn']
  return script.windowroom
}

export function studioQuestion(g: Tide, explain: Question): RadioTalk {
  const { radio: r, berth, keepsakes } = g.p
  if (r.vera) {
    if (r.clues & thirdCup && berth)
      return atWindow(
        line(...translations('kitchen-sit')),
        q('tea', 'Откуда эти сколы?', 'Woher kommen die Kerben?', 'Why is the rim chipped?'),
        invite
      )
    if (berth || keepsakes & 16)
      return atWindow(
        berth ? line(...translations('kitchen-handle')) : line(...translations('kitchen-pier')),
        q('tea', 'Как ты отличаешь её кружку?', 'Woran erkennst du ihre Tasse?', 'How can you tell which mug is hers?'),
        invite
      )
    return atWindow(
      r.vera === 1 ? line(...translations('kitchen-lamp')) : line(...translations('kitchen-dawn')),
      tea,
      invite
    )
  }
  const memory = r.clues & heard && !(r.clues & entrusted) ? [vase] : []
  if (r.bus && r.relay)
    return atWindow(line(...translations('kitchen-machine')), game, explain, ...(memory.length ? memory : [knock]))
  if (r.bus)
    return atWindow(line(...translations('kitchen-laugh')), roll, explain, ...(memory.length ? memory : [knock]))
  return atWindow(question(r), knock, explain, ...memory)
}

export function windowReply(g: Tide, key: string): RadioTalk | undefined {
  const { radio: r, berth, keepsakes } = g.p
  if (key === 'knocks') {
    r.clues |= heard
    return atWindow(
      script['cue-glass'],
      again,
      ...(!(r.clues & entrusted) ? [vase] : [])
    )
  }
  if (key === 'vase') {
    r.clues |= entrusted
    return atWindow(line(...translations('kitchen-flower')), again)
  }
  if (key === 'brew' && r.vera) {
    const repeat = r.clues & thirdCup
    if (berth) r.clues |= thirdCup
    return atWindow(
      berth
        ? repeat
          ? line(...translations('kitchen-sugar'))
          : line(...translations('kitchen-first'))
        : keepsakes & 16
          ? line(...translations('kitchen-spoon'))
          : line(...translations('kitchen-ring')),
      again
    )
  }
}
