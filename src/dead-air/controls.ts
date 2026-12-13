import { L, R, U, D, A, B } from './engine'

const bindings = [
  ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX'],
  ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG'],
  ['KeyJ', 'KeyL', 'KeyI', 'KeyK', 'KeyO', 'KeyP'],
]
const bits = [L, R, U, D, A, B]
const keyboard = new Set<string>()
const touch = new Map<number, number>()
export function keys(count: number) {
  const first = [...touch.values()].reduce((a, b) => a | b, 0)
  const masks = bindings.map((row, i) =>
    row.reduce((mask, code, k) => mask | (keyboard.has(code) ? bits[k] : 0), i === 0 ? first : 0)
  )
  if (count === 1) masks[0] |= masks[1] | (keyboard.has('Space') ? A : 0) | (keyboard.has('ShiftLeft') ? B : 0)
  try {
    const pads = Array.from(navigator.getGamepads()).filter(Boolean)
    // With fewer controllers than players, keep P1 on keyboard or touch.
    let i = Math.max(0, count - pads.length)
    for (const pad of pads) {
      if (!pad || i >= count) continue
      const pressed = (k: number) => pad.buttons[k]?.pressed
      masks[i++] |=
        (pressed(14) || pad.axes[0] < -0.35 ? L : 0) |
        (pressed(15) || pad.axes[0] > 0.35 ? R : 0) |
        (pressed(12) || pad.axes[1] < -0.35 ? U : 0) |
        (pressed(13) || pad.axes[1] > 0.35 ? D : 0) |
        (pressed(0) || pressed(2) ? A : 0) |
        (pressed(1) || pressed(3) ? B : 0)
    }
  } catch {
    /* Play without gamepads. */
  }
  return masks.slice(0, count)
}
export function clearKeys() {
  keyboard.clear()
  touch.clear()
  document.querySelectorAll('.pressed').forEach((el) => el.classList.remove('pressed'))
}
export function bindControls(playing: () => boolean, changed: () => void) {
  const codes = [...bindings.flat(), 'Space', 'ShiftLeft']
  function key(e: KeyboardEvent) {
    if (!playing() || !codes.includes(e.code) || e.metaKey || e.altKey || e.ctrlKey) return
    e.preventDefault()
    if (e.type === 'keydown') keyboard.add(e.code)
    else keyboard.delete(e.code)
    changed()
  }
  window.addEventListener('keydown', key)
  window.addEventListener('keyup', key)
  function press(e: PointerEvent) {
    if (!playing()) return
    const down = e.type === 'pointerdown'
    const element = (e.target as Element).closest<HTMLElement>('[data-bit]')
    if ((down && !element) || (!down && !touch.has(e.pointerId))) return
    if (down) element!.setPointerCapture(e.pointerId)
    let mask = 0
    if (down || e.type === 'pointermove') {
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-bit]')
      mask = Number(hit?.dataset.bit || 0)
    }
    if (down || e.type === 'pointermove') touch.set(e.pointerId, mask)
    else touch.delete(e.pointerId)
    const active = [...touch.values()]
    document
      .querySelectorAll<HTMLElement>('[data-bit]')
      .forEach((el) => el.classList.toggle('pressed', active.includes(Number(el.dataset.bit))))
    changed()
    e.preventDefault()
  }
  for (const name of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    window.addEventListener(name, press, { passive: false })
  }
}
