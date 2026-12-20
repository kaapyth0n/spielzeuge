import { tapeEnd, tapePasses, playBayTape, playTapePair } from './bay-tape'
import { activate, btn, duck, hush, lang, say, sound, speechRevision, t } from './ui'
import { script } from './voice-lines'
import { speaking } from './scene-line'
import { contacts } from './story'
import './studio-reel.css'

// Both strips show the same 3 s window. Each tick on the transport is 100 ms.
// A moving head and the stationary peaks share the audio score, even on mute.
const width = 3000
const x = (seconds: number) => (100 * (600 + seconds * 1000)) / width
const reply = (i: number) => tapePasses[i][2] - tapePasses[i][1]
const drift = Math.round((reply(1) - reply(0)) * 1000)
function strip(i: number) {
  const row = tapePasses[i]
  const peaks = row.map((time, j) => {
    let bars = ''
    for (let k = 0; k < 35; k++) {
      const amplitude = Math.round(38 * Math.exp(-k / (j === 2 ? 13 : 8)) * (0.72 + 0.28 * Math.cos(k * (j + 2.6))))
      bars += 'M' + k * 9 + ' ' + (45 - amplitude) + 'v' + 2 * amplitude
    }
    return `<g transform="translate(${Math.round((time - row[0]) * 1000 + 600)} 0)">
      <path d="${bars}"/><path d="M0 1v88" stroke-width="5"/></g>`
  })
  return `<div class="reel-strip" aria-hidden="true"><svg viewBox="0 0 ${width} 90" preserveAspectRatio="none">
  <path d="M-600 45h4200" stroke-width="2"/>${peaks.join('')}</svg><i></i></div>`
}

export function studioReel() {
  let root: HTMLElement | null = null
  let shift = 4,
    matched = false,
    archive = false
  let phase: 'idle' | 'voice' | 'rolling' = 'idle'
  let deadline = 0,
    revision = 0,
    started = 0
  let clock: BaseAudioContext | undefined
  let release: (() => void) | undefined
  let heads: HTMLElement[] = []
  let reduced = false
  function reset(late: boolean) {
    archive = late
    matched = false
    shift = late ? 0 : 4
  }
  function markup() {
    const ms = t('мс', 'ms', 'ms')
    const guide = script['reel-match'][lang]
    const vera = t('Вера', 'Vera', 'Vera')
    const nika = contacts[5][0][lang]
    const receipt = `+${drift} ${ms}`
    const frequency = t('89,2', '89,2', '89.2')
    return `<article data-script="-1" class="reel${matched || archive ? ' aligned' : ''}">
      <div class="reel-copy" aria-live="polite">
        <header><b>${matched ? nika : vera}</b> <span>89.9 FM　/　07</span></header>
        <div data-voice>${(matched ? script['cue-tape'] : script.window)[lang]}</div>
        <div class="reel-guide">${nika} · ${guide}</div>
      </div>
      <div class="reel-panel">
        <div class="reel-scope">
          <div class="reel-wave"><b>I</b>${strip(0)}</div>
          <div class="reel-wave"><b>II</b>${strip(1)}
            <div class="reel-slide" tabindex="0" role="slider" aria-label="${guide}" aria-valuemin="-5" aria-valuemax="5"></div>
          </div>
          <div class="reel-lag">${receipt}</div>
        </div>
        <div class="reel-keys">
          ${btn(
            'pick0',
            '↻',
            'reel-repeat',
            `data-choice="play" aria-label="${t('Прослушать ещё раз', 'Erneut hören', 'Play again')}"`
          )}
          ${btn('reelleft', '‹', 'reel-jog', `aria-label="${t('Сдвинуть влево', 'Nach links', 'Shift left')}"`)}
          ${btn('reelright', '›', 'reel-jog', `aria-label="${t('Сдвинуть вправо', 'Nach rechts', 'Shift right')}"`)}
          ${btn('pick1', t('Перевернуть', 'Wenden', 'Flip'), '', 'data-choice="flip"')}
          ${archive ? '' : btn('reeltune', t('Настроить', 'Einstellen', 'Tune') + ' ' + frequency, 'reel-tune')}
        </div>
      </div>
    </article>`
  }
  function update() {
    if (!root) return
    root.style.setProperty('--reel-shift', (shift * 10000) / width + '%')
    const slider = root.querySelector<HTMLElement>('.reel-slide')!
    slider.setAttribute('aria-valuenow', String(shift))
    slider.setAttribute('aria-valuetext', shift * 100 + t(' мс', ' ms', ' ms'))
    root.querySelectorAll<HTMLButtonElement>('.reel-jog').forEach((btn, i) => (btn.disabled = shift === (i ? 5 : -5)))
  }
  function stop() {
    release?.()
    release = undefined
    phase = 'idle'
    for (const h of heads) h.hidden = true
  }
  function unmount() {
    if (root) hush()
    stop()
    heads = []
    root = null
  }
  function move(value: number, settle: boolean) {
    if (!root || matched || archive) return
    if (phase !== 'idle') {
      stop()
      if (!settle) hush()
    }
    shift = Math.max(-5, Math.min(5, Math.round(value)))
    update()
    if (!settle) return
    activate()
    stop()
    hush()
    release = playTapePair(sound.hasEffects ? sound.output : undefined, shift / 10)
    if (shift) return
    matched = true
    root.classList.add('aligned')
    root.querySelector('b')!.textContent = contacts[5][0][lang]
    const words = script['cue-tape'][lang]
    root.querySelector('[data-voice]')!.textContent = words
    root.querySelector<HTMLElement>('.reel-tune')!.focus({ preventScroll: true })
    say(words, 0.81)
  }
  function jog(direction: number) {
    move(shift + direction, true)
  }
  function mount(speak: boolean) {
    root = document.querySelector('#pr-dialog .reel')
    if (!root) return false
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    heads = Array.from(root.querySelectorAll<HTMLElement>('.reel-strip i'))
    for (const h of heads) h.hidden = true
    update()
    const slider = root.querySelector<HTMLElement>('.reel-slide')!
    let grab: { id: number; x: number; shift: number } | undefined
    slider.onpointerdown = (e) => {
      if (grab || e.button !== 0) return
      slider.setPointerCapture(e.pointerId)
      grab = { id: e.pointerId, x: e.clientX, shift }
    }
    slider.onpointermove = (e) => {
      if (grab?.id === e.pointerId)
        move(grab.shift + ((e.clientX - grab.x) * (width / 100)) / slider.clientWidth, false)
    }
    slider.onpointerup = (e) => {
      if (grab?.id === e.pointerId) {
        grab = undefined
        move(shift, true)
      }
    }
    slider.onlostpointercapture = () => {
      if (grab) move(grab.shift, false)
      grab = undefined
    }
    if (speak) {
      if (matched) {
        root.querySelector('b')!.textContent = t('Вера', 'Vera', 'Vera')
        root.querySelector('[data-voice]')!.textContent = script.window[lang]
      }
      phase = 'voice'
      // Use the decoded clip duration. A missing clip or native speech without
      // end events can never strand the player or block manual alignment.
      started = performance.now() / 1000
      deadline = started + (sound.speech && sound.dialogueOutput ? 3.6 : 0)
      say(script.window[lang], 0, {
        channel: 'phone',
        onStart(duration) {
          if (phase === 'voice') deadline = performance.now() / 1000 + duration + 0.09
        },
      })
      revision = speechRevision
    }
    return true
  }
  function step() {
    if (!root || phase === 'idle') return
    if (revision !== speechRevision) return stop()
    if (phase === 'voice') {
      const now = performance.now() / 1000
      if (now < deadline || speaking('window', now - started, deadline - started)) return
      const out = sound.hasEffects ? sound.output : undefined
      clock = out?.context
      if (out) duck(tapeEnd)
      release = playBayTape(out)
      started = clock ? clock.currentTime : performance.now() / 1000
      phase = 'rolling'
    }
    const elapsed = (clock ? clock.currentTime : performance.now() / 1000) - started
    if (elapsed >= tapeEnd) {
      stop()
      if (matched) {
        root.querySelector('b')!.textContent = contacts[5][0][lang]
        root.querySelector('[data-voice]')!.textContent = script['cue-tape'][lang]
        say(script['cue-tape'][lang])
      } else if (!archive) say(script['reel-match'][lang])
      return
    }
    for (const [i, h] of heads.entries()) {
      const time = elapsed - tapePasses[i][0]
      h.hidden = reduced || time < -0.3 || time > 2.03
      if (!h.hidden) h.style.left = x(time) + '%'
    }
  }
  return {
    reset,
    markup,
    mount,
    unmount,
    step,
    stop,
    jog,
    get matched() {
      return matched
    },
    get active() {
      return !!root
    },
  }
}
