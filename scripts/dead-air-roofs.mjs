import { lineReplay } from './dead-air-cable.mjs'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import { chromium, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
const server = process.env.BASE_URL
  ? undefined
  : await createServer({
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await server?.listen()
const url = process.env.BASE_URL || server.resolvedUrls.local[0]
const browser =
  process.env.ENGINE === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(
        process.env.CHROMIUM_PATH
          ? { executablePath: process.env.CHROMIUM_PATH }
          : existsSync(chromium.executablePath())
          ? {}
          : { channel: 'chrome' }
      )
const seed = 982,
  run = lineReplay(seed, 4, 0.18, false, true)
assert.ok(run.won && run.links === 9 && run.express)
const out = process.env.SHOTS
if (out) await mkdir(out, { recursive: true })
async function play(lang, width, height) {
  if (process.env.LANG_TEST && process.env.LANG_TEST !== lang) return
  const touch = width < 1000
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch })
  page.setDefaultTimeout(7500)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const press = (id) =>
    page
      .locator('[data-action="' + id + '"]')
      .first()
      [touch ? 'tap' : 'click']()
  const shot = async (label) => {
    if (out) await page.screenshot({ path: out + '/' + lang + '-' + label + '.jpg', quality: 98 })
  }
  try {
    await page.addInitScript((seed) => {
      Math.random = () => (seed + 0.5) / 1e8
      localStorage.setItem('dead-air.mute', '1')
      localStorage.setItem('dead-air.cuts', 'off') // Keep the jump inputs on their recorded ticks.
      const queue = []
      let now = 0,
        tick = -120,
        prior = 0
      window.requestAnimationFrame = (f) => queue.push(f)
      window.advanceTo = (plan, end) => {
        while (tick < end && document.querySelector('#game')) {
          const mask = plan[tick] || 0
          const codes = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX']
          codes.forEach((code, i) => {
            if ((mask ^ prior) & (1 << i))
              window.dispatchEvent(new KeyboardEvent(mask & (1 << i) ? 'keydown' : 'keyup', { code, bubbles: true }))
          })
          prior = mask
          let n = 1
          while (n < 6 && tick + n < end && (plan[tick + n] || 0) === mask) n++
          now += (1000 * n) / 60 + 0.00001
          tick += n
          for (const f of queue.splice(0)) f(now)
        }
      }
    }, seed)
    await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
    await press('arcade')
    await press('mode6')
    await press('launch')
    const step = (t) => page.evaluate(([r, t]) => window.advanceTo(r, t), [run.plan, t])
    if (touch) {
      for (const bit of [2, 4, 16, 32]) await page.locator('[data-bit="' + bit + '"]').tap()
      assert.equal(await page.locator('.pad .pressed').count(), 0)
    }
    await step(-10)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(330)
    for (const n of [
      10,
      run.shots[0] - 5,
      run.shots[1] - 1,
      run.shots[2],
      run.shots[3] - 8,
      run.shots[6] - 4,
      run.shots[8] - 5,
    ]) {
      await step(n)
      await shot(String(n))
    }
    await step(run.plan.length + 3)
    await shot('results')
    assert.equal(await page.locator('#shell').getAttribute('data-screen'), 'result')
    assert.equal(Number(await page.locator('.score b').textContent()), run.scores[0])
    assert.equal(await page.locator('.score small').textContent(), run.highlights[0][lang])
    assert.ok(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth + 1 &&
          document.querySelector('.score').scrollWidth <= document.querySelector('.score').clientWidth + 2
      )
    )
    assert.deepEqual(errors, [])
    console.log(lang, width, 'taps', touch, '09/09, beat 07, score and translations match', run.scores[0])
  } catch (e) {
    await shot('failed')
    throw e
  } finally {
    await page.close()
  }
}
try {
  await play('ru', 1366, 800)
  await play('de', 390, 844)
  await play('en', 844, 390)
} finally {
  await browser.close()
  await server?.close()
}
