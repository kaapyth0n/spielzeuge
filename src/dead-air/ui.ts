import { translations } from './voice-lines'
import { LANG_LABEL, loadLang, nextLang, saveLang } from '../languages'
import { delivery } from './delivery'
import { pendingLine, playRecording, stopRecording, timeLeft, type Reading } from './voice-track'
import { readingFor } from './voice-plan'
import { ToySpeech } from '../speech'
import { Synth } from './synth'
import { records } from './turntable'
import type { Mixer } from './studio-mix'
import type { Fx } from './engine'

export const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!
export let lang = loadLang()
export function t(ru: string, de: string, en: string) {
  return { ru, de, en }[lang]
}
const paths = {
  back: 'M20 12H4m7-7-7 7 7 7',
  home: 'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  menu: 'M3 5h18M3 12h18M3 19h18',
  restart: 'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  sound: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8m3-11q6 7 0 14',
  muted: 'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
  disc: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5 11Q6 6 11 5m8 8q-1 5-6 6',
  play: 'M6 3l14 9-14 9Z',
  pause: 'M7 5v14m10-14v14',
  net: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12H22M12 2q-9 10 0 20 9-10 0-20Z',
  pad: 'M8 5h8q4 0 5 5l1 7q-1 5-6-1H8q-5 6-6 1l1-7q1-5 5-5ZM6 11h5m-2.5-2.5v5M16 12h.2M18 9h.2',
  radio: 'M12 14v7M8 20h8M12 13a2 2 0 1 1 0-4 2 2 0 0 1 0 4ZM7 6q-5 5 0 10M17 6q5 5 0 10M4 3q-7 8 0 16M20 3q7 8 0 16',
  heart: 'M12 21 3 12C-2 4 7 0 12 7c5-7 14-3 9 5Z',
  cassette: 'M2 5h20v14H2zM6 19l2-4h8l2 4M8 9h8v2H8z',
  cross: 'M5 5l14 14m0-14L5 19',
}
export function icon(name: keyof typeof paths) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${
    name === 'play' ? 'currentColor' : 'none'
  }" stroke="currentColor" stroke-width="${name === 'pause' ? 4 : 2}" stroke-linejoin="round"><path d="${
    paths[name]
  }"/></svg>`
}
export function btn(act: string, name: string, cls = '', attrs = '') {
  return `<button type="button" class="${cls}" data-action="${act}" ${attrs}>${name}</button>`
}
export function portrait(id: number) {
  return `<div class="portrait" aria-hidden="true" style="background-position:${(id % 3) * 50}% ${
    id > 2 ? 100 : 0
  }%"></div>`
}
export const sound = new Synth()
let voice: ToySpeech | undefined
let muted = false
try {
  muted = localStorage.getItem('dead-air.mute') === '1'
} catch {}
let waiting: number | undefined
let cancelRetry: (() => void) | undefined
// Ambient chatter must also leave room for a phone ring and the first download.
export function voiceBusy() {
  return waiting !== undefined || pendingLine() || delivery.busy()
}
// A fading source can release its own voice without cutting off a new call.
export let speechRevision = 0
export function cancelLine() {
  speechRevision++
  cancelRetry?.()
  stopRecording()
  sound.narration(false)
  delivery.cancel()
  clearTimeout(waiting)
  waiting = undefined
}
export function hush() {
  cancelLine()
  try {
    sound.narration(false)
    voice?.silence()
  } catch {}
}
export function say(text: string, after = 0, reading?: Reading) {
  // The first incoming call can arrive before the previous station ID
  // has finished, particularly in German. Let it play under the cue.
  const tail = after > 0 ? timeLeft('check') : 0
  if (after > 0 && text && !muted && !document.hidden && sound.speech && sound.output && (sound.hasEffects || tail)) {
    if (!tail) hush()
    else clearTimeout(waiting)
    const language = lang
    waiting = window.setTimeout(() => {
      if (lang === language) say(text, 0, reading)
    }, Math.max(sound.hasEffects ? after : 0, tail + 0.085) * 1000)
    return
  }
  cancelLine()
  if (!text || !sound.speech || muted || document.hidden) return
  const mark = speechRevision,
    language = lang
  const current = () => mark === speechRevision && language === lang && !muted && !document.hidden && !!sound.speech
  const clips = reading?.clips ?? readingFor(text, language, reading?.speaker)
  const fallback = () => {
    if (!current()) return
    // WebKit can require a second gesture after returning from another
    // app. Recover the current line if neither audio path could start.
    const ctx = sound.dialogueOutput?.context
    if (clips && ctx?.addEventListener && (ctx.state === 'suspended' || String(ctx.state) === 'interrupted')) {
      const retry = () => {
        if (ctx.state !== 'running') return
        cancelRetry?.()
        if (current() && !delivery.speaking()) say(text, 0, reading)
      }
      ctx.addEventListener('statechange', retry)
      cancelRetry = () => {
        ctx.removeEventListener('statechange', retry)
        cancelRetry = undefined
      }
    }
    try {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') {
        reading?.onEnd?.()
        return
      }
      voice ??= new ToySpeech()
      const cue = delivery.begin(text)
      voice.speak(
        text,
        language,
        sound.speech,
        (active) => sound.narration(active),
        (kind, at) => {
          cue(kind, at)
          if (kind !== 'error' && current()) cancelRetry?.()
          if ((kind === 'end' || kind === 'error') && current()) reading?.onEnd?.()
        }
      )
    } catch {
      delivery.cancel()
      if (current()) reading?.onEnd?.()
    }
  }
  if (clips && sound.dialogueOutput) {
    try {
      voice?.silence()
    } catch {
      /* native speech is optional */
    }
    void playRecording(clips, text, language, sound, reading, current, fallback)
  } else fallback()
}
export function fx(s: Fx) {
  if (!muted && !document.hidden) sound.fx(s)
}
export function duck(seconds: number) {
  if (!muted && !document.hidden) sound.duck(seconds)
}
export function activate() {
  if (!muted && !document.hidden) {
    sound.start()
    try {
      if (!sound.dialogueOutput) (voice ??= new ToySpeech()).prime()
    } catch {}
  }
}
export function stop() {
  hush()
  sound.stop()
}
export function changeLanguage() {
  hush()
  lang = nextLang(lang)
  saveLang(lang)
  const url = new URL(location.href)
  if (url.searchParams.has('lang')) {
    url.searchParams.set('lang', lang)
    history.replaceState(null, '', url)
  }
}
export function mute() {
  muted = !muted
  try {
    localStorage.setItem('dead-air.mute', muted ? '1' : '0')
  } catch {}
  if (muted) stop()
  else activate()
}
export function controlsForStudio(close: () => void, toggle: () => void): Mixer {
  return {
    close,
    mute: toggle,
    read: () => ({ ...sound.read(), muted }),
    select: (pick) => {
      activate()
      sound.select(pick)
    },
    seek: (at) => sound.seek(at),
    volume: (id, v) => {
      if (id === 'speech') hush()
      sound.volume(id, v)
    },
  }
}
function nowPlaying() {
  const playing = sound.playing
  if (playing === 'off') return t('Тишина', 'Stille', 'Silence')
  if (playing === 'tape') return 'CAR 07 / MIX'
  return {
    night: 'After Hours',
    battle: 'Hot Circuit',
    cruise: 'Coastal Drive',
    salt: records.salt.title,
    platform: records.platform.title,
    redline: records.redline.title,
  }[playing]
}
function updateLabel() {
  const target = $('#footer .now')
  if (!target) return
  const track = nowPlaying()
  target.setAttribute('aria-label', t(...translations('studio-music')) + ' · ' + track)
  const label = target.querySelector<HTMLElement>('.on-air')
  if (label) label.textContent = track
  const badge = target.querySelector<HTMLElement>('.suno')
  if (badge) badge.hidden = !(sound.playing in records)
}
sound.onChange = updateLabel

const menuLabel = () => t('Меню', 'Menü', 'Menu')
export const newGameLabel = () => t('Новая игра', 'Neues Spiel', 'New game')
export function homeButton(action = 'mainMenu') {
  const name = t(...translations('menu-home'))
  return btn(
    action,
    icon('home') + `<span>${name}</span><span class="short-menu">${menuLabel()}</span>`,
    'main-menu',
    `aria-label="${name}" title="${name}"`
  )
}
export function chrome(screen: string, scene: 'night' | 'battle' | 'cruise' | 'off', online: boolean, paused: boolean) {
  document.documentElement.lang = lang
  const playing = screen === 'play'
  const home = screen === 'home'
  const iconButton = (act: string, id: keyof typeof paths, name: string) =>
    btn(act, icon(id), 'tool', `title="${name}" aria-label="${name}"`)
  const previous = t('Назад', 'Zurück', 'Back')
  const menu = menuLabel() + ' · ' + t(...translations('control-pause'))
  const back = home
    ? `<a href="/" class="back" aria-label="Spielzeuge">${icon('back')} Spielzeuge</a>`
    : screen === 'prologue'
    ? homeButton('back')
    : playing && !online && !paused
    ? btn('back', icon('menu') + '<span>' + menuLabel() + '</span>', 'pause-menu', `aria-label="${menu}" title="${menu}"`)
    : btn('back', icon('back') + (playing ? '' : previous), 'back', `aria-label="${previous}" title="${previous}"`) +
      (playing && !online ? '' : homeButton())
  $('#bar').innerHTML = `${back}
  ${
    playing && !online
      ? iconButton(
          'pause',
          paused ? 'play' : 'pause',
          paused ? t('Продолжить', 'Weiter', 'Resume') : t('Пауза', 'Pause', 'Pause')
        )
      : ''
  }
  ${playing || screen === 'world' ? iconButton('radio', 'disc', t(...translations('studio-music')) + ' · Suno') : ''}
  <div class="utilities">
  ${btn('lang', lang.toUpperCase(), 'tool', `aria-label="${t('Язык', 'Sprache', 'Language')} · ${LANG_LABEL[lang]}"`)}
  ${iconButton(
    'mute',
    muted ? 'muted' : 'sound',
    muted ? t('Включить звук', 'Ton an', 'Unmute') : t('Выключить звук', 'Ton aus', 'Mute')
  )}
  ${document.fullscreenEnabled ? iconButton('full', 'full', t(...translations('control-fullscreen'))) : ''}
  </div>`
  const bars = Array.from({ length: 13 }, (_, i) => `<i style="--n:${((i * 53) % 9) + 3}"></i>`).join('')
  $('#footer').innerHTML = `${btn(
    'radio',
    `<span class="meter" aria-hidden="true">${bars}</span> 89.9 FM <b>/</b> <span class="on-air"></span> ${icon(
      'disc'
    )}<span class="suno">SUNO</span>`,
    'now'
  )}
  <span class="age">16+</span>`
  document.body.classList.toggle('muted', muted)
  const open = $('[data-action=radio]')
  open.setAttribute('aria-keyshortcuts', 'N')
  open.title = t('Музыка и звук', 'Musik und Ton', 'Music and sound') + ' · N'
  if (screen !== 'world') sound.music(scene)
  updateLabel()
}
export function fieldMusic(fight: boolean, interior: boolean, tape = false, boss = false) {
  sound.music(
    tape ? 'off' : fight ? 'battle' : interior ? 'night' : 'cruise',
    fight ? (boss ? 0 : 2200) : interior ? 450 : 260
  )
}
