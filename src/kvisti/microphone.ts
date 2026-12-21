import { createRadio, requestMic } from './online-radio.ts'
import type { Cue } from './voice-lines.ts'

// This separate receiver deliberately has no socket. It checks the same
// resampler as the walkie-talkie and discards every frame after metering it.
export function microphone(tr: (key: string) => string, quiet: (enabled: boolean) => void, say: (cue: Cue) => void) {
  let opening: MediaStream | undefined
  let pending = false,
    running = false,
    heard = false
  let timer = 0,
    turn = 0,
    level = 0,
    above = 0
  let status: 'micHelp' | 'quietMic' | 'heard' | undefined
  const active = () => pending || running
  const test = createRadio(
    meter,
    () => {},
    () => finish('micHelp'),
  )
  function card() {
    return (
      '<div class="micCheck"><p class="micInfo"></p>' +
      '<div class="micLevel" role="meter" aria-valuemin="0" aria-valuemax="100" aria-label="' +
      tr('meter') +
      '"><i></i></div>' +
      '<button class="choice" data-do="micTest">🎙 ' +
      tr('micTest') +
      '</button></div>'
    )
  }
  function draw() {
    const view = document.querySelector<HTMLElement>('.micCheck')
    if (!view) return
    const action = view.querySelector('button')!
    const label = active() ? tr('stopTest') : tr('micTest')
    if (action.textContent !== '🎙 ' + label) action.textContent = '🎙 ' + label
    const info = view.querySelector('.micInfo')!
    const note = pending
      ? tr('allowMic')
      : running
        ? (heard ? '✓ ' : '') + tr('saySomething')
        : status
          ? tr(status)
          : tr('testLocal')
    if (info.textContent !== note) info.textContent = note
    const scale = view.querySelector<HTMLElement>('.micLevel')!
    scale.setAttribute('aria-valuenow', String(level))
    scale.firstElementChild!.setAttribute('style', 'width:' + level + '%')
    scale.hidden = !running
  }
  function meter(bytes: ArrayBuffer) {
    if (!running) return
    const frame = new Int16Array(bytes)
    let sum = 0
    for (const n of frame) sum += n * n
    const rms = Math.sqrt(sum / frame.length) / 32768
    level = Math.min(100, Math.round(215 * Math.sqrt(rms)))
    above = rms > 0.007 ? above + 1 : 0
    if (above >= 3) heard = true
    draw()
  }
  function stop() {
    ++turn
    window.clearTimeout(timer)
    const was = active()
    pending = running = heard = false
    status = undefined
    level = above = 0
    if (opening) {
      for (const track of opening.getTracks()) track.stop()
      opening = undefined
    }
    test.disable()
    if (was) quiet(false)
    draw()
  }
  function finish(result?: typeof status) {
    if (!active()) return
    const cue = result ?? (heard ? 'heard' : 'quietMic')
    stop()
    status = cue
    draw()
    say(cue)
  }
  async function press() {
    if (active()) {
      if (pending) stop()
      else finish()
      return
    }
    const token = ++turn
    pending = true
    draw()
    say('mic')
    timer = window.setTimeout(() => finish('micHelp'), 20000)
    try {
      // Request permission in the original tap. Never leave a track live
      // if the child has closed the panel while the OS prompt was visible.
      const ready = test.enable()
      if (token !== turn) return
      const mic = await requestMic()
      if (token === turn) {
        opening = mic
        await ready
        if (opening === mic) opening = undefined
      }
      if (token !== turn || !test.enabled() || document.hidden) {
        for (const track of mic.getTracks()) track.stop()
        if (token === turn) finish('micHelp')
        return
      }
      quiet(true)
      pending = false
      running = true
      draw()
      window.clearTimeout(timer)
      timer = window.setTimeout(() => finish(), 7500)
      await test.talk(mic)
    } catch {
      if (token === turn) finish('micHelp')
    }
  }
  return { press, stop, card, draw, active }
}
