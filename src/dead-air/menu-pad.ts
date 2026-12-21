import type { Frequency } from './frequency'
import { $, activate, fx } from './ui'

type Choice = HTMLButtonElement | HTMLSelectElement | HTMLInputElement
const visible = (el: Choice) => !el.disabled && el.getClientRects().length > 0
const center = (el: Choice) => {
  const box = el.getBoundingClientRect()
  return [box.x + box.width * 0.5, box.y + box.height * 0.5]
}
function move(buttons: Choice[], active: Choice, dx: number, dy: number) {
  const [x, y] = center(active)
  let nearest = active,
    cost = Infinity
  for (const candidate of buttons) {
    if (candidate === active) continue
    const [a, b] = center(candidate)
    const travel = dx * (a - x) + dy * (b - y)
    const side = Math.abs(dy * (a - x) - dx * (b - y))
    if (travel <= 3) continue
    const score = Math.hypot(travel, side) + side * 1.6
    if (score < cost) {
      nearest = candidate
      cost = score
    }
  }
  return nearest
}
// Poll in every state, even in a race. A held brake must not dismiss the
// results overlay on the frame the game ends. The first pad normally navigates. A guest DJ can take the dial.
export class MenuPad {
  private owner = -1
  private previous = 0
  private hadPad = false
  private focus = ''
  private previousScreen = ''
  private radio: Frequency
  constructor(radio: Frequency) {
    this.radio = radio
  }
  step(
    screen: string,
    playing: boolean,
    practice: boolean,
    back: () => void,
    pause: () => void,
    mixer?: (press: number) => void,
    dj?: { count: number; seat: number }
  ) {
    if (document.hidden) return
    let pad: Gamepad | undefined
    try {
      const pads = Array.from(navigator.getGamepads()).filter((p): p is Gamepad => !!p)
      const firstSeat = dj ? Math.max(0, dj.count - pads.length) : 0
      pad = dj && !mixer ? pads[dj.seat - firstSeat] ?? pads[0] : pads[0]
    } catch {
      return
    }
    if (!pad) {
      this.previous = 0
      this.hadPad = false
      return
    }
    if (this.owner !== pad.index) {
      this.hadPad = false
      this.owner = pad.index
    }
    let held = pad.buttons.slice(0, 16).reduce((acc, b, i) => acc | (b.pressed ? 1 << i : 0), 0)
    if (pad.axes[0] > 0.64) held |= 32768
    if (pad.axes[0] < -0.64) held |= 16384
    if (pad.axes[1] > 0.64) held |= 8192
    if (pad.axes[1] < -0.64) held |= 4096
    const pressed = held & ~this.previous
    this.previous = held
    if (!this.hadPad) {
      this.hadPad = true
      if (held) return
    }
    if (this.previousScreen !== screen) {
      this.previousScreen = screen
      this.focus = ''
    }
    if (mixer) return mixer(pressed)
    if (pressed & 256) return $('[data-action=radio]')?.click()
    if (!pressed || screen === 'world') return
    if (screen === 'play') {
      if (pressed & 512) return pause()
      if (playing) {
        if (pressed & 16) $('[data-action=splice]')?.click()
        if (pressed & 32) $('[data-action=drivercam]')?.click()
        if (practice && pressed & 48) $(pressed & 16 ? '[data-action=drillBack]' : '[data-action=drillNext]')?.click()
        return
      }
      if (pressed & 2) return pause()
    }
    const home = screen === 'home'
    if (pressed & 2) {
      if (home && this.radio.index >= 0) $('[data-action=offAir]')?.click()
      else back()
      return
    }
    const dx = pressed & 32768 ? 1 : pressed & 16384 ? -1 : 0,
      dy = pressed & 8192 ? 1 : pressed & 4096 ? -1 : 0
    if (home) {
      if (dx || pressed & 48) return this.radio.turn(dx || (pressed & 16 ? -1 : 1))
      if (pressed & 4) return $('[data-action=newGame]')?.click()
      if (pressed & 8) return $('[data-action=signals]')?.click()
      if (pressed & 513) return $(this.radio.selected)?.click()
      if (dy) {
        if (this.radio.index >= 0) return this.radio.turn(dy)
        const row = Number($(this.radio.selected).dataset.fm)
        $('[data-fm="' + ((row + 6 + dy) % 6) + '"]')?.focus()
        activate()
        fx('select')
      }
      return
    }
    if (!(pressed & 513) && !dx && !dy) return
    const root = screen === 'play' ? $('#stage .overlay') : $('#stage')
    const choices = [...root.querySelectorAll<Choice>('button,select,input[type="range"]')].filter(visible)
    if (screen === 'prologue') choices.push($<HTMLButtonElement>('#bar .fl-skip'))
    if (!choices.length) return
    const primary = choices.find((el) => el.classList.contains('hot')) ?? choices[0]
    const focused = choices.find((el) => el === document.activeElement)
    const active = focused ?? choices.find((el) => this.focus && el.dataset.action === this.focus) ?? primary
    if (pressed & 513) {
      this.focus = active.dataset.action || ''
      if (active instanceof HTMLButtonElement) active.click()
      else active.focus()
      return
    }
    let next = active
    if (focused && dx && active instanceof HTMLSelectElement) {
      active.selectedIndex = (active.selectedIndex + active.options.length + dx) % active.options.length
      active.dispatchEvent(new Event('change'))
    } else if (focused && dx && active instanceof HTMLInputElement) {
      if (dx > 0) active.stepUp()
      else active.stepDown()
      active.dispatchEvent(new Event('input', { bubbles: true }))
    } else if (focused) next = move(choices, active, dx, dy)
    next.focus()
    this.focus = next.dataset.action || ''
    activate()
    fx('select')
  }
}
