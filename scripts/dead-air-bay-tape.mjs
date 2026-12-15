import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/bay-tape-' + engine,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, watch: null, hmr: false },
})
let browser
try {
  await server.listen()
  browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await page.route('**/listen', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }))
  await page.goto(server.resolvedUrls.local[0] + 'listen')
  const data = await page.evaluate(async () => {
    const { playBayTape, playTapePair, tapePasses, tapeEnd } = await import('/src/dead-air/bay-tape.ts')
    const { Synth } = await import('/src/dead-air/synth.ts')
    const rate = 24000
    const rms = (x, start = 0, span = 7) => {
      const y = x.subarray(Math.round(start * rate), Math.round((start + span) * rate))
      return Math.sqrt(y.reduce((sum, v) => sum + v * v, 0) / y.length)
    }
    const peak = (x) => x.reduce((p, v) => Math.max(p, Math.abs(v)), 0)
    async function render(mode, offset = 0) {
      const ctx = new OfflineAudioContext(2, rate * 6.35, rate)
      let out = ctx.destination
      if (['mix', 'music', 'mute'].includes(mode)) {
        // Run the actual score, effects and limiter graph. Keep unrelated
        // Foley preloads out of this deterministic offline render.
        const Native = window.AudioContext
        window.AudioContext = function () {
          return ctx
        }
        Object.defineProperty(ctx, 'state', { value: 'running', configurable: true })
        Object.defineProperty(ctx, 'decodeAudioData', { value: undefined })
        localStorage.setItem('dead-air.mix.1', JSON.stringify({ levels: { effects: mode === 'mute' ? 0 : 100 } }))
        try {
          const sound = new Synth()
          sound.start()
          if (!sound.output) throw Error('Mixer did not start')
          out = sound.output
          if (mode === 'music') {
            const score = ctx.createOscillator()
            const volume = ctx.createGain()
            volume.gain.value = 0.05
            score.connect(volume).connect(sound.musicOutput)
            score.start()
            sound.duck(tapeEnd)
          }
        } finally {
          delete ctx.state
          window.AudioContext = Native
        }
      }
      const stop = mode === 'dry' ? playTapePair(out, offset) : playBayTape(out, offset)
      if (mode === 'cancel') {
        Object.defineProperty(ctx, 'currentTime', { configurable: true, value: 0.864 })
        stop()
        stop()
        delete ctx.currentTime
      }
      const audio = await ctx.startRendering()
      return [audio.getChannelData(0), audio.getChannelData(1)]
    }
    playBayTape(undefined)()
    playTapePair(undefined)()
    const full = await render('full')
    const pair = await render('dry')
    const alignments = []
    for (const offset of [-0.5, -0.1, 0, 0.3, 0.5]) {
      const [l, r] = (await render('dry', offset)).map((ch) => ch.findIndex((v) => Math.abs(v) > 0.02))
      alignments.push((r - l) / rate)
    }
    const skip = await render('seek', 2.47)
    const cancelled = await render('cancel')
    const mix = await render('mix')
    const score = (await render('music'))[0].map((v, i) => v - mix[0][i])
    const times = tapePasses.flat()
    const levels = (t) => full.map((x) => rms(x, t, 0.113))
    return {
      times,
      alignments,
      at: times.map((t) =>
        Math.min(...full.map((x) => x.findIndex((v, i) => i >= (t - 0.042) * rate && Math.abs(v) > 0.051) / rate))
      ),
      taps: times.map(levels),
      early: levels(3.843),
      motor: levels(1.18),
      reverse: levels(2.075),
      dry: [0, 0.5].map((t) => rms(pair[0], t, 0.12)),
      gaps: [0.42, 0.94].map((t) => rms(pair[0], t, 0.064)),
      seek: full.map((x, k) =>
        rms(
          x.subarray(Math.round(rate * 2.47)).map((v, i) => v - skip[k][i]),
          0.026
        )
      ),
      stop: cancelled.map((x) => rms(x, 1.1)),
      mute: (await render('mute')).map(peak),
      end: full.map((x) => rms(x, tapeEnd + 0.01)),
      peak: mix.map(peak),
      duck: rms(score, 0.24, 4.6) / rms(score, 5.98, 0.3),
    }
  })
  console.log(engine, data)
  assert.deepEqual(data.alignments, [-0.5, -0.1, 0, 0.3, 0.5])
  assert.deepEqual(data.times, [0.3, 0.8, 1.503, 2.64, 3.14, 4.303])
  assert(data.times.every((t, i) => Math.abs(t - data.at[i]) < 0.012))
  assert([0, 1, 3, 4].every((i) => data.taps[i][1] > 1.42 * data.taps[i][0]))
  assert([2, 5].every((i) => data.taps[i][0] > 1.65 * data.taps[i][1]))
  assert(data.taps[5][0] > data.early[0] * 9)
  assert(data.motor.every((x, i) => x > 0.001 && x < 0.009 && data.reverse[i] > x * 1.65))
  assert(data.dry.every((x) => x > 0.025))
  assert(data.seek.every((x) => x < 0.00025))
  assert([...data.stop, ...data.mute, ...data.end, ...data.gaps].every((x) => x < 1e-6))
  assert(data.peak.every((x) => x > 0.05 && x < 0.3))
  assert(data.duck > 0.18 && data.duck < 0.27)
} finally {
  await browser?.close()
  await server.close()
}
