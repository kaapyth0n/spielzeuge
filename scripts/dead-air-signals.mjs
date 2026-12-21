import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/vite-calls-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const key = 'dead-air.port.1'
async function check(base, lang, id, width, height, flat, missing = false) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 1000, hasTouch: true })
  page.setDefaultTimeout(7500)
  const errors = []
  page.on('pageerror', (err) => {
    console.error(err.message)
    errors.push(err.message)
  })
  page.on('response', (r) => {
    if (r.url().includes('rider-') && r.status() >= 400) errors.push(r.url())
  })
  await page.addInitScript(
    ({ flat, missing }) => {
      const frames = []
      let t = 0
      window.requestAnimationFrame = (f) => frames.push(f)
      window.pass = (n) => {
        for (let i = 0; i < n; i++) {
          t += 50
          for (const f of frames.splice(0)) f(t)
        }
      }
      if (flat) {
        const canvas = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : canvas.call(this, name, ...args)
        }
      }
      if (missing)
        for (const prop of ['localStorage', 'AudioContext', 'speechSynthesis', 'webkitAudioContext'])
          Object.defineProperty(window, prop, { value: undefined })
      else {
        // Exercise native narration when the optional voice pack is unavailable.
        const fetchFile = window.fetch
        window.fetch = (url, ...args) =>
          String(url).includes('/dead-air/voices/') ? Promise.reject(new Error('offline')) : fetchFile(url, ...args)
        window.spoken = []
        Object.defineProperty(window, 'speechSynthesis', {
          value: Object.assign(new EventTarget(), {
            speak(u) {
              window.spoken.push([u.lang, u.text])
              // RAF advances by several seconds in a single task here. Finish
              // the simulated line on that clock before the next radio call.
              u.dispatchEvent(new Event('start'))
              u.dispatchEvent(new Event('end'))
            },
            cancel() {},
            resume() {},
            getVoices() {
              return []
            },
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
  const pass = (n) => page.evaluate((n) => window.pass(n), n)
  const action = (id) =>
    page
      .locator('[data-action="' + id + '"]:visible')
      .first()
      .tap()
  const command = (id) =>
    page
      .locator('[data-port="' + id + '"]:visible')
      .first()
      .tap()
  const ask = async () => {
    await action('world')
    await page.locator('#port[data-view]').waitFor()
    await pass(4)
  }
  const snap = async (tag) => {
    const spill = await page.locator('.pr-sheet').evaluateAll((a) => a.map((e) => e.scrollWidth - e.clientWidth))
    assert(!spill.some((x) => x > 2), tag + ' overflow ' + JSON.stringify(spill))
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + '/' + engine + '-' + lang + '-' + width + '-' + tag + '.jpg',
        quality: 92,
      })
  }
  const start = async (patch) => {
    // Exit first. A live port will save its actual position when hidden.
    if (await page.locator('.pr-sheet').count()) await action('closeport')
    await action('back')
    await page.locator('[data-action=world]').waitFor()
    await page.evaluate(([k, o]) => localStorage.setItem(k, JSON.stringify(o)), [key, patch])
    await page.reload()
    await ask()
  }
  try {
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await ask()
    await pass(40)
    const air = page.locator('#pr-air')
    assert(await air.isVisible(), 'missed initial call')
    const line = await air.locator('span').innerText()
    assert.match(line, /Лада|Lada/i)
    assert.doesNotMatch(line, /могил|Grab|sister|сестр|Schwester/i)
    const blocks = await page.evaluate(() => {
      const r = document.querySelector('#pr-air').getBoundingClientRect()
      return [...document.querySelectorAll('.pr-keys button,.pr-acts button,#pr-stick,.pr-radar,.pr-open')]
        .filter((e) => {
          const x = e.getBoundingClientRect()
          return (
            x.width &&
            x.height &&
            Math.min(r.right, x.right) > Math.max(r.left, x.left) + 1 &&
            Math.min(r.bottom, x.bottom) > Math.max(r.top, x.top) + 1
          )
        })
        .map((e) => e.textContent)
    })
    assert.deepEqual(blocks, [], 'HUD overlap ' + width + ' ' + JSON.stringify(blocks))
    await snap('opening')
    if (!missing) {
      const save = await get()
      assert.equal(save.lastCall, 30)
      assert.equal(save.heard, 0)
      assert.equal(save.inbox, 1 << 30)
      assert.equal(save.target, 0)
    }
    await command('guide')
    await pass(240)
    await snap('log')
    if (!missing) {
      assert.equal((await get()).heard, 0)
      await page.reload()
      await ask()
      await command('guide')
    }
    await action('replayfm30')
    if (!missing) {
      assert.equal((await get()).heard, 1 << 30)
      const voice = await page.evaluate(() => window.spoken.at(-1))
      assert.equal(voice[0].slice(0, 2), lang)
      assert.equal(voice[1], line)
    }
    await action('lang')
    const changed = await page.locator('.pr-record p').first().innerText()
    assert.notEqual(changed, line)
    await action('lang')
    await action('lang')
    await action('trace')
    if (missing) {
      assert.match(await page.locator('#pr-hint').innerText(), /89.9/)
      return
    }
    assert.equal((await get()).target, 7)
    await start({ clock: 0 })
    await pass(220)
    assert.equal((await get()).heard, 1 << 30)
    const [x, z] = [
      [-31, 49],
      [-75, -49],
      [75, -49],
    ][id]
    await start({ x, z, target: id })
    await snap('arrival')
    assert.deepEqual(errors, [])
    await command('interact')
    await action('rider' + id)
    await pass(26)
    await snap('first')
    await action('tapback' + ((id + 1) % 3))
    assert.equal((await get()).knocks, 0)
    assert(await page.locator('.pr-taps .missed').isVisible())
    await action('taplisten' + id)
    await action('tapback' + id)
    assert.equal((await get()).knocks, 1 << id)
    await snap('answer')
    await action('backrider')
    await action('lead')
    assert.equal((await get()).escort, id)
    const to = id === 2 ? [-31, -39] : [13, 39]
    const dest = id === 2 ? 1 : 0
    await start({
      ...(await get()),
      x: to[0],
      z: to[1],
      van: [{ x: to[0], z: to[1] }],
      power: 1 << 4,
      target: dest ? 4 : 3,
    })
    await command('interact')
    await action('drop')
    // This test holds RAF between inputs. Use the same skip as a player.
    const arrival = page.locator('[data-cut=skip]')
    if (id === 0) assert(!(await arrival.isVisible()), 'First boarding stays in the street')
    else if (await arrival.isVisible()) await arrival.tap()
    await pass(50)
    const rolled = await get()
    assert.equal(rolled.landing, dest << (2 * id))
    assert.equal(rolled.saved, 1 << id)
    if (id === 0) {
      assert.equal(rolled.target, 7, 'Lada hands the lead to Nika')
      await pass(92)
      assert.match(await page.locator('#pr-air').innerText(), /НИКА|Ника|NIKA|Nika/)
      assert.match(await page.locator('#pr-air span').innerText(), /стук|Klopfen|knock/)
      const radio = await page.locator('#pr-air').boundingBox()
      assert(radio, 'Radio reply missing')
      const use = await page.locator('.pr-use').boundingBox()
      if (use)
        assert(
          radio.y + radio.height <= use.y ||
            radio.x + radio.width <= use.x ||
            radio.x >= use.x + use.width ||
            radio.y >= use.y + use.height,
          'Reply covers bus action'
        )
      await snap('reply')
    }
    await snap('safe')
    await command('guide')
    await action('rider' + id)
    await snap('call')
    await action('lend' + id)
    assert.equal((await get()).favours, 1 << id)
    await action('backrider')
    await snap('after')
    await start({ saved: 7, heard: (1 << 30) | 0x73, clock: 42 })
    await command('guide')
    await action('logcalls')
    await action('replayfm30')
    assert.equal((await get()).inbox & ((1 << 30) | 0x73), (1 << 30) | 0x73)
    await action('mute')
    const n = await page.evaluate(() => window.spoken.length)
    await action('replayfm0')
    assert.equal(await page.evaluate(() => window.spoken.length), n)
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}
try {
  await server?.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  for (const args of [
    ['ru', 0, 1280, 720, false],
    ['de', 1, 390, 844, false],
    ['de', 0, 568, 320, true],
    ['en', 0, 390, 844, false],
    ['en', 2, 844, 390, true],
    ['ru', 0, 320, 568, true],
    ['de', 1, 568, 320, true, true],
  ]) {
    await check(base, ...args)
    console.log(engine, ...args, 'call, diary and route passed')
  }
} finally {
  await browser.close()
  await server?.close()
}
