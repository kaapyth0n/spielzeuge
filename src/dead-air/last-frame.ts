import type { Game, Mode } from './engine'
import { $, btn, icon, lang, say, t } from './ui'
import { tracks } from './story'
import './last-frame.css'
import { stamp } from './race-lap'

/** One detached photo, never a capture of the user's screen or a replay input.
 * Keep the capture key on the visual side so it cannot change the run. */
export class LastFrame {
  private photo?: HTMLCanvasElement
  private tick = 0
  private clock?: number
  private moment = 0
  private mode?: Mode
  clear() {
    this.tick = 0
    this.photo = undefined
    this.mode = undefined
  }
  step() {
    this.tick++
  }
  capture(game: Game, mode: Mode, src: HTMLCanvasElement) {
    if (this.photo || !game.shutter || !src.width || !src.height) return
    const frame = document.createElement('canvas')
    frame.width = src.width
    frame.height = src.height
    const c = frame.getContext('2d')
    if (!c) return
    c.drawImage(src, 0, 0)
    this.clock = game.photoTime
    this.moment = this.tick
    this.mode = mode
    this.photo = frame
  }
  get still() {
    return this.photo
  }
  get time() {
    if (this.clock !== undefined) return stamp(this.clock)
    const n = this.moment
    const pad = (v: number) => String(Math.floor(v)).padStart(2, '0')
    return pad(n / 3600) + ':' + pad((n / 60) % 60) + ':' + pad(n % 60)
  }
  markup(stats: string) {
    if (!this.photo || !this.mode) return stats
    const label = t('Сохранить кадр', 'Bild speichern', 'Save frame')
    return `<article class="last-frame">
     <figure>
       <div class="frame-print">
         <div aria-hidden="true">DEAD AIR　/　89.9 <time>◆　${this.time}</time></div>
         <div id="frame-film" role="img" aria-label="${t(
           'Решающий момент',
           'Entscheidender Moment',
           'Decisive moment'
         )} · ${tracks[this.mode][0][lang]}"></div>
         <figcaption>${btn(
           'snapshot',
           icon('cassette') + label,
           '',
           'title="PNG"'
         )}<i aria-hidden="true">89<span>·</span>9</i></figcaption>
       </div>
     </figure>
     ${stats}
   </article>`
  }
  print() {
    const slot = $('#frame-film')
    if (!slot || !this.photo) return
    slot.append(this.photo)
  }
  save() {
    if (!this.photo) return
    try {
      const link = document.createElement('a')
      link.href = this.photo.toDataURL('image/png')
      link.download = 'DEAD-AIR-' + this.mode + '-' + this.time.replaceAll(':', '-') + '.png'
      link.click()
      say(t('Снимок', 'Momentaufnahme', 'Snapshot'))
    } catch {
      say(t('Кадр недоступен', 'Foto nicht verfügbar', 'Photo unavailable'))
    }
  }
}
