import { BusDeck } from './dock-deck'
import { songAt } from './courier-sound'
import { runs, titles } from './courier-copy'
import { courierLine, departure, onDispatch, parcelHUD, speakingOrder } from './courier-ui'
import { printFare } from './cab-print'
import {
  afterChoice,
  aftermathAt,
  collectAndReturn,
  echoFound,
  pinEcho,
  residentNear,
  setAfterglow,
} from './cab-aftermath'
import {
  arrival,
  fareWarm,
  homeResponse,
  meeting,
  passenger,
  pinResponse,
  reach,
  rideAnnouncement,
  welcome,
} from './cab-meeting'
import { playPicture } from './cab-picture'
import { LastRide } from './last-ride'
import { chapterLabel, marker, pages, slate, taskHint } from './port-chapter'
import {
  actIndex,
  canRoute,
  departureLead,
  followLead,
  invite,
  investigation,
  leads,
  onAir,
  readyForSeat,
  signalBase,
} from './port-script'
import { script } from './voice-lines'
import { prepareDialogue, pendingLine, timeLeft } from './voice-track'
import { speaking } from './scene-line'
import {
  clearMouse,
  replayMouse,
  catPortrait,
  portraitLink,
  catFrame,
  catMenu,
  catMarkup,
  catNearby,
  catPage,
  catStart,
  catTick,
  claim,
  nextDoor,
  remote,
  unlink,
} from './ginger-link'
import { portTouch } from './port-touch'
import { mouseButton } from './port-mouse'
import { pickRoof } from './loft-chart'
import { gameButtons } from './controls'
import { airMap, loftLink, loftStatus, postCard, postLog, skyPlan } from './loft-ui'
import { post, routeHints, type Receipt } from './loft-mail'
import { launch, roofs } from './loft-plan'
import { residentAt } from './loft-wing'
import './loft.css'
import {
  switchScore,
  tapeTrack,
  stopScore,
  nearestSong,
  findSong,
  objectCard,
  crewMap,
  helpCrew,
  planSound,
  repeatSong,
} from './sleeve-field'
import { available } from './sleeve-locations'
import { kitUpdate, kitHud } from './kit-ui'
import { arrived, berth } from './port-reunion'
import { localList } from './street-overlay'
import { PassingTalk } from './street-rumours'
import { StreetTalk } from './street-talk'
import { people } from './street-voices'
import { fieldMusic, duck, hush, cancelLine } from './ui'
import { endMix } from './port-impact'
import { buoy } from './port-leap'
import {
  actuate,
  resetAction,
  attachMoves,
  autoLook,
  shortcuts,
  fieldLabel,
  fieldBook,
  streetStatus,
  strikeInput,
} from './port-strike'
import './port-strike.css'
import { memoryPhoto } from './port-machine'
import { pressDesk, leaveDesk } from './port-airwaves-ui'
import { changeRoom, labels, furniture } from './port-indoors'
import { propsFor } from './port-theatre'
import { isRoomId } from './room-plan'
import { floorGuide, roomObjective } from './port-room-map'
import { readout, dial, handBook, recPanel } from './port-receiver'
import { listen, radioToggle, tune, radioObjective, selectSignal } from './port-probe'
import type { Take } from './port-stage'
import { inviteWalk, rendezvous, WalkScene } from './port-walks'
import { walkLine, walkRiff } from './walk-phrase'
import { askQuestion, questionFor } from './date-question'
import { contacts, line } from './story'
import { portScene, rollCall, roomShots } from './cut-list'
import { dissolve, passage, playingScene } from './cut-player'
import { passengers } from './port-passengers'
import { beat, advanceGrate, nearGrate, tapGrate, undertow, grates } from './undertow'
import { afterValve, pointToTicketOffice, tapeNotes, grateControl, surfaceAnswer } from './underpass-log'
import { primePassage } from './underpass-audio'
import { turn as turnToValve } from './port'
import { strikeSign, thirdKnock, callSign, stopSign, passengerPage, allCalls } from './port-signals'
import { callFrom, eventFor, receiveCall } from './port-stories'
import { canStun, patrolTip } from './port-patrol-hud'
import { streetAudio } from './port-audio'
import { callBits, dispatch, drops, lineAt, board, complete, exchange, stops, canBoard, tapeAt } from './cab-lines'
import { ridePanel, signature, switchboard } from './cab-ui'
import { cabSound, endCabSound, meetingSound } from './cab-audio'
import { waterTip, subwayLabel } from './port-underground'
import './world.css'
import './port-story.css'
import { $, activate, btn, fx, lang, say, t, portrait, sound } from './ui'
import { tape, save } from './profile'
import { dist, district, names, sites, clamp, tone, pt } from './port'
import { stations } from './port'
import { bit, cells, hour, PORT_SAVE, readPort, rescued, Tide, type Notice } from './tide'
import {
  atSite,
  bikeLabel,
  briefing,
  guideBook,
  closeLabel,
  directory,
  finalMix,
  heroLabel,
  mapLabel,
  savedLabel,
  stats,
  walkLabel,
  echoCount,
} from './port-radio'
import { directions, destination, routeDistance } from './port-path'
import { darkroom, photoName, help as photoHelp, photoLink } from './port-photo'
import { chart, glass, mapTitle, type View } from './port-hud'
import type { Mode } from './engine'

export type Exit =
  | 'pitlane'
  | 'midnight'
  | 'lost'
  | 'carriage'
  | 'crate'
  | 'mods'
  | 'people'
  | 'archive'
  | 'date'
  | 'home'
  | Mode
let receipt: Receipt
let gesture = 0
let taxiTime = 0,
  picked = 0,
  operator = -1
type Page =
  | 'payphone'
  | 'cabride'
  | 'meetfare'
  | 'photo'
  | 'tail'
  | 'post'
  | 'postlog'
  | 'sound'
  | 'field'
  | 'inspect'
  | 'manual'
  | 'map'
  | 'neighbour'
  | 'rider'
  | 'inbox'
  | 'rules'
  | 'guide'
  | 'pages'
  | 'intercom'
  | 'ridehome'
  | 'talk'
  | 'walktrace'
  | 'broadcast'
  | ''
const windowRide = new LastRide()
const intercom = new BusDeck()
let dossier = -1
let presented = -1
function presentAct() {
  const node = $('#ws-slate')
  if (scene || !ready || !node || presented === actIndex(p) || playingScene()) return
  const title = slate(game)
  if (!title) return
  presented = actIndex(p)
  node.innerHTML = title
  node.onanimationend = () => node.replaceChildren()
}
let enabled = false,
  ready = false,
  loading = false
let view: View, canvas: HTMLCanvasElement
let camera: ReturnType<typeof darkroom> | undefined
let take: Take | undefined
let walk: WalkScene | undefined
let riderLine = ''
let scene: Page = '',
  near = -1,
  site = -1,
  pitch = 0
let notice: Notice | undefined,
  expires = 0
let regroup = -1,
  savedAt = 0,
  display = 0
let rider = 0,
  reply = -1,
  from: Page = 'talk'
let transmission: ReturnType<typeof eventFor>,
  answerAt = 0,
  nextCue = 0,
  shown = 0,
  previousFrame = 0
function logLight() {
  const b = $('[data-port=guide]')
  const unread = !!(p.inbox & ~p.heard)
  if (b.dataset.log === lang + Number(unread)) return
  b.dataset.log = lang + Number(unread)
  b.classList.toggle('pr-unheard', unread)
  b.setAttribute('aria-label', guide() + (unread ? t('. Новый звонок', '. Neuer Anruf', '. New call') : ''))
}
function ack(id: number) {
  if (!(p.inbox & (1 << id))) return
  p.heard |= 1 << id
  logLight()
  checkpoint()
}
const gossip = new PassingTalk()
function air() {
  const box = $('#pr-air')
  const now = p.clock
  const delta = Math.min(0.18, Math.max(0, now - previousFrame))
  previousFrame = now
  logLight()
  if (onDispatch(game)) {
    gossip.reset()
    answerAt = 0
    box.hidden = true
    return
  }
  // Nika can call while we are still at the bus. A player who left the
  // route or started another conversation owns the channel immediately.
  if (answerAt) {
    if (
      !canRoute(game) ||
      scene ||
      p.ride ||
      p.radio.on ||
      p.course ||
      p.saved !== 1 ||
      p.target !== 7 ||
      p.radio.vera ||
      investigation(p)?.site !== 7 ||
      now >= answerAt + 6.5
    )
      answerAt = 0
    else if (now >= answerAt && ready && !speaking('cue-lada', now - answerAt + 6) && expires <= now) {
      gossip.reset()
      box.hidden = false
      if (box.dataset.cue !== 'nika-answer' + lang) {
        box.dataset.cue = 'nika-answer' + lang
        const words = script['nika-answer'][lang]
        box.innerHTML =
          portrait(5) + '<div><small>' + contacts[5][0][lang] + '　/　89.9</small><span>' + words + '</span></div>'
        say(words, 0, { channel: 'phone' })
      }
      return
    }
  }
  const obstructed = !!(
    scene ||
    p.out >= 0 ||
    !ready ||
    p.room ||
    game.battle.active ||
    game.battle.outcome ||
    game.loft.active ||
    game.leap.elevated ||
    (!p.below && buoy(p) >= 0) ||
    (!p.below && p.radio.on) ||
    things.nearby() ||
    undertow(game).index >= 0 ||
    !!surfaceAnswer(game) ||
    expires > now ||
    near >= 0 ||
    game.flash > 0 ||
    p.train >= 0 ||
    (game.inWater && game.swell > 0.58) ||
    (!p.below && !!game.patrol.lead)
  )
  if (obstructed) {
    gossip.reset()
    box.hidden = true
    return
  }
  // The carrier remains in the log after a hand-off, changing floors
  // or accepting another job. Never resume stale directions in a new room.
  if (
    transmission &&
    ((transmission.id === 30 && (p.ride || p.entered & 1 || p.out >= 0 || p.escort >= 0 || p.job >= 0 || p.saved)) ||
      now > nextCue ||
      transmission.id < 7 !== p.below)
  )
    transmission = undefined
  // A slow first download may still be pending when the first call is
  // due. Keep both the captions and the call on the same side of the ID.
  if (!transmission && !p.inbox && speaking('check', now)) return
  if (!transmission && now >= nextCue && (now > 1.3 || p.inbox)) {
    const cue = eventFor(game)
    nextCue = now + (cue ? 19 : 0.6)
    if (cue) {
      transmission = cue
      receiveCall(game, cue)
      shown = 0
      box.dataset.cue = ''
      const atGrate = cue.id === 30 && now < 2.45
      if (cue.id === 30 && !atGrate) callSign(0)
      say(cue.line[lang], atGrate ? 1.48 : cue.id === 30 ? 0.78 : 0)
      logLight()
      checkpoint()
    }
  }
  const cue = transmission
  if (!cue) {
    box.hidden = !gossip.listen(game, box, delta)
    return
  }
  gossip.reset()
  const dwell = Math.min(12, 3.8 + cue.line[lang].length / 17)
  if (!box.hidden && box.dataset.cue === cue.id + lang) shown += delta
  const playing = pendingLine(cue.line.id) || timeLeft(cue.line.id) > 0
  if (shown >= dwell && (!playing || shown >= 16)) {
    ack(cue.id)
    transmission = undefined
    box.hidden = true
    return
  }
  box.hidden = false
  if (box.dataset.cue !== cue.id + lang) {
    shown = 0
    box.dataset.cue = cue.id + lang
    box.innerHTML =
      portrait(cue.person) +
      '<div><small>' +
      contacts[cue.person][0][lang] +
      '　/　89.9</small><span>' +
      cue.line[lang] +
      '</span></div>'
  }
}
const pressed = new Set<string>()
let thumbs: ReturnType<typeof portTouch> | undefined
let padButtons = 0
let padMoving = false
const game = new Tide(readPort(), tape, (n) => {
  if (courierLine(game, n.message)) {
    fx(n.fx)
    expires = 0
    if (game.p.job < 0 || game.p.moves > 0) say(n.message[lang], 0, { channel: 'phone' })
    return
  }
  notice = n
  expires = game.p.clock + (n.message === script['cue-lada'] ? 5.9 : n.message === script['lada-lead'] ? 4.6 : 3.45)
  fx(n.fx)
  if (!speakingOrder(game)) say(n.message[lang])
})
const p = game.p
// Keep the driver's instructions readable after the modal disappears,
// even with speech off. A patrol warning can still take precedence.
function streetReply(line: Notice['message'], phone = false) {
  notice = { message: line, fx: 'select' }
  expires = p.clock + 5
  refresh()
  say(line[lang], 0, phone ? { channel: 'phone' } : undefined)
}
// A replay is a memory. Never replace a live escort or a player's waypoint.
export function firstArrival() {
  return (
    !p.visitedPort &&
    !p.clock &&
    !p.entered &&
    !p.room &&
    !p.inbox &&
    !p.below &&
    !p.ride &&
    !p.saved &&
    !p.known &&
    !p.course &&
    p.target === 0 &&
    p.job < 0 &&
    p.escort < 0 &&
    p.out < 0
  )
}
export const portStatus = () => ({
  district: p.room ? sites[p.room].name[lang] : p.below ? subwayLabel() : names[district(p)][lang],
  clock: p.clock,
  victory: p.victory,
  ferries: p.ferries,
  radio: p.radio,
  saved: rescued(p),
})
const things = propsFor(game)
const speaker = new StreetTalk(game)
let leave: (exit: Exit, i?: number) => void
export function fitBike(tune: number, gold: boolean) {
  game.tune = tune
  game.gold = gold
}
export function checkpoint() {
  if (!enabled) return
  try {
    localStorage.setItem(PORT_SAVE, JSON.stringify(game.battleCheckpoint()))
  } catch {
    /* Session lives in memory */
  }
  save()
  savedAt = p.clock
}
export function quitPort() {
  walk?.dispose()
  walk = undefined
  things.reel.unmount()
  endCabSound()
  cancelLine()
  stopSign()
  if (scene === 'ridehome') {
    windowRide.close()
    scene = ''
  }
  if (scene === 'broadcast') {
    leaveDesk()
    scene = ''
  }
  if (camera) {
    view?.finishPortrait()
    camera = undefined
    scene = ''
  }
  clearMouse()
  catPortrait(game, false)
  unlink()
  stopScore()
  checkpoint()
  enabled = false
  take = undefined
  resetInput()
  thumbs?.mouse.dispose()
  thumbs = undefined
  streetAudio(undefined)
}
export const meetStatus = () => ({
  walk: p.memories,
  answers: p.answers,
  riffs: contacts.map((_, id) => walkRiff(p, id)),
  vera: p.berth,
  available: available(game),
})
export function locateRecord(i: number) {
  if (!planSound(game, i)) return false
  game.visiting = -1
  scene = ''
  try {
    localStorage.setItem(PORT_SAVE, JSON.stringify(p))
  } catch {}
  return true
}
export const partner = () => game.p.out
export const dateQuestion = (id: number) => questionFor(game, id)
export function askDate(id: number) {
  const question = askQuestion(game, id)
  if (question?.source === 'call') {
    // The city is unmounted here. A reply counts as reading just this call.
    if (transmission?.id === question.call) transmission = undefined
    saveFares()
  }
  return question?.response
}
export const strollLabel = (id: number) => inviteWalk(game, id)
export const walkWith = (id: number) => (game.stroll(id) ? walkLine(id, 'go')[lang] : '')
export const followTrace = (id: number) => game.followTrace(id)?.[lang]
export function canPinCall(i: number) {
  return (
    Number.isInteger(i) &&
    i >= 0 &&
    i < stops.length &&
    !!tapeAt(p, i) &&
    !complete(p, i) &&
    canBoard(game) &&
    canRoute(game) &&
    !p.course &&
    game.visiting < 0
  )
}
export function canPinBus() {
  return tape.dockLights === 7 && canRoute(game) && !p.course && game.visiting < 0 && !p.radio.on
}
export function pinBus() {
  if (!canPinBus()) return false
  p.target = 3
  notice = { message: script['dock-way'], fx: 'select' }
  expires = p.clock + 5.6
  scene = ''
  saveFares()
  return true
}
export function canPinDiner() {
  return canRoute(game) && !p.course && game.visiting < 0 && !p.radio.on && game.nearest() !== 9
}
export function pinDiner() {
  if (!canPinDiner()) return false
  p.target = 9
  notice = { message: script['run-orders'], fx: 'select' }
  expires = p.clock + 5.6
  scene = ''
  saveFares()
  return true
}
export function pinCall(i: number) {
  if (!canPinCall(i)) return
  p.target = stops[i]
  saveFares()
  return sites[p.target].name
}
export function rememberRoute(mode: Mode, mask: number) {
  const prior = p.dispatch
  p.dispatch |= callBits(mode, mask)
  if (prior !== p.dispatch) saveFares()
}
function saveFares() {
  try {
    localStorage.setItem(PORT_SAVE, JSON.stringify(game.leap.saved(p)))
  } catch {}
}
export const harbour = () => p
export function damRecord(best = 0, light = false) {
  const next = light ? Math.max(p.rangeLights, 1) : p.rangeLights
  if (next === p.rangeLights && best <= p.damBest) return
  p.rangeLights = next
  if (next) p.known |= 1 << 15
  p.damBest = Math.max(p.damBest, best)
  try {
    localStorage.setItem(PORT_SAVE, JSON.stringify(game.leap.saved(p)))
  } catch {}
}
export function clearToSignal() {
  return (
    p.rangeLights === 1 &&
    !p.room &&
    !p.below &&
    !game.loft.active &&
    p.out < 0 &&
    p.escort < 0 &&
    p.train < 0 &&
    p.job < 0 &&
    !game.battle.active
  )
}
export function markBeacon() {
  if (!clearToSignal()) return
  p.course = 0
  p.target = 15
  game.visiting = -1
}
export function rememberHand() {
  if (p.lifted) return
  p.lifted = true
  try {
    localStorage.setItem(PORT_SAVE, JSON.stringify(game.leap.saved(p)))
  } catch {}
}
export function fieldWin() {
  if (site >= 0) {
    game.win(site)
    try {
      localStorage.setItem(PORT_SAVE, JSON.stringify(game.leap.saved(p)))
    } catch {}
  }
}
export function resetInput(preserveVelocity = !!camera, keepKeys = false) {
  if (!keepKeys) pressed.clear()
  padMoving = false
  resetAction(keepKeys)
  thumbs?.reset()
  if (!preserveVelocity && (!game.loft.active || game.loft.roof >= 0)) game.vx = game.vz = 0
}
export function releasePortMouse() {
  thumbs?.mouse.release()
}
function button(act: string, key: string, label: string, attrs = '') {
  return `<button type="button" class="pr-control" data-port="${act}" ${attrs}><kbd>${key}</kbd><span>${label}</span>${
    act === 'interact' ? '<i class="pr-meter" aria-hidden="true" hidden></i>' : ''
  }</button>`
}
const foot = () => t('Идти', 'Gehen', 'Move')
const guide = () => t('Журнал', 'Logbuch', 'Log')
const pulse = () => t('Импульс', 'Puls', 'Pulse')
const sprint = () => t('Рывок', 'Sprint', 'Sprint')
const mount = () =>
  p.out >= 0
    ? game.waiting
      ? t('Пойдём', 'Weiter', 'Come along')
      : t('Подожди', 'Warte', 'Wait')
    : p.escort < 0
      ? p.ride
        ? walkLabel()
        : bikeLabel()
      : game.waiting
        ? t('За мной', 'Folgen', 'Follow')
        : t('Стойте', 'Anhalten', 'Halt group')
const go = () => t('Исследуй порт', 'Hafen erkunden', 'Explore the port')
export function portMarkup() {
  return `<section id="port" aria-label="${go()}">
 <div id="pr-display"></div>
 <canvas id="pr-glass"></canvas><div id="pr-hit"></div>
 <div id="pr-loading">89.9 / ${t('Порт Аврора', 'Hafen Aurora', 'Port Aurora')}</div>
 <div class="pr-hud">
 ${mouseButton()}
 <div class="pr-head">
 <strong id="pr-district"></strong><small id="pr-clock"></small>
 <div id="pr-info"><span title="${savedLabel()}">
 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 21c0-10 16-10 16 0M3 9v6m-3-3h6"/></svg><b id="pr-relief"></b></span>
 <span title="${t(
   'Батареи',
   'Batterien',
   'Batteries'
 )}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M11 1h9l-6 8h6L7 24l3-11H4z"/></svg><b id="pr-stock"></b></span>
 <span title="${t(
   'Голоса',
   'Stimmen',
   'Voices'
 )}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M2 9v6m5-9v12m5-16v20m5-15v10m5-8v6"/></svg><b id="pr-sound"></b></span></div>
 <div class="pr-line"><i id="pr-life"></i></div><div class="pr-line pr-boost"><i id="pr-gas"></i></div>
 </div>
 <div id="ws-slate" aria-hidden="true"></div>
 <div class="pr-goal"><span class="ws-chapter"></span><button type="button" class="ws-press" data-port="pages" aria-labelledby="pr-hint" aria-describedby="pr-tip parcel"></button><span id="pr-next" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1 23 22 12 16 1 22Z"/></svg></span><div id="pr-hint"></div><div id="pr-tip"></div><div id="parcel" hidden></div></div>
 <button data-port="map" class="pr-radar" aria-label="${mapLabel()}"><canvas id="pr-mini" width="300" height="300"></canvas><span>M　 /　 ${mapLabel()}</span></button>
 <div id="parcel-say" role="status" hidden><b></b><span></span></div><div id="pr-air" role="status" hidden></div><div class="pr-alert" role="status"></div>
 ${recPanel()}
 <div class="pr-use" hidden>${button('interact', 'E', '')}${button('chat', 'U', '')}</div>
 <div id="pr-speed" hidden><div id="pr-reverse" role="status"></div><i id="pr-velocity"></i> <small>${t(
   'км/ч',
   'km/h',
   'km/h'
 )}</small></div>
 <div id="pr-stick" role="group" aria-label="${foot()}"><i></i></div>
 ${shortcuts()}
 ${kitHud()}
 <div class="pr-keys">
 ${button('guide', 'H', guide())}
 ${button('mount', 'B', mount())}
 ${button('sprint', 'Shift', sprint())}
 ${button('pulse', '␣', pulse())}
 </div>${catMarkup()}</div>
 <div id="pr-dialog" hidden></div></section>`
}
function message() {
  if (scene === 'neighbour') return speaker.name + '. ' + speaker.frame().words
  if (scene === 'photo') return photoName() + '. ' + photoHelp()
  if (remote) return t('Рыжий · поймай трёх мышей', 'Kater · Fang drei Mäuse', 'Ginger · Catch three mice')
  if (scene === 'map') return p.room ? sites[p.room].name[lang] : mapTitle(game)
  if (scene) return $('#pr-dialog [data-voice]')?.innerText || ''
  if (p.room) return sites[p.room].name[lang]
  return p.clock < 1.3 && !p.inbox ? script.check[lang] : mapTitle(game)
}
// Fetch short exchanges while approaching, before the player taps. Only
// warm the current stop and language. VoiceTrack coalesces duplicate loads.
function prepareStop(id: number) {
  if (p.below || !sound.speech) return
  if (id === 9 && p.job < 0) prepareDialogue(sound, lang, 'run-orders', ...runs.map((run) => run[0].id))
  const clips = fareWarm(game, id)
  if (clips.length) prepareDialogue(sound, lang, ...clips)
  const caller = lineAt(p, id)
  if (caller >= 0) {
    const row = exchange[caller]
    prepareDialogue(
      sound,
      lang,
      rideAnnouncement(stops[caller] === id ? drops[caller] : stops[caller]).id,
      row.question.id,
      row.home.id,
      row.hint.id,
      ...row.clues.filter((_, k) => bit(p.dispatch, k * 3 + caller)).map((v) => v.id)
    )
  }
  if (id >= 28 && id < 34) {
    const i = id - 28
    prepareDialogue(
      sound,
      lang,
      walkLine(i, 'here').id,
      walkLine(i, 'echo').id,
      walkLine(i, 'a').id,
      walkLine(i, 'b').id
    )
  } else if (p.room === 7)
    prepareDialogue(
      sound,
      lang,
      'windowroom',
      'fm-turn',
      'fm-how',
      'window',
      'reel-label',
      'reel-match',
      'cue-tape',
      'reel-tune',
      'reel-flip'
    )
  else if (id === 0 && !(p.saved & 1)) prepareDialogue(sound, lang, 'lada-gate', 'lada-lead')
  else if (id === 3) {
    prepareDialogue(sound, lang, 'bus')
    if (p.escort === 0 && !p.saved && !p.radio.vera) prepareDialogue(sound, lang, 'cue-lada', 'nika-answer')
  } else if (id === 7) prepareDialogue(sound, lang, 'studio-door', 'windowroom', 'fm-rescue')
}
export function mountPort(onExit: typeof leave) {
  enabled = true
  game.checkWalk()
  if (p.out >= 0) {
    transmission = undefined
    prepareDialogue(sound, lang, walkLine(p.out, 'wait').id, walkLine(p.out, 'follow').id)
  }
  answerAt = 0
  p.visitedPort = true
  if (!p.inbox && !p.room && !p.below) prepareDialogue(sound, lang, 'check', 'knock')
  primePassage(sound.output)
  prepareStop(game.nearest())
  riderLine = ''
  padButtons = 0
  try {
    const active = Array.from(navigator.getGamepads()).find(Boolean)
    if (active) padButtons = active.buttons.reduce((m, b, i) => (b.pressed ? m | (1 << i) : m), 0)
  } catch {
    // The browser may not expose controllers to this frame.
  }
  leave = onExit
  resetInput(!!camera, !!camera)
  const root = $('#port')
  attachMoves(root)
  thumbs?.mouse.dispose()
  thumbs = portTouch(
    root,
    game,
    () => enabled && ready && !scene && !game.battle.outcome && !playingScene(),
    () => !remote
  )
  const frequency = $<HTMLInputElement>('#pr-frequency')
  frequency.oninput = () => {
    if (scene || p.room || p.below || game.loft.active) return
    activate()
    tune(game, Number(frequency.value) - p.radio.freq)
    dial(game)
  }
  frequency.onchange = () => {
    say(readout(p.radio))
    checkpoint()
  }
  root.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-port]')
    if (el) {
      activate()
      command(el.dataset.port!, el.innerText)
    }
  })
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      game.trafficFree = undefined
      view?.dispose()
      view = undefined
      if (enabled) {
        $('#pr-display').replaceChildren()
        $('#port').dataset.view = 'map'
        if (scene === 'photo' || scene === 'map') modal(scene === 'map' ? 'map' : '', false)
      }
    })
    canvas.addEventListener('webglcontextrestored', () => {
      if (view || loading) return
      loading = true
      void import('./port-view')
        .then((m) => {
          view = m.createView(canvas)
          if (enabled && view) {
            $('#pr-display').replaceChildren(canvas)
            $('#port').dataset.view = '3d'
            repaint()
          }
        })
        .catch((e) => console.warn('Port Aurora 2D', e))
        .finally(() => {
          loading = false
        })
    })
  }
  function show() {
    if (!enabled) return
    if (camera) $('#port').classList.add('pr-exposure')
    $('#pr-display').replaceChildren(...(view ? [canvas] : []))
    $('#pr-loading').hidden = true
    $('#port').dataset.view = view ? '3d' : 'map'
    repaint()
    refresh()
    modal(scene, false)
    presentAct()
  }
  if (ready) show()
  else if (!loading) {
    loading = true
    void import('./port-view')
      .then((m) => {
        view = m.createView(canvas)
      })
      .catch((e) => {
        console.warn('Port Aurora 2D', e)
      })
      .finally(() => {
        ready = true
        loading = false
        show()
      })
  }
  return message()
}
function expressLinks() {
  const here = stations.find((i) => dist(sites[i], p) < 4)
  const link =
    tape.express && here !== undefined && available(game) && !game.patrol.threat
      ? `<div class="fastline">${stations
          .filter((i) => i !== here)
          .map((i) => btn('busride' + i, '07 · ' + sites[i].name[lang]))
          .join('')}</div>`
      : ''
  return (
    (tape.express
      ? `<small>${t(
          'Проездной · у выходов метро',
          'Fahrkarte · Metroausgänge',
          'Bus pass · metro exits'
        )}</small>${link}`
      : '') + btn('lastbus', '07　/　' + t('Последний рейс', 'Letzte Fahrt', 'Last service') + ' · 1–3P', 'coop')
  )
}
function mapHtml() {
  if (p.room) return floorGuide(game)
  if (game.loft.active) return airMap(game, view ? photoLink() : '')
  return `<div class="pr-atlas"><div class="pr-map">
 <h2 class="pic-head">${mapLabel()}　/　89.9 ${view ? photoLink() : ''}</h2>${stats(game)}
 <canvas id="pr-big" width="804" height="700"></canvas>
 ${marker(p)}
 <div class="pr-tabs">${btn('pguide', guide())}${btn('mods', heroLabel())}${btn(
    'people',
    t('Команда', 'Crew', 'Crew')
  )}</div>
 </div><div class="pr-sites"><h3 data-voice>${mapTitle(game)}</h3>
 ${
   p.out >= 0 || p.escort >= 0 || p.job >= 0 || p.train >= 0
     ? btn('pcancel', t('Прервать задание', 'Auftrag abbrechen', 'Abort job'))
     : ''
 }
 ${arrived(p) && (!p.berth || (p.berth === 1 && p.escort >= 0)) ? btn('path8', berth.name[lang], 'hot') : ''}
 ${expressLinks()}
 ${localList(game)}
 ${nextDoor()}
 ${crewMap(game)}
 ${btn('field', fieldLabel(), 'pr-wave-log')}
 ${!p.below ? loftLink(game) : ''}
 <button type="button" class="pr-wave-log" data-action="manual"><span>FM　89.9 <b>${
   radioObjective(p.radio)[lang]
 }</b></span></button>
 ${directory(game)}
 </div></div>`
}
function riderShot() {
  return !!view && from === 'talk' && site === rider && !bit(p.saved, rider)
}
function playRider(phrase?: string) {
  hush()
  stopSign()
  modal('rider', false)
  const words = phrase || message()
  const gap = reply >= 0 ? reply : rider
  if (take && view) {
    riderLine = words
    duck(0.72 + (gap + 1) * 0.5 + 0.34)
  } else {
    callSign(rider, gap)
    say(words, (gap + 1) * 0.5 + 0.34)
  }
}
function modal(next: Page, speak = true, after = 0) {
  if (walk && !next) dissolve()
  walk?.dispose()
  walk = undefined
  things.reel.unmount()
  gossip.reset()
  if (scene === 'ridehome' && next !== scene) windowRide.close()
  if (next !== 'broadcast' && (speak || next !== scene)) cancelLine()
  endCabSound()
  riderLine = ''
  if (scene === 'rider' && next !== 'rider') stopSign()
  if (next === 'photo' && (!view || p.room || remote)) return
  if (scene === 'broadcast' && next !== 'broadcast') leaveDesk()
  const prior = camera
  // Freeze motion at the shutter, including keys held before entry. Keys
  // pressed inside the camera only belong to the camera. Blur drops both.
  const freeze = !!prior || next === 'photo' || next === 'map' || (scene === 'map' && !next)
  if (scene === 'photo' && next !== 'photo') view?.finishPortrait()
  camera = undefined
  if (scene === 'tail') clearMouse()
  if (scene && !next && scene !== 'photo') game.patrol.resume()
  if (scene === 'neighbour' && next !== scene) speaker.close()
  scene = next
  const portrait = next === 'tail' && !!view
  catPortrait(game, portrait)
  $('#port').classList.toggle('gc-focus', portrait)
  resetInput(freeze, freeze)
  take = undefined
  $('#port').classList.remove('pr-take')
  if (scene) streetAudio(undefined)
  const el = $('#pr-dialog')
  el.hidden = !scene
  $('#port').classList.toggle('pr-paused', !!scene)
  if (next) $('#ws-slate')?.replaceChildren()
  $('#port').classList.toggle('pr-visit', scene === 'neighbour')
  $('#port').classList.toggle('tx-road', scene === 'cabride')
  $('#port').classList.toggle('pr-exposure', scene === 'photo')
  if (scene === 'photo' && view) {
    camera = darkroom(view, game, el, $('#pr-district').innerText, () => modal(''), prior?.state)
    camera.step()
    if (speak) say(message())
    return
  }
  el.innerHTML = scene
    ? `<div class="pr-sheet ${
        scene === 'map' ? 'wide' : ''
      }" role="dialog" aria-modal="true" aria-label="${go()}">${btn(
        'closeport',
        '×',
        'pr-close',
        'aria-label="' + closeLabel() + '"'
      )}${
        scene === 'payphone'
          ? switchboard(game, site, picked, operator)
          : scene === 'cabride'
          ? ridePanel(site)
          : scene === 'meetfare'
          ? meeting(game, site, gesture)
          : scene === 'neighbour'
          ? speaker.draw()
          : scene === 'tail'
          ? catMenu()
          : scene === 'post'
          ? postCard(game, receipt)
          : scene === 'postlog'
          ? postLog(game)
          : scene === 'sound'
          ? objectCard()
          : scene === 'field'
          ? fieldBook(game)
          : scene === 'map'
          ? mapHtml()
          : scene === 'intercom'
          ? intercom.markup(tape)
          : scene === 'ridehome'
          ? windowRide.markup(p)
          : scene === 'pages'
          ? pages(game, dossier)
          : scene === 'manual'
          ? handBook(game)
          : scene === 'inspect'
          ? things.card()
          : scene === 'rider'
          ? passengerPage(game, rider, reply, riderShot())
          : scene === 'inbox'
          ? allCalls(game)
          : scene === 'rules'
          ? guideBook(game)
          : scene === 'talk'
          ? atSite(game, site)
          : scene === 'walktrace'
          ? rendezvous(game, site - 28, true)
          : scene === 'broadcast'
          ? finalMix(game)
          : briefing(game)
      }</div>`
    : ''
  if (scene === 'ridehome') windowRide.mount()
  if (scene === 'map') {
    const map = $<HTMLCanvasElement>('#pr-big')
    chart(map.getContext('2d')!, game, 'city')
    map.onclick = (e) => {
      if (p.room) return
      if (p.out >= 0 || p.job >= 0 || p.train >= 0) return
      const r = map.getBoundingClientRect(),
        size = p.below ? 128 : 202,
        at = pt(
          ((e.clientX - r.left) / r.width - 0.5) * size,
          (((e.clientY - r.top) / r.height - 0.5) * size * 700) / 804
        )
      if (game.loft.active) {
        const roof = pickRoof(at)
        if (roof) command('roof' + roof.id)
        return
      }
      const shaft = !p.below && launch.find((a) => dist(a, at) < 2.9)
      if (shaft && available(game)) return command('vent' + shaft.id)
      const i = sites.findIndex((s, i) => game.visible(i) && dist(s, at) < 6)
      if (i >= 0) command('way' + i)
    }
  }
  if (scene) {
    el.scrollTop = 0
    $('.pr-sheet').scrollTop = 0
  }
  if ($('#pr-dialog [data-script]')) {
    $('#port').classList.add('pr-take')
    take = things.script(site, scene === 'inspect')
    const walkCard = el.querySelector<HTMLElement>('[data-walk]')
    if (take && walkCard) {
      walk = new WalkScene(game, take, walkCard, scene === 'walktrace')
      el.querySelector('.pr-sheet')?.setAttribute('aria-label', sites[site].name[lang])
    }
    if (take && scene === 'meetfare') {
      const row = drops.indexOf(site)
      take.cab = row
      take.mood = gesture ? 'warm' : 'calm'
      take.answer = gesture || undefined
      const sheet = el.querySelector<HTMLElement>('.pr-sheet')!
      sheet.setAttribute('aria-label', passenger(row))
      const frame = el.getBoundingClientRect()
      take.bottom = clamp((frame.bottom - sheet.getBoundingClientRect().top) / Math.max(1, frame.height), 0.13, 0.58)
    }
    if (take && scene === 'neighbour') {
      speaker.shot(take)
      el.querySelector('.pr-sheet')?.setAttribute('aria-label', speaker.name)
    }
    if (take && scene === 'talk' && site === 0 && el.querySelector('[data-script="-3"]')) {
      take.rider = 0
      take.shot = 'close'
    }
    if (take && scene === 'rider') {
      take.rider = rider
      take.answer = reply >= 0 ? reply : rider
      take.shot = 'close'
    }
    if (take?.object === 'vera' && $('[data-script]').dataset.script === '-2') {
      const photo = document.createElement('img')
      photo.src = '/dead-air/art/reunion.webp'
      photo.className = 'pr-souvenir pr-harbour'
      photo.alt = t(
        'Ника и Вера обнимаются под красным зонтом.',
        'Nika und Vera umarmen sich unter dem roten Schirm.',
        'Nika and Vera embrace beneath the red umbrella.'
      )
      el.prepend(photo)
    }
    if (take?.object === 'picture' && !(p.keepsakes & 1)) el.prepend(memoryPhoto())
    if (take && (view || scene === 'meetfare')) repaint()
  }
  if (portraitLink && view) repaint()
  if (scene === 'payphone') playPicture()
  const listening = scene === 'inspect' && things.reel.mount(speak)
  if (speak && !listening)
    say(
      message(),
      scene === 'neighbour' ? speaker.delay : after,
      scene === 'payphone'
        ? { channel: operator === 3 ? 'clear' : 'phone' }
        : scene === 'talk' && site >= 14 && site <= 16
        ? { channel: 'phone' }
        : undefined
    )
  checkpoint()
}
function interact() {
  if (findSong(game)) {
    modal('sound')
    return
  }
  const prop = things.interact()
  if (prop === 'outside') {
    pitch = 0
    modal('', false)
    refresh()
    return
  }
  if (prop === 'inspect') {
    modal('inspect')
    return
  }
  const i = game.nearest()
  if (i < 0 && catNearby(game)) {
    catPage()
    modal('tail')
    return
  }
  if (i < 0 && nearGrate(game) >= 0) {
    const action = tapGrate(game)
    if (action === 'answer') {
      const at = undertow(game).at
      checkpoint()
      say(afterValve(p, at), 0.32)
    } else if (action === 'start') say(t('На свет.', 'Bei Licht.', 'Tap on the flash.'))
    else if (action === 'early') say(t('Чуть позже.', 'Etwas später.', 'A little later.'))
    refresh()
    return
  }
  if (i < 0 && undertow(game).ring >= 0 && undertow(game).ring < 0.65) return
  const trace = game.walkTrace()
  if (trace >= 0) {
    site = trace + 28
    dissolve()
    prepareDialogue(sound, lang, walkLine(trace, bit(p.answers, trace) ? 'post' : 'mail').id)
    modal('walktrace', false)
    if (p.target === site) p.target = game.goal()
    checkpoint()
    return
  }
  const row = i < 0 ? residentNear(game) : -1
  if (row >= 0) {
    site = drops[row]
    gesture = 0
    modal('meetfare')
    return
  }
  if (i < 0 && speaker.open()) {
    modal('neighbour')
    return
  }
  if (i < 0) {
    modal('map')
    return
  }
  site = i
  if (i >= 28 && game.canAnswer(i - 28)) dissolve()
  modal('talk')
}
export function portBack() {
  if (remote) {
    command('catend')
    return
  }
  if (scene) modal('')
  else if (p.room) command('outside')
  else leave('home')
}
export function portAction(raw: string, label: string) {
  if (!enabled) return false
  if (walk && (raw === 'phrase0' || raw === 'phrase1' || raw === 'walktape')) {
    walk.act(raw)
    checkpoint()
    return true
  }
  if (scene === 'inspect' && things.reel.active) {
    if (raw === 'reelleft' || raw === 'reelright') {
      things.reel.jog(raw === 'reelleft' ? -1 : 1)
      return true
    }
    if (raw === 'reeltune') {
      if (things.preset()) modal('inspect')
      return true
    }
  }
  if (/^cat(start[01]|listen[012]|gift[012]|log|jump|end)$/.test(raw)) {
    command(raw, label)
    return true
  }
  if (
    [
      'pages',
      'againline',
      'windowride',
      'tapglass',
      'afterglow',
      'underlisten',
      'undertrack',
      'backrider',
      'payphone',
      'cabride',
      'meetfare',
      'findecho',
      'bringecho',
      'logcalls',
      'howto',
      'film',
      'closeport',
      'postlog',
      'carrymail',
      'giveback',
      'beacon',
      'pay',
      'another',
      'sky',
      'crate',
      'crewcall',
      'lastbus',
      'untrack',
      'sample',
      'manual',
      'field',
      'outside',
      'inside',
      'trace',
      'rally',
      'stairs',
      'pcancel',
      'pguide',
      'lead',
      'drop',
      'supply',
      'keep',
      'contest',
      'rest',
      'pitlane',
      'midnight',
      'archive',
      'people',
      'mods',
    ].includes(raw) ||
    /^(intercom|pin|dossier|overhear|setfare|visitfare|station|lookfor|converse|rider|tapback|taplisten|lend|replayfm|vent|roof|pick|path|date|carriage|trackscore|busride|way|job|cast|train|memory)\d+$/.test(
      raw
    )
  ) {
    command(raw, label)
    return true
  }
  return false
}
// The last shelter and the first broadcast may come in either order.
// Use the unsolved lead before optional post-story activities.
function nextCall() {
  if (
    p.saved !== 7 ||
    p.ending < 0 ||
    p.course ||
    game.visiting >= 0 ||
    p.below ||
    p.train >= 0 ||
    p.out >= 0 ||
    p.escort >= 0 ||
    p.job >= 0 ||
    game.battle.active ||
    game.loft.active
  )
    return
  if (invite(p)) {
    p.target = 3
    p.radio.on = false
  } else if (!p.radio.vera) {
    const lead = investigation(p)
    if (lead && !p.room) followLead(game, lead)
    else if (lead && p.room) {
      // Leave the room through its door. The route appears on the street.
      p.radio.on = false
      if (lead.signal !== undefined) p.course = signalBase + lead.signal
      else if (lead.site !== undefined) p.target = lead.site
    }
  }
}
function safeArrival() {
  const count = rescued(p)
  if (onAir(p) && p.ending < 0 && canRoute(game) && !p.course) p.target = 7
  nextCall()
  const firstBus = p.saved === 1 && !(p.landing & 3) && !p.radio.vera
  if (firstBus && canRoute(game) && !p.course && game.visiting < 0 && investigation(p)?.site === 7) {
    p.target = 7
    answerAt = p.clock + 6
    nextCue = p.clock + 16
    transmission = undefined
    $('#pr-air').dataset.cue = ''
  }
  checkpoint()
  if (firstBus) {
    // The player can watch the actual queue or leave at any point.
    refresh()
    return
  }
  if (count === 42 || !(p.saved & (p.saved - 1))) {
    const shot = portScene(count === 42 ? 'everyone' : 'safe', rollCall(count))
    if (p.saved === 1 && !p.radio.vera) shot.voice = 'cue-lada'
    if (invite(p)) shot.voice = 'cue-last'
    passage(shot)
  }
}
// Check the committed state, never the button alone. A denied job, a
// missed train or a group still too far from the bus has no victory shot.
function command(raw: string, label = '') {
  if (playingScene()) return
  const room = p.room,
    below = p.below,
    job = p.job,
    saved = p.saved,
    train = p.train,
    bridge = game.bridge,
    radioBus = p.radio.bus,
    relay = p.radio.relay,
    vera = p.radio.vera,
    seat = invite(p)
  perform(raw, label)
  if (!enabled || playingScene()) return
  // Only an actual discovery hands the route on. Opening an object,
  // backing out or replaying an old line must preserve a custom marker.
  const recovered = (!radioBus && p.radio.bus) || (!relay && p.radio.relay)
  const leaving = room && !p.room ? departureLead(game, room) : undefined
  if (canRoute(game)) {
    if (!seat && invite(p) && (!p.course || p.course >= signalBase)) {
      p.target = 3
      p.course = 0
      p.radio.on = false
    } else if (!vera && p.radio.vera && (!p.course || p.course >= signalBase)) {
      p.course = 0
      p.target = game.goal()
      p.radio.on = false
    } else if (leaving || (recovered && (!p.course || p.course >= signalBase))) {
      const relay = leaving ?? investigation(p)
      if (relay) followLead(game, relay)
    }
    if (recovered || leaving || vera !== p.radio.vera || seat !== invite(p)) {
      refresh()
      checkpoint()
    }
  }
  if (room !== p.room) {
    if (p.room) {
      if (p.room === 7) prepareStop(7)
      passage(portScene(roomShots[p.room], sites[p.room].name))
    } else dissolve()
  } else if (p.below !== below) {
    if (p.below && !p.trainUsed && !p.drained) passage(portScene('metro', sites[site].name))
    else dissolve()
  } else if (train < 0 && p.train >= 0) passage(portScene('dispatch', sites[26].name))
  else if (saved !== p.saved) safeArrival()
  else if (!bridge && game.bridge) passage(portScene('bridge', sites[5].name))
  else if (job < 0 && p.job >= 0) {
    const line = departure(game)
    passage({ ...portScene('delivery', titles[p.job], String(p.job)), voice: line.id })
    if (!playingScene()) say(line[lang], 0, { channel: 'phone' })
  }
}
function perform(raw: string, label: string, onAir = false) {
  if (raw === 'film' && view && ready && !remote && !p.room && (!scene || scene === 'map' || scene === 'photo')) {
    fx('select')
    modal(scene === 'photo' ? '' : 'photo')
    return
  }
  if (game.battle.outcome || scene === 'photo') return
  const act = raw.replace(/\d+$/, ''),
    i = Number(raw.slice(act.length))
  if (remote) {
    if (act === 'catjump' || act === 'pulse' || act === 'interact') remote.pounce = true
    else if (act === 'map' || act === 'catend' || act === 'guide') {
      clearMouse()
      unlink()
      modal('', false)
      refresh()
      repaint()
      say(message())
    }
    return
  }
  if (
    act !== 'sprint' &&
    act !== 'converse' &&
    act !== 'airline' &&
    act !== 'pick' &&
    !(act === 'interact' && !scene && nearGrate(game) >= 0)
  )
    fx('select')
  if (
    game.visiting >= 0 &&
    ['sky', 'vent', 'trackscore', 'busride', 'path', 'trace', 'way', 'receiver', 'catstart', 'untrack'].includes(act)
  )
    game.visiting = -1
  switch (act) {
    case 'intercom':
      if ((scene !== 'talk' && scene !== 'intercom') || site !== 3 || game.nearest() !== 3 || !canRoute(game)) return
      if (intercom.advance(i, tape, scene === 'talk')) modal('intercom')
      return
    case 'windowride':
      if (scene !== 'talk' || site !== 3 || game.nearest() !== 3 || !canRoute(game) || !readyForSeat(p)) return
      windowRide.start(p)
      modal('ridehome')
      return
    case 'tapglass':
      if (scene === 'ridehome') windowRide.tap()
      return
    case 'afterglow':
      if (scene === 'ridehome' && windowRide.done) {
        modal('', false)
        refresh()
        say(message())
      }
      return
    case 'pages':
      dossier = -1
      modal('pages')
      return
    case 'dossier':
      if (scene !== 'pages' || i > 3) return
      dossier = i
      modal('pages')
      return
    case 'againline':
      if (scene === 'pages') say(message())
      return
    case 'pin': {
      if (scene !== 'pages' || dossier !== -1) return
      const next = leads(game)[i]
      if (!next || !followLead(game, next)) return
      modal('', false)
      refresh()
      checkpoint()
      say(next.next[lang])
      return
    }
    case 'lookfor':
      if (scene !== 'map' || !people[i] || !localList(game)) return
      game.visiting = game.visiting === i ? -1 : i
      modal('', false)
      refresh()
      repaint()
      say($('#pr-hint').innerText + '. ' + $('#pr-tip').innerText)
      return
    case 'chat':
      if (!scene && speaker.open()) modal('neighbour')
      return
    case 'converse': {
      if (scene !== 'neighbour') return
      const choice = speaker.answer(i)
      if (choice) modal(choice === 'change' ? 'neighbour' : '')
      return
    }
    case 'meetfare':
      if (scene !== 'talk' || aftermathAt(game, site) < 0) return
      gesture = 0
      modal('meetfare')
      return
    case 'setfare': {
      if (scene !== 'meetfare' || !setAfterglow(game, site, i)) return
      gesture = i
      modal('meetfare', true, 0.22)
      meetingSound(sound.output, drops.indexOf(site), i)
      return
    }
    case 'findecho':
      if (scene !== 'meetfare' || !pinEcho(game, site)) return
      modal('', false)
      streetReply(pinResponse(drops.indexOf(site)))
      return
    case 'bringecho': {
      if (scene !== 'talk') return
      const row = collectAndReturn(game, site)
      if (row < 0) return
      modal('', false)
      streetReply(homeResponse(row), true)
      return
    }
    case 'visitfare':
      if (
        scene !== 'guide' ||
        i >= drops.length ||
        !complete(p, i) ||
        !canBoard(game) ||
        p.course ||
        game.visiting >= 0
      )
        return
      p.target = drops[i]
      modal('', false)
      streetReply(homeResponse(i, echoFound(p, i)), true)
      return
    case 'payphone': {
      const row = lineAt(p, site)
      if (scene !== 'talk' || p.below || game.nearest() !== site || row < 0) return
      picked = [0, 1, 2].find((k) => p.dispatch & (1 << (3 * k + row))) ?? 0
      operator = complete(p, row) ? 2 : -1
      modal('payphone', true, 0.29)
      cabSound(sound.output, false, false)
      return
    }
    case 'overhear': {
      const row = lineAt(p, site)
      if (scene !== 'payphone' || row < 0 || i > 2 || !(p.dispatch & (1 << (3 * i + row)))) return
      picked = i
      operator = 3
      modal('payphone')
      return
    }
    case 'station': {
      if (scene !== 'payphone') return
      const result = dispatch(game, site, i)
      if (result < 0) return
      operator = result
      fx(result ? 'taps' : 'china')
      modal('payphone', true, result ? 0.44 : 0.2)
      return
    }
    case 'cabride': {
      if (scene !== 'payphone') return
      const next = board(game, site)
      if (next < 0) return
      site = next
      game.visiting = -1
      taxiTime = pitch = 0
      fx('slipstream')
      modal('cabride', true, 0.05)
      cabSound(sound.output, true, p.z < 0, drops.indexOf(site))
      refresh()
      repaint()
      return
    }
    case 'howto':
      modal('rules')
      return
    case 'logcalls':
      modal('inbox')
      return
    case 'replayfm':
      if ((scene === 'guide' || scene === 'inbox') && i < 31 && bit(p.inbox, i)) {
        if (transmission?.id === i) transmission = undefined
        ack(i)
        const button = $('[data-action="replayfm' + i + '"]')
        if (button) button.textContent = button.textContent?.replace('● ', '↻ ') || ''
        say(callFrom(game, i).line[lang])
      }
      return
    case 'rider':
      if (i > 2 || !(scene === 'talk' || scene === 'guide' || scene === 'rider')) return
      if (scene !== 'rider') from = scene
      rider = i
      reply = -1
      playRider()
      return
    case 'backrider':
      if (scene === 'rider') modal(from)
      return
    case 'taplisten':
      if (scene !== 'rider') return
      if (reply !== rider) reply = -1
      playRider(label)
      return
    case 'tapback':
      if (scene !== 'rider' || bit(p.knocks, rider) || i > 2) return
      reply = i
      if (i === rider) p.knocks |= 1 << i
      playRider()
      return
    case 'lend':
      if (scene !== 'rider' || i !== rider || !bit(p.saved & p.knocks, i)) return
      p.favours |= 1 << i
      modal('rider')
      return
    case 'catlog':
      if (tape.clue !== 5) {
        scene = ''
        leave('lost')
        return
      }
      catPage()
      modal('tail')
      return
    case 'catstart':
      if (scene !== 'tail') return
      modal('', false)
      streetAudio(undefined)
      catStart(game, i === 1)
      repaint()
      return
    case 'catlisten':
      if (scene === 'tail' && (tape.pawGift || tape.purr)) replayMouse(i)
      return
    case 'catgift':
      if (scene !== 'tail') return
      claim(i)
      modal('', false)
      refresh()
      return
    case 'sky':
    case 'vent':
      if (!skyPlan(game, act === 'sky' ? undefined : i)) return
      modal('', false)
      refresh()
      say($('#pr-hint').innerText + '. ' + $('#pr-tip').innerText)
      return
    case 'roof':
      if (!game.loft.active || !roofs[i]) return
      game.loft.selected = i
      modal('', false)
      refresh()
      say(roofs[i].name[lang])
      return
    case 'postlog':
      modal('postlog')
      return
    case 'another':
      receipt = undefined
      modal('post')
      return
    case 'carrymail':
    case 'giveback':
    case 'beacon':
    case 'pay':
      if (scene !== 'post') return
      receipt = post(game, act === 'carrymail' ? 'accept' : act === 'giveback' ? 'return' : act)
      if (!receipt) return
      game.loft.selected = -1
      if (receipt.type === 'delivered') {
        fx('coin')
        modal('post')
      } else {
        modal('', false)
        refresh()
        if (receipt.type === 'accepted') game.inform({ message: routeHints[receipt.id], fx: 'coin' })
        else say(t('Письмо возвращено', 'Brief zurückgegeben', 'Letter returned'))
      }
      return
    case 'trackscore':
      switchScore(i)
      modal('', false)
      refresh()
      return
    case 'sample':
      repeatSong()
      return
    case 'untrack':
      if (p.course >= 10) p.course = 0
      modal('')
      return
    case 'lastbus':
      scene = ''
      leave('surge')
      return
    case 'busride':
      if (
        tape.express &&
        available(game) &&
        stations.includes(i) &&
        stations.some((j) => j !== i && dist(p, sites[j]) < 4) &&
        !game.patrol.threat
      ) {
        p.x = sites[i].x
        p.z = sites[i].z
        p.bearing = p.z > 0 ? 0 : Math.PI
        p.yaw = p.z > 0 ? Math.PI : 0
        p.ride = false
        game.vx = game.vz = 0
        game.speed = 0
        game.grace = 3
        game.kit.clear()
        pitch = 0
        modal('', false)
        fx('boost')
        dissolve()
        refresh()
        say(sites[i].name[lang])
      }
      return
    case 'crewcall':
      helpCrew(game)
      if (scene) modal('', false)
      else checkpoint()
      return
    case 'path':
      if (i === 8 && arrived(p)) p.course = 9
      else if (i === 7) p.course = 0
      else if (i >= 0 && i < 7 && !game.battle.active) p.course = i + 1
      modal('', false)
      refresh()
      say($('#pr-hint').innerText)
      return
    case 'field':
      modal('field')
      return
    case 'underlisten':
      if (scene === 'guide') say(tapeNotes(p))
      return
    case 'undertrack':
      if (scene !== 'guide' || !pointToTicketOffice(game)) return
      transmission = undefined
      modal('', false)
      refresh()
      say(sites[p.target].name[lang])
      return
    case 'trace':
      p.course = 0
      if (p.room || p.out >= 0 || p.job >= 0 || p.escort >= 0 || p.train >= 0) return
      if (transmission?.id === 30 || scene === 'guide' || scene === 'inbox') ack(30)
      transmission = undefined
      p.target = !p.radio.relay && (p.radio.bus || p.radio.focus === 1) ? 9 : 7
      modal('', false)
      refresh()
      say(sites[p.target].name[lang])
      return
    case 'manual':
      modal('manual')
      return
    case 'receiver':
      if (game.battle.active) return
      if (p.below || p.room || game.loft.active) return
      radioToggle(game)
      break
    case 'airline':
      if (!p.below && !p.room && !game.loft.active && !game.battle.active) selectSignal(game, i)
      break
    case 'dialdown':
    case 'dialup':
      if (p.below || p.room || game.loft.active) return
      tune(game, act === 'dialup' ? 1 : -1)
      say(readout(p.radio))
      break
    case 'measure':
    case 'ping':
      if (p.below || p.room || game.loft.active) return
      if (!p.radio.on) radioToggle(game)
      else listen(game, act === 'ping')
      break
    case 'inside':
      if (isRoomId(site) && changeRoom(game, site)) {
        pitch = 0
        modal('', false)
        refresh()
      }
      return
    case 'outside':
      if (p.room && changeRoom(game, 0)) {
        pitch = 0
        modal('', false)
        refresh()
      }
      return
    case 'pick':
      if (scene === 'inspect' && things.choose(i)) modal('inspect')
      return
    case 'closeport':
      modal('', false)
      say(p.room ? t('Отойти', 'Zurücktreten', 'Step back') : closeLabel())
      return
    case 'map':
      if (game.battle.active) {
        modal(scene ? '' : 'field')
        return
      }
      modal(scene === 'map' ? '' : 'map')
      return
    case 'pguide':
    case 'guide':
      if (game.loft.active) {
        modal(scene === 'postlog' ? '' : 'postlog')
        return
      }
      modal(scene === 'guide' ? '' : 'guide')
      return
    case 'mount':
      if (p.room) {
        command('outside')
        return
      }
      game.ride()
      break
    case 'sprint':
      return
    case 'pulse':
      if (p.room) {
        modal('manual')
        return
      }
      if (nearGrate(game) >= 0 && undertow(game).index >= 0 && beat(game).ready) {
        interact()
        return
      }
      game.pulse()
      break
    case 'interact':
      if (game.loft.active) {
        if (residentAt(game)) {
          receipt = undefined
          modal('post')
        } else modal('map')
        return
      }
      if (game.battle.active) {
        modal('field')
        return
      }
      if (game.leap.elevated) return
      interact()
      return
    case 'carriage':
    case 'crate':
    case 'date':
    case 'mods':
    case 'people':
    case 'pitlane':
    case 'midnight':
    case 'archive':
      scene = ''
      leave(act, i)
      return
    case 'contest':
      scene = ''
      leave(sites[site].mode!)
      return
    case 'way':
      if (i === 15) game.visiting = -1
      p.course = 0
      if (p.job < 0) p.target = i
      modal('')
      return
    case 'pcancel':
      game.abandon()
      modal('', false)
      say(label)
      return
    case 'rally':
      game.waiting = false
      regroup = p.out >= 0 ? -1 : site
      modal('', false)
      if (p.out >= 0) game.inform({ message: walkLine(p.out, 'follow'), fx: 'select' })
      else say(label)
      return
    case 'memory':
      if (scene === 'talk' && site === 28 + p.out && game.remember(i)) modal('talk')
      return
    // Dismiss the old dialogue before the new line starts. Closing it
    // afterwards also cancels the freshly requested recording. Fall through
    // to the regular refresh and save after the escort state has changed.
    case 'lead':
      modal('', false)
      game.escort(site)
      break
    case 'drop':
      modal('', false)
      game.deposit(site)
      break
    case 'supply':
      game.switch(site)
      modal('', false)
      return
    case 'keep':
      game.discover(site)
      modal('', false)
      say(label)
      return
    case 'job':
      modal('', false)
      game.delivery(i)
      if (p.job >= 0) {
        if (sound.speech) prepareDialogue(sound, lang, ...runs[p.job].slice(1).map((row) => row.id), 'run-late')
        refresh()
        checkpoint()
      }
      return
    case 'rest':
      p.clock = Math.ceil((p.clock + 1) / 460) * 460
      modal('', false)
      say(label)
      return
    case 'stairs':
      game.cross(site)
      pitch = 0
      modal('', false)
      return
    case 'train':
      game.dispatch(i)
      modal('', false)
      return
    case 'cast': {
      const door = scene === 'talk' && site === 7
      const desk = scene === 'inspect' && p.room === 7 && furniture(game)?.id === 'mixer'
      if (scene !== 'broadcast' && !door && !desk) return
      if (
        !onAir &&
        i === 8 &&
        scene === 'broadcast' &&
        p.airwaves.draft &&
        $('.pr-sheet [data-action=cast8]:enabled')
      ) {
        const send = () => perform(raw, label, true)
        passage(portScene('broadcast', sites[7].name, String(p.airwaves.draft.mode)), send)
        return
      }
      const before = p.ending
      let lead = 0
      const spoken = pressDesk(game, i, (speak, after) => {
        lead = after
        modal('broadcast', speak, after)
      })
      if (spoken) say(spoken, lead)
      if (p.ending !== before) {
        nextCall()
        checkpoint()
      }
      return
    }
  }
  refresh()
  checkpoint()
}
const bindings: Record<string, string> = {
  KeyP: 'film',
  KeyT: 'receiver',
  KeyF: 'measure',
  KeyV: 'ping',
  KeyZ: 'dialdown',
  KeyX: 'dialup',
  KeyE: 'interact',
  KeyY: 'crewcall',
  KeyM: 'map',
  KeyB: 'mount',
  KeyH: 'guide',
  KeyU: 'chat',
  Space: 'pulse',
}
function key(e: KeyboardEvent) {
  if (!enabled) return
  const code = e.code
  const alone = !pressed.size || (pressed.size === 1 && pressed.has(code))
  // Use movement input here. Velocity lingers briefly after the player lets go.
  const atRest = alone && !padMoving && !thumbs?.stick.x && !thumbs?.stick.z
  if (thumbs?.mouse.key(e, atRest && !p.ride && !game.loft.active)) return
  if (e.type === 'keyup') {
    pressed.delete(code)
    actuate(code, false, false)
    return
  }
  if (e.altKey || e.metaKey || e.ctrlKey) return
  if (camera) {
    if (!e.repeat || !pressed.has(code)) camera.key(e)
    return
  }
  if (
    scene === 'ridehome' &&
    ['KeyE', 'Space', 'Enter'].includes(code) &&
    !(e.target as HTMLElement)?.closest?.('.pr-close, #bar button')
  ) {
    e.preventDefault()
    if (!e.repeat) {
      activate()
      command(windowRide.done ? 'afterglow' : 'tapglass')
    }
    return
  }
  if (things.reel.active && (code === 'ArrowLeft' || code === 'ArrowRight')) {
    e.preventDefault()
    things.reel.jog(code === 'ArrowLeft' ? -1 : 1)
    return
  }
  if (walk && (code === 'ArrowLeft' || code === 'ArrowRight')) {
    e.preventDefault()
    if (!e.repeat)
      document.querySelector<HTMLButtonElement>('[data-action=phrase' + Number(code === 'ArrowRight') + ']')?.click()
    return
  }
  if (e.target instanceof HTMLInputElement && code.startsWith('Arrow')) return
  if (scene === 'meetfare' && /^(Digit|Numpad)[12]$/.test(code)) {
    e.preventDefault()
    if (!e.repeat) {
      activate()
      document.querySelector<HTMLButtonElement>('[data-action=setfare' + code.slice(-1) + ']')?.click()
    }
    return
  }
  if (scene === 'payphone' && /^(Digit|Numpad)[1-3]$/.test(code)) {
    e.preventDefault()
    if (!e.repeat && e.type === 'keydown') {
      activate()
      command('station' + [drops[1], drops[0], drops[2]][Number(code.slice(-1)) - 1])
    }
    return
  }
  if ((scene === 'inspect' || scene === 'neighbour') && /^(Digit|Numpad)[1-9]$/.test(code)) {
    e.preventDefault()
    if (!e.repeat && e.type === 'keydown') {
      const selection = document.querySelector<HTMLButtonElement>(
        '[data-action=' + (scene === 'neighbour' ? 'converse' : 'pick') + (Number(code.slice(-1)) - 1) + ']'
      )
      if (selection) {
        activate()
        selection.click()
      }
    }
    return
  }
  if (scene && !(code === 'KeyP' && scene === 'map') && code !== 'KeyM' && code !== 'KeyH' && code !== 'KeyE') return
  if (!scene && !remote && actuate(code, true, e.repeat)) {
    e.preventDefault()
    return
  }
  if (!bindings[code] && !/^(Key[WASDQR]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(code)) return
  e.preventDefault()
  if (!e.repeat || code === 'KeyZ' || code === 'KeyX') {
    activate()
    if (bindings[code]) {
      if (scene && code === 'KeyE') modal('')
      else command(bindings[code])
    } else pressed.add(code)
  }
}
window.addEventListener('keydown', key)
window.addEventListener('keyup', key)
matchMedia('(orientation: portrait)').addEventListener?.('change', () => {
  if (enabled) resetInput()
})
window.addEventListener('resize', () => walk?.fit())
window.addEventListener('blur', () => {
  if (enabled) {
    if (things.reel.active) {
      things.reel.stop()
      hush()
    }
    resetInput()
    streetAudio(undefined)
    checkpoint()
  }
})
document.addEventListener('visibilitychange', () => {
  if (enabled && document.hidden) {
    if (things.reel.active) {
      things.reel.stop()
      hush()
    }
    endCabSound()
    resetInput()
    streetAudio(undefined)
    checkpoint()
  }
})
function pad() {
  try {
    const pad = Array.from(navigator.getGamepads()).find(Boolean)
    if (pad) {
      const keys = gameButtons(pad)
      const now = keys & ~padButtons
      padButtons = keys
      const axis = (i: number) => (Math.abs(pad.axes[i]) > 0.17 ? pad.axes[i] : 0)
      if (camera) camera.pad(now, axis)
      else if (scene) {
        // The small × is for a pointer. On a controller B closes the sheet,
        // A selects the primary action and the D-pad moves between options.
        const buttons = Array.from(
          document.querySelectorAll<HTMLButtonElement>('.pr-sheet button:enabled:not(.pr-close)')
        ).filter((b) => b.getClientRects().length)
        const idx = buttons.indexOf(document.activeElement as HTMLButtonElement)
        if (now & 2) modal('')
        else if (now & 1) buttons[Math.max(idx, 0)]?.click()
        else if (now & 61440 && buttons.length) {
          const down = now & (8192 | 32768)
          const next = down ? idx + 1 : idx < 0 ? buttons.length - 1 : idx + buttons.length - 1
          buttons[next % buttons.length].focus()
        } else if (Math.abs(axis(3)) > 0.2) {
          $('.pr-sheet').scrollTop += axis(3) * 10
        }
      } else if (remote) {
        if (now & 1) remote.pounce = true
        if (now & (512 | 2)) command('catend')
      } else {
        const act =
          now & 8
            ? 'receiver'
            : p.radio.on && !p.below && !p.room && now & 61440
            ? now & 4096
              ? 'measure'
              : now & 8192
              ? 'ping'
              : now & 16384
              ? 'dialdown'
              : 'dialup'
            : now & 64 && speaker.near()
            ? 'chat'
            : now & 1
            ? 'interact'
            : now & 2
            ? 'pulse'
            : now & 4 && !game.battle.active && !game.battle.invitesChallenge(game)
            ? 'mount'
            : now & 512
            ? 'map'
            : ''
        if (act) command(act)
      }
      return {
        skills: game.battle.active || game.battle.invitesChallenge(game) ? keys : keys & ~4,
        x: axis(0),
        z: axis(1),
        turn: axis(2),
        look: axis(3),
        sprint: !!(keys & 32),
      }
    }
  } catch {}
  return { skills: 0, x: 0, z: 0, turn: 0, look: 0, sprint: false }
}
let reprise = false
export function runPort(elapsed: number) {
  if (!enabled || !ready || document.hidden) return
  const controller = pad()
  padMoving = !!(controller.x || controller.z)
  if (!enabled || !thumbs || playingScene()) return
  if (scene) {
    things.reel.step()
    if (scene === 'ridehome') {
      if (windowRide.step(elapsed / 1000, p)) {
        p.windowSeat = p.berth ? 2 : 1
        if (!p.course && p.target === 3) p.target = game.goal()
        checkpoint()
      }
      return
    }
    if (scene === 'cabride') {
      taxiTime += Math.min(0.1, elapsed / 1000)
      if (taxiTime > 3.74) modal('', false)
      repaint()
      return
    }
    if (camera) {
      camera.step()
      return
    }
    if (portraitLink && view) {
      portraitLink.p.clock += elapsed / 1000
      repaint()
    }
    if (take && (view || walk || take.cab !== undefined)) {
      take.dt = clamp(elapsed / 1000, 0.001, 0.12)
      walk?.step(take.dt)
      if (scene === 'neighbour') speaker.step(take)
      if (scene === 'rider') {
        const first = 0.72,
          second = first + ((reply >= 0 ? reply : rider) + 1) * 0.5
        if (take.elapsed < first && take.elapsed + take.dt >= first) strikeSign(rider, 0)
        if (take.elapsed < second && take.elapsed + take.dt >= second) {
          strikeSign(rider, 1)
          if (riderLine) say(riderLine, 0.34)
          riderLine = ''
        }
      }
      take.elapsed += take.dt
      repaint()
    }
    return
  }
  const held = (...keys: string[]) => keys.some((k) => pressed.has(k))
  const { stick } = thumbs
  const input = {
    ...strikeInput(controller.skills),
    x: Number(held('KeyD', 'ArrowRight')) - Number(held('KeyA', 'ArrowLeft')) + stick.x + controller.x,
    z: Number(held('KeyS', 'ArrowDown')) - Number(held('KeyW', 'ArrowUp')) + stick.z + controller.z,
    sprint: held('ShiftLeft', 'ShiftRight') || thumbs.sprint || controller.sprint || (!p.ride && stick.outer),
  }
  if (remote) {
    if (catTick(elapsed, input)) {
      modal('tail')
      refresh()
    }
    repaint()
    return
  }
  if (!game.battle.outcome) {
    const turning = held('KeyR', 'KeyQ') || !!controller.turn || !!controller.look
    if (turning) game.cameraFree = 0.9
    pitch = thumbs.step(elapsed / 1000, pitch + controller.look * elapsed * 0.00108, turning)
    const angle = (Number(held('KeyR')) - Number(held('KeyQ')) + controller.turn) * elapsed * 0.00224
    autoLook(game, elapsed / 1000)
    if (p.room) p.ra += angle
    else p.bearing += angle
  }
  const boarded = p.saved,
    flying = game.loft.active
  const beforeFinish = game.battle.outcome
  const kicked = game.leap.kicked
  const delivery = p.job,
    stop = p.moves
  for (let dt = elapsed / 1000; dt > 1e-8; dt -= 1 / 60) game.tick(Math.min(dt, 1 / 60), input)
  if (delivery >= 0 && (p.job !== delivery || stop !== p.moves)) checkpoint()
  if (boarded !== p.saved || (!flying && game.loft.active)) {
    checkpoint()
    resetInput()
    if (boarded !== p.saved) safeArrival()
    else passage({ ...portScene('wing', line('Небесная почта', 'Luftpost', 'Sky mail')), actor: tape.hero })
    if (playingScene()) return
  }
  if (advanceGrate(game) === 'answer') {
    checkpoint()
    say(afterValve(p, undertow(game).at), 0.32)
  }
  const openGrate = undertow(game)
  if (openGrate.index >= 0 && game.speed < 0.12 && !input.x && !input.z) {
    const q = grates[openGrate.index]
    if (dist(p, q) > 0.1) p.yaw = turnToValve(p.yaw, Math.atan2(q.x - p.x, q.z - p.z), 1 - Math.exp(-elapsed * 0.011))
  }
  endMix(game, fx, duck)
  if (!kicked && game.leap.kicked) fx('sling')
  if (game.battle.outcome !== beforeFinish) {
    resetInput()
    display = 0
    if (game.battle.outcome) {
      game.cameraFree = 0
      pitch = 0
      checkpoint()
    }
  }
  if (regroup !== -1) {
    if ((p.escort < 0 && p.out < 0) || game.waiting || dist(p, sites[regroup]) > 3.4) regroup = -1
    else if (game.tail && dist(game.tail, sites[regroup]) < 9 && game.range < (p.out >= 0 ? 7 : 11)) {
      regroup = -1
      interact()
      return
    }
  }
  if (p.clock - savedAt > 2) checkpoint()
  repaint()
  streetAudio(game, view?.cars, view?.landing, reprise)
}
function repaint() {
  const glassCanvas = $<HTMLCanvasElement>('#pr-glass')
  const w = glassCanvas.clientWidth,
    h = glassCanvas.clientHeight
  if (!w || !h) return
  if (glassCanvas.width !== w || glassCanvas.height !== h) {
    glassCanvas.width = w
    glassCanvas.height = h
  }
  if (portraitLink && view) {
    view.draw(portraitLink, 0, w, h)
    glassCanvas.getContext('2d')!.clearRect(0, 0, w, h)
    return
  }
  if (remote) {
    catFrame(glassCanvas.getContext('2d')!, view, w, h)
    return
  }
  if (scene === 'cabride') {
    const row = drops.indexOf(site)
    const stop = row >= 0 && taxiTime >= reach ? arrival(site, taxiTime - reach) : undefined
    const c = glassCanvas.getContext('2d')!
    if (!view) return printFare(c, row, afterChoice(p, row), taxiTime, stop)
    if (stop) view.draw(game, pitch, w, h, stop)
    else view.ride(taxiTime, w, h, p.z < 0)
    c.clearRect(0, 0, w, h)
    return
  }
  if (!view && take?.cab !== undefined) {
    return printFare(glassCanvas.getContext('2d')!, take.cab, afterChoice(p, take.cab), 0, take)
  }
  view?.draw(game, pitch, w, h, take)
  if (take && view) {
    glassCanvas.getContext('2d')!.clearRect(0, 0, w, h)
    return
  }
  glass(glassCanvas.getContext('2d')!, game, view, w, h, take)
  if (walk) return
  if (
    p.clock - display > 0.075 ||
    display === 0 ||
    p.clock < display ||
    game.nearest() !== near ||
    undertow(game).index >= 0
  )
    refresh()
}
function refresh() {
  display = p.clock
  const set = (selector: string, text: string) => {
    const el = $(selector)
    if (el.textContent !== text) el.textContent = text
  }
  chart($<HTMLCanvasElement>('#pr-mini').getContext('2d')!, game, 'hud')
  const time = hour(p)
  set(
    '#pr-clock',
    String(Math.floor(time)).padStart(2, '0') + ':' + String(Math.floor((time % 1) * 60)).padStart(2, '0')
  )
  dial(game)
  $('#port').classList.toggle('pr-interior', !!p.room)
  $('#port').classList.toggle(
    'pr-hush',
    p.clock < 2.45 &&
      p.target === 0 &&
      p.x === 0 &&
      p.z === 58 &&
      !p.ride &&
      !p.below &&
      !p.room &&
      !p.saved &&
      !game.loft.active
  )
  set('#pr-district', p.room ? sites[p.room].name[lang] : p.below ? subwayLabel() : names[district(p)][lang])
  set('#pr-relief', rescued(p) + '/42')
  set('#pr-stock', String(cells(p)))
  set('#pr-sound', echoCount(game) + '/3')
  $('#pr-speed').hidden = !p.ride
  if (p.ride) {
    const reverse = game.reverseHint
    set(
      '#pr-reverse',
      reverse
        ? t(
            'Отпусти газ. ↓ Назад, потом поверни',
            'Gas loslassen. ↓ Zurück, dann lenken',
            'Ease off. ↓ Reverse, then turn'
          )
        : ''
    )
    $('#pr-speed').classList.toggle('pr-stuck', !!reverse)
    set('#pr-velocity', String(Math.round(game.speed * 3.6)))
    $('#pr-speed').style.setProperty('--rpm', Math.round(Math.min(1, game.speed / 21) * 100) + '%')
  }
  $('#pr-life').style.width = p.integrity + '%'
  $('#pr-gas').style.width = game.stamina + '%'
  $('#pr-gas').classList.toggle('tea', game.tea > 0 && !p.ride)
  $('#pr-stick').classList.toggle('pr-fast', !p.ride && !!thumbs?.stick.outer)
  const goal = $('#pr-hint')
  goal.style.color = tone(game.destination)
  $('.pr-goal').style.setProperty('--goal', tone(game.destination))
  const d = routeDistance(game)
  const ahead = game.loft.active ? p : directions(game).find((q) => dist(p, q) > (p.ride ? 7 : 4)) ?? destination(game)
  const angle = Math.atan2(ahead.x - p.x, p.z - ahead.z) - p.bearing
  $('#pr-next svg').style.transform = 'rotate(' + angle + 'rad)'
  set('#pr-hint', mapTitle(game) + '  /  ' + Math.round(d) + t(' м', ' m', ' m'))
  const touch = matchMedia('(pointer:coarse)').matches
  let tip = go() + (touch ? '' : ' · M')
  if (!p.saved && p.clock < 20)
    tip = touch
      ? t(
          'Внизу слева стик · справа обзор',
          'Unten links laufen · rechts umsehen',
          'Lower left to move · right to look'
        )
      : thumbs?.mouse.available()
        ? t('WASD · G меняет режим мыши', 'WASD · G wechselt den Mausmodus', 'WASD · G toggles mouse look')
        : t('WASD · тяни мышью для обзора', 'WASD · ziehen für Kamera', 'WASD · drag to look')
  if (p.out >= 0)
    tip =
      (tape.sleeve.scenes[p.out].heart === 2 ? '♥ ' : '◇ ') +
      contacts[p.out][0][lang] +
      ' · ' +
      Math.ceil(game.range) +
      ' m' +
      (game.waiting ? '　Ⅱ' : '')
  else if (p.escort >= 0)
    tip =
      (game.waiting ? t('Группа ждёт', 'Gruppe wartet', 'Group waiting') : t('Группа', 'Gruppe', 'Group')) +
      ' · ' +
      Math.ceil(game.range) +
      ' m'
  else if (rescued(p) >= 25 && p.ending < 0)
    tip = t('Эфир доступен · Студия', 'Sendebereit · Studio', 'Ready to broadcast · Studio')
  else if (p.ending === 2) tip = t('Порт свободен', 'Hafen frei', 'Port free')
  else if (p.ending >= 0 && p.saved === 7)
    tip =
      echoCount(game) < 3
        ? t('Найди три голоса', 'Finde drei Stimmen', 'Find three voices')
        : t('Хор · Студия', 'Chor · Studio', 'Choir · Studio')
  else if (p.saved) tip = savedLabel() + ' ' + rescued(p) + '/42　·　' + guide() + (touch ? '' : ' H')
  if (p.ride && p.job < 0)
    tip = matchMedia('(pointer:coarse)').matches
      ? t('В стороны — руль · вниз — тормоз', 'Seitwärts lenken · unten bremsen', 'Steer sideways · down to brake')
      : t(
          '← → руль · ↓ тормоз · Shift турбо',
          '← → lenken · ↓ Bremse · Shift Turbo',
          '← → steer · ↓ brake · Shift boost'
        )
  if (p.ride && bit(p.cleared, 8)) {
    if (game.overdrive) tip = t('ВЕГА  /  ФОРСАЖ', 'VEGA  /  SCHUB', 'VEGA  /  BOOST')
    else if (game.bank >= 0.24) tip = t('Выпрями руль!', 'Geradeaus lenken!', 'Straighten up!')
    else if (p.job < 0 && !game.sprint)
      tip = t('Вега · поворот с турбо', 'Vega · mit Turbo abbiegen', 'Vega · boost through a turn')
  }
  if (p.below)
    tip =
      waterTip(game) +
      (p.train >= 0
        ? ' · ⑦ ' + p.crossing.toFixed(1) + ' s'
        : p.escort >= 0
        ? ' · ✚ ' + Math.ceil(game.range) + ' m'
        : '')
  if (p.room) {
    set(
      '#pr-hint',
      matchMedia('(pointer:coarse)').matches
        ? t('План на радаре', 'Plan im Radar', 'Tap radar for plan')
        : t('Осмотр · E', 'Untersuchen · E', 'Examine · E')
    )
    tip =
      p.room === 9 && !p.radio.relay && !(p.radio.clues & 32)
        ? labels.ticket[lang]
        : roomObjective(game)[lang]
  }
  if (clearToSignal() && dist(p, sites[15]) <= 9)
    tip = t('Дай импульс у маяка', 'Puls am Turm auslösen', 'Pulse by the lighthouse') + (touch ? '' : ' · Space')
  const task = taskHint(p)
  if (task && canRoute(game) && !p.ride && !p.course && (p.saved || p.clock > 10 || p.x !== 0 || p.z !== 58)) tip = task
  set('.ws-chapter', chapterLabel(p))
  set('#pr-tip', tip)
  $('[data-port=mount]').hidden = p.below && p.escort < 0
  const previousSite = near
  near = game.nearest()
  if (previousSite !== near && near >= 0) prepareStop(near)
  const prop = game.leap.elevated || game.battle.active ? undefined : things.nearby()
  const sample = !game.loft.active && nearestSong(game)
  const pet = catNearby(game)
  const guest = speaker.near()
  const grate = grateControl(
    game,
    $('[data-port=interact]'),
    !sample && !prop && near < 0 && !pet && nearGrate(game) >= 0
  )
  const trace = game.walkTrace()
  const row = near < 0 ? residentNear(game) : -1
  const person = row >= 0 ? row : aftermathAt(game, near)
  const hasPassenger = person >= 0 && !sample && !prop && !pet && !grate && trace < 0 && !p.course && game.visiting < 0
  $('[data-port=interact]').classList.toggle('tx-greet', hasPassenger)
  if (hasPassenger) {
    set('#pr-tip', welcome(person) + (touch ? '' : ' · E'))
    if (near >= 0 && p.target === near && d < 3.45) set('#pr-hint', sites[near].name[lang] + ' · ' + passenger(person))
  }
  const mainUse = sample || prop || near >= 0 || pet || grate || trace >= 0 || row >= 0
  $('.pr-use').hidden = !mainUse && !guest
  $('[data-port=chat]').hidden = !(mainUse && guest)
  if (mainUse && guest) set('[data-port=chat] span', people[guest.id].name[lang])
  if (sample) set('.pr-use span', sample)
  else if (prop) set('.pr-use span', prop.label)
  else if (near >= 0 && hasPassenger)
    set('.pr-use span', sites[near].name[lang].split(' • ').pop() + ' · ' + passenger(person))
  else if (near >= 0) set('.pr-use span', signature(p, near) || sites[near].name[lang])
  else if (pet) set('.pr-use span', t('Рыжий', 'Kater', 'Ginger'))
  else if (grate) set('.pr-use span', grate)
  else if (trace >= 0) set('.pr-use span', t('Эхо', 'Echo', 'Echo') + ' · ' + sites[trace + 28].name[lang])
  else if (row >= 0) set('.pr-use span', passenger(row))
  else if (guest) set('.pr-use span', people[guest.id].name[lang])
  set('[data-port=mount] span', p.room ? labels.door[lang] : mount())
  const cooling = !p.room && game.cooldown > 0.01
  set(
    '[data-port=pulse] span',
    p.room ? t('Эфир', 'Funk', 'Radio') : cooling ? game.cooldown.toFixed(1) + ' s' : pulse()
  )
  const pulseButton = $('[data-port=pulse]')
  pulseButton.hidden = false
  pulseButton.classList.toggle('pr-intercept', canStun(game))
  pulseButton.classList.toggle('cooling', cooling)
  pulseButton.style.setProperty('--charge', Math.max(0, 100 - (game.cooldown * 100) / game.pulsePeriod) + '%')
  const checkin = passengers(game).event
  $('#port').classList.toggle(
    'pr-roll',
    !!checkin &&
      !scene &&
      !p.ride &&
      !p.below &&
      !p.room &&
      !p.radio.on &&
      !game.battle.active &&
      !game.leap.air &&
      p.clock - checkin.start < 3.8 &&
      dist(p, checkin.hero) < 0.09 &&
      Math.abs(checkin.bearing - p.bearing) < 0.035
  )
  const hint = patrolTip(game)
  const threat = !!hint && !!game.patrol.threat
  const msg = threat
    ? hint[lang]
    : expires > p.clock && notice
      ? notice.message[lang]
      : game.inWater && game.swell > 0.58
        ? t('К платформе!', 'Zum Bahnsteig!', 'Reach a platform!')
        : hint
          ? hint[lang]
          : !game.waiting && p.escort >= 0 && game.range > 9
            ? t('Сбавь ход, дай группе догнать', 'Lass die Gruppe aufholen', 'Slow down so the group can catch up')
            : !game.waiting && p.out >= 0 && game.range > 7
              ? t('Подожди немного', 'Warte kurz', 'Wait a moment')
              : !game.waiting && game.range > 13
                ? t('Подожди группу', 'Warte auf die Gruppe', 'Wait for the group')
                : ''
  const lada = passengers(game).members[0]
  const tap = p.clock - lada.signal
  const knocks =
    checkin?.group === 0 &&
    checkin.place === 0 &&
    lada.aboard &&
    notice?.message === script['cue-lada'] &&
    expires > p.clock &&
    !threat &&
    tap >= 0
      ? (tap < 0.5 ? '● ○　○' : tap < thirdKnock ? '● ●　○' : '● ●　◆') + '　'
      : ''
  set('.pr-alert', knocks + (msg || surfaceAnswer(game)))
  $('.pr-alert').classList.toggle('danger', threat)
  $('#pr-hit').style.opacity = String(game.flash * 1.6)
  const tapeOn = tapeTrack(game)
  reprise = !tapeOn && !!sound.musicOutput && songAt(game)
  fieldMusic(
    game.battle.active || !!game.battle.outcome,
    !!p.room || p.below,
    tapeOn || reprise || (game.loft.roof === 3 && p.loft.quests === 15),
    game.battle.pack === 3
  )
  if (!scene && game.speed > 0.15 && $('#ws-slate').firstChild) $('#ws-slate').replaceChildren()
  else if (!scene && !msg && expires <= p.clock) presentAct()
  streetStatus(game, set)
  kitUpdate(game)
  parcelHUD(game, set)
  loftStatus(game, set)
  air()
}
