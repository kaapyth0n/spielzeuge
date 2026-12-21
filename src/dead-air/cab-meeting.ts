import type { Tide } from './tide'
import type { Take } from './port-stage'
import { sites } from './port'
import { returnRow, afterChoice, aftermathAt, canPinEcho, echoFound, echoSites } from './cab-aftermath'
import { drops, stops, canBoard, complete, signs } from './cab-lines'
import { btn, lang, t } from './ui'
import { translations, script } from './voice-lines'
import './cab-meeting.css'

const outward = [script['fare-ward'], script['fare-screen'], script['fare-quay']]
const inbound = [script['fare-bus'], script['fare-fish'], script['fare-rain']]
const memory = [script['fare-knock'], script['fare-voices'], script['fare-seats']]
const directions = [script['fare-alley'], script['fare-station'], script['fare-beacon']]
const listening = [script['fare-door'], script['fare-credits'], script['fare-seventh']]
const replies = [
  [script['fare-lamp'], script['fare-blanket']],
  [script['fare-hands'], script['fare-kite']],
  [script['fare-lights'], script['fare-boats']],
]
const back = [script['fare-backward'], script['fare-backstage'], script['fare-backdock']]
const invite = [script['fare-cup'], script['fare-reel'], script['fare-watch']]
export const reach = 2.34
export const passenger = (row: number) =>
  [t(...translations('near-surgeon')), t(...translations('near-rita')), t(...translations('near-worker'))][row]
export function rideAnnouncement(site: number) {
  const i = drops.indexOf(site)
  return i >= 0 ? outward[i] : inbound[stops.indexOf(site)]
}
export function fareWarm(g: Tide, site: number) {
  const row = aftermathAt(g, site)
  if (row >= 0)
    return echoFound(g.p, row)
      ? [listening[row].id, ...replies[row].map((v) => v.id)]
      : [memory[row].id, directions[row].id]
  const i = returnRow(g, site)
  const tapes = [script['fare-echo-lock'], script['fare-echo-dock'], script['fare-echo-chorus']]
  return i >= 0 ? [back[i].id, tapes[site - 14].id] : site >= 14 && site <= 16 ? [tapes[site - 14].id] : []
}
export function welcome(row: number) {
  return t('Поговорить', 'Gespräch', 'Talk') + ' · ' + passenger(row)
}
export function callIn(g: Tide, site: number) {
  const row = aftermathAt(g, site)
  return row < 0 ? '' : btn('meetfare', signs[row] + '　' + welcome(row), 'tx-call tx-person')
}
export function echoReturn(g: Tide, site: number) {
  const i = returnRow(g, site)
  return i < 0
    ? ''
    : btn(
        'bringecho',
        t('Забрать и отметить', 'Mitnehmen und markieren', 'Collect and mark') + ' · ' + sites[drops[i]].name[lang],
        'tx-call'
      )
}
export const homeResponse = (row: number, found = true) => (found ? back[row] : invite[row])
export const pinResponse = (row: number) => directions[row]

export function collectHint(g: Tide, i: number) {
  if (!complete(g.p, i) || afterChoice(g.p, i)) return ''
  const label =
    signs[i] +
    '　' +
    passenger(i) +
    ' · ' +
    (echoFound(g.p, i)
      ? t('Дать послушать', 'Band vorspielen', 'Play the tape')
      : t('Узнать про эхо', 'Nach dem Echo fragen', 'Ask about the echo'))
  const available = canBoard(g) && !g.p.course && g.visiting < 0
  return available ? btn('visitfare' + i, label, 'tx-call tx-person') : '<p>' + label + '</p>'
}

export function meeting(g: Tide, site: number, acted: number) {
  const row = drops.indexOf(site)
  const choice = afterChoice(g.p, row)
  const found = echoFound(g.p, row)
  const text = acted && acted === choice ? replies[row][choice - 1] : found ? listening[row] : memory[row]
  const titles = [
    [
      t('Зажечь дежурную лампу', 'Wachlicht anmachen', 'Light the night lamp'),
      t('Повесить одеяло Тамары', 'Tamaras Decke aufhängen', 'Hang Tamara’s blanket'),
    ],
    [
      t('Вывести руки в титры', 'Hände im Abspann', 'Hands in the credits'),
      t('Выпустить змея', 'Den Drachen steigen lassen', 'Let the kite fly'),
    ],
    [
      t('Зажечь шесть огней', 'Sechs Laternen anzünden', 'Light six lanterns'),
      t('Спустить флот на воду', 'Die Flotte aussetzen', 'Launch the fleet'),
    ],
  ]
  const options = found
    ? titles[row]
        .map((title, i) =>
          btn(
            'setfare' + (i + 1),
            '<kbd>' + (i + 1) + '</kbd> ' + title,
            choice === i + 1 ? 'chosen' : '',
            'aria-pressed="' + (choice === i + 1) + '"'
          )
        )
        .join('')
    : canPinEcho(g, site)
    ? btn(
        'findecho',
        t('Отметить эхо', 'Echo markieren', 'Mark echo') + ' · ' + sites[echoSites[row]].name[lang],
        'hot'
      )
    : '<small>' + t('Сначала заверши маршрут', 'Erst die Route abschließen', 'Finish your route first') + '</small>'
  return `<article data-script="-4" class="tx-visit">
    <div><header><b>${signs[row]}　${passenger(row)}</b>　${sites[site].name[lang]}</header>
      <p data-voice>${text[lang]}</p></div>
    <div class="tx-hands">${options}${btn('closeport', t(...translations('visit-outside')))}</div>
  </article>`
}

// Only the forward leg frames a witness. A return trip still ends at
// the originating phone, facing the same street as an ordinary walk.
export function arrival(site: number, elapsed: number): Take {
  return {
    site,
    cab: drops.indexOf(site),
    listen: true,
    text: '',
    mood: 'calm',
    shot: 'pair',
    elapsed,
    duration: 3.74 - reach,
    dt: 1 / 60,
    bottom: 0.19,
  }
}
