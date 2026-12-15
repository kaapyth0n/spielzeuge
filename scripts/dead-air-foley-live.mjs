// Gesture-unlocked smoke test of the actual master + streaming player.
// Probe our tab's Web Audio graph only, immediately before its destination.
// The diagnostic sink is silent. No microphone or system volume changes.
import { createServer } from 'vite'
import { chromium, webkit } from 'playwright-core'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const apple = process.env.ENGINE === 'webkit'
const app = await createServer({
  configFile: false,
  cacheDir: 'tmp/foley/live-vite-' + (apple ? 'wk' : 'ch'),
  logLevel: 'error',
  server: { host: '127.0.0.1', port: apple ? 17946 : 17945, open: false, hmr: false, watch: null },
})
await app.listen()
const browser = apple
  ? await webkit.launch()
  : await chromium.launch(
      process.env.CHROMIUM_PATH
        ? { executablePath: process.env.CHROMIUM_PATH }
        : existsSync(chromium.executablePath())
        ? {}
        : { channel: 'chrome' }
    )
const problems = [],
  requests = []
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 720 }, hasTouch: true, isMobile: true })
  page.setDefaultTimeout(7500)
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('request', (req) => {
    if (req.url().includes('/foley/')) requests.push(new URL(req.url()).pathname)
  })
  await page.route('**/*', (r) => {
    const url = new URL(r.request().url())
    if (url.hostname !== '127.0.0.1') return r.abort()
    if (url.pathname === '/test')
      return r.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><button style="margin:36px;padding:24px">Play</button>',
      })
    return r.continue()
  })
  await page.goto(app.resolvedUrls.local[0] + 'test')
  await page.evaluate(async () => {
    const { Synth } = await import('/src/dead-air/synth.ts')
    const original = AudioNode.prototype.connect
    let final
    AudioNode.prototype.connect = function (dest, ...rest) {
      if (dest === this.context.destination) {
        const silent = this.context.createGain()
        silent.gain.value = 0
        if (!final) {
          final = this.context.createAnalyser()
          final.fftSize = 2048
          original.call(this, final)
          original.call(final, silent)
        } else original.call(this, silent)
        original.call(silent, dest)
        return dest
      }
      return original.call(this, dest, ...rest)
    }
    const api = new Synth()
    let foley
    const values = new Float32Array(2048)
    function peak(node) {
      node.getFloatTimeDomainData(values)
      let x = 0
      for (const sample of values) x = Math.max(x, Math.abs(sample))
      return x
    }
    document.querySelector('button').onclick = () => {
      final = undefined
      api.start()
      api.music('night')
    }
    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
    window.sound = api
    window.probe = async (keys, spacing = 57) => {
      const src = api.output
      if (!foley || src.context !== foley.context) {
        foley = src.context.createAnalyser()
        foley.fftSize = 2048
        src.connect(foley).connect(src.context.destination)
      }
      let fx = 0,
        out = 0,
        score = 0,
        seconds = 0
      const seen = api.read()
      for (const key of keys) {
        if (key) api.fx(key)
        const n = Math.max(1, Math.floor(spacing / 9))
        for (let i = 0; i < n; i++) {
          await delay(spacing / n)
          fx = Math.max(fx, peak(foley))
          out = Math.max(out, peak(final))
        }
      }
      const meter = api.read()
      score = Math.max(...(meter.bands || []))
      seconds = meter.current - seen.current
      return { fx, out, score, seconds, track: meter.playing, levels: meter.levels, rate: foley.context.sampleRate }
    }
  })
  await page.locator('button').tap()
  await page.waitForFunction(() => window.sound.output)
  const actions = async (keys, spacing = 57) =>
    page.evaluate(([keys, spacing]) => window.probe(keys, spacing), [keys, spacing])
  const loaded = (track) =>
    page.waitForFunction(
      (track) => {
        const state = window.sound.read()
        return state.playing === track && !state.loading && state.current > 0 && state.bands?.some((x) => x > 0)
      },
      track,
      { timeout: 8500 }
    )
  for (const [scene, track] of [
    ['night', 'platform'],
    ['cruise', 'salt'],
    ['battle', 'redline'],
  ]) {
    await page.evaluate((scene) => window.sound.music(scene), scene)
    await loaded(track)
    await page.waitForTimeout(470)
    const nav = await actions(Array(16).fill('select'))
    console.log(scene, JSON.stringify(nav))
    assert(nav.fx > 0.0001 && nav.fx < 0.17, 'navigation peak')
    assert(nav.out > 0.004 && nav.out < 0.98 && nav.seconds > 0.1, scene + ' master')
    const mix = await actions(
      ['hit', 'shot', 'heavy', 'clang', 'shot', 'jump', 'boost', 'boom', 'coin', 'sling', 'rush', 'snap'],
      96
    )
    console.log(scene, 'pressure', JSON.stringify(mix))
    assert(mix.out > 0.02 && mix.out < 0.98)
    assert(mix.fx > nav.fx * 2.5 && mix.score > 0.01)
  }
  await page.evaluate(() => window.sound.volume('effects', 0))
  await page.waitForTimeout(460)
  const muted = await actions(['heavy', 'hit', 'boom', 'coin'], 125)
  console.log('effects at zero', JSON.stringify(muted))
  assert(muted.fx < 0.00005 && muted.out > 0.004, 'independent effects mute')
  await page.evaluate(() => window.sound.stop())
  assert(await page.evaluate(() => !window.sound.output && window.sound.read().muted))
  await page.locator('button').tap()
  await page.waitForFunction(() => window.sound.output)
  const silent = await actions(['heavy', 'coin', 'select'], 91)
  assert(silent.fx < 0.00005, 'mute after reopening the audio context')
  await page.evaluate(() => {
    window.sound.volume('effects', 100)
    window.sound.volume('score', 0)
  })
  await page.waitForTimeout(700)
  const clean = await actions(['heavy', 'select', 'jump'], 115)
  assert(clean.fx > 0.08 && clean.out > 0.01)
  // A steady reference on the effects input isolates the radio envelope
  // from the changing level of a one-shot. Measure at the master output.
  await page.evaluate(() => {
    const port = window.sound.output
    const sine = port.context.createOscillator()
    const level = port.context.createGain()
    level.gain.value = 0.1
    sine.connect(level).connect(port)
    sine.start()
    window.reference = sine
  })
  const signal = async () => (await actions([null], 120)).out
  await page.waitForTimeout(725)
  const normal = await signal()
  await page.evaluate(() => window.sound.narration(true, true))
  await page.waitForTimeout(345)
  const ducked = await signal()
  await page.evaluate(() => window.sound.narration(false))
  await page.waitForTimeout(850)
  const restored = await signal()
  console.log('convoy effects at output', { normal, ducked, restored })
  assert(normal > 0.01 && Math.abs(ducked / normal - 0.59) < 0.04, 'radio ducking')
  assert(Math.abs(restored / normal - 1) < 0.04, 'effects restored after speech')
  await page.evaluate(() => window.reference.stop())
  await page.evaluate(() => window.sound.stop())
  for (const src of ['aftertouch.mp3', 'console-keys.wav']) {
    assert.equal(requests.filter((path) => path.endsWith(src)).length, 1, src + ' should be reused after reopening')
  }
  assert.deepEqual(problems, [])
  console.log(
    apple ? 'WebKit' : 'Chromium',
    'touch start, streaming, three scenes, effect mute, stop, restart and cache passed'
  )
} finally {
  await browser.close()
  await app.close()
}
