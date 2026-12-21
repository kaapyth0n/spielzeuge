import type { shoot } from './cut-frame'
import type { entrance } from './entrance'
import { frequency, type SceneCue } from './cut-list'
import { FilmSound } from './cut-foley'
import { filmPair, isExhibit, storyShot } from './film-stock'
import { script, translations } from './voice-lines'
import { prepareDialogue } from './voice-track'
import { speaking } from './scene-line'
import { clearKeys, releaseMenu } from './controls'
import { speakerNames } from './speaker-names'
import { $, activate, changeLanguage, hush, icon, lang, mute, say, sound, t } from './ui'
import './cut.css'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const seen = new Set<string>()
let live: Passage | undefined
const muted = () => document.body.classList.contains('muted')
const skipLabel = () => t('Пропустить', 'Überspringen', 'Skip')

type Opening = () => ReturnType<typeof entrance>
type Screen = NonNullable<Awaited<ReturnType<typeof shoot>>> | ReturnType<Opening>
type Change = (language: boolean) => void
let update: Change, home: () => void
export const bindScenes = (callback: Change, onHome: () => void) => {
  update = callback
  home = onHome
}
export const resetScenes = () => seen.clear()
export const playingScene = () => live !== undefined

// Fetch code while choosing a route. No GL context, geometry or speech is
// allocated until the actual departure. A failed preload is non-fatal.
export function warmScenes(destination: string) {
  if (frequency === 'off') return
  const warm =
    destination === 'world' || destination === 'story' || destination === 'people'
      ? import('./cut-places')
      : destination === 'arcade' || destination === 'cup' || destination === 'pit'
      ? import('./cut-motor')
      : undefined
  if (warm) void Promise.all([warm, import('./cut-frame')]).catch(() => {})
}

// Short exposure changes join familiar doors and menu returns. Never take
// control from the player on a repeat visit, a retry or a timed crossing.
export function dissolve() {
  if (document.querySelector('.cut-finished,.cut-wipe') || live || frequency === 'off' || reduced.matches) return
  const shade = document.createElement('div')
  shade.className = 'cut-wipe'
  document.body.append(shade)
  setTimeout(() => shade.remove(), 420)
}
export function passage(cue: SceneCue, next: () => void = () => {}, opening?: Opening) {
  if (live) return
  if (frequency === 'off' || (frequency === 'first' && seen.has(cue.premiere))) {
    dissolve()
    return next()
  }
  seen.add(cue.premiere)
  live = new Passage(cue, next, opening)
  live.start()
}

class Passage {
  private root = document.createElement('div')
  private effect = new FilmSound()
  private view?: Screen
  private opening?: Opening
  private cue: SceneCue
  private end: () => void
  private age = 0
  private elapsed = 0
  private span = 0
  private lineStart = 0
  private duration = 0
  private progress = 0
  private paused = false
  private ready = false
  private spoken = false
  private dirty = true
  private w = 0
  private h = 0
  private focus: HTMLElement | null = null
  private sink = new AbortController()

  constructor(cue: SceneCue, next: () => void, opening?: Opening) {
    this.opening = opening
    this.cue = cue
    this.end = next
  }
  start() {
    hush()
    clearKeys()
    const { root, cue } = this
    root.className = 'cut'
    root.dataset.shot = cue.shot
    root.dataset.phase = cue.phase
    root.setAttribute('role', 'dialog')
    root.setAttribute('aria-modal', 'true')
    root.setAttribute('aria-labelledby', 'cut-location')
    root.innerHTML = `<div class="cut-view" aria-hidden="true"></div>
      <div class="cut-optics" aria-hidden="true"></div>
      <div class="cut-top"><div id="cut-location"></div>
        <div class="cut-keys">
          <button data-cut="home"></button><button data-cut="language"></button><button data-cut="mute"></button>
          <button data-cut="pause"></button><button data-cut="skip"></button>
        </div></div>
      <div class="cut-dialogue" aria-live="polite" aria-atomic="true"></div>
      <div class="cut-length" aria-hidden="true"></div>`
    this.focus = document.activeElement as HTMLElement | null
    document.body.append(root)
    $('#shell').inert = true
    this.labels()
    this.reset()
    root.addEventListener('click', (e) => {
      const control = (e.target as Element).closest<HTMLElement>('[data-cut]')
      if (control) this.press(control.dataset.cut!)
    })
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return
        e.stopImmediatePropagation()
        if (e.code === 'Tab') {
          const keys = Array.from(root.querySelectorAll('button'))
          const i = keys.indexOf(document.activeElement as HTMLButtonElement)
          e.preventDefault()
          keys[(i + (e.shiftKey ? -1 : 1) + keys.length) % keys.length].focus({ preventScroll: true })
          return
        }
        e.preventDefault()
        if (e.repeat) return
        if (e.code === 'Escape' || e.code === 'KeyZ') this.finish(true)
        else if (e.code === 'Space' || e.code === 'Enter')
          this.press((document.activeElement as HTMLElement)?.dataset.cut || 'skip')
        else if (e.code === 'KeyP' || e.code === 'KeyK') this.press('pause')
        else if (e.code === 'KeyM') this.press('mute')
      },
      { capture: true, signal: this.sink.signal }
    )
    $('[data-cut=skip]').focus({ preventScroll: true })
    if (this.opening) {
      try {
        this.view = this.opening()
      } catch {
        this.print()
      }
      return
    }
    // A slow chunk can still take over from the matching print, until
    // the closing beat. Don't swap a held frame in reduced motion.
    const current = () => live === this && (!this.ready || (!reduced.matches && this.progress < 0.68))
    void import('./cut-frame')
      .then((m) => m.shoot(cue, current))
      .then((view) => {
        if (!current()) return view?.dispose()
        this.view = view
        this.ready = true
      })
      .catch(() => {
        if (current() && !this.ready) this.print()
      })
  }
  private print() {
    this.release()
    this.ready = true
    // If even Canvas 2D fails, keep the radio and controls. Never bring
    // back a generic vehicle or a different character from a saved film.
    if (this.opening) return
    const host = this.root.querySelector<HTMLElement>('.cut-view')!
    const { tall, wide } = filmPair(this.cue)
    const picture = document.createElement('picture')
    const source = document.createElement('source')
    source.media = '(max-aspect-ratio: 4/5)'
    source.srcset = tall
    const photo = document.createElement('img')
    photo.alt = ''
    picture.append(source, photo)
    host.replaceChildren(picture)
    photo.onerror = () => {
      if (source.isConnected && photo.currentSrc.endsWith(tall)) source.remove()
      else picture.remove()
    }
    photo.src = wide
    this.root.dataset.format = 'still'
  }
  private labels() {
    const { cue, root } = this
    const label = (key: string, name: string, content: string) => {
      const b = root.querySelector<HTMLButtonElement>(`[data-cut="${key}"]`)!
      b.title = name
      b.setAttribute('aria-label', name)
      b.innerHTML = content
    }
    label('home', t(...translations('menu-home')), icon('home') + '<b>' + t(...translations('menu-home')) + '</b>')
    label('language', t('Язык', 'Sprache', 'Language') + ' · ' + lang.toUpperCase(), lang.toUpperCase())
    label(
      'mute',
      muted() ? t('Включить звук', 'Ton an', 'Unmute') : t('Выключить звук', 'Ton aus', 'Mute'),
      icon(muted() ? 'muted' : 'sound')
    )
    label(
      'pause',
      this.paused ? t('Продолжить', 'Weiter', 'Resume') : t('Пауза', 'Pause', 'Pause'),
      icon(this.paused ? 'play' : 'pause')
    )
    label('skip', skipLabel(), skipLabel() + '<span aria-hidden="true"> ▸▸</span>')
    root.classList.toggle('cut-paused', this.paused)
    $('#cut-location').textContent = cue.title[lang]
    if (cue.voice) {
      const row = script[cue.voice]
      const name = speakerNames()[row.speaker]
      const sub = $('.cut-dialogue')
      sub.dataset.speaker = row.speaker
      sub.innerHTML = `<b>${name}</b><span>${row[lang]}</span>`
    }
  }
  private reset() {
    this.spoken = false
    const { voice, phase } = this.cue
    this.span = voice ? Math.max(phase === 'in' ? 3.88 : 3.26, 1.38 + script[voice][lang].length / 15.5) : 1.68
    if (voice && !muted()) prepareDialogue(sound, lang, voice)
  }
  private press(key: string) {
    if (key === 'skip') return this.finish(true)
    if (key !== 'mute') activate()
    if (key === 'home') return this.finish(true, home)
    this.suspend()
    if (key === 'pause') this.paused = !this.paused
    if (key === 'language') {
      changeLanguage()
      this.dirty = true
      update(true)
    }
    if (key === 'mute') {
      mute()
      update(false)
    }
    this.labels()
    if (!this.paused) this.resume()
  }
  suspend() {
    hush()
    this.effect.stop()
  }
  resume() {
    if (this.paused || !this.cue.voice || muted()) return
    this.spoken = false
    this.span = Math.max(this.span, this.elapsed + 1.6 + script[this.cue.voice][lang].length / 16)
  }
  private speak() {
    this.spoken = true
    const voice = this.cue.voice
    if (!voice || muted()) return
    this.lineStart = this.elapsed
    this.duration = 0
    say(script[voice][lang], 0, {
      channel: voice === 'meet-night' || voice === 'live-air' || voice === 'return-pier' ? 'phone' : 'clear',
      onStart: (length) => {
        this.lineStart = this.elapsed
        this.duration = length
        this.span = Math.max(this.span, this.elapsed + length + 0.42)
      },
    })
  }
  step(dt: number) {
    if (document.hidden || this.paused) return
    this.age += dt
    if (!this.ready && this.view) {
      this.project(0)
      return
    }
    if (!this.ready && this.age > 1.15) this.print()
    if (!muted()) {
      try {
        this.effect.frame(this.cue, this.progress, sound.output)
      } catch {
        /* silent play */
      }
    }
    if (!this.ready) return
    this.elapsed += dt
    if (!this.spoken && this.elapsed > 0.32) this.speak()
    if (this.spoken && this.cue.voice && speaking(this.cue.voice, this.elapsed - this.lineStart, this.duration))
      this.span = Math.max(this.span, this.elapsed + 0.42)
    // Stretch the remaining dolly instead of jumping back when the clip is
    // longer than expected, e.g. after changing languages mid-sentence.
    this.progress += Math.min(1, dt / Math.max(0.001, this.span - this.elapsed + dt)) * (1 - this.progress)
    const p = this.progress
    const { root } = this
    this.project(p)
    root.style.setProperty('--time', String(p))
    root.classList.toggle('cut-lines', this.elapsed > 0.22 && this.elapsed < this.span - 0.16)
    if (p >= 1 || this.elapsed >= this.span) this.finish(false)
  }
  private project(p: number) {
    const { root, view } = this
    if (view) {
      const w = root.clientWidth || innerWidth,
        h = root.clientHeight || innerHeight
      if (!reduced.matches || w !== this.w || h !== this.h || this.dirty) {
        try {
          const hold = storyShot(this.cue) && isExhibit(this.cue.shot) ? 0.82 : 0.55
          const pending = view.draw(reduced.matches ? hold : p, reduced.matches ? 1.95 : this.elapsed, w, h) === false
          // Give the real stage a short head start over its software
          // renderer. No dependency can stall play or strand the skip key.
          if (pending && !this.ready && this.age < 1.15) return
          if (view.canvas.parentElement?.parentElement !== root) {
            root.querySelector('.cut-view')!.replaceChildren(view.canvas)
            root.dataset.format = this.opening ? 'live' : '3d'
          }
          this.ready = true
          this.dirty = pending
          this.w = w
          this.h = h
        } catch {
          this.print()
        }
      }
    }
  }
  pad(press: number) {
    if (press & 3) this.finish(true)
    else if (press & 512) this.press('pause')
    else if (press & 4) this.press('mute')
  }
  private release() {
    try {
      this.view?.dispose()
    } catch {
      /* A lost context must not strand the player. */
    }
    this.view = undefined
  }
  private finish(skip: boolean, after = this.end) {
    if (live !== this) return
    live = undefined
    this.sink.abort()
    hush()
    this.effect.stop(!skip)
    $('#shell').inert = false
    this.root.inert = true
    this.root.classList.add('cut-finished')
    if (this.root.contains(document.activeElement)) (document.activeElement as HTMLElement)?.blur()
    this.root.setAttribute('aria-hidden', 'true')
    this.root.removeAttribute('data-shot')
    this.root.removeAttribute('aria-labelledby')
    this.root.querySelector('.cut-top')?.remove()
    this.root.querySelector('.cut-dialogue')?.remove()
    setTimeout(() => this.root.remove(), 380)
    this.release()
    releaseMenu()
    clearKeys()
    after()
    if (this.focus?.isConnected) this.focus.focus({ preventScroll: true })
  }
}
export const sceneStep = (dt: number) => live?.step(dt)
export const scenePad = (press: number) => live?.pad(press)
export const suspendScene = () => live?.suspend()
export const resumeScene = () => live?.resume()
