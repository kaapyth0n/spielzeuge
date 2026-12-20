import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { runAudio, hearRun } from './dead-air-run-audio.mjs'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/vite-canal-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })

async function check(base, lang, width, height) {
  const mobile = width < 1000
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile })
  const errors = []
  page.setDefaultTimeout(20000)
  page.on('pageerror', (err) => errors.push(err.message))
  const press = async (action) => {
    const button = page.locator('[data-action=' + action + ']:visible').first()
    return mobile ? button.tap() : button.click()
  }
  const shot = async (label) => {
    if (process.env.SHOTS)
      await page.screenshot({ path: process.env.SHOTS + '/' + engine + '-' + lang + '-canal-' + label + '.png' })
  }
  const tick = (n) => page.evaluate((n) => window.advance(n), n)
  try {
    await runAudio(page)
    await page.addInitScript(() => {
      localStorage.setItem('dead-air.cuts', 'off')
      const queue = []
      let t = 0
      window.requestAnimationFrame = (f) => queue.push(f)
      window.advance = (n) => {
        while (n > 0) {
          const step = Math.min(n, 6)
          n -= step
          t += (step * 1000) / 60 + 1e-6
          for (const f of queue.splice(0)) f(t)
        }
      }
      window.words = []
      const print = CanvasRenderingContext2D.prototype.fillText
      CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
        if (this.canvas.id === 'game') window.words.push(text)
        print.call(this, text, ...args)
      }
    })
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await press('arcade')
    await press('mode5')
    await page.evaluate(() => document.fonts.ready)
    await press('launch')
    await page.locator('#game').waitFor()
    await tick(8)
    await hearRun(page, lang, { id: 'canal-start' })
    await shot('start')
    const pad = page.locator('.canal-pad')
    assert.equal(await pad.locator('button').count(), 4, 'only active controls')
    assert.match(await pad.getAttribute('data-steer'), /^[12]$/)
    assert.equal(await pad.isVisible(), mobile)
    const start = (await page.evaluate(() => window.words)).join(' ')
    assert.match(start, { ru: /сам даёт газ/, de: /selbst Gas/, en: /on its own/ }[lang])
    assert(start.includes((mobile ? 'A' : 'Z') + ' · '))
    if (mobile) {
      const bad = await pad.locator('button').evaluateAll((nodes) =>
        nodes.some((b) => {
          const { x, y, width, height } = b.getBoundingClientRect()
          return (
            x < 0 ||
            y < 0 ||
            x + width > innerWidth ||
            y + height > innerHeight ||
            document.elementFromPoint(x + width / 2, y + height / 2) !== b
          )
        })
      )
      assert.equal(bad, false, 'touch controls must be reachable')
    }
    await tick(166)
    await shot('guide')
    await page.keyboard.down('ArrowLeft')
    await tick(108)
    const badTurn = (await page.evaluate(() => window.words)).join(' ')
    assert.match(badTurn, { ru: /Рули от стены/, de: /Weg vom Ufer/, en: /away from the bank/ }[lang])
    await shot('bank')
    await page.waitForFunction(
      () => window.recordings.some((r) => r.path.endsWith('/canal-start.mp3') && r.ended && !r.stopped),
      null,
      { polling: 35 }
    )
    if (lang === 'ru') {
      await tick(5600)
      const advice = page.locator('.race-tip')
      await advice.waitFor()
      assert.match(await advice.innerText(), /берега/)
      await shot('result')
    }
    assert.deepEqual(errors, [])
    console.log(engine, lang, width, height, 'canal start voice, cues, steering and bank recovery passed')
  } finally {
    await page.close()
  }
}
try {
  await server?.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  await check(base, 'ru', 1280, 800)
  await check(base, 'de', 390, 844)
  await check(base, 'en', 844, 390)
} finally {
  await browser.close()
  await server?.close()
}
