import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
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
async function run(lang, width, height, flat = false) {
  if (process.env.LANG_TEST && process.env.LANG_TEST !== lang) return
  const touch = width < 1000
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch })
  page.setDefaultTimeout(5800)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error' && e.text().includes('Shader Error')) errors.push(e.text())
  })
  const button = (act) => page.locator('[data-action="' + act + '"]').first()
  const click = (act) => (touch ? button(act).tap() : button(act).click())
  const snap = async (label) => {
    if (shots) await page.screenshot({ path: shots + '/' + lang + '-' + label + '.jpg', quality: 94 })
  }
  const tick = (bits, ticks) => page.evaluate(([b, t]) => window.advanceBy(b, t), [bits, ticks])
  const layer = () => page.locator('#game').getAttribute('data-layer')
  try {
    await page.addInitScript((flat) => {
      localStorage.setItem('dead-air.mute', '1')
      const queue = []
      let now = 0,
        previous = 0
      window.requestAnimationFrame = (cb) => queue.push(cb)
      window.advanceBy = (mask, ticks) => {
        const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX']
        keys.forEach((code, i) => {
          if ((mask ^ previous) & (1 << i))
            window.dispatchEvent(new KeyboardEvent(mask & (1 << i) ? 'keydown' : 'keyup', { code, bubbles: true }))
        })
        previous = mask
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
        return get.call(this, mode, ...args)
      }
    }, flat)
    await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
    await click('arcade')
    await click('mode4')
    await click('fighter')
    await tick(0, 5)
    await page.evaluate(() => document.fonts.ready)
    await snap('card')
    await click('gym')
    for (let i = 0; !flat && (await layer()) !== 'webgl' && i < 32; i++) {
      await page.waitForTimeout(70)
      await tick(0, 1)
    }
    assert.equal(await layer(), flat ? 'canvas' : 'webgl')
    await tick(0, 3)
    if (touch) {
      const key = page.locator('[data-bit="48"]')
      assert.ok(await key.isVisible())
      assert.ok(
        await key.evaluate((e) => {
          const b = e.getBoundingClientRect()
          return (
            b.x > 0 &&
            b.y >= 0 &&
            b.right <= innerWidth &&
            b.bottom <= innerHeight &&
            document.elementFromPoint(b.x + b.width * 0.5, b.y + b.height * 0.5) === e
          )
        })
      )
    }
    await snap('gym')
    await click('pause')
    await snap('help')
    await click('pause')
    const tasks = [
      [
        [16, 1],
        [0, 13],
        [16, 8],
        [0, 4],
      ],
      [
        [24, 1],
        [0, 14],
      ],
      [
        [20, 1],
        [0, 16],
        [16, 11],
        [0, 1],
      ],
      [
        [34, 1],
        [0, 26],
      ],
      [
        [48, 1],
        [0, 18],
      ],
      [
        [33, 1],
        [0, 12],
      ],
      [
        [0, 78],
        [8, 14],
        [16, 14],
        [0, 1],
      ],
      [
        [4, 1],
        [0, 13],
        [16, 1],
        [0, 12],
      ],
      [
        [48, 1],
        [0, 48],
      ],
      [
        [16, 1],
        [0, 13],
        [32, 1],
        [0, 16],
      ],
    ]
    for (const [index, lesson] of tasks.entries()) {
      if (index) await click('drillNext')
      await tick(0, 1)
      const start = await page.locator('#exercise').textContent()
      for (const [bits, ticks] of lesson) await tick(bits, ticks)
      await snap('step' + index)
      assert.notEqual(await page.locator('#exercise').textContent(), start, 'No credit for lesson ' + (index + 1))
    }
    await click('leaveGym')
    assert.equal(await page.evaluate(() => localStorage.getItem('dead-air.tape.1')), null)
    await click('mode1')
    await click('count3')
    await click('launch')
    await tick(0, 120)
    await tick(2, 42)
    await snap('brawl')
    assert.equal(await layer(), flat ? 'canvas' : 'webgl')
    assert.deepEqual(errors, [])
    console.log(
      lang,
      width,
      await layer(),
      '10 hands-on lessons, no rewards in practice and 3-way street battle passed'
    )
  } catch (e) {
    await snap('error')
    console.log(errors.slice(-3))
    throw e
  } finally {
    await page.close()
  }
}
try {
  await run('ru', 1366, 800)
  await run('de', 390, 844)
  await run('en', 844, 390, true)
} finally {
  await browser.close()
  await app?.close()
}
