import '@fontsource/nunito/cyrillic-900.css'
import '@fontsource/nunito/latin-900.css'
import '@fontsource/nunito/cyrillic-700.css'
import '@fontsource/nunito/latin-700.css'
import './style.css'
import { loadLang, saveLang, nextLang, LANG_LABEL } from '../languages.ts'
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
import { species } from './pets.ts'
import { portrait } from './actor.ts'
import { spots } from './village.ts'
import { world } from './world.ts'
import { icon } from './icons.ts'
import { audio } from './audio.ts'
import { createOnline, type Peer } from './online.ts'

let lang = loadLang()
const tr = (s: string) => text(s, lang)
const $ = (id: string) => document.getElementById(id)!
const g = load()
const sound = audio(() => lang)
const canvas = $('world') as HTMLCanvasElement
const overlay = $('overlay')
let panel = '',
  near = '',
  unread = false,
  peerId = 0
const a = activity()
let peers: Peer[] = []
let toastTimer = 0,
  future = 0,
  lastCue: Cue | undefined
let missionText = ''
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
  if (!panel && !lastCue) speak(need(g) || 'welcome')
}
canvas.addEventListener('pointerdown', bindWake, { once: true })
$('stick').addEventListener('pointerdown', bindWake, { once: true })
$('jump').addEventListener('pointerdown', bindWake, { once: true })
window.addEventListener('keydown', bindWake, { once: true })
$('toast').onclick = () => speak(lastCue, $('toast').textContent || '')
function setTask(task: Task) {
  if (!g.quest.includes(task)) g.quest.push(task)
}
function won(game: 'park' | 'race', score: number) {
  const passed = game === 'park' || score <= 35
  if (game === 'race' && (!g.best || score < g.best)) g.best = score
  if (passed) {
    g.xp += 25
    setTask('race')
    stage.cheer()
    sound.fx('win')
  }
  save(g)
  hud()
  const cue = passed ? 'win' : 'retry'
  speak(cue, lines[cue][lang] + (game === 'race' ? ' ' + score.toFixed(1) + ' s' : ''))
}
function progress(n: number, total: number, time: number) {
  const next =
    (stage.park ? '☁️' : '🏁') +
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
function create() {
  try {
    return world(canvas, g, {
      action: act,
      near: (k) => {
        near = k
        context()
      },
      progress,
      won,
      paused: () => !!panel || document.hidden,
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
  muted: () => sound.muted,
  state: () => stage.state,
  peers: (list) => {
    peers = list
    stage.peers(list)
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
    stage.meet(friend)
    hud()
    speak('hi')
  },
  trade: (sent, received) => {
    const p = pet(g)
    if (
      !p ||
      p.kind === 7 ||
      received.kind === 7 ||
      sent.kind !== p.kind ||
      sent.stage !== p.stage ||
      sent.wear !== p.wear ||
      (p.progress || 0) !== (sent.progress || 0)
    )
      return false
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
  const action = $('action')
  if (stage.racing || stage.park) action.innerHTML = button('end', '× ' + tr('end'), 'pill')
  else if (stage.state.ride) action.innerHTML = button('ride:0', icon('walk') + tr('walk'), 'pill')
  else if (pet(g)?.stage === 2) action.innerHTML = button('ride:3', icon('ride') + tr('ride'), 'pill wish')
  else if (target)
    action.innerHTML = button('visit:' + target, icon(target) + tr(target), 'pill wish', lines[target][lang])
  else action.innerHTML = button('claimNow', icon('gift') + tr('today'), 'pill welcome')
}
function hud() {
  const air = stage.state.ride === 2
  const course = stage.racing || stage.park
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
    button('language', lang.toUpperCase(), 'tool lang', tr('language') + ' · ' + LANG_LABEL[lang]) +
    con(sound.muted ? 'unmute' : 'mute') +
    '<a class="tool" aria-label="' +
    tr('exit') +
    '" title="' +
    tr('exit') +
    '" href="/">' +
    icon('exit') +
    '</a>'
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
  if (!course) $('mission').textContent = missionText = ''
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
  const wanted = need(g)
  const candidates = [...stage.targets].sort((a, b) => a[1][2] - b[1][2])
  const placed: number[][] = []
  if (!panel)
    for (const [k, [x, y, d]] of candidates) {
      const npc = k.startsWith('npc'),
        friend = k.startsWith('peer'),
        mine = k === 'myPet'
      if (mine || (npc && d > 5.85) || (k === 'tree' && k !== wanted) || (!friend && d > 18 && k !== wanted)) continue
      if (k === 'park' && Math.abs(x - innerWidth / 2) < 70 && stage.state.z > 0) continue
      if (x < 44 || x > innerWidth - 44 || y < 75 || y > innerHeight - 115) continue
      if (!friend && Math.abs(x - innerWidth / 2) < innerHeight * 0.14 && y > innerHeight * 0.39 && near !== k) continue
      if (!friend && placed.some(([xx, yy]) => Math.abs(x - xx) < 82 && Math.abs(y - yy) < 55)) continue
      placed.push([x, y])
      seen.add(k)
      let el = marks.get(k)
      if (!el) {
        el = document.createElement('button')
        el.dataset.do = k
        marks.set(k, el)
        $('markers').append(el)
      }
      const variant = lang + String(k === wanted) + String(g.friends.length)
      if (el.dataset.variant !== variant) {
        el.dataset.variant = variant
        el.innerHTML =
          friend || npc
            ? (friend ? '💬 ' : g.friends.includes(+k.slice(3)) ? '💜 ' : '') + tr(k)
            : icon(k) + '<span>' + tr(k) + '</span>'
        el.className = (friend ? 'remote' : npc ? 'npc' : 'pin') + (k === wanted ? ' needed' : '')
        el.setAttribute('aria-label', tr(k))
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
  $('heading').textContent = tr(panel === 'npc' ? 'npc' + a.npc : panel)
  body.innerHTML = menu(panel, g, a, lang, stage.state.x, stage.state.z, rivals())
  if (panel === 'friends') online.render(body, peerId)
  body.scrollTop = y
}
const cues: Record<string, Cue> = {
  map: 'map',
  wardrobe: 'wardrobe',
  pets: 'pets',
  gift: 'gift',
  quest: 'quest',
  garage: 'garage',
  friends: 'friends',
  park: 'park',
  race: 'boost',
  help: 'help',
  games: 'games',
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
  wedding: 'wedding',
  advent: 'calendar',
}
function open(key: string, cue: Cue | undefined = cues[key]) {
  clearTimeout(future)
  stop()
  stage.pause()
  if (!panel) lastFocus = document.activeElement as HTMLElement
  if (panel === 'friends') online.close()
  panel = key
  if (key === 'friends') {
    unread = false
    hud()
  }
  if (key === 'pets') a.page = Math.floor(g.active / 8)
  if (key === 'photo') a.photo = stage.photo()
  if (key === 'npc') {
    a.topic = residents[a.npc][0]
    if ((a.topic === 'doctor' && !pet(g)?.stage) || (a.topic === 'arena' && !pet(g))) a.topic = 'hi'
    cue = a.topic
  }
  if (key === 'match') a.board.fill(0)
  if (key === 'duel') a.round = []
  if (key === 'fish') {
    a.fish = 'cast'
    a.loot = ''
  }
  if (key === 'hospital') a.healed = []
  if (key === 'home') a.bed = false
  overlay.hidden = false
  overlay.dataset.panel = panel
  document.body.classList.add('inMenu')
  draw()
  $('close').focus({ preventScroll: true })
  sound.speak(cue)
}
function close() {
  const finished = (panel === 'hospital' && a.healed.length === 3) || (panel === 'home' && a.bed)
  clearTimeout(future)
  stop()
  if (panel === 'friends') online.close()
  panel = ''
  overlay.hidden = true
  document.body.classList.remove('inMenu')
  lastFocus?.focus?.({ preventScroll: true })
  hud()
  if (finished) speak(need(g))
}
function finishCare(location: string, cue: Cue) {
  const growth = care(g, location)
  sound.fx(growth ? 'win' : location === 'home' ? 'sleep' : 'ok')
  if (growth) {
    close()
    stage.wave()
    stage.cheer()
  }
  update()
  draw()
  speak(growth || cue)
}
function rewardPlay() {
  setTask('games')
  g.xp += 15
  stage.cheer()
  sound.fx('win')
  update()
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
function act(value: string) {
  const [key, arg] = value.split(':')
  const i = Number(arg)
  const p = pet(g)
  started = true
  if (key === 'mute' || key === 'unmute') {
    stop()
    sound.toggle()
    if (sound.muted) online.silence()
    if (panel === 'friends') draw(true)
    hud()
    return
  }
  if (key === 'language') {
    stop()
    lang = nextLang(lang)
    saveLang(lang)
    hud()
    draw(true)
    sound.speak(panel === 'npc' ? a.topic : panel ? cues[panel] : need(g) || 'welcome')
    return
  }
  if (key === 'close') return close()
  sound.fx('tap')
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
  if (key === 'visit' || Object.hasOwn(spots, key)) {
    const place = (arg || key) as keyof typeof spots
    if (key === 'visit' || near !== place || stage.state.ride || place === 'wedding') stage.teleport(place)
    hud()
    return place === 'spawn' ? close() : open(place)
  }
  switch (key) {
    case 'claimNow':
    case 'today': {
      const first = !p
      if (claim(g, new Date())) {
        close()
        update()
        stage.cheer()
        sound.fx('win')
        speak(first ? 'hospital' : 'daily')
      }
      return
    }
    case 'prize':
      if (reward(g)) {
        update()
        open('pets', 'prize')
        sound.fx('win')
      }
      return
    case 'door':
      if (advent(g, new Date(), i)) {
        update()
        sound.fx('win')
        speak(i % 3 ? 'wow' : 'daily')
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
      sound.speak('look')
      return
    case 'done':
      close()
      stage.wave()
      speak('look')
      return
    case 'pet':
      g.active = i
      update(0)
      draw(true)
      sound.speak(need(g))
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
    case 'ride':
      if (stage.racing || stage.park) stage.teleport('spawn')
      close()
      update(i)
      speak((['walk', 'car', 'plane', 'ride'] as const)[i])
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
    case 'wall':
      g.wall = i
      save(g)
      draw()
      sound.speak('look')
      return
    case 'sleep':
      a.bed = true
      finishCare('home', 'sleep')
      return
    case 'light':
      g.lights = true
      stage.light()
      close()
      stage.cheer()
      finishCare('tree', 'light')
      return
    case 'run': {
      const run = arg === 'park' ? 'park' : 'race'
      close()
      stage.teleport(run, run)
      hud()
      speak(run)
      return
    }
    case 'end':
      stage.teleport(stage.park ? 'park' : 'race')
      hud()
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
        g.pets.push({ kind: a.npc % 7, wear: 0, stage: 1, progress: 2 })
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
    case 'guest':
      a.npc = (a.npc + i + 16) % 16
      draw()
      return
    case 'party':
      close()
      stage.ceremony(a.npc)
      sound.fx('wedding')
      speak('wedding')
      return
    default:
      open(key)
  }
}

document.addEventListener('click', (e) => {
  const target = (e.target as Element).closest<HTMLElement>('[data-do]')
  if (target) act(target.dataset.do!)
  if (e.target === overlay) close()
})
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (panel) close()
    else if (stage.park || stage.racing) act('end')
  }
})
function hide() {
  stop()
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
if (online.invited()) open('friends')
