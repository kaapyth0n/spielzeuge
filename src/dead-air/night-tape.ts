import type { Mode, Result } from './engine'
import type { Desk, RequestSide, Room } from './wire'
import { seawall } from './breakwater-copy'
import { modes, tracks } from './story'
import { $, btn, icon, lang, say, t } from './ui'
import { printSleeve, type Take } from './night-print'
import { single } from './night-single'
import './night-tape.css'
import { lamps } from './night-lights'

const catalogue: RequestSide[] = [
  ...modes.map((mode) => ({ mode, team: false })),
  ...(['drive', 'top', 'side', 'surge'] as const).map((mode) => ({ mode, team: true })),
  { mode: 'drive', team: false, breakwater: true },
  { mode: 'drive', team: true, breakwater: true },
]
const title = (pick: RequestSide) =>
  (pick.breakwater ? seawall[0][lang] : tracks[pick.mode][0][lang]) +
  (pick.team ? ' · ' + (pick.mode === 'surge' ? t('Буря', 'Sturm', 'Storm') : t('Эстафета', 'Staffel', 'Relay')) : '')
const find = (req: RequestSide) =>
  catalogue.findIndex((c) => req.mode === c.mode && !!req.team === c.team && !!req.breakwater === !!c.breakwater)
const cassette = () => t('Ночной эфир', 'Nachtsendung', 'Night show')
export const atDial = (room: Room) => (room.desk?.take ?? 0) % room.count
export const canSelect = (room: Room) => room.slot === atDial(room)
const handoff = (take: number, n: number) => `P${(take % n) + 1} · ${t('выбор игры', 'Spiel wählen', 'picks next')}`
const photos = () => t('Сохранить три кадра', 'Drei Fotos speichern', 'Save photo strip')

// The set list lives on each machine. Only the dial and requests travel
// between friends. Neither screenshots nor story progress enter the room.
export class NightTape {
  local?: number
  takes: Take[] = []
  private lineup?: number
  private cue?: number
  private review = false
  private wrapUntil = 0
  private card?: HTMLCanvasElement
  private printedIn?: string
  private room?: Room
  private count = 0
  private masks: number[] = []
  private beat = 0
  private ticks = 0
  pulse() {
    this.ticks++
  }
  signal() {
    this.beat |= 1 << Math.floor(this.ticks / 15) % 8
  }

  reset() {
    this.local = undefined
    this.lineup = undefined
    this.room = undefined
    this.cue = undefined
    this.review = false
    this.wrapUntil = 0
    this.clear()
  }
  private clear() {
    this.masks = []
    this.takes = []
    this.card = undefined
    this.printedIn = undefined
  }
  lobby(room: Room) {
    if (!room.desk || this.lineup !== room.desk.lineup || this.room?.code !== room.code) this.reset()
    this.lineup = room.desk?.lineup
    this.room = room
    this.review = false
    this.wrapUntil = 0
    this.cue = undefined
    if (room.desk?.take === 0 || (room.desk?.take === undefined && this.takes.length < 3)) this.clear()
  }
  toggle() {
    const on = this.local === undefined
    this.local = on ? 0 : undefined
    this.clear()
  }
  advance() {
    this.local = this.local === undefined || this.local >= 2 ? undefined : this.local + 1
  }
  get next() {
    return this.local === undefined || this.local === 2
      ? t('К выбору игр', 'Zur Spielauswahl', 'Choose a game')
      : handoff(this.local + 1, this.count)
  }
  begin(n: number) {
    this.count = n
    this.beat = this.ticks = 0
    this.cue = undefined
    this.review = false
    this.wrapUntil = 0
    if (this.take === undefined || !this.take) this.clear()
  }
  private get take() {
    return this.room ? this.room.desk?.take : this.local
  }

  record(mode: Mode, team: boolean, result: Result, photo?: HTMLCanvasElement, breakwater = false) {
    if (this.take === undefined || this.take !== this.takes.length) return
    let frame: HTMLCanvasElement | undefined
    if (photo?.width && photo.height) {
      frame = document.createElement('canvas')
      frame.width = 720
      frame.height = 405
      const g = frame.getContext('2d')
      if (g) {
        g.imageSmoothingEnabled = photo.width >= 720
        const scale = Math.min(frame.width / photo.width, frame.height / photo.height)
        const w = photo.width * scale,
          h = photo.height * scale
        g.drawImage(photo, (720 - w) / 2, (405 - h) / 2, w, h)
      }
    }
    this.takes.push({ mode, team, breakwater, frame, won: result.won, points: result.scores.slice() })
    this.masks.push(modes.indexOf(mode) | ((result.scores.reduce((a, b) => a + b, 0) & 3) << 4) | (this.beat << 6))
    if (this.takes.length === 3 && this.hits >= 2) single.save(this.masks)
  }
  get hits() {
    return new Set(this.takes.filter((a) => a.won).map((a) => a.mode)).size
  }
  private slip(result: boolean) {
    const take = this.take
    if (this.takes.length === 3) {
      const on = this.hits >= 2
      return `<div class="night-finale ${on ? 'night-on' : ''}"><span>${
        on
          ? t('Нас взяли в ротацию', 'Wir sind im Programm', 'On the air')
          : t('Пробная запись', 'Demoaufnahme', 'Demo tape')
      } · ${this.hits}/3</span>
      <div class="night-strip"></div>${btn('saveSet', icon('cassette') + photos())}
      ${
        on
          ? `<span>${t(
              'Три игры стали мелодией. Знаки ♪ слышны в верхних нотах.',
              'Drei Spiele, eine Melodie. Eure ♪-Rufe klingen als hohe Töne.',
              'Three games made this melody. Listen for your ♪ calls in the high notes.'
            )}</span>` + single.buttons()
          : ''
      }</div>`
    }
    if (take === undefined) return ''
    const cue = result ? take + 1 : take
    return `<div class="night-flow">
     <strong>${cassette()} · ${take + 1}/3</strong>
     <div>${this.takes
       .map(
         (a, i) =>
           `<span class="${a.won ? 'night-on' : ''}">${a.won ? '◆' : '×'} P${1 + (i % this.count)} · ${
             (a.breakwater ? seawall[0] : tracks[a.mode][0])[lang]
           }</span>`
       )
       .join('')}</div>
     ${
       cue < 3
         ? `<b>${handoff(cue, this.count)}${
             !result && !this.room ? ' · ' + ['← → / Z', 'A D / F', 'J L / O'][cue % this.count] : ''
           }</b>`
         : ''
     }
     <span>${t(
       'Для эфира победи в двух разных играх.',
       'Gewinnt zwei verschiedene Spiele für die Sendung.',
       'Win two different games to get on air.'
     )}</span>
   </div>`
  }
  print() {
    const node = $('.night-strip')
    if (!node || this.takes.length !== 3) return
    if (!this.card || this.printedIn !== lang) {
      this.card = printSleeve(this.takes, this.hits)
      this.printedIn = lang
    }
    node.append(this.card)
  }
  save() {
    if (!this.card) return
    try {
      const a = document.createElement('a')
      a.href = this.card.toDataURL('image/png')
      a.download = 'DEAD-AIR-89.9-night.png'
      a.click()
      say(photos())
    } catch {
      say(t('Кадр недоступен', 'Foto nicht verfügbar', 'Photo unavailable'))
    }
  }
  panel(n: number, room?: Room) {
    if (n < 2 || (room && !room.desk)) return room ? '' : single.buttons()
    this.count = n
    const help = t(
      'Три игры · выбираем по очереди',
      'Drei Spiele · abwechselnd wählen',
      'Three games · take turns picking'
    )
    const active = this.take !== undefined
    return `<div class="set-list">
     ${
       !room?.slot
         ? btn(
             'switchSet',
             icon('cassette') + (active ? t('Завершить эфир', 'Sendung beenden', 'End the set') : cassette() + '　×3'),
             'night-switch ' + (active ? 'chosen' : ''),
             'aria-pressed="' + active + '" title="' + help + '"'
           )
         : ''
     }
     ${!active && !room?.slot ? `<small>${help}</small>` : ''}
     ${this.slip(false)}
     ${!room && !active && this.takes.length < 3 ? single.buttons() : ''}
    </div>`
  }
  result() {
    return this.slip(true)
  }
  // A guest can ask for a different game without losing their current view.
  // Keep the selector mounted when a different guest makes a request.
  requests(room: Room, selection: RequestSide, result = false) {
    const desk = room.desk
    if (!desk || room.count < 2) return ''
    const ask = t('Предложить игру', 'Spiel vorschlagen', 'Suggest a game')
    const caption = t('Заявка', 'Wunsch', 'Request')
    const offered = room.coast ? catalogue : catalogue.filter((c) => !c.breakwater)
    const chosen = Math.min(offered.length - 1, this.cue ?? find(desk.requests[room.slot] ?? selection))
    return `<div class="night-line" data-can-pick="${!result && canSelect(room)}">
     ${
       result || !canSelect(room)
         ? `<div class="vote-row"><select id="air-vote" aria-label="${ask}">${offered
             .map((m, i) => `<option value="${i}" ${i === chosen ? 'selected' : ''}>${title(m)}</option>`)
             .join('')}</select>${btn('vote', caption)}</div>`
         : ''
     }
     <div class="requests" aria-live="polite">${this.choices(desk, room, !result && canSelect(room))}</div>
    </div>`
  }
  keepCue(n: number) {
    this.cue = n
  }
  get request() {
    const input = $<HTMLSelectElement>('#air-vote')
    return input && catalogue[input.selectedIndex]
  }
  private choices(desk: Desk, room: Room, picker: boolean) {
    return desk.requests
      .map((v, i) => {
        if (!v) return ''
        const text = 'P' + (i + 1) + ' · ' + title(v)
        const take = t('Выбрать', 'Wählen', 'Choose')
        const clear = t('Убрать', 'Zurückziehen', 'Withdraw')
        return `<div style="--ink:${lamps(room.mode)[i]}">${
          picker
            ? btn('pickVote' + i, '▸ ' + text, '', 'aria-label="' + take + ' ' + text + '"')
            : '<span>' + text + '</span>'
        }${i === room.slot ? btn('undoVote', '×', '', 'aria-label="' + clear + '"') : ''}</div>`
      })
      .join('')
  }
  update(desk: Desk, send: (m: string) => void) {
    const r = this.room
    if (!r) return
    const before = this.wrapUntil
    this.wrapUntil = desk.ending ? this.wrapUntil || performance.now() + 8000 : 0
    const box = $('.night-line .requests')
    if (box) box.innerHTML = this.choices(desk, r, box.parentElement?.dataset.canPick === 'true')
    this.updateWrap()
    if (this.wrapUntil && !before) send(this.wait())
  }
  wait() {
    return t('Сохрани кадр · скоро в комнату', 'Foto sichern · gleich zurück', 'Save a frame · returning soon')
  }
  updateWrap() {
    const n = $('.night-wrap')
    if (!n) return
    const sec = this.wrapUntil ? Math.max(1, Math.ceil((this.wrapUntil - performance.now()) / 1000)) : 0
    const msg = sec ? this.wait() + '　' + sec : ''
    if (n.textContent !== msg) n.textContent = msg
    n.hidden = !sec
  }
  watching(show: boolean, send: (shown: boolean) => void) {
    if (this.room?.desk && this.review !== show) {
      this.review = show
      send(show)
    }
    this.updateWrap()
  }
}
