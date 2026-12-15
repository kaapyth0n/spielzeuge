import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/vite-cabs-' + engine,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
})
const { script } = await server.ssrLoadModule('/src/dead-air/voice-lines.ts')
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const key = 'dead-air.port.1'
async function check(base, lang, id, width, height, flat, reduce = false) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 1000, hasTouch: true })
  page.setDefaultTimeout(7500)
  const errors = []
  page.on('pageerror', (err) => {
    console.error(err.message)
    errors.push(err.message)
  })
  page.on('response', (r) => {
    if (r.url().includes('/dead-air/') && r.status() >= 400) errors.push(r.url())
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
        window.spoken = []
        Object.defineProperty(window, 'speechSynthesis', {
          value: Object.assign(new EventTarget(), {
            speak(u) {
              window.spoken.push([u.lang, u.text])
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
    { flat, missing: false }
  )
  const get = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const pass = (n) => page.evaluate((n) => window.pass(n), n)
  const caption = async (panel, lines) => {
    const line = page.locator(panel + ' [data-voice]:visible')
    assert.equal(await line.textContent(), script['fare-' + lines[id]][lang])
  }
  const street = async (lines) => {
    assert.equal(await page.locator('.pr-alert').textContent(), script['fare-' + lines[id]][lang])
  }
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
    if (reduce) await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await ask()
    const [site, x, z, goal, nx, nz] = [
      [3, 13, 39, 4, -31, -39],
      [19, -44, 49, 1, -75, -49],
      [13, -53, 70, 2, 75, -49],
    ][id]
    await pass(5)
    await start({ x, z, target: site, dispatch: flat ? 1 << (id * 4) : 511, clock: 75, bearing: -0.42 })
    assert.equal((await get()).taxi, 0)
    await command('guide')
    assert(await page.locator('.tx-book').isVisible())
    await snap('book')
    await action('way' + site)
    await pass(3)
    await snap('street')
    await command('interact')
    await action('payphone')
    await pass(9)
    await snap('clue')
    const text = async () => page.locator('.tx-talk').innerText()
    const first = await text()
    if (!flat) {
      assert.equal(await page.locator('.tx-tags button').count(), 3)
      const witnesses = []
      for (let i = 0; i < 3; i++) {
        await action('overhear' + i)
        witnesses.push(await page.locator('.tx-panel p').innerText())
      }
      assert.equal(new Set(witnesses).size, 3)
    }
    await action('station' + (goal === 4 ? 2 : 4))
    await pass(6)
    const hint = await text()
    assert.notEqual(hint, first)
    assert.equal((await get()).taxi, 0)
    if (id === 1) await page.keyboard.press('1')
    else await action('station' + goal)
    await pass(13)
    await snap('answered')
    const home = await text()
    assert.notEqual(home, first)
    assert.notEqual(home, hint)
    assert.equal((await get()).taxi, 1 << id)
    assert.equal(await page.locator('[data-action^=station]').count(), 0)
    await action('cabride')
    assert.equal((await get()).x, nx)
    assert.equal((await get()).z, nz)
    await pass(5)
    await caption('.tx-route', ['ward', 'screen', 'quay'])
    await snap('bridge')
    if (!flat) {
      await pass(34)
      await snap('midway')
      await pass(25)
      await snap('lights')
    }
    await pass(78)
    assert.equal(await page.locator('.pr-sheet').count(), 0)
    await snap('arrival')
    await command('guide')
    await action('visitfare' + id)
    await street(['cup', 'reel', 'watch'])
    assert.equal((await get()).target, goal)
    await command('interact')
    // The passenger must be reachable without scrolling on small screens.
    // Keep the existing story and the return phone accessible.
    const [echo, ex, ez] = [
      [14, -22, 28],
      [16, -88, -78],
      [15, 91, -14],
    ][id]
    const story = id ? 'lead' : 'supply'
    assert(await page.locator('.hot[data-action=' + story + ']').isVisible())
    assert(
      await page.locator('[data-action=meetfare]').evaluate((button) => {
        const box = button.getBoundingClientRect()
        return button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
      }),
      'passenger action below the fold'
    )
    assert(await page.locator('[data-action=payphone]').isVisible())
    await action('meetfare')
    await caption('.tx-visit', ['knock', 'voices', 'seats'])
    await snap('request')
    assert.equal((await get()).known & (1 << echo), 0)
    assert.equal(await page.locator('[data-action^=setfare]').count(), 0)
    await action('findecho')
    await street(['alley', 'station', 'beacon'])
    const marked = await get()
    assert.equal(marked.target, echo)
    assert(marked.known & (1 << echo))
    assert.equal(marked.found, 0)

    // Move just the player. All flags come from the preceding UI actions.
    await start({ ...marked, x: ex, z: ez })
    await command('interact')
    await caption('.port-talk', ['echo-lock', 'echo-chorus', 'echo-dock'])
    assert(await page.locator('[data-action=keep].hot').isVisible())
    await action('bringecho')
    await street(['backward', 'backstage', 'backdock'])
    const carrying = await get()
    assert.equal(carrying.target, goal)
    assert.equal(carrying.found, 1 << echo)
    assert.equal(carrying.afterglow, 0)
    await start({ ...carrying, x: nx, z: nz })
    await command('interact')
    await action('meetfare')
    await caption('.tx-visit', ['door', 'credits', 'seventh'])
    assert.equal(await page.locator('[data-action=findecho]').count(), 0)
    for (const choice of [1, 2]) {
      if (choice === 2 && !flat) await page.keyboard.press('2')
      else await action('setfare' + choice)
      await pass(4)
      await caption('.tx-visit', choice === 1 ? ['lamp', 'hands', 'lights'] : ['blanket', 'kite', 'boats'])
      assert.equal(await page.locator('.tx-hands [aria-pressed=true]').getAttribute('data-action'), 'setfare' + choice)
      assert.equal((await get()).afterglow, choice << (id * 2))
      await snap('choice' + choice)
    }
    await action('closeport')
    await command('interact')
    await action('payphone')
    assert.equal(await text(), home)
    await action('cabride')
    await caption('.tx-route', ['bus', 'fish', 'rain'])
    await action('closeport')
    assert.equal((await get()).x, x)
    assert.equal((await get()).z, z)
    const save = await get()
    await start(save)
    assert.equal((await get()).afterglow, 2 << (id * 2))
    await command('interact')
    await action('payphone')
    assert.equal(await text(), home)
    await action('closeport')
    await start({ ...save, job: 0, seconds: 50 })
    await command('interact')
    if (await page.locator('[data-action=payphone]').count()) {
      await action('payphone')
      assert(await page.locator('[data-action=cabride]').isDisabled())
    }
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}
try {
  if (!process.env.BASE_URL) await server.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  for (const args of [
    ['ru', 0, 1440, 810, false],
    ['de', 1, 390, 844, false],
    ['en', 2, 844, 390, true],
    ['de', 1, 320, 568, true],
    ['ru', 2, 568, 320, true],
    ['en', 0, 1100, 640, false, true],
  ].slice(0, Number(process.env.CAB_COUNT) || 6)) {
    await check(base, ...args)
    console.log(engine, ...args, 'call, ride, tape, both choices, return, reload and jobs passed')
  }
} finally {
  await browser.close()
  await server.close()
}
