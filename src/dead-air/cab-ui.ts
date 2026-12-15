import { collectHint, rideAnnouncement } from './cab-meeting'
import { picture } from './cab-picture'
import { btn, t, lang } from './ui'
import { sites } from './port'
import {
  drops,
  stops,
  otherEnd,
  lineAt,
  frequency,
  signs,
  complete,
  canBoard,
  exchange,
  fragment,
  tapeAt,
} from './cab-lines'
import type { Port, Tide } from './tide'
import './cab.css'

const mark = (i: number) => '<b class="tx-mark" aria-hidden="true">' + signs[i] + '</b> '
const name = (id: number) => sites[id].name[lang]
const to = (id: number) => name(id).split('• ').pop()
const contact = () => t('Снять трубку', 'Abheben', 'Pick up')
export function phone(g: Tide, id: number) {
  const i = lineAt(g.p, id)
  if (g.p.below) return ''
  if (i < 0) {
    const n = stops.indexOf(id)
    if (n < 0 || g.p.escort >= 0 || g.p.job >= 0 || g.p.out >= 0) return ''
    return (
      '<p class="tx-dormant">☎　' +
      frequency[lang] +
      ' · ' +
      t(
        'Обрыв линии. Верни запись с крыш, доставь дрон или спаси баржу.',
        'Leitung tot. Hol die Dachaufnahme, liefere eine Drohne oder rette einen Kahn.',
        'Line down. Recover a rooftop tape, deliver a drone or save a barge.'
      ) +
      '</p>'
    )
  }
  return btn(
    'payphone',
    mark(i) + (complete(g.p, i) ? frequency[lang] + ' → ' + to(otherEnd(i, id)) : contact()),
    'tx-call'
  )
}
export function signature(p: Port, site: number) {
  const i = lineAt(p, site)
  if (i < 0 || p.below || complete(p, i)) return ''
  return t('Звонок', 'Anruf', 'Call') + ' · ' + signs[i]
}
export function departures(g: Tide) {
  const p = g.p
  if (!p.dispatch) return ''
  const help = t(
    'Ищи таксофон. Встань рядом и сними трубку.',
    'Suche das Telefon und hebe vor Ort ab.',
    'Find the payphone. Stand beside it and pick up.'
  )
  return `<section class="tx-book"><h3>☎　${frequency[lang]}</h3><p>${help}</p>${stops
    .map((site, i) => {
      const bits = tapeAt(p, i)
      if (!bits) return ''
      const done = complete(p, i)
      const indicator = [1, 8, 64].map((bit) => (bits & bit ? '▰' : '▱')).join('')
      const right = done ? ' ⇄ ' + to(drops[i]) : '　' + indicator
      const action = mark(i) + to(site) + right
      if (p.room || p.below || p.radio.on || p.job >= 0 || p.escort >= 0 || p.out >= 0) return '<p>' + action + '</p>'
      const next = done && g.nearest() === site ? drops[i] : site
      return btn(
        'way' + next,
        action,
        'tx-call',
        'aria-label="' + t('Метка', 'Markieren', 'Pin') + ' · ' + name(next) + '"'
      ) + collectHint(g, i)
    })
    .join('')}</section>`
}
export function switchboard(g: Tide, site: number, selected: number, answer: number) {
  const p = g.p,
    i = lineAt(p, site)
  if (i < 0) return ''
  const row = exchange[i],
    solved = complete(p, i)
  const { detail } = fragment(i, selected)
  const heard = detail[lang]
  const last = solved ? row.home[lang] : answer === 0 ? row.hint[lang] : row.question[lang]
  const reply = solved && answer === 1
  const destination = name(otherEnd(i, site))
  const status = solved ? t('Рейс открыт', 'Linie offen', 'Line open') : t('Диспетчерская', 'Zentrale', 'Dispatch')
  const travellers = t(
    'Приходи пешком, без заданий и погони. Выключи приёмник.',
    'Komm zu Fuß, ohne Auftrag oder Verfolger. Schalte den Empfänger aus.',
    'Come on foot, off duty, without a tail. Switch the receiver off.'
  )
  const ok = canBoard(g)
  // The driver and witness are distinct people. Never feed their two
  // voices into one sentence or read the question over a replay.
  const voice = answer === 3 ? heard : last
  const tags = [0, 1, 2]
    .filter((j) => p.dispatch & (1 << (3 * j + i)))
    .map((j) =>
      btn(
        'overhear' + j,
        '▷　' + fragment(i, j).name[lang],
        j === selected ? 'chosen' : '',
        'aria-pressed="' + (j === selected) + '"'
      )
    )
    .join('')
  const destinations = [drops[1], drops[0], drops[2]]
  const routes = destinations.map((to, k) => btn('station' + to, '<kbd>' + (k + 1) + '</kbd> ' + name(to))).join('')
  return `<article class="port-talk tx-board">
    <span class="tx-sr" data-voice>${voice}</span>
    <div class="tx-strip">${mark(i)} ${status}<span>${reply ? '+45 XP　+35 ₡' : '89.9'}</span></div>
    <header><h2>${row.caller[lang]}</h2><small>${name(site)}</small></header>
    <p class="tx-talk">${last}</p>
    <section class="tx-panel">
      <div class="tx-tags">${tags}</div>
      <div class="roof-window">${picture(i, solved)}<p>${heard}</p></div>
    </section>
    <div class="tx-fares">${
      solved
        ? btn('cabride', t('Поехать', 'Mitfahren', 'Take cab') + ' → ' + destination, 'hot', ok ? '' : 'disabled') +
          (ok ? '' : '<p>' + travellers + '</p>')
        : routes
    }</div>
    ${btn('closeport', t('Повесить трубку', 'Auflegen', 'Hang up'))}</article>`
}
export function ridePanel(site: number) {
  return `<div class="tx-route">
  <div><small>${name(site)}　/　89.9</small>
  <p data-voice>${rideAnnouncement(site)[lang]}</p></div>
  ${btn('closeport', t('Выйти', 'Aussteigen', 'Get out'))}</div>`
}
