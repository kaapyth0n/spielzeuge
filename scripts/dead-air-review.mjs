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
      localStorage.setItem('dead-air.cuts', 'off') // Advance only bout and replay ticks.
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

    await click('launch')
    const visible = (id) => button(id).isVisible()
    for (let i = 0; i < 48 && !(await visible('reviewbout')); i++) await tick(0, 211)
    assert.equal(await visible('reviewbout'), true)
    const snapshot = () =>
      page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('dead-air'))))
    const initial = await snapshot()
    await snap('review')
    await click('reviewbout')
    await tick(0, 97)
    await snap('cue')
    const layout = async () => {
      const issues = await page.locator('.rv-desk button,.rv-desk input,#spar').evaluateAll((elements) =>
        elements.flatMap((e) => {
          const b = e.getBoundingClientRect()
          if (!b.width) return []
          const near = document.elementFromPoint(b.x + b.width * 0.5, b.y + b.height * 0.5)
          return b.top < 0 ||
            b.left < 0 ||
            b.bottom > innerHeight + 1 ||
            b.right > innerWidth + 1 ||
            (!e.contains(near) && e.tagName === 'BUTTON')
            ? [e.outerHTML.slice(0, 90)]
            : []
        })
      )
      assert.deepEqual(issues, [])
    }
    await layout()
    for (const action of ['rvback', 'rvnext', 'rvspeed', 'rvplay']) {
      await click(action)
      await tick(0, 6)
    }
    await page.locator('#rv-find').evaluate((el) => {
      el.value = '10'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await tick(0, 7)
    assert.match(await page.locator('#rv-now').innerText(), /00:00.10/)
    await click('rvback')
    await tick(0, 9)
    await click('rvbranch')
    await tick(0, 11)
    assert.match(await page.locator('.rv-header').innerText(), /XP/i)
    await snap('retry')
    await layout()
    await tick(0, 85)
    await tick(18, 16)
    await snap('live')
    await tick(0, 360)
    await snap('delta')
    assert.match(await page.locator('#rv-advice').innerText(), /→/)
    await click('rvreturn')
    await tick(0, 4)
    await click('rvexit')
    await tick(0, 12)
    await snap('again')
    assert.equal(await visible('reviewbout'), true)
    assert.deepEqual(await snapshot(), initial)
    assert.deepEqual(errors, [])
    console.log(lang, width, 'tape + seek + measured alternative, save unchanged')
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
