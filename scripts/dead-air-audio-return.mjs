// The browser produces real samples. Inject only the permission failures and
// interrupted clock that the desktop WebKit port cannot cause on demand.
import { audioProbe } from './dead-air-audio-probe.mjs'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/dead-air/audio-return-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await server?.listen()
const url = process.env.BASE_URL || server.resolvedUrls.local[0]
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const errors = []
async function run(lang, mode) {
  const page = await browser.newPage({
    viewport: mode === 'music' ? { width: 1180, height: 820 } : { width: 820, height: 1180 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(process.env.BASE_URL ? 18000 : 9000)
  await page.addInitScript(audioProbe)
  await page.addInitScript((mode) => {
    localStorage.setItem('dead-air.mute', '0')
    const music = mode === 'music'
    localStorage.setItem(
      'dead-air.mix.1',
      JSON.stringify({ levels: { score: music ? 80 : 0, effects: 0, speech: music ? 0 : 100 } })
    )
    window.hide = (hidden) => {
      Object.defineProperty(document, 'hidden', { value: hidden, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    }
    const play = HTMLMediaElement.prototype.play
    window.players = []
    window.rejectCount = 0
    window.policy = 'allow'
    HTMLMediaElement.prototype.play = function (...args) {
      if (this instanceof HTMLAudioElement) {
        if (!players.includes(this)) {
          players.push(this)
          this.addEventListener(
            'playing',
            (e) => {
              if (policy === 'first') e.stopImmediatePropagation()
            },
            true
          )
        }
        if (policy === 'block' || (policy === 'first' && this !== players[0])) {
          rejectCount++
          return Promise.reject(new DOMException('Gesture required', 'NotAllowedError'))
        }
      }
      return play.apply(this, args)
    }
    window.live = () => players.filter((el) => el.getAttribute('src') && !el.paused && !el.seeking)
    window.ctx = () => monitors.at(-1)?.context
  }, mode)
  const tap = (act, key = 'action') =>
    page
      .locator('[data-' + key + '="' + act + '"]:visible')
      .first()
      .tap()
  const track = async (id) => {
    const time = await page.evaluate(() => ctx()?.currentTime ?? 0)
    await page.waitForFunction(
      ([id, time]) =>
        ctx()?.currentTime > time + 0.15 &&
        live().length === 1 &&
        live()[0].src.endsWith('/' + id + '.mp3') &&
        live()[0].currentTime > 0.1 &&
        peak() > 0.0007,
      [id, time],
      { polling: 30 }
    )
    console.log(engine, lang, id, 'clock and output', await page.evaluate(() => [live()[0].currentTime, peak()]))
  }
  const speaking = async (id, count) => {
    await page.waitForFunction(
      ([path, n]) => {
        const takes = recordings.filter((r) => r.path === path)
        const last = takes.at(-1)
        return takes.length >= n && !last.ended && !last.stopped && !last.disconnected && peak() > 0.002
      },
      ['/dead-air/voices/' + lang + '/' + id + '.mp3', count],
      { polling: 25 }
    )
  }
  const hide = async () => {
    await page.evaluate(() => hide(true))
    await page.waitForFunction(() => !live().length && ctx().state !== 'running' && !peak())
  }
  const show = () => page.evaluate(() => hide(false))
  try {
    await page.goto(new URL('/dead-air/?lang=' + lang, url).href, { waitUntil: 'domcontentloaded' })
    await page.locator('[data-action=story]').waitFor()
    assert.equal(await page.evaluate(() => monitors.length), 0)
    if (mode === 'music') {
      await tap('radio')
      await track('salt')
      // On Safari a second element may be blocked even though the first
      // can switch records. The stream must survive this rejection.
      await page.evaluate(() => (window.policy = 'first'))
      await tap('platform', 'pick')
      await track('platform')
      assert.equal(await page.evaluate(() => live()[0] === players[0]), true)
      await page.evaluate(() => (window.policy = 'allow'))
      await tap('stop')
      const when = await page.evaluate(() => live()[0].currentTime)
      await hide()
      await show()
      await track('platform')
      assert.equal(await page.evaluate(() => monitors.length), 1)
      assert.ok((await page.evaluate(() => live()[0].currentTime)) > when)
      // The audio thread may finish suspending after a quick tab switch.
      await page.evaluate(async () => {
        const c = ctx()
        const suspend = c.suspend.bind(c)
        c.suspend = () => {
          delete c.suspend
          return new Promise((resolve) => setTimeout(resolve, 80)).then(suspend)
        }
        hide(true)
        hide(false)
        await new Promise((resolve) => setTimeout(resolve, 180))
      })
      await track('platform')
      // Emulate WebKit's interrupted state with an actual suspended context.
      await page.evaluate(async () => {
        const c = ctx()
        const resume = c.resume.bind(c)
        Object.defineProperty(c, 'state', { configurable: true, value: 'interrupted' })
        c.resume = () => {
          delete c.state
          delete c.resume
          return resume()
        }
        live()[0].pause()
        await c.suspend()
        c.dispatchEvent(new Event('statechange'))
      })
      await track('platform')
      // WebKit can also report running after a focus change while the
      // rendering clock is actually stopped (WebKit issue 263627).
      await page.evaluate(async () => {
        const c = ctx()
        Object.defineProperty(c, 'state', { configurable: true, value: 'running' })
        await c.suspend()
        const suspend = c.suspend.bind(c)
        c.suspend = () => {
          delete c.state
          delete c.suspend
          window.restarted = true
          return suspend()
        }
        window.dispatchEvent(new Event('focus'))
      })
      await page.waitForFunction(() => window.restarted && ctx().state === 'running')
      await track('platform')
      // A hard autoplay rejection should yield a procedural score. A tap
      // outside a control must restore the selected streaming recording.
      await page.evaluate(() => (window.policy = 'block'))
      await tap('radio')
      await tap('redline', 'pick')
      await page.waitForTimeout(300)
      await page.waitForFunction(() => !live().length && peak() > 0.001)
      await page.evaluate(() => (window.policy = 'allow'))
      await page.touchscreen.tap(6, 6)
      await track('redline')
      await tap('mute')
      await page.waitForFunction(() => !live().length && ctx().state === 'closed')
      await show()
      await page.touchscreen.tap(6, 6)
      await page.waitForTimeout(300)
      assert.deepEqual(await page.evaluate(() => [localStorage.getItem('dead-air.mute'), live().length, peak()]), [
        '1',
        0,
        0,
      ])
      await tap('mute')
      await track('redline')
    } else {
      const first = mode === 'opening' || mode === 'locked'
      if (!first) await tap('arcade')
      await tap(first ? 'prologue' : 'launch')
      const id = first ? 'ticket' : 'in-drive'
      await speaking(id, 1)
      await hide()
      if (first) {
        // A slow wake should not replace a ready performance with system
        // speech. A long block must still recover without a mute cycle.
        await page.evaluate(() => {
          ctx().resume = () => Promise.reject(new DOMException('Gesture required', 'NotAllowedError'))
        })
      }
      await show()
      if (first) {
        await page.waitForTimeout(850)
        assert.equal(await page.evaluate(() => peak()), 0)
        assert.deepEqual(await page.evaluate(() => window.nativeLines), [])
        if (mode === 'locked') await page.waitForTimeout(1200)
        await page.evaluate(() => delete ctx().resume)
        await page.touchscreen.tap(6, 6)
      }
      await speaking(id, 2)
      if (mode !== 'locked') assert.deepEqual(await page.evaluate(() => window.nativeLines), [])
      const key = first ? 'action' : 'cut'
      await tap('mute', key)
      await page.waitForFunction(() => !peak())
      await tap('mute', key)
      await speaking(id, 3)
      console.log(engine, lang, id, 'recorded dialogue at output on entry, return, unmute')
    }
    assert.deepEqual(errors, [])
  } catch (e) {
    console.error(
      await page.evaluate(() => ({
        state: window.ctx?.()?.state,
        rejected: window.rejectCount,
        streams: window.players?.map((a) => [a.getAttribute('src'), a.paused, a.currentTime]),
        peak: window.peak?.(),
        voices: window.recordings?.map((r) => r.path),
        failures: window.nativeLines,
      }))
    )
    throw e
  } finally {
    await page.close()
  }
}
try {
  await run('ru', 'music')
  await run('de', 'opening')
  await run('ru', 'locked')
  await run('en', 'cut')
} finally {
  await browser.close()
  await server?.close()
}
