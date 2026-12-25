import '../no-zoom'
import '@fontsource/nunito/cyrillic-900.css'
import '@fontsource/nunito/latin-900.css'
import '@fontsource/nunito/cyrillic-700.css'
import '@fontsource/nunito/latin-700.css'
import './style.css'
import { loadLang, saveLang, nextLang, LANG_LABEL } from '../languages.ts'
import { pairsGame, sundaeGame } from './arcade.ts'
import { roomControls, siteName } from './room-controls.ts'
import type { RoomFocus } from './rooms.ts'
import { routes } from './clouds.ts'
import type { Ceremony } from './wedding.ts'
import { jobs, exchange, takeJob, finishJob, previewFusion, combine, furniture, reachGoal } from './adventures.ts'
import { text } from './copy.ts'
import { lines, residents, type Cue } from './voice-lines.ts'
import { activity, menu, button, img } from './menus.ts'
import {
  bot,
  care,
  claim,
  advent,
  load,
  pet,
  need,
  save,
  reward,
  winterPrize,
  winner,
  dateKey,
  type Task,
} from './game.ts'
import { canFly, species } from './pets.ts'
import { identical } from '../../server/kvisti/companion.ts'
import { request, chooseWish, helpers, nextPlan, wishSpot, type Wish } from './wishes.ts'
import { wishControl } from './wish-menu.ts'
import { styleFor } from './people.ts'
import { portrait } from './actor.ts'
import { spots } from './village.ts'
import { world } from './world.ts'
import { icon } from './icons.ts'
import { mixer } from './mixer.ts'
import type { Channel, Tune } from './music.ts'
import { guide, flyingFriend } from './guide.ts'
import { microphone } from './microphone.ts'
import { audio } from './audio.ts'
import { createOnline, type WeddingInvite, type Peer } from './online.ts'

let lang = loadLang()
const tr = (s: string) => text(s, lang)
const $ = (id: string) => document.getElementById(id)!
const g = load()
const sound = audio(() => lang)
const mic = microphone((k) => tr(k) || lines[k as Cue]?.[lang] || '', sound.measure, speak)
const canvas = $('world') as HTMLCanvasElement
const overlay = $('overlay')
let panel = '',
  near = '',
  unread = false,
  peerId = 0
const a = activity()
const coach = guide(
  g,
  () => lang,
  tr,
  (cue) => {
    stop()
    sound.speak(cue)
  },
)
let peers: Peer[] = []
let invitation: WeddingInvite | undefined
let toastTimer = 0,
  future = 0,
  lastCue: Cue | undefined
let missionText = ''
let lastAction = ''
let started = false
let lastFocus: HTMLElement | null = null

function stop() {
  sound.stop()
  $('toast').hidden = true
  clearTimeout(toastTimer)
}
function speak(cue: Cue | undefined, label?: string) {
  const words = label || (cue ? lines[cue][lang] : '')
  if (!words) return
  lastCue = cue
  sound.speak(cue, words)
  const toast = $('toast')
  toast.textContent = words
  toast.hidden = false
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => (toast.hidden = true), Math.max(2400, Math.min(6700, words.length * 84)))
}
function bindWake() {
  if (started || sound.muted) return
  started = true
  sound.wake()
  if (!panel && !lastCue) speak(pet(g) ? request(pet(g)) : 'welcome')
}
canvas.addEventListener('pointerdown', bindWake, { once: true })
$('stick').addEventListener('pointerdown', bindWake, { once: true })
$('jump').addEventListener('pointerdown', bindWake, { once: true })
window.addEventListener('keydown', bindWake, { once: true })
$('toast').onclick = () => speak(lastCue, $('toast').textContent || '')
function setTask(task: Task) {
  if (!g.quest.includes(task)) g.quest.push(task)
}
function announceCare(result: ReturnType<typeof care>, normal: Cue) {
  const cue = result && result !== 'heart' ? result : normal
  const heart = result && result !== 'againLights' ? '💖 ' : ''
  speak(cue, heart + lines[cue][lang])
}
function won(game: 'park' | 'race', score: number) {
  const passed = game === 'park' || score <= 35
  if (game === 'race' && (!g.best || score < g.best)) g.best = score
  let ready = false
  if (game === 'park') {
    g.cloudWins[score]++
    if (score > 0) ready = reachGoal(g, 'skyGoal')
    a.level = Math.min(score + 1, routes.length - 1)
  }
  if (passed) {
    g.xp += 25 + (game === 'park' ? score * 15 : 0)
    setTask('race')
    stage.cheer()
    sound.fx('win')
  }
  const result = game === 'park' ? care(g, 'wantPark') : undefined
  if (result === 'hatch' || result === 'grown') stage.refresh()
  save(g)
  hud()
  if (game === 'park') return announceCare(result, ready ? 'returnJob' : 'win')
  const cue = passed ? 'win' : 'retry'
  speak(cue, lines[cue][lang] + ' ' + score.toFixed(1) + ' s')
}
let trailState = { count: 0, done: false }
function trail(n: number, total: number, time: number, finished: boolean, direction: number) {
  const night = !!stage.shore?.night
  const mission = $('mission')
  const next =
    (night ? '✨' : '🐚') + ' ' + n + ' / ' + total + (night ? ' · ' + Math.max(0, 43 - Math.floor(time)) + ' s' : '')
  if (missionText !== next || !mission.firstChild) {
    missionText = next
    mission.innerHTML = (finished ? '' : '<b aria-label="' + tr('guideMe') + '">↑</b>') + '<span>' + next + '</span>'
  }
  if (!finished) (mission.firstElementChild as HTMLElement).style.rotate = direction + 'rad'
  if (n !== trailState.count) {
    trailState.count = n
    sound.fx('bubble')
  }
  if (!finished || trailState.done) return
  trailState.done = true
  if (n === total) {
    const i = Number(night)
    g.records[i] = Math.min(g.records[i] || Infinity, Math.max(1, Math.round(time * 10)))
    const ready = reachGoal(g, night ? 'fireflies' : 'shells')
    const result = rewardPlay(night ? undefined : 'wantShells')
    announceCare(result, ready ? 'returnJob' : 'win')
  } else {
    hud()
    speak('retry')
  }
}
function progress(n: number, total: number, time: number) {
  const next =
    (stage.park ? '★' + (stage.courseLevel + 1) + ' · ☁️' : '🏁') +
    ' ' +
    n +
    ' / ' +
    total +
    (stage.racing ? ' · ' + Math.max(0, 35 - time).toFixed(1) + ' s' : '')
  if (next !== missionText) {
    missionText = next
    $('mission').textContent = next
  }
}
function create(): ReturnType<typeof world> {
  try {
    return world(canvas, g, {
      action: act,
      returned: hud,
      party: (moment) => {
        if (moment === 'end') {
          stop()
          hud()
        } else if (moment === 'confetti') sound.fx('win')
        else speak(moment)
      },
      landed: () => {
        sound.fx('ok')
        hud()
      },
      near: (k) => {
        near = k
        context()
      },
      progress,
      trail,
      won,
      paused: () => !!panel || document.hidden || !!stage?.room?.focus,
      sfx: sound.fx,
    })
  } catch (e) {
    $('hud').innerHTML = '<div class="fallback">' + tr('error') + '<a href="/">← ' + tr('exit') + '</a></div>'
    throw e
  }
}
const stage = create()
const online = createOnline({
  lang: () => lang,
  narrator: (cue) => speak(cue),
  mic,
  inventory: () => g.pets,
  replace: (picks, sent, received) => {
    if (!exchange(g, picks, sent, received)) return false
    update(0)
    return true
  },
  invite: (note) => {
    invitation = note
    weddingInvite()
  },
  ceremony: celebrate,
  muted: () => sound.muted,
  radioVolume: () => sound.mix.levels.radio / 75,
  onTalk: () => {
    coach.talking()
    stop()
  },
  state: () => stage.state,
  peers: (list) => {
    peers = list
    stage.peers(list, online.self())
    if (panel === 'wedding') weddingInvite()
  },
  message: (_id, message, cue) => {
    if (cue === 'win') {
      setTask('games')
      g.xp += 15
      save(g)
      hud()
    }
    speak(cue, message)
  },
  photo: stage.photo,
  portrait,
  meet: (friend) => {
    close()
    trailState = { count: 0, done: false }
    stage.meet(friend)
    hud()
    speak('hi')
  },
  trade: (sent, received) => {
    const p = pet(g)
    if (!p || p.kind === 7 || received.kind === 7 || !identical(p, sent)) return false
    g.pets[g.active] = { ...received }
    update()
    return true
  },
  prize: (prize) => {
    g.pets.push({ ...prize })
    update()
  },
  petName: (k) => tr(species[k]),
  changed: () => {
    unread = true
    hud()
  },
})
const walkie = online.walkie()
walkie.id = 'walkie'
$('hud').append(walkie)
const rivals = () => (peers.length ? peers.map((v) => v.total) : [3, 5, 7])
function weddingInvite() {
  const mine = invitation?.leader === online.self()
  const toggle = $('inviteGroup')
  if (toggle)
    toggle.innerHTML = !peers.length
      ? ''
      : mine
        ? button('cancelGroup', '✓ ' + tr('guests') + ' · ' + invitation!.count + ' ×', 'choice', tr('cancel'))
        : button('inviteGroup', tr('inviteGroup'), 'choice')
  $('rsvp').innerHTML =
    invitation && !mine
      ? '<b>💌 ' +
        (invitation.accepted ? tr('waiting') : lines.ribbon[lang]) +
        '</b>' +
        '<div class="row">' +
        (invitation.accepted ? '' : button('attend', tr('attend'), 'primary')) +
        button('decline', tr('decline')) +
        '</div>'
      : ''
}
function celebrate(plan: Ceremony) {
  close()
  stage.ceremony(plan)
  hud()
  sound.fx('wedding')
  speak('wedding')
}
function update(ride = stage.state.ride) {
  save(g)
  stage.refresh(ride)
  hud()
}
function con(key: string) {
  return button(key, icon(key), 'tool', tr(key))
}
function context() {
  const target = need(g)
  const p = pet(g)
  const shortcut = () => wishControl(p, lang, 'pill wish')
  let html: string
  if (stage.room) {
    const useful =
      wishSpot(target) !== 'tree' &&
      near &&
      near !== 'leave' &&
      near !== stage.room.activity &&
      near !== 'sleep' &&
      near !== 'bath'
    html = useful
      ? button(near, icon(siteName(near)) + tr(siteName(near)), 'pill wish')
      : target && !(stage.state.area === 7 && (target === 'home' || target === 'wantBath'))
        ? shortcut()
        : ''
  } else if (stage.shore && trailState.done && !stage.state.ride)
    html =
      button(stage.shore.night ? 'travel:grove' : 'travel:bay', '↻ ' + tr('again'), 'pill wish') +
      (p && p.stage < 2 ? shortcut() : button('quest', icon('quest') + tr('quest'), 'pill'))
  else if (stage.racing || stage.park)
    html =
      (stage.park ? button('changeLevel', '★ ' + (stage.courseLevel + 1) + ' ⇄', 'pill wish', tr('levels')) : '') +
      button('end', '× ' + tr('end'), 'pill')
  else if (stage.state.ride === 4) html = button('land', icon('land') + tr('land'), 'pill wish')
  else if (stage.state.ride === 3 && canFly(pet(g)))
    html = button('ride:4', icon('fly') + tr('fly'), 'pill wish') + button('ride:0', icon('walk') + tr('walk'), 'pill')
  else if (stage.state.ride) html = button('ride:0', icon('walk') + tr('walk'), 'pill')
  else if (near.startsWith('house:')) html = button(near, icon(siteName(near)) + tr(siteName(near)), 'pill wish')
  else if (pet(g)?.stage === 2) html = button('ride:3', icon('ride') + tr('ride'), 'pill wish')
  else if (stage.shore) html = button('visit:spawn', icon('home') + tr('spawn'), 'pill')
  else if (target) html = shortcut()
  else html = button('claimNow', icon('gift') + tr('today'), 'pill welcome')
  // Walking by another villager changes 'near' even while mounted.
  // Keep the pressed node alive until release if the action is unchanged.
  if (html !== lastAction) {
    $('action').innerHTML = html
    lastAction = html
  }
}
function hud() {
  document.body.classList.toggle('island', !!stage.shore)
  document.body.classList.toggle('celebrating', stage.celebrating)
  document.body.classList.toggle('inside', !!stage.room)
  document.body.classList.toggle('focused', !!stage.room?.focus)
  document.body.classList.toggle('decorating', stage.room?.focus === 'decorate')
  $('playbar').innerHTML = stage.celebrating
    ? button('photo', icon('photo') + tr('photo')) + button('endParty', '✓ ' + tr('done'), 'pill wish')
    : stage.room
      ? roomControls(stage.room, g, a.slot, tr, !!stage.state.home?.owner)
      : ''
  weddingInvite()
  const air = stage.state.ride === 2 || stage.state.ride === 4
  document.body.classList.toggle('winged', stage.state.ride === 3 && canFly(pet(g)))
  const course = stage.racing || stage.park
  sound.music.scene(
    course ? 'skies' : stage.state.area === 5 ? 'seashell' : (stage.state.area || 0) >= 6 ? 'lanterns' : 'plaza',
  )
  document.documentElement.lang = lang
  document.title = tr('title')
  document.querySelector('meta[name=description]')!.setAttribute('content', tr('blurb'))
  document.body.classList.toggle('course', course)
  canvas.setAttribute('aria-label', tr('blurb'))
  const level = 1 + Math.floor(g.xp / 100)
  $('player').innerHTML = button(
    'wardrobe',
    img(portrait(g.style)) +
      '<span><strong>' +
      tr('title') +
      '</strong><span class="xp">' +
      icon('star') +
      level +
      '<i><b style="width:' +
      (g.xp % 100) +
      '%"></b></i></span></span>',
    'profile',
    tr('wardrobe') + ' · ' + tr('level') + ' ' + level,
  )
  $('settings').innerHTML =
    con('help') +
    con('sound') +
    button('language', lang.toUpperCase(), 'tool lang', tr('language') + ' · ' + LANG_LABEL[lang]) +
    con(sound.muted ? 'unmute' : 'mute') +
    '<a class="tool" aria-label="' +
    tr('exit') +
    '" title="' +
    tr('exit') +
    '" href="/">' +
    icon('exit') +
    '</a>'
  const completed = g.orders.indexOf(2)
  $('returnJob').innerHTML =
    completed < 0
      ? ''
      : button('job:' + completed, img(portrait(styleFor(jobs[completed].person + 1))) + '🎁 ' + tr('collect'))
  $('roomTools').innerHTML =
    stage.room && !stage.room.focus
      ? stage.room.sites
          .filter((pin) => pin.key.includes(':'))
          .map(({ key }) => button(key, icon(siteName(key)), 'tool', tr(siteName(key))))
          .join('')
      : ''
  $('left').innerHTML =
    button('gift', icon('gift'), 'tool' + (g.daily < dateKey(new Date()) ? ' alert' : ''), tr('gift')) +
    button(
      'quest',
      icon('quest') + '<b>' + g.quest.length + '/3</b>',
      'tool' + (g.quest.length === 3 ? ' alert' : ''),
      tr('quest'),
    )
  $('right').innerHTML = con('wardrobe') + con('emotes') + con('photo')
  $('dock').innerHTML = ['map', 'pets', 'garage', 'friends']
    .map((k) => button(k, icon(k) + '<span>' + tr(k) + '</span>', k === 'friends' && unread ? 'alert' : '', tr(k)))
    .join('')
  $('stick').setAttribute('aria-label', tr('stick'))
  $('jump').setAttribute('aria-label', tr(stage.racing ? 'boost' : air ? 'up' : 'jump'))
  $('jump').innerHTML = icon(stage.racing ? 'boost' : 'jump')
  $('down').innerHTML = icon('jump')
  $('down').hidden = !air
  $('down').setAttribute('aria-label', tr('down'))
  $('close').setAttribute('aria-label', tr('close'))
  if (!course && !stage.shore) $('mission').textContent = missionText = ''
  context()
}
$('down').onpointerdown = (e) => {
  $('down').setPointerCapture(e.pointerId)
  stage.descend(true)
}
$('down').onlostpointercapture = () => stage.descend(false)

const marks = new Map<string, HTMLElement>()
function markers() {
  const seen = new Set<string>()
  const wanted = wishSpot(need(g))
  const candidates = [...stage.targets].sort((a, b) => a[1][2] - b[1][2])
  const placed: number[][] = []
  if (!panel)
    for (const [k, [x, y, d]] of candidates) {
      const npc = k.startsWith('npc'),
        friend = k.startsWith('peer'),
        mine = k === 'myPet'
      if (mine || (npc && d > 5.85) || (k === 'tree' && k !== wanted) || (!friend && d > 18 && k !== wanted)) continue
      if (k === 'park' && Math.abs(x - innerWidth / 2) < 70 && stage.state.z > 0) continue
      const slot = k.startsWith('slot:')
      if (!slot && (x < 44 || x > innerWidth - 44 || y < 75 || y > innerHeight - 115)) continue
      if (
        !friend &&
        !stage.room &&
        Math.abs(x - innerWidth / 2) < innerHeight * 0.14 &&
        y > innerHeight * 0.39 &&
        near !== k
      )
        continue
      if (!friend && !slot && placed.some(([xx, yy]) => Math.abs(x - xx) < 82 && Math.abs(y - yy) < 55)) continue
      placed.push([x, y])
      seen.add(k)
      let el = marks.get(k)
      if (!el) {
        el = document.createElement('button')
        el.dataset.do = k
        marks.set(k, el)
        $('markers').append(el)
      }
      const variant = lang + String(k === wanted) + String(g.friends.length) + '-' + a.slot
      if (el.dataset.variant !== variant) {
        el.dataset.variant = variant
        const key = siteName(k)
        const n = Number(k.split(':')[1])
        el.innerHTML = slot
          ? String(n + 1)
          : friend || npc
            ? (friend ? '💬 ' : g.friends.includes(+k.slice(3)) ? '💜 ' : '') + tr(k)
            : icon(key) + '<span>' + tr(key) + '</span>'
        el.className = slot
          ? 'slot' + (n === a.slot ? ' chosen' : '')
          : (friend ? 'remote' : npc ? 'npc' : 'pin') + (k === wanted ? ' needed' : '')
        el.setAttribute('aria-label', tr(key) + (slot ? ' ' + (n + 1) : ''))
      }
      el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-100%)'
    }
  for (const [key, el] of marks)
    if (!seen.has(key)) {
      marks.delete(key)
      el.remove()
    }
  requestAnimationFrame(markers)
}

function draw(keepScroll = false) {
  if (!panel) return
  const body = $('body')
  const y = keepScroll ? body.scrollTop : 0
  $('heading').textContent = tr(panel === 'job' ? 'npc' + jobs[a.job].person : panel === 'npc' ? 'npc' + a.npc : panel)
  body.innerHTML =
    panel === 'sound'
      ? mixer(sound.mix, sound.music.active, sound.muted, tr)
      : menu(panel, g, a, lang, stage.state.x, stage.state.z, rivals())
  if (panel === 'sound' && !sound.muted) {
    body.insertAdjacentHTML('beforeend', mic.card())
    mic.draw()
  }
  if (panel === 'wedding') weddingInvite()
  if (panel === 'friends') online.render(body, peerId, coach.lesson === 'friends')
  body.scrollTop = y
}
const cues: Record<string, Cue> = {
  sound: 'sound',
  map: 'map',
  wardrobe: 'wardrobe',
  pets: 'pets',
  gift: 'gift',
  quest: 'quest',
  jobs: 'jobs',
  machine: 'machine',
  pickWish: 'chooseWish',
  wingLab: 'chooseWings',
  garage: 'garage',
  friends: 'friends',
  park: 'levels',
  race: 'boost',
  help: 'hints',
  basics: 'help',
  games: 'games',
  pairs: 'pairs',
  scoop: 'scoop',
  match: 'match',
  duel: 'challenge',
  hospital: 'heal',
  fish: 'cast',
  photo: 'photo',
  npc: 'hi',
  mall: 'wardrobe',
  emotes: 'dance',
  tree: 'tree',
  home: 'home',
  wedding: 'guests',
  advent: 'calendar',
}
function panelCue(key: string) {
  if (key === 'tree' && need(g) === 'wantLights') return request(pet(g))
  if (key === 'park' && need(g) === 'wantPark') return 'anyCloud'
  if (key === 'newEggs') return a.giftCount === 1 ? 'daily' : 'prize'
  if (key === 'npc') return a.topic
  return cues[key]
}
function open(key: string, cue?: Cue) {
  mic.stop()
  online.release()
  clearTimeout(future)
  stop()
  stage.pause()
  if (!panel) lastFocus = document.activeElement as HTMLElement
  if (panel === 'friends') online.close()
  if (panel === 'wedding' && invitation?.leader === online.self()) online.wedding('cancel')
  panel = key
  if (key === 'friends') {
    unread = false
    hud()
  }
  if (key === 'pets') {
    const winged = coach.lesson === 'fly' ? flyingFriend(g) : -1
    a.page = Math.floor((winged >= 0 ? winged : g.active) / 8)
  }
  if (key === 'photo') a.photo = stage.photo()
  if (key === 'npc') {
    a.topic = residents[a.npc][0]
    if ((a.topic === 'doctor' && !pet(g)?.stage) || (a.topic === 'arena' && !pet(g))) a.topic = 'hi'
  }
  if (key === 'wedding') a.invitees = a.invitees.filter((n) => n !== a.npc)
  if (key === 'machine') {
    a.picks = []
    a.expected = -1
  }
  if (key === 'pairs') a.pairs = pairsGame()
  if (key === 'scoop') a.shop = sundaeGame()
  if (key === 'match') a.board.fill(0)
  if (key === 'duel') a.round = []
  if (key === 'fish') {
    a.fish = 'cast'
    a.loot = ''
  }
  if (key === 'hospital') a.healed = []
  overlay.hidden = false
  overlay.dataset.panel = panel
  document.body.classList.add('inMenu')
  draw()
  $('close').focus({ preventScroll: true })
  sound.speak(cue ?? panelCue(key))
}
function close() {
  mic.stop()
  const finished = panel === 'hospital' && a.healed.length === 3
  clearTimeout(future)
  stop()
  if (panel === 'friends') online.close()
  if (panel === 'wedding' && invitation?.leader === online.self()) online.wedding('cancel')
  panel = ''
  overlay.hidden = true
  document.body.classList.remove('inMenu')
  lastFocus?.focus?.({ preventScroll: true })
  hud()
  if (finished) speak(request(pet(g)))
}
function finishCare(
  location: 'home' | 'hospital' | 'tree' | 'fish' | 'wantBath' | 'wantMix',
  cue: Cue,
  donor?: number,
) {
  const result = care(g, location, donor)
  const growth = result === 'hatch' || result === 'grown'
  const wings = location === 'wantMix'
  if (growth || wings) {
    close()
    if (stage.room?.focus) stage.room.refreshPet(pet(g))
    stage.wave()
    stage.cheer()
  }
  update()
  if (wings) inspect('machine')
  sound.fx(growth || wings ? 'win' : location === 'home' ? 'sleep' : result === 'againLights' ? 'twinkle' : 'ok')
  draw()
  announceCare(result, cue)
}
function rewardPlay(activity?: 'wantShells' | 'wantScoop' | 'wantPairs') {
  const result = activity && care(g, activity)
  setTask('games')
  g.xp += 15
  stage.cheer()
  sound.fx('win')
  update()
  return result
}
function showGift(count: 1 | 5) {
  a.giftCount = count
  open('newEggs')
  sound.fx('win')
}
function fish() {
  a.fish = 'wait'
  a.loot = ''
  sound.fx('fish')
  draw()
  future = window.setTimeout(
    () => {
      a.fish = 'pull'
      draw()
      sound.fx('ok')
      sound.speak('pull')
      future = window.setTimeout(() => {
        a.fish = 'cast'
        draw()
        sound.speak('retry')
      }, 2800)
    },
    1900 + Math.random() * 1800,
  )
}
function inspect(focus: RoomFocus, id?: string) {
  stage.pause()
  stop()
  stage.room?.inspect(focus, pet(g), id)
  hud()
}
function act(value: string) {
  const [key, arg] = value.split(':')
  const i = Number(arg)
  const p = pet(g)
  started = true
  if (key === 'micTest') {
    online.release()
    return void mic.press()
  }
  if (mic.active()) mic.stop()
  if (key === 'mute' || key === 'unmute') {
    stop()
    sound.toggle()
    if (sound.muted) online.silence()
    if (panel === 'friends' || panel === 'sound') draw(true)
    hud()
    return
  }
  if (key === 'language') {
    stop()
    lang = nextLang(lang)
    saveLang(lang)
    hud()
    draw(true)
    sound.speak(panel ? panelCue(panel) : p ? request(p) : 'welcome')
    return
  }
  if (key === 'close') return close()
  if (key !== 'note') sound.fx('tap')
  if (key.startsWith('peer')) {
    peerId = Number(key.slice(4))
    return open('friends')
  }
  if (key === 'friends') peerId = 0
  if (key === 'myPet') return open(p ? 'pets' : 'gift')
  if (key.startsWith('npc')) {
    a.npc = Number(key.slice(3))
    return open('npc')
  }
  if (key === 'house' || key === 'home' || value === 'visit:home') {
    close()
    stage.enter(key === 'house' ? 8 + i : 7)
    hud()
    speak(key === 'house' ? 'visit' : 'inside')
    return
  }
  if (key === 'visit' || Object.hasOwn(spots, key)) {
    const place = (arg || key) as keyof typeof spots
    if (key === 'visit' || near !== place || stage.state.ride || place === 'wedding') stage.teleport(place)
    hud()
    return place === 'spawn' ? close() : open(place)
  }
  switch (key) {
    case 'guide':
      close()
      if (!['sound', 'mic'].includes(arg)) {
        if (stage.celebrating) stage.endParty()
        if (stage.room?.focus) inspect('')
        if (stage.racing || stage.park || (stage.room && arg !== 'home') || (stage.shore && arg === 'jobs'))
          stage.teleport('spawn')
        hud()
      }
      coach.start(arg, online.count() > 0, sound.muted)
      return
    case 'voiceTest':
      if (sound.muted) return
      speak('soft')
      return
    case 'tune':
      sound.choose(arg as Tune | 'auto')
      draw(true)
      return
    case 'claimNow':
    case 'today': {
      const first = !p
      if (claim(g, new Date())) {
        close()
        update()
        stage.cheer()
        if (!first) return showGift(1)
        sound.fx('win')
        speak(request(pet(g)))
      }
      return
    }
    case 'job':
      a.job = i
      return open('job', g.orders[i] === 2 ? 'returnJob' : jobs[i].line)
    case 'resetJobs':
      if (g.orders.every((s) => s === 3)) {
        g.orders = jobs.map(() => 0)
        save(g)
        draw()
        sound.speak('jobs')
      }
      return
    case 'errand': {
      if (g.orders[i] === 2 && finishJob(g, i)) {
        update(0)
        open('pets', 'rare')
        sound.fx('win')
        return
      }
      if (takeJob(g, i)) save(g)
      if (g.orders[i] === 1) {
        if (jobs[i].goal === 'skyGoal') a.level = Math.max(1, a.level)
        if (jobs[i].goal === 'wash' && !p) return open('gift')
        return act(jobs[i].go)
      }
      return
    }
    case 'pickWish':
      if (p) open('pickWish')
      return
    case 'choose':
      if (!p || panel !== 'pickWish') return
      if (chooseWish(p, arg as Wish)) {
        save(g)
        hud()
      }
      return open('pets', request(p))
    case 'bubbleBath':
      if (!p) return open('gift')
      close()
      if (stage.state.area !== 7) stage.enter(7)
      return act('bath')
    case 'wingLab':
      if (need(g) !== 'wantMix') return
      a.helper = helpers.find((n) => n !== p.kind)!
      return open('wingLab')
    case 'helper':
      if (panel !== 'wingLab' || !helpers.some((n) => n === i) || p.kind === i) return
      a.helper = i
      draw(true)
      sound.fx('bubble')
      sound.speak(i === 11 ? 'owlWings' : i === 12 ? 'skyWings' : 'rainbowWings')
      return
    case 'mixNow':
      if (panel !== 'wingLab' || need(g) !== 'wantMix' || a.helper !== i) return
      stage.enter(8)
      return finishCare('wantMix', 'gotWings', i)
    case 'lab':
      stage.enter(8)
      hud()
      return open('machine')
    case 'pick': {
      const item = g.pets[i]
      if (!item || item.kind === 7 || a.expected !== -1) return
      const n = a.picks.indexOf(item)
      if (n !== -1) a.picks.splice(n, 1)
      else if (a.picks.length < 3) a.picks.push(item)
      else return sound.fx('back')
      const result = previewFusion(g, a.picks)
      if (result) sound.fx('ok')
      draw(!result)
      return
    }
    case 'reviewFusion': {
      const result = previewFusion(g, a.picks)
      if (result) {
        a.expected = result.kind
        draw()
        sound.speak('confirmFusion')
      }
      return
    }
    case 'revise':
      a.expected = -1
      draw()
      return
    case 'combine': {
      if (panel !== 'machine' || stage.room?.activity !== 'machine') return
      if (!combine(g, a.picks, a.expected)) return open('machine')
      a.expected = -1
      a.picks = []
      close()
      update(0)
      inspect('machine')
      sound.fx('win')
      speak('fused')
      return
    }
    case 'prize':
      if (reward(g)) {
        update()
        showGift(5)
      }
      return
    case 'door':
      if (advent(g, new Date(), i)) {
        update()
        if (i % 3 === 0) return showGift(1)
        sound.fx('win')
        speak('wow')
        draw(true)
      }
      return
    case 'finale':
      if (winterPrize(g, new Date(), rivals())) {
        g.active = g.pets.length - 1
        update()
        open('pets', 'win')
      }
      return
    case 'salon':
      a.category = 'hair'
      return open('wardrobe')
    case 'tab':
      a.category = arg as typeof a.category
      draw(true)
      return
    case 'look':
      g.style[a.category] = i
      update()
      draw(true)
      return
    case 'done':
      close()
      stage.wave()
      speak('look')
      return
    case 'newPet':
      if (panel !== 'newEggs' || i < g.pets.length - a.giftCount || !g.pets[i]) return
      g.active = i
      update(0)
      return open('pets', request(pet(g)))
    case 'pet':
      g.active = i
      update(0)
      draw()
      sound.speak(request(pet(g)))
      return
    case 'wear':
      p.wear = i
      update()
      draw(true)
      sound.speak('look')
      return
    case 'page':
      a.page += i
      draw(true)
      return
    case 'land':
      stage.land()
      speak('land')
      return
    case 'ride':
      if (i === 4 && !canFly(p)) return
      if (stage.racing || stage.park || stage.room) stage.teleport('spawn')
      close()
      update(i)
      speak(i === 3 && canFly(p) ? 'wings' : (['walk', 'car', 'plane', 'ride', 'takeoff'] as const)[i])
      return
    case 'snow':
      if (a.healed.includes(i)) return
      a.healed.push(i)
      sound.fx('ok')
      if (a.healed.length === 3) finishCare('hospital', 'cured')
      else draw()
      return
    case 'cast':
      return fish()
    case 'early':
      clearTimeout(future)
      a.fish = 'cast'
      draw()
      speak('retry')
      return
    case 'pull':
      if (a.fish !== 'pull') return
      clearTimeout(future)
      a.fish = 'caught'
      a.loot = ['🐠', '🪙', '🦀', '🐟', '💎', '👢'][Math.floor(Math.random() * 6)]
      g.xp += 5
      setTask('fish')
      finishCare('fish', 'caught')
      return
    case 'travel':
      close()
      trailState = { count: 0, done: false }
      missionText = ''
      stage.travel(arg === 'bay' ? 5 : 6)
      hud()
      speak(arg === 'bay' ? 'bay' : 'grove')
      return
    case 'leave':
      stop()
      stage.leave()
      hud()
      return
    case 'decorate':
      if (stage.state.home?.owner) return
      inspect('decorate')
      speak('decor')
      return
    case 'slot':
      a.slot = i
      hud()
      return
    case 'place':
    case 'wall':
      if (key === 'wall') g.wall = i
      else g.room[a.slot] = i
      save(g)
      stage.redecorate()
      sound.fx('ok')
      hud()
      if (key === 'place') speak('place')
      return
    case 'resume': {
      const finished = stage.room?.focus === 'sleep' || stage.room?.focus === 'machine' || stage.room?.key === 'rinse'
      const place = stage.room?.focus === 'decorate' ? furniture[g.room[a.slot]] + ':' + a.slot : ''
      inspect('')
      if (place) stage.faceItem(place)
      if (finished && p && p.stage !== 2) speak(request(p))
      return
    }
    case 'sleep':
      if (!p) return open('gift')
      inspect('sleep')
      finishCare('home', 'sleep')
      return
    case 'bath':
      if (!p) return open('gift')
      inspect('bath')
      speak('soap')
      return
    case 'soap':
    case 'rinse':
      if (stage.room?.focus !== 'bath' || stage.room.key === 'rinse' || (key === 'rinse' && !stage.room.foam)) return
      stage.room.direct(key)
      sound.fx('bubble')
      if (key === 'rinse') {
        const ready = reachGoal(g, 'wash')
        return finishCare('wantBath', ready ? 'returnJob' : 'clean')
      } else if (stage.room.foam === 1) speak('rinse')
      hud()
      return
    case 'theatre':
      inspect('theatre', value)
      speak('stage')
      return
    case 'puppet0':
    case 'puppet1':
    case 'duet':
      stage.room?.direct(key)
      sound.fx(key === 'duet' ? 'wedding' : 'ok')
      return
    case 'piano':
      inspect('piano', value)
      speak('piano')
      return
    case 'note':
      if (lastCue === 'piano') stop()
      lastCue = undefined
      sound.fx('note' + i)
      return
    case 'cake':
      return act('scoop')
    case 'bookcase':
      return act('pairs')
    case 'telescope':
      return act('travel:grove')
    case 'disco':
      return act('dance')
    case 'light':
      g.lights = true
      stage.light()
      close()
      stage.cheer()
      finishCare('tree', 'light')
      return
    case 'changeLevel':
      a.level = stage.courseLevel
      return open('park')
    case 'level':
      a.level = i
      draw(true)
      sound.speak(routes[i].cue)
      return
    case 'run': {
      const run = arg === 'park' ? 'park' : 'race'
      close()
      stage.teleport(run, run, a.level)
      hud()
      speak(run === 'park' ? routes[a.level].cue : run)
      return
    }
    case 'end':
      stage.teleport(stage.park ? 'park' : 'race')
      hud()
      return
    case 'card': {
      const flip = a.pairs.flip(i)
      if (!flip) return
      if (flip === 'miss') {
        future = window.setTimeout(() => {
          a.pairs.open.length = 0
          draw(true)
          sound.fx('back')
        }, 960)
      } else if (flip === 'win') {
        g.records[2] = Math.min(g.records[2] || Infinity, a.pairs.turns)
        announceCare(rewardPlay('wantPairs'), 'win')
      } else if (flip === 'pair') sound.fx('ok')
      draw(true)
      return
    }
    case 'flavour': {
      const order = a.shop.scoop(i)
      if (!order) return
      if (order === 'win') {
        g.records[3] = Math.min(g.records[3] || Infinity, a.shop.mistakes + 1)
        announceCare(rewardPlay('wantScoop'), 'win')
      } else sound.fx(order === 'served' ? 'ok' : order === 'miss' ? 'back' : 'bubble')
      draw(true)
      return
    }
    case 'serve':
      a.shop.advance()
      draw(true)
      return
    case 'cell': {
      if (winner(a.board) || a.board[i]) return
      a.board[i] = 1
      if (!winner(a.board)) a.board[bot(a.board)] = 2
      const result = winner(a.board)
      if (result === 1) rewardPlay()
      if (result) sound.speak(result === 1 ? 'win' : 'retry')
      draw()
      return
    }
    case 'hand': {
      if (a.round.length || !p) return
      const other = Math.floor(Math.random() * 3),
        r = (i - other + 3) % 3
      a.round = [i, other, r]
      if (r === 1) {
        g.pets.push({ kind: a.npc % 7, wear: 0, stage: 1, progress: 2, plan: nextPlan() })
        rewardPlay()
      }
      draw()
      sound.speak(r === 1 ? 'win' : 'retry')
      return
    }
    case 'scarf':
      if (p) {
        p.wear = 1
        update()
        open('pets', 'warm')
      }
      return
    case 'add':
      if (!g.friends.includes(a.npc)) {
        g.friends.push(a.npc)
        g.xp += 5
      }
      a.topic = 'bond'
      save(g)
      hud()
      draw()
      sound.speak('bond')
      return
    case 'wave':
    case 'dance': {
      const n = panel === 'npc' ? a.npc : -1
      close()
      stage[key](n)
      speak(key === 'wave' ? 'hi' : 'dance')
      return
    }
    case 'inviteGroup':
      return online.wedding('invite')
    case 'cancelGroup':
      return online.wedding('cancel')
    case 'attend':
      return online.wedding('join')
    case 'decline':
      return online.wedding('decline')
    case 'inviteGuest':
      if (a.invitees.includes(i)) a.invitees = a.invitees.filter((id) => id !== i)
      else if (a.invitees.length < 6) {
        a.invitees.push(i)
        sound.fx('ok')
      } else return sound.fx('back')
      draw(true)
      return
    case 'endParty':
      stage.endParty()
      stop()
      hud()
      return
    case 'guest':
      a.npc = (a.npc + i + 16) % 16
      a.invitees = a.invitees.filter((n) => n !== a.npc)
      draw()
      return
    case 'party':
      if (invitation?.leader === online.self()) return online.wedding('start', a.npc, a.invitees)
      return celebrate({ partner: a.npc, guests: a.invitees, host: g.style, friends: [] })
    default:
      open(key)
  }
}

// Some touch WebKit versions update a range without committing "change"
// until it loses focus. Settle the most recent adjustment once, either way.
let adjusted: HTMLInputElement | undefined
let feedback = 0
function settle(slider: HTMLInputElement) {
  if (slider !== adjusted) return
  adjusted = undefined
  clearTimeout(feedback)
  if (panel !== 'sound' || !slider.isConnected || document.hidden) return
  const channel = slider.dataset.channel
  if (channel === 'voice' && !coach.adjusted()) sound.speak('soft')
  if (channel === 'effects') sound.fx('ok')
}
$('body').addEventListener('input', (e) => {
  const slider = e.target as HTMLInputElement
  const channel = slider.dataset.channel as Channel
  if (!channel) return
  sound.set(channel, slider.valueAsNumber)
  slider.parentElement!.querySelector('output')!.textContent = slider.value + '%'
  adjusted = slider
  clearTimeout(feedback)
  feedback = window.setTimeout(() => settle(slider), 350)
})
$('body').addEventListener('change', (e) => settle(e.target as HTMLInputElement))
// WebKit may only grant playback on the end of the first touch.
document.addEventListener('pointerup', () => sound.wake(), { passive: true })
document.addEventListener('keydown', (e) => {
  if (!e.repeat) sound.wake()
})
document.addEventListener('click', (e) => {
  const target = (e.target as Element).closest<HTMLElement>('[data-do]')
  if (target) act(target.dataset.do!)
  if (e.target === overlay) close()
  coach.clicked(e.target as HTMLElement, target?.dataset.do)
})
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (coach.active()) {
      coach.stop()
      stop()
      return
    }
    if (panel) close()
    else if (stage.celebrating) act('endParty')
    else if (stage.room?.focus) act('resume')
    else if (stage.room) act('leave')
    else if (stage.shore) act('visit:spawn')
    else if (stage.park || stage.racing) act('end')
  }
})
function hide() {
  coach.stop()
  mic.stop()
  stop()
  sound.hush()
  online.silence()
  stage.pause()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hide()
})
window.addEventListener('pagehide', (e) => {
  hide()
  if (!e.persisted) {
    sound.destroy()
    online.destroy()
  }
})
if (g.lights) stage.light()
hud()
markers()
if (online.invited()) open('friends', 'join')
