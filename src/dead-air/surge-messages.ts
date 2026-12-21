import { translations } from './voice-lines'
import { callReason, incoming, litCount, receipt, requesting, sendCost } from './surge-links'
import type { Shift } from './surge-sim'
import type { Runner } from './surge-model'
import { l } from './surge-words'
import { line } from './story'
import type { Lang } from './engine'
export const districtNames = [
  line(...translations('sos-market')),
  line(...translations('sos-bridges')),
  line(...translations('sos-north')),
]
export const familyNames = [
  line('Фонарщики', 'Lichttrupp', 'Lamp crew'),
  line('Водолазы', 'Taucher', 'Divers'),
  line('Монтажники', 'Techniker', 'Engineers'),
]
const peer = (id: number) => 'P' + (id + 1)
export function callKey(p: Runner) {
  return ['C', 'T', 'Y'][p.id]
}
// Label the action, its recipient and its price together. No reader
// needs to guess which of the other windows a reply will go to.
export function radioText(s: Shift, p: Runner, lang: Lang, key = '⌖') {
  const reply = incoming(s, p)
  const a = receipt(s, p)
  if (a && a.kind !== 'request') {
    const id = a.peer >= 0 ? peer(a.peer) : l(lang, ...translations('sos-crew'))
    switch (a.kind) {
      case 'rescued':
        return l(lang, 'Подняли → ', 'Geholfen → ', 'Revived → ') + id
      case 'revived':
        return a.peer < 0
          ? l(lang, ...translations('sos-team'))
          : l(lang, 'На ногах благодаря ', 'Gerettet von ', 'Revived by ') + id
      case 'sent':
        return l(lang, 'Помощь → ', 'Hilfe → ', 'Help → ') + id
      case 'got':
        return a.peer < 0
          ? l(lang, ...translations('sos-shield'))
          : l(lang, 'Щит от ', 'Schutz von ', 'Shield from ') + id
      case 'late':
        return l(lang, ...translations('sos-done'))
      case 'spent':
        return l(lang, ...translations('sos-stamina'))
      case 'answered':
        return l(lang, 'Свет для ', 'Licht für ', 'Lights for ') + id
      case 'lamp':
        return a.peer >= 0
          ? id + l(lang, ' · свет для тебя', ' macht Licht', ' lit your lamp')
          : l(lang, ...translations('sos-lit'))
    }
  }
  if (reply) {
    const reason = callReason(s, reply)
    if (p.energy < sendCost)
      return (
        key +
        ' ' +
        peer(reply.id) +
        l(lang, ' · силы ', ' · Kraft ', ' · stamina ') +
        Math.floor(p.energy) +
        '/' +
        sendCost
      )
    const action =
      reason === 'rise'
        ? l(lang, 'Поднять', 'Retten', 'Revive')
        : reason === 'power'
        ? l(lang, 'Заряд', 'Energie', 'Energy')
        : l(lang, 'Щит', 'Schild', 'Shield')
    return key + '  ' + action + ' → ' + peer(reply.id) + '   −' + sendCost
  }
  if (requesting(s, p)) return l(lang, ...translations('sos-sent'))
  if (p.down && s.runners.length > 1) return key + ' ' + l(lang, ...translations('sos-ask'))
  return ''
}
export function nightLine(s: Shift) {
  const n = litCount(s)
  if (!s.extracted) return
  if (n === 3) return line(...translations('sos-signal'))
  if (n) {
    const names = (lang: Lang) =>
      s.net.lamps
        .filter((q) => q.on)
        .map((q) => districtNames[q.id][lang])
        .join(' · ')
    return line(
      names('ru') + '. Оставили свет для тех, кто пойдёт следом.',
      names('de') + '. Das Licht bleibt für die Nächsten an.',
      names('en') + '. The lights stay on for whoever comes next.'
    )
  }
  return line(...translations('sos-next'))
}
