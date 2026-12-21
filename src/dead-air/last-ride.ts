import type { shoot } from './cut-frame'
import { filmPair } from './film-stock'
import { line } from './story'
import { $, btn, lang, t, sound, say, hush } from './ui'
import { translations, script } from './voice-lines'
import { taps } from './first-light-audio'
import { impulse } from './line-foley'
import { seatLabel } from './port-chapter'
import { titleOf } from './port-airwaves-lines'
import type { Port } from './tide'
import { prepareDialogue } from './voice-track'
import { speaking } from './scene-line'
import './last-ride.css'

export class LastRide {
  private view?: Awaited<ReturnType<typeof shoot>>
  private generation = 0
  private knocks = 0
  private delay = 0
  private clock = 0
  private last = -10
  private language = lang
  private lineStart = 0
  done = false
  private get replied() {
    return this.knocks === 2 && this.delay <= 0
  }
  start(p: Port) {
    this.close()
    const active = this.generation
    const current = () => active === this.generation
    const cue = { shot: 'seat', phase: p.berth ? 'win' : 'in', premiere: 'last-ride', title: line('', '', '') } as const
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      void import('./cut-frame')
        .then((m) => m.shoot(cue, current))
        .then((view) => {
          if (current()) this.view = view
          else view?.dispose()
        })
        .catch(() => {})
    this.knocks = this.clock = this.delay = this.lineStart = 0
    this.last = -10
    this.done = false
    prepareDialogue(sound, lang, 'seat-two', 'seat-near', 'seat-far')
  }
  close() {
    this.generation++
    this.view?.dispose()
    this.view = undefined
    hush()
  }
  markup(p: Port) {
    const id = this.done ? (p.berth ? 'seat-near' : 'seat-far') : 'seat-two'
    const name = this.done ? t('Вера', 'Vera', 'Vera') : t(...translations('name-nika'))
    const { wide, tall } = filmPair({ shot: 'seat', phase: p.berth ? 'win' : 'in' })
    return `<article class="ride-end" data-taps="${this.knocks}">
      <div class="ride-window" aria-hidden="true" style="--wide:url('${wide}');--tall:url('${tall}')"></div>
      <div class="ride-light" aria-hidden="true"></div>
      <div class="ride-response" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="ride-caption"><small>07　/　${titleOf(p.ending)}</small><strong>${t(...translations('chapter-seat'))}</strong></div>
      <div class="ride-words"><b>${name}　/　${
      this.done ? this.where(p) : t('Семёрка', 'Linie 7', 'The Seven')
    }</b><p data-voice aria-live="polite">${script[id][lang]}</p></div>
      ${btn('tapglass', seatLabel() + '　' + this.knocks + '/2', 'ride-tap', 'aria-keyshortcuts="E Enter Space"')}
      ${btn('afterglow', t('Вернуться в порт', 'Zurück zum Hafen', 'Back to port') + '　›', 'ride-back hot')}
    </article>`
  }
  private where(p: Port) {
    return p.berth ? t('Рядом', 'Neben dir', 'Beside you') : t('Баржа · FM', 'Schiff · FM', 'Barge · FM')
  }
  mount() {
    if (this.language !== lang) {
      this.language = lang
      this.lineStart = this.clock
    }
    const card = $('.ride-end')
    card.classList.toggle('answered', this.done)
    card.classList.toggle('replied', this.replied)
    card.querySelector<HTMLElement>('.ride-window')!.onclick = () =>
      card.querySelector<HTMLButtonElement>('.ride-tap')!.click()
    card.querySelector<HTMLButtonElement>('.ride-tap')!.disabled = this.knocks === 2
  }
  private strike(reply = false) {
    const node = sound.output
    if (!node || !sound.hasEffects || document.hidden || document.body.classList.contains('muted')) return
    const at = node.context.currentTime
    impulse(node, 'hull', at, reply ? 0.47 : -0.2, 0.81, reply ? 0.72 : 1.04)
    impulse(node, 'oak', at + 0.006, reply ? 0.47 : -0.2, 0.41, reply ? 0.85 : 1.06)
  }
  tap() {
    if (this.knocks === 2) return
    this.strike()
    this.last = this.clock
    this.knocks++
    this.delay = taps[2] - taps[1]
    $('.ride-end').dataset.taps = String(this.knocks)
    $('.ride-tap').textContent = seatLabel() + '　' + this.knocks + '/2'
    this.mount()
  }
  step(dt: number, p: Port) {
    this.clock += dt
    if (this.view) {
      const surface = $('.ride-window')
      const progress = this.replied ? Math.min(1, (this.clock - this.last) / 3.3) : 0
      try {
        this.view.draw(progress, this.clock, surface.clientWidth || 1, surface.clientHeight || 1)
        if (!surface.firstChild) surface.appendChild(this.view.canvas)
      } catch {
        this.view.dispose()
        this.view = undefined
        surface.replaceChildren()
      }
    }
    // Keep Vera's third knock in rhythm even if the player tapped during
    // Nika's line. Only the spoken reply needs to wait for the other voice.
    if (this.knocks === 2 && this.delay > 0 && (this.delay -= dt) <= 0) {
      this.last = this.clock
      this.strike(true)
      this.mount()
    }
    if (!this.done && this.replied && !speaking('seat-two', this.clock - this.lineStart)) {
      this.done = true
      const words = script[p.berth ? 'seat-near' : 'seat-far'][lang]
      $('.ride-words b').textContent = t('Вера', 'Vera', 'Vera') + '　/　' + this.where(p)
      $('.ride-words p').textContent = words
      this.mount()
      say(words, 0.5, { channel: p.berth ? 'clear' : 'phone' })
      return true
    }
    $('.ride-end').style.setProperty('--echo', String(Math.max(0, 1 - (this.clock - this.last) * 1.8)))
    return false
  }
}
