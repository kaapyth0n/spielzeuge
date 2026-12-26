import { pickLang, type Lang } from '../languages'
import { lines, type LineId, type Speaker } from './voice-lines'
import { names, ui } from './text'
import { label, padless, pads, type Button } from './controls'
import { firstLang } from './save'
import { sound } from './sound'

// The frame around the game: captions, choices, black screens, pause.
export const root = document.querySelector<HTMLElement>('#game')!
root.innerHTML = `<div id="stage"></div><div id="hud"></div><div id="bars"><i></i><i></i></div>
<div id="caption" aria-live="polite"></div><div id="hint" aria-live="polite"></div><div id="card"></div><div id="menu"></div><div id="fade"></div>
<nav id="corner"><button id="skip" hidden></button><button id="hold" hidden aria-label="Pause">❚❚</button><button id="mute"></button></nav>
<div id="turn"><span></span></div>`
const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!
export const stage = $('#stage')
export const hud = $('#hud')
export let lang: Lang = firstLang()
export const tr = (t: Record<Lang, string>) => t[lang]
const heard = new Set<() => void>()
export const onLang = (f: () => void) => heard.add(f)
export function setLang(next: Lang) {
  lang = next
  pickLang(next)
  frame()
  for (const f of heard) f()
}
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
export const wait = (seconds: number) => new Promise<void>((done) => setTimeout(done, seconds * 1000))

function frame() {
  document.documentElement.lang = lang
  document.title = 'DEAD AIR · ' + tr(ui.subtitle)
  $('#skip').textContent = tr(ui.skip) + ' ▸▸'
  $('#skip').title = 'Esc'
  $('#mute').textContent = sound.muted ? '♪̸' : '♪'
  $('#mute').classList.toggle('off', sound.muted)
  $('#mute').setAttribute('aria-label', `${tr(ui.sound)}: ${tr(sound.muted ? ui.off : ui.on)}`)
  $('#turn span').textContent = tr(ui.rotate)
  $('#hold').setAttribute('aria-label', tr(ui.paused))
  // The settings show the same switch.
  const row = root.querySelector('#menu [data-id=sound] span')
  if (row) row.textContent = `${tr(ui.sound)}: ${tr(sound.muted ? ui.off : ui.on)}`
}
$('#mute').addEventListener('click', () => {
  sound.wake()
  sound.toggle()
  frame()
})

// --- captions -------------------------------------------------------------

let captionTurn = 0
export function caption(who?: Speaker, text = '') {
  const el = $('#caption')
  captionTurn++
  el.classList.toggle('on', !!text)
  if (!text) return
  const name = document.createElement('b'),
    p = document.createElement('p')
  if (who) {
    name.textContent = tr(names[who])
    name.style.color = names[who].color
    el.style.setProperty('--who', names[who].color)
  }
  p.textContent = text
  el.replaceChildren(name, p)
}
let talking: LineId | undefined
export const speaker = () => (talking ? (lines.get(talking)!.speaker as Speaker) : undefined)
// One spoken line with its caption. A newer line replaces an older one.
export async function say(id: LineId, radio = false) {
  const line = lines.get(id)!
  talking = id
  caption(line.speaker as Speaker, line[lang])
  const turn = captionTurn
  await sound.say(id, lang, line[lang], radio)
  if (turn !== captionTurn) return
  talking = undefined
  // Leave the words for a moment, unless the next line is already there.
  await wait(0.22)
  if (turn === captionTurn) caption()
}
export function silence() {
  talking = undefined
  sound.skip()
  caption()
}

// --- black screens, bars, cards --------------------------------------------

export async function fade(to: 0 | 1, seconds = 0.45, color = '#05020d') {
  const el = $('#fade')
  el.style.background = color
  el.style.transition = `opacity ${seconds}s linear`
  void el.offsetWidth
  el.style.opacity = String(to)
  el.style.pointerEvents = to ? 'auto' : 'none'
  await wait(seconds)
}
export const bars = (on: boolean) => $('#bars').classList.toggle('on', on)
export async function card(small: string, big: string, seconds = 2.3) {
  const el = $('#card')
  el.innerHTML = '<small></small><strong></strong>'
  el.children[0].textContent = small
  el.children[1].textContent = big
  el.className = 'on'
  await wait(seconds)
  el.className = ''
  await wait(0.35)
}
export const keys = (text: string, rider = 0, count = 1) =>
  text.replace(/\{([ABSD])\}/g, (_, k: Button) => label(k, rider, count))
let hintTimer = 0
// `riders` are those the hint is for: each of them has other keys.
export function hint(text: string, seconds = 5, riders = [0], count = 1) {
  const el = $('#hint')
  clearInterval(hintTimer)
  el.classList.toggle('on', !!text)
  if (!text) return
  const labels = () => riders.flatMap((r) => (['A', 'B', 'S', 'D'] as const).map((k) => label(k, r, count))).join()
  const write = () => el.replaceChildren(
    ...text.split(/(\{[ABSD]\})/).flatMap((part): Node[] => {
      const k = /^\{([ABSD])\}$/.exec(part)
      if (!k) return [document.createTextNode(part)]
      const names = new Set(riders.map((r) => label(k[1] as Button, r, count)))
      return [...names].map((name) => Object.assign(document.createElement('kbd'), { textContent: name }))
    })
  )
  write()
  let old = labels()
  // Nobody reads it behind the pause menu, so that time does not count. A
  // gamepad that comes or goes changes the names of the buttons.
  hintTimer = window.setInterval(() => {
    const now = labels()
    if (now !== old) write()
    old = now
    if ((menuOpen() && root.classList.contains('riding')) || (seconds -= 0.1) > 0) return
    clearInterval(hintTimer)
    el.classList.remove('on')
  }, 100)
}

// --- buttons ---------------------------------------------------------------

// An item with a language stands in the row of languages, not in the list.
export type Item = { label: string; note?: string; value: string; kind?: string; off?: boolean; id?: string; lang?: Lang }
// Only one menu can be open. A newer one closes the older one properly.
let drop: (() => void) | undefined
// Shows a list and waits for a click, a key or a gamepad button. With `pad` it
// also says how to switch on the gamepad of a Steam Deck, until there is one.
export function choose(items: Item[], options: { title?: string; text?: string; kind?: string; cancel?: string; pad?: boolean } = {}) {
  drop?.()
  return new Promise<string>((done) => {
    const born = performance.now()
    const menu = $('#menu')
    menu.className = 'on ' + (options.kind ?? '')
    const box = document.createElement('div')
    if (options.title) box.append(Object.assign(document.createElement('h2'), { textContent: options.title }))
    if (options.text) box.append(Object.assign(document.createElement('p'), { textContent: options.text }))
    const list = document.createElement('div')
    list.className = 'list'
    const langs = document.createElement('div')
    langs.className = 'langs'
    langs.setAttribute('role', 'group')
    langs.setAttribute('aria-label', tr(ui.language))
    for (const item of items) {
      const b = document.createElement('button')
      b.className = item.kind ?? ''
      if (item.id) b.dataset.id = item.id
      b.disabled = !!item.off
      b.append(Object.assign(document.createElement('span'), { textContent: item.label }))
      if (item.note) b.append(Object.assign(document.createElement('small'), { textContent: item.note }))
      // A tap meant for the line before must not answer the question.
      b.addEventListener('click', () => performance.now() - born > 260 && finish(item.value))
      b.addEventListener('pointerenter', () => b.focus({ preventScroll: true }))
      if (item.lang) {
        b.lang = item.lang
        b.setAttribute('aria-pressed', String(item.lang === lang))
        langs.append(b)
      } else list.append(b)
    }
    box.append(list)
    if (langs.childElementCount) box.append(langs)
    const lost = Object.assign(document.createElement('p'), { className: 'padless', textContent: tr(ui.padless), hidden: !padless() })
    // Only the title has the link: elsewhere it would throw away the ride.
    if (options.kind === 'title') lost.append(' ', Object.assign(document.createElement('a'), { href: `/on-air/deck/?lang=${lang}`, textContent: tr(ui.deckPage) }))
    if (options.pad) box.append(lost)
    menu.replaceChildren(box)
    const all = [...box.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')]
    all[0]?.focus({ preventScroll: true })
    let at = 0
    const move = (d: number) => {
      const i = all.indexOf(document.activeElement as HTMLButtonElement)
      at = ((i < 0 ? at : i) + d + all.length) % all.length
      all[at].focus()
      sound.hit('move')
    }
    const press = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowRight', 'KeyS', 'KeyD'].includes(e.code)) move(1)
      else if (['ArrowUp', 'ArrowLeft', 'KeyW', 'KeyA'].includes(e.code)) move(-1)
      else if (['KeyZ', 'KeyF'].includes(e.code) && !e.repeat) (document.activeElement as HTMLElement)?.click?.()
      else if (e.code === 'Escape' && options.cancel !== undefined) finish(options.cancel)
      // A key still held from the line before must not press the first answer.
      else if (!(e.repeat && ['Enter', 'NumpadEnter', 'Space'].includes(e.code))) return
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    // Buttons held since the last scene must be released first.
    let before = 0xffff
    const poll = () => {
      let now = 0
      for (const p of pads()) {
        const on = (i: number) => p.buttons[i]?.pressed
        now |= (on(0) ? 1 : 0) | (on(1) ? 2 : 0) | (on(12) || p.axes[1] < -0.5 ? 4 : 0) | (on(13) || p.axes[1] > 0.5 ? 8 : 0)
        now |= (on(14) || p.axes[0] < -0.5 ? 4 : 0) | (on(15) || p.axes[0] > 0.5 ? 8 : 0)
      }
      const fresh = now & ~before
      before = now
      lost.hidden = !padless()
      // Browsers let a gamepad button start the sound, as a click does.
      if (fresh) window.dispatchEvent(new Event('padpress'))
      if (fresh & 4) move(-1)
      if (fresh & 8) move(1)
      if (fresh & 1) (document.activeElement as HTMLElement)?.click?.()
      else if (fresh & 2 && options.cancel !== undefined) finish(options.cancel)
    }
    const timer = setInterval(poll, 33)
    window.addEventListener('keydown', press, true)
    let over = false
    drop = () => finish(options.cancel ?? '')
    function finish(value: string) {
      if (over) return
      over = true
      drop = undefined
      clearInterval(timer)
      window.removeEventListener('keydown', press, true)
      menu.className = ''
      menu.replaceChildren()
      done(value)
      sound.wake()
      sound.hit(value === options.cancel ? 'back-out' : 'select')
    }
  })
}
export const menuOpen = () => $('#menu').classList.contains('on')

// "Skip" jumps to the next decision, a tap only to the next line.
export function skipper(run?: () => void) {
  const b = $<HTMLButtonElement>('#skip')
  b.hidden = !run
  b.onclick = run ? (e) => (e.stopPropagation(), run()) : null
}
export function pauser(run?: () => void) {
  const b = $<HTMLButtonElement>('#hold')
  b.hidden = !run
  b.onclick = run ?? null
}
// Calls back when the player cannot see or steer the game any more: another
// app or window is in front, or the phone is held upright. Asks at once, too:
// all that may already be so when a ride begins.
export function away(run: () => void) {
  const upright = matchMedia('(orientation: portrait) and (max-width: 700px)')
  const hidden = () => document.hidden && run()
  const turned = () => upright.matches && run()
  document.addEventListener('visibilitychange', hidden)
  window.addEventListener('blur', run)
  upright.addEventListener('change', turned)
  const now = setTimeout(() => (document.hidden || upright.matches || !document.hasFocus()) && run())
  return () => {
    clearTimeout(now)
    document.removeEventListener('visibilitychange', hidden)
    window.removeEventListener('blur', run)
    upright.removeEventListener('change', turned)
  }
}
frame()
