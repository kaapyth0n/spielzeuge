import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { mkdir } from 'node:fs/promises'
import { pilot, launch, roofs, locals, dist, residentAt, post } from './dead-air-loft-pilot.mjs'
if (process.env.SHOTS) await mkdir(process.env.SHOTS, { recursive: true })
const fromStart = pilot()
fromStart.track(launch[0], 110, () => dist(fromStart.p, launch[0]) < 0.6, true)
fromStart.step({}, 10)
const script = pilot({ x: launch[0].x, z: launch[0].z })
const { g, p, q, step, track, clips } = script
step({}, 12)
step({ z: -1, jump: true }, 6)
step({ z: -1 }, 136)
step({}, 81)
track(locals[0], 110, () => dist(p, locals[0]) < 1.38)
step({}, 18)
assert.equal(residentAt(g)?.id, 0)
const first = clips.splice(0)
post(g, 'accept')
const path = [{ x: -18, z: 59 }, { x: -26, z: 49 }, roofs[6]]
step({ ...script.aim(path[0]), jump: true })
for (const at of path) track(at, 420, () => dist(p, at) < 1.9 || q.roof >= 0 || !q.active, false, 6)
step({}, 104)
track(locals[1], 108, () => dist(p, locals[1]) < 1.2)
step({}, 18)
assert.equal(residentAt(g)?.id, 1)

const server = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/loft-08/vite-live-' + (process.env.ENGINE || 'chromium'),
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
  page.setDefaultTimeout(18000)
  page.on('pageerror', (err) => errors.push(err.message))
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
        localStorage.setItem('dead-air.port.1', JSON.stringify({ x: 4.1, z: 50.1 }))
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
  async function world() {
    await page.evaluate(() => (window.pad.buttons[0].pressed = true))
    await click('world')
    await page.locator('#port[data-view]').waitFor()
    const actual = await page.locator('#port').getAttribute('data-view')
    if (flat || engine === 'chromium') assert.equal(actual, flat ? 'map' : '3d')
    await pass('', 1)
    await page.evaluate(() => (window.pad.buttons[0].pressed = false))
    await page.evaluate(() => window.frame(60))
    assert.equal(await page.locator('.pr-sheet').count(), 0, 'held A should not open map')
    return actual
  }
  async function panel() {
    const sheet = page.locator('.pr-sheet')
    await sheet.waitFor()
    const spill = await sheet.evaluate((el) => el.scrollWidth - el.clientWidth)
    assert.ok(spill < 3, 'overflow ' + spill + 'px ' + lang + ' ' + width)
  }

  const fly = async (seq, label) => {
    const first = seq[0].input.jump
    if (first) await click('jump', 'skill')
    await page.evaluate((row) => {
      for (const { ticks, input } of row) {
        window.pad.axes = [input.x, input.z, 0, 0]
        window.pad.buttons[5].pressed = input.sprint
        for (let i = 0; i < ticks; i += 6) window.frame((Math.min(ticks - i, 6) * 1000) / 60)
      }
      window.pad.axes = [0, 0, 0, 0]
      window.pad.buttons[5].pressed = false
    }, seq)
    await grab(label)
  }
  const route = new URL('/dead-air/?lang=' + lang, base)
  try {
    await page.goto(route.href)
    await page.locator('[data-action=world]').first().waitFor()
    const actual = await world()
    if (missing) await fly(fromStart.clips, 'walk')
    await grab('updraft')
    await fly(first.slice(1, 2), 'lift')
    // Resume on the next recorded flight tick even when storage is unavailable.
    if (await page.locator('[data-cut=skip]').isVisible()) await click('skip', 'cut')
    await fly([{ ticks: 127, input: first[2].input }], 'air')
    await fly([{ ticks: 9, input: first[2].input }, ...first.slice(3)], 'Lina')
    assert.ok(
      (await page.locator('.pr-use').innerText()).includes(['Лина', 'Lina', 'Lina'][['ru', 'de', 'en'].indexOf(lang)])
    )
    await command('interact')
    await panel()
    await grab('letter')
    if (!missing) {
      assert.ok((await page.evaluate(() => window.voices)).some(([l, t]) => l.slice(0, 2) === lang && t.length > 36))
      await click('mute')
    }
    await click('carrymail')
    if (!missing) assert.equal((await get()).loft.mail, 0)
    await fly(clips.slice(0, 18), 'flight')
    await fly(clips.slice(18), 'Ivo')
    // Like a player, use the on-screen arrow for the last few steps.
    // The stick deadzone and wind are slightly different on every approach.
    for (let i = 0; i < 6 && !(await page.locator('[data-port=interact]:visible').count()); i++) {
      const angle = await page.locator('#pr-next svg').evaluate((n) => parseFloat(n.style.transform.slice(7)))
      assert.ok(Number.isFinite(angle))
      await fly(
        [
          { ticks: 18, input: { x: Math.sin(angle), z: -Math.cos(angle), sprint: false } },
          { ticks: 10, input: { x: 0, z: 0, sprint: false } },
        ],
        'IvoNear'
      )
    }
    await command('interact')
    await panel()
    await grab('offer')
    await click('beacon')
    await panel()
    await grab('delivered')
    if (!missing) {
      const s = (await get()).loft
      assert.equal(s.deck, 6)
      assert.equal(s.quests, 1)
      assert.equal(s.clean, 1)
      assert.equal(s.beacons, 2)
      assert.equal(s.rings, 17)
    }
    await click('closeport')
    await command('map')
    await panel()
    await grab('chart')
    await click('postlog')
    await panel()
    await grab('log')
    await click('lang')
    assert.notEqual(await page.locator('html').getAttribute('lang'), lang)
    await click('closeport')
    if (!missing) {
      await page.reload()
      await world()
      await command('map')
      assert.equal((await get()).loft.deck, 6)
      await grab('resume')
    }
    console.log(
      lang,
      width,
      height,
      actual,
      'controller, touch, updraft, two rings and rooftops, pay choice, map, language',
      missing ? 'storage unavailable' : 'save and reload'
    )
  } catch (e) {
    await grab('failure')
    console.error(
      errors,
      await page
        .locator('#port')
        .innerText()
        .then((x) => x.slice(0, 640))
        .catch(() => ''),
      missing ? '' : await get()
    )
    throw e
  } finally {
    await page.close()
  }
}
try {
  await server?.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  await check(base, 'en', 320, 568, true)
  await check(base, 'ru', 844, 390, true, true)
  await check(base, 'de', 390, 844, false)
  await check(base, 'ru', 1280, 720, false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
