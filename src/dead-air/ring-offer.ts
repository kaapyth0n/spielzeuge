import type { Fighter } from './street-fight'
import type { Fx, Lang } from './engine'
import { A, B } from './engine'
import { clamp, words } from './street-art'
import { ease } from './ring-impact'
import { script } from './voice-lines'

export const invite = 46,
  last = 156,
  hold = 21,
  approachTime = 50,
  gift = 48,
  playback = 214
export const voice = (lang: Lang) => script.window[lang]
export const line = (lang: Lang, help: boolean) =>
  help
    ? words(
        lang,
        'Смотритель сжимает твою руку и вкладывает в неё кассету.',
        'Der Wächter drückt dir die Kassette in die Hand.',
        'The Warden takes your hand and presses the tape into it.'
      )
    : words(
        lang,
        'Из разбитого реле выкатилась кассета.',
        'Aus dem kaputten Relais fällt eine Kassette.',
        'A tape slips out of the broken relay.'
      )

// Input stays on the same timeline as the round for LAN, replays and guest slots.
// Every live player must first release B while the invitation is on screen.
export class Offer {
  ready = 0
  held = [0, 0, 0]
  start = 0
  helper?: Fighter
  x = 0
  y = 0
  side = 1
  readonly warden: Fighter
  constructor(warden: Fighter) {
    this.warden = warden
  }
  get pressure() {
    return Math.max(...this.held) / hold
  }
  get take() {
    return this.helper ? this.start + approachTime + gift : last + 10
  }
  step(t: number, team: Fighter[], input: number[], fx: (s: Fx) => void) {
    const w = this.warden
    if (!this.helper && t >= invite && t <= last) {
      for (const f of team) {
        if (!f.hp || f.ai) continue
        const i = f.index,
          bit = 1 << i
        const buttons = (input[i] || 0) & (A | B)
        if (!buttons) this.ready |= bit
        if (buttons !== B || !(this.ready & bit)) {
          this.held[i] = 0
          if (buttons & A) this.ready &= ~bit
          continue
        }
        if (++this.held[i] !== hold) continue
        this.helper = f
        this.x = f.x
        this.y = f.y
        this.side = w.x < 107 ? -1 : w.x > 533 ? 1 : f.x < w.x ? 1 : -1
        this.start = t
        fx('rush')
        break
      }
    }
    const p = this.helper
    if (!p) {
      if (t === last + 13) fx('taps')
      return
    }
    const since = t - this.start
    const u = ease(0, approachTime, since)
    p.x = this.x + (w.x - this.side * 70 - this.x) * u
    p.y = this.y + (w.y - this.y) * u
    p.run = since < approachTime
    p.dir = p.graceSide = this.side
    w.graceSide = -this.side
    if (since >= approachTime) w.dir = w.graceSide
    p.graceBeat = w.graceBeat = Math.max(0, since - approachTime)
    p.graceX = w.x
    p.graceY = w.y
    w.graceX = p.x
    w.graceY = p.y
    if (p.graceBeat === gift) fx('taps')
  }
  // Bring the relay back into shot if the last fight moved up the street.
  pan(age: number) {
    const x = this.warden.x
    return (x - clamp(x, 108, 532)) * ease(12, 48, age)
  }
}
