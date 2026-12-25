import '../no-zoom'
import './style.css'
import './play.css'
import { isLang, loadLang, saveLang, type Lang } from '../languages.ts'
import {
  buy,
  food,
  gifts,
  handheld,
  isMember,
  loadHome,
  location,
  loose,
  move,
  rooms,
  saveHome,
  turn,
  type Gift,
  type Levels,
  type Loose,
  type Piece,
  type Room,
} from './home.ts'
import { lines, type Line } from './voice-lines.ts'
import { draw, get, page, pieceNode, props, resize, root } from './view.ts'
import { combine, putDown, touch, type Reaction } from './actions.ts'
import { controls } from './controls.ts'
import { caption, feedback, flip, forget, point, sparkle } from './effects.ts'
import { hints, modal, panels, sheet, type Hint, type Panel } from './dialogs.ts'
import { takePhoto } from './album.ts'
import { MusicBox } from './audio.ts'

const home = loadHome()
let lang = loadLang()
let selected: Piece | undefined
let smile = 0
let firstHelp = 0
const mix = new MusicBox(home, (active) => root.classList.toggle('speaking', active))
const prime = () => mix.prime()
const render = (happy = false) => draw(home, lang, happy)

function say(line: Line) {
  const spoken = lines[line][lang]
  if (modal.open) {
    const status = modal.querySelector('[role=status]') || document.createElement('p')
    status.setAttribute('role', 'status')
    status.textContent = spoken
    status.className = 'modal-note'
    modal.querySelector('section')!.append(status)
  } else caption(spoken)
  mix.speak(line, lang)
}
function ready(id?: Piece) {
  clearTimeout(firstHelp)
  point(undefined)
  if (selected) pieceNode(selected)?.classList.remove('held')
  selected = id
  if (selected) pieceNode(selected)?.classList.add('held')
}

function respond(result: Reaction, released?: Piece) {
  const before = props
  ready()
  clearTimeout(smile)
  const happy = result.to === 'cat' && result.line !== 'tucked'
  saveHome(home)
  render(happy)
  if (happy) smile = window.setTimeout(() => render(), result.line === 'fed' ? 2540 : 1350)
  if (result.cue) mix.play(result.cue)
  if (result.grew) mix.play('grow')
  else if (result.coins) mix.play('coin')
  if (result.line) say(result.line)
  ready(result.select)
  feedback(home, result, before, released)
}

function press(id: Piece) {
  // Tapping a toy has already played catch. A following tap on the kitten
  // starts a new gesture (for instance, pet him and then tuck him in).
  if (id === 'cat' && (selected === 'yarn' || selected === 'ball' || selected === 'bunny')) ready()
  if (id === 'table' && selected && (isMember(food, selected) || isMember(handheld, selected))) {
    const table = props.find((obj) => obj.id === 'table')!
    return drop(selected, 'table', (table.x - table.w * 0.14) / page.w, 0)
  }
  const pair = selected && selected !== id ? combine(home, selected, id) : undefined
  respond(pair || touch(home, id, id === selected))
}

function drop(id: Piece, target: Piece | undefined, x: number, y: number) {
  if (target === 'table' && (isMember(food, id) || isMember(handheld, id))) {
    const table = props.find((obj) => obj.id === 'table')!
    const relative = Math.min(0.89, Math.max(0.11, (x * page.w - table.x) / table.w + 0.5))
    move(home, id, { dock: 'table', x: relative })
    respond({ line: 'table', cue: 'bell', to: id })
    return
  }
  const combined = target ? combine(home, id, target) : undefined
  if (combined) respond(combined, id)
  else if (isMember(loose, id)) respond(putDown(home, id, x, y), id)
  else if (id === 'tulip' || id === 'rose' || id === 'daisy') respond(touch(home, id))
  else respond({ line: 'dress', point: 'girl', select: id })
}

function cleanup() {
  cancelGesture()
  ready()
  clearTimeout(smile)
  forget()
  mix.stopVoice()
  if (modal.open) modal.close()
}
function go(next: Room | number, carrying?: Loose, message?: Line) {
  cleanup()
  const i = rooms.indexOf(home.room)
  const dest = typeof next === 'number' ? rooms[(i + next + rooms.length) % rooms.length] : next
  const forward = typeof next === 'number' ? next > 0 : rooms.indexOf(dest) > i
  if (dest !== home.room) {
    flip(forward ? 1 : -1)
    turn(home, dest, carrying)
    mix.play('page')
  }
  saveHome(home)
  render()
  say(message || dest)
  if (carrying) point(carrying)
}

function guide(which: Hint) {
  const start = (room: Room, text: Line, a: Piece, b?: Piece | 'tab') => {
    go(room, undefined, text)
    point(a, b)
  }
  switch (which) {
    case 'pet':
      return start(home.room, 'kitten', 'cat')
    case 'move':
      return start(home.room, 'hintMove', 'girl', 'cat')
    case 'nap':
      return start('room', 'hintBed', 'cat', 'bed')
    case 'feed':
      home.fridge = true
      delete home.places.fish
      return start('kitchen', 'hintFeed', 'fish', 'cat')
    case 'play':
      delete home.places.yarn
      return start('room', 'hintPlay', 'yarn', 'cat')
    case 'earn':
      home.leaves = true
      delete home.places.broom
      return start('room', 'hintCoin', 'broom', 'leaves')
    case 'closet':
      home.wardrobe = true
      return start('closet', 'dress', 'fairy', 'girl')
    case 'garden': {
      delete home.places.can
      const fresh = (['tulip', 'daisy', 'rose'] as const).find(
        (id) => !home.picked.includes(id) && !home.bloomed.includes(id)
      )
      if (fresh) return start('garden', 'water', 'can', fresh)
      return start('garden', 'pick', home.bloomed[0], 'basket')
    }
    case 'holding':
      delete home.places.bunny
      return start('room', 'holding', 'bunny', 'girl')
    case 'carry':
      delete home.places.bunny
      return start('room', 'hintPage', 'bunny', 'tab')
  }
}

function open(panel: Panel) {
  const wasOpen = modal.open
  ready()
  forget()
  mix.stopVoice()
  if (!wasOpen) cancelGesture()
  sheet(panel, home, lang)
  mix.play('open')
  if (panel === 'language') return
  if (panel === 'heart') say(home.stage === 3 ? 'happy' : 'album')
  else if (panel === 'camera') say(home.met ? 'photos' : 'photo')
  else say(panel)
}

function gift(id: Gift) {
  const own = home.gifts.includes(id)
  if (!own && !buy(home, id)) {
    mix.play('tap')
    say('need')
    get('dialog [data-hint=earn]').classList.add('attention')
    return
  }
  if (id === 'bow' && own) home.bow = !home.bow
  const response = !own ? 'buy' : id === 'ball' ? 'play' : id === 'bow' && !home.bow ? 'happy' : id
  const dest = id === 'bow' ? home.room : location(home, id)
  go(dest, undefined, response)
  const item = id === 'bow' ? 'cat' : id
  const found = props.find((obj) => obj.id === item)
  if (found) sparkle(found, !own)
  point(item)
  mix.play('magic')
}

function locale(next: Lang) {
  cleanup()
  lang = next
  saveLang(lang)
  try {
    const url = new URL(window.location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next)
      history.replaceState(null, '', url)
    }
  } catch {
    /* Local preference still applies. */
  }
  render()
  say(home.room)
}

function run(cmd: string) {
  if (isMember(panels, cmd)) return open(cmd)
  if (cmd === 'close') {
    cleanup()
    mix.play('close')
  }
  if (cmd === 'prev' || cmd === 'next') go(cmd === 'prev' ? -1 : 1)
  if (cmd === 'mute') {
    ready()
    cancelGesture()
    home.muted = !home.muted
    mix.quiet()
    saveHome(home)
    render()
    if (modal.open) sheet('sound', home, lang)
    if (!home.muted) {
      prime()
      say('sound')
    }
  }
  if (cmd === 'music') {
    const response = touch(home, 'music')
    mix.levels()
    if (modal.open) sheet('sound', home, lang)
    respond(response)
  }
  if (cmd === 'arrange') {
    home.places = {}
    home.wardrobe = home.fridge = true
    go(home.room, undefined, 'tidy')
    mix.play('magic')
  }
  if (cmd === 'photo') {
    cleanup()
    takePhoto(home, page)
    mix.play('shutter')
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      get('.shade').animate?.([{ backgroundColor: '#fff9eacc' }, { backgroundColor: 'transparent' }], { duration: 420 })
    sheet('camera', home, lang, 0)
    say('photo')
  }
}

const cancelGesture = controls(home, {
  prime,
  press,
  drop,
  go,
  ready,
  selected: () => selected,
  floor: (x, y) => {
    if (selected && isMember(loose, selected)) drop(selected, undefined, x, y)
    else ready()
  },
  pop: (el) => {
    prime()
    el.remove()
    mix.play('pop')
  },
})

root.addEventListener('click', (e) => {
  const target = e.target as HTMLElement
  const button = target.closest<HTMLElement>('button')
  if (target.closest('a')) {
    mix.quiet()
    return
  }
  if (target === modal) return run('close')
  if (!button || button.dataset.piece || button.classList.contains('bubble')) return
  const data = button.dataset
  if (data.do !== 'mute') prime()
  if (isMember(rooms, data.page)) return go(data.page, isMember(loose, selected) ? selected : undefined)
  if (isMember(gifts, data.gift)) return gift(data.gift)
  if (isMember(hints, data.hint)) return guide(data.hint)
  if (isLang(data.lang)) return locale(data.lang)
  if (data.print != null) {
    mix.play('page')
    sheet('camera', home, lang, Number(data.print))
    return
  }
  if (data.do) run(data.do)
})
modal.addEventListener('cancel', (e) => {
  e.preventDefault()
  cleanup()
})
modal.addEventListener('input', (e) => {
  const slider = e.target as HTMLInputElement
  const key = slider.dataset.volume as keyof Levels
  if (!key) return
  home.levels[key] = slider.valueAsNumber
  if (key === 'speech') mix.stopVoice()
  if (key === 'music') home.music = slider.valueAsNumber > 0
  slider.parentElement!.querySelector('output')!.textContent = slider.value
  prime()
  mix.levels()
  saveHome(home)
})
modal.addEventListener('change', (e) => {
  const key = (e.target as HTMLInputElement).dataset.volume
  if (key === 'speech') say('sound')
  if (key === 'effects') mix.play('magic')
  if (key === 'music') {
    get('dialog [data-do=music]').setAttribute('aria-pressed', String(home.music))
    get('dialog [data-do=music] i').hidden = !home.music
    render()
  }
})
function resizeBook(force = false) {
  if (!resize(force)) return
  cancelGesture()
  if (selected) ready()
  else point(undefined)
  render()
}
function hide() {
  cancelGesture()
  forget()
  ready()
  clearTimeout(smile)
  mix.quiet()
}
// WebKit can execute the module before the book's stylesheet has arrived.
// The parent then grows without a viewport resize, including on warm reloads.
if (typeof ResizeObserver === 'function') new ResizeObserver(() => resizeBook()).observe(get('#space'))
window.addEventListener('load', () => resizeBook())
window.addEventListener('resize', () => resizeBook())
window.addEventListener('pagehide', (e) => {
  hide()
  if (!e.persisted) mix.destroy()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hide()
  else resizeBook(true)
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted) resizeBook(true)
})
resizeBook()
if (!home.met && !home.hearts.length && !home.stage && home.room === 'room') {
  firstHelp = window.setTimeout(() => point('girl', 'cat'), 2950)
}
