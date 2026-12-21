import { translations } from './voice-lines'
import type { Game } from './engine'
import type { Driver, Race } from './races'
import { clamp } from './races'
import { $, btn, lang, t, say, sound, hush } from './ui'
import { stamp } from './race-lap'
import { Feed } from './race-feed'
import { raceNote, showPedals, tip, type Note } from './race-coach'

const angle = () => [
  t(...translations('replay-chase')),
  t(...translations('replay-side')),
  t(...translations('replay-top')),
  t(...translations('replay-front')),
  t(...translations('replay-cockpit')),
]
const index = (i: number) => 'P' + (i + 1)
const step = 3
function display(p: Driver, q: Driver, a: number): Driver {
  const smooth = (u: number, v: number) => u + (v - u) * a
  return {
    ...(a < 0.5 ? p : q),
    s: smooth(p.s, q.s),
    v: smooth(p.v, q.v),
    x: smooth(p.x, q.x),
    vx: smooth(p.vx, q.vx),
    flight: smooth(p.flight, q.flight),
    pitch: smooth(p.pitch, q.pitch),
    heading: smooth(p.heading ?? p.vx * 4.85, q.heading ?? q.vx * 4.85),
    rack: smooth(p.rack ?? 0, q.rack ?? 0),
    roll: smooth(p.roll ?? 0, q.roll ?? 0),
    slide: smooth(p.slide ?? 0, q.slide ?? 0),
    slip: smooth(p.slip ?? 0, q.slip ?? 0),
    swing: smooth(p.swing, q.swing),
  }
}

type Mark = 'hit' | 'pass' | 'flight' | 'ring' | 'lead' | 'exit' | 'start'
const chapters = () => ({
  hit: t(...translations('replay-hit')),
  pass: t(...translations('replay-pass')),
  flight: t(...translations('replay-flight')),
  ring: t(...translations('replay-ring')),
  lead: t(...translations('replay-lead')),
  exit: t(...translations('replay-exit')),
  start: t(...translations('replay-start')),
})
interface Cut {
  time: number
  type: Mark
}
type Key = 'take' | 'rewind' | 'forward' | 'shot' | 'driver' | 'rate' | 'still' | 'eject'
const name = (act: Key) => '[data-action="' + act + '"]'

// Playback owns a small, short-lived copy. Never tick a race, edit a record
// or trigger rewards from a replay, even when changing network viewpoints.
export class Cassette {
  private screen = new Feed()
  private film: Driver[][] = []
  private markers: Cut[][] = []
  private road?: Race
  private playhead = 0
  private until = 0
  private camera = 0
  private driver = 0
  private speed = 1
  note?: Note
  private reviewing = false
  private slot = 0
  private playing = false
  private dirty = false
  active = false
  load(g: Game, slot: number) {
    this.unload()
    if (!('race' in g)) return
    const race = g.race as Race
    this.road = { ...race, cars: [] }
    this.driver = this.slot = slot
    this.markers = race.cars.map(() => [{ time: 0, type: 'start' }])
    this.capture(g)
  }
  capture(g: Game) {
    if (!this.road || !('race' in g)) return
    const { cars, t } = g.race as Race
    if (t % step && !g.result) return
    const prev = this.film.at(-1)
    if (prev)
      for (const p of cars) {
        const q = prev[p.id]
        const type =
          p.rings > q.rings
            ? 'ring'
            : p.hit > q.hit
            ? 'hit'
            : p.passes > q.passes
            ? 'pass'
            : p.jumpLine && !q.jumpLine
            ? 'flight'
            : p.place === 1 && q.place !== 1 && t > 180
            ? 'lead'
            : undefined
        const list = this.markers[p.id]
        if (type && (type === 'ring' || t - list.at(-1)!.time > 35)) list.push({ time: t, type })
        if (g.result) list.push({ time: t, type: 'exit' })
      }
    this.film.push(cars.map((p) => ({ ...p })))
    if (g.result) this.note = raceNote(this.film, this.slot, step, !!this.road?.breakwater, this.road?.gates)
    this.until = t
  }
  trim(t: number) {
    this.film.length = Math.min(Math.floor(t / step) + 1, this.film.length)
    this.markers = this.markers.map((list) => list.filter((c) => c.time <= t))
    this.until = t
  }
  get available() {
    return this.film.length > 1
  }
  get advice() {
    return this.note ? tip(this.note, lang) : ''
  }
  lesson() {
    return this.note
      ? btn(
          'coach',
          t(...translations('replay-review')) + ' · ' + index(this.slot) + ' · ' + stamp(this.note.time),
          'review-moment',
          `title="${this.advice}"`
        )
      : ''
  }
  start(coach = false) {
    this.active = true
    this.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches
    this.playhead = 0
    this.speed = 1
    this.camera = 1
    this.reviewing = coach && !!this.note
    if (this.reviewing && this.note) {
      this.driver = this.slot
      this.playhead = Math.max(0, this.note.time - (this.playing ? 103 : 4))
      this.speed = 0.5
      this.camera = 0
    }
    this.dirty = true
  }
  stop() {
    this.screen.close()
    this.playing = this.active = false
  }
  unload() {
    this.stop()
    this.note = undefined
    this.reviewing = false
    this.film = []
    this.markers = []
    this.road = undefined
  }
  markup() {
    const label = t(...translations('replay-race'))
    const icon = (act: Key, key: string, word: string) =>
      btn(act, key, '', 'aria-label="' + word + '" title="' + word + '"')
    this.dirty = true
    return `<section class="vhs">
      <canvas id="vhs" width="1600" height="900" aria-label="${label}"></canvas>
      <div class="vhs-console">
      ${
        this.reviewing && this.note
          ? `<div class="vhs-advice"><b>${t('ВЕГА', 'VEGA', 'VEGA')} · ${stamp(this.note.time)}</b> ${
              this.advice
            }</div>`
          : ''
      }
      <div class="vhs-seek">
        <time>${stamp(this.playhead)}</time>
        <div><div class="vhs-marks"></div>
        <input aria-label="${label}" id="vhs-seek" type="range" min="0" max="${
      this.until
    }" step="1" value="${Math.round(this.playhead)}"></div>
        <time>${stamp(this.until)}</time>
      </div>
      <nav aria-label="${label}">
        ${icon('rewind', '|◀', t('Предыдущий момент', 'Vorige Szene', 'Previous moment'))}
        ${btn('take', this.playing ? 'Ⅱ' : '▶', 'hot')}
        ${icon('forward', '▶|', t('Следующий момент', 'Nächste Szene', 'Next moment'))}
        ${btn('rate', this.speed + '×')}
        ${btn('driver', index(this.driver))}
        ${btn('shot', angle()[this.camera])}
        ${btn('still', t(...translations('replay-snapshot')))}
        ${btn('eject', t(...translations('control-results')))}
      </nav>
      </div></section>`
  }
  private controls() {
    const toggle = $<HTMLButtonElement>(name('take'))
    const text = this.playing ? t('Пауза', 'Pause', 'Pause') : t('Смотреть', 'Abspielen', 'Play')
    toggle.textContent = this.playing ? 'Ⅱ' : '▶'
    toggle.setAttribute('aria-label', text)
    $(name('driver')).textContent = index(this.driver)
    $(name('driver')).setAttribute('aria-label', t(...translations('replay-driver')) + ' ' + index(this.driver))
    $(name('rate')).textContent = this.speed + '×'
    $(name('rate')).setAttribute('aria-label', t('Скорость', 'Tempo', 'Speed') + ' ' + this.speed + '×')
    $(name('shot')).textContent = angle()[this.camera]
    $('.vhs-marks').innerHTML = this.markers[this.driver]
      .map(
        ({ time, type }) =>
          `<i class="${type}" title="${chapters()[type]}" style="left:${(time / this.until) * 100}%"></i>`
      )
      .join('')
  }
  private resume() {
    this.reviewing = false
    $('.vhs-advice')?.remove()
  }
  scrub(n: number, seek = true) {
    if (this.reviewing && seek) {
      this.resume()
      hush()
    }
    this.playing = false
    this.playhead = clamp(n, 0, this.until)
    this.dirty = true
    this.show(0)
  }
  suspend() {
    if (this.active) this.scrub(this.playhead, false)
  }
  action(act: string) {
    if (['driver', 'rewind', 'forward'].includes(act) || (act === 'take' && !this.playing)) this.resume()
    const cuts = this.markers[this.driver]
    this.dirty = true
    switch (act as Key) {
      case 'take':
        if (this.playhead >= this.until) this.playhead = 0
        this.playing = !this.playing
        say(this.playing ? t(...translations('replay-play')) : t('Пауза', 'Pause', 'Pause'))
        break
      case 'rewind':
      case 'forward': {
        const pick =
          act === 'rewind'
            ? [...cuts].reverse().find((c) => c.time < this.playhead - 1) ?? cuts[0]
            : cuts.find((c) => c.time > this.playhead + 1) ?? cuts.at(-1)!
        this.scrub(pick.time)
        say(chapters()[pick.type] + ' ' + stamp(pick.time))
        break
      }
      case 'driver':
        this.driver = (this.driver + 1) % this.film[0].length
        say(t(...translations('replay-driver')) + ' ' + index(this.driver))
        break
      case 'shot':
        this.camera = (this.camera + 1) % angle().length
        say(angle()[this.camera])
        break
      case 'rate':
        this.speed = this.speed === 1 ? 0.5 : this.speed === 0.5 ? 0.25 : this.speed === 0.25 ? 2 : 1
        say(t('Скорость', 'Tempo', 'Speed') + ' ' + this.speed)
        break
      case 'still': {
        // Render the clean frame for export, then restore Vega’s instruments.
        this.playing = false
        this.dirty = true
        this.show(0, true)
        const moment = Math.round(this.playhead),
          driver = this.driver
        try {
          const image = document.createElement('a')
          image.download = 'DEAD-AIR-89.9-' + index(driver) + '-' + moment + '.png'
          image.href = $<HTMLCanvasElement>('#vhs').toDataURL('image/png')
          image.click()
          say(t(...translations('replay-snapshot')))
        } catch {
          say(t('Кадр недоступен', 'Foto nicht verfügbar', 'Photo unavailable'))
        } finally {
          this.dirty = true
        }
        break
      }
      default:
        return false
    }
    this.show(0)
    return true
  }
  show(ms: number, clean = false) {
    if (!this.active || !this.road) return
    const canvas = $<HTMLCanvasElement>('#vhs')
    const c = canvas?.getContext('2d')
    if (!c || (!this.playing && !this.dirty && canvas.dataset.layer && canvas.dataset.layer !== 'loading')) return
    if (this.playing) this.playhead += ms * 0.06 * this.speed
    if (this.reviewing && this.note && this.playing && this.playhead > this.note.time + 37) {
      this.playhead = this.note.time + 37
      this.playing = false
      this.dirty = true
    }
    if (this.playhead >= this.until) {
      this.playhead = this.until
      this.playing = false
      this.dirty = true
    }
    const k = Math.min(this.film.length - 2, Math.floor(this.playhead / step))
    const part = clamp((this.playhead - k * step) / Math.min(step, this.until - k * step), 0, 1)
    const race = this.road
    race.t = this.playhead
    race.cars = this.film[k].map((p, id) => display(p, this.film[k + 1][id], part))
    c.save()
    c.scale(2.5, 2.5)
    this.screen.draw(c, { race }, lang, 0, this.playing ? sound.output : undefined, false, {
      slot: this.driver,
      shot: this.camera,
    })
    c.restore()
    if (!clean && this.reviewing && this.note) {
      c.save()
      c.scale(canvas.width / 640, canvas.height / 360)
      showPedals(c, race.cars[this.driver], lang, this.playhead - this.note.time, this.note, race.gates)
      c.restore()
    }
    if (this.dirty) {
      this.controls()
      this.dirty = false
    }
    $<HTMLButtonElement>(name('shot')).disabled = canvas.dataset.layer !== 'webgl'
    const range = $<HTMLInputElement>('#vhs-seek')
    range.value = String(Math.round(this.playhead))
    range.setAttribute('aria-valuetext', stamp(this.playhead))
    const clock = $('.vhs-seek time')
    clock.textContent = stamp(this.playhead)
  }
}
