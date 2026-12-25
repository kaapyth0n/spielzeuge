import '../no-zoom'
import { DockRadio, dockCard, dockResult, dockHelp, lightPad } from './dock-radio'
import { dockTip } from './dock-coach'
import { canalRoute, topTip } from './canal-guide'
import { playPicture } from './cab-picture'
import {
  bindScenes,
  dissolve,
  passage,
  playingScene,
  resumeScene,
  scenePad,
  sceneStep,
  resetScenes,
  suspendScene,
  warmScenes,
} from './cut-player'
import { dawnTitle, eventScene, harbourTitle, portScene } from './cut-list'
import { entrance, make } from './entrance'
import { FirstLight } from './first-light'
import { PitLane, roadSwitch } from './pit-lane'
import { seawall, beamCue, lightOn, connected, crossings } from './breakwater-copy'
import { quickTip } from './ring-coach'
import { watchRing } from './ring-log'
import { styleName, styleHint } from './ring-style'
import { pawLoadout } from './ginger-link'
import { kitAction, kitPanel, mountKit } from './kit-ui'
import { upgradeReceipt } from './kit-copy'
import { unpack } from './kit'
import '@fontsource/russo-one/latin-400.css'
import '@fontsource/russo-one/cyrillic-400.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import '@fontsource/ibm-plex-mono/cyrillic-600.css'
import '@fontsource-variable/manrope'
import './style.css'
import './dock.css'
import { airBooth } from './air-booth'
import { translations, script } from './voice-lines'
import { prepareDialogue } from './voice-track'
import { roomReading } from './voice-numbers'
import { Midnight, courses } from './race-cup'
import {
  finishTrick,
  cupView,
  leagueName,
  answer,
  fitName,
  fitHelp,
  cupRound,
  flagLabel,
  finalTimes,
} from './race-meet'
import { fitBike } from './world'
const opening = new FirstLight((path) => {
  if (path && firstArrival()) harbour().target = path === -1 ? 7 : 0
  session = 'field'
  go('world')
  checkpoint()
})
let midnight = new Midnight()
let inCup = false,
  fromGarage = false
fitBike(midnight.tune, midnight.wins > 0)
import { NightBooth, album } from './sleeve-booth'
import { listens } from './sleeve-locations'
import { nights } from './sleeve-stories'
const lounge = new NightBooth()
import {
  firstArrival,
  meetStatus,
  locateRecord,
  partner,
  walkWith,
  followTrace,
  askDate,
  portMarkup,
  mountPort,
  checkpoint,
  portBack,
  portAction,
  fieldWin,
  rememberHand,
  harbour,
  damRecord,
  markBeacon,
  clearToSignal,
  rememberRoute,
  canPinCall,
  pinCall,
  canPinDiner,
  pinDiner,
  canPinBus,
  pinBus,
  quitPort,
  resetPort,
  releasePortMouse,
  resetInput,
  runPort,
  type Exit,
} from './world'
import { LANG_LABEL } from '../languages'
import { A, B, R, type Game, type Mode, type Result, type Setup } from './engine'
import { bindControls, clearKeys, releaseMenu, keys } from './controls'
import { streets } from './streets'
import type { Race } from './races'
import { loadRoster } from './race-photo'
import { Feed } from './race-feed'
import { Cassette } from './race-vhs'
import { FilmRoom } from './ring-player'
import { LastFrame } from './last-frame'
import { club, stamp, photoStamp } from './race-lap'
import { quest, inspect, clue } from './quest'
import { Wire } from './wire'
import { NightTape, canSelect } from './night-tape'
import { NightCalls } from './night-calls'
import { tone } from './synth'
import { single } from './night-single'
import { limit } from './surge-model'
import { exchange, services } from './cab-lines'
import { convoyTapes } from './shoot-radio'
import { callMenu, playable } from './roof-calls'
import { roofView } from './roof-view'
import { roofReply } from './street-jump-end'
import { roofTapes } from './street-jump-radio'
import { reportShift, shiftManual, shiftHint } from './surge-game'
import { relayHint } from './relay-race'
import './surge.css'
import { tape, rank, power, crewCount, save, resetProfile } from './profile'
import { replacedSave, resetMarker } from './progress'
import { Meeting, answerChime, dateBadge, stay } from './date-scene'
const meeting = new Meeting()
import { bondLabel } from './sleeve-bonds'
import { chapters, tracks, modes, contacts, endings, lastCall, line, type Text } from './story'
import { castLabel, choice, dialHint, evidence, playback, tapeLabel } from './archive'
import {
  $,
  sound,
  icon,
  portrait,
  t,
  btn,
  chrome,
  homeButton,
  lang,
  say,
  activate,
  hush,
  stop,
  fx,
  changeLanguage,
  mute,
  controlsForStudio,
} from './ui'

import { Frequency } from './frequency'
import { MenuPad } from './menu-pad'
import { studioPanel } from './studio-player'
import { confirmation } from './navigation'

type Screen =
  | 'prologue'
  | 'pit'
  | 'cup'
  | 'carriage'
  | 'crate'
  | 'world'
  | 'quest'
  | 'home'
  | 'story'
  | 'dial'
  | 'people'
  | 'date'
  | 'mods'
  | 'end'
  | 'arcade'
  | 'online'
  | 'room'
  | 'play'
  | 'result'
let screen: Screen = 'home'
let prompt: ReturnType<typeof confirmation> | undefined
let session: 'field' | 'story' | 'local' | 'net' = 'local'
let players = 1,
  selected: Mode = 'drive',
  contact = 0,
  reply: Text | undefined
let onlineError: Text | undefined,
  joining = false
const wire = new Wire()
const stage = $('#stage')
const feed = new Feed()
const driveCam = () =>
  [
    t(...translations('control-chase')),
    t(...translations('control-low')),
    t(...translations('control-cockpit')),
    t(...translations('control-hood')),
  ][feed.driving]
try {
  feed.driving = (Number(localStorage.getItem('dead-air.cockpit')) | 0) & 3
} catch {}
const film = new Cassette()
const still = new LastFrame()
const show = new NightTape()
const calls = new NightCalls()
function chime(id: number, reply: boolean) {
  show.signal()
  const out = sound.output
  if (!out) return
  try {
    const t = out.context.currentTime
    const base = [440, 523.251, 659.255][id]
    const pan = (id - 1) * 0.52
    tone(out, t, base * (reply ? 1.5 : 1), 0.18, 0.084, { wave: 'triangle', pan })
    tone(out, t + 0.082, base * (reply ? 1 : 1.5), 0.29, 0.073, { pan })
  } catch {
    /* calls always have a visual signal */
  }
}
const bout = new FilmRoom(() => render())
const pit = new PitLane()
pit.hero = tape.hero
let pitFromField = false
const drivingCoast = () =>
  selected === 'drive' &&
  !inCup &&
  (online() ? !!wire.room?.breakwater : (session === 'local' || (pitFromField && session === 'field')) && pit.coast)
let bikePilot = tape.hero
let dockRadio: DockRadio | undefined
function driverId() {
  if (count() !== 1 || online()) return 0
  if (selected === 'side' && session === 'local' && !inCup) return bikePilot
  if (selected === 'drive') return pitFromField ? pit.driver : pit.hero
  return session === 'local' && selected !== 'surge' ? tape.hero : 0
}
let clubTrack = !!feed.lap.best,
  tideTrial = false
const trial = () => (drivingCoast() ? tideTrial : clubTrack)
let pair = false
let redLine = false
let fromBus = false
let shiftReceipt: Text | undefined
const pvp = () => ['drive', 'top', 'side'].includes(selected)
const grouped = () => session === 'local' || online()
const team = () =>
  grouped() &&
  (selected === 'surge' || (pvp() && count() >= 2)) &&
  (online() ? !!wire.room?.team : selected === 'surge' ? redLine : pair)
const freeDrive = () =>
  selected === 'drive' && !online() && !inCup && count() === 1 && (session !== 'local' || !trial())
const subtitle = () =>
  selected === 'surge'
    ? shiftHint(lang, count(), team())
    : team()
    ? relayHint(selected, lang)
    : track()[2][lang] +
      (freeDrive()
        ? t(' R или ◀◀ вернёт время один раз.', ' Mit R oder ◀◀ einmal zurückspulen.', ' R or ◀◀ rewinds once.')
        : '')
function toggleTeam() {
  if (!grouped() || (selected !== 'surge' && (!pvp() || count() < 2))) return ''
  const city = selected === 'surge',
    mode = team()
  const text = city
    ? mode
      ? t(...translations('brief-tide')) + ' · ' + limit(count()) + t(' с', ' s', ' s')
      : t(...translations('brief-night'))
    : mode
      ? t(...translations('brief-relay'))
      : t(...translations('brief-free'))
  if (online() && !canSelect(wire.room!)) return `<span class="team-tag">${text}</span>`
  return btn(
    'relay',
    icon(city ? 'radio' : 'net') + text + '　↻',
    'team-pick ' + (mode ? 'chosen' : ''),
    'aria-pressed="' + mode + '"'
  )
}

let fighter = tape.hero
// The title choice carries into solo arcade play. A separate pick in
// the garage, at the docks or in the ring lasts until the next change.
function syncArcadeHero() {
  fighter = bikePilot = pit.hero = tape.hero
}
let sceneHero = 0
const isRing = () => selected === 'brawl' || selected === 'duel'
function movesHelp() {
  const player = session === 'local' ? fighter : online() ? wire.room?.slot ?? 0 : tape.hero
  return `<div class="moves-help">
  <span>A → B　${styleName(player, lang)} · 36</span><span>${styleHint(player, lang)}</span>
  <span>↑ + A　${t('Апперкот → ещё A', 'Aufwärtshaken → A', 'Launcher → A')}</span>
  <span>↓ + A　${t('Подсечка', 'Feger', 'Sweep')}</span>
  <span>→ + B　${t('Бросок вблизи', 'Nahwurf', 'Throw up close')}</span>
  <span>← + B　${t('Перекат · 14', 'Rolle · 14', 'Roll · 14')}</span>
  <span>A + B　${t('Локоть · 24', 'Ellbogen · 24', 'Elbow · 24')}</span>
  <span>A + B　${t('Серия · 100', 'Serie · 100', 'Finisher · 100')}</span>
  <small>${t(
    'Стрелки для бойца слева. Если сменил сторону, поменяй ← и → местами.',
    'Pfeile gelten links. Auf der rechten Seite ← und → tauschen.',
    'Directions assume you face right. Swap ← and → on the other side.'
  )}</small></div>`
}
const drillNav = () => `<div class="drills">
  ${btn('drillBack', '◀', '', 'aria-label="' + t('Предыдущий приём', 'Vorige Technik', 'Previous move') + '"')}
  <div><b id="lesson">${game?.dojo?.lesson(lang)}</b><span id="exercise">${game?.dojo?.help(lang)}</span></div>
  ${btn('drillNext', '▶', '', 'aria-label="' + t('Следующий приём', 'Nächste Technik', 'Next move') + '"')}
  ${btn(
    'leaveGym',
    '×',
    '',
    'aria-label="' + t('Закончить занятие', 'Training beenden', 'Leave training') + '"'
  )}</div>`
function practiceNotice(spoken = false) {
  if (!game?.dojo || !$('#lesson')) return
  const drill = game.dojo
  const text = drill.help(lang)
  const label = drill.lesson(lang)
  if ($('#exercise').textContent !== text || $('#lesson').textContent !== label || spoken) {
    $('#exercise').textContent = text
    $('#lesson').textContent = label
    if (spoken || drill.good) say(drill.good ? text : label + '. ' + text)
  }
}
let lastRace: Race | undefined
let editedRace = false
let raceSeed = 0
const shell = $('#shell')
let rooftop: ReturnType<typeof roofView>
let game: Game | undefined,
  preview: Game | undefined,
  paused = false,
  countdown = 0,
  time = 0,
  bonus = 0,
  score: Result
let dial = [7, 0, 1],
  solved = false
const invite = new URL(location.href).searchParams.get('room')?.toUpperCase() || ''
let code = /^[A-Z2-9]{5}$/.test(invite) ? invite : ''
const two = (n: number) => String(n).padStart(2, '0')
const who = (i: number) => contacts[i][0][lang]
const title = (text: string) => `<h1>${text}</h1>`
const kicker = (text: string) => `<small>${text}</small>`
const pla = (act: string, text: string, extra = '') => btn(act, icon('play') + text, 'hot', extra)
const active = (value: boolean) => (value ? 'chosen' : '')
const hint = (str: string) => `<p class="hint">${str}</p>`
const track = () => (drivingCoast() ? seawall : tracks[selected])
const inGame = () => screen === 'play' && !paused
const service = () => services.findIndex((mode) => mode === selected)
const online = () => session === 'net' && !!wire.room
const help = () => hint(subtitle() + (pvp() && !team() ? ' ' + finishTrick() : ''))
const rankName = () => t('Ур.', 'Stufe', 'Lv.') + ' ' + two(rank())
const runAt = () => chapters[tape.chapter]
const count = () => (session === 'story' || session === 'field' ? 1 : online() ? wire.room!.count : players)
const callingCrew = () =>
  selected !== 'surge' && grouped() && count() > 1 && (!online() || !!wire.room?.desk) && !game?.dojo
const scene = () =>
  ['prologue', 'story', 'quest', 'date', 'dial', 'mods', 'people', 'end', 'carriage', 'crate'].includes(screen)
    ? 'night'
    : screen === 'play'
    ? 'battle'
    : 'cruise'
function controls(n: number) {
  const seat =
    n > 1 && (screen === 'arcade' || paused)
      ? `<small class="right-hand">${t(
          'За одной клавиатурой сядьте P2 · P3 · P1.',
          'An einer Tastatur nebeneinander P2 · P3 · P1.',
          'Share one keyboard in the order P2 · P3 · P1.'
        ).replace('P2 · P3 · P1', n === 3 ? 'P2 · P3 · P1' : 'P2 · P1')} P1　A = ${t(
          'правый Shift',
          'rechte Umschalttaste',
          'right Shift'
        )} · B = Enter · ${selected === 'surge' ? '⌖' : '♪'} = ⌫</small>`
      : ''
  return `<div class="bindings">${['←↑↓→　A=Z B=X', 'WASD　A=F B=G', 'IJKL　A=O B=P']
    .slice(0, n)
    .map(
      (s, i) =>
        `<span><b>P${online() ? wire.room!.slot + 1 : i + 1}</b> ${s}${
          selected === 'surge'
            ? '　' + ['C', 'T', 'Y'][i] + '=⌖'
            : callingCrew()
            ? '　' + ['C', 'T', 'Y'][i] + '=♪'
            : ''
        }</span>`
    )
    .join('')}</div>${seat}`
}
const frequency = new Frequency()
const menuPad = new MenuPad(frequency)
function home() {
  return frequency.html()
}
function group() {
  return `<div class="statusline"><span>${rankName()}　${tape.xp} XP</span><strong>${tape.cash} ₡</strong></div>`
}
function story() {
  const ch = runAt()
  const mission = ch ? ch.title[lang] : t('Последний эфир', 'Letzte Sendung', 'Final broadcast')
  const need = ch && [0, 3, 7].includes(tape.chapter) && tape.unlocked <= tape.chapter
  return `<section class="hub arc">
    ${evidence(tape.chapter, tape.hero)}
    <article class="panel transmission">
    ${tapeLabel(!tape.chapter ? ch.time : '')}
    <div class="progress">${chapters
      .map((_, i) => `<i class="${i < tape.chapter ? 'done' : i === tape.chapter ? 'here' : ''}"></i>`)
      .join('')}</div>
    ${kicker(ch ? two(tape.chapter + 1) + ' / 08　' + track()[1][lang] : t('Финал', 'Finale', 'Finale'))}${title(
    mission
  )}
    ${playback((ch ?? lastCall).story, tape.hero)}
    ${
      tape.attempts
        ? hint(
            t(
              'Опыт с прошлой попытки сохранён.',
              'Deine Erfahrung bleibt erhalten.',
              'You kept your experience from the last attempt.'
            )
          )
        : ''
    }
    ${
      ch
        ? need
          ? pla('dial', t('Поймать сигнал', 'Signal suchen', 'Find the signal'))
          : pla('launch', ch.action[lang])
        : pla(
            'end',
            tape.ending < 0
              ? t('Распределить ток', 'Strom verteilen', 'Route the power')
              : t('Посмотреть финал', 'Ende ansehen', 'View ending')
          )
    }
    ${ch && !need ? `<div class="arc-guide">${help()}${controls(1)}</div>` : ''}
    </article>
    <aside class="station">${castLabel(tape.hero)}
    ${group()}<div class="tabs">
    ${btn('people', icon('heart') + t(...translations('control-dates')))}
    ${btn('mods', icon('disc') + t(...translations('control-mods')))}
    </div>
    ${btn(
      'quest',
      icon('radio') + t('Квест · Рыжий', 'Suche · Kater', 'Quest · Ginger') + '　' + tape.clue + '/5',
      'side-quest'
    )}</aside>
  </section>`
}
function tuning() {
  const freq = tape.chapter === 0 ? '899' : tape.chapter === 3 ? '742' : '107'
  solved = dial.join('') === freq
  const hint = dialHint(tape.chapter)
  const status = t(...translations('control-coordinates'))
  return `<section class="panel middle arc-radio">${kicker('FM / 0' + (tape.chapter + 1))}${title(
    t('Радиоперехват', 'Funkempfang', 'Radio intercept')
  )}
    ${solved ? `<p data-voice>${status}</p>` : playback(hint, tape.hero)}
    <div class="dial">${dial
      .map(
        (x, i) => `<div class="${x === +freq[i] ? 'tuned' : ''}">${btn(
          'plus' + i,
          '＋',
          '',
          `aria-label="${t('Больше', 'Höher', 'Increase')} ${i + 1}"`
        )}
    <strong>${x}</strong>${btn(
          'minus' + i,
          '−',
          '',
          `aria-label="${t('Меньше', 'Tiefer', 'Decrease')} ${i + 1}"`
        )}</div>`
      )
      .join('')}</div>
    ${pla('tuned', t('Принять', 'Empfangen', 'Receive') + ' +50 ₡', solved ? '' : 'disabled')}</section>`
}
function affinity(id: number, label = false) {
  const q = tape.sleeve.scenes[id],
    n = tape.relations[id]
  const state = bondLabel(q)?.[lang]
  const score = q.heart === 2 ? '♥' : '◆'
  const value = score.repeat(n) + (q.heart === 2 ? '♡' : '◇').repeat(3 - n)
  const count = t('Знакомство', 'Vertrautheit', 'Bond') + ' ' + n + ' / 3'
  return `<span aria-label="${[count, state].filter(Boolean).join(' · ')}" class="nt-gauge${
    q.trust === 1 ? ' upset' : ''
  }"><span aria-hidden="true">${value}</span>${
    state
      ? '<span class="nt-kind">' +
        (label && q.pledge && !q.cut ? state + (q.pledge === 1 ? ' A' : ' B') : state) +
        '</span>'
      : ''
  }</span>`
}
function dates() {
  return `<section class="panel roster">${kicker(
    '89.9 / ' + t('После полуночи', 'Nach Mitternacht', 'After midnight')
  )}${title(t(...translations('control-dates')))}
    ${btn('crate', icon('cassette') + t(...translations('menu-car')), 'nt-roster')}
    <div class="people">${contacts
      .map((c, i) =>
        btn('date' + i, `${portrait(i)}${session === 'field' ? dateBadge(i) : ''}<strong>${who(i)}, ${c[2]}</strong>${c[1][lang]}<b>${affinity(i)}</b>`)
      )
      .join('')}</div>
    ${hint(
      t(
        'Первое знакомство на 3/3 даёт +1 к навыкам. Двое помогут в финале. Дружбы достаточно.',
        'Die erste Bindung auf 3/3 gibt +1 auf alle Fähigkeiten. Zwei helfen im Finale. Freundschaft reicht.',
        'Your first 3/3 bond gives +1 to skills. Two can help in the finale. Friendship counts.'
      )
    )}
  </section>`
}
function date() {
  return meeting.html(contact, session === 'field', reply, affinity(contact, true))
}

function mods() {
  const recharge = unpack(tape.kit)[2] === 2 ? 1 : 2
  const labels = [
    t('Мотор · байк +1 м/с', 'Motor · Bike +1 m/s', 'Engine · bike +1 m/s'),
    t('Импульс · +1 м, −0,6 с', 'Puls · +1 m, −0,6 s', 'Pulse · +1 m, −0.6 s'),
    t(
      `Каркас · урон от дронов −3, отдых +${recharge}/с`,
      `Rahmen · Drohnenschaden −3, Erholung +${recharge}/s`,
      `Frame · drone damage −3, recovery +${recharge}/s`
    ),
  ]
  return `<section class="panel middle">${group()}${title(t(...translations('control-mods')))}
    ${kitPanel(harbour().courier.stars)}
    ${
      session === 'field' && canPinDiner()
        ? btn(
            'todiner',
            '☆ ' + t('Заказы у Киры · проложить путь', 'Kiras Aufträge · Route setzen', 'Kira’s jobs · set route'),
            'kit-trip'
          )
        : ''
    }
    ${pawLoadout()}
    ${kicker(t('Боец', 'Kämpfer', 'Fighter'))}
    <div class="fighters">${[0, 1, 2]
      .map((i) => btn('hero' + i, portrait(i) + who(i), active(tape.hero === i), partner() === i ? 'disabled' : ''))
      .join('')}</div>
    <div class="choices">${labels
      .map((n, i) => {
        const level = tape.gear[i],
          price = (level + 1) * 100
        return btn(
          'buy' + i,
          n + ` <b>${level} / 3　${level === 3 ? '✓' : price + ' ₡'}</b>`,
          'mod',
          level >= 3 || price > tape.cash ? 'disabled' : ''
        )
      })
      .join('')}</div>
    ${hint(
      t(
        'В Архиве мотор помогает в гонках, импульс в шутерах, каркас в остальных главах. С 3-го уровня все навыки получают +1.',
        'Im Archiv hilft der Motor bei Rennen, der Puls in Shootern und der Rahmen in allen anderen Kapiteln. Ab Stufe 3 steigen alle Fähigkeiten um 1.',
        'In the Archive the engine boosts racing, the pulse helps in shooters and the frame helps in other chapters. Level 3 grants +1 to all skills.'
      )
    )}
  </section>`
}
function finale() {
  const i = tape.ending
  const allies = crewCount()
  const replay = allies < 2 && tape.homeTape
  const absent = tape.sleeve.scenes.findIndex((q) => q.trust === 1)
  return `<section class="panel ending arc-ending">
    ${tapeLabel()}${kicker((i < 0 ? lastCall.time : '06:00') + ' / 89.9 FM')}${title(
      i < 0
        ? t(...translations('booth-where'))
        : [
            t('Перекличка', 'Appell', 'Roll call'),
            t('А капелла', 'A cappella', 'A cappella'),
            t('Домой', 'Nach Hause', 'Home'),
          ][i]
    )}
    ${
      i < 0
        ? `<div class="choices">${btn(
            'ending0',
            choice(
              t('Включить передатчик', 'Sender einschalten', 'Power the radio'),
              t(
                'Провести лодки по голосам людей',
                'Die Stimmen lotsen die Boote',
                'Guide the boats by the sound of people’s voices'
              )
            )
          )}
      ${btn(
        'ending1',
        choice(
          t('Запустить насосы', 'Pumpen einschalten', 'Start the pumps'),
          t(
            'Осушить пути и выйти пешком',
            'Gleise trockenlegen und zu Fuß raus',
            'Drain the tracks and get out on foot'
          )
        )
      )}
      ${btn(
        'ending2',
        replay
          ? t('Домой • Повтор', 'Nach Hause • Wiederholung', 'Home • Replay')
          : choice(
              t('Позвать друзей', 'Freunde rufen', 'Call the crew') + ' · ◆ ' + Math.min(2, allies) + '/2',
              t(
                'От их моторов хватит тока на обе линии',
                'Ihre Motoren liefern Strom für beides',
                'Their engines can power both circuits'
              )
            ),
        '',
        allies < 2 && !replay ? 'disabled' : ''
      )}${
            allies < 2
              ? btn(
                  absent >= 0 ? 'carriage' + absent : 'people',
                  absent >= 0
                    ? who(absent) + ' · ' + t('Помириться', 'Versöhnen', 'Make up')
                    : t(
                        'Дружба · нужна пара знакомых на 3/3',
                        'Freundschaft · zweimal 3/3 nötig',
                        'Friends · two bonds at 3/3 needed'
                      )
                )
              : ''
          }</div>`
        : `${playback(endings[i])}<div class="tabs">${btn('choose', t('Другой финал', 'Anderes Ende', 'Other ending'))}
      ${btn('again', t('Новый сезон +', 'Neue Saison +', 'New season +'), 'hot')}</div>`
    }
  </section>`
}

function arcade() {
  return `<section class="panel arcade">
    <article class="air-local">
    ${kicker(t('Локально', 'Lokal', 'Local') + ' / ' + t(...translations('control-players')))}
    <div class="air-bank">
    ${airBooth({ lang, count: players, selected, hero: isRing() ? fighter : driverId(), names: [0, 1, 2].map(who) })}
    <div class="tabs">${[1, 2, 3].map((n) => btn('count' + n, n + 'P', active(n === players))).join('')}</div>
    </div>
    ${show.panel(players)}
    <div class="modes">${modes
      .map((m, i) => btn('mode' + i, `<em>${two(i + 1)}</em> ${tracks[m][1][lang]}`, active(m === selected)))
      .join('')}</div>
    </article>
    ${card(pla('launch', t('Играть', 'Start', 'Play')), players)}
  </section>`
}
function clubPick() {
  const { best, archive } = drivingCoast() ? feed.coast : feed.sunset
  const label = trial() ? t(...translations('brief-club')) : t(...translations('brief-practice'))
  const pace = best
    ? ' ◇ ' + stamp(best.time)
    : archive
      ? ' · ' + t(...translations('brief-archive')) + ' ' + stamp(archive.time)
      : ''
  return btn('course', label + (trial() ? pace : '') + ' ↻', 'club-switch')
}
function card(button: string, n: number) {
  return `<article class="card">
    <div class="monitor"><canvas id="preview" width="640" height="360" aria-hidden="true"></canvas></div>
    ${kicker(
      track()[1][lang] +
        ' / ' +
        (selected === 'surge'
          ? t('Спасены', 'Gerettet', 'Saved') + ' ' + tape.express + '/18'
          : team()
          ? '89.9 · 07'
          : t('Рекорд', 'Rekord', 'Best') + ' ' + ((drivingCoast() ? harbour().damBest : tape.best[selected]) || '—'))
    )}
    ${title(track()[0][lang])}${
    selected === 'drive'
      ? roadSwitch(drivingCoast(), screen === 'arcade', !!wire.room?.coast && canSelect(wire.room!))
      : ''
  }${toggleTeam()}${help()}${controls(n)}${
    selected === 'drive' && screen === 'arcade' && n === 1
      ? clubPick()
      : selected === 'side' && screen === 'arcade' && n === 1
      ? dockCard(who(bikePilot), tape)
      : isRing() && screen === 'arcade'
      ? `<div class="ring-pick">${
          btn('fighter', 'P1 · ' + who(fighter) + ' · ' + styleName(fighter, lang) + ' ↻') +
          btn('gym', t('Тренировка', 'Training', 'Training'))
        }</div>`
      : ''
  }${button}
  ${
    screen === 'arcade' && n === 1 && courses.some((m) => m === selected)
      ? btn('midnight', '◆ ' + leagueName() + '　' + midnight.round + '/3', 'cup-switch')
      : ''
  }
  </article>`
}
function join() {
  return `<section class="panel middle">${kicker(t('Игра по сети', 'Online-Spiel', 'Online game') + '　/　2–3P')}
  ${title(t(...translations('booth-online')))}
  ${
    joining
      ? hint(t('Подключение…', 'Verbindung…', 'Connecting…'))
      : `
  ${pla('create', t('Создать комнату', 'Raum erstellen', 'Create room'))}
  ${hint(t('Или введи код от друга', 'Oder gib den Code eines Freundes ein', 'Or enter a code from a friend'))}
  <div class="tabs"><input id="code" maxlength="5" spellcheck="false" autocapitalize="characters" autocomplete="off" placeholder="XXXXX" aria-label="${t(
    'Код комнаты',
    'Raumcode',
    'Room code'
  )}" value="${code}">
  ${btn('join', t('Войти', 'Beitreten', 'Join'))}</div>`
  }
  ${onlineError ? `<p data-voice>${onlineError[lang]}</p>` : ''}</section>`
}
function lobby() {
  const { slot, count, code, aborted } = wire.room!
  return `<section class="panel arcade">
    <article class="invite">
    ${kicker(t('Код комнаты', 'Raumcode', 'Room code'))}
    <h1 id="pin">${code}</h1>
    ${btn('copy', t('Скопировать ссылку', 'Link kopieren', 'Copy invite link'))}
    ${airBooth({ lang, count, slot, selected, hero: 0, names: [0, 1, 2].map(who) })}
    ${show.panel(count, wire.room)}
    ${
      wire.room?.promoted
        ? hint(
            slot === 0
              ? t('Ты ведёшь. Код тот же.', 'Du bist Host. Der Code bleibt.', 'You’re hosting. Same code.')
              : t('Новый ведущий · P1', 'P1 ist jetzt Host', 'New host · P1')
          )
        : ''
    }
    ${aborted ? hint(t('Матч прерван', 'Spiel abgebrochen', 'Match interrupted')) : ''}
    ${
      canSelect(wire.room!)
        ? `<div class="tabs frequency-dial">${btn(
            'prev',
            '◀',
            '',
            `aria-label="${t('Предыдущая игра', 'Vorheriges Spiel', 'Previous game')}"`
          )}<select id="match-selector" aria-label="${t('Выбрать игру', 'Spiel wählen', 'Choose a game')}">${modes
            .map(
              (m, i) =>
                `<option value="${m}" ${selected === m ? 'selected' : ''}>${two(i + 1)}　${tracks[m][1][lang]}</option>`
            )
            .join('')}</select>${btn(
            'next',
            '▶',
            '',
            `aria-label="${t('Следующая игра', 'Nächstes Spiel', 'Next game')}"`
          )}</div>`
        : ''
    }
    ${show.requests(wire.room!, { mode: selected, team: team(), breakwater: drivingCoast() })}
    </article>
    ${card(
      wire.room?.mixedBrawl
        ? hint(script['pier-room'][lang])
        : wire.room?.mixedDrive
        ? hint(script['vega-room'][lang])
        : slot === 0
        ? pla('start', t('Начать', 'Start', 'Start'), count < 2 ? 'disabled' : '')
        : hint(t('Ждём старта от ведущего', 'Warte auf den Host', 'Waiting for host')),
      1
    )}
  </section>`
}
const pierPhone = matchMedia('(max-aspect-ratio: 3/4) and (min-height: 660px) and (max-width: 760px)')
function pierMonitor() {
  if (selected !== 'brawl' || !game) return ''
  const i = wire.room?.slot ?? 0
  const f = watchRing(game)?.field[i]
  if (!f) return ''
  return `<div class="pier-monitor" data-cast="${f.id}">
    ${portrait(f.id)}
    <div><strong>P${i + 1}　${who(f.id)}</strong><span></span></div>
    <b></b>
  </div>`
}

function updateMonitor(game: Game) {
  if (!pierPhone.matches) return
  const panel = $('.pier-monitor')
  const ring = watchRing(game)
  const f = ring?.field[wire.room?.slot ?? 0]
  if (!ring || !panel || !f) return
  const stats = panel.querySelector('span')!
  const value = '♥ ' + f.hp + '　ϟ ' + f.charge + '%'
  if (stats.textContent !== value) stats.textContent = value
  const line = panel.querySelector('b')!
  const copy = ring.prompt(lang) || styleName(f.id, lang)
  if (line.textContent !== copy) line.textContent = copy
  const alert = !!ring.alarm || ring.field.some((a) => a.swing?.volley === 2)
  panel.classList.toggle('pier-alert', alert)
}

function pauseOptions() {
  const previous = inCup
    ? leagueName()
    : session === 'field'
    ? t(...translations('menu-port'))
    : session === 'story'
    ? t(...translations('menu-archive'))
    : t(...translations('menu-arcade'))
  return `<div class="pause-options">${pla('pause', t('Продолжить', 'Weiter', 'Resume'))}
    ${btn('exit', icon('back') + previous)}${homeButton()}</div>`
}
function playing() {
  const canal = selected === 'top' && !team()
  const freeway = selected === 'drive' && !team() && !drivingCoast()
  const guide = game?.dojo
    ? ''
    : canal
    ? t(
        'Газ автоматический · ← → руль · A нитро · B тормоз',
        'Automatisch Gas · ← → lenken · A Nitro · B bremsen',
        'Auto throttle · ← → steer · A nitro · B brake'
      )
    : selected === 'side' && !team()
    ? t(
        'B прыжок · для рельса держи → в воздухе · ↓ под дроном · A нитро',
        'B springen · für die Schiene in der Luft → halten · ↓ ducken · A Nitro',
        'B jump · hold → in the air for rails · ↓ duck · A nitro'
      )
    : freeway
    ? t(
        'Газ автоматический · ← → руль · ↓ сброс газа · A нитро · B занос',
        'Automatisch Gas · ← → lenken · ↓ vom Gas · A Nitro · B Drift',
        'Auto throttle · ← → steer · ↓ slow down · A nitro · B drift'
      ) + (freeDrive() ? ' · R&nbsp;◀◀' : '')
    : subtitle()
  const names = [
    t('Влево', 'Links', 'Left'),
    t('Вправо', 'Rechts', 'Right'),
    t('Вверх', 'Hoch', 'Up'),
    t('Вниз', 'Runter', 'Down'),
    selected === 'surge' ? 'A · ' + t('Рывок или действие', 'Sprint oder Aktion', 'Dash or interact') : 'A',
    selected === 'surge' ? 'B · ' + t('Щит', 'Schild', 'Shield') : 'B',
    selected === 'surge'
      ? t(
          'Коснись для вызова или ответа, удерживай для карты',
          'Tippen für Ruf oder Antwort, halten für Karte',
          'Tap to call or answer, hold for map'
        )
      : t('Подать знак', 'Signal geben', 'Send a signal'),
  ]
  if (selected === 'side') {
    names[1] = t('Вправо · держи в прыжке для входа на рельс', 'Rechts · im Sprung halten für die Schiene', 'Right · hold in the air to catch a rail')
    names[3] = t('Вниз · пригнуться или быстрее приземлиться', 'Abwärts · Ducken oder schneller landen', 'Down · Duck or land faster')
    names[4] = t('A · Нитро', 'A · Nitro', 'A · Nitro')
    names[5] = t('B · Прыжок', 'B · Sprung', 'B · Jump')
  }
  if (selected === 'drive') {
    names[3] = t('Вниз · сброс газа', 'Abwärts · vom Gas', 'Down · slow down')
    names[4] = t('A · Нитро', 'A · Nitro', 'A · Nitro')
    names[5] = t('B · Занос', 'B · Drift', 'B · Drift')
  }
  if (selected === 'top') {
    names[4] = t('A · Нитро', 'A · Nitro', 'A · Nitro')
    names[5] = t('B · Тормоз', 'B · Bremse', 'B · Brake')
  }
  const button = (bit: number, label: string) =>
    `<button data-bit="${bit}" aria-label="${bit === 48 ? 'A + B' : names[Math.log2(bit)]}" ${
      selected === 'surge' && (bit === 16 || bit === 32)
        ? 'data-call="' + (bit === 16 ? t('Рывок', 'Sprint', 'Dash') : t('Щит', 'Schild', 'Shield')) + '"'
        : ''
    }>${label}</button>`
  const layout = selected === 'side' ? ' dock-race' : freeway ? ' road-race' : ''
  const fullSize = ['drive', 'brawl', 'duel', 'surge', 'jump', 'side'].includes(selected) ||
    (Math.max(innerWidth, innerHeight) * devicePixelRatio >= 960 && (navigator.hardwareConcurrency || 4) >= 4)
  return `<div class="cabinet${layout}${game?.convoy ? ' convoy' : ''}">
    ${pierMonitor()}
    ${dockRadio ? '<div class="dock-air" role="status"></div>' : ''}
    ${game?.convoy ? '<canvas class="convoy-signals" width="444" height="92" aria-hidden="true"></canvas>' : ''}
    ${service() >= 0 ? '<div class="roof-cc" role="status"></div>' : ''}
    <canvas id="game" ${
      fullSize
        ? 'class="chase" width="1280" height="720"'
        : 'width="640" height="360"'
    } aria-label="${track()[0][lang]}"></canvas>
    ${callingCrew() ? '<div class="crew-signals" aria-live="polite"></div>' : ''}
    <div class="pad${canal ? ' canal-pad' : ''}">
      <div class="dpad">${button(1, '◀')}${canal || freeway ? '' : button(4, '▲')}${canal ? '' : button(8, '▼')}${button(2, '▶')}</div>
      ${
        selected === 'surge'
          ? '<div class="surge-call">' + button(64, '⌖') + '</div>'
          : callingCrew()
          ? '<div class="crew-bell">' + button(64, '♪') + '</div>'
          : ''
      }
      <div class="ab">${isRing() ? button(48, 'A+B') : ''}${button(32, 'B')}${button(16, 'A')}</div>
    </div>
    ${service() >= 0 ? '<div class="roof-move"></div>' : ''}
    ${game?.dojo ? drillNav() : ''}
    <div class="guide">${online() ? 'P' + (wire.room!.slot + 1) + ' · ' : ''}${guide} ${controls(
    online() ? 1 : count()
  )}</div>
    ${
      paused
        ? `<div class="overlay"><div class="panel middle">${title(t(...translations('control-pause')))}${pauseOptions()}${help()}${controls(
            count()
          )}
    ${dockRadio ? dockHelp(tape) : ''}
    ${isRing() ? movesHelp() : selected === 'surge' ? shiftManual(lang) : ''}
    </div></div>`
        : ''
    }
  </div>`
}
function raceTips(race: Race) {
  if (race.mode !== 'side' && race.mode !== 'top') return ''
  const tip = race.mode === 'side' ? dockTip : topTip
  const remote = online()
  const drivers = remote ? [race.cars[wire.room!.slot]] : race.cars.filter((p) => p.human)
  return drivers
    .map((driver) => {
      const advice = tip(race, driver, lang, remote ? 0 : driver.id)
      const name = count() > 1 ? 'P' + (driver.id + 1) + ' · ' : ''
      return advice
        ? `<span class="race-tip"><b>${name}${t('Следующий заезд', 'Nächstes Rennen', 'Next race')}</b> ${advice}</span>`
        : ''
    })
    .join('')
}
function report() {
  const race = lastRace
  if (selected === 'surge' && shiftReceipt) return hint(shiftReceipt[lang])
  if (!race) return ''
  if (race.relay) return hint(race.relay.summary(lang))
  const driver = race.cars[online() ? wire.room!.slot : 0]
  const grade =
    driver.s < race.finish
      ? t('До финиша', 'Bis zum Ziel', 'To finish') +
        ' ' +
        Math.ceil(race.finish - driver.s) +
        (lang === 'ru' ? ' м' : ' m')
      : '#' + driver.place + ' / ' + race.cars.length
  const result =
    driver.s < race.finish
      ? ''
      : driver.place === 1
      ? t('Золото', 'Gold', 'Gold')
      : driver.place === 2
      ? t('Серебро', 'Silber', 'Silver')
      : driver.place === 3
      ? t('Бронза', 'Bronze', 'Bronze')
      : ''
  const personal = race.mode === 'drive' && feed.lap.active
  return `<div class="stopwatch">
    <strong>${count() > 1 ? 'P' + (driver.id + 1) + ' · ' : ''}${grade}　${result}　${
    driver.arrived === undefined ? stamp(race.deadline ?? race.t) : photoStamp(race, driver.arrived)
  }</strong>
    ${raceTips(race)}
    ${
      count() > 1
        ? `<span>${
            score.won
              ? t('На подиуме', 'Auf dem Podium', 'On the podium') +
                ' · ' +
                race.cars
                  .filter((p) => p.human && p.arrived !== undefined && p.place <= 3)
                  .map((p) => 'P' + (p.id + 1))
                  .join(' / ')
              : t('Все игроки вне тройки', 'Kein Spieler auf dem Podium', 'No players on the podium')
          }</span>`
        : ''
    }
    ${
      race.mode === 'drive' && session === 'field' && score.won
        ? `<span>${t(
            'Приём Веги · на байке держи турбо в повороте и выпрями руль, не отпуская газ.',
            'Vegas Trick · Im Bogen Turbo halten und geradeaus lenken, ohne vom Gas zu gehen.',
            'Vega’s trick · Hold boost on the bike through a turn, then straighten up without lifting.'
          )}</span>`
        : ''
    }
    ${
      race.mode === 'drive'
        ? `<span>${t('Кольца', 'Ringe', 'Rings')} ${driver.rings}/2　${t('Прорывы', 'Durchbrüche', 'Breakaways')} ${
            driver.passes
          }　×${driver.best}</span>`
        : ''
    }
    ${
      driver.branch && race.mode !== 'drive'
        ? `<span>${
            race.mode === 'side'
              ? t('Рельсы со всеми стрелками', 'Schienen mit allen Pfeilen', 'Rails with every arrow')
              : t('Цепочки буёв', 'Bojenketten', 'Buoy chains')
          } ${driver.branch.clears}/${race.branches?.length ?? 0}　${t('Обгоны', 'Überholmanöver', 'Passes')} ${
            driver.branch.passes
          }　${
            race.mode === 'side'
              ? t('Трюки', 'Tricks', 'Tricks') + ' ' + driver.branch.flips
              : t('Виражи', 'Kurven', 'Carves') + ' ' + driver.branch.carves
          }</span>`
        : ''
    }
    ${
      personal && feed.lap.best
        ? `<span>${
            feed.lap.record
              ? t('Новый личный рекорд', 'Neue persönliche Bestzeit', 'New personal best')
              : t('Личный рекорд', 'Persönliche Bestzeit', 'Personal best')
          }　${stamp(feed.lap.best.time)}</span>`
        : ''
    }
    ${
      personal && feed.lap.archive
        ? `<span>${t('Архив · старт с хода', 'Archiv · fliegender Start', 'Archive · rolling start')}　${stamp(
            feed.lap.archive.time
          )}</span>`
        : ''
    }
    ${
      personal && feed.lap.record
        ? `<span>${t(
            'В следующий раз увидишь свою тень на трассе.',
            'Beim nächsten Mal fährt dein Geist mit.',
            'Your ghost will join your next run.'
          )}</span>`
        : ''
    }
  </div>`
}
let roofPick = -1
const roofSolo = () =>
  !inCup && (session === 'field' || (session === 'local' && count() === 1 && show.local === undefined))
const offerCall = (i: number) => roofSolo() && canPinCall(i)
function results() {
  if (bout.active) return bout.markup()
  if (film.active) return film.markup()
  const race = lastRace && !lastRace.relay ? lastRace : undefined
  const win = score.won
  const best = Math.max(...score.scores)
  const convoy = selected === 'run' || selected === 'fly'
  return still.markup(`<section class="panel middle result${service() >= 0 ? ' roof-result' : ''}${convoy ? ' convoy-result' : ''}">
    ${kicker(track()[0][lang])}
    <h1 data-voice>${
      race
        ? flagLabel(race)
        : score.champion !== undefined && score.scores.length > 1
          ? t(
              'Победа P' + (1 + score.champion),
              'P' + (1 + score.champion) + ' gewinnt',
              'P' + (1 + score.champion) + ' wins'
            )
          : win
            ? t(...translations('control-won'))
            : t(...translations('control-lost'))
    }</h1>
    ${report()}${race ? finalTimes(race) : ''}
    ${race?.dock ? dockResult(race, tape, canPinBus()) : ''}
    ${
      lastRace?.breakwater
        ? hint(
            t('Накат', 'Wellenschub', 'Wave rides') +
              '　' +
              crossings(lastRace, wire.room?.slot)
                .pilots.map((p) => 'P' + (p.id + 1) + ' · ' + (p.surfs || 0) + '/3')
                .join('　')
          )
        : ''
    }
    ${
      lastRace?.breakwater && !online() && clearToSignal()
        ? btn('findBeam', icon('radio') + t('Ответить из порта', 'Vom Hafen antworten', 'Reply from the port'))
        : ''
    }
    ${
      editedRace
        ? hint(
            t('С перемоткой · очки вне зачёта', 'Mit Rücklauf · Punkte außer Wertung', 'Rewind used · unranked score')
          )
        : ''
    }
    ${inCup ? cupRound(midnight) : ''}
    ${
      score.won && score.returned && service() >= 0
        ? callMenu(score.returned, roofPick, offerCall, service())
        : ''
    }
    ${score.transmission ? `<p class="return-call"><b>89.9</b> <span data-reception>${score.transmission[lang]}</span></p>` : ''}
    ${
      selected === 'surge' && win && !online()
        ? btn('world', icon('radio') + t('Проездной · в порт', 'Fahrkarte · Hafen', 'Bus pass · Port'))
        : ''
    }
    ${
      win && session === 'field' && selected === 'jump'
        ? hint(
            t(
              'Пружина депо · в городе нажми C ещё раз в воздухе. Расходует 18 выносливости.',
              'Depotfeder · in der Stadt in der Luft erneut C drücken. Kostet 18 Ausdauer.',
              'Depot spring · press C again in midair in town. Costs 18 stamina.'
            )
          )
        : ''
    }
    ${convoy && score.scores.length > 1 ? '<div class="convoy-crew">' : ''}
    ${score.scores
      .map(
        (n, i) =>
          `<div class="score ${
            (
              race
                ? race.cars[i].place === 1 && race.cars[i].arrived !== undefined
                : score.champion === undefined
                ? n === best
                : score.champion === i
            )
              ? 'high'
              : ''
          }"><span>P${i + 1} ${online() && wire.room!.slot === i ? '◀' : ''}</span>${
            score.highlights?.[i] ? `<small>${score.highlights[i][lang]}</small>` : ''
          }<b>${n}</b></div>`
      )
      .join('')}
    ${convoy && score.scores.length > 1 ? '</div>' : ''}
    ${hint('+' + bonus + ' XP　 /　 +' + Math.round(bonus * 0.75) + ' ₡')}
    ${
      inCup
        ? pla('nextcup', leagueName() + '　›')
        : session === 'field'
        ? pla('world', t('В город', 'Zur Stadt', 'Back to town')) +
          (!win ? btn('launch', t('Ещё раз', 'Noch mal', 'Retry')) : '')
        : session === 'story'
        ? pla('story', t('В студию', 'Zum Studio', 'To the studio'))
        : online()
        ? wire.room!.slot === 0
          ? pla('rematch', t('В комнату', 'Zum Raum', 'To room'))
          : hint(t('Ждём ведущего', 'Warte auf Host', 'Waiting for host'))
        : show.local !== undefined
        ? pla('nextSet', show.next)
        : pla('launch', t('Ещё раз', 'Noch mal', 'Replay')) +
          btn('arcade', t('Другая игра', 'Spiel wechseln', 'Change game'))
    }
    ${film.available ? btn('reel', icon('cassette') + t(...translations('replay-camera'))) : ''}
    ${film.available ? film.lesson() : ''}
    ${race && freeDrive() && !win ? btn('retrace', t('Эту же трассу', 'Gleiche Strecke', 'Same course')) : ''}
    ${bout.button()}
    ${grouped() && count() > 1 ? show.result() : ''}
    ${online() ? show.requests(wire.room!, { mode: selected, team: team(), breakwater: drivingCoast() }, true) : ''}
    ${session === 'story' && !win ? btn('launch', t('Ещё раз', 'Noch mal', 'Retry')) : ''}
  </section>`)
}
const views: Record<Screen, () => string> = {
  pit: () => pit.markup(),
  cup: () => cupView(midnight),
  crate: album,
  carriage: () => lounge.markup(),
  prologue: () => opening.markup(),
  world: portMarkup,
  quest: () => quest(session === 'field'),
  home,
  story,
  people: dates,
  date,
  dial: tuning,
  mods,
  end: finale,
  arcade,
  online: join,
  room: lobby,
  play: playing,
  result: results,
}
function stageOptions() {
  return {
    hero: pitFromField
      ? pit.driver
      : inCup || session === 'story' || session === 'field'
      ? tape.hero
      : session === 'local' && isRing()
      ? fighter
      : driverId(),
    dockLights:
      selected === 'side' && (session === 'local' || session === 'field') && count() === 1 && !inCup
        ? tape.dockLights
        : undefined,
    breakwater: drivingCoast(),
    tide: !online() || wire.room?.tide === true,
    convoy: !online() || wire.room?.convoy === true,
  }
}
function attract() {
  const demo = make(selected, {
    ...stageOptions(),
    count: 1,
    level: 0,
    power: 0,
    team: selected === 'surge' && team(),
    seed: 42,
    fx: () => {},
  })
  for (let i = 0; i < 86; i++) demo.tick([selected === 'surge' ? (i < 27 ? 4 : 0) : A])
  return demo
}
function bar() {
  chrome(screen, screen === 'carriage' && lounge.quiet ? 'off' : scene(), online(), paused)
  if (screen === 'home') frequency.tools()
  if (screen === 'prologue') $('#bar .utilities').insertAdjacentHTML('beforebegin', opening.skipButton())
  if (screen === 'play' && selected === 'drive') {
    if (game?.splice) {
      const label = t('Один раз вернуть время', 'Einmal zurückspulen', 'Rewind once') + ' · R / LB'
      $('#bar .utilities').insertAdjacentHTML(
        'beforebegin',
        btn(
          'splice',
          '<svg viewBox="0 0 24 24" fill="currentColor" width="21" height="21" aria-hidden="true"><path d="M12 5 2 12l10 7V5ZM22 5l-10 7 10 7V5Z"/></svg>',
          'tool',
          `title="${label}" aria-label="${label}" ${game.splice.ready && !paused ? '' : 'disabled'}`
        )
      )
    }
    const title = t(...translations('replay-proof')) + ' · V / RB · ' + driveCam()
    $('#bar .utilities').insertAdjacentHTML(
      'beforebegin',
      btn(
        'drivercam',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="21" height="21" aria-hidden="true"><path d="M3 7h5l2-3h5l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4"/></svg>',
        'tool',
        `title="${title}" aria-label="${title}"`
      )
    )
  }
}
// A guest can be using an older build of either game. Start the clips
// while they type the code, before the relay reports the mismatch.
function prepareMatch() {
  if (selected === 'top' && (screen === 'arcade' || screen === 'play') && !inCup && !online() && count() === 1)
    prepareDialogue(sound, lang, 'canal-start')
  if (selected === 'side' && (screen === 'arcade' || screen === 'play') && !online() && count() === 1)
    prepareDialogue(sound, lang, 'dock-start', 'dock-first', 'dock-launch', 'dock-rail', 'dock-tuck', 'dock-safe', 'dock-second', 'dock-third')
  if (selected === 'side' && screen === 'result' && score.transmission)
    prepareDialogue(sound, lang, 'dock-way', 'dock-deck', 'dock-bell')
  if (screen === 'online' || screen === 'room') prepareDialogue(sound, lang, 'pier-room', 'vega-room')
  if (selected === 'jump' && (screen === 'play' || screen === 'result'))
    prepareDialogue(
      sound,
      lang,
      'roof-air',
      ...roofTapes,
      'roof-check',
      'roof-lost',
      'roof-retry',
      'roof-forty',
      'roof-here'
    )
  if (selected === 'run' || selected === 'fly') {
    if (screen === 'play') prepareDialogue(sound, lang, ...convoyTapes[selected])
    if (screen === 'result' && score.won && score.returned) {
      const route = service()
      const clips = exchange.flatMap((row, i) => (playable(score.returned!, i) ? [row.clues[route].id] : []))
      prepareDialogue(sound, lang, ...clips)
    }
  }
  if (screen === 'play' && selected === 'brawl')
    prepareDialogue(sound, lang, 'pier-warn', 'pier-knock', 'pier-keep', 'pier-hand', 'window')
}

function render(reset = false) {
  single.stop()
  prepareMatch()
  const offset = reset ? 0 : stage.scrollTop
  if (screen === 'story' && runAt()) selected = runAt().mode
  shell.dataset.screen = screen
  shell.classList.toggle('on-shift', selected === 'surge')
  shell.classList.toggle('call-crew', screen === 'play' && callingCrew())
  shell.classList.toggle('couch-crew', screen === 'play' && session === 'local' && count() > 1 && !game?.dojo)
  shell.classList.toggle('has-vhs', film.active)
  shell.classList.toggle('has-review', bout.active)
  const onDate = screen === 'date'
  shell.classList.toggle('on-date', onDate)
  $('#sky').style.backgroundImage = onDate ? 'url(/dead-air/art/meet' + contact + '.webp)' : ''
  bar()
  const follow = screen === 'date' && !!stage.querySelector('button:focus-visible')
  stage.innerHTML = views[screen]()
  if (screen === 'date') {
    meeting.mount(contact)
    if (follow) $<HTMLButtonElement>('.encounter .choices button:enabled')?.focus({ preventScroll: true })
  }
  if (screen === 'mods') mountKit()
  if (screen === 'result' && !bout.active) {
    still.print()
    if (service() >= 0) playPicture()
  }
  if (online() && screen === 'result') {
    stage.insertAdjacentHTML('beforeend', '<aside class="night-wrap" role="status" hidden></aside>')
    show.watching(film.active || bout.active, (active) => wire.send({ kind: 'review', active }))
  }
  if (screen === 'arcade' || screen === 'room' || screen === 'result') show.print()
  if (screen === 'home') frequency.mount()
  if (screen === 'prologue') opening.mount()
  const request = $<HTMLSelectElement>('#air-vote')
  if (request)
    request.onchange = () => {
      show.keepCue(request.selectedIndex)
      activate()
      fx('select')
      say(request.options[request.selectedIndex].textContent || '')
    }
  const selector = $<HTMLSelectElement>('#match-selector')
  if (selector)
    selector.onchange = () => {
      if (online() && canSelect(wire.room!) && modes.some((m) => m === selector.value)) {
        activate()
        fx('select')
        wire.send({ kind: 'mode', mode: selector.value })
      }
    }
  if (screen === 'world') portWords = mountPort(depart)
  if (screen === 'carriage') lounge.mount()
  if (screen === 'pit') pit.mount()
  stage.scrollTop = offset
  preview?.dispose?.()
  preview = $('#preview') ? attract() : undefined
  if (screen !== 'play' && (!preview || selected !== 'drive')) feed.close()
  if (preview) drawPreview(preview)
  if (screen === 'play') paint()
  if (bout.active) bout.showFrame(0)
  if (film.active) film.show(0)
}
let portWords = ''
function launchNight(i: number, mix = false) {
  lounge.open(i, meetStatus(), mix)
  go('carriage')
}
function openCup(garage = false) {
  fromGarage = garage
  inCup = true
  session = 'local'
  players = 1
  go('cup')
}
function depart(exit: Exit, i = 0) {
  if (exit === 'pitlane') {
    selected = 'drive'
    pitFromField = true
    pit.coast = true
    pit.start(1, true, tape.hero, feed.coast.best?.time ?? 0)
    return go('pit', beamCue[lang])
  }
  if (exit === 'midnight') return openCup(true)
  if (exit === 'lost') {
    clue()
    return go('quest')
  }
  if (exit === 'surge') {
    selected = 'surge'
    session = 'local'
    fromBus = true
    go('arcade', track()[0][lang] + '. ' + subtitle())
    return
  }
  if (exit === 'crate') return go('crate')
  if (exit === 'carriage') return launchNight(i)
  if (exit === 'home') return mainMenu()
  if (exit === 'archive') {
    session = 'story'
    go('story')
  } else if (exit === 'mods' || exit === 'people' || exit === 'date') {
    if (exit === 'date') {
      contact = i
      reply = undefined
    }
    go(exit)
  } else {
    selected = exit
    launch()
  }
}
function go(next: Screen, words: string | ReturnType<typeof line> = '') {
  // The language can change during the shot back to the port.
  const arrive = () => showScreen(next, typeof words === 'string' ? words : words[lang])
  if (next === 'world' && screen === 'result') {
    const port = harbour()
    if (!port.below && !port.room) return passage(portScene('return', harbourTitle), arrive)
  }
  if (next === 'date' && (screen === 'people' || screen === 'world'))
    return passage(portScene('date', contacts[contact][0]), arrive)
  if (next === 'quest' && screen !== next && !tape.clue)
    return passage(portScene('quest', line('Рыжий', 'Kater', 'Ginger')), arrive)
  if (next === 'end' && screen !== next && tape.ending < 0 && tape.chapter >= chapters.length)
    return passage(portScene('finale', dawnTitle), arrive)
  if (
    screen !== next &&
    !online() &&
    (next === 'world' ||
      next === 'carriage' ||
      screen === 'world' ||
      screen === 'carriage' ||
      screen === 'result' ||
      screen === 'quest')
  )
    dissolve()
  arrive()
}

function showScreen(next: Screen, words: string) {
  prompt?.close()
  hideStereo()
  if (screen === 'date' && next !== 'date') meeting.dispose()
  if (screen === 'pit' && next !== 'pit') pit.dispose()
  if (!['play', 'result', 'pit'].includes(next)) pitFromField = false
  if (inCup && !['cup', 'play', 'result'].includes(next)) inCup = fromGarage = false
  if (screen === 'home' && next !== 'home') frequency.close()
  if (['home', 'online', 'world', 'story', 'cup'].includes(next)) show.reset()
  if (next !== 'result') still.clear()
  if (next !== 'result' && next !== 'play') bout.unload()
  if (next !== 'result' && next !== 'play') film.unload()
  if (screen === 'prologue' && next !== 'prologue') opening.dispose()
  if (screen === 'world' && next !== 'world') quitPort(next === 'home')
  if (next !== 'play') dockRadio = undefined
  if (screen === 'carriage' && next !== 'carriage') lounge.dispose()
  if (next !== 'play') {
    game?.dispose?.()
    game = undefined
    rooftop = undefined
  }
  clearKeys()
  paused = false
  screen = next
  render(true)
  warmScenes(next)
  if (screen === 'prologue') return
  if (screen === 'carriage' && lounge.introduction()) return
  say(
    words || (screen === 'world' ? portWords : '') || $('[data-voice]')?.innerText || $('h1')?.innerText || '',
    0,
    screen === 'carriage' ? { speaker: lounge.speaker } : undefined
  )
}
const sceneContext = () => (inCup ? 'cup' : session)
function launch(seed = Math.floor(Math.random() * 1e8)) {
  const story = session === 'story' || session === 'field'
  const personal = !inCup && session === 'local' && count() === 1 && selected === 'drive' && trial()
  if (personal) seed = club
  const config: Setup = {
    ...stageOptions(),
    count: count(),
    level: session === 'field' ? Math.min(5, rank() - 1) : story ? tape.chapter : 0,
    power: story ? power(selected) : 0,
    splice: freeDrive(),
    league: inCup,
    pick: inCup ? midnight.pick : undefined,
    view: wire.room?.slot,
    team: team(),
    seed,
    fx,
    speak: (id: keyof typeof script) => say(script[id][lang], 0, { channel: id === 'pier-hand' ? 'clear' : 'phone' }),
  }
  if (['drive', 'side', 'top'].includes(selected)) loadRoster()
  const begin = () => startGame(config, personal)
  if (online() || count() > 1 || screen === 'result') return begin()
  passage(eventScene(selected, 'in', sceneContext(), config.hero, track()[0], config.breakwater), begin,
    () => entrance(selected, config))
}
function startGame(config: Setup, personal: boolean) {
  if (grouped() && count() > 1) show.begin(count())
  raceSeed = config.seed
  game?.dispose?.()
  sceneHero = config.hero
  game = make(selected, config)
  dockRadio = config.dockLights === undefined ? undefined : new DockRadio()
  rooftop =
    selected === 'jump' && online() && wire.room?.echo && wire.room.tide
      ? roofView(game, wire.room.slot, fx)
      : undefined
  bout.unload()
  if (isRing()) bout.load(game, selected === 'duel', config)
  film.unload()
  if (selected === 'drive') {
    feed.enter(game, personal, wire.room?.slot)
    if (!team()) film.load(game, wire.room?.slot ?? 0)
  }
  calls.clear()
  countdown = 120
  time = 0
  go('play', selected === 'top' && !inCup && !online() && count() === 1 ? script['canal-start'] : track()[0][lang])
}
function finish(result: Result) {
  if (grouped() && count() > 1 && !game?.dojo)
    show.record(selected, team(), result, still.still ?? $<HTMLCanvasElement>('#game'), drivingCoast())
  if (online() && wire.room?.desk) wire.send({ kind: 'results' })
  editedRace = !!game?.splice?.used
  lastRace = game && 'race' in game ? (game.race as Race) : undefined
  still.finish(lastRace, wire.room?.slot)
  if (lastRace?.dock) result.transmission = script[lastRace.dock.finish(lastRace.cars[0], tape)]
  if (inCup && lastRace && midnight.finish(lastRace)) {
    result.transmission = answer(midnight)
    fitBike(midnight.tune, midnight.wins > 0)
  }
  if (session === 'field' && result.won) fieldWin()
  if (result.returned && result.won) rememberRoute(selected, result.returned)
  if (result.lifted && result.won && selected === 'brawl') rememberHand()
  if (bout.tape && isRing() && !result.won) {
    const c = bout.tape.last(bout.tape.slot)
    if (c?.target === bout.tape.slot) {
      const tip = (l: typeof lang) => quickTip(c, selected === 'duel', l)
      result.transmission = { ru: tip('ru'), de: tip('de'), en: tip('en') }
    }
  }
  score = result
  roofPick =
    service() >= 0 && result.won && result.returned
      ? exchange.findIndex((_, i) => playable(result.returned!, i) && offerCall(i))
      : -1
  const localBest = online() ? result.scores[wire.room!.slot] : Math.max(...result.scores)
  if (game && selected === 'surge') {
    const report = reportShift(game)
    shiftReceipt = report.text
    if (result.won) tape.express = Math.max(tape.express, report.total)
  }
  if (lastRace?.breakwater) {
    const { reached, tally } = crossings(lastRace, wire.room?.slot)
    damRecord(!team() && !editedRace ? localBest : 0, reached)
    if (!result.transmission)
      result.transmission = reached
        ? harbour().rangeLights === 2
          ? connected
          : lightOn
        : tally
        ? {
            ru: 'Вега · Контакт есть. Довези заряд до финиша.',
            de: 'Vega · Kontakt. Bring die Ladung ins Ziel.',
            en: 'Vega · Contact. Carry that charge to the finish.',
          }
        : {
            ru: 'Вега · Видишь белую пену? Удержись на ней до вспышки. Так мы запустим дальний маяк.',
            de: 'Vega · Bleib auf der weißen Gischt, bis es blitzt. So wecken wir das Fernlicht am Damm.',
            en: 'Vega · Ride the white foam until it flashes. That’ll start the outer light.',
          }
  } else if (!team() && !game?.splice?.used) tape.best[selected] = Math.max(localBest, tape.best[selected] || 0)
  bonus = result.won ? (session === 'story' ? 200 : 100) : 40
  tape.xp += bonus
  tape.cash += Math.round(bonus * 0.75)
  if (session === 'story') {
    if (result.won) {
      tape.chapter++
      tape.attempts = 0
    } else tape.attempts++
  }
  save()
  fx(result.won ? 'clear' : 'loss')
  // The tape just played over the actual hand-off. Read the result, without
  // repeating Vera in the system voice over the next story cue.
  const reveal = () => {
    if (selected === 'jump') return go('result', roofReply(result.won, result.returned)[lang])
    go('result', selected === 'brawl' && result.won ? undefined : result.transmission?.[lang])
  }
  if (online() || count() > 1) return reveal()
  feed.quiet()
  passage(eventScene(selected, result.won ? 'win' : 'loss', sceneContext(), sceneHero, track()[0]), reveal)
}
function advance(input: number[]) {
  if (!game || paused) return
  if (countdown > 0) {
    if (dockRadio) dockRadio.tick((game as Game & { race: Race }).race, countdown)
    if (!rooftop && countdown % 40 === 0) fx('select')
    if (--countdown === 0 && !rooftop) fx('boost')
    return
  }
  if (game.splice?.winding) {
    if (game.splice.advance()) {
      film.trim((game as Game & { race: Race }).race.t)
      fx('boost')
    }
    return
  }
  if (grouped() && count() > 1) show.pulse()
  if (callingCrew()) input = calls.tick(game, selected, input, chime)
  game.tick(input)
  if (dockRadio) dockRadio.tick((game as Game & { race: Race }).race, 0)
  bout.tape?.record(game, input)
  still.step()
  if (selected === 'drive') {
    feed.tick()
    film.capture(game)
  }
  if (game.dojo) practiceNotice()
  if (game.result) finish(game.result)
}
function paint() {
  const ctx = $<HTMLCanvasElement>('#game')?.getContext('2d')
  if (!ctx || !game) return
  ctx.save()
  if (selected === 'surge') {
    const portrait = (online() || count() === 1) && innerWidth < 900 && innerHeight > innerWidth
    const width = portrait
      ? Math.max(630, Math.min(990, Math.round((810 * innerWidth) / Math.max(226, innerHeight - 311))))
      : 1440
    if (ctx.canvas.width !== width) {
      ctx.canvas.width = width
      ctx.canvas.height = 810
      ctx.canvas.style.aspectRatio = String(width / 810)
    }
    game.draw(ctx, lang)
    ctx.restore()
    if (countdown > 0) {
      const size = ctx.canvas.height
      ctx.save()
      ctx.fillStyle = '#1009268a'
      ctx.fillRect(0, 0, width, size)
      ctx.textAlign = 'center'
      ctx.fillStyle = '#fff4db'
      ctx.font = '128px "Russo One",sans-serif'
      ctx.fillText(String(Math.ceil(countdown / 40)), width / 2, size / 2 + 38)
      ctx.font = '32px "Russo One",sans-serif'
      ctx.fillStyle = '#55ffe6'
      ctx.fillText(track()[0][lang].toUpperCase(), width / 2, size / 2 + 110)
      ctx.restore()
    }
    return
  }
  if (selected === 'drive') {
    ctx.restore()
    const portrait = (online() || count() === 1) && window.innerWidth < 900 && window.innerHeight > window.innerWidth
    const width = portrait
      ? Math.max(688, Math.min(990, Math.round((720 * window.innerWidth) / Math.max(220, window.innerHeight - 336))))
      : 1280
    if (ctx.canvas.width !== width || !ctx.canvas.style.aspectRatio) {
      ctx.canvas.width = width
      ctx.canvas.style.aspectRatio = String(width / 720)
    }
    ctx.save()
    ctx.scale(2, 2)
    feed.draw(ctx, game, lang, countdown, inGame() && !game.splice?.winding ? sound.output : undefined)
    if (!game.splice?.winding) still.capture(game, selected, ctx.canvas)
    if (game.splice) {
      game.splice.overlay(ctx, lang)
      const control = $<HTMLButtonElement>('[data-action=splice]')
      const disabled = paused || !game.splice.ready
      if (control && control.disabled !== disabled) control.disabled = disabled
    }
    const camera = $('[data-action=drivercam]')
    if (camera) camera.hidden = ctx.canvas.dataset.layer !== 'webgl'
    ctx.restore()
    return
  }
  const dockWidth =
    selected === 'side' && !team() && (count() === 1 || online()) && innerWidth < 900 && innerHeight > innerWidth
      ? 496
      : 640
  if (selected === 'side' && ctx.canvas.width !== dockWidth * 2) {
    ctx.restore()
    ctx.canvas.width = dockWidth * 2
    ctx.canvas.style.aspectRatio = String(dockWidth / 360)
    ctx.save()
  }
  if (ctx.canvas.width === 1280 || selected === 'side') ctx.scale(2, 2)
  const shown = rooftop?.show(wire.forecast(), countdown) ?? game
  if (selected === 'side') {
    shown.draw(ctx, lang, dockWidth)
    const race = (shown as Game & { race: Race }).race
    lightPad(race, $('.dock-race .pad'), wire.room?.slot)
    dockRadio?.paint(race)
  } else shown.draw(ctx, lang)
  if (selected === 'top' && !team()) {
    const race = (shown as Game & { race: Race }).race
    const pad = $('.canal-pad')
    const cue = String(canalRoute(race, race.cars[wire.room?.slot ?? 0])?.steer ?? 0)
    if (pad && pad.dataset.steer !== cue) pad.dataset.steer = cue
  }
  if (shown.convoy && innerWidth <= 600 && innerWidth <= innerHeight) {
    shown.convoy.monitor($<HTMLCanvasElement>('.convoy-signals'))
  }
  const radio = shown.roof ?? shown.convoy
  if (radio) {
    const cc = $('.roof-cc')
    const hint = $('.roof-move')
    if (cc && cc.textContent !== radio.caption) cc.textContent = radio.caption
    if (hint && hint.textContent !== radio.hint) hint.textContent = radio.hint
  }
  if (selected === 'brawl') updateMonitor(game)
  if (selected === 'side' || selected === 'top')
    feed.listen(game, countdown, inGame() ? sound.output : undefined, wire.room?.slot)
  if (shown === game) still.capture(game, selected, ctx.canvas)
  const countIn = rooftop?.countIn ?? Math.ceil(countdown / 40)
  if (countIn > 0) {
    ctx.fillStyle = '#0c082598'
    ctx.fillRect(0, 0, 640, 360)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fef5ea'
    ctx.font = '64px "Russo One",sans-serif'
    ctx.fillText(String(countIn), dockWidth / 2, 196)
    ctx.font = '18px "Russo One",sans-serif'
    ctx.fillStyle = '#55ffe6'
    ctx.fillText(track()[0][lang].toUpperCase(), dockWidth / 2, 233)
    if (selected === 'top' && !team() && !inCup) {
      ctx.fillStyle = '#fff6dc'
      ctx.font = '21px "Russo One",sans-serif'
      ctx.fillText(script['canal-start'][lang], 320, 95, 550)
      ctx.font = '17px "Russo One",sans-serif'
      ctx.fillText(t('← → рули к голубым стрелкам', '← → zu den blauen Pfeilen lenken', '← → steer for blue arrows'), 320, 269, 360)
    }
  }
  ctx.restore()
  return shown
}
let lastFrame = 0,
  previewTick = 0
function frame(now: number) {
  const elapsed = Math.min(120, now - lastFrame)
  lastFrame = now
  if (playingScene()) {
    if (screen === 'world' && document.pointerLockElement) releasePortMouse()
    menuPad.step('cut', false, false, back, pause, scenePad)
    if (playingScene()) sceneStep(elapsed / 1000)
    requestAnimationFrame(frame)
    return
  }
  const blocked = !!stereo || !!prompt
  menuPad.step(
    bout.live ? 'play' : screen,
    inGame() || bout.live,
    !!game?.dojo,
    back,
    bout.live ? () => bout.suspend() : online() ? requestHome : pause,
    prompt?.pad ?? stereo?.pad,
    screen === 'arcade' && show.local !== undefined ? { count: players, seat: show.local % players } : undefined
  )
  if ((blocked || stereo || prompt) && !online()) {
    requestAnimationFrame(frame)
    return
  }
  if (screen === 'result' && online()) show.updateWrap()
  if (screen === 'home') frequency.frame(elapsed / 1000)
  if (screen === 'prologue') opening.frame(elapsed / 1000)
  if (screen === 'date') meeting.frame(elapsed / 1000)
  if (screen === 'pit') pit.frame(elapsed / 1000)
  if (bout.active) bout.showFrame(elapsed)
  else if (film.active) film.show(elapsed)
  else if (screen === 'world') runPort(elapsed)
  else if (screen === 'carriage') lounge.frame(elapsed / 1000)
  else if (inGame()) {
    if (online()) publish()
    else {
      time += elapsed
      while (time >= 1000 / 60 && game && !playingScene()) {
        advance(keys(game.dojo ? 1 : count()))
        time -= 1000 / 60
      }
    }
    const shown = paint()
    if (game && callingCrew()) {
      calls.print(lang)
      const view = $<HTMLCanvasElement>('#game')?.getContext('2d')
      if (view && !game.shutter) calls.point(shown ?? game, view)
    }
  } else if (preview && now - previewTick > 45) {
    previewTick = now
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (let j = 0; j < 2; j++) preview.tick([selected === 'surge' ? 0 : A | B | (selected === 'jump' ? R : 0)])
      if (preview.result) {
        preview.dispose?.()
        preview = attract()
      }
    }
    drawPreview(preview)
  }
  requestAnimationFrame(frame)
}
function drawPreview(current: Game) {
  const c = $<HTMLCanvasElement>('#preview').getContext('2d')!
  c.save()
  if (selected === 'drive') feed.draw(c, current, lang, 0, undefined, true)
  else current.draw(c, lang)
  c.restore()
  c.canvas.classList.toggle('tuning', c.canvas.dataset.layer === 'loading' ||
    (c.canvas.dataset.layer !== 'webgl' && !!current.loadingArt?.()))
}
function publish() {
  if (online() && inGame()) wire.input(stereo || prompt ? 0 : keys(1)[0])
}
function connect(joinCode?: string) {
  if (joining) return
  if (joinCode !== undefined && joinCode.length !== 5) {
    onlineError = line(...translations('ending-room-length'))
    go('online')
    return
  }
  joining = true
  onlineError = undefined
  go('online', t(...translations('booth-connect')))
  wire.open(
    selected,
    joinCode ?? '',
    (r) => {
      joining = false
      session = 'net'
      selected = r.mode
      show.lobby(r)
      go(
        'room',
        r.mixedBrawl
          ? script['pier-room'][lang]
          : r.mixedDrive
          ? script['vega-room'][lang]
          : (r.promoted && r.slot === 0 ? t('Ты ведёшь. ', 'Du bist Host. ', 'You’re hosting. ') : '') +
              track()[0][lang] +
              '. ' +
              r.count +
              ' ' +
              t(...translations('booth-room')) +
              (r.team ? '. ' + subtitle() : '')
      )
    },
    launch,
    (k) => {
      if (inGame() && online()) {
        advance(k)
        advance(k)
      }
    },
    (reason) => {
      joining = false
      onlineError =
        reason === 4006
          ? line(...translations('booth-progress'))
          : reason === 4002
            ? line(...translations('booth-lost'))
            : reason === 4001
              ? line(...translations('booth-exit'))
              : line(...translations('booth-offline'))
      go('online')
    },
    (desk) => {
      if (screen === 'room' || screen === 'result') show.update(desk, say)
    }
  )
}
function mainMenu() {
  wire.close()
  joining = false
  onlineError = undefined
  const url = new URL(location.href)
  if (url.searchParams.has('room')) {
    url.searchParams.delete('room')
    try {
      history.replaceState(history.state, '', url)
    } catch {
      // Sandboxed embeds can refuse URL changes. The room is already closed.
    }
    code = ''
  }
  // Don't interrupt a live match when another tab starts over. Its next
  // visit to the title must pick up the replacement save, though.
  if (replacedSave()) return location.reload()
  frequency.index = -1
  session = 'local'
  inCup = fromGarage = fromBus = pitFromField = false
  go('home', t(...translations('menu-home')))
}
function requestHome() {
  if (!online()) return mainMenu()
  prompt = confirmation('leave', () => (prompt = undefined), mainMenu)
  publish()
}
function startOver() {
  resetProfile()
  resetPort()
  resetScenes()
  midnight = new Midnight(false)
  fitBike(midnight.tune, false)
  feed.sunset.forget()
  feed.coast.forget()
  feed.lap = feed.sunset
  session = 'local'
  selected = 'drive'
  players = 1
  contact = fighter = bikePilot = pit.hero = 0
  pit.coast = clubTrack = tideTrial = pair = redLine = solved = false
  inCup = fromGarage = fromBus = pitFromField = false
  reply = shiftReceipt = undefined
  lastRace = undefined
  dial = [7, 0, 1]
  clue()
  opening.open(tape.hero, true)
  go('prologue')
}
function pause() {
  if (online() || screen !== 'play') return
  paused = !paused
  clearKeys()
  render()
  say(paused ? t(...translations('control-pause')) : track()[0][lang])
}
function back() {
  if (bout.active) {
    bout.action('rvexit')
    return
  }
  if (film.active) {
    film.stop()
    render()
    say(t(...translations('control-results')))
    return
  }
  if (screen === 'prologue') return mainMenu()
  if (screen === 'pit') return go(pitFromField ? 'world' : 'arcade')
  if (screen === 'world') {
    portBack()
    return
  }
  if (screen === 'home') return
  if (screen === 'carriage') {
    if (lounge.requesting) return go('date')
    if (lounge.backToTable()) return bar()
    if (lounge.mixing) {
      lounge.action('retire', 0)
      bar()
    } else go('crate')
    return
  }
  if (screen === 'crate') return go(session === 'field' ? 'world' : session === 'story' ? 'people' : 'home')
  if (screen === 'play' && !online() && !paused) {
    pause()
    return
  }
  if (inCup) {
    if (screen !== 'cup') return go('cup')
    inCup = false
    if (fromGarage) {
      session = 'field'
      fromGarage = false
      return go('world')
    }
    return go('arcade')
  }
  if (screen === 'room' || (screen === 'play' && online()) || (screen === 'result' && online())) {
    wire.close()
    joining = false
    go('online', t(...translations('booth-left')))
    return
  }
  if (screen === 'online') {
    wire.close()
    joining = false
    onlineError = undefined
  }
  if (screen === 'arcade' && fromBus) {
    fromBus = false
    session = 'field'
    go('world')
    return
  }
  if (session === 'field') go('world')
  else if (screen === 'date') go('people')
  else if (['dial', 'mods', 'people', 'end', 'quest'].includes(screen)) go('story')
  else if (screen === 'result' || screen === 'play') {
    if (screen === 'result' && session === 'local' && show.local !== undefined) show.advance()
    go(session === 'story' ? 'story' : 'arcade')
  } else mainMenu()
}

function practice() {
  film.unload()
  game?.dispose?.()
  game = streets('duel', { count: 1, level: 0, seed: 899, power: 0, hero: fighter, fx, practice: true })
  time = countdown = 0
  go('play')
  practiceNotice(true)
}
function action(el: HTMLElement) {
  const raw = el.dataset.action!
  const act = raw.replace(/\d+$/, '')
  const i = Number(raw.slice(act.length))
  const label = el.innerText
  if (stereo && !['lang', 'mute', 'full', 'radio', 'stop'].includes(act)) hideStereo()
  if (act !== 'mute') activate()
  if (single.active && !['band', 'wav', 'saveSet', 'full', 'vote', 'undoVote'].includes(act)) single.stop()
  if (!['mute', 'lang', 'note', 'spin', 'hear'].includes(act)) fx('select')
  if (act === 'mainMenu') return requestHome()
  if (act === 'newGame' && screen === 'home') {
    prompt = confirmation('restart', () => (prompt = undefined), startOver)
    return
  }
  if (screen === 'pit') {
    if (act === 'pitgo') return launch()
    if (pit.action(act, i)) return
  }
  if (screen === 'result' && service() >= 0 && score.won && score.returned && playable(score.returned, i)) {
    if (act === 'roofplay') {
      roofPick = i
      const clip = exchange[i].clues[service()]
      const panel = $('.roof-lines')
      if (!panel) return
      panel.outerHTML = callMenu(score.returned, i, offerCall, service())
      playPicture()
      $('[data-action="roofplay' + i + '"]')?.focus({ preventScroll: true })
      return say(clip[lang], 0, { channel: 'phone' })
    }
    if (act === 'roofway' && roofSolo()) {
      const stop = pinCall(i)
      if (!stop) return
      session = 'field'
      return go('world', stop)
    }
  }
  if (screen === 'arcade' && selected === 'drive' && act === 'garage') {
    pit.start(players, false, pit.hero, feed.coast.best?.time ?? 0)
    return go('pit')
  }
  if (selected === 'drive' && act === 'seawall') {
    if (screen === 'room' && wire.room?.coast && canSelect(wire.room)) {
      wire.send({ kind: 'mode', mode: selected, breakwater: !!i, team: team() })
    } else if (screen === 'arcade') {
      pit.coast = !!i
      render()
      $('[data-action="seawall' + i + '"]')?.focus({ preventScroll: true })
      say(track()[0][lang] + '. ' + subtitle())
    }
    return
  }
  if (screen === 'arcade' && act === 'midnight') return openCup()
  if (inCup && screen === 'result' && act === 'nextcup') return go('cup')
  if (screen === 'cup') {
    if (act === 'rival' || act === 'asphalt') {
      midnight.choose(act === 'asphalt' ? i : midnight.course, act === 'rival' ? i : midnight.pick)
      render()
      say(act === 'rival' ? $('[data-reception]').innerText : tracks[midnight.mode][0][lang])
      return
    }
    if (act === 'equipcup') {
      midnight.fit(i - 1)
      fitBike(midnight.tune, midnight.wins > 0)
      render()
      say(fitName(midnight.tune) + '. ' + fitHelp(midnight.tune))
      return
    }
    if (act === 'newcup' && midnight.end) {
      midnight.newRun()
      return go('cup')
    }
    if (act === 'gridgo' && !midnight.end) {
      selected = midnight.mode
      return launch(midnight.seed)
    }
  }
  if ((screen === 'story' || screen === 'end' || screen === 'dial') && act === 'replayArchive') return say($('[data-voice]').innerText)
  if (screen === 'prologue' && opening.action(act)) return
  if (screen === 'home' && act === 'prologue') {
    opening.open(tape.hero, firstArrival())
    return go('prologue')
  }
  if (screen === 'home' && frequency.action(act, i, render)) {
    if (act === 'heroLeft' || act === 'heroRight') syncArcadeHero()
    return
  }
  if (film.active && film.action(act)) return
  if (screen === 'result' && act === 'reviewbout') {
    bout.start(score.won)
    return
  }
  if (bout.active && bout.action(act)) return
  if (screen === 'world' && portAction(raw, label)) return
  if (screen === 'carriage') {
    const quiet = lounge.quiet
    const duet = lounge.requesting
    if (duet && act === 'retire') return go('date')
    if (lounge.action(act, i)) {
      if (duet && act === 'press' && !lounge.mixing) return go('date')
      if (quiet !== lounge.quiet) bar()
      return
    }
    if (['mute', 'radio'].includes(act)) lounge.suspend()
  }
  switch (act) {
    case 'splice':
      if (
        inGame() &&
        !countdown &&
        game?.splice?.rewind(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      ) {
        feed.quiet()
        fx('sling')
        say(t(...translations('control-rewind')))
      }
      return
    case 'drivercam':
      if (screen === 'play' && selected === 'drive') {
        feed.driving = (feed.driving + 1) % 4
        try {
          localStorage.setItem('dead-air.cockpit', String(feed.driving))
        } catch {}
        bar()
        say(driveCam())
      }
      return
    case 'back':
    case 'exit':
      back()
      break
    case 'pause':
      pause()
      break
    case 'lang':
      clearKeys()
      publish()
      changeLanguage()
      render()
      if (stereo) {
        hideStereo()
        showStereo()
      }
      if (screen === 'prologue' && !stereo) return
      if (screen === 'play' && !paused && dockRadio) return dockRadio.repeat()
      if (screen === 'result' && selected === 'side' && score.transmission) return say(score.transmission[lang])
      if (screen === 'result' && selected === 'jump')
        return say($('.roof-answer')?.innerText || roofReply(score.won, score.returned)[lang])
      if (screen === 'result' && (selected === 'run' || selected === 'fly'))
        return say($('.roof-answer')?.innerText || score.transmission?.[lang] || '')
      if (screen === 'play' && (game?.roof || game?.convoy) && $('.roof-cc')?.textContent && !paused) return
      if (screen === 'carriage' && lounge.introduction()) return
      say(
        $('[data-reception]')?.innerText || $('[data-voice]')?.innerText || LANG_LABEL[lang],
        0,
        screen === 'carriage' ? { speaker: lounge.speaker } : undefined
      )
      break
    case 'mute':
      mute()
      prepareMatch()
      bar()
      if (screen === 'prologue' && !stereo) return opening.resume()
      say(t(...translations('control-sound')))
      break
    case 'full':
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
      else void document.documentElement.requestFullscreen().catch(() => {})
      if (screen !== 'prologue' && !(screen === 'carriage' && $('#car-story [data-piece]'))) say(el.title)
      break
    case 'radio':
      if (stereo) hideStereo()
      else {
        showStereo()
        say(t(...translations('control-mixer')))
      }
      break
    case 'stop':
      hideStereo()
      break
    case 'crate':
      if (screen === 'home') session = 'local'
      go('crate')
      break
    case 'arrange':
    case 'carriage':
      launchNight(i, act === 'arrange')
      break
    case 'locate':
      if (locateRecord(i)) {
        session = 'field'
        go('world', listens[i].name[lang] + ' · ' + listens[i].where[lang])
      } else say(t(...translations('control-outing')))
      break
    case 'intercept': {
      const path = el.dataset.route
      if (path === 'evacuate' || path === 'gym') {
        session = 'local'
        selected = path === 'gym' ? 'duel' : 'surge'
        fromBus = false
        if (path === 'gym') {
          fighter = tape.hero
          practice()
        } else go('arcade', track()[0][lang] + '. ' + subtitle())
      } else {
        session = 'field'
        go('world')
        if (path && path !== 'resume') portAction(path, '')
      }
      break
    }
    case 'findBeam':
      markBeacon()
      session = 'field'
      go('world', lightOn[lang])
      break
    case 'world':
      session = 'field'
      go('world')
      break
    case 'story':
      session = 'story'
      go('story')
      break
    case 'arcade':
      if (screen === 'home') {
        selected = 'drive'
        fromBus = false
      }
      session = 'local'
      go('arcade', t(...translations('menu-arcade')))
      break
    case 'online':
      session = 'net'
      onlineError = undefined
      go('online')
      break
    case 'create':
      connect()
      break
    case 'join':
      connect(code)
      break
    case 'switchSet':
      if (online()) wire.send({ kind: 'set', active: wire.room!.desk?.take === undefined })
      else {
        show.toggle()
        render()
        say($('.night-flow')?.innerText || label)
      }
      break
    case 'nextSet':
      show.advance()
      go('arcade', label)
      break
    case 'band':
      single.play()
      break
    case 'wav':
      void single.export()
      break
    case 'saveSet':
      show.save()
      break
    case 'vote': {
      const pick = show.request
      if (pick) {
        wire.send({ kind: 'request', ...pick })
        say(label + '. ' + (pick.breakwater ? seawall[0] : tracks[pick.mode][0])[lang])
      }
      break
    }
    case 'undoVote':
      wire.send({ kind: 'request', mode: null })
      say(t(...translations('party-cancel')))
      break
    case 'pickVote': {
      const req = wire.room?.desk?.requests[i]
      if (req && canSelect(wire.room!)) wire.send({ kind: 'mode', ...req })
      break
    }
    case 'start':
      wire.send({ kind: 'start' })
      break
    case 'rematch':
      wire.send({ kind: 'end' })
      break
    case 'prev':
    case 'next':
      wire.send({
        kind: 'mode',
        mode: modes[(modes.indexOf(selected) + (act === 'prev' ? modes.length - 1 : 1)) % modes.length],
      })
      break
    case 'copy': {
      const url = location.origin + location.pathname + '?room=' + wire.room!.code
      const done = t(...translations('booth-copied'))
      const fallback = () => {
        el.textContent = url
        if (el.isConnected && wire.room) say(wire.room.code, 0, { clips: roomReading(wire.room.code) })
      }
      if (!navigator.clipboard) fallback()
      else
        void navigator.clipboard
          .writeText(url)
          .then(() => {
            if (el.isConnected) {
              el.textContent = done
              say(done)
            }
          })
          .catch(fallback)
      break
    }
    case 'eject':
      back()
      break
    case 'onLine':
      if (screen === 'result') {
        still.switchPhoto()
        render()
        $('[data-action="onLine"]')?.focus({ preventScroll: true })
      }
      break
    case 'snapshot':
      if (screen === 'result') still.save()
      break
    case 'retrace':
      if (screen === 'result' && freeDrive() && !score.won) launch(raceSeed)
      break
    case 'coach':
    case 'reel':
      if (screen === 'result' && film.available) {
        film.start(act === 'coach')
        render()
        say(act === 'coach' ? film.advice : label)
      }
      break
    case 'bikePilot':
      bikePilot = (bikePilot + 1) % 3
      render()
      say(who(bikePilot))
      break
    case 'pinBus':
      if (screen === 'result' && lastRace?.dock && pinBus()) {
        session = 'field'
        fromBus = false
        go('world', script['dock-way'][lang])
      }
      break
    case 'fighter':
      fighter = (fighter + 1) % 3
      render()
      say(who(fighter))
      break
    case 'gym':
      practice()
      break
    case 'drillBack':
    case 'drillNext':
      game?.dojo?.shift(act === 'drillBack' ? -1 : 1)
      clearKeys()
      practiceNotice(true)
      break
    case 'leaveGym':
      go('arcade', t(...translations('menu-arcade')))
      break
    case 'relay':
      if (online()) wire.send({ kind: 'mode', mode: selected, team: !team(), breakwater: drivingCoast() })
      else {
        if (selected === 'surge') redLine = !redLine
        else pair = !pair
        render()
        say($('.team-pick').innerText + '. ' + subtitle())
      }
      break
    case 'course':
      if (drivingCoast()) tideTrial = !tideTrial
      else clubTrack = !clubTrack
      render()
      say($('.club-switch').innerText)
      break
    case 'count':
      if (players !== i) show.reset()
      players = i
      render()
      say(t(...translations('control-players')) + ' ' + players)
      break
    case 'mode':
      selected = modes[i]
      render()
      say(track()[0][lang] + '. ' + subtitle())
      break
    case 'launch':
      launch()
      break
    case 'dial':
      dial = [7, 0, 1]
      go('dial')
      break
    case 'plus':
    case 'minus':
      dial[i] = (dial[i] + (act === 'plus' ? 1 : 9)) % 10
      render()
      if (solved) fx('coin')
      say(solved ? $('[data-voice]').innerText : dial.join(' '))
      break
    case 'tuned':
      if (solved && tape.unlocked <= tape.chapter) {
        tape.unlocked = tape.chapter + 1
        tape.cash += 50
        save()
        const signal = line(...translations('control-signal'))
        const tuned = () => go('story', signal[lang])
        if (tape.chapter === 0) passage(portScene('dial', signal), tuned)
        else tuned()
      }
      break
    case 'collar':
      session = 'field'
      go('world')
      portAction('catlog', '')
      break
    case 'quest':
    case 'clue':
      clue()
      go('quest')
      break
    case 'inspect':
      inspect(i)
      go('quest')
      break
    case 'people':
      go('people')
      break
    case 'date':
      contact = i
      reply = undefined
      go('date')
      break
    case 'trail':
    case 'walk':
      if (session === 'field') {
        const message = act === 'trail' ? followTrace(i) : walkWith(i)
        if (message) go('world', message)
      }
      break
    case 'replayDate':
      if (screen === 'date') {
        meeting.replay()
        say($('.encounter [data-voice]').innerText)
      }
      break
    case 'stay': {
      if (screen !== 'date') return
      const response = stay(contact, reply)
      if (!response) return
      reply = response
      save()
      go('date')
      break
    }
    case 'ask': {
      if (screen !== 'date' || session !== 'field' || reply || i !== contact) return
      const response = askDate(i)
      if (!response) return
      answerChime(contact)
      reply = response
      save()
      go('date')
      break
    }
    case 'talk':
      reply = undefined
      go('date')
      break
    case 'place':
    case 'answer':
    case 'gift': {
      const v = tape.relations[contact]
      if (
        screen !== 'date' ||
        reply ||
        tape.sleeve.scenes[contact].cut ||
        v !== ['place', 'answer', 'gift'].indexOf(act) ||
        (act === 'gift' && tape.cash < 50)
      )
        return
      if (act === 'place' && i !== contact % 3) {
        reply = nights[contact].place
        tape.sleeve.scenes[contact].slight |= 1
        save()
      } else if (act === 'answer' && i !== 0) {
        reply = nights[contact].stumble
        tape.sleeve.scenes[contact].slight |= 2
        save()
      } else {
        if (act === 'gift') tape.cash -= 50
        tape.relations[contact]++
        tape.xp += 25
        answerChime(contact)
        save()
      }
      go('date')
      break
    }
    case 'mods':
      go('mods')
      break
    case 'todiner':
      if (screen === 'mods' && session === 'field' && pinDiner()) go('world', script['run-orders'])
      break
    case 'kit':
      kitAction(i, render)
      break
    case 'hero':
      tape.hero = i
      syncArcadeHero()
      save()
      render()
      say(who(i))
      break
    case 'buy': {
      const price = (tape.gear[i] + 1) * 100
      if (tape.gear[i] < 3 && price <= tape.cash) {
        tape.gear[i]++
        tape.cash -= price
        fx('coin')
        save()
        render()
        say(upgradeReceipt(i, tape.gear[i], tape.cash, lang))
      }
      break
    }
    case 'end':
      go('end')
      break
    case 'ending':
      if (i !== 2 || crewCount() >= 2 || tape.homeTape) {
        if (i === 2) tape.homeTape = true
        tape.ending = i
        save()
        go('end')
      }
      break
    case 'choose':
      tape.ending = -1
      save()
      go('end')
      break
    case 'again':
      tape.ending = -1
      tape.chapter = 0
      tape.unlocked = 0
      tape.attempts = 0
      save()
      go('story')
      break
  }
}
let stereo: ReturnType<typeof studioPanel> | undefined
function hideStereo() {
  if (!stereo) return
  stereo.dispose()
  stereo = undefined
  releaseMenu()
  $('#player').hidden = true
  clearKeys()
  if (screen === 'world') resetInput()
  if (screen === 'prologue' && !document.hidden) opening.resume()
}
function showStereo() {
  if (screen === 'world') resetInput()
  if (screen === 'prologue') opening.suspend()
  if (!online()) feed.quiet()
  clearKeys()
  film.suspend()
  bout.suspend()
  const host = $('#player')
  host.dataset.online = String(online() && inGame())
  host.hidden = false
  stereo = studioPanel(
    host,
    controlsForStudio(hideStereo, () => action($('[data-action=mute]')))
  )
  publish()
}
bindScenes(
  (language) => {
    if (language) render()
    else bar()
  },
  mainMenu
)
shell.addEventListener('click', (event) => {
  if (playingScene() || prompt) return
  const el = (event.target as Element).closest<HTMLElement>('[data-action]')
  if (el) action(el)
})
shell.addEventListener('input', (event) => {
  const input = event.target as HTMLInputElement
  if (bout.active && input.id === 'rv-find') bout.scrub(input.valueAsNumber)
  if (film.active && input.id === 'vhs-seek') film.scrub(input.valueAsNumber)
  if (input.id === 'code')
    input.value = code = input.value
      .toUpperCase()
      .replace(/[^A-Z2-9]/g, '')
      .slice(0, 5)
})
window.addEventListener('keydown', (e) => {
  if (stereo || prompt) return
  if (
    screen === 'arcade' &&
    show.local !== undefined &&
    !e.ctrlKey &&
    !e.altKey &&
    !e.metaKey &&
    !e.repeat &&
    !(e.target as Element).matches?.('select,input')
  ) {
    const dj = show.local % players
    const code = [
      ['ArrowLeft', 'ArrowRight', 'KeyZ', 'KeyX'],
      ['KeyA', 'KeyD', 'KeyF', 'KeyG'],
      ['KeyJ', 'KeyL', 'KeyO', 'KeyP'],
    ][dj].indexOf(e.code)
    if (code >= 0) {
      const action =
        code === 2
          ? 'launch'
          : code === 3
          ? 'relay'
          : 'mode' + ((modes.indexOf(selected) + (code === 1 ? 1 : -1) + modes.length) % modes.length)
      e.preventDefault()
      $('[data-action="' + action + '"]')?.click()
      return
    }
  }
  if (
    e.code === 'KeyN' &&
    !e.repeat &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.altKey &&
    !(e.target as Element).matches?.('input,textarea,select,[contenteditable]')
  ) {
    e.preventDefault()
    return $('[data-action=radio]')?.click()
  }
  if (
    screen === 'play' &&
    selected === 'drive' &&
    (e.code === 'KeyV' || e.code === 'KeyR') &&
    !e.repeat &&
    !e.altKey &&
    !e.ctrlKey &&
    !e.metaKey
  ) {
    const camera = $(e.code === 'KeyV' ? '[data-action=drivercam]' : '[data-action=splice]')
    if (camera && !camera.hidden) {
      e.preventDefault()
      camera.click()
    }
    return
  }
  if (bout.active) bout.key(e)
  if (e.code === 'Escape' && !e.repeat) back()
  if (e.code === 'Enter' && (e.target as HTMLElement)?.id === 'code') connect(code)
  if (screen === 'date' && !playingScene() && /^[1-9]$/.test(e.key) && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const choice = $<HTMLButtonElement>('.encounter [data-key="' + e.key + '"]')
    if (choice && !choice.disabled) {
      e.preventDefault()
      choice.click()
    }
  }
  if (screen === 'carriage') lounge.key(e)
  if (screen === 'home') frequency.key(e)
  if (screen === 'prologue') opening.key(e)
})
bindControls(() => !stereo && !prompt && (inGame() || bout.live), publish)
// A return from another app can require a new user gesture on iPad.
// Include canvas taps and keyboard input without starting a muted session.
for (const event of ['touchend', 'click', 'keydown']) {
  window.addEventListener(event, () => sound.recover(true), { capture: true, passive: true })
}
window.addEventListener('focus', () => sound.recover())
window.addEventListener('blur', () => {
  clearKeys()
  publish()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    suspendScene()
    single.stop()
    hideStereo()
    feed.quiet()
    if (screen === 'prologue') opening.suspend()
    lounge.suspend()
    film.suspend()
    bout.suspend()
    if (inGame() && !online() && !playingScene()) pause()
    clearKeys()
    publish()
    hush()
    sound.suspend()
  } else {
    bar()
    sound.recover()
    resumeScene()
    if (screen === 'prologue' && !stereo) opening.resume()
  }
})
window.addEventListener('pagehide', (event) => {
  prompt?.close()
  suspendScene()
  single.stop()
  hideStereo()
  frequency.close()
  if (screen === 'prologue') opening.suspend()
  lounge.dispose()
  feed.close()
  film.stop()
  bout.close()
  checkpoint()
  clearKeys()
  if (event.persisted) {
    hush()
    sound.suspend()
  } else stop()
  wire.close()
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    if (replacedSave()) return location.reload()
    sound.recover()
    if (session === 'net') go('online')
    else render()
  }
})
window.addEventListener('storage', (event) => {
  if (event.key === resetMarker && screen === 'home' && replacedSave()) location.reload()
})
if (code) screen = 'online'
render()
requestAnimationFrame(frame)
