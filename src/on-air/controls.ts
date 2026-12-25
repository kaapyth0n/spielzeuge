import { A, B, D, L, R, U } from './road/types'
import { SOLO } from './ride'

// Keyboard, touch and gamepads for up to three people on one screen.
const rows = [
  { ArrowLeft: L, ArrowRight: R, ArrowUp: U, ArrowDown: D, KeyZ: A, KeyX: B, KeyC: SOLO },
  { KeyA: L, KeyD: R, KeyW: U, KeyS: D, KeyF: A, KeyG: B, KeyT: SOLO },
  { KeyJ: L, KeyL: R, KeyI: U, KeyK: D, KeyO: A, KeyP: B, KeyU: SOLO },
] as Record<string, number>[]
// A single rider may use either hand and the big keys.
const solo: Record<string, number> = { Space: A, ShiftLeft: B, ShiftRight: B, Enter: SOLO, KeyE: SOLO }
const held = new Set<string>()
const touch = new Map<number, number>()
// Short taps between two ticks must not get lost, whoever pressed them.
const taps = new Set<string>()
const tapped = new Map<number, number>()
// How far the stick on the glass is pushed to the side, while a thumb is on it.
let thumb: number | undefined
const start = new Set<number>()
let live = false
// The round buttons on the glass. They go when the first player picks up a
// gamepad and come back with the next touch.
let glass = true
function showGlass(on = glass) {
  glass = on
  document.querySelector('#touch')?.classList.toggle('on', live && glass)
}
// Buttons that were already down when the ride began, e.g. from a menu.
const stale = new Map<number, number>()

const buttons = (p: Gamepad) =>
  p.buttons.slice(0, 16).reduce((bits, b, i) => (b.pressed ? bits | (1 << i) : bits), 0)
export function pads(): Gamepad[] {
  try {
    return Array.from(navigator.getGamepads()).filter((p): p is Gamepad => !!p?.connected)
  } catch {
    return []
  }
}
// On its desktop a Steam Deck is a mouse and a keyboard until somebody holds its
// Menu button: X then opens a keyboard on the screen and takes the stick away. In
// Gaming Mode the layout in Steam decides, and a browser from Flatpak sees only a
// pad that is switched on later, unless it may read /run/udev (see deck.sh).
// The browser only tells that this is a Linux PC and that it sees no gamepad.
export const padless = (agent = navigator.userAgent, seen = pads().length) => !seen && /X11;.*Linux/.test(agent)
// Firefox swaps X and Y on the gamepad that Steam makes up (28de:11ff): it knows
// their order only from the drivers of real Xbox pads. There both play the solo.
export const mixed = (id: string) => /^28de-11ff-/.test(id)
export function padMask(p: Gamepad) {
  const old = (stale.get(p.index) ?? 0) & buttons(p)
  stale.set(p.index, old)
  const down = buttons(p) & ~old
  const on = (k: number) => !!(down & (1 << k))
  const [x = 0, y = 0] = p.axes
  return (
    (on(14) || x < -0.35 ? L : 0) |
    (on(15) || x > 0.35 ? R : 0) |
    (on(12) || y < -0.45 ? U : 0) |
    (on(13) || y > 0.45 ? D : 0) |
    (on(0) || on(7) ? A : 0) |
    (on(1) || on(6) || (on(2) && !mixed(p.id)) ? B : 0) |
    (on(3) || on(4) || on(5) || (on(2) && mixed(p.id)) ? SOLO : 0)
  )
}
// A stick is not two buttons: a little push steers a little. The middle stays
// quiet, and small angles are finer than large ones.
export function bendOf(x: number) {
  const push = Math.min(1, Math.max(0, (Math.abs(x) - 0.1) / 0.82))
  return push ? Math.sign(x) * push ** 1.4 : 0
}
// The steering of each rider from -1 to 1. Undefined means keys, a d-pad or
// nothing at all: then L and R in the mask decide.
export function readSteer(count: number) {
  const steer: (number | undefined)[] = Array.from({ length: count }, () => undefined)
  if (import.meta.env.DEV && (window as unknown as { pilot?: unknown }).pilot) return steer
  for (const p of pads()) {
    const rider = seat(p.index, count, here(), buttons(p) > 0)
    const cross = p.buttons[14]?.pressed || p.buttons[15]?.pressed
    const push = bendOf(p.axes[0] ?? 0)
    if (rider >= 0 && !cross && push) steer[rider] = push
  }
  if (thumb !== undefined) steer[0] = bendOf(thumb)
  return steer
}
// With fewer pads than people the first player keeps the keyboard. A pad that
// drops out for a moment finds its seat again and moves nobody else. A new pad
// takes over from one that is gone. A spare one gets -1 and steers nobody, but
// when somebody picks it up and presses a button, it takes over as well.
const seats = new Map<number, number>()
const spare = new Set<number>()
export function clearSeats() {
  seats.clear()
  spare.clear()
}
export function seat(pad: number, count: number, here: number[], pressed = false) {
  if (count === 1) return 0
  if (!seats.has(pad)) {
    if (spare.has(pad) && !pressed) return -1
    const lost = [...seats.keys()].find((k) => !here.includes(k))
    const free = Array.from({ length: count }, (_, i) => i).filter((i) => ![...seats.values()].includes(i))
    const place = lost !== undefined ? seats.get(lost) : (free.find((i) => i >= count - here.length) ?? free[0])
    if (lost !== undefined) seats.delete(lost)
    if (place === undefined) {
      spare.add(pad)
      return -1
    }
    spare.delete(pad)
    seats.set(pad, place)
  }
  return seats.get(pad)!
}
const here = () => pads().map((p) => p.index)
// What is printed on the button that `rider` has to press. A German keyboard
// has Y where the English one has Z.
let layout: { get(code: string): string | undefined } | undefined
void (navigator as unknown as { keyboard?: { getLayoutMap?: () => Promise<typeof layout> } }).keyboard
  ?.getLayoutMap?.()
  .then((map) => (layout = map))
  .catch(() => undefined)
export const padded = (rider = 0, count = 1) =>
  count === 1 ? pads().length > 0 : here().some((p) => seat(p, count, here()) === rider)
export type Button = 'A' | 'B' | 'S' | 'D'
export function label(button: Button, rider = 0, count = 1) {
  const bit = { A, B, S: SOLO, D }[button]
  if (padded(rider, count)) return { A: 'A', B: 'B', S: 'Y', D: '▼' }[button]
  if (!rider && touchUi()) return { A: 'A', B: 'B', S: 'SOLO', D: '▼' }[button]
  if (button === 'D' && !rider) return '↓'
  return letter(Object.entries(rows[rider]).find(([, b]) => b === bit)![0])
}
export function letter(code: string) {
  const printed = layout?.get(code)
  if (printed && /^[a-z]$/i.test(printed)) return printed.toUpperCase()
  return code === 'KeyZ' && document.documentElement.lang === 'de' ? 'Y' : code.slice(3)
}
// Tests may run the clock faster than life.
export const pace = () => (import.meta.env.DEV && (window as unknown as { fast?: number }).fast) || 1
export function readKeys(count: number) {
  // Lets the browser tests drive with the same bots as the rules check.
  const pilot = import.meta.env.DEV && (window as unknown as { pilot?: (n: number) => number[] }).pilot
  if (pilot) return pilot(count)
  const down = (code: string) => held.has(code) || taps.has(code)
  const masks = Array.from({ length: count }, (_, i) =>
    Object.entries(rows[i]).reduce((m, [code, bit]) => (down(code) ? m | bit : m), 0)
  )
  if (count === 1) {
    for (const [code, bit] of Object.entries({ ...rows[1], ...solo })) if (down(code)) masks[0] |= bit
  }
  for (const v of touch.values()) masks[0] |= v
  for (const v of tapped.values()) masks[0] |= v
  tapped.clear()
  taps.clear()
  const found = pads()
  for (const p of found) {
    // Start pauses, wherever Escape does.
    const on = !!p.buttons[9]?.pressed
    if (on && !start.has(p.index)) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))
    if (on) start.add(p.index)
    else start.delete(p.index)
  }
  for (const p of found) {
    const rider = seat(p.index, count, here(), buttons(p) > 0)
    if (rider < 0) continue
    const mask = padMask(p)
    masks[rider] |= mask
    if (mask && !rider && glass) showGlass(false)
  }
  return masks
}
// Lights up the button on the glass that is due. `near` runs from 0 to 1.
export function cueGlass(bit: number, near: number) {
  for (const b of document.querySelectorAll<HTMLElement>('#touch [data-bit]')) {
    const now = Number(b.dataset.bit) === bit ? Math.round(near * 10) / 10 : 0
    if (b.dataset.near === String(now)) continue
    b.dataset.near = String(now)
    b.style.setProperty('--near', String(now))
  }
}
// Lets go of everything, on the screen as well.
function release() {
  held.clear()
  touch.clear()
  taps.clear()
  tapped.clear()
  thumb = undefined
  for (const b of document.querySelectorAll('#touch .down')) b.classList.remove('down')
  document.querySelector<HTMLElement>('#touch .stick i')?.style.removeProperty('transform')
}
// The runner needs no steering: a big button for the slide replaces the stick.
export function playing(on: boolean, runner = false) {
  live = on
  document.querySelector('#touch')?.classList.toggle('runner', runner)
  release()
  for (const p of pads()) stale.set(p.index, buttons(p))
  showGlass()
}
export const touchUi = () => window.matchMedia('(pointer: coarse)').matches

export function bindControls(root: HTMLElement) {
  const used = new Set([...rows.flatMap((r) => Object.keys(r)), ...Object.keys(solo)])
  window.addEventListener('keydown', (e) => {
    if (!live || e.metaKey || e.ctrlKey || e.altKey || !used.has(e.code)) return
    e.preventDefault()
    // A key held since before a pause counts again only after a new press.
    if (e.repeat) return
    held.add(e.code)
    taps.add(e.code)
  })
  window.addEventListener('keyup', (e) => held.delete(e.code))
  window.addEventListener('blur', release)
  // A gamepad in a menu.
  window.addEventListener('padpress', () => showGlass(false))
  window.addEventListener('pointerdown', (e) => e.pointerType === 'touch' && showGlass(true), true)

  const panel = document.createElement('div')
  panel.id = 'touch'
  panel.innerHTML = `<div class="stick"><i></i></div><button data-bit="${D}" class="slide" tabindex="-1">▼</button><div class="pads">
    <button data-bit="${SOLO}" class="solo" tabindex="-1">SOLO</button>
    <button data-bit="${B}" class="b" tabindex="-1">B</button>
    <button data-bit="${A}" class="a" tabindex="-1">A</button></div>`
  root.append(panel)
  const stick = panel.querySelector<HTMLElement>('.stick')!
  const knob = stick.querySelector<HTMLElement>('i')!
  const move = (e: PointerEvent) => {
    const box = stick.getBoundingClientRect()
    const dx = (e.clientX - box.left) / box.width - 0.5,
      dy = (e.clientY - box.top) / box.height - 0.5
    const k = Math.min(1, 0.42 / Math.max(0.01, Math.hypot(dx, dy)))
    knob.style.transform = `translate(${dx * k * box.width}px,${dy * k * box.height}px)`
    thumb = Math.max(-1, Math.min(1, dx / 0.42))
    touch.set(e.pointerId, (dx < -0.13 ? L : dx > 0.13 ? R : 0) | (dy < -0.24 ? U : dy > 0.24 ? D : 0))
  }
  stick.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    stick.setPointerCapture(e.pointerId)
    move(e)
  })
  stick.addEventListener('pointermove', (e) => touch.has(e.pointerId) && move(e))
  const lift = (e: PointerEvent) => {
    touch.delete(e.pointerId)
    thumb = undefined
    knob.style.transform = ''
  }
  stick.addEventListener('pointerup', lift)
  stick.addEventListener('pointercancel', lift)
  stick.addEventListener('lostpointercapture', lift)
  for (const b of panel.querySelectorAll<HTMLElement>('[data-bit]')) {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      b.classList.add('down')
      touch.set(e.pointerId, Number(b.dataset.bit))
      tapped.set(e.pointerId, Number(b.dataset.bit))
    })
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
      b.addEventListener(type, (e) => {
        b.classList.remove('down')
        // Taken away by the system, not let go by the finger: no press at all.
        if (type !== 'pointerup' && touch.has(e.pointerId)) tapped.delete(e.pointerId)
        touch.delete(e.pointerId)
      })
  }
  panel.addEventListener('contextmenu', (e) => e.preventDefault())
  // With one thumb resting on the stick, Safari takes two quick taps on A for a
  // double tap and zooms in, in spite of `touch-action: none`. This stops it.
  panel.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false })
}
