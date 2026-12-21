import { translations } from './voice-lines'
import type { Game, Setup } from './engine'
import { Bout } from './ring-log'
import { Rewind } from './ring-rewind'
import { advice } from './ring-coach'
import { keys, clearKeys, releaseMenu } from './controls'
import { lang, btn, t, icon, fx, $, say, hush } from './ui'
import './ring-player.css'

const stamp = (tick: number) =>
  String(Math.floor(tick / 3600)).padStart(2, '0') +
  ':' +
  String(Math.floor(tick / 60) % 60).padStart(2, '0') +
  '.' +
  String(tick % 60).padStart(2, '0')
const mode = () => t(...translations('coach-review'))
const digit = (i: number) => String(i).padStart(2, '0')
const tag = (i: number, s: number) => (i < 0 ? '◇' : i < s ? 'P' + (i + 1) : 'CPU')
const keysHeld = (mask: number) => ['←', '→', '↑', '↓', 'A', 'B'].filter((_, i) => mask & (1 << i)).join(' ') || '—'
export class FilmRoom {
  tape?: Bout
  show?: Rewind
  private paused = true
  private pace = 1
  private time = 0
  private head = -1
  private refresh: () => void
  private seek = -1
  private drawn = -1
  private context = ''
  private paceNames = [0.25, 0.5, 1]
  constructor(refresh: () => void) {
    this.refresh = refresh
  }
  load(game: Game, duel: boolean, setup: Setup) {
    this.unload()
    this.tape = new Bout(duel, setup)
    this.tape.begin(game)
  }
  get active() {
    return !!this.show
  }
  get live() {
    return !!this.show?.playing && !this.paused
  }
  get hasTape() {
    return (this.tape?.duration ?? 0) > 2
  }
  button() {
    return this.hasTape ? btn('reviewbout', icon('cassette') + mode()) : ''
  }
  start(won: boolean) {
    if (!this.hasTape || !this.tape) return
    this.show = new Rewind(this.tape, fx, won)
    this.paused = false
    this.pace = 1
    this.steady()
    this.note()
  }
  close() {
    this.show?.dispose()
    this.show = undefined
    this.paused = true
    this.seek = -1
    clearKeys()
    releaseMenu()
  }
  unload() {
    if (this.show) this.close()
    this.tape = undefined
  }
  private steady() {
    this.time = 0
    this.head = this.drawn = this.seek = -1
    this.context = ''
    clearKeys()
    releaseMenu()
    this.refresh()
  }
  private note() {
    const s = this.show!
    say(advice(s.cue, s.tape.duel, s.tape.slot)[lang])
  }
  markup() {
    const s = this.show!,
      retry = s.playing
    const cmd = (bit: number, label: string, hint: string) =>
      `<button data-bit="${bit}" aria-label="${hint}">${label}</button>`
    const button = (act: string, glyph: string, words: string, cls = '') =>
      btn(act, glyph, cls, `title="${words}" aria-label="${words}"`)
    const prev = t('Предыдущий эпизод', 'Vorherige Szene', 'Previous exchange')
    const next = t('Следующий эпизод', 'Nächste Szene', 'Next exchange')
    const attempt = t('Сыграть отсюда', 'Ab hier spielen', 'Play from here')
    const cancel = t('К записи', 'Zur Aufnahme', 'Back to replay')
    return `<section class="rv-desk${retry ? ' rv-control' : ''}" aria-label="${mode()}">
    <div class="rv-stage">
     <canvas id="spar" width="1280" height="720" aria-label="${mode()}"></canvas>
     <div class="rv-lead" aria-hidden="true" hidden></div>
     ${
       retry
         ? `<div class="pad">
      <div class="dpad">${cmd(1, '◀', t('Влево', 'Links', 'Left'))}${cmd(4, '▲', t('Вверх', 'Oben', 'Up'))}${cmd(
             8,
             '▼',
             t('Вниз', 'Unten', 'Down')
           )}${cmd(2, '▶', t('Вправо', 'Rechts', 'Right'))}</div>
      <div class="ab">${cmd(48, 'A+B', 'A + B')}${cmd(32, 'B', 'B')}${cmd(16, 'A', 'A')}</div>
     </div>`
         : ''
     }
    </div>
    <div class="rv-panel">
     <div class="rv-header"><span>${
       retry ? t('Тренировка · без XP', 'Übung · ohne XP', 'Practice · no XP') : mode()
     }</span><strong id="rv-event"></strong><small id="rv-now"></small></div>
     <div class="rv-rail"><i></i>${
       s.trying
         ? ''
         : s.changes
             .map(
               (n, i) =>
                 `<b style="left:${(n.at / s.duration) * 100}%" class="${
                   n.owned ? 'rv-good' : n.target === s.tape.slot ? 'rv-miss' : ''
                 }" data-index="${i}"></b>`
             )
             .join('')
     }
     ${
       s.trying
         ? ''
         : `<input id="rv-find" type="range" min="0" max="${s.duration}" step="1" value="${s.frame}" aria-label="${t(
             'Такт боя',
             'Kampfzeit',
             'Fight tick'
           )}">`
     }</div>
     <div class="rv-below"><div id="rv-advice"></div><div id="rv-input"></div></div>
     <nav>
       ${retry ? '' : button('rvback', '◀', prev, 'rv-prev')}
       ${
         s.branch === 'done'
           ? ''
           : button('rvplay', icon(this.paused ? 'play' : 'pause'), this.playLabel(), 'rv-toggle')
       }
       ${s.trying ? '' : button('rvnext', '▶', next)}
       ${
         s.trying
           ? ''
           : button(
               'rvspeed',
               this.paceNames[this.pace] + '×',
               t('Скорость повтора', 'Tempo', 'Replay speed'),
               'rv-speed'
             )
       }
       ${s.trying ? btn('rvreturn', cancel) : ''}
       ${
         !retry && s.tape.players === 1
           ? btn('rvbranch', icon('pad') + (s.trying ? t('Ещё раз', 'Nochmal', 'Try again') : attempt), 'hot rv-try')
           : ''
       }
       ${button('rvexit', icon('cross'), t('К результатам', 'Zum Ergebnis', 'Results'), 'rv-exit')}
     </nav>
    </div>
   </section>`
  }
  private playLabel() {
    return this.paused ? t('Продолжить', 'Abspielen', 'Play') : t(...translations('coach-pause'))
  }
  suspend() {
    if (!this.active) return
    this.paused = true
    clearKeys()
    this.controls()
  }
  private controls() {
    const b = $('.rv-toggle')
    if (!b) return
    b.innerHTML = icon(this.paused ? 'play' : 'pause')
    b.title = this.playLabel()
    b.setAttribute('aria-label', b.title)
  }
  private setText(selector: string, text: string) {
    const b = $(selector)
    if (b && b.textContent !== text) b.textContent = text
  }
  private score() {
    const s = this.show!
    const { then, now } = s.marks
    return (
      t(...translations('coach-hurt')) +
      ' ' +
      then.hit +
      ' → ' +
      now.hit +
      '　' +
      t(...translations('coach-damage')) +
      ' ' +
      then.lost +
      ' → ' +
      now.lost
    )
  }
  private info() {
    const s = this.show!
    const p = s.tape.players
    const cue = s.cue
    if ($<HTMLInputElement>('#rv-find')) $<HTMLInputElement>('#rv-find').value = String(s.frame)
    $('.rv-rail i').style.width = Math.max(0, Math.min(100, s.progress * 100)) + '%'
    this.setText('#rv-now', stamp(s.frame))
    const mark = tag(cue.target, p)
    const hurt = cue.change > 0
    this.setText(
      '#rv-event',
      s.trying && s.branch === 'done'
        ? t('Итог', 'Bilanz', 'Outcome')
        : digit(s.picked + 1) +
            '/' +
            digit(s.changes.length) +
            (cue.kind === 'final'
              ? ''
              : '　' + tag(cue.source, p) + ' › ' + mark + '  ' + (hurt ? '−' : '+') + Math.abs(cue.change))
    )
    this.setText(
      '#rv-input',
      Array.from({ length: p }, (_, i) => 'P' + (i + 1) + ' ' + keysHeld(s.input(i))).join('   ')
    )
    this.setText('#rv-advice', s.branch === 'done' ? this.score() : advice(cue, s.tape.duel, s.tape.slot)[lang])
    if (this.head !== s.picked) {
      this.head = s.picked
      document
        .querySelectorAll<HTMLElement>('.rv-rail b')
        .forEach((el) => el.classList.toggle('chosen', Number(el.dataset.index) === this.head))
    }
    const lead = $('.rv-lead')
    lead.hidden = !s.warmup
    if (!lead.hidden) lead.textContent = String(s.warmup)
  }
  showFrame(ms: number) {
    const s = this.show
    if (!s || !$('#spar')) return
    if (this.seek >= 0) {
      s.seek(this.seek)
      this.seek = -1
      this.drawn = -1
    }
    if (!this.paused) {
      this.time += Math.min(90, ms) * (s.trying ? 1 : this.paceNames[this.pace])
      while (this.time >= 1000 / 60 && !s.stopped) {
        s.step(s.playing ? keys(1)[0] : 0)
        this.time -= 1000 / 60
        if (!s.trying && s.frame === s.cue.at + 42) {
          this.paused = true
          this.controls()
          this.time = 0
          break
        }
      }
      if (s.stopped) {
        this.suspend()
        if (s.branch === 'done') {
          this.steady()
          say(this.score())
          return
        }
      }
    }
    const canvas = $<HTMLCanvasElement>('#spar')
    if (!ms || this.drawn !== s.frame || this.context !== lang || !canvas.dataset.layer || s.warmup) {
      const ctx = canvas.getContext('2d')!
      ctx.save()
      ctx.scale(2, 2)
      s.game.draw(ctx, lang)
      ctx.restore()
      this.drawn = s.frame
      this.context = lang
      this.info()
    }
  }
  scrub(value: number) {
    if (!this.show || this.show.trying) return
    this.suspend()
    this.time = 0
    this.seek = value
  }
  action(act: string) {
    const s = this.show
    if (!s || !act.startsWith('rv')) return false
    this.seek = -1
    if (act === 'rvexit') {
      this.close()
      this.refresh()
      say(t(...translations('control-results')))
      return true
    }
    if (act === 'rvplay') {
      if (s.stopped && !s.trying) s.jump(0)
      this.paused = !this.paused
      this.controls()
      if (this.live) releaseMenu()
      if (this.paused) {
        clearKeys()
        say(t(...translations('coach-pause')))
      } else hush()
    } else if (act === 'rvbranch') {
      if (s.retry()) {
        this.paused = false
        this.steady()
        say(t(...translations('coach-practice')))
      }
    } else if (act === 'rvback' || act === 'rvnext' || act === 'rvreturn') {
      const dir = act === 'rvback' ? -1 : act === 'rvnext' ? 1 : 0
      s.jump((s.picked + dir + s.changes.length) % s.changes.length)
      this.paused = false
      this.steady()
      this.note()
    } else if (act === 'rvspeed') {
      this.pace = (this.pace + 1) % 3
      this.setText('.rv-speed', this.paceNames[this.pace] + '×')
      say(this.paceNames[this.pace] + '×')
    }
    return true
  }
  key(e: KeyboardEvent) {
    const s = this.show
    if (
      !s ||
      s.playing ||
      e.repeat ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      (e.target as Element)?.matches?.('button,input,textarea')
    )
      return
    if (e.code === 'Space' && !s.stopped) {
      e.preventDefault()
      this.action('rvplay')
    }
    if (!s.trying && ['ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault()
      this.scrub(s.frame + (e.code === 'ArrowRight' ? 1 : -1))
    }
  }
}
