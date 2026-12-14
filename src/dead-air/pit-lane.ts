import { $, btn, lang, t, icon, portrait, say, fx } from './ui'
import { tracks, contacts, line } from './story'
import { seawall, beamCue } from './breakwater-copy'
import { stamp } from './race-lap'
import type { pit } from './interceptor-pit'
import './pit-lane.css'

const rim = () => t('Боксы', 'Boxengasse', 'Pit lane')
const roadName = (coast: boolean) => (coast ? seawall : tracks.drive)[0][lang]
const pickName = (coast: boolean) => (coast ? roadName(true) : t('Закат', 'Abendrot', 'Sunset'))
const film = line('Проведи, чтобы повернуть камеру', 'Zum Drehen wischen', 'Drag to orbit')
const calls = [
  line(
    'Последняя передача поёт как хор. Хочу услышать её в тоннеле.',
    'Im letzten Gang singt er wie ein Chor. Den will ich im Tunnel hören.',
    'Top gear sounds like a choir. I want to hear it in the tunnel.'
  ),
  line(
    'На торпеде след от кружки сына. Чуть не стёр, пока машину собирал.',
    'Der Tassenrand auf dem Armaturenbrett ist von meinem Sohn. Beim Aufbau hätte ich ihn fast wegpoliert.',
    'That mug ring on the dash is my boy’s. Nearly buffed it out when I rebuilt her.'
  ),
  line(
    'В зеркале огни рынка. Там до сих пор держат для меня место.',
    'Im Spiegel sehe ich die Lichter vom Markt. Dort halten sie mir immer noch einen Platz frei.',
    'Market lights in the mirror. They still keep my seat for me.'
  ),
]
const model = ['SOLA 64', 'RIGA GT', 'KITE 71']
const spec = ['2.64', '2.53', '2.71']
const wheelbase = () => t('База', 'Radstand', 'Wheelbase')
const pilotName = (i: number) => contacts[i][0][lang]
const prev = () => t('Повернуть влево', 'Nach links drehen', 'Rotate left')
const next = () => t('Повернуть вправо', 'Nach rechts drehen', 'Rotate right')
const openPit = () =>
  '<svg width="20" height="15" viewBox="0 0 24 18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M1 17V6L12 1l11 5v11M4 17v-6h16v6M4 14h16M4 8h16"/></svg>' +
  rim()
export function roadSwitch(coast: boolean, garage: boolean, enabled: boolean) {
  if (!garage && !enabled) return ''
  return `<div class="road-switch">${[false, true]
    .map((on, i) =>
      btn('seawall' + i, pickName(on), on === coast ? 'is-road' : '', 'aria-pressed="' + (on === coast) + '"')
    )
    .join('')}${garage ? btn('garage', openPit(), 'to-pit') : ''}</div>`
}

type Bay = Exclude<ReturnType<typeof pit>, undefined>

export class PitLane {
  hero = 0
  coast = false
  private static open?: typeof pit
  private show?: Bay
  private angle = 0
  private aim = 0
  private inspected = 0
  private people = 1
  private dragged?: { id: number; x: number; y: number; start: number; zoom: number }
  private magnification = 0
  private zoom = 0
  private reduced = false
  private canvas?: HTMLCanvasElement
  private field = false
  private record = 0

  start(count: number, fromField: boolean, hero: number, best: number) {
    this.people = count
    this.field = fromField
    this.inspected = count > 1 ? 0 : fromField ? hero : this.hero
    this.record = best
    this.angle = this.aim = this.magnification = this.zoom = 0
  }
  get driver() {
    return this.inspected
  }
  private zoomTo(z: number) {
    this.zoom = Math.max(0, Math.min(1, z))
    const b = $<HTMLButtonElement>('.pit-guide button')
    if (b && b.getAttribute('aria-pressed') !== String(this.zoom > 0.49)) {
      b.textContent = this.zoom > 0.49 ? '−' : '+'
      b.setAttribute('aria-pressed', String(this.zoom > 0.49))
    }
  }
  private plate() {
    const id = this.inspected
    const talk = this.coast && id === 0 ? beamCue[lang] : calls[id][lang]
    const time = this.coast && this.record ? stamp(this.record) : ''
    return `<div class="pit-id">
  <small>${this.people > 1 ? 'P' + (id + 1) + ' ・ ' : ''}${pilotName(id)} <em> / 0${id + 1}</em></small>
  <h1>${model[id]}</h1>
  <span>${wheelbase()}　${lang === 'en' ? spec[id] : spec[id].replace('.', ',')} ${t('м', 'm', 'm')}</span>
  </div>
  <div class="pit-slip"><small>${roadName(this.coast)}</small>${
      time ? '<b>◇ ' + time + '</b>' : ''
    }<p data-voice>${talk}</p></div>`
  }
  private panel() {
    const inspect = this.people > 1
    const ids = this.people > 1 ? this.people : 3
    const grid = Array.from({ length: ids }, (_, i) =>
      btn(
        'driver' + i,
        (this.people > 1 ? 'P' + (i + 1) + ' ' : '') + pilotName(i),
        i === this.inspected ? 'is-road' : '',
        'aria-pressed="' + (i === this.inspected) + '"'
      )
    ).join('')
    const ready = this.field ? t('На дамбу', 'Zum Damm', 'To the dam') : t('На старт', 'Zum Start', 'Race')
    return `<div class="pit-tray">
   <div><small>${
     inspect ? t('Осмотреть', 'Ansehen', 'Inspect') : t('За рулём', 'Am Steuer', 'Driver')
   }</small><div class="pit-row">${grid}</div></div>
   <div class="pit-select"><small>${t('Трасса', 'Strecke', 'Course')}</small>${roadSwitch(
      this.coast,
      false,
      true
    )}</div>
   ${btn('pitgo', icon('play') + (this.field && !this.coast ? roadName(false) : ready), 'hot')}
   </div>`
  }
  markup() {
    return `<section class="pit-lane" aria-label="${rim()}">
     <canvas id="pit-view" role="img" aria-label="${film[lang]}"></canvas>
     <div class="pit-postcard">${portrait(this.inspected)}</div>
     <div class="pit-bill">${this.plate()}</div>
     <div class="pit-orbit">${btn('orbit0', '‹', '', 'aria-label="' + prev() + '"')}<div class="pit-guide"><small>${
      film[lang]
    }</small>${btn(
      'zoom',
      this.zoom > 0.49 ? '−' : '+',
      '',
      'aria-label="' + t('Приближение', 'Zoom', 'Zoom') + '" aria-pressed="' + (this.zoom > 0.49) + '"'
    )}</div>${btn('orbit1', '›', '', 'aria-label="' + next() + '"')}</div>
     <div class="pit-input">${this.panel()}</div>
   </section>`
  }
  mount() {
    this.dispose()
    const c = (this.canvas = $<HTMLCanvasElement>('#pit-view'))
    this.reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    c.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return
      this.dragged = { id: e.pointerId, x: e.clientX, y: e.clientY, start: this.angle, zoom: this.zoom }
      c.setPointerCapture(e.pointerId)
    }
    c.onpointermove = (e) => {
      const d = this.dragged
      if (d?.id === e.pointerId) {
        this.aim = d.start + (4.8 * (e.clientX - d.x)) / Math.max(c.clientWidth, 1)
        if (Math.abs(e.clientY - d.y) > 5)
          this.zoomTo(d.zoom + ((d.y - e.clientY) * 2.65) / Math.max(c.clientHeight, 1))
      }
    }
    c.ondblclick = () => {
      fx('select')
      this.action('zoom', 0)
    }
    c.onlostpointercapture = () => {
      this.dragged = undefined
    }
    const init = (open: typeof pit) => {
      if (this.canvas !== c || !c.isConnected) return
      try {
        this.show = open(c, this.reduced)
      } catch {
        this.show = undefined
      }
      this.frame(0)
    }
    if (PitLane.open) init(PitLane.open)
    else void import('./interceptor-pit').then((m) => init((PitLane.open = m.pit))).catch(() => {})
  }
  frame(dt: number) {
    const bay = this.show,
      c = this.canvas
    if (!bay || !c || document.hidden) return
    this.angle += (this.aim - this.angle) * (this.reduced || this.dragged ? 1 : 1 - Math.exp(-dt * 8.6))
    try {
      this.magnification +=
        (this.zoom - this.magnification) * (this.reduced || this.dragged ? 1 : 1 - Math.exp(-dt * 7))
      if (
        bay.step(
          dt,
          this.inspected,
          this.angle,
          this.coast ? 1 : 0,
          this.people > 1 ? this.inspected : 0,
          this.magnification
        )
      )
        c.parentElement?.classList.add('pit-in')
    } catch {
      c.parentElement?.classList.remove('pit-in')
      this.dispose()
    }
  }
  action(key: string, i: number) {
    if (key === 'zoom') {
      this.zoomTo(this.zoom > 0.49 ? 0 : 1)
      say(this.zoom > 0.49 ? t('Крупный план', 'Nahaufnahme', 'Close-up') : t('Общий план', 'Totale', 'Wide shot'))
      return true
    }
    if (key === 'orbit') {
      this.aim += ((i ? 1 : -1) * Math.PI) / 4
      say(i ? next() : prev())
      return true
    }
    if (key !== 'seawall' && key !== 'driver') return false
    if (key === 'driver') {
      this.inspected = i
      if (this.people === 1 && !this.field) this.hero = i
      this.aim = Math.round(this.angle / (2 * Math.PI)) * Math.PI * 2
    } else this.coast = !!i
    $('.pit-postcard').innerHTML = portrait(this.inspected)
    $('.pit-bill').innerHTML = this.plate()
    $('.pit-input').innerHTML = this.panel()
    $('[data-action="' + key + i + '"]')?.focus({ preventScroll: true })
    say((key === 'driver' ? pilotName(i) : roadName(this.coast)) + '. ' + $('.pit-bill [data-voice]').innerText)
    return true
  }
  dispose() {
    this.canvas = undefined
    this.dragged = undefined
    this.show?.dispose()
    this.show = undefined
  }
}
