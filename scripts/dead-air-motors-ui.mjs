import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const app = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/dead-air/motors-' + (process.env.ENGINE || 'chrome'),
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await app?.listen()
const url = process.env.BASE_URL ?? app.resolvedUrls.local[0]
const browser =
  process.env.ENGINE === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const errors = []
async function run(lang, mode, width, height, count) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 900, hasTouch: true })
  const button = (act) =>
    page
      .locator('[data-action="' + act + '"]:visible')
      .first()
      .tap()
  page.on('pageerror', (e) => errors.push(String(e)))
  page.setDefaultTimeout(9000)
  try {
    // Inspect only the running 16 kHz vehicle/air buffers. Deck and one-shot
    // effects are free to continue on their own buses.
    await page.addInitScript(() => {
      Object.defineProperty(window, 'speechSynthesis', { value: undefined })
      localStorage.setItem('dead-air.mute', '0')
      const canvas = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (name, ...args) {
        return name.includes('webgl') ? null : canvas.call(this, name, ...args)
      }
      const sources = new Set()
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.loop && this.buffer?.sampleRate === 16000 && [95849, 48000].includes(this.buffer.length)) {
          sources.add(this)
          this.addEventListener('ended', () => sources.delete(this), { once: true })
        }
        return start.apply(this, args)
      }
      window.activeMotors = () => [...sources].filter((s) => s.context.state === 'running').length
    })
    await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
    const active = async (n) => {
      await page.waitForFunction((n) => window.activeMotors() === n, n)
      await page.waitForTimeout(140)
      assert.equal(await page.evaluate(() => window.activeMotors()), n, mode + ' stable audio source count')
    }
    if (mode === 'city') {
      await button('world')
      await active(4)
      await page.locator('[data-port=map]:visible').first().tap()
      await active(0)
      await page.keyboard.press('KeyM')
      await active(4)
      await button('mute')
      await active(0)
      await button('mute')
      await active(4)
      console.log(mode, lang, width, height, 'ambient loops / map / mute / resume ok')
      return
    }
    await button('arcade')
    await button('count' + count)
    await button('mode' + { side: 2, drive: 0, top: 5 }[mode])
    if (count > 1) await button('relay')
    await active(0)
    await button('launch')
    await active(3)
    await button('pause')
    await active(0)
    await button('lang')
    assert.notEqual(await page.locator('html').getAttribute('lang'), lang)
    await active(0)
    await button('pause')
    await active(3)
    await button('mute')
    await active(0)
    assert.equal(await page.evaluate(() => localStorage.getItem('dead-air.mute')), '1')
    await button('mute')
    await active(3)
    await button('back')
    await button('exit')
    await active(0)
    console.log(mode, lang, count, width, height, 'one listener, mute / resume / pause / exit ok')
  } catch (e) {
    console.log(
      'state',
      mode,
      await page
        .evaluate(() => ({ motors: window.activeMotors?.(), screen: document.body.innerText.slice(0, 250) }))
        .catch(() => null)
    )
    throw e
  } finally {
    await page.close()
  }
}
try {
  await run('ru', 'city', 390, 844, 1)
  await run('ru', 'drive', 844, 390, 1)
  await run('en', 'top', 390, 844, 2)
  await run('de', 'side', 1024, 728, 3)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await app?.close()
}
