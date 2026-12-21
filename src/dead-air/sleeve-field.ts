import { translations } from './voice-lines'
import { underGlass } from './sleeve-details'
import { tape, save } from './profile'
import { contacts } from './story'
import { ticketSong, ticketTitle, takes } from './ticket-audio'
import { type Tide } from './tide'
import { nights } from './sleeve-stories'
import { listens, approachSound, available } from './sleeve-locations'
import { canCall, recordField } from './sleeve'
import { call, fits, waitTime, greeting } from './sleeve-call'
import { btn, icon, portrait, t, lang, fx, say, sound } from './ui'
import { fieldNote, Disc } from './sleeve-audio'
import { drumKit } from './synth'

const s = tape.sleeve
const has = (i: number) => s.found & (1 << i)
let current = -1
let kit: ReturnType<typeof drumKit> | undefined
let context: BaseAudioContext | undefined
export function sample(index: number) {
  const node = sound.output
  if (node && listens[index])
    try {
      if (node.context !== context || !kit) {
        kit = drumKit(node.context)
        context = node.context
      }
      fieldNote(node, kit, index, node.context.currentTime + 0.008)
    } catch {
      /* The visual label always remains available. */
    }
}
export function nearestSong(g: Tide) {
  const i = approachSound(g, s)
  return i >= 0 ? '♫　' + listens[i].name[lang] : ''
}
export function findSong(g: Tide) {
  const i = approachSound(g, s)
  if (i < 0 || !recordField(s, i)) return false
  current = i
  if (g.p.course === 10 + i) g.p.course = 0
  tape.xp += 25
  save()
  sample(current)
  return true
}
export function repeatSong() {
  if (current >= 0) {
    sample(current)
    say(listens[current].name[lang])
  }
}
export function objectCard() {
  const id = Math.floor(current / 2),
    spot = listens[current]
  if (!spot) return ''
  return `<article class="record-card">
    <small>89.9 / 0${id + 1}${current % 2 ? 'B' : 'A'}　+25 XP</small>
    <h2>${spot.name[lang]}</h2>
    <div>${portrait(id)}<p data-voice>${nights[id].voice[current % 2][lang]}</p></div>
    <p>${t(
      'Запись добавлена в микшер вагона 07.',
      'Aufnahme im Mixer von Wagen 07.',
      'Recording added to the mixer in Car 07.'
    )}</p>
    ${btn('sample', icon('disc') + t('Прослушать', 'Anhören', 'Listen'))}
    ${btn('carriage' + id, t(...translations('menu-car')) + ' · ' + contacts[id][0][lang], 'hot')}
    ${btn('closeport', t('Остаться на улице', 'Hierbleiben', 'Stay outside'))}
   </article>`
}
export function planSound(g: Tide, i: number) {
  if (!available(g) || !listens[i] || has(i)) return false
  g.p.course = i + 10
  g.p.radio.on = false
  return true
}
export function helpCrew(g: Tide) {
  const id = s.selected
  if (id < 0) return
  if (call(g, s)) {
    save()
    g.inform({ message: underGlass[id]?.[s.scenes[id].memory - 1]?.radio ?? greeting[id], fx: 'boost' })
  } else {
    fx('select')
    const n = waitTime(g, s)
    say(n > 0 ? t(...translations('lounge-wait')) + ' ' + n : nights[id].help[lang])
  }
}
export function crewMap(g: Tide) {
  const id = s.selected
  const num = listens.filter((_, i) => has(i)).length
  const info = id >= 0 && canCall(s.scenes[id]) ? nights[id] : undefined
  const wait = waitTime(g, s)
  return `<div class="record-map">
  ${
    info
      ? btn(
          'crewcall',
          'Y · ' + contacts[id][0][lang] + (wait > 0 ? ' · ' + wait + ' s' : '') + '　' + info.help[lang],
          'pr-wave-log',
          wait > 0 || !fits(g, id) ? 'disabled' : ''
        )
      : ''
  }
  ${btn('crate', icon('cassette') + t(...translations('menu-car')) + '　' + num + '/12', 'pr-wave-log')}
  ${
    g.p.course >= 10 && g.p.course < 22
      ? btn('untrack', t('Убрать маршрут к звуку', 'Tonroute löschen', 'Clear sound route'))
      : ''
  }
  ${tapeShelf()}</div>`
}

// The player can put a saved score on the bike deck. Its synth shares
// the game master. Scanning, combat and an external station take priority.
const deck = new Disc()
let playing = -1
export const stopScore = () => {
  playing = -1
  deck.stop()
}
function score(id: number) {
  if (id === 6 && tape.ticket43) return ticketSong(tape.ticket43)
  const q = s.scenes[id]
  return q?.mix ? { id, bpm: q.bpm, pattern: q.pattern } : undefined
}
const songName = (id: number) =>
  id === 6 ? ticketTitle[lang] + ' · ' + takes[tape.ticket43 - 1][lang] : nights[id].name[lang]
export function switchScore(id: number) {
  if (!score(id)) return
  const resume = playing !== id
  stopScore()
  if (resume) {
    playing = id
  }
  say((resume ? t(...translations('lounge-tape')) : t(...translations('lounge-stop'))) + ' · ' + songName(id))
}
export function tapeTrack(g: Tide) {
  const q = score(playing)
  const output = sound.musicOutput
  if (
    !q ||
    !output ||
    g.battle.active ||
    g.battle.outcome ||
    (g.loft?.roof === 3 && g.p.loft.quests === 15) ||
    g.p.radio.on ||
    document.hidden
  ) {
    if (deck.playing) deck.stop()
    return false
  }
  if (!deck.playing) deck.run(q, output)
  return deck.playing
}
function tapeShelf() {
  const songs = Array.from({ length: 7 }, (_, id) =>
    !score(id)
      ? ''
      : btn(
          'trackscore' + id,
          icon(playing === id ? 'pause' : 'play') + songName(id),
          playing === id ? 'chosen' : '',
          'aria-pressed="' + (playing === id) + '"'
        )
  ).join('')
  return songs
    ? `<div class="record-shelf"><strong>${t('Твои кассеты', 'Deine Tapes', 'Your tapes')}</strong>${songs}</div>`
    : ''
}
