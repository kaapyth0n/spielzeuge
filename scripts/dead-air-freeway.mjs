import { raceReplay } from './dead-air-races.mjs'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const replay = await raceReplay('drive', { count: 1, power: 0, hero: 0, level: 0, seed: 899031 })
const app = process.env.BASE_URL
  ? null
  : await createServer({
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await app?.listen()
const url = process.env.BASE_URL || app.resolvedUrls.local[0]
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
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const errors = []
async function run(lang, width, height, n, flat) {
  if (process.env.LANG_TEST && process.env.LANG_TEST !== lang) return
  const touch = width < 1000
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch })
  page.setDefaultTimeout(7500)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error' && e.text().includes('Shader Error')) errors.push(e.text())
  })
  const button = (act) => page.locator('[data-action="' + act + '"]').first()
  const click = (act) => (touch ? button(act).tap() : button(act).click())
  const snap = async (label) => {
    if (shots) await page.screenshot({ path: shots + '/' + lang + '-' + n + '-' + label + '.jpg', quality: 94 })
  }
  const tick = async (ticks) => page.evaluate((t) => window.advanceBy(t), ticks)
  const layer = () => page.locator('#game').getAttribute('data-layer')
  try {
    await page.addInitScript((flat) => {
      localStorage.setItem('dead-air.mute', '1')
      localStorage.setItem('dead-air.cuts', 'off') // Replay input starts on an exact simulation tick.
      const queue = []
      let now = 0
      window.requestAnimationFrame = (cb) => queue.push(cb)
      window.advanceBy = (ticks) => {
        while (ticks > 0) {
          const step = Math.min(ticks, 7)
          ticks -= step
          now += (step * 1000) / 60 + 0.00001
          for (const cb of queue.splice(0)) cb(now)
        }
      }
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (mode, ...args) {
        if (flat && mode.includes('webgl')) return null
        const ctx = get.call(this, mode, ...args)
        if (mode === 'webgl2') window.lastGL = ctx
        return ctx
      }
    }, flat)
    await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
    await page.locator('.menu').waitFor()
    await click('arcade')
    if (n === 1) {
      // A new driver starts on the open track. Select the fixed club course.
      await click('course')
    } else await click('count' + n)
    await tick(8)
    await page.evaluate(() => document.fonts.ready)
    if (!flat)
      await page
        .waitForResponse((r) => r.url().includes('race-view') && r.status() === 200, { timeout: 350 })
        .catch(() => {})
    await tick(16)
    await snap('arcade')
    await click('launch')
    const bounds = await page.locator('#game').boundingBox()
    assert.ok(bounds.width >= 300 && bounds.height > 155, 'Small playfield ' + JSON.stringify(bounds))
    for (let i = 0; !flat && (await layer()) !== 'webgl' && i < 32; i++) {
      await page.waitForTimeout(70)
      await tick(1)
    }
    assert.equal(await layer(), flat ? 'canvas' : 'webgl')
    await snap('grid')
    if (touch) {
      // Auto-throttle leaves steering, brake and two action buttons.
      const buttons = await page.locator('.pad button:visible').evaluateAll((buttons) =>
        buttons.map((b) => Number(b.dataset.bit)).sort((a, b) => a - b)
      )
      assert.deepEqual(buttons, n === 1 ? [1, 2, 8, 16, 32] : [1, 2, 8, 16, 32, 64])
      assert.equal(await page.locator('.pad .crew-bell [data-bit="64"]:visible').count(), n === 1 ? 0 : 1)
      await page.locator('[data-bit="16"]').tap()
    }
    await click('pause')
    await snap('pause')
    await click('pause')
    await tick(120)
    await snap('start')
    if (lang === 'ru' && n === 1) {
      // Start the club time trial with a new countdown and a known pilot.
      await click('pause')
      await click('exit')
      await click('launch')
      await tick(120)
      const race = async (limit) =>
        page.evaluate(
          ([limit, inputs]) => {
            const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX']
            const set = (from, to) => {
              keys.forEach((code, index) => {
                const bit = 1 << index
                if ((to ^ from) & bit)
                  window.dispatchEvent(new KeyboardEvent(to & bit ? 'keydown' : 'keyup', { code, bubbles: true }))
              })
            }
            let prior = 0,
              i = 0
            while (i < limit && document.querySelector('#game')) {
              const next = inputs[i] || 0
              set(prior, next)
              prior = next
              let take = 1
              while (take < 7 && i + take < limit && (inputs[i + take] || 0) === next) take++
              window.advanceBy(take)
              i += take
            }
            set(prior, 0)
            return i
          },
          [limit, replay]
        )
      assert.equal(await race(replay.length), replay.length)
      await page.locator('.stopwatch').waitFor()
      const clock = await page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.sunset.3')).time)
      assert.equal(Math.ceil(clock), replay.length - 132)
      const now = await page.locator('.stopwatch').innerText()
      const stamps = now.match(/\d+:\d+\.\d{3}/g)
      assert.equal(stamps.length, 2)
      assert.equal(stamps[0], stamps[1])
      await snap('result')
      const tape = await page.evaluate(() => localStorage.getItem('dead-air.tape.1'))
      await click('reel')
      await tick(66)
      await tick(2)
      assert.equal(await page.locator('#vhs').getAttribute('data-layer'), 'webgl')
      await snap('replay')
      await click('rate')
      await click('forward')
      await click('driver')
      await click('shot')
      await snap('aerial')
      await click('shot')
      await snap('front')
      await click('shot')
      await click('rewind')
      await click('take')
      await tick(50)
      await click('take')
      await page.locator('#vhs-seek').evaluate((range) => {
        range.value = '1012'
        range.dispatchEvent(new Event('input', { bubbles: true }))
      })
      await tick(1)
      assert.equal(await page.locator('#vhs-seek').inputValue(), '1012')
      const wait = page.waitForEvent('download')
      await click('still')
      const file = await wait
      assert.equal(file.suggestedFilename(), 'DEAD-AIR-89.9-P2-1012.png')
      if (shots) await file.saveAs(shots + '/replay.png')
      await click('eject')
      await page.locator('.stopwatch').waitFor()
      assert.equal(await page.evaluate(() => localStorage.getItem('dead-air.tape.1')), tape)
      await page.reload()
      await click('arcade')
      assert.match(await button('course').innerText(), /0:\d\d\.\d{3}/)
      await click('launch')
      for (let i = 0; i < 32 && (await layer()) !== 'webgl'; i++) {
        await page.waitForTimeout(40)
        await tick(1)
      }
      await tick(120)
      await tick(228)
      await snap('ghost')
      assert.equal(await layer(), 'webgl')
    }
    if (!flat && lang === 'de' && process.env.ENGINE !== 'webkit') {
      await page.evaluate(() => {
        window.ext = window.lastGL.getExtension('WEBGL_lose_context')
        window.ext.loseContext()
      })
      await tick(4)
      assert.equal(await layer(), 'canvas')
      await snap('fallback')
      await page.waitForTimeout(150)
      await page.evaluate(() => window.ext.restoreContext())
      await page.waitForFunction(() => !window.lastGL.isContextLost(), undefined, { polling: 100 })
      await tick(5)
      assert.equal(await layer(), 'webgl')
    }
    assert.deepEqual(errors, [])
    console.log(
      lang,
      width,
      n + 'P',
      await layer(),
      'arcade, countdown, pause, controls' +
        (lang === 'ru' && n === 1 ? ', club record, four camera angles, photo, unmodified progress and ghost' : '') +
        ' passed'
    )
  } catch (e) {
    await snap('error')
    throw e
  } finally {
    await page.close()
  }
}
try {
  await run('de', 390, 844, 1, false)
  await run('en', 844, 390, 2, true)
  await run('ru', 1366, 800, 3, false)
  await run('ru', 1366, 800, 1, false)
} finally {
  await browser.close()
  await app?.close()
}
