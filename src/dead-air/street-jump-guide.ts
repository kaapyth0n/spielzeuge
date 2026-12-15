import { A, B, U, type Lang } from './engine'
import type { Runner, Ledge } from './street-jump'
import { mark, type ReturnLine } from './street-jump-relay'
import { expressGuide, type Express } from './street-sky'
import { total, cableGuide, type cables } from './street-cable'
import { waitForCrew } from './street-jump-end'
import { words } from './street-art'

export function jumpGuide(
  lang: Lang,
  player: Runner,
  ledges: Ledge[],
  lines: ReturnLine[],
  hooks: ReturnType<typeof cables>,
  count: number,
  arrivals: number,
  time: number,
  first: number,
  train: Express,
  tide: boolean
) {
  if (player.arrival && arrivals < count)
    return (
      words(lang, 'У ВЫШКИ', 'AM TURM', 'AT TOWER') +
      ' ' +
      arrivals +
      '/' +
      count +
      ' · ' +
      Math.ceil((first + waitForCrew - time) / 60) +
      '   ' +
      words(lang, 'ДЕРЖИ B ДЛЯ ПОТОКА', 'B FÜR AUFWIND HALTEN', 'HOLD B FOR A TEAM UPDRAFT')
    )
  if (player.zip)
    return words(
      lang,
      'A НА ЗОЛОТЕ · ПЕРЕЛЁТ +860   ↓ СОЙТИ',
      'A BEI GOLD · SPRUNG +860   ↓ LOSLASSEN',
      'A ON GOLD · LAUNCH +860   ↓ DROP'
    )
  const upper = lines.find((l) => l.rail === player.ledge)
  if (upper)
    return words(
      lang,
      'B У ЗАПИСИ · ТРОС ОТКЛЮЧИТ ЗАСЛОН',
      'B AM BAND · DAS SEIL SCHALTET DIE SPERRE AB',
      'B AT THE TAPE · RIDE THE CABLE TO CUT THE GATE'
    )
  if (player.ledge === ledges[0])
    return words(
      lang,
      'A У КРАЯ · ЕЩЁ РАЗ В ВОЗДУХЕ',
      'A AN DER KANTE · NOCHMAL IN DER LUFT',
      'A AT THE EDGE · AGAIN IN MIDAIR'
    )
  if (player.line) return cableGuide(lang, player)
  if (player.reserved || (player.distress && player.ledge))
    return words(lang, 'ПОДХВАТ! A ДЛЯ ПРЫЖКА', 'GERETTET! A ZUM SPRINGEN', 'CAUGHT! TAP A TO JUMP')
  if (player.flow && player.links === total)
    return words(lang, 'ВСЕ ДЕВЯТЬ · БОНУС +2100', 'ALLE NEUN · BONUS +2100', 'ALL NINE · BONUS +2100')
  const front = player.x
  const hook = hooks.some((h) => h.x > front + 5 && h.x - front < 231)
  if (!tide && hook && player.held & U && player.held & (A | B))
    return words(
      lang,
      'ОТПУСТИ A И B · ДЕРЖИ ↑ ДЛЯ ТРОСА',
      'A UND B LOSLASSEN · ↑ FÜRS SEIL HALTEN',
      'LET GO OF A AND B · HOLD ↑ FOR THE CABLE'
    )
  if (hook && player.held & U) return cableGuide(lang, player)
  const canal = ledges.find((l) => l.waterway && front > l.x - 68 && front < ledges[l.index + 1].anchor)
  const safety = lines.find((l) => l.active && l.bridge.x - front < 228 && l.bridge.x + l.bridge.w > front)
  if (canal && !player.rocket && !player.flow) {
    if (
      tide &&
      canal.deck === 'spikes' &&
      front < canal.x + canal.w / 2 &&
      (!player.charge || player.dash) &&
      !player.refill
    )
      return words(
        lang,
        'B С РАЗБЕГА ЧЕРЕЗ ШИПЫ · РЫВОК ЗАРЯДИТСЯ СНОВА',
        'MIT B DURCH DIE STACHELN RENNEN · SCHUB LÄDT AUF',
        'DASH THROUGH THE SPIKES ON FOOT · B REFILLS'
      )
    if (player.ledge === canal && player.charge > 18 && !player.dash)
      return words(
        lang,
        'ДОЖДИСЬ ЗАРЯДА B ИЛИ ДЕРЖИ ↑ ДЛЯ ТРОСА',
        'AUF B WARTEN ODER ↑ FÜRS SEIL HALTEN',
        'WAIT FOR B TO RECHARGE OR HOLD ↑ FOR A CABLE'
      )
    if (!tide && !player.ledge && player.charge && front < canal.x + canal.w + 60)
      return words(
        lang,
        'B ЕЩЁ ЗАРЯЖАЕТСЯ · ДЕРЖИ ↑ ДЛЯ ТРОСА',
        'B LÄDT NOCH · ↑ FÜRS SEIL HALTEN',
        'B RECHARGING · HOLD ↑ FOR THE CABLE'
      )
    if (safety)
      return (
        mark(safety.id) +
        '  ' +
        words(
          lang,
          'ПРУЖИНА ВНИЗУ · A B A   /   ↑ ТРОС',
          'FEDER UNTEN · A B A   /   ↑ SEIL',
          'SPRING BELOW · A B A   /   ↑ CABLE'
        )
      )
    return words(
      lang,
      'A У КРАЯ · B В ВЕРХНЕЙ ТОЧКЕ · ЕЩЁ A   /   ↑ ТРОС',
      'A AM RAND · B AM HÖCHSTEN PUNKT · NOCHMAL A   /   ↑ SEIL',
      'A AT THE EDGE · B AT THE PEAK · A AGAIN   /   ↑ CABLE'
    )
  }
  if (player.flow)
    return (
      words(lang, 'ПОПУТНЫЙ ВЕТЕР', 'RÜCKENWIND', 'TAILWIND') +
      '  ' +
      player.links +
      '/' +
      total +
      (player.charge ? '' : '    B ●')
    )
  if (hook) return cableGuide(lang, player)
  for (const l of ledges) {
    if (l.deck === 'shutter' && front > l.x - 111 && front < l.x + l.w / 2)
      return words(
        lang,
        'B СКВОЗЬ РАЗРЯД ИЛИ ДОЖДИСЬ ГОЛУБОГО',
        'MIT B HINDURCH ODER AUF BLAU WARTEN',
        'DASH THROUGH WITH B OR WAIT FOR BLUE'
      )
    if (l.deck === 'rail' && front > l.x - 245 && front < l.x + l.w)
      return words(
        lang,
        'A A НАВЕРХ ЗА ЗАПИСЬЮ · ↓ СПУСТИТЬСЯ',
        'A A ZUM BAND NACH OBEN · ↓ FALLEN LASSEN',
        'A A TO REACH THE RECORDING · ↓ DROP THROUGH'
      )
  }
  if (time % 374 < 120 || train.overtake || time < 208) return expressGuide(train, time, lang)
  return words(
    lang,
    'КАССЕТЫ ЗАРЯЖАЮТ B · СЕРИЯ ДАЁТ БОЛЬШЕ ОЧКОВ',
    'KASSETTEN LADEN B AUF · SERIEN GEBEN MEHR PUNKTE',
    'TAPES REFILL B · CHAIN THEM FOR EXTRA POINTS'
  )
}
