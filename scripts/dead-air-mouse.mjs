import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/vite-mouse-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })

const label = { ru: 'Обзор мышью', en: 'Mouse look', de: 'Mausblick' }
const saved = 'dead-air.port.1'
async function check(base, lang, mode) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  page.setDefaultTimeout(30000)
  page.on('pageerror', (err) => errors.push(err.message))
  await page.addInitScript(
    ({ saved, mode }) => {
      localStorage.setItem('dead-air.mute', '1')
      const room = mode === 'indoor' ? { x: 10, z: 50, room: 7, rx: 0, rz: -1, ra: 0 } : {}
      localStorage.setItem(saved, JSON.stringify({ clock: 5, heard: 1 << 30, visitedPort: true, ...room }))
      if (mode === 'absent') Object.defineProperty(Element.prototype, 'requestPointerLock', { value: undefined })
      if (mode === 'denied')
        Object.defineProperty(Element.prototype, 'requestPointerLock', {
          value: () => {
            document.dispatchEvent(new Event('pointerlockerror'))
            return Promise.reject(new Error('permission denied'))
          },
        })
    },
    { saved, mode }
  )
  const press = (key) => page.keyboard.press(key)
  const button = page.locator('.pr-mouse button')
  const lock = async (on) => {
    await page.waitForFunction((on) => {
      const field = document.getElementById('pr-glass')
      return (
        field &&
        document.pointerLockElement === (on ? field : null) &&
        document.querySelector('.pr-mouse button')?.getAttribute('aria-pressed') === String(on)
      )
    }, on)
  }
  const save = async () => {
    await press('m')
    await page.locator('.pr-sheet').waitFor()
    await lock(false)
    const result = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), saved)
    await press('m')
    await page.locator('.pr-sheet').waitFor({ state: 'hidden' })
    return result
  }
  const snap = async (name) => {
    if (process.env.SHOTS)
      await page.screenshot({ path: process.env.SHOTS + '/' + engine + '-' + lang + '-' + name + '.jpg', quality: 92 })
  }
  try {
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await page.locator('[data-action=world]').click()
    await page.locator('#port[data-view]').waitFor()
    const view = await page.locator('#port').getAttribute('data-view')
    assert.equal(await button.isVisible(), mode !== 'absent')
    assert.equal(await button.getAttribute('aria-label'), label[lang])
    await page.mouse.move(600, 380)
    await lock(false)
    if (mode === 'absent' || mode === 'denied' || mode === 'webkit') {
      await press('g')
      if (mode !== 'absent') await page.locator('.pr-mouse small').waitFor()
      await lock(false)
      await snap(mode)
      await page.mouse.down()
      await page.mouse.move(650, 380, { steps: 5 })
      await page.mouse.up()
      const p = await save()
      assert(Math.abs(p.bearing + 0.3) < 0.01, 'drag must still turn the scene')
      await page.keyboard.down('r')
      await page.waitForTimeout(330)
      await page.keyboard.up('r')
      assert((await save()).bearing > p.bearing, 'R must still turn the scene')
    } else if (mode === 'indoor') {
      await button.click()
      await lock(true)
      await page.mouse.move(730, 400)
      const p = await save()
      assert.equal(p.room, 7)
      assert(p.ra > 0.12 && p.bearing === 0, 'independent indoor camera')
    } else {
      await press('w')
      await lock(true)
      // Playwright drives native, unpressed, relative motion in Chromium.
      await page.mouse.move(815, 420, { steps: 5 })
      await page.waitForFunction(() => document.querySelector('#pr-next svg').style.transform !== 'rotate(0rad)')
      await snap('look')
      await press('Escape')
      await lock(false)
      await press('w')
      await page.mouse.move(420, 285)
      const p = await save()
      assert(
        Math.abs(p.bearing - 215 * 0.0036) < 0.01,
        'free cursor moved the camera, or mouse look did not follow the mouse'
      )
      await snap('cursor')
      // Releasing movement and immediately tapping Shift should work even
      // while the character's last step is still decelerating.
      await page.keyboard.press('w', { delay: 200 })
      await press('Shift')
      await lock(true)
      await press('g')
      await lock(false)
      await page.keyboard.down('Shift')
      await press('w')
      await page.keyboard.up('Shift')
      await page.keyboard.press('Shift', { delay: 320 })
      await lock(false)
      await page.mouse.click(665, 415)
      await lock(true)
      await press('t')
      await page.locator('#pr-rec').waitFor()
      await page.mouse.move(765, 415)
      await press('f')
      await lock(true)
      await press('g')
      await lock(false)
      const slider = page.locator('#pr-frequency')
      await slider.focus()
      const value = await slider.inputValue()
      await press('ArrowRight')
      assert.notEqual(await slider.inputValue(), value)
      await lock(false)
      await press('g')
      await lock(true)
      await press('t')
      await page.locator('#pr-rec').waitFor({ state: 'hidden' })
      assert((await save()).bearing > p.bearing + 0.2, 'FM aiming')
      await press('w')
      await lock(true)
      await press('n')
      await page.locator('#player').waitFor()
      await lock(false)
      await press('g')
      await lock(false)
      await press('Escape')
      await page.locator('#player').waitFor({ state: 'hidden' })
      await press('g')
      await lock(true)
      await page.evaluate(() => document.exitPointerLock())
      await lock(false)
      await press('w')
      await lock(false)
      await press('g')
      await lock(true)
      await page.evaluate(() => window.dispatchEvent(new Event('blur')))
      await lock(false)
    }
    assert.deepEqual(errors, [])
    console.log(engine, lang, view, mode, 'passed')
  } finally {
    await page.close()
  }
}
try {
  await server?.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  if (engine === 'chromium') {
    await check(base, 'ru', 'lock')
    await check(base, 'en', 'indoor')
  } else await check(base, 'ru', 'webkit') // Headless WebKit declines native pointer lock.
  await check(base, 'de', 'denied')
  await check(base, 'en', 'absent')
} finally {
  await browser.close()
  await server?.close()
}
