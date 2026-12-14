import { L, R, U, D, A, B } from './engine'

const bindings = [
  ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX'],
  ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG'],
  ['KeyJ', 'KeyL', 'KeyI', 'KeyK', 'KeyO', 'KeyP'],
]
const bits = [L, R, U, D, A, B]
const rightHand = ['ShiftRight', 'Enter', 'Backspace']
const calls = ['KeyC', 'KeyT', 'KeyY']
const shift = () =>
  document.querySelector('#shell.on-shift[data-screen=play],#shell.call-crew[data-screen=play]') !== null
// Preserve a brief keyboard or touch signal between two simulation samples.
let ringing = 0
const keyboard = new Set<string>()
const touch = new Map<number, number>()
// Hold back a closing A/B until released. The next frame might be a live
// match or an intercept, where that button means boost, attack, or call.
const heldByMenu = new Map<number, number>()
const pressedBits = (p: Gamepad) =>
  p.buttons.slice(0, 16).reduce((bits, b, i) => (b.pressed ? bits | (1 << i) : bits), 0)
export function releaseMenu() {
  heldByMenu.clear()
  try {
    for (const pad of Array.from(navigator.getGamepads())) if (pad) heldByMenu.set(pad.index, pressedBits(pad))
  } catch {}
}
export function gameButtons(p: Gamepad) {
  const down = pressedBits(p)
  const held = down & (heldByMenu.get(p.index) ?? 0)
  if (held) heldByMenu.set(p.index, held)
  else heldByMenu.delete(p.index)
  return down & ~held
}
export function keys(count: number) {
  const first = [...touch.values()].reduce((a, b) => a | b, 0)
  const masks = bindings.map((row, i) =>
    row.reduce((mask, code, k) => mask | (keyboard.has(code) ? bits[k] : 0), i === 0 ? first : 0)
  )
  if (count === 1) masks[0] |= masks[1] | (keyboard.has('Space') ? A : 0) | (keyboard.has('ShiftLeft') ? B : 0)
  const service = shift()
  if (count > 1) {
    if (keyboard.has(rightHand[0])) masks[0] |= A
    if (keyboard.has(rightHand[1])) masks[0] |= B
    if (service && keyboard.has(rightHand[2])) masks[0] |= 64
  }
  if (service) for (let i = 0; i < count; i++) if (keyboard.has(calls[i]) || ringing & (1 << i)) masks[i] |= 64
  ringing = 0
  try {
    const pads = Array.from(navigator.getGamepads()).filter(Boolean)
    // With fewer controllers than players, keep P1 on keyboard or touch.
    let i = Math.max(0, count - pads.length)
    for (const pad of pads) {
      if (!pad || i >= count) continue
      const down = gameButtons(pad)
      const pressed = (k: number) => down & (1 << k)
      masks[i++] |=
        (pressed(14) || pad.axes[0] < -0.35 ? L : 0) |
        (pressed(15) || pad.axes[0] > 0.35 ? R : 0) |
        (pressed(12) || pad.axes[1] < -0.35 ? U : 0) |
        (pressed(13) || pad.axes[1] > 0.35 ? D : 0) |
        (pressed(0) || pressed(2) ? A : 0) |
        (pressed(1) || pressed(3) ? B : 0) |
        (service && pressed(4) ? 64 : 0)
    }
  } catch {
    /* Play without gamepads. */
  }
  return masks.slice(0, count)
}
export function clearKeys() {
  ringing = 0
  keyboard.clear()
  touch.clear()
  document.querySelectorAll('.pressed').forEach((el) => el.classList.remove('pressed'))
}
export function bindControls(playing: () => boolean, changed: () => void) {
  const codes = [...bindings.flat(), 'Space', 'ShiftLeft']
  function key(e: KeyboardEvent) {
    if (
      !playing() ||
      (!codes.includes(e.code) &&
        !(calls.includes(e.code) && shift()) &&
        !(rightHand.includes(e.code) && document.querySelector('#shell.couch-crew'))) ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey
    )
      return
    e.preventDefault()
    if (e.type === 'keydown' && !e.repeat && calls.includes(e.code)) ringing |= 1 << calls.indexOf(e.code)
    if (e.type === 'keydown' && !e.repeat && e.code === rightHand[2]) ringing |= 1
    if (e.type === 'keydown') keyboard.add(e.code)
    else keyboard.delete(e.code)
    changed()
  }
  window.addEventListener('keydown', key)
  window.addEventListener('keyup', key)
  const sticks = new Set<number>()
  function press(e: PointerEvent) {
    if (e.type === 'pointerup' || e.type === 'pointercancel' || e.type === 'lostpointercapture') {
      if (sticks.delete(e.pointerId)) {
        const pad = document.querySelector<HTMLElement>('.on-shift .dpad')
        pad?.style.removeProperty('--stick-x')
        pad?.style.removeProperty('--stick-y')
      }
    }
    if (!playing()) return
    const down = e.type === 'pointerdown'
    const element = (e.target as Element).closest<HTMLElement>('[data-bit], .on-shift .dpad')
    if ((down && !element) || (!down && !touch.has(e.pointerId))) return
    if (down) {
      element!.setPointerCapture(e.pointerId)
      if (element!.closest('.on-shift .dpad')) sticks.add(e.pointerId)
    }
    let mask = 0
    if (down || e.type === 'pointermove') {
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-bit]')
      mask = Number(hit?.dataset.bit || 0)
      const pad = document.querySelector<HTMLElement>('.on-shift .dpad')
      if (sticks.has(e.pointerId) && pad) {
        const { x, y, width, height } = pad.getBoundingClientRect()
        const dx = (e.clientX - x) / width - 0.5,
          dy = (e.clientY - y) / height - 0.5
        const scale = Math.min(0.87, 0.317 / Math.max(0.1, Math.hypot(dx, dy)))
        pad.style.setProperty('--stick-x', String((0.5 + dx * scale) * 100) + '%')
        pad.style.setProperty('--stick-y', String((0.5 + dy * scale) * 100) + '%')
        mask = (Math.abs(dx) > 0.137 ? (dx > 0 ? R : L) : 0) | (Math.abs(dy) > 0.115 ? (dy > 0 ? D : U) : 0)
      }
    }
    if (down && mask === 64) ringing |= 1
    if (down || e.type === 'pointermove') touch.set(e.pointerId, mask)
    else {
      touch.delete(e.pointerId)
      sticks.delete(e.pointerId)
    }
    const active = [...touch.values()]
    document.querySelectorAll<HTMLElement>('[data-bit]').forEach((el) =>
      el.classList.toggle(
        'pressed',
        active.some((v) =>
          v === 48 || el.dataset.bit === '48' ? v === Number(el.dataset.bit) : !!(v & Number(el.dataset.bit))
        )
      )
    )
    changed()
    e.preventDefault()
  }
  for (const name of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    window.addEventListener(name, press, { passive: false })
  }
}
