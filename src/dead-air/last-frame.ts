import { translations } from './voice-lines'
import type { Game, Mode } from './engine'
import { $, btn, icon, lang, say, t } from './ui'
import type { Race } from './races'
import { lineCard } from './stripe-print'
import { seawall } from './breakwater-copy'
import { tracks } from './story'
import './last-frame.css'
import { stamp, photoStamp } from './race-lap'

/** One detached photo, never a capture of the user's screen or a replay input.
 * Keep the capture key on the visual side so it cannot change the run. */
export class LastFrame {
  private photo?: HTMLCanvasElement
  private tick = 0
  private clock?: number
  private moment = 0
  private mode?: Mode
  private coast = false
  private proof?: ReturnType<typeof lineCard>
  private strip?: HTMLCanvasElement
  private showing = false
  private printTime?: string
  clear() {
    this.tick = 0
    this.photo = undefined
    this.strip = undefined
    this.proof = undefined
    this.printTime = undefined
    this.showing = false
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
    this.coast = mode === 'drive' && 'race' in game && !!(game.race as Race).breakwater
    this.photo = frame
  }
  get still() {
    return this.photo
  }
  get time() {
    if (this.clock !== undefined) return this.printTime ?? stamp(this.clock)
    const n = this.moment
    const pad = (v: number) => String(Math.floor(v)).padStart(2, '0')
    return pad(n / 3600) + ':' + pad((n / 60) % 60) + ':' + pad(n % 60)
  }
  finish(r?: Race, view?: number) {
    if (!r || r.relay || this.clock === undefined) return
    this.printTime = photoStamp(r, this.clock)
    if (r.mode !== 'drive') return
    const slot = r.cars.find((p) => p.human && p.arrived === this.clock && (view === undefined || view === p.id))
    if (slot) this.proof = lineCard(r, slot.id)
  }
  markup(stats: string) {
    if (!this.photo || !this.mode) return stats
    const label = t(...translations('photo-save'))
    return `<article class="last-frame">
     <figure>
       <div class="frame-print">
         <div aria-hidden="true">DEAD AIR　/　89.9 <time>◆　${this.time}</time></div>
         <div id="frame-film" role="img" aria-label="${t(
           'Решающий момент',
           'Entscheidender Moment',
           'Decisive moment'
         )} · ${(this.coast ? seawall[0] : tracks[this.mode][0])[lang]}"></div>
         <figcaption>${btn('snapshot', icon('cassette') + label, '', 'title="PNG"')}${
           this.proof
             ? btn(
                 'onLine',
                 this.showing ? t(...translations('replay-proof')) : t('На линии', 'Ziellinie', 'On the line'),
                 'stripe-tab',
                 'aria-pressed="' + this.showing + '"'
               )
             : ''
         }<i aria-hidden="true">89<span>·</span>9</i></figcaption>
       </div>
     </figure>
     ${stats}
   </article>`
  }
  print() {
    const slot = $('#frame-film')
    if (!slot || !this.photo) return
    if (!this.showing || !this.proof) {
      slot.append(this.photo)
      return
    }
    const canvas = (this.strip = document.createElement('canvas'))
    canvas.style.imageRendering = 'auto'
    slot.append(canvas)
    slot.setAttribute('aria-label', this.proof.note)
    void this.proof.draw(canvas)
  }
  switchPhoto() {
    if (!this.proof) return
    this.showing = !this.showing
    say(this.showing ? this.proof.note : t(...translations('replay-proof')))
  }
  save() {
    if (!this.photo) return
    try {
      const link = document.createElement('a')
      const view = this.showing && this.strip?.dataset.render ? this.strip : this.photo
      link.href = view.toDataURL('image/png')
      link.download =
        (view === this.photo ? 'DEAD-AIR-' : 'DEAD-AIR-AXLE-') +
        this.mode +
        '-' +
        this.time.replaceAll(':', '-') +
        '.png'
      link.click()
      say(t(...translations('replay-photo')))
    } catch {
      say(t('Кадр недоступен', 'Foto nicht verfügbar', 'Photo unavailable'))
    }
  }
}
