import { t, fx, say, lang } from './ui'
import { cycleScenes, settings, frequency } from './cut-list'
import { sleeve } from './studio-sleeve'
import type { Mixer, MixState, Fader, MusicPick } from './studio-mix'
import './studio-player.css'

const songs = [
  { id: 'salt', name: 'Salt on the Windshield', time: '3:25' },
  { id: 'platform', name: 'Platform Underwater', time: '3:26' },
  { id: 'redline', name: 'Redline Ferry', time: '2:59' },
] as const
const faders: Fader[] = ['score', 'effects', 'speech']
const icons = {
  close: 'M5 5l14 14m0-14L5 19',
  stop: 'M5 5h14v14H5Z',
  play: 'M6 4l13 8L6 20Z',
  previous: 'M5 4v16M19 5L8 12l11 7Z',
  next: 'M19 4v16M5 5l11 7-11 7Z',
  auto: 'M20 6H8q-5 0-5 6m14-9 4 3-4 3M4 18h12q5 0 5-6M7 21l-4-3 4-3',
  synth: 'M1 12h3l3-9 5 18 4-14 3 5h4',
  score: 'M8 16V6l12-3v12M8 9l12-3M8 17q0 3-4 3t-1-4q3-2 5 0m12-2q0 3-4 3t-1-4q3-2 5 0',
  effects: 'M3 9v6M7 5v14M11 2v20M15 7v10M19 4v16M23 10v4',
  speech: 'M9 10V5a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0M5 9v2a7 7 0 0 0 14 0V9M12 18v4M8 22h8',
}
const icon = (name: keyof typeof icons, fill = false) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${
    fill ? 'currentColor' : 'none'
  }" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${
    icons[name]
  }"/></svg>`
const clock = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0')
function spokenTime(seconds: number) {
  const m = Math.floor(seconds / 60),
    s = Math.floor(seconds) % 60
  return t(m + ' мин. ' + s + ' сек.', m + ' Min. ' + s + ' Sek.', m + ' min ' + s + ' sec')
}
const clamp = (v: number, hi: number) => Math.min(hi, Math.max(0, Number.isFinite(v) ? v : 0))
function nameOf(id: MixState['playing'] | MusicPick) {
  switch (id) {
    case 'auto':
      return t(
        'Автоматический выбор музыки по сцене',
        'Automatische Musikauswahl je nach Szene',
        'Choose music automatically for each scene'
      )
    case 'night':
      return 'After Hours'
    case 'battle':
      return 'Hot Circuit'
    case 'cruise':
      return 'Coastal Drive'
    case 'tape':
      return t('Кассета из порта', 'Kassette vom Hafen', 'Tape from the port')
    case 'synth':
      return t('Синтезатор', 'Synthesizer', 'Synthesizer')
    case 'off':
      return t('Музыка выкл.', 'Musik aus', 'Music off')
    default:
      return songs.find((song) => song.id === id)!.name
  }
}
function controls() {
  const group = t('Музыка и звук', 'Musik und Ton', 'Music & sound')
  const close = t('Закрыть', 'Schließen', 'Close')
  const previous = t('Предыдущий трек', 'Voriger Titel', 'Previous track')
  const next = t('Следующий трек', 'Nächster Titel', 'Next track')
  const labels: Record<Fader, string> = {
    score: t('Музыка', 'Musik', 'Music'),
    effects: t('Эффекты', 'Effekte', 'Effects'),
    speech: t('Речь', 'Stimmen', 'Speech'),
  }
  const seek = t('Позиция в треке', 'Position im Titel', 'Track position')
  const auto = t('Авто', 'Auto', 'Auto'),
    synth = t('Синт', 'Synth', 'Synth')
  const online = t('Матч идёт', 'Spiel läuft', 'Match live')
  return `<header class="sp-header">
 <button class="sp-scenes" type="button" aria-live="polite">${settings[frequency][lang]}</button>
 <span class="sp-heading" id="sp-name">${group}</span>
 <span class="sp-warning">${online}</span>
 <button type="button" class="sp-close" data-action="stop" aria-label="${close}" aria-keyshortcuts="Escape" title="${close} · Esc">${icon(
    'close'
  )}</button>
 </header>
 <section class="sp-machine">
 <div class="sp-art" aria-hidden="true"><img alt="" width="480" height="480"><span class="sp-label"><i></i>89.9<small>FM</small></span><span class="sp-number"></span></div>
 <div class="sp-screen">
 <div class="sp-now" aria-live="polite" aria-atomic="true">
 <div class="sp-info"><span class="sp-mode"></span><span class="sp-state"></span></div>
 <div class="sp-title"></div>
 </div>
 <div class="sp-scope" aria-hidden="true">
  <span>+3<br>0<br>−12</span>
  <div class="sp-meter">${Array.from({ length: 12 }, () => '<i></i>').join('')}</div>
  <span>+3<br>0<br>−12</span>
 </div></div>
 <label class="sp-time">
  <span class="sp-elapsed"></span>
  <input class="sp-seek" aria-label="${seek}" type="range" min="0" max="1" value="0" step="0.1">
  <span class="sp-duration"></span>
 </label>
 <div class="sp-transport">
  <button type="button" class="sp-mode-key" data-pick="auto" aria-label="${nameOf(
    'auto'
  )}" aria-keyshortcuts="0" title="${nameOf('auto')} · 0">${icon('auto')}${auto}</button>
  <button type="button" class="sp-mode-key" data-pick="synth" aria-label="${nameOf('synth')}" title="${nameOf(
    'synth'
  )}">${icon('synth')}${synth}</button>
  <button type="button" class="sp-skip" data-skip="-1" aria-label="${previous}" title="${previous}">${icon(
    'previous',
    true
  )}</button>
  <button type="button" class="sp-power" aria-label="${nameOf('off')}"></button>
  <button type="button" class="sp-skip" data-skip="1" aria-label="${next}" title="${next}">${icon(
    'next',
    true
  )}</button>
 </div>
 <div class="sp-bank">
 ${songs
   .map(
     ({ id, name, time }, i) =>
       `<button type="button" class="sp-song" data-pick="${id}" aria-label="${name}" title="${name} · ${time}" aria-keyshortcuts="${
         i + 1
       }"><span class="sp-no">0${
         i + 1
       }</span><span class="sp-song-name">${name}</span><span class="sp-length">${time}</span></button>`
   )
   .join('')}
 </div>
 <div class="sp-trim">
 ${faders
   .map(
     (id) => `<label class="sp-channel"><span class="sp-fader-name">${icon(id)}${
       labels[id]
     }</span><span class="sp-level"></span>
 <input class="sp-range" type="range" min="0" max="100" step="1" aria-label="${labels[id]}" data-fader="${id}"></label>`
   )
   .join('')}
 </div>
 <div class="sp-chassis" aria-hidden="true"><span>DA–89<span class="sp-glint">◆</span>STEREO</span><i></i>
 <span class="sp-keys">1 2 3　${t('Треки', 'Titel', 'Tracks')}　/　M　${t(
    'Звук',
    'Ton',
    'Mute'
  )}　/　Esc　${close}</span>
 <span class="sp-pad">LB RB　${t('Треки', 'Titel', 'Tracks')}　/　X　${t('Звук', 'Ton', 'Mute')}　/　B　${close}</span>
 </div>
 </section>`
}
type Control = HTMLButtonElement | HTMLInputElement
const setText = (el: HTMLElement, value: string) => {
  if (el.textContent !== value) el.textContent = value
}
function range(el: HTMLInputElement, value: number, max: number, label: string) {
  const next = String(value)
  if (el.max !== String(max)) el.max = String(max)
  if (el.value !== next) el.value = next
  const pos = ((value * 100) / max).toFixed(2) + '%'
  if (el.style.getPropertyValue('--pos') !== pos) el.style.setProperty('--pos', pos)
  if (el.getAttribute('aria-valuetext') !== label) el.setAttribute('aria-valuetext', label)
}
function message(s: MixState) {
  if (s.muted) return t('Без звука', 'Stumm', 'Muted')
  if (s.pick === 'off') return nameOf('off')
  if (s.levels.score <= 0) return t('Музыка 0%', 'Musik 0%', 'Music 0%')
  if (s.fallback) return t('Резерв · Синт', 'Ersatz · Synth', 'Backup · Synth')
  if (s.loading) return t('Загрузка…', 'Laden…', 'Loading…')
  if (s.playing === 'off') return t('Ожидание', 'Bereit', 'Standby')
  return songs.some((song) => song.id === s.playing) ? 'Suno' : s.playing === 'tape' ? '89.9 FM' : nameOf('synth')
}

// Only the choice is remembered here. The mixer owns playback and bookmarks.
let resume: MusicPick = 'auto'
export function studioPanel(host: HTMLElement, mixer: Mixer) {
  const shell = host.closest<HTMLElement>('#shell')
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const obscured = Array.from(shell?.querySelectorAll<HTMLElement>('#stage,#footer') ?? []).filter((el) => !el.inert)
  const abort = new AbortController()
  const { signal } = abort
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => host.querySelector<T>(selector)!
  const all = <T extends HTMLElement = HTMLElement>(selector: string) => Array.from(host.querySelectorAll<T>(selector))
  shell?.classList.add('studio-open')
  obscured.forEach((el) => {
    el.inert = true
  })
  host.classList.add('studio-deck')
  host.setAttribute('role', 'dialog')
  host.setAttribute('aria-labelledby', 'sp-name')
  host.innerHTML = controls()
  const title = get('.sp-title')
  const mode = get('.sp-mode')
  const status = get('.sp-state')
  const cover = get<HTMLImageElement>('.sp-art img')
  const catalog = get('.sp-number')
  const elapsed = get('.sp-elapsed')
  const duration = get('.sp-duration')
  const seek = get<HTMLInputElement>('.sp-seek')
  const power = get<HTMLButtonElement>('.sp-power')
  const keys = all<HTMLButtonElement>('[data-pick]')
  const trim = all<HTMLInputElement>('[data-fader]')
  const levels = all('.sp-level')
  const meters = all('.sp-meter i').map((el) => ({ el, peak: 0, last: 0, cap: 0, hold: 0 }))
  let raf = 0,
    lastPaint = -1000
  let touchSeek: MixState['playing'] | undefined
  let choice = '',
    track = ''
  let lastStatus = ''
  let canPlay = false
  let prevArt = ''
  function paint(s: MixState) {
    const song = songs.findIndex((song) => song.id === s.playing)
    const quiet = s.pick === 'off'
    const art = song >= 0 ? songs[song].id : 'synth'
    if (!quiet) resume = s.pick
    if (prevArt !== art) {
      if (prevArt && !reduced.matches)
        cover.animate?.(
          [
            { opacity: 0.55, transform: 'translateX(-2px)' },
            { opacity: 1, transform: 'translateX(0)' },
          ],
          { duration: 160, easing: 'ease-out' }
        )
      prevArt = art
      cover.src = sleeve(art)
      setText(catalog, song >= 0 ? 'A / 0' + (song + 1) : 'B / 89')
      host.dataset.sleeve = art
    }
    const msg = message(s)
    if (choice !== s.pick || track !== s.playing || lastStatus !== msg) {
      lastStatus = msg
      choice = s.pick
      track = s.playing
      host.classList.toggle('sp-muted', s.muted)
      host.classList.toggle('sp-off', quiet)
      host.classList.toggle('sp-standby', !s.muted && (s.fallback || s.loading))
      const source =
        s.pick === 'auto'
          ? t('Авто · по сцене', 'Auto · je Szene', 'Auto · by scene')
          : s.pick === 'off'
          ? '89.9 FM'
          : s.pick === 'synth'
          ? t('Синт', 'Synth', 'Synth')
          : 'A / 0' + (songs.findIndex((song) => song.id === s.pick) + 1)
      setText(mode, source)
      setText(status, msg)
      setText(
        title,
        quiet
          ? t('Тишина', 'Stille', 'Silence')
          : s.playing === 'off'
          ? s.pick === 'auto'
            ? '89.9 FM'
            : nameOf(s.pick)
          : nameOf(s.playing)
      )
      for (const key of keys) {
        key.setAttribute('aria-pressed', String(key.dataset.pick === s.pick))
        key.classList.toggle('sp-audible', key.dataset.pick === s.playing)
      }
      const label = quiet
        ? t('Включить музыку', 'Musik an', 'Play music')
        : t('Выключить музыку', 'Musik aus', 'Stop music')
      power.title = label
      power.setAttribute('aria-label', label)
      power.innerHTML = icon(quiet ? 'play' : 'stop', true)
    }
    canPlay =
      song >= 0 && Number.isFinite(s.duration) && s.duration > 0 && !s.loading && !s.muted && !quiet && !s.fallback
    if (touchSeek && (!canPlay || touchSeek !== s.playing)) touchSeek = undefined
    if (seek.disabled === canPlay) {
      // If the current source becomes unseekable keep focus inside the desk.
      if (!canPlay && document.activeElement === seek) focus(power)
      seek.disabled = !canPlay
    }
    const limit = canPlay ? s.duration : 1
    const current = canPlay ? clamp(touchSeek ? seek.valueAsNumber : s.current, limit) : 0
    setText(elapsed, canPlay ? clock(current) : '–:––')
    setText(duration, canPlay ? clock(limit) : '–:––')
    if (!touchSeek)
      range(seek, Math.round(current * 10) / 10, limit, canPlay ? clock(current) + ' / ' + clock(limit) : '–')
    trim.forEach((f, i) => {
      const v = Math.round(clamp(s.levels[faders[i]], 100))
      setText(levels[i], v + '%')
      range(f, v, 100, v + '%')
    })
    const silent = s.muted || quiet || !s.levels.score || !s.bands
    for (let i = 0; i < meters.length; i++) {
      const meter = meters[i]
      const value = silent ? 0 : clamp(s.bands?.[i] ?? 0, 1)
      meter.peak = reduced.matches || silent ? value : Math.max(value, meter.peak - 0.048)
      const bars = Math.round(meter.peak * 12)
      // A separate peak LED on each strip holds recent transients briefly.
      let cap = meter.cap
      if (silent || reduced.matches) cap = 0
      else if (bars >= cap) {
        cap = bars
        meter.hold = 7
      } else if (--meter.hold <= 0) {
        cap--
        meter.hold = 2
      }
      if (meter.cap !== cap) {
        meter.cap = cap
        meter.el.style.setProperty('--cap', (((cap - 1) / 12) * 100).toFixed(2) + '%')
      }
      if (bars !== meter.last) {
        meter.last = bars
        meter.el.style.setProperty('--peak', ((bars / 12) * 100).toFixed(2) + '%')
      }
    }
  }
  function update(ms: number) {
    if (signal.aborted) return
    if (ms - lastPaint >= (reduced.matches ? 175 : 32)) {
      paint(mixer.read())
      lastPaint = ms
    }
    raf = requestAnimationFrame(update)
  }
  function select(id: MusicPick) {
    mixer.select(id)
    paint(mixer.read())
    fx('select')
    say(id === 'off' ? t('Музыка выключена', 'Musik ausgeschaltet', 'Music off') : nameOf(id))
  }
  function skip(d: number) {
    const s = mixer.read()
    const from = songs.findIndex((song) => song.id === (s.pick === 'auto' ? s.playing : s.pick))
    const next = from < 0 ? (d < 0 ? songs.length - 1 : 0) : (from + d + songs.length) % songs.length
    select(songs[next].id)
  }
  function close() {
    fx('select')
    mixer.close()
  }
  host.addEventListener(
    'click',
    (e) => {
      if (!(e.target instanceof Element)) return
      const key = e.target.closest('button')
      e.stopPropagation()
      if (!key) return
      if (!e.detail && !reduced.matches)
        key.animate?.([{ transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], {
          duration: 115,
          easing: 'ease-out',
        })
      if (key.dataset.action === 'stop') return close()
      if (key.classList.contains('sp-scenes')) {
        cycleScenes()
        key.textContent = settings[frequency][lang]
        fx('select')
        say(key.textContent)
        return
      }
      if (key === power) return select(mixer.read().pick === 'off' ? resume : 'off')
      if (key.dataset.skip) return skip(Number(key.dataset.skip))
      if (key.dataset.pick) select(key.dataset.pick as MusicPick)
    },
    { signal }
  )
  trim.forEach((f, i) => {
    f.addEventListener(
      'input',
      () => {
        mixer.volume(faders[i], f.valueAsNumber)
        paint(mixer.read())
      },
      { signal }
    )
    f.addEventListener(
      'change',
      () => {
        fx('select')
        say(f.getAttribute('aria-label') + ' ' + f.value + '%')
      },
      { signal }
    )
  })
  // Preview against the local needle while dragging, then make one actual
  // seek. Don't accidentally scrub the next song if the source changed.
  let pressedSeek: { id: number; track: MixState['playing'] } | undefined
  seek.addEventListener(
    'pointerdown',
    (e) => {
      pressedSeek = { id: e.pointerId, track: mixer.read().playing }
    },
    { signal }
  )
  window.addEventListener(
    'pointerup',
    (e) => {
      if (pressedSeek?.id === e.pointerId) pressedSeek = undefined
    },
    { signal }
  )
  seek.addEventListener(
    'input',
    () => {
      if (!canPlay) return
      const state = mixer.read()
      if (pressedSeek && pressedSeek.track !== state.playing) {
        touchSeek = undefined
        paint(state)
        return
      }
      touchSeek ??= state.playing
      seek.style.setProperty('--pos', (seek.valueAsNumber * 100) / Number(seek.max) + '%')
      const time = clock(seek.valueAsNumber)
      setText(elapsed, time)
      seek.setAttribute('aria-valuetext', time + ' / ' + clock(Number(seek.max)))
    },
    { signal }
  )
  seek.addEventListener(
    'change',
    () => {
      if (canPlay && touchSeek && touchSeek === mixer.read().playing) {
        mixer.seek(seek.valueAsNumber)
        fx('select')
        say(spokenTime(seek.valueAsNumber))
      }
      touchSeek = undefined
    },
    { signal }
  )
  seek.addEventListener(
    'pointercancel',
    () => {
      pressedSeek = undefined
      touchSeek = undefined
    },
    { signal }
  )
  const available = () =>
    [
      ...Array.from(shell?.querySelectorAll<HTMLButtonElement>('#bar .utilities button') ?? []),
      ...all<Control>('button,input'),
    ].filter((el) => !el.disabled && el.getClientRects().length)
  function focus(el: Control) {
    el.focus({ preventScroll: true })
    if (host.contains(el)) el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  function active(): Control {
    const a = document.activeElement as Control
    return available().includes(a) ? a : power
  }
  function activateControl() {
    const el = active()
    el.click()
    // chrome() recreates the utility controls when muting. Keep keyboard and
    // pad focus on that same key so a second press can restore the sound.
    if (!signal.aborted && !el.isConnected && el.dataset.action) {
      const replacement = available().find((key) => key.dataset.action === el.dataset.action)
      if (replacement) focus(replacement)
    }
  }
  function move(dx: number, dy: number, pad: boolean) {
    const from = active()
    if (from instanceof HTMLInputElement && dx) {
      // Adjust by 5% or five seconds on a pad.
      const delta = from === seek ? 5 : pad ? 5 : 1
      from.valueAsNumber = clamp(from.valueAsNumber + dx * delta, Number(from.max))
      from.dispatchEvent(new Event('input'))
      from.dispatchEvent(new Event('change'))
      return
    }
    const rect = from.getBoundingClientRect()
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2
    let best = Infinity,
      next = from
    for (const item of available()) {
      if (item === from) continue
      const box = item.getBoundingClientRect()
      const a = box.x + box.width * 0.5 - x,
        b = box.y + box.height * 0.5 - y
      const forward = dx * a + dy * b
      const lateral = Math.abs(dy * a - dx * b)
      if (forward <= 4) continue
      // Adjacent transport keys can be narrower than the gap between rows.
      // Horizontal moves never jump diagonally out of this row of buttons.
      if (dx && lateral >= (rect.height + box.height) * 0.5) continue
      // Up/down follows the column under the cursor, including the wide seek rail.
      const reach = dy ? Math.abs(box.width / 2) : Math.abs(box.height / 2)
      const cost = forward + Math.max(0, lateral - reach) * 1.8 + lateral * 0.15
      if (cost < best) {
        best = cost
        next = item
      }
    }
    if (next !== from) {
      focus(next)
      fx('select')
    } else if (from !== document.activeElement) focus(from)
  }
  function keyboard(e: KeyboardEvent) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return
    host.classList.remove('sp-pad-active')
    if (e.code === 'Escape' || e.code === 'Tab') {
      e.stopImmediatePropagation()
      e.preventDefault()
      if (e.code === 'Escape') {
        if (!e.repeat) close()
        return
      }
      const list = available()
      if (list.length) focus(list[(list.indexOf(active()) + list.length + (e.shiftKey ? -1 : 1)) % list.length])
      return
    }
    e.stopImmediatePropagation()
    if (e.key.startsWith('Arrow')) {
      const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      const dy = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
      e.preventDefault()
      return move(dx, dy, false)
    }
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') {
      e.preventDefault()
      if (!e.repeat) activateControl()
      return
    }
    if (e.repeat) return
    if (e.code === 'KeyM') mixer.mute()
    if (/^Digit[0-3]$/.test(e.code)) select(songs[Number(e.code.slice(-1)) - 1]?.id ?? 'auto')
  }
  window.addEventListener('keydown', keyboard, { capture: true, signal })
  window.addEventListener('keyup', (e) => e.stopImmediatePropagation(), { capture: true, signal })
  window.addEventListener('pointerdown', () => host.classList.remove('sp-pad-active'), { capture: true, signal })
  paint(mixer.read())
  focus(keys.find((key) => key.getAttribute('aria-pressed') === 'true') ?? power)
  raf = requestAnimationFrame(update)
  return {
    pad(pressed: number) {
      if (signal.aborted || !pressed) return
      host.classList.add('sp-pad-active')
      if (pressed & 2) return close()
      if (pressed & 4) return mixer.mute()
      if (pressed & 48) return skip(pressed & 16 ? -1 : 1)
      if (pressed & 513) return activateControl()
      const dx = pressed & 32768 ? 1 : pressed & 16384 ? -1 : 0
      const dy = pressed & 8192 ? 1 : pressed & 4096 ? -1 : 0
      if (dx || dy) move(dx, dy, true)
    },
    dispose() {
      if (signal.aborted) return
      abort.abort()
      cancelAnimationFrame(raf)
      obscured.forEach((el) => {
        el.inert = false
      })
      shell?.classList.remove('studio-open')
      host.classList.remove('studio-deck', 'sp-standby', 'sp-muted', 'sp-off', 'sp-pad-active')
      host.removeAttribute('role')
      host.removeAttribute('aria-labelledby')
      delete host.dataset.sleeve
      host.replaceChildren()
      if (opener?.isConnected) opener.focus({ preventScroll: true })
      else if (opener?.dataset.action === 'radio')
        queueMicrotask(() => {
          if (shell?.classList.contains('studio-open')) return
          const buttons = shell?.querySelectorAll<HTMLButtonElement>('[data-action=radio]') ?? []
          Array.from(buttons)
            .find((key) => key.getClientRects().length)
            ?.focus({ preventScroll: true })
        })
    },
  }
}
