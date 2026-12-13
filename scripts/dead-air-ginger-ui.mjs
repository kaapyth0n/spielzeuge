import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { mkdir } from 'node:fs/promises'
import { gingerDemo } from './dead-air-ginger-pilot.mjs'
if (process.env.SHOTS) await mkdir(process.env.SHOTS, { recursive: true })
const server = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/dead-air-ginger-' + (process.env.ENGINE || 'chromium'),
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const errors = []
const key = 'dead-air.port.1'
async function check(base, lang, width, height, flat, missing = false) {
  if (process.env.LANG_TEST && process.env.LANG_TEST !== lang) return
  const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 1000, hasTouch: true })
  page.setDefaultTimeout(8500)
  page.on('pageerror', (err) => (errors.push(err.message), console.log(err.message)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-300))
  })
  await page.addInitScript(
    ({ flat, missing }) => {
      const q = []
      const pad = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }
      Object.defineProperty(navigator, 'getGamepads', { value: () => [pad] })
      window.pad = pad
      if (!localStorage.getItem('dead-air.port.1'))
        localStorage.setItem('dead-air.port.1', JSON.stringify({ x: 0, z: 58 }))
      let now = 0
      window.requestAnimationFrame = (cb) => q.push(cb)
      window.frame = (ms = 16.667) => {
        now += ms
        for (const cb of q.splice(0)) cb(now)
      }
      if (flat) {
        const native = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : native.call(this, name, ...args)
        }
      }
      if (missing) {
        for (const prop of ['localStorage', 'AudioContext', 'speechSynthesis', 'webkitAudioContext'])
          Object.defineProperty(window, prop, { value: undefined })
      } else {
        window.voices = []
        Object.defineProperty(window, 'speechSynthesis', {
          value: Object.assign(new EventTarget(), {
            speak: (u) => {
              if (u.text.trim()) window.voices.push([u.lang, u.text])
            },
            getVoices: () => [],
            cancel() {},
            resume() {},
          }),
        })
        Object.defineProperty(window, 'SpeechSynthesisUtterance', {
          value: class extends EventTarget {
            constructor(text) {
              super()
              this.text = text
            }
          },
        })
      }
    },
    { flat, missing }
  )
  const get = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const grab = async (name) => {
    if (process.env.SHOTS)
      await page.screenshot({ path: process.env.SHOTS + '/' + name + width + '-' + engine + '.jpg', quality: 92 })
  }
  const click = async (name, kind = 'action') =>
    page
      .locator('[data-' + kind + '="' + name + '"]:visible')
      .first()
      .tap()
  const command = (name) => click(name, 'port')

  const pass = async (code, n) =>
    page.evaluate(
      ([code, n]) => {
        const hit = (name, c) =>
          window.dispatchEvent(new KeyboardEvent(name, { code: c, bubbles: true, cancelable: true }))
        if (code) hit('keydown', code)
        for (let i = 0; i < n; i++) window.frame(100)
        if (code) hit('keyup', code)
        window.frame(40)
      },
      [code, n]
    )

  try {
    const chase = async (hard = false, seed = 0) => {
      const { clips, state } = gingerDemo(seed, hard)
      assert.equal(state.result, 'won')
      const result = await page.evaluate((clips) => {
        const key = (on, code) =>
          window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }))
        const frame = (n) => window.frame((n * 1000) / 60)
        for (const entry of clips) {
          let n = entry.ticks
          const held = [
            entry.x > 0 ? 'KeyD' : entry.x < 0 ? 'KeyA' : '',
            entry.z > 0 ? 'KeyS' : entry.z < 0 ? 'KeyW' : '',
            entry.sprint ? 'ShiftLeft' : '',
          ].filter(Boolean)
          if (entry.jump) held.push('Space')
          for (const code of held) key(true, code)
          while (n > 0) {
            const t = Math.min(n, 6)
            frame(t)
            n -= t
          }
          for (const code of held) key(false, code)
        }
        frame(2)
        return [
          !!document.querySelector('[data-action=catgift0]'),
          document.querySelector('#pr-dialog')?.innerText,
          document.querySelector('#gc-found').innerText,
        ]
      }, clips)
      await grab('outcome' + Number(hard))
      assert.ok(result[0], JSON.stringify(result))
    }
    const profile = () => page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.tape.1')))
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await click('world')
    await page.locator('#port[data-view]').waitFor()
    await pass('', 1)
    await command('map')
    await click('catlog')
    await page.locator('.investigate').waitFor()
    // Use object positions on the artwork instead of the locations of
    // the buttons. This catches a misaligned hit area on small screens.
    const article = page.locator('.investigate article')
    const tapObject = async (x, z) => {
      await article.scrollIntoViewIfNeeded()
      const box = await article.boundingBox()
      await page.touchscreen.tap(box.x + x * box.width, box.y + z * box.height)
    }
    await grab('first')
    await tapObject(0.528, 0.22)
    await page.locator('[data-action=clue]').waitFor()
    await click('clue')
    for (const [i, x, y] of [
      [5, 0.93, 0.47],
      [3, 0.913, 0.2],
      [2, 0.765, 0.8],
      [4, 0.609, 0.496],
      [0, 0.712, 0.63],
    ]) {
      await tapObject(x, y)
      if (i !== 0) {
        const lens = page.locator('.lens.examined')
        assert.equal(await lens.getAttribute('data-action'), 'inspect' + i)
        const box = await article.boundingBox()
        const crop = await lens.locator('.probe-cut').boundingBox()
        assert.ok(
          crop && Math.abs(crop.x - box.x - box.width * 0.03) < 3 && Math.abs(crop.y - box.y - box.height * 0.28) < 3
        )
      }
      if (i === 2) await grab('coffee')
    }
    await page.locator('img.ginger').evaluate((img) => img.decode())
    await grab('lost')
    await click('collar')
    await page.locator('.gc-sheet').waitFor()
    await pass('', 4)
    await grab('radio')
    await click('catstart0')
    await page.locator('.gc-active').waitFor()
    await pass('', 1)
    await grab('near')
    await pass('', 12)
    await grab('scent')
    await click('catjump')
    await pass('', 2)
    await grab('pounce')
    await click('lang')
    await pass('', 1)
    assert.notEqual(await page.locator('html').getAttribute('lang'), lang)
    await click('lang')
    await click('lang')
    await click('catend')
    await command('map')
    await click('catlog')
    await click('catstart0')
    await chase(false)
    if (width === 1280) {
      await page.reload()
      await click('world')
      await page.locator('#port[data-view]').waitFor()
      await command('map')
      await click('catlog')
      await page.locator('[data-action=catgift1]').waitFor()
    }
    if (!missing) {
      // The note starts first. Switching language during the intro must drop
      // any pending narration, including one queued before the switch.
      await page.evaluate(() => (window.voices.length = 0))
      await click('catlisten1')
      await click('lang')
      await page.waitForTimeout(1670)
      assert.ok(!(await page.evaluate(() => window.voices.some(([, s]) => /остановку|Haltestelle|stop/.test(s)))))
      await click('lang')
      await click('lang')
    }
    await click('catlisten1')
    if (!missing) {
      // rAF belongs to the deterministic simulation above. Audio is wall time.
      await page.waitForFunction(() => /остановку|Haltestelle|stop/.test(window.voices.at(-1)?.[1]), undefined, {
        polling: 55,
        timeout: 4000,
      })
      const [locale, text] = await page.evaluate(() => window.voices.at(-1))
      assert.equal(locale.slice(0, 2), lang)
      assert.match(text, /остановку|Haltestelle|stop/)
    }
    await click('catgift1')
    if (!missing) {
      assert.equal((await profile()).purr, 2)
      const save = await get()
      assert.equal(save.x, 0)
      assert.equal(save.z, 58)
    }
    await command('map')
    await click('catlog')
    await click('catstart1')
    if (flat || width === 1280) {
      await chase(true)
      await click('catgift0')
      if (!missing) {
        const p = await profile()
        assert.equal(p.purr, 1)
        assert.equal(p.cash, 240)
        assert.ok(p.pawBest > 0)
      }
    } else {
      await page.evaluate(() => {
        window.pad.buttons[1].pressed = true
        window.frame(16)
        window.pad.buttons[1].pressed = false
        window.frame(16)
      })
      await page.locator('#port:not(.gc-active)').waitFor()
    }
    if (!missing) {
      await page.reload()
      await click('world')
      await page.locator('#port[data-view]').waitFor()
      await pass('', 1)
      await command('map')
      await click('catlog')
      await page.locator('[data-action=catstart1]').waitFor()
    }
    console.log(
      lang,
      width,
      height,
      flat ? 'raster' : '3D',
      'quest, live collar, three catches, power, clock, restore OK'
    )
  } finally {
    await page.close()
  }
}
try {
  await server?.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  for (const a of [
    ['ru', 1280, 720, false],
    ['de', 390, 844, false],
    ['en', 320, 568, true],
    ['ru', 844, 390, true, true],
  ])
    await check(base, ...a)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
