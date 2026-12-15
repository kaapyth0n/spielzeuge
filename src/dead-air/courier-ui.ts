import './courier.css'
import { courierHint, clinicLimit, mailStretch, radioRange, rollingLimit } from './courier'
import { runs, titles } from './courier-copy'
import { sites } from './port'
import { bit, jobs, type Tide } from './tide'
import { type Text } from './story'
import { btn, lang, t } from './ui'
import type { Part } from './voice-lines'
import { speakerNames } from './speaker-names'
import { timeLeft } from './voice-track'

const secs = () => t('с', 's', 's')
const m = () => t('м', 'm', 'm')
const speed = () => t('км/ч', 'km/h', 'km/h')
const time = (s: number, precision = 2) =>
  (lang === 'en' ? s.toFixed(precision) : s.toFixed(precision).replace('.', ',')) + ' ' + secs()
const paint = ['#69ffe5', '#ffbd53', '#ff6ead']

export function waybills(g: Tide) {
  const p = g.p
  const feats = [
    t(
      'От Веги без ударов. У клиники до 18 км/ч.',
      'Ab Vega unfallfrei. An der Klinik höchstens 18 km/h.',
      'No hits from Vega to the clinic. Arrive at 18 km/h or less.'
    ),
    t(
      'От депо 24 м турбо или рывок гироскопа. В док от 22 км/ч.',
      'Ab Depot 24 m Turbo oder Kreiselstart. Am Dock ab 22 km/h.',
      'After the depot boost for 24 m or launch with Gyro. Hit the dock at 22 km/h or more.'
    ),
    t(
      'Дай импульс у глушителя и перед студией. Радиус 24 м.',
      'Puls am Störsender und vor dem Studio. Radius 24 m.',
      'Pulse by the jammer and before reaching the studio. Range 24 m.'
    ),
  ]
  const slips = jobs
    .map((route, j) => {
      const best = p.courier.best[j]
      const address = route.map((k) => sites[k].name[lang].split(' • ').pop()).join(' → ')
      const lead = (bit(p.packages, j) ? '✓ ' : '') + titles[j][lang]
      const extra = best ? t('Рекорд', 'Rekord', 'Best') + ' ' + time(best) : bit(p.packages, j) ? '' : '+1 ϟ'
      return btn(
        'job' + j,
        `<span class="waybill" style="--ink-run:${paint[j]}">
     <strong><b>${lead}</b><span>${g.deliveryTime(j)} ${secs()}</span></strong>
     <span>${address}</span>
     <span class="bill-star">${bit(p.courier.stars, j) ? '★' : '☆'} ${feats[j]}</span>
     ${extra ? '<em>' + extra + '</em>' : ''}
   </span>`
      )
    })
    .join('')
  const desc = t(
    'За первые две точки с хода на байке по +3 с. Нужно 22 км/ч без удара. Звезда по желанию.',
    'Auf dem Bike an den ersten zwei Stopps unfallfrei ab 22 km/h je +3 s. Stern fürs Bike optional.',
    'Ride clean through the first two stops at 22 km/h or faster for +3 s each. Bike star optional.'
  )
  return { guide: '<p class="bill-notes">130 XP　100 ₡　/　' + desc + '</p>', slips }
}
function task(g: Tide) {
  const p = g.p,
    { phase, step, pulse, meters } = courierHint(g)
  if (phase === 'done') return t('★ Довези груз', '★ Lieferung abschließen', '★ Finish the run')
  if (phase === 'missed') return t('☆ Мимо · вези дальше', '☆ Verpasst · weiter', '☆ Missed · keep going')
  const km = speed()
  if (p.job === 0) {
    if (!step) return t('☆ Взять батареи', '☆ Zellen abholen', '☆ Collect cells')
    return t('☆ Без ударов', '☆ Unfallfrei', '☆ No hits') + ' ≤' + clinicLimit + ' ' + km
  }
  if (p.job === 1) {
    if (!step) return t('☆ Забрать почту', '☆ Post abholen', '☆ Pick up mail')
    if (phase === 'ready') return t('☆ Док', '☆ Dock', '☆ Dock') + ' ≥' + rollingLimit + ' ' + km
    return t('☆ Турбо ', '☆ Turbo ', '☆ Boost ') + meters + '/' + mailStretch + ' ' + m()
  }
  if (pulse)
    return !canPulse(g)
      ? t('☆ Заряд ', '☆ Laden ', '☆ Charging ') + time(g.cooldown, 1)
      : t('☆ Импульс сейчас!', '☆ Jetzt pulsieren!', '☆ Pulse now!')
  if (step === 1 && phase === 'pending') return t('☆ Назад к глушителю', '☆ Zurück zum Störsender', '☆ Back to jammer')
  if (step < 2 && phase === 'ready') return t('☆ В эфире 1/2', '☆ Auf Sendung 1/2', '☆ On air 1/2')
  return t('☆ Импульс', '☆ Puls', '☆ Pulse') + ' ≤' + radioRange + ' ' + m()
}
function canPulse(g: Tide) {
  return !g.cooldown || (g.kit.buffer === 1 && g.kit.ready(g))
}
let caption: Part | undefined
let until = 0
let requested = 0
export function speakingOrder(g: Tide) {
  return caption && onDispatch(g) && (timeLeft(caption.id) > 0 || g.p.clock - requested < 0.55)
}
export function courierLine(g: Tide, message: Text) {
  if (!('id' in message) || !String(message.id).startsWith('run-')) return false
  caption = message as Part
  requested = g.p.clock
  until = g.p.clock + Math.min(6, 2.45 + caption[lang].length / 15)
  return true
}
export const onDispatch = (g: Tide) => g.p.job >= 0 || (g.lastDelivery?.until ?? 0) > g.p.clock
export function departure(g: Tide) {
  return runs[g.p.job][0]
}
export function parcelHUD(g: Tide, set: (selector: string, word: string) => void) {
  const p = g.p
  const active = p.job >= 0
  const result = g.lastDelivery && g.lastDelivery.until > p.clock && !active ? g.lastDelivery : undefined
  const root = document.getElementById('port')!
  const tag = document.getElementById('parcel')!
  const box = document.getElementById('parcel-say')!
  root.classList.toggle('pr-courier', active)
  tag.hidden = !active
  if (!active && !result) {
    box.hidden = true
    caption = undefined
    return
  }
  const job = result?.job ?? p.job
  root.style.setProperty('--parcel-ink', paint[job])
  const h = g.lastHandoff
  let receipt = ''
  if (active) {
    const hint = courierHint(g)
    tag.dataset.phase = hint.phase
    tag.classList.toggle('radio-near', hint.pulse && canPulse(g))
    set('#parcel', task(g))
    set('#pr-tip', p.moves + 1 + ' / 3　' + time(p.seconds, 1))
    if (h && h.job === job && h.move === p.moves && h.until > p.clock) {
      receipt = h.boost
        ? '+3 ' + secs()
        : h.reason === 'impact'
        ? t('Удар · +0 с', 'Aufprall · +0 s', 'Crash · +0 s')
        : h.reason === 'foot'
        ? t('Пешком · +0 с', 'Zu Fuß · +0 s', 'On foot · +0 s')
        : '<' + rollingLimit + ' ' + speed() + ' · +0 ' + secs()
    }
  } else if (result) {
    if (result.status === 'timeout') receipt = t('Время вышло', 'Zeit um', 'Time up')
    else
      receipt =
        (result.star ? '★ ' : '✓ ') +
        (result.best ? t('Рекорд ', 'Rekord ', 'Best ') : '') +
        (result.elapsed > 0 ? time(result.elapsed) + '　' : '') +
        '+130 XP　+100 ₡' +
        (result.cell ? '　+1 ϟ' : '')
  }
  const show = caption && until > p.clock ? caption : undefined
  box.hidden = !show && !receipt
  if (box.hidden) return
  set('#parcel-say b', receipt)
  const own = show && ((show.speaker === 'vega' && g.crew.hero === 0) || (show.speaker === 'kira' && g.crew.hero === 2))
  const channel = own ? t(' · запись', ' · Band', ' · tape') : ''
  set('#parcel-say span', show ? speakerNames()[show.speaker] + channel + '　' + show[lang] : '')
}
