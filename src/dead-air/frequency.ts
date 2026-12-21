import { translations } from './voice-lines'
import './frequency.css'
import { interceptClip } from './film-stock'
import { tone, bus, play } from './synth'
import { rng } from './engine'
import { $, btn, fx, icon, lang, say, t, activate, sound, portrait, homeButton, newGameLabel } from './ui'
import { hasProgress } from './progress'
import { tape, save } from './profile'
import { contacts } from './story'
import { radioObjective } from './port-probe-scan'
import { gaps } from './port-leap'
import { packs } from './quay-types'
import { actNumber, actTitle } from './port-script'
import { meetStatus, partner, portStatus, firstArrival, harbour } from './world'
import type { FrequencyStage } from './frequency-stage'

const two = (n: number) => String(n).padStart(2, '0')
const key = 'dead-air.cover'
const preference = matchMedia('(prefers-reduced-motion: reduce)')
const coarse = () => matchMedia('(pointer:coarse)').matches
const choose = () => t('Выбрать героя', 'Figur wählen', 'Choose character')
const station = () => t(...translations('menu-intercepts'))
const prologue = () => t('Пролог', 'Prolog', 'Prologue')
const port = () => t(...translations('menu-port'))
const last = () => t('Последний рейс', 'Letzte Fahrt', 'Last bus')
const labels = () => [
  t(...translations('menu-bike')),
  t(...translations('menu-patrol')),
  t(...translations('menu-pulse')),
]
const member = (i: number) => contacts[i][0][lang]
function arrow(action: string, right: boolean, text: string) {
  return btn(action, icon('back'), 'fq-arrow' + (right ? ' fq-right' : ''), `aria-label="${text}" title="${text}"`)
}
function face() {
  const id = tape.hero
  return `<div class="fq-swap">${arrow('heroLeft', false, choose() + ' ←')}
 <span>${portrait(id)}<b>${choose()}　${two(id + 1)} / 03</b>
 <strong>${member(id)}</strong><small>${contacts[id][1][lang]} · ${labels()[id]}</small></span>
 ${arrow('heroRight', true, choose() + ' →')}</div>`
}
const coverLabel = (live: boolean) => (live ? t(...translations('menu-cover')) : t(...translations('menu-stage')))
const legends = () => [
  firstArrival()
    ? t('История · Место у окна', 'Geschichte · Am Fenster', 'Story · Window seat')
    : actNumber(harbour()) + ' / ' + actTitle(harbour())[lang],
  t('Пять голосов с улиц', 'Fünf Stimmen der Stadt', 'Five voices from the streets'),
  t('Игра на одном экране', 'An einem Bildschirm', 'Local matches'),
  t('Создать комнату или войти', 'Raum eröffnen oder beitreten', 'Host or join a room'),
  t('Встречи и своя музыка', 'Treffen und eigene Musik', 'Dates and your own music'),
  t('Другая версия ночи · 8 глав', 'Dieselbe Nacht anders · 8 Kapitel', 'Another version of the night · 8 chapters'),
]

const display = (status: ReturnType<typeof portStatus>) => {
  const hour = (18 + (status.clock * 12) / 230) % 24
  return two(Math.floor(hour)) + ':' + two(Math.floor((hour % 1) * 60)) + '　' + status.district
}
function menu() {
  const log = portStatus()
  const item = (act: string, img: Parameters<typeof icon>[0], label: string, number: string, idx: number) =>
    btn(
      act,
      `${icon(img)}<span>${label}</span><b>${number}</b>`,
      'fq-entry' + (!idx ? ' tuned' : ''),
      `data-fm="${idx}" aria-description="${legends()[idx]}"`
    )
  return `<div class="fq-directory">
 <img class="fq-logo" src="/dead-air/art/logo.svg" alt="DEAD AIR 89.9">
 <p class="fq-log">${display(log)}<span>${log.saved} / 42</span></p>
 <nav class="menu fq-list" aria-label="Dead Air">
 ${
   firstArrival()
     ? item('prologue', 'radio', port(), prologue(), 0)
     : item('world', 'radio', port(), t('Дальше', 'Weiter', 'Resume'), 0)
 }
 ${item('signals', 'cassette', station(), '05', 1)}
 ${item('arcade', 'pad', t(...translations('menu-arcade')), '1–3P', 2)}
 ${item('online', 'net', t(...translations('menu-online')), '2–3P', 3)}
 ${item('crate', 'heart', t(...translations('menu-car')), '00:07', 4)}
 ${item('story', 'disc', t(...translations('menu-archive')), two(Math.min(tape.chapter + 1, 8)) + ' / 08', 5)}
 </nav>
 <div class="fq-caption"><span></span><i>${legends()[0]}</i></div></div>`
}
function intercepts() {
  const p = portStatus()
  const gang = [0, 1, 2, 3].find((i) => !(p.victory & (1 << i)))
  const lane = [0, 1, 2].find((i) => !(p.ferries & (1 << i))) ?? 0
  const touch = coarse()
  return [
    {
      clip: 'air',
      act: 'sky',
      title: t(...translations('letter-mail')),
      line: t(...translations('intercept-roof')),
      hint: touch ? t(...translations('intercept-fly')) : t(...translations('intercept-glide')),
    },
    {
      clip: 'wire',
      act: 'trace',
      title: t('Голос Веры', 'Veras Stimme', 'Vera’s voice'),
      line: t(...translations('intercept-vera')),
      hint: (!p.radio.vera ? (touch ? 'FM　' : 'T · FM　') : '') + radioObjective(p.radio)[lang],
    },
    {
      clip: 'quay',
      act: gang === undefined ? 'gym' : 'path' + gang,
      title: gang === undefined ? t('После боя', 'Nach dem Kampf', 'After the fight') : packs[gang].name[lang],
      line: gang === undefined ? t(...translations('intercept-market')) : t(...translations('intercept-bet')),
      hint:
        gang === undefined
          ? t(...translations('intercept-gym'))
          : touch
            ? t(...translations('intercept-dodge'))
            : t(...translations('intercept-fight')),
    },
    {
      clip: 'sea',
      act: 'path' + (4 + lane),
      title: gaps[lane].name[lang],
      line: t(...translations('intercept-gull')),
      hint: (touch ? '' : 'C　') + t(...translations('intercept-float')),
    },
    {
      clip: 'bus',
      act: 'evacuate',
      title: last(),
      line: t(...translations('intercept-last')),
      hint: t(...translations('intercept-boarding')),
    },
  ]
}
function programme(i: number) {
  const all = intercepts(),
    current = all[i]
  const special = ['gym', 'evacuate'].includes(current.act)
  const tied = !special && !meetStatus().available
  const go = tied
    ? t('Вернуться в город', 'Zurück in die Stadt', 'Return to town')
    : current.act === 'gym'
      ? t('В зал', 'Ins Dojo', 'Enter dojo')
      : current.act === 'evacuate'
        ? t('Собрать команду', 'Team zusammenstellen', 'Choose crew')
        : t('Проложить путь', 'Route setzen', 'Set route')
  const caption = tied ? t(...translations('intercept-return')) : current.hint
  return `<div class="fq-programme">
 <div class="fq-tape">${btn('offAir', icon('back') + station())}<b>${two(i + 1)} / 05</b></div>
 <div class="fq-screen" aria-hidden="true">
 <img src="${interceptClip(current.clip, 'webp')}" alt="">
 ${
   preference.matches
     ? ''
     : `<video muted playsinline loop autoplay preload="metadata" src="${interceptClip(current.clip, 'mp4')}"></video>`
 }
 <span>● 89.9</span></div>
 <div class="fq-tuning">${arrow(
   'freqLeft',
   false,
   t('Предыдущий перехват', 'Voriger Funkspruch', 'Previous intercept')
 )}
 <div><h1>${current.title}</h1>
 <div class="fq-dial">${all
   .map((a, n) => btn('station' + n, '<i></i>', '', `aria-label="${a.title}" aria-pressed="${i === n}"`))
   .join('')}</div>
 </div>${arrow('freqRight', true, t('Следующий перехват', 'Nächster Funkspruch', 'Next intercept'))}</div>
 <div data-voice><p>${current.line}</p><small>${caption}</small></div>
 ${btn('intercept', icon('play') + go, 'fq-answer', `data-route="${tied ? 'resume' : current.act}"`)}
 </div>`
}
// A brief sweep and a two-note station signature share the main mute bus.
function lockOn(index: number) {
  const out = sound.output
  if (!out || document.hidden) return
  try {
    const c = out.context,
      t = c.currentTime
    const channel = bus(out, 0.44, (index - 2) * 0.24)
    const random = rng(899 + index)
    const hiss = c.createBuffer(1, 3264, 24000)
    const a = hiss.getChannelData(0)
    for (let n = 0; n < a.length; n++) a[n] = (random() - 0.5) * Math.sin((Math.PI * n) / a.length)
    const sweep = c.createBiquadFilter()
    sweep.type = 'bandpass'
    sweep.frequency.setValueAtTime(1900, t)
    sweep.frequency.exponentialRampToValueAtTime(310, t + 0.133)
    sweep.connect(channel)
    play(sweep, hiss, t, 0.63)
    const note = [330, 392, 440, 523, 659][index]
    tone(channel, t + 0.016, note, 0.112, 0.1, { wave: 'triangle', to: note * 1.5, glide: 0.074 })
    tone(channel, t + 0.122, note * 1.5, 0.26, 0.115, { attack: 0.007, pan: 0.24 })
  } catch {
    /* The receiver remains readable without audio. */
  }
}

export class Frequency {
  index = -1
  private last = 0
  private canvas?: HTMLCanvasElement
  private view?: FrequencyStage
  private flat = false
  private unavailable = false
  private blocked = false
  private want3d = false
  private tick = 0
  private over = 0
  private slow = 0
  private px = 0
  private py = 0
  constructor() {
    try {
      const c = localStorage.getItem(key)
      this.flat = c === 'flat'
      this.want3d = c === 'live'
    } catch {}
    $('#shell').addEventListener(
      'pointermove',
      (ev) => {
        if (!$('.fq')) return
        if (ev.pointerType !== 'touch') {
          this.px = (2 * ev.clientX) / innerWidth - 1
          this.py = (2 * ev.clientY) / innerHeight - 1
          const row = (ev.target as Element).closest<HTMLElement>('[data-fm]')
          if (row) this.tune(Number(row.dataset.fm))
        }
      },
      { passive: true }
    )
    $('#shell').addEventListener('focusin', (ev) => {
      const row = (ev.target as Element)?.closest<HTMLElement>('[data-fm]')
      if (row) this.tune(Number(row.dataset.fm))
    })
  }
  html() {
    return `<section class="fq${this.index < 0 ? '' : ' listening'}">
    ${this.index < 0 ? menu() : programme(this.index)}
    <div class="fq-person">${face()}</div></section>`
  }
  private tune(row: number) {
    if (row === this.over) return
    this.over = row
    document
      .querySelectorAll<HTMLElement>('[data-fm]')
      .forEach((el) => el.classList.toggle('tuned', Number(el.dataset.fm) === row))
    const caption = $('.fq-caption i')
    if (caption) caption.textContent = legends()[row]
  }
  private newGame() {
    if (!hasProgress() && firstArrival()) return
    const name = newGameLabel()
    const hint = t(
      'Удалить сохранение и начать с пролога',
      'Spielstand löschen und mit dem Prolog beginnen',
      'Delete the save and start from the prologue'
    )
    $('#bar .utilities').insertAdjacentHTML(
      'beforebegin',
      btn('newGame', icon('restart') + name, 'fq-new', `title="${hint}" aria-label="${name}" aria-haspopup="dialog"`)
    )
  }
  tools() {
    if (this.index < 0) {
      const first = firstArrival()
      const name = first ? t('Сразу в порт', 'Direkt zum Hafen', 'Skip to port') : prologue()
      const hint = first ? name : t(
        'Повторить пролог, сохранив прогресс',
        'Prolog wiederholen und Spielstand behalten',
        'Replay the prologue and keep your progress'
      )
      $('#bar .utilities').insertAdjacentHTML(
        'beforebegin',
        btn(
          first ? 'world' : 'prologue',
          icon(first ? 'radio' : 'play') +
            (first ? `<span>${name}</span><span class="short-menu">${t('В порт', 'Hafen', 'Port')}</span>` : name),
          'fq-film',
          `title="${hint}" aria-label="${name}"`
        )
      )
      this.newGame()
    } else $('#bar .utilities').insertAdjacentHTML('beforebegin', homeButton())
    if (this.unavailable) return
    const label = coverLabel(!!this.canvas)
    $('#footer .age').insertAdjacentHTML('beforebegin', btn('scenery', label, 'fq-mode', `title="${label}"`))
  }
  private update() {
    const toggle = $('[data-action=scenery]')
    if (toggle) {
      toggle.hidden = this.unavailable
      toggle.innerText = toggle.title = coverLabel(!!this.canvas)
    }
  }
  mount() {
    this.over = 0
    const screen = $<HTMLVideoElement>('.fq-screen video')
    if (screen) {
      screen.muted = true
      screen.addEventListener('playing', () => screen.classList.add('receiving'))
      screen.addEventListener('error', () => screen.classList.remove('receiving'))
      void screen.play().catch(() => {})
    }
    if (this.canvas || this.flat || this.unavailable || this.blocked) return
    const c = document.createElement('canvas')
    c.className = 'fq-stage'
    c.setAttribute('aria-hidden', 'true')
    $('#sky').after(c)
    this.canvas = c
    this.update()
    this.slow = this.tick = 0
    c.addEventListener(
      'webglcontextlost',
      () => {
        if (this.canvas === c) this.fallback(false)
      },
      { once: true }
    )
    import('./frequency-stage')
      .then(({ frequencyStage }) => {
        if (this.canvas !== c) return
        this.view = frequencyStage(c, tape.hero, preference.matches)
        if (this.view) this.frame(0, true)
        else this.fallback(true)
      })
      .catch(() => {
        if (this.canvas === c) this.fallback(true)
      })
  }
  private fallback(permanent: boolean) {
    this.unavailable = permanent
    this.blocked = true
    this.closeStage()
    this.update()
  }
  private closeStage() {
    const c = this.canvas
    this.canvas = undefined
    const release = !!this.view
    try {
      this.view?.dispose()
    } catch {}
    this.view = undefined
    c?.remove()
    if (release)
      try {
        c?.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
      } catch {}
  }
  close() {
    this.closeStage()
    this.index = -1
    this.px = this.py = 0
  }
  frame(dt: number, force = false) {
    if (!this.view || !this.canvas || document.hidden) return
    this.tick += dt
    if (!force && this.tick < (preference.matches ? 0.25 : 1 / 61)) return
    try {
      if (!this.view.step(this.tick, tape.hero, this.index >= 0 ? 1 : this.over, this.px, this.py))
        return this.fallback(false)
      if (!this.canvas.classList.contains('receiving')) this.canvas.classList.add('receiving')
      // A struggling title scene must never prevent access to the game.
      this.slow = dt > 0.087 ? this.slow + 1 : Math.max(0, this.slow - 2)
      if (!this.want3d && this.slow > 20) this.fallback(false)
    } catch {
      this.fallback(true)
    }
    this.tick = 0
  }
  switchHero(dir: number) {
    let i = (tape.hero + dir + 3) % 3
    if (i === partner()) i = (i + dir + 3) % 3
    tape.hero = i
    save()
    if (!$('[data-action=newGame]')) this.newGame()
    const active = (document.activeElement as HTMLElement)?.dataset.action
    $('.fq-person').innerHTML = face()
    if (active === 'heroLeft' || active === 'heroRight')
      $('[data-action=' + active + ']')?.focus({ preventScroll: true })
    this.frame(0, true)
    say(member(i) + '. ' + labels()[i])
  }
  turn(delta: number) {
    const cmd = this.index < 0 ? 'hero' : 'freq'
    $('[data-action=' + cmd + (delta < 0 ? 'Left' : 'Right') + ']').click()
  }
  action(act: string, i: number, redraw: () => void) {
    if (act === 'scenery') {
      this.flat = !!this.canvas
      this.want3d = !this.flat
      this.blocked = false
      this.closeStage()
      if (!this.flat) this.mount()
      this.update()
      try {
        localStorage.setItem(key, this.flat ? 'flat' : 'live')
      } catch {}
      say(coverLabel(this.flat))
    } else if (act === 'heroLeft' || act === 'heroRight') this.switchHero(act === 'heroRight' ? 1 : -1)
    else if (act === 'signals' || act === 'freqLeft' || act === 'freqRight' || act === 'station') {
      this.index = this.last =
        act === 'signals' ? this.last : act === 'station' ? i : (this.index + (act === 'freqRight' ? 1 : 4)) % 5
      lockOn(this.index)
      redraw()
      say($('[data-voice]').innerText)
    } else if (act === 'offAir') {
      this.index = -1
      redraw()
      this.tune(1)
      say(station())
    } else return false
    return true
  }
  key(e: KeyboardEvent) {
    if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey) return
    const target = e.target as HTMLElement
    if (e.code === 'Escape' && this.index >= 0) {
      $('[data-action=offAir]').click()
      return
    }
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      e.preventDefault()
      if (!e.repeat) this.turn(e.code === 'ArrowLeft' ? -1 : 1)
    } else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
      e.preventDefault()
      if (this.index >= 0) {
        $('[data-action=intercept]').focus()
        return
      }
      const next = (this.over + (e.code === 'ArrowDown' ? 1 : 5)) % 6
      $('[data-fm="' + next + '"]').focus()
      activate()
      fx('select')
    } else if (e.code === 'Enter' && target === document.body && !e.repeat) {
      e.preventDefault()
      $(this.index >= 0 ? '[data-action=intercept]' : `[data-fm="${this.over}"]`)?.click()
    }
  }
  get selected() {
    return this.index >= 0 ? '[data-action=intercept]' : `[data-fm="${this.over}"]`
  }
}
