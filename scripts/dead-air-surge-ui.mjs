import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
const app = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/dead-air/vite-surge-' + (process.env.ENGINE || 'chromium'),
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
async function run(lang, width, height, count, flat = false) {
  if (process.env.LANG_TEST && process.env.LANG_TEST !== lang) return
  const touch = width < 1000
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch })
  page.setDefaultTimeout(18000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.text().includes('Surge')) console.log(e.text().substring(0, 500))
    if (e.type() === 'error' && e.text().includes('Shader Error')) errors.push(e.text())
  })
  const button = (act) => page.locator('[data-action="' + act + '"]').first()
  const click = (act) => (touch ? button(act).tap() : button(act).click())
  const snap = async (label) => {
    if (shots) await page.screenshot({ path: shots + '/' + lang + '-' + count + '-' + label + '.jpg', quality: 94 })
  }
  const tick = (bits, ticks) => page.evaluate(([b, t]) => window.advanceBy(b, t), [bits, ticks])
  const layer = () => page.locator('#game').getAttribute('data-layer')
  try {
    await page.addInitScript((flat) => {
      localStorage.setItem('dead-air.mute', '1')
      localStorage.setItem('dead-air.cuts', 'off') // Count shift ticks from launch, including solo games.
      const queue = []
      let now = 0,
        previous = [0, 0, 0]
      window.requestAnimationFrame = (cb) => queue.push(cb)
      window.advanceBy = (masks, ticks) => {
        const keys = [
          ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX', 'KeyC'],
          ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyT'],
          ['KeyJ', 'KeyL', 'KeyI', 'KeyK', 'KeyO', 'KeyP', 'KeyY'],
        ]
        for (const [n, row] of keys.entries()) {
          const mask = masks[n] || 0
          row.forEach((code, i) => {
            if ((mask ^ previous[n]) & (1 << i))
              window.dispatchEvent(new KeyboardEvent(mask & (1 << i) ? 'keydown' : 'keyup', { code, bubbles: true }))
          })
          previous[n] = mask
        }
        while (ticks > 0) {
          const step = Math.min(ticks, 7)
          ticks -= step
          now += (step * 1000) / 60 + 0.00001
          for (const fn of queue.splice(0)) fn(now)
        }
      }
      if (flat) {
        const original = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name.includes('webgl') ? null : original.call(this, name, ...args)
        }
      }
    }, flat)
    await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
    await click('arcade')
    await click('count' + count)
    await click('mode8')
    await page.evaluate(() => document.fonts.ready)
    await tick([], 8)
    await click('relay')
    assert((await button('relay').innerText()).includes(String([158, 116, 91][count - 1])))
    await click('relay')
    assert((await button('relay').innerText()).includes('174'))
    await page.waitForTimeout(540)
    await tick([], 4)
    await snap('launch')
    const noSpill = async () =>
      assert.ok(
        await page.locator('#stage').evaluate((s) => s.clientWidth + 2 >= s.scrollWidth),
        lang + ' horizontal overflow'
      )
    await noSpill()
    await click('launch')
    await tick([], 2)
    for (let i = 0; !flat && (await layer()) !== 'webgl' && i < 38; i++) {
      await page.waitForTimeout(84)
      await tick([], 1)
    }
    const render = await layer()
    if (process.env.ENGINE !== 'webkit' || flat) assert.equal(render, flat ? 'map' : 'webgl')
    await tick([], 120)
    await snap('start')
    await noSpill()
    await tick(count === 1 ? [4] : [4, 5, 6], 12)
    await tick([4, 4, 4], 64)
    await snap('party')
    await tick([4, 4, 4], 60)
    await snap('bus')
    const description = await page.locator('#game').getAttribute('aria-label')
    assert(description.includes('2/'), description)
    await tick([32, 20, 20], 12)
    await snap('boost')
    await tick([64, 0, 0], 4)
    await snap('beacon')
    assert.equal(await page.locator('#game').getAttribute('data-beacon'), 'true')
    await tick([], 2)
    await click('pause')
    await snap('pause')
    await click('lang')
    assert.notEqual(await page.locator('html').getAttribute('lang'), lang)
    await click('pause')
    await tick([], 24)
    assert.equal(await layer(), render)
    await click('back')
    await click('exit')
    await click('mode0')
    if (count > 1) {
      await click('relay')
      assert.equal(await button('relay').getAttribute('aria-pressed'), 'true')
      await noSpill()
      await snap('relay')
      await click('launch')
      await tick([], 140)
      await snap('race')
    }
    console.log(
      lang,
      width,
      height,
      count,
      render,
      'menu, storm, pickup and delivery, pulse, pause, language, resume and return OK'
    )
  } catch (e) {
    await snap('fail')
    console.error(
      errors,
      await page
        .locator('#stage')
        .innerText()
        .then((s) => s.substring(0, 200))
    )
    throw e
  } finally {
    await page.close()
  }
}
try {
  await run('ru', 1440, 900, 3)
  await run('en', 390, 844, 1)
  await run('de', 844, 390, 2)
  await run('ru', 320, 640, 1, true)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await app?.close()
}
