import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
const app = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/dead-air/vite-team-' + (process.env.ENGINE || 'chromium'),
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
async function run(mode, lang, width, height, count, flat = false) {
  if (process.env.LANG_TEST && process.env.LANG_TEST !== lang) return
  const touch = width < 1000
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch })
  page.setDefaultTimeout(18000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error' && e.text().includes('Shader Error')) errors.push(e.text())
  })
  const button = (act) => page.locator('[data-action="' + act + '"]').first()
  const click = (act) => (touch ? button(act).tap() : button(act).click())
  const snap = async (label) => {
    if (shots)
      await page.screenshot({ path: shots + '/' + mode + '-' + lang + '-' + count + '-' + label + '.jpg', quality: 94 })
  }
  const tick = (bits, ticks) => page.evaluate(([b, t]) => window.advanceBy(b, t), [bits, ticks])
  const layer = () => page.locator('#game').getAttribute('data-layer')
  try {
    await page.addInitScript((flat) => {
      localStorage.setItem('dead-air.mute', '1')
      const print = CanvasRenderingContext2D.prototype.fillText
      window.words = []
      CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
        if (this.canvas.id === 'game') window.words.push(String(text))
        return print.call(this, text, ...args)
      }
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
    await click('mode' + { drive: 0, side: 2, top: 5 }[mode])
    await page.evaluate(() => document.fonts.ready)
    await tick([], 8)
    await click('relay')
    assert.equal(await button('relay').getAttribute('aria-pressed'), 'true')
    assert.ok((await button('relay').innerText()).includes('89.9'))
    const hint = { ru: 'Два пилота', de: 'Zwei Fahrer', en: 'Two riders' }[lang]
    assert.ok((await page.locator('#stage').innerText()).toLowerCase().includes(hint.toLowerCase()))
    await page.waitForTimeout(300)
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
    if (mode === 'drive' && !flat) {
      for (let i = 0; (await layer()) !== 'webgl' && i < 38; i++) {
        await page.waitForTimeout(84)
        await tick([], 1)
      }
    }
    const render = await layer()
    if (mode === 'drive' && (process.env.ENGINE !== 'webkit' || flat)) assert.equal(render, flat ? 'canvas' : 'webgl')
    await tick([], 121)
    await noSpill()
    await page.evaluate(() => (window.words = []))
    await tick([16, 16, 16], 3)
    const start = await page.evaluate(() => window.words)
    for (let i = 1; i <= count; i++) assert.ok(start.includes('P' + i), 'missing pilot ' + i)
    assert.ok(start.includes('07'), start.join(' '))
    assert.ok(
      start.some((s) => s.includes('0/2')),
      start.join(' ')
    )
    await snap('start')
    await page.evaluate(() => (window.words = []))
    await tick([20, 20, 16], 25)
    const pass = await page.evaluate(() => window.words)
    const cue = { ru: 'ЛЕНТА У P2', de: 'BAND BEI P2', en: 'TAPE WITH P2' }[lang]
    assert.ok(pass.includes(cue), pass.join(' '))
    await snap('transfer')
    await tick([], 18)
    await click('pause')
    await snap('pause')
    await click('lang')
    assert.notEqual(await page.locator('html').getAttribute('lang'), lang)
    await click('pause')
    await tick([], 12)
    assert.equal(await layer(), render)
    await click('back')
    await click('exit')
    console.log(
      mode,
      lang,
      width,
      height,
      count,
      render || 'pixels',
      'two-key handoff, split HUD, pause, language, resume and return OK'
    )
  } catch (e) {
    await snap('fail')
    console.error(
      errors,
      await page
        .locator('#stage')
        .innerText()
        .then((s) => s.substring(0, 230))
    )
    throw e
  } finally {
    await page.close()
  }
}
try {
  for (const mode of ['side', 'top', 'drive']) {
    await run(mode, 'ru', 1440, 900, 3)
    await run(mode, 'de', 844, 390, 2)
    await run(mode, 'en', 390, 844, 3)
  }
  await run('drive', 'ru', 1280, 720, 2, true)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await app?.close()
}
