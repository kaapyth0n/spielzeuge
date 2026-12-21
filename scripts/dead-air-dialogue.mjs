// Look for a natural end at each automatic handoff. The 'ended' event also
// fires for an explicit AudioBufferSourceNode.stop(), so check both flags.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { audioProbe } from './dead-air-audio-probe.mjs'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/dead-air/dialogue-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await server?.listen()
const url = process.env.BASE_URL || server.resolvedUrls.local[0]
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })

async function run(mode, lang, width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(16500)
  page.setDefaultNavigationTimeout(40000)
  await page.addInitScript(audioProbe)
  await page.addInitScript((mode) => {
    localStorage.setItem('dead-air.mute', '0')
    localStorage.setItem('dead-air.mix.1', JSON.stringify({ levels: { effects: 0, score: 0, speech: 100 } }))
    if (mode === 'seat') {
      localStorage.setItem(
        'dead-air.port.1',
        JSON.stringify({
          clock: 80,
          visitedPort: true,
          x: 13,
          z: 39,
          target: 3,
          saved: 7,
          ending: 0,
          radio: { bus: 1, relay: 2, vera: 1 },
        })
      )
      localStorage.setItem('dead-air.cuts', 'off')
    }
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (name, ...args) {
      return name === 'webgl2' ? null : original.call(this, name, ...args)
    }
  }, mode)
  const tap = (act, key = 'action') =>
    page
      .locator('[data-' + key + '="' + act + '"]:visible')
      .first()
      .tap()
  const file = (id) => '/dead-air/voices/' + lang + '/' + id + '.mp3'
  const hear = (id) =>
    page.waitForFunction(
      (path) =>
        window.recordings.some((r) => r.path === path && !r.ended && !r.stopped && !r.disconnected) &&
        window.peak() > 0.001,
      file(id),
      { polling: 25 }
    )
  const finished = async (id) => {
    const row = await page.evaluate((path) => window.recordings.findLast((r) => r.path === path), file(id))
    assert.ok(row?.ended && !row.stopped && !row.disconnected, 'Interrupted ' + id + ': ' + JSON.stringify(row))
    console.log(engine, lang, id, row.duration.toFixed(2), 's complete')
  }
  try {
    if (mode === 'tune') {
      await page.route('**/voices/ru/tune.mp3*', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1750))
        await route.continue()
      })
    }
    if (mode === 'radio') {
      await page.route('**/voices/ru/check.mp3*', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1850))
        await route.continue()
      })
    }
    if (mode === 'fallback') await page.route('**/voices/ru/in-drive.mp3*', (route) => route.abort())
    await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
    if (mode === 'radio') {
      await tap('world')
      await hear('check')
      await hear('knock')
      await finished('check')
      await page.waitForFunction((path) => window.recordings.some((r) => r.path === path && r.ended), file('knock'))
      await finished('knock')
    } else if (mode === 'seat') {
      await tap('world')
      await page.locator('#port[data-view]').waitFor()
      await tap('interact', 'port')
      await tap('windowride')
      await hear('seat-two')
      await tap('tapglass')
      await tap('tapglass')
      await page.locator('.ride-end.replied:not(.answered)').waitFor()
      await hear('seat-far')
      await finished('seat-two')
    } else if (mode === 'tune') {
      await tap('prologue')
      await hear('ticket')
      await hear('sister')
      await finished('ticket')
      await page.locator('.fl[data-beat="hold"]').waitFor()
      await finished('sister')
      // The audio clock can cross the end of the buffer while a busy
      // renderer still has the ended callback queued. A frame should
      // not release Vera's voice before the callback arrives.
      await page.evaluate(() => {
        const start = AudioBufferSourceNode.prototype.start
        AudioBufferSourceNode.prototype.start = function (...args) {
          if (this.onended && document.querySelector('.fl[data-beat="window"]')) {
            AudioBufferSourceNode.prototype.start = start
            const finish = this.onended
            this.onended = (event) => {
              setTimeout(() => {
                window.windowSeatEnded = true
                finish.call(this, event)
              }, 900)
            }
          }
          return start.apply(this, args)
        }
      })
      await tap('flHold')
      await hear('window')
      await hear('glass')
      await finished('window')
      assert.equal(await page.evaluate(() => window.windowSeatEnded), true, 'Window seat dialogue still pending')
      await tap('flKnock')
      await tap('flKnock')
      await page.locator('.fl[data-beat="flood"]').waitFor()
      await finished('glass')
      for (let i = 0; i < 4; i++) await tap('flNext')
      await tap('flFind')
      await hear('tune')
      await hear('window')
      await finished('tune')
      await page.locator('.fl[data-beat="voice"]').waitFor()
      await finished('window')
    } else {
      await tap('arcade')
      if (mode === 'fallback')
        await page.evaluate(() => {
          // A phone may emit a speech start without its matching end.
          speechSynthesis.speak = (u) => {
            if (u.text.trim() && u.text === document.querySelector('.cut-dialogue span')?.textContent) {
              window.startOfLine = performance.now()
              u.dispatchEvent(new Event('start'))
            }
          }
        })
      await tap('launch')
      if (mode === 'fallback') {
        await page.waitForFunction(() => window.startOfLine)
        await page.locator('#shell[data-screen=play]').waitFor()
        const elapsed = await page.evaluate(() => performance.now() - window.startOfLine)
        assert.ok(elapsed > 5500, 'Missing hold for active system speech')
        console.log(engine, lang, 'no end event, released after', Math.round(elapsed), 'ms')
      } else {
        await hear('in-drive')
        // Simulate a timeline advancing while the tablet's audio clock is suspended.
        await page.evaluate(async () => {
          const ctx = window.monitors.at(-1).context
          await ctx.suspend()
          const start = ctx.currentTime
          await new Promise((resolve) => setTimeout(resolve, 1900))
          if (ctx.currentTime - start > 0.1) throw Error('Audio clock did not stop')
          await ctx.resume()
        })
        await page.locator('#shell[data-screen=play]').waitFor()
        await finished('in-drive')
      }
    }
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}
try {
  await run('radio', 'ru', 820, 1180)
  await run('tune', 'ru', 390, 844)
  await run('seat', 'en', 820, 1180)
  await run('cut', 'de', 844, 390)
  await run('fallback', 'ru', 568, 320)
} finally {
  await browser.close()
  await server?.close()
}
