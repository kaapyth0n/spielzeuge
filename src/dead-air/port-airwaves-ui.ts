import { $, btn, t } from './ui'
import { tape } from './profile'
import type { Tide } from './tide'
import {
  assist,
  canTransmit,
  clash,
  hits,
  members,
  prepare,
  roll,
  transmit,
  turnStrip,
  type Rehearsal,
  type Recording,
} from './port-airwaves'
import {
  titleOf,
  effect,
  vocalist,
  soundOf,
  repairLine,
  pledged,
  onAir,
  returnAddress,
  witness,
  privateLine,
  studioVoice,
} from './port-airwaves-lines'
import { stepMs, hear, quietLine } from './port-airwaves-audio'
import { coastline } from './port-airwaves-city'
import './port-airwaves.css'

// Only display state lives here. Offsets and all sent takes belong to the
// Port checkpoint, even if the player leaves or changes language mid-mix.
type Screen = 'shelf' | 'mix' | 'route' | 'check' | 'air' | 'witness' | 'reply'
let screen: Screen = 'shelf'
let pick = -1,
  track = -1,
  play = false,
  nudged = -1
const beats = [0, 1, 2, 3, 4, 5, 6, 7]
const button = (id: number, label: string, style = '', attrs = '') => btn('cast' + id, label, style, attrs)
const back = () => button(9, t('К лентам', 'Zu den Bändern', 'Back to tapes'))
const playLabel = () => t('Слушать', 'Abhören', 'Listen')
const table = () => t('Свести эфир', 'Sendung mischen', 'Mix broadcast')
const replay = () => t('Запись', 'Mitschnitt', 'Recording')
const whisper = () => t('Личная линия', 'Privatleitung', 'Private line')
const topic = (i: number) => soundOf(i) + ' · ' + vocalist(i)
const trial = () => t('Репетиция', 'Probe', 'Rehearsal')
const note = (s: string) => '<p class="af-info">' + s + '</p>'
function voice(text: string) {
  return '<p data-voice aria-live="polite">' + text + '</p>'
}

export function broadcasts(g: Tide) {
  const p = g.p,
    count = roll(p.saved),
    voices = [0, 1, 2].filter((i) => p.found & (1 << (14 + i))).length
  const draft = p.airwaves.draft
  if (count < 25 && p.ending < 0) return ''
  let text = ''
  if (p.ending < 2) {
    for (const mode of p.ending < 0 ? [0, 1, 2] : [2]) {
      const ok = canTransmit(p, mode)
      const label = titleOf(mode) + (mode === 2 ? ' · ' + count + '/42 + ♫ ' + voices + '/3' : '')
      const prefix = draft?.mode === mode ? t('Продолжить', 'Weiter', 'Resume') + ' · ' : ''
      const copy =
        mode === 0 && count === 42
          ? t(
              'Кто хочет, может назвать себя в эфире. Патруль тоже слушает.',
              'Wer will, kann sich beim Namen nennen. Die Patrouille hört mit.',
              'Anyone who wants to can give their name. Patrols can listen in too.'
            )
          : effect(mode)
      text +=
        button(mode, prefix + label, ok && (mode === 2 || mode === 0) ? 'hot' : '', ok ? '' : 'disabled') + note(copy)
    }
  }
  for (const [i, take] of p.airwaves.tapes.entries())
    text += button(i + 3, '▷ ' + replay() + ' · ' + titleOf(take.mode) + ' · ' + roll(take.groups) + '/42')
  return text
}

export function mixerEntry(g: Tide) {
  return g.p.ending >= 0 || roll(g.p.saved) >= 25 ? button(9, '89.9 · ' + table(), 'hot') : ''
}

function slotNumbers(r: Rehearsal, i: number) {
  return hits(r, i)
    .map((n) => n + 1)
    .join(', ')
}
function beatsLabel() {
  return t('Доли', 'Schläge', 'Beats')
}
function strip(r: Rehearsal, i: number, interactive: boolean, reverse = false) {
  const fixed = i === 3
  const name = fixed ? t('Пауза', 'Pause', 'Rest') : soundOf(i)
  const hit = hits(r, i),
    faults = clash(r)
  const ab = slotNumbers(r, i)
  const arrow = (direction: number) =>
    button(
      10 + i * 2 + direction,
      direction ? '→' : '←',
      'af-turn',
      'aria-label="' +
        name +
        ' · ' +
        (direction ? t('Вправо', 'Rechts', 'Right') : t('Влево', 'Links', 'Left')) +
        ' · ' +
        ab +
        '"'
    )
  const stars = beats
    .map((n) => {
      const yes = hit.includes(n)
      const error = yes && faults & (1 << n)
      const glyph = fixed ? (yes ? '◊' : n + 1) : error ? '×' : yes ? ['●', '≈', '◆'][i] : ''
      return (
        '<i class="' +
        (yes ? 'on ' : '') +
        (error ? 'clipped' : '') +
        '" style="--at:' +
        (reverse ? 7 - n : n) * stepMs +
        'ms">' +
        glyph +
        '</i>'
      )
    })
    .join('')
  const score =
    '<span class="af-cells" role="img" aria-label="' + name + ' · ' + beatsLabel() + ' ' + ab + '">' + stars + '</span>'
  return (
    '<div class="af-strip af-row' +
    i +
    (nudged === i ? ' adjusted' : '') +
    '">' +
    '<span class="af-name">' +
    name +
    (fixed ? '' : '<small>' + vocalist(i) + '</small>') +
    '</span>' +
    (interactive && !fixed ? arrow(0) + score + arrow(1) : '<span></span>' + score + '<span></span>') +
    '</div>'
  )
}

function board(r: Rehearsal, edit: boolean, reverse = false) {
  return (
    '<div class="af-board' +
    (play ? ' af-playing' : '') +
    '">' +
    [3, ...members(r)].map((i) => strip(r, i, edit, reverse)).join('') +
    '</div>'
  )
}
function warning(r: Rehearsal) {
  const bits = clash(r)
  const where = beats
    .filter((i) => bits & (1 << i))
    .map((i) => i + 1)
    .join(', ')
  return bits
    ? t('Помехи на долях ', 'Störung bei Schlag ', 'Clashing beats ') + where + '.'
    : t('Чисто. Ника поднимает большой палец.', 'Sauber. Nika hebt den Daumen.', 'Clear. Nika gives you a thumbs-up.')
}
function mix(r: Rehearsal) {
  const help = t(
    'Сдвигай позывные стрелками. Один звук на столбец. Оставь ромбы пустыми для ответа.',
    'Verschiebe die Rufzeichen mit den Pfeilen. Höchstens ein Ton pro Spalte. Die Rauten bleiben frei für die Antwort.',
    'Shift the call signs with the arrows. One sound per column at most. Keep the diamonds clear for the reply.'
  )
  const conflict = clash(r)
  return (
    voice(help) +
    board(r, true) +
    '<div class="af-notice ' +
    (conflict ? '' : 'clear') +
    '" role="status">' +
    warning(r) +
    '</div>' +
    '<div class="af-buttons">' +
    button(5, '▷ ' + playLabel()) +
    (conflict ? button(6, t('Ника, сведи дорожку', 'Nika, hilf mir', 'Nika, fix one track')) : '') +
    button(7, t('Выбрать солиста', 'Solo wählen', 'Choose a lead'), conflict ? '' : 'hot', conflict ? 'disabled' : '') +
    '</div>' +
    '<div class="af-foot">' +
    back() +
    note(t('До эфира можно уйти.', 'Du kannst pausieren.', 'Leave and return freely.')) +
    '</div>'
  )
}

function route(r: Rehearsal) {
  return (
    voice(
      r.mode === 2
        ? t(
            'Кто даст остальным знак вступить? Я прибавлю громкость на его канале. За ремонт возьмутся все трое.',
            'Wer gibt den Einsatz? Bei diesem Rufzeichen ziehe ich den Regler hoch. Bei der Reparatur helfen alle drei.',
            'Who gives the cue? I’ll bring up their fader. All three will help with repairs.'
          )
        : t(
            'У нас одна свободная линия. Кому её отдать? После эфира твой собеседник останется на связи и поможет с ремонтом.',
            'Eine Leitung ist frei. Wer soll sie bekommen? Nach der Sendung bleibt diese Person dran und hilft bei der Reparatur.',
            'There’s one free line. Who should get it? They’ll stay on after the broadcast to help with repairs.'
          )
    ) +
    members(r)
      .map((i) =>
        button(20 + i, '<strong>' + topic(i) + '</strong><span>' + repairLine(i) + '</span>', 'af-pick af-row' + i)
      )
      .join('') +
    button(16, t('Вернуться к пульту', 'Zurück zum Pult', 'Back to the desk'))
  )
}
function review(r: Rehearsal) {
  const privacy =
    r.mode === 0
      ? t(
          'В эфир выйдет только тот, кто сам согласился назвать своё имя.',
          'Nur der freiwillig genannte Name geht auf Sendung.',
          'Only the volunteer’s own name will go on air.'
        )
      : t('Список останется закрытым.', 'Die Liste bleibt unter Verschluss.', 'The list stays private.')
  const rule =
    r.mode === 2
      ? t('Эта запись станет последней.', 'Diese Aufnahme ist die letzte.', 'This will be the final tape.')
      : t(
          'Эфир нельзя отменить. Позже можно дописать Хор.',
          'Die Sendung ist endgültig. Den Chor kannst du später hinzufügen.',
          'The broadcast is final. You can add the Choir later.'
        )
  return (
    '<strong class="af-speaker af-row' +
    pick +
    '">' +
    topic(pick) +
    '</strong>' +
    voice(pledged(pick) + ' ' + privacy + ' ' + rule) +
    button(8, '● ' + t('В эфир', 'Auf Sendung', 'Go live') + ' · ' + titleOf(r.mode), 'hot') +
    button(7, t('Другой голос', 'Andere Stimme', 'Another voice')) +
    back()
  )
}

function consequences(r: Recording) {
  const effects = [
    t('Добровольцы помогают вести группы.', 'Freiwillige helfen beim Geleit.', 'Volunteers help escort groups.'),
    t('Ночные патрули ослепли.', 'Nachtpatrouillen sind blind.', 'Night patrols are blind.'),
    t('Патрули остановлены.', 'Alle Patrouillen stehen still.', 'All patrols have stopped.'),
  ]
  const repairs = r.mode === 2 ? [0, 1, 2] : r.legacy ? [] : [r.lead]
  return (
    '<aside class="af-repairs"><b>' +
    effects[r.mode] +
    '</b>' +
    repairs
      .map((i) => '<div class="af-row' + i + '"><strong>' + soundOf(i) + '</strong>　' + repairLine(i) + '</div>')
      .join('') +
    '</aside>'
  )
}

function recording(r: Recording) {
  const personal = screen === 'reply',
    inAir = screen === 'air'
  const speaker = personal
    ? whisper()
    : inAir
    ? returnAddress(r)
    : r.mode === 2
    ? t('Гром', 'Grom', 'Grom')
    : t('После эфира', 'Nach der Sendung', 'Off the air')
  const head = '<strong class="af-speaker af-row' + r.lead + '">' + speaker + '</strong>'
  const line = voice(inAir ? onAir(r) : personal ? privateLine(r) : witness(r))
  const sendBack = r.vera
    ? t('Ответить Вере в обратном ритме', 'Vera im umgekehrten Takt antworten', 'Answer Vera with the rhythm reversed')
    : t('Послушать паузу в наушниках', 'In die Pause hineinhören', 'Listen in the gap')
  const next = inAir
    ? button(17, t('Принять ответ', 'Antwort annehmen', 'Pick up the reply'), 'hot')
    : !personal && !r.legacy
    ? button(18, sendBack, 'hot')
    : ''
  const closing = !next
  const art = (inAir || personal) && !r.legacy ? coastline(r, personal) + board(r, false, personal) : ''
  const mix =
    personal && r.trust
      ? note(
          r.backing
            ? t(
                'Ника подложила твой ритм из вагона 07.',
                'Nika hat deinen Takt aus Wagen 07 daruntergelegt.',
                'Nika slipped your rhythm from Car 07 under the reply.'
              )
            : t(
                'Ника делится наушниками. Как в вагоне 07.',
                'Nika teilt ihre Kopfhörer mit dir. Wie in Wagen 07.',
                'Nika shares her headphones with you. Just like in Car 07.'
              )
        )
      : ''
  const stay = closing
    ? btn('closeport', t('Остаться в городе', 'In der Stadt bleiben', 'Stay in the city'), 'hot')
    : ''
  return (
    head +
    line +
    art +
    mix +
    (closing ? consequences(r) : '') +
    '<div class="af-buttons">' +
    next +
    (r.legacy ? '' : button(5, '▷ ' + playLabel())) +
    back() +
    stay +
    '</div>'
  )
}

export function finalMix(g: Tide) {
  const a = g.p.airwaves
  const r = a.draft,
    sent = a.tapes[track]
  const shelf = screen === 'shelf'
  const subject = shelf ? undefined : sent || r
  const category = shelf ? '89.9 FM' : (sent ? replay() : trial()) + '　/　' + roll(subject!.groups) + '/42'
  const heading = subject ? titleOf(subject.mode) : table()
  return (
    '<article class="af-desk" data-air="' +
    screen +
    '">' +
    '<header><small>' +
    category +
    '</small><h2>' +
    heading +
    '</h2></header>' +
    (shelf
      ? voice(studioVoice(g)) + broadcasts(g)
      : sent
      ? recording(sent)
      : r
      ? screen === 'check'
        ? review(r)
        : screen === 'route'
        ? route(r)
        : mix(r)
      : '') +
    '</article>'
  )
}

export function leaveDesk() {
  quietLine()
  pick = track = nudged = -1
  play = false
  screen = 'shelf'
}

// All new actions are namespaced under the pre-existing cast command.
// Narrow the accepted actions at each stage as well as disabling buttons.
export function pressDesk(g: Tide, code: number, refresh: (speak: boolean, after: number) => void) {
  const a = g.p.airwaves
  const r = a.draft,
    sent = a.tapes[track]
  const from = screen
  let id = -1
  const page = $('.pr-sheet'),
    top = page?.scrollTop || 0
  if (code <= 2 && screen === 'shelf') {
    if (!prepare(g.p, code)) return
    screen = 'mix'
    track = -1
  } else if ((code === 3 || code === 4) && a.tapes[code - 3] && screen === 'shelf') {
    track = code - 3
    screen = 'air'
  } else if (code === 9) {
    leaveDesk()
  } else if (code === 5 && (sent || (r && screen === 'mix'))) {
    // Replay the arrangement without changing the state machine.
  } else if (r && screen === 'mix' && code === 6 && clash(r)) {
    id = assist(r)
  } else if (r && screen === 'mix' && code >= 10 && code <= 15) {
    id = (code - 10) >> 1
    if (!members(r).includes(id)) return
    turnStrip(r, id, code & 1 ? 1 : -1)
  } else if (r && screen === 'route' && code === 16) screen = 'mix'
  else if (r && (screen === 'mix' || screen === 'check') && code === 7 && !clash(r)) screen = 'route'
  else if (r && screen === 'route' && code >= 20 && code <= 22 && members(r).includes(code - 20)) {
    pick = code - 20
    screen = 'check'
  } else if (screen === 'check' && code === 8) {
    if (!transmit(g, pick, tape.sleeve)) return
    track = a.tapes.length - 1
    screen = 'air'
  } else if (sent && screen === 'air' && code === 17) screen = 'witness'
  else if (sent && !sent.legacy && screen === 'witness' && code === 18) screen = 'reply'
  else return
  const record = a.tapes[track]
  nudged = id
  play = code === 5 || screen === 'reply' || screen === 'air'
  quietLine()
  const scope = record || a.draft
  if (scope && !record?.legacy) {
    if (screen === 'mix' && id >= 0) hear(scope, 'one', id)
    else if (screen === 'check') hear(scope, 'one', pick)
    else if (play || screen === 'witness')
      hear(scope, screen === 'mix' ? 'monitor' : screen === 'air' ? 'send' : screen === 'reply' ? 'answer' : 'witness')
  }
  const lead =
    !scope || record?.legacy ? 0 : id >= 0 || screen === 'check' ? 0.84 : play || screen === 'witness' ? 2.54 : 0
  refresh(id < 0 && code !== 5, lead)
  if (id >= 0 && r) {
    const text = soundOf(id) + '. ' + beatsLabel() + ' ' + slotNumbers(r, id) + '. ' + warning(r)
    $('.af-notice').innerText = text
  }
  if (from === screen && code !== 9) {
    const updated = $('.pr-sheet')
    updated.scrollTop = top
    const focus =
      updated.querySelector<HTMLButtonElement>('[data-action="cast' + code + '"]:enabled') ||
      updated.querySelector<HTMLButtonElement>('[data-action="cast7"]:enabled')
    focus?.focus({ preventScroll: true })
  } else {
    const heading = $('.af-desk h2')
    if (heading) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
  }
  return id >= 0 && r ? $('.af-notice').innerText : code === 5 ? playLabel() : ''
}
