import { translations } from './voice-lines'
import type { Lang } from './engine'
import { words } from './street-art'
import { studio, type Seats } from './air-stage'
import { lamps } from './night-lights'
import './air-booth.css'

type Bank = Omit<Seats, 'mode'> & {
  lang: Lang
  selected: Seats['mode']
  slot?: number
  names: string[]
}

export function airBooth({ lang, count, hero, slot, names, selected }: Bank) {
  const local = slot === undefined
  const t = (ru: string, de: string, en: string) => words(lang, ru, de, en)
  const parts = [t('Скорость', 'Tempo', 'Speed'), t('Защита', 'Schutz', 'Shield'), t(...translations('slot-escort'))]
  const chairs = lamps(selected)
    .map((lamp, i) => {
      const present = i < count
      const status =
        slot === i
          ? t(...translations('champ-you'))
          : !present
          ? t('Ждём…', 'Warten…', 'Waiting…')
          : i === 0
          ? t('Ведущий', 'Host', 'Host')
          : t('На связи', 'Bereit', 'Ready')
      const id = (hero + i) % 3
      const role = selected === 'surge' && !local ? '<span class="air-role">' + parts[i] + '</span>' : ''
      const state = local ? '' : '<span class="air-state"><i></i>' + status + '</span>'
      return `<div class="seat${present ? ' filled' : ''}${
        i === slot ? ' is-me' : ''
      }" style="--seat:${lamp};--air-portrait:${id * 50}%">
    <span class="air-standin" aria-hidden="true"></span>
    <span class="air-title">${local ? '' : '<b>P' + (i + 1) + '</b> '}${names[id]}</span>${state}${role}
   </div>`
    })
    .join('')
  return `<air-booth class="crew-seats" data-count="${count}" data-mode="${selected}" data-hero="${hero}">
    <canvas aria-hidden="true" width="384" height="136"></canvas>${chairs}
   </air-booth>`
}

// Elements are mounted by the screen template. Keep the oscillator in phase
// when the room syncs, and only cue a gesture on a newly occupied channel.
let last: (Seats & { at: number }) | undefined
if (typeof customElements !== 'undefined' && !customElements.get('air-booth')) {
  customElements.define(
    'air-booth',
    class extends HTMLElement {
      private stop?: () => void
      connectedCallback() {
        queueMicrotask(() => {
          if (!this.isConnected || this.stop) return
          const c = this.querySelector('canvas')?.getContext('2d')
          if (!c) return
          const start = performance.now()
          const { mode, count, hero } = this.dataset
          const state: Seats = { mode: mode as Seats['mode'], count: Number(count), hero: Number(hero) }
          const different =
            last && start - last.at < 320
              ? last.hero !== state.hero
                ? 7
                : (1 << state.count) - (1 << Math.min(state.count, last.count))
              : 0
          const media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
          let raf = 0
          let at = -Infinity
          const frame = (now: number) => {
            const reduced = media?.matches ?? false
            if (now - at >= 46 || reduced) {
              try {
                studio(c, state, reduced ? 0 : now / 1000, (now - start) / 1000, different, reduced)
                if (this.dataset.painted === undefined) this.dataset.painted = ''
                at = now
              } catch {
                delete this.dataset.painted
                return
              }
            }
            if (!reduced) raf = requestAnimationFrame(frame)
          }
          const resume = () => {
            cancelAnimationFrame(raf)
            at = -Infinity
            frame(performance.now())
          }
          this.stop = () => {
            last = { ...state, at: performance.now() }
            cancelAnimationFrame(raf)
            media?.removeEventListener?.('change', resume)
          }
          media?.addEventListener?.('change', resume)
          frame(start)
        })
      }
      disconnectedCallback() {
        this.stop?.()
        this.stop = undefined
      }
    }
  )
}

// The printable sleeve shares the cabinet art. Do not mount a screen, read
// the current room, or advance the living scene to take this photograph.
let sleeve: HTMLCanvasElement | undefined
export function drawBoothSeat(c: CanvasRenderingContext2D, id: number) {
  if (!sleeve) {
    const film = document.createElement('canvas')
    film.width = 384
    film.height = 136
    const p = film.getContext('2d')
    if (!p) return
    studio(p, { count: 3, hero: 0, mode: 'drive' }, 0, 0, 0, true)
    sleeve = film
  }
  c.save()
  c.imageSmoothingEnabled = false
  c.drawImage(sleeve, Math.max(0, Math.min(2, id | 0)) * 128, 4, 128, 128, 0, 0, 240, 240)
  c.restore()
}
