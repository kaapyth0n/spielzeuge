import { $, activate, btn, fx, hush, icon, lang, portrait, say, sound, t } from './ui'
import { contacts } from './story'
import { script, type TakeId } from './first-light-lines'
import { prepareDialogue } from './voice-track'
import { FirstLightAudio, taps } from './first-light-audio'
import type { FirstLightFrame, firstLightView } from './first-light-view'
import './first-light.css'

// All waits are for a player action. Neither a network response nor completion
// of speech synthesis is a prerequisite for following the story.
const events = [
  'ticket',
  'sister',
  'hold',
  'window',
  'flood',
  'lost',
  'cut',
  'morning',
  'tune',
  'echo',
  'voice',
  'works',
  'answer',
  'hero',
  'choose',
  'departure',
] as const
type Beat = (typeof events)[number]
type Path = -1 | 0 | 1
const unit = (v: number) => Math.max(0, Math.min(1, v))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const names = () => ({
  nika: contacts[5][0][lang],
  vera: t('Вера', 'Vera', 'Vera'),
  ruslan: contacts[1][0][lang],
  lada: t('Лада', 'Lada', 'Lada'),
  kira: contacts[2][0][lang],
  vega: contacts[0][0][lang],
})
const heroIds = ['vega', 'ruslan', 'kira'] as const
const receiver = () => t('Перетащи шкалу на 89,9', 'Stell den Regler auf 89,9', 'Slide the dial to 89.9')
const seat = () => t('Оставить место Вере', 'Platz für Vera freihalten', 'Save Vera a seat')
const role = (i: number) => contacts[i][1][lang]
const advance = () => t('Дальше', 'Weiter', 'Next')
const choose = () => t('Куда пойдёшь сначала?', 'Wohin gehst du zuerst?', 'Where will you go first?')
const again = () => t('Повторить реплику', 'Satz wiederholen', 'Replay line')
const skip = (fresh: boolean) => (fresh ? t('Пропустить', 'Überspringen', 'Skip') : t('В порт', 'Zum Hafen', 'To port'))
const softButton = (cmd: string, glyph: string, label: string) =>
  btn(cmd, glyph, 'fl-tool', `aria-label="${label}" title="${label}"`)

export class FirstLight {
  private finish: (path: Path) => void
  private view?: ReturnType<typeof firstLightView>
  private canvas?: HTMLCanvasElement
  private audio = new FirstLightAudio()
  private age = 0
  private spoken = 0
  private time = 0
  private length = 0
  private flood = 0
  private future = 0
  private path: Path = 0
  private hero = 0
  private fresh = true
  private dial = 891
  private locked = 0
  private elapsed = 0
  private beat: Beat = 'ticket'
  private paused = false
  private suspended = false
  private phase = 0
  private strikes = 0
  private slow = 0
  private plate = -1
  private clock = 0
  private ran = false
  private sweep = 0
  constructor(done: (path: Path) => void) {
    this.finish = done
  }
  open(hero: number, fresh: boolean) {
    this.dispose()
    this.hero = hero
    this.fresh = fresh
    this.beat = 'ticket'
    this.flood = this.future = this.time = this.age = this.path = this.locked = this.clock = this.slow = 0
    this.dial = 891
    this.paused = this.suspended = this.ran = false
  }
  private get id(): TakeId | undefined {
    switch (this.beat) {
      case 'hold':
      case 'answer':
      case 'choose':
      case 'cut':
        return
      case 'hero':
        return heroIds[this.hero]
      case 'echo':
        return 'window'
      case 'departure':
        return this.path === 1 ? 'rescue' : 'studio'
      default:
        return this.beat
    }
  }
  markup() {
    return `<section class="fl" aria-label="${t(
      'Пролог. Ночь потопа',
      'Prolog. Die Flutnacht',
      'Prologue. The night of the flood'
    )}">
    <div class="fl-view" aria-hidden="true"><div class="fl-still"></div></div>
    <div class="fl-shade"></div>
    <div class="fl-caption"></div>
    <div class="fl-box"></div>
    <div class="fl-actions">
    ${btn('flSkip', skip(this.fresh) + '　»', 'fl-skip')}
    </div>
    <div class="fl-meter" aria-hidden="true"></div>
   </section>`
  }
  mount() {
    const place = $('.fl-view')
    this.plate = -1
    this.clock = 0
    this.still()
    if (this.canvas) place.append(this.canvas)
    else {
      const canvas = (this.canvas = document.createElement('canvas'))
      place.append(canvas)
      canvas.addEventListener(
        'webglcontextlost',
        () => {
          if (this.canvas === canvas) this.flat()
        },
        { once: true }
      )
      void import('./first-light-view')
        .then(({ firstLightView }) => {
          if (this.canvas !== canvas) return
          this.view = firstLightView(canvas)
          this.paint()
        })
        .catch(() => {
          if (this.canvas === canvas) this.flat()
        })
    }
    if (this.paused || document.hidden) this.display()
    this.warm()
    this.resume()
  }
  private warm() {
    const i = events.indexOf(this.beat)
    const warm: TakeId[] =
      i < 6
        ? ['ticket', 'sister', 'window', 'flood', 'lost', 'morning']
        : ['tune', 'window', 'voice', 'works', heroIds[this.hero], 'rescue', 'studio', 'check', 'knock']
    prepareDialogue(sound, lang, ...warm)
  }
  private flat(refresh = true) {
    try {
      this.view?.dispose()
    } catch {
      /* Already lost. */
    }
    this.view = undefined
    this.canvas?.remove()
    this.canvas = undefined
    if (refresh && $('.fl')) {
      this.plate = -1
      this.still()
    }
  }
  dispose() {
    this.phase++
    this.audio.stop()
    this.flat(false)
    hush()
  }
  suspend() {
    this.suspended = true
    this.audio.stop()
    hush()
    this.phase++
  }
  resume() {
    this.suspended = false
    if (!this.paused && !document.hidden) {
      this.clock = 0
      this.display()
      this.read()
    }
  }
  private still() {
    const next =
      this.beat === 'window' || this.beat === 'hold'
        ? 6
        : this.future > 0.4
        ? 5
        : this.flood >= 0.9
        ? 4
        : this.flood >= 0.67
        ? 3
        : this.flood >= 0.41
        ? 2
        : this.flood >= 0.18
        ? 1
        : 0
    if (this.plate === next || this.view) return
    this.plate = next
    const plate = $('.fl-still')
    if (plate) {
      plate.style.setProperty('--wide', 'url(/dead-air/first-light/' + next + '.webp)')
      plate.style.setProperty('--tall', 'url(/dead-air/first-light/tall-' + next + '.webp)')
    }
  }
  private get code() {
    return names()[heroIds[this.hero]]
  }
  private get answer() {
    return t('Ответить', 'Antworten', 'Answer')
  }
  private display() {
    const stage = $('.fl')
    const id = this.id,
      part = id && script[id],
      now = events.indexOf(this.beat) >= 7
    stage.dataset.beat = this.beat
    stage.dataset.era = now ? '2089' : '2086'
    stage.classList.toggle('fl-paused', this.paused)
    const era = now
      ? t('Три года спустя', 'Drei Jahre später', 'Three years later')
      : t('Ночь потопа', 'Die Flutnacht', 'The night of the flood')
    $('.fl-caption').innerHTML = `<b>${now ? '2089' : '2086'}</b><div><strong>${t(
      'Порт Аврора',
      'Hafen Aurora',
      'Port Aurora'
    )}</strong><span>${era}</span></div>`
    const pause = this.paused ? t('Продолжить', 'Weiter', 'Resume') : t('Пауза', 'Pause', 'Pause')
    const name = part ? names()[part.speaker] : ''
    const context =
      this.beat === 'hero'
        ? t('Вы', 'Du', 'You')
        : this.beat === 'works'
        ? t('Укрытие • Цех', 'Schutzraum • Werk', 'Shelter • The Works')
        : this.beat === 'echo'
        ? t('Источник неизвестен', 'Quelle unbekannt', 'Unknown source')
        : now
        ? '89.9 FM'
        : this.beat === 'window'
        ? t('Телефон', 'Telefon', 'Payphone')
        : t('Автобус 07', 'Bus 07', 'Bus 07')
    const source = part ? `<div class="fl-name"><i></i>${name}<small>${context}</small></div>` : ''
    const words = part ? part[lang] : ''
    const replay = part ? softButton('flReplay', '↺', again()) : ''
    const tools = `<div class="fl-keys">${replay}${softButton('flPause', icon(this.paused ? 'play' : 'pause'), pause)}
    ${
      this.beat !== 'tune' && (part || this.beat === 'cut') && !this.paused
        ? btn('flNext', advance() + '　›', 'fl-go hot')
        : ''
    }</div>`
    let prompt = ''
    if (!this.paused)
      switch (this.beat) {
        case 'hold':
          prompt = btn(
            'flHold',
            `<b>07</b><span><small>${t('Билет у окна', 'Fensterplatz', 'Window seat')}</small>${seat()}</span><i></i>`,
            'hot fl-seat'
          )
          break
        case 'tune':
          prompt = `<div class="fl-receiver"><div class="fl-frequency"><label for="fl-dial">${receiver()}</label><output for="fl-dial"></output></div>
      <div class="fl-scale"><i></i><input id="fl-dial" type="range" min="887" max="911" step="1" value="${
        this.dial
      }" aria-label="${receiver()}"></div>
      ${btn('flFind', icon('radio') + t('Автопоиск', 'Suchlauf', 'Auto tune'), 'hot fl-find')}</div>`
          break
        case 'answer':
          prompt = btn(
            'flAnswer',
            portrait(this.hero) +
              `<span><small>${t('Вы', 'Du', 'You')} • ${role(this.hero)}</small>${this.code}</span> <em>${
                this.answer
              }　›</em>`,
            'hot fl-answer'
          )
          break
        case 'choose':
          prompt = `<div class="fl-choice"><strong>${choose()}</strong>${
            this.fresh
              ? ''
              : '<small>' +
                t(
                  'Повтор сохранит прежний маршрут.',
                  'Deine bisherige Route bleibt erhalten.',
                  'Replay keeps your current route.'
                ) +
                '</small>'
          }
      <div>${btn(
        'flStudio',
        icon('radio') +
          '<span>' +
          t('К Нике', 'Zu Nika', 'Find Nika') +
          '<small>' +
          t('Студия • Найти звонок', 'Studio • Anruf orten', 'Studio • Trace the call') +
          '</small></span>',
        'fl-choice-a'
      )}
      ${btn(
        'flWorks',
        icon('heart') +
          '<span>' +
          t('К Ладе', 'Zu Lada', 'Find Lada') +
          '<small>' +
          t('Цех • Вывести 11 человек', 'Werk • Elf retten', 'Works • Rescue eleven') +
          '</small></span>',
        'hot fl-choice-b'
      )}</div></div>`
          break
      }
    $('.fl-box').innerHTML = `<div class="fl-live" role="status">${source}${words ? '<p>' + words + '</p>' : ''}</div>
    ${prompt}${tools}`
    if (this.beat === 'tune' && !this.paused) {
      const range = $<HTMLInputElement>('#fl-dial')
      range.oninput = () => {
        activate()
        this.ran = false
        this.tune(range.valueAsNumber)
      }
      this.tune(this.dial)
    }
    if (!this.view) this.still()
  }
  private tune(value: number) {
    this.dial = value
    const pane = $('.fl-receiver')
    if (!pane) return
    const pct = (value - 887) / 24
    pane.style.setProperty('--pos', String(pct))
    pane.style.setProperty('--signal', String(unit(1 - Math.abs(value - 899) / 10)))
    pane.classList.toggle('caught', value === 899)
    const frequency = (value / 10).toFixed(1).replace('.', lang === 'en' ? '.' : ',') + ' FM'
    pane.querySelector('output')!.textContent = frequency
    const range = $<HTMLInputElement>('#fl-dial')
    range.value = String(value)
    range.setAttribute('aria-valuetext', frequency)
    this.locked = 0
  }
  private read() {
    const id = this.id
    const phase = ++this.phase
    this.strikes = 0
    this.age = this.spoken = 0
    this.length = 0
    this.mix()
    this.audio.cue(this.beat)
    if (id) {
      const words = script[id][lang]
      this.length = Math.max(2.4, words.length * 0.069 + 1.1)
      say(words, 0, {
        channel: this.beat === 'echo' ? 'water' : id === 'window' || id === 'works' ? 'phone' : 'clear',
        onStart: (d) => {
          if (phase !== this.phase) return
          this.spoken = this.age
          this.length = d
        },
      })
    } else {
      hush()
      // The prompts are player decisions. Keep the line open until the
      // player answers, without a system voice breaking into the cast.
    }
  }
  private enter(beat: Beat) {
    this.beat = beat
    this.display()
    if (beat === 'morning') {
      this.warm()
      // The reply is the first time we show the pilot in the film.
      // Let the portrait sheet load while the receiver is being tuned.
      const sheet = new Image()
      sheet.fetchPriority = 'low'
      sheet.src = '/dead-air/art/crew.webp'
    }
    this.read()
  }
  private next() {
    if (this.beat === 'departure') {
      this.finish(this.path)
      return
    }
    const beat = events[events.indexOf(this.beat) + 1]
    if (beat) this.enter(beat)
  }
  action(act: string) {
    if (!act.startsWith('fl')) return false
    if (act === 'flSkip') {
      this.finish(0)
      return true
    }
    if (act === 'flPause') {
      this.paused = !this.paused
      if (this.paused) {
        this.display()
        this.suspend()
      } else this.resume()
    } else if (!this.paused) {
      if (act === 'flReplay' && this.id) {
        this.audio.stop()
        this.display()
        this.read()
      } else if (act === 'flNext' && this.beat === 'cut') {
        this.flood = this.future = 1
        this.next()
      } else if (act === 'flNext' && this.id && this.beat !== 'tune') this.next()
      else if (act === 'flHold' && this.beat === 'hold') this.next()
      else if (act === 'flFind' && this.beat === 'tune') {
        this.ran = true
        this.sweep = 0
      } else if (act === 'flAnswer' && this.beat === 'answer') this.next()
      else if ((act === 'flStudio' || act === 'flWorks') && this.beat === 'choose') {
        this.path = act === 'flWorks' ? 1 : -1
        this.next()
      }
    }
    return true
  }
  key(e: KeyboardEvent) {
    if (e.metaKey || e.altKey || e.ctrlKey || e.defaultPrevented) return
    if (e.code === 'KeyP' && !e.repeat) {
      e.preventDefault()
      $('[data-action=flPause]').click()
      return
    }
    if (this.paused) return
    if (this.beat === 'tune' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight') && e.target !== $('#fl-dial')) {
      e.preventDefault()
      this.tune(Math.max(887, Math.min(911, this.dial + (e.code === 'ArrowRight' ? 1 : -1))))
      return
    }
    if (e.repeat || e.target instanceof HTMLButtonElement) return
    const pick =
      this.beat === 'choose' && (e.code === 'Digit1' || e.code === 'Digit2')
        ? e.code === 'Digit1'
          ? '.fl-choice-a'
          : '.fl-choice-b'
        : e.code === 'Enter' || e.code === 'Space'
        ? '.fl .hot'
        : ''
    if (pick) {
      e.preventDefault()
      $(pick)?.click()
    }
  }
  private mix() {
    try {
      this.audio.update(sound.output, this.flood, this.future, this.beat === 'tune' ? this.dial : undefined)
    } catch {
      this.audio.stop()
    }
  }
  private paint() {
    if (!this.view) {
      this.still()
      return
    }
    const id = this.id
    const shot: FirstLightFrame = {
      time: this.time,
      flood: this.flood,
      future: this.future,
      tuning: (this.dial - 899) / 12,
      path: this.path,
      reduced: reduced.matches,
      speaker: id ? script[id].speaker : undefined,
      spoken: Math.max(0, this.age - this.spoken),
      text: id ? script[id][lang] : '',
      duration: this.length,
    }
    try {
      this.view.draw(shot)
      this.canvas?.classList.add('fl-ready')
    } catch {
      this.flat()
    }
  }
  frame(dt: number) {
    if (this.paused || this.suspended || document.hidden) return
    // Timeline follows wall time, even on a phone that draws fewer frames.
    const now = performance.now()
    const step = Math.min(0.5, Math.max(dt, this.clock ? (now - this.clock) / 1000 : 0))
    this.clock = now
    const prev = this.age
    this.time += step
    this.age += step
    this.elapsed += step
    if (this.beat === 'flood' || this.beat === 'lost' || this.beat === 'cut') this.flood = unit(this.flood + step / 7)
    if (this.beat === 'cut' && this.flood >= 1) this.future = unit(this.future + step / 2.75)
    if (this.beat === 'morning') this.future = unit(this.future + step / 2)
    if (this.beat === 'tune') {
      if (this.ran && this.dial !== 899) {
        this.sweep += step * 14
        if (this.sweep >= 1) {
          const steps = Math.floor(this.sweep)
          this.sweep -= steps
          this.tune(this.dial + Math.sign(899 - this.dial) * Math.min(Math.abs(899 - this.dial), steps))
        }
      }
      if (this.dial === 899) this.locked += step
    }
    const end = this.spoken + this.length + 0.38
    if (this.beat === 'echo') {
      const at = end - 0.19
      if (prev < at && this.age >= at) this.audio.cue('knocks')
      if (this.strikes < taps.length && this.age >= at + taps[this.strikes]) {
        this.strikes++
        $('.fl-live p').textContent =
          t('[Стук по трубе]', '[Klopfen am Rohr]', '[Knocking on a pipe]') +
          '　' +
          ['∙', '∙ ∙', '∙ ∙　●'][this.strikes - 1]
      }
    }
    this.mix()
    if (this.elapsed >= (reduced.matches ? 0.18 : 1 / 65)) {
      this.slow = dt > 0.098 ? this.slow + 1 : Math.max(0, this.slow - 2)
      if (this.view && this.slow > 25) this.flat()
      this.paint()
      this.elapsed = 0
    }
    const progress = (events.indexOf(this.beat) + (this.id ? unit(this.age / end) : 0)) / events.length
    $('.fl-meter').style.transform = 'scaleX(' + progress + ')'
    if (this.beat === 'tune') {
      if (this.locked > 0.52) {
        fx('snap')
        this.next()
      }
    } else if (this.beat === 'cut') {
      if (this.future > 0.54) this.next()
    } else if (this.id && this.age >= end + (this.beat === 'echo' ? 1.39 : 0)) this.next()
  }
}
