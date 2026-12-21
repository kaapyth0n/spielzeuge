// Exercise the published controls on a touch layout. Measure each audio bus
// at its final connection. Synthetic capture never touches a real microphone.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'

const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const url = new URL('/kvisti/', process.env.BASE_URL || 'http://localhost:5173/')
const browser = await engine.launch(
  engine === chromium && !existsSync(chromium.executablePath()) ? { channel: 'chrome' } : {},
)
const page = await browser.newPage({
  isMobile: true,
  hasTouch: true,
  viewport: { width: 393, height: 852 },
  serviceWorkers: 'block',
})
page.setDefaultTimeout(15500)
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
const tap = (key, root = '#body') => page.locator(root + ' [data-do="' + key + '"]').tap()
const settings = (key) => tap(key, '#settings')
const close = () => page.locator('#close').tap()
const name = 'tmp/kvisti-sound/' + engine.name()
const read = () => page.evaluate(() => window.read())
const signal = async (channel, yes = true) =>
  page.waitForFunction(([key, yes]) => window.read()[key] > 0.001 === yes, [channel, yes])
const set = async (key, value) => {
  await page.locator('#mix-' + key).fill(String(value))
  assert.equal(await page.locator('output[for="mix-' + key + '"]').textContent(), value + '%')
}
const net = (key) => page.locator('[data-net="' + key + '"]').tap()
const stopped = () =>
  page.waitForFunction(() => window.captures.length && window.captures.every((t) => t.readyState === 'ended'))
const info = async (text) =>
  page.waitForFunction((s) => document.querySelector('.micInfo')?.innerText.includes(s), text)
await page.addInitScript(() => {
  const connect = AudioNode.prototype.connect
  let music, element
  const meters = []
  const start = AudioBufferSourceNode.prototype.start
  const voices = new WeakSet()
  AudioBufferSourceNode.prototype.start = function (...args) {
    voices.add(this.context)
    return start.apply(this, args)
  }
  AudioNode.prototype.connect = function (target, ...args) {
    if (this instanceof MediaElementAudioSourceNode) {
      music = target
      element = this.mediaElement
    }
    if (target !== this.context.destination) return connect.call(this, target, ...args)
    const meter = this.context.createAnalyser(),
      mute = this.context.createGain()
    meter.fftSize = 4096
    mute.gain.value = 0
    meters.push({ meter, node: this })
    connect.call(this, meter)
    connect.call(meter, mute)
    connect.call(mute, target)
    return target
  }
  const data = new Float32Array(4096)
  window.read = () => {
    const probe = {
      name: element?.src.split('/').pop(),
      paused: element?.paused,
      time: element?.currentTime,
      voice: 0,
      effects: 0,
      music: 0,
    }
    for (const { meter, node } of meters) {
      if (meter.context.state !== 'running') continue
      const channel = node === music ? 'music' : voices.has(meter.context) ? 'voice' : 'effects'
      if (node.gain) probe[channel + 'Gain'] = node.gain.value
      meter.getFloatTimeDomainData(data)
      for (const sample of data) probe[channel] = Math.max(probe[channel], Math.abs(sample))
    }
    return probe
  }
  window.captures = []
  const legacy = AudioContext.prototype.createScriptProcessor
  window.legacyCount = 0
  if (legacy)
    AudioContext.prototype.createScriptProcessor = function (...args) {
      window.legacyCount++
      return legacy.call(this, ...args)
    }
  window.framesSent = 0
  const send = WebSocket.prototype.send
  WebSocket.prototype.send = function (data) {
    if (typeof data !== 'string') window.framesSent++
    return send.call(this, data)
  }
  window.mode = 'tone'
  let fake
  Object.defineProperty(navigator, 'mediaDevices', {
    value: {
      getUserMedia: async () => {
        const mode = window.mode
        if (mode === 'deny') throw new DOMException('Denied', 'NotAllowedError')
        fake ??= new AudioContext()
        await fake.resume()
        const osc = fake.createOscillator(),
          gain = fake.createGain(),
          out = fake.createMediaStreamDestination()
        gain.gain.value = mode === 'silence' ? 0 : 0.24
        osc.connect(gain).connect(out)
        osc.start()
        const [track] = out.stream.getTracks()
        window.captures.push(track)
        const stop = track.stop.bind(track)
        track.stop = () => {
          osc.stop()
          stop()
        }
        if (mode === 'later') await new Promise((r) => (window.approve = r))
        return out.stream
      },
    },
  })
})
try {
  await mkdir('tmp/kvisti-sound', { recursive: true })
  await page.goto(url.href)
  await settings('sound')
  await signal('voice')
  assert.equal(await page.locator('#mix-voice').inputValue(), '48')
  await signal('music')
  assert.equal((await read()).name, 'plaza.mp3')
  await page.waitForFunction(() => Math.abs(window.read().musicGain - 24 / 135) < 0.002)
  const baseline = (await read()).musicGain
  await set('voice', 0)
  await tap('voiceTest')
  await signal('voice', false)
  await signal('music')
  assert.ok(Math.abs((await read()).musicGain - baseline) < 0.006)
  await set('music', 0)
  await signal('music', false)
  assert.equal((await read()).paused, true)
  await set('voice', 23)
  await signal('voice')
  await page.waitForFunction(() => Math.abs(window.read().voiceGain - 0.23) < 0.01)
  await set('effects', 41)
  await signal('effects')
  await set('effects', 0)
  await tap('voiceTest')
  await signal('voice')
  await signal('effects', false)
  await set('radio', 34)
  await set('music', 31)
  const songs = ['lanterns', 'seashell', 'plaza', 'skies']
  for (const song of songs) {
    await tap('tune:' + song)
    await page.waitForFunction((s) => window.read().name === s + '.mp3' && window.read().time > 0.35, song)
    await signal('music')
    // A resumed track may already be past .35s while its fade-in is still in progress.
    await page.waitForFunction(() => Math.abs(window.read().musicGain - 31 / 135) < 0.01)
    await signal('music')
  }
  console.log(engine.name(), 'four streaming tracks, voice and effects PCM, independent faders OK')
  await close()
  await settings('mute')
  await page.waitForTimeout(210)
  const muted = await read()
  assert.equal(muted.music + muted.effects + muted.voice, 0)
  assert.ok(muted.paused)
  await page.reload()
  await settings('sound')
  for (const [key, value] of Object.entries({ voice: 23, music: 31, effects: 0, radio: 34 })) {
    assert.equal(await page.locator('#mix-' + key).inputValue(), String(value))
  }
  assert.ok(await page.locator('[data-do="tune:skies"].picked').isVisible())
  assert.equal((await read()).name, undefined)
  await tap('unmute')
  await signal('music')
  assert.equal((await read()).name, 'skies.mp3')
  await tap('micTest')
  await page.waitForFunction(() => document.querySelector('.micLevel')?.getAttribute('aria-valuenow') > 20)
  await info('✓')
  await signal('music', false)
  await page.screenshot({ path: name + '-mic.png' })
  await tap('micTest')
  await stopped()
  await info('Есть сигнал')
  await signal('music')
  await page.evaluate(() => (window.mode = 'silence'))
  await tap('micTest')
  await page.locator('.micLevel:visible').waitFor()
  await page.waitForTimeout(400)
  await tap('micTest')
  await stopped()
  await info('Звука пока нет')
  await page.evaluate(() => (window.mode = 'deny'))
  await tap('micTest')
  await info('разреши доступ')
  await page.evaluate(() => (window.mode = 'later'))
  await tap('micTest')
  await page.waitForFunction(() => window.approve)
  await close()
  await page.evaluate(() => window.approve())
  await stopped()
  console.log('Mute and recall, signal, silence, permission denied and late permission cleanup OK')
  await settings('sound')
  await tap('tune:auto')
  await close()
  for (const [place, song] of [
    ['travel:bay', 'seashell'],
    ['travel:grove', 'lanterns'],
    ['visit:spawn', 'plaza'],
  ]) {
    await tap('map', '#dock')
    await tap(place)
    await page.waitForFunction((song) => window.read().name === song + '.mp3' && window.read().time > 0.2, song)
    await signal('music')
  }
  const visibility = (hidden) =>
    page.evaluate((hidden) => {
      Object.defineProperty(document, 'hidden', { value: hidden, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await visibility(true)
  await page.waitForTimeout(300)
  const hidden = await read()
  assert.equal(hidden.music + hidden.voice + hidden.effects, 0)
  assert.ok(hidden.paused)
  await visibility(false)
  await settings('mute')
  await page.evaluate(() => (window.mode = 'tone'))
  const pointing = (target) =>
    page.waitForFunction((selector) => {
      const tip = document.getElementById('spotlight'),
        b = document.querySelector(selector)
      if (tip.hidden || !b) return false
      const box = tip.getBoundingClientRect(),
        r = b.getBoundingClientRect()
      return (
        Math.abs(box.x + box.width / 2 - (r.x + r.width / 2)) < 5 &&
        Math.abs(box.y + box.height / 2 - (r.y + r.height / 2)) < 5
      )
    }, target)
  await settings('help')
  await tap('guide:radio')
  await pointing('#dock [data-do=friends]')
  await tap('friends', '#dock')
  await pointing('[data-net=create]')
  await net('create')
  await pointing('[data-net=radio]')
  await net('radio')
  await pointing('#settings [data-do=unmute]')
  await settings('unmute')
  await signal('music')
  await pointing('[data-net=on]')
  await net('on')
  await pointing('[data-net=hold]')
  await page.locator('[data-hint=stop]').tap()
  await close()
  // The receiving channel is already on when a child repeats this lesson.
  await settings('help')
  await tap('guide:radio')
  await tap('friends', '#dock')
  await net('radio')
  await pointing('[data-net=hold]')
  await page.locator('[data-hint=stop]').tap()
  console.log('Scene transitions, silence while hidden, first and repeated walkie-talkie lesson OK')
  await tap('micTest')
  await info('✓')
  await page.waitForTimeout(380)
  assert.equal(await page.evaluate(() => window.framesSent), 0)
  await close()
  await stopped()
  await tap('friends', '#dock')
  await net('leave')
  await close()
  assert.equal(await page.evaluate(() => window.legacyCount), 0, 'expected the standard worklet first')
  console.log('Private test in a connected room, no transmitted microphone frames, all tracks ended')
  if (await page.evaluate(() => !!AudioContext.prototype.createScriptProcessor)) {
    await page.evaluate(() =>
      Object.defineProperty(window, 'AudioWorkletNode', { value: undefined, configurable: true }),
    )
    await settings('sound')
    await tap('micTest')
    await info('✓')
    await signal('music', false)
    await info('Есть сигнал')
    await stopped()
    await signal('music')
    assert.equal(await page.evaluate(() => window.legacyCount), 1)
    console.log('No worklet, signal on the compatibility path, automatic shutoff and music return OK')
  }
  assert.deepEqual(errors, [])
} catch (error) {
  console.error(errors, await read().catch(() => {}), await page.locator('.micInfo').allTextContents())
  await page.screenshot({ path: name + '-failure.png' }).catch(() => {})
  throw error
} finally {
  await browser.close()
}
