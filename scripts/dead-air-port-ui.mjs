import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const server = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/dead-air/vite-port-' + (process.env.ENGINE || 'chromium'),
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
  const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 1000, hasTouch: true })
  page.setDefaultTimeout(18000)
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-300))
  })
  await page.addInitScript(
    ({ flat, missing }) => {
      const q = []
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
        // Exercise native narration when the optional voice pack is unavailable.
        const fetchFile = window.fetch
        window.fetch = (url, ...args) =>
          String(url).includes('/dead-air/voices/') ? Promise.reject(new Error('offline')) : fetchFile(url, ...args)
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
  // The test drives RAF by hand. Dismiss premiere scenes before the
  // next command so the world clock resumes under the same conditions.
  const transition = async (name) => {
    await click(name)
    const skip = page.locator('[data-cut=skip]')
    if (await skip.isVisible()) await skip.tap()
  }
  const command = (name) => click(name, 'port')
  const control = (key) => page.keyboard.press(key)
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
  async function world() {
    await click('world')
    await page.locator('#port[data-view]').waitFor()
    const actual = await page.locator('#port').getAttribute('data-view')
    if (flat || engine === 'chromium') assert.equal(actual, flat ? 'map' : '3d')
    await pass('', 2)
    return actual
  }
  async function panel() {
    const sheet = page.locator('.pr-sheet')
    await sheet.waitFor()
    const spill = await sheet.evaluate((el) => el.scrollWidth - el.clientWidth)
    assert.ok(spill < 3, 'overflow ' + spill + 'px ' + lang + ' ' + width)
  }
  await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
  await page.locator('[data-action=world]').waitFor()
  assert.equal(await page.locator('html').getAttribute('lang'), lang)
  await grab('menu')
  const actual = await world()
  await grab('start')
  if (!missing) {
    const voices = await page.evaluate(() => window.voices)
    assert.equal(voices.at(-1)?.[0].slice(0, 2), lang)
    await click('mute')
  }
  await command('map')
  await panel()
  await grab('city')
  await click('way7')
  await pass('', 1)
  // Picking a new route during the opening title must immediately replace
  // the old destination, even if the player hasn't moved yet.
  assert.equal(await page.locator('#ws-slate > div').count(), 0)
  const hint = page.locator('#pr-hint')
  assert.ok(await hint.isVisible())
  assert.match(await hint.innerText(), /89\.9/)
  await command('pages')
  await panel()
  assert.match(await page.locator('.ws-pin').first().innerText(), /Studio|Студия/i)
  await click('closeport')
  await command('guide')
  await panel()
  await grab('guide')
  await click('lang')
  await panel()
  assert.notEqual(await page.locator('html').getAttribute('lang'), lang)
  await click('closeport')
  await command('mount')
  await pass('KeyW', 3)
  await command('pulse')
  await pass('', 1)
  await grab('bike')
  await command('map')
  if (!missing) {
    const p = await get()
    assert.ok(p.ride && p.z < 57 && p.target === 7, 'Bike did not move')
    await click('mods')
    await click('hero1')
    await click('back')
    await pass('', 1)
    assert.equal(await page.locator('#shell').getAttribute('data-screen'), 'world')
    await command('map')
    await click('people')
    await transition('date4')
    await click('walk4')
    assert.equal((await get()).out, 4)
    await command('map')
    await click('pcancel')
    await pass('', 1)
    assert.equal(await page.locator('#shell').getAttribute('data-screen'), 'world')
    const setup = async (override) => {
      if (await page.locator('#port').count()) {
        if (await page.locator('.pr-sheet').count()) await click('closeport')
        await click('back')
      }
      assert.equal(await page.locator('#shell').getAttribute('data-screen'), 'home')
      await page.evaluate(
        ({ key, p, override }) =>
          localStorage.setItem(
            key,
            JSON.stringify({ ...p, x: 0, z: 58, clock: 0, target: 0, ride: false, ...override })
          ),
        { key, p, override }
      )
      await page.reload()
      await world()
    }
    if (flat) {
      await setup({})
      // Drive the unmodified browser loop from the spawn point to the first shelter.
      await pass('KeyW', 19)
      await pass('KeyA', 67)
      await control('e')
      await panel()
      assert.equal(await page.locator('[data-action=lead]').count(), 1, JSON.stringify(await get()))
      await click('lead')
      assert.equal((await get()).escort, 0)
      await command('mount')
      assert.ok((await get()).waiting)
      await command('mount')
      await pass('KeyW', 11)
      await control('Space')
      await pass('KeyD', 94)
      await pass('KeyW', 11)
      await pass('', 19)
      await control('e')
      await panel()
      assert.equal(await page.locator('[data-action=drop]:enabled').count(), 1, JSON.stringify(await get()))
      await transition('drop')
      assert.equal((await get()).saved, 1)
      await page.reload()
      await world()
      assert.equal((await get()).saved, 1)
    }
    if (flat) {
      await setup({ x: -81, z: 75, out: 1, van: [{ x: -80, z: 74 }] })
      // This profile switched to Ruslan above. A legacy outing with a
      // duplicate of yourself must dissolve without awarding anything.
      assert.equal((await get()).out, -1)
      assert.equal((await get()).memories, 0)
      await command('map')
      await click('mods')
      await click('hero0')
      await click('back')
      await pass('', 1)
      await setup({ x: -81, z: 75, out: 1, van: [{ x: -80, z: 74 }] })
      await command('interact')
      await panel()
      await grab('walk')
      await click('memory1')
      await panel()
      assert.equal((await get()).memories, 2)
      assert.equal((await get()).reserve, 1)
      await click('closeport')
      await setup({
        x: 13,
        z: 39,
        escort: 0,
        waiting: true,
        van: Array.from({ length: 44 }, (_, i) => ({ x: -8 + i * 0.48, z: 40 })),
      })
      await command('interact')
      await click('rally')
      await pass('', 48)
      assert.ok(await page.locator('[data-action=drop]:enabled').count())
      await transition('drop')
      assert.equal((await get()).saved, 1)
    }
    await setup({ x: -44, z: 49 })
    assert.equal((await get()).x, -44, JSON.stringify(await get()))
    await command('interact')
    await panel()
    await grab('stairs')
    await transition('stairs')
    await pass('', 3)
    assert.ok((await get()).below)
    await grab('subway')
    await command('map')
    await panel()
    await grab('submap')
    await click('way26')
    await command('interact')
    await click('stairs')
    await pass('', 1)
    assert.equal((await get()).below, false)
    await setup({ x: 0, z: 0, below: true, power: (1 << 23) | (1 << 25) })
    await command('interact')
    await panel()
    await grab('train')
    await transition('train2')
    await pass('KeyW', 3)
    assert.equal((await get()).train, 2)
    await setup({ x: -31, z: 49 })
    await command('interact')
    await panel()
    await grab('talk')
    await transition('contest')
    await click('pause')
    await click('exit')
    await pass('', 1)
    assert.equal((await get()).x, -31)
    // The first programme is final. Check both choices on separate
    // checkpoints and append the Choir to the private transmission.
    for (const i of [0, 1, 2]) {
      if (i < 2) await setup({ x: 10, z: 50, saved: 7, found: 7 << 14 })
      await command('interact')
      if (i === 2) assert.equal(await page.locator('[data-action=cast0],[data-action=cast1]').count(), 0)
      await click('cast' + i)
      await panel()
      assert.equal((await get()).ending, i === 2 ? 1 : -1)
      for (let n = 0; n < 3 && (await page.locator('[data-action=cast6]').count()); n++) await click('cast6')
      await click('cast7')
      await click('cast' + (20 + i))
      await transition('cast8')
      await click('cast17')
      await click('cast18')
      await panel()
      assert.equal((await get()).ending, i)
      if (i === 2)
        assert.deepEqual(
          (await get()).airwaves.tapes.map((r) => r.mode),
          [1, 2]
        )
      await click('closeport')
    }
  } else {
    await click('way1')
    await pass('KeyA', 3)
    await click('back')
  }
  console.log(
    engine,
    lang,
    width + '×' + height,
    actual,
    missing ? 'missing APIs' : 'save/load, travel and choices',
    'passed'
  )
  await page.close()
}
try {
  await server?.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  await check(base, 'en', 320, 568, true)
  await check(base, 'ru', 800, 380, true, true)
  await check(base, 'ru', 1280, 720, false)
  await check(base, 'de', 390, 844, false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
