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
let tapped = 0
const start = new Set<number>()
let live = false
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
function padMask(p: Gamepad) {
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
    (on(1) || on(2) || on(6) ? B : 0) |
    (on(3) || on(4) || on(5) ? SOLO : 0)
  )
}
// With fewer pads than people the first player keeps the keyboard. A pad that
// drops out for a moment finds its seat again and moves nobody else.
const seats = new Map<number, number>()
let table = 0
export function seat(pad: number, count: number, pads: number) {
  if (table !== count) seats.clear()
  table = count
  if (count === 1) return 0
  if (!seats.has(pad)) {
    const free = Array.from({ length: count }, (_, i) => i).filter((i) => ![...seats.values()].includes(i))
    const from = Math.max(0, count - pads)
    seats.set(pad, free.find((i) => i >= from) ?? free[0] ?? count - 1)
  }
  return seats.get(pad)!
}
// What is printed on the button that `rider` has to press. A German keyboard
// has Y where the English one has Z.
let layout: { get(code: string): string | undefined } | undefined
void (navigator as unknown as { keyboard?: { getLayoutMap?: () => Promise<typeof layout> } }).keyboard
  ?.getLayoutMap?.()
  .then((map) => (layout = map))
  .catch(() => undefined)
export function label(button: 'A' | 'B' | 'S', rider = 0, count = 1) {
  const bit = { A, B, S: SOLO }[button]
  const padded = count === 1 ? pads().length > 0 : pads().some((p) => seat(p.index, count, pads().length) === rider)
  if (padded) return { A: 'A', B: 'B', S: 'Y' }[button]
  if (!rider && touchUi()) return { A: 'A', B: 'B', S: 'SOLO' }[button]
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
  masks[0] |= tapped
  tapped = 0
  taps.clear()
  const found = pads()
  for (const p of found) {
    // Start pauses, wherever Escape does.
    const on = !!p.buttons[9]?.pressed
    if (on && !start.has(p.index)) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))
    if (on) start.add(p.index)
    else start.delete(p.index)
  }
  for (const p of found) masks[seat(p.index, count, found.length)] |= padMask(p)
  return masks
}
// Lets go of everything, on the screen as well.
function release() {
  held.clear()
  touch.clear()
  taps.clear()
  tapped = 0
  for (const b of document.querySelectorAll('#touch .down')) b.classList.remove('down')
  document.querySelector<HTMLElement>('#touch .stick i')?.style.removeProperty('transform')
}
export function playing(on: boolean) {
  live = on
  release()
  for (const p of pads()) stale.set(p.index, buttons(p))
  document.querySelector('#touch')?.classList.toggle('on', on)
}
export const touchUi = () => window.matchMedia('(pointer: coarse)').matches

export function bindControls(root: HTMLElement) {
  const used = new Set([...rows.flatMap((r) => Object.keys(r)), ...Object.keys(solo)])
  window.addEventListener('keydown', (e) => {
    if (!live || e.metaKey || e.ctrlKey || e.altKey || !used.has(e.code)) return
    e.preventDefault()
    held.add(e.code)
    if (!e.repeat) taps.add(e.code)
  })
  window.addEventListener('keyup', (e) => held.delete(e.code))
  window.addEventListener('blur', release)

  const panel = document.createElement('div')
  panel.id = 'touch'
  panel.innerHTML = `<div class="stick"><i></i></div><div class="pads">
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
      tapped |= Number(b.dataset.bit)
    })
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
      b.addEventListener(type, (e) => {
        b.classList.remove('down')
        touch.delete(e.pointerId)
      })
  }
  panel.addEventListener('contextmenu', (e) => e.preventDefault())
}
