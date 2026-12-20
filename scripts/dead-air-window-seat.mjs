// Validate both orders of the Port story, including old and interrupted saves.
// Drive the real controls. Seed only prior chapters, never the active exchange.
import { existsSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
const shots = process.env.SHOTS
if (shots) mkdirSync(shots, { recursive: true })
const key = 'dead-air.port.1'
const errors = []
let browser
try {
  await server?.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  async function run(lang, width, height, home) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 960,
      hasTouch: true,
      reducedMotion: home === 'still' ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(7500)
    page.on('pageerror', (e) => errors.push(String(e)))
    const chosen = []
    page.on('response', (r) => {
      if (r.url().includes('/dead-air/') && r.status() >= 400) errors.push(r.status() + ' ' + r.url())
      if (r.url().includes('/voices/') && r.ok()) chosen.push(new URL(r.url()).pathname.split('/').pop())
    })
    const tap = (s) => page.locator(s).first().tap()
    const action = (a) => tap('[data-action=' + a + ']')
    const cmd = (a) => tap('[data-port=' + a + ']')
    const read = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
    const photo = async (n) => {
      if (shots)
        await page.screenshot({ path: shots + '/' + engine + '-' + lang + '-' + width + '-' + n + '.jpg', quality: 90 })
    }
    const fits = async () => {
      const spill = await page.locator('.pr-sheet').evaluate((el) => el.scrollWidth - el.clientWidth)
      assert.ok(spill < 3, 'overflow ' + spill + ' ' + lang + ' ' + width)
    }
    const start = async (state) => {
      await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
      await page.evaluate(
        ([k, state]) => {
          if (state) localStorage.setItem(k, JSON.stringify({ clock: 80, visitedPort: true, ...state }))
          else localStorage.removeItem(k)
          localStorage.setItem('dead-air.cuts', 'off')
        },
        [key, state]
      )
      await page.reload()
      await action('world')
      await page.locator('#port[data-view]').waitFor()
    }
    try {
      await start(null)
      await photo('cover')
      await cmd('guide')
      await action('pages')
      assert.equal(await page.locator('.ws').getAttribute('data-act'), '0')
      await fits()
      assert.equal(await page.locator('.ws-strands section').count(), 2)
      const route = await page.locator('.ws-strands').innerText()
      assert.match(route, /0\/42/)
      assert.match(route, /11.*14.*17/s)
      assert.equal(await page.locator('[data-action^=pin]').count(), 4)
      await photo('route')
      await action('dossier1')
      await fits()
      await photo('cast')
      await action('pages')
      await action('pin0')
      assert.equal((await read()).target, 0)
      await cmd('map')
      await action('pages')
      await action('pin1')
      assert.equal((await read()).target, 7)
      await start({ x: 10, z: 50, room: 7, target: 7, entered: 1, radio: { clues: 4, on: true } })
      await cmd('mount')
      assert.equal((await read()).course, 26)
      await cmd('guide')
      await action('pages')
      assert.equal(await page.locator('.ws').getAttribute('data-act'), '1')
      await photo('phone')
      await action('pin0')
      assert.equal((await read()).course, 26)
      await start({ x: 13, z: 39, saved: 3, target: 7 })
      await cmd('guide')
      await action('pages')
      assert.equal(await page.locator('.ws').getAttribute('data-act'), '2')
      assert.equal(await page.locator('[data-action^=pin]').count(), 3)
      await photo('broadcast')
      await action('pin0')
      assert.equal((await read()).target, 7)
      await start({ x: 13, z: 39, saved: 7, ending: 1, radio: { bus: 2, relay: 1 } })
      await cmd('interact')
      assert.equal(await page.locator('[data-action=windowride]').count(), 0)
      await action('closeport')
      await cmd('guide')
      await action('pages')
      assert.equal(await page.locator('.ws').getAttribute('data-act'), '3')
      await action('pin0')
      assert.equal((await read()).course, 28)
      const near = home === 'near'
      await start({
        x: 13,
        z: 39,
        target: 3,
        saved: 7,
        ending: near ? 2 : 0,
        found: near ? 7 << 14 : 0,
        radio: { bus: 1, relay: 2, vera: 1 },
        victory: near ? 15 : 0,
        berth: near ? 2 : 0,
      })
      await cmd('guide')
      await action('pages')
      assert.equal(await page.locator('.ws').getAttribute('data-act'), '4')
      await action('pin0')
      await cmd('interact')
      await action('windowride')
      await action('tapglass')
      await page.keyboard.press('Escape')
      await page.locator('.ride-end').waitFor({ state: 'detached' })
      assert.equal((await read()).windowSeat, 0)
      await cmd('interact')
      await action('windowride')
      if (home !== 'still') await page.locator('.ride-window canvas').waitFor()
      await fits()
      await photo('seat')
      await action('tapglass')
      await page.keyboard.press('KeyE')
      await page.locator('.ride-end.answered').waitFor()
      await page.waitForTimeout(1000)
      await photo('answer')
      assert.equal((await read()).windowSeat, near ? 2 : 1)
      assert.ok(chosen.includes('seat-two.mp3'), JSON.stringify(chosen))
      assert.ok(chosen.includes(near ? 'seat-near.mp3' : 'seat-far.mp3'), JSON.stringify(chosen))
      await action('afterglow')
      await page.reload()
      await action('world')
      await page.locator('#port[data-view]').waitFor()
      await cmd('guide')
      await action('pages')
      assert.equal(await page.locator('.ws').getAttribute('data-act'), '5')
      await fits()
      await photo('end')
      console.log(engine, lang, width, home, 'passed')
    } catch (e) {
      console.log(
        engine,
        lang,
        width,
        await page
          .locator('body')
          .innerText()
          .then((x) => x.slice(0, 400)),
        errors
      )
      await photo('error')
      throw e
    } finally {
      await page.close()
    }
  }
  for (const item of [
    ['ru', 1280, 720, 'near'],
    ['de', 568, 320, 'far'],
    ['en', 390, 844, 'still'],
    ['ru', 320, 640, 'far'],
  ])
    await run(...item)
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server?.close()
}
