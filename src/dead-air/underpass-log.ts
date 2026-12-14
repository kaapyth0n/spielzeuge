import { trainWindow, type Tide, type Port } from './tide'
import { btn, lang, t } from './ui'
import { line } from './story'
import { beat, undertow, nearGrate } from './undertow'
import './underpass.css'

const notes = [
  line(
    'На решётке отпечаталась ладонь. Снизу.',
    'Ein Handabdruck am Gitter. Von unten.',
    'A handprint on the grate. From underneath.'
  ),
  line(
    'Под краской три буквы. НИК… И маленький месяц.',
    'Unter dem Lack drei Buchstaben. NIK… und ein Halbmond.',
    'Three letters under the paint. NIK… and a crescent.'
  ),
  line(
    'Из трубы шёпот. «Дыши. Я держу».',
    'Aus dem Rohr ein Flüstern. „Atme. Ich halte die Tür.“',
    'A whisper in the pipe. “Breathe. I’ve got it.”'
  ),
]
export const echoTitle = () => t('Третий стук', 'Der dritte Schlag', 'The third knock')
function help(p: Port) {
  if (p.sluice !== 7)
    return t(
      'От восточного дока до Цеха три решётки светятся изнутри. Постой на решётке или постучи. За ответ по вспышке поезд подождёт ещё секунду.',
      'Vom Ostdock bis zum Werk leuchten drei Gitter. Bleib darauf stehen oder klopfe. Triffst du den Lichtblitz, wartet der Zug eine Sekunde länger.',
      'Three grates glow on the way from East Dock to the Works. Stand on one or knock. Answer on the flash and the train waits an extra second.'
    )
  return p.drained
    ? t('Вода ушла. А голос остался.', 'Das Wasser ist weg. Die Stimme bleibt.', 'The water is gone. The voice stayed.')
    : t(
        'Открылся шлюз. В метро во время прилива нажми «Импульс» в воде. У тебя и группы будет 4,5 секунды на переход. Один раз за прилив.',
        'Die Schleuse ist offen. Im Wasser bei Flut in der Metro Puls drücken. Deine Gruppe und du haben 4,5 Sekunden zum Überqueren. Einmal pro Flut.',
        'Sluice open. Use Pulse in the flooded metro during a surge to buy your group 4.5 seconds to cross. Once per surge.'
      )
}
const found = (p: Port) => !!(p.found & (1 << 27))
const finished = (p: Port) => found(p) && p.sluice === 7
const revealed = (p: Port) =>
  finished(p)
    ? t(
        'На обороте билета схема шлюза. «Ника, в детстве ты не умела задерживать дыхание. Я всё ещё считаю за тебя. Раз, два…» Дальше бумага размокла.',
        'Auf dem Ticket ein Schleusenplan. „Nika, als Kind konntest du nie die Luft anhalten. Ich zähle immer noch für dich. Eins, zwei…“ Der Rest ist verwaschen.',
        'A sluice diagram on the ticket. “Nika, you never could hold your breath as a kid. I still count for you. One, two…” The rest washed away.'
      )
    : t(
        'На схеме труб обведена южная касса в метро. Ближайший спуск за Цехом, на Рыбном ряду.',
        'Auf dem Rohrplan ist der Südschalter eingekreist. Hinter dem Werk führt die Treppe am Fischmarkt zur Metro.',
        'The pipes lead to the south ticket office in the metro. Take the Fish Market stairs just past the Works.'
      )
const markable = (p: Port) =>
  p.sluice === 7 && !found(p) && p.job < 0 && p.out < 0 && p.train < 0 && p.escort < 0 && !p.room
export function grateBook(g: Tide) {
  const p = g.p
  if (!p.sluice && !(p.inbox & (1 << 30))) return ''
  return `<section class="pr-sluice"><strong>◒　${echoTitle()}　${notes
    .map((_, i) => (p.sluice & (1 << i) ? '●' : '○'))
    .join(' ')}</strong>
 ${p.sluice ? notes.map((n, i) => (p.sluice & (1 << i) ? `<p>${n[lang]}</p>` : '')).join('') : ''}
 ${p.sluice === 7 ? `<p>${revealed(p)}</p>` : ''}
 <p>${help(p)}</p>${
    p.synchrony && !p.trainUsed && !p.drained
      ? `<p>⑦　${t('Поезд ждёт', 'Zug wartet', 'Train waits')} · ${trainWindow(p)} s</p>`
      : ''
  }<div>${btn('underlisten', t('Прослушать', 'Anhören', 'Listen'))}${
    markable(p) && !g.loft.active
      ? btn(
          'undertrack',
          p.below ? t('К кассе', 'Zum Schalter', 'Ticket office') : t('К метро', 'Zur Metro', 'Metro stairs')
        )
      : ''
  }</div></section>`
}
export function tapeNotes(p: Port) {
  return [
    echoTitle(),
    ...notes.filter((_, i) => p.sluice & (1 << i)).map((n) => n[lang]),
    ...(p.sluice === 7 ? [revealed(p)] : []),
    help(p),
  ].join(' ')
}
export function pointToTicketOffice(g: Tide) {
  const p = g.p
  if (!markable(p) || g.loft.active) return false
  p.course = 0
  g.visiting = -1
  p.target = p.below ? 27 : 19
  return true
}
export function afterValve(p: Port, i: number) {
  const hint =
    p.sluice === 7
      ? t('Шлюз открыт. Смотри журнал.', 'Schleuse offen. Sieh ins Logbuch.', 'Sluice open. Check the log.')
      : notes[i][lang]
  return hint + (p.synchrony & (1 << i) && !p.trainUsed && !p.drained ? '   ⑦ +1 s' : '')
}
export const contactVerb = (armed: boolean, go: boolean, retry: boolean) =>
  armed
    ? go
      ? t('Сейчас!', 'Jetzt!', 'Now!')
      : retry
      ? t('Ещё раз…', 'Noch einmal…', 'Try again…')
      : t('На свет · ⑦ +1 с', 'Bei Licht · ⑦ +1 s', 'On flash · ⑦ +1 s')
    : t('Постучать', 'Anklopfen', 'Knock')

export function grateControl(g: Tide, control: HTMLElement, on: boolean) {
  const b = beat(g)
  const active = on && undertow(g).index >= 0
  control.classList.toggle('pr-under', on)
  control.classList.toggle('pr-listen', active)
  const bar = control.querySelector<HTMLElement>('.pr-meter')!
  bar.hidden = !active
  if (!on) return ''
  control.classList.toggle('pr-answer', active && b.ready)
  if (active) {
    const progress = (v: number) => Math.max(0, Math.min(1, v / (b.target + b.margin))) * 100 + '%'
    bar.style.setProperty('--start', progress(b.target - b.margin))
    bar.style.setProperty('--fill', progress(b.elapsed))
  }
  return contactVerb(active, b.ready, b.elapsed < 0 && b.retry)
}
export function surfaceAnswer(g: Tide) {
  const a = undertow(g)
  if (a.at < 0 || a.ring < 0 || a.ring > 4.5 || g.p.below || g.p.room || g.p.ride || nearGrate(g) >= 0) return ''
  return afterValve(g.p, a.at)
}
