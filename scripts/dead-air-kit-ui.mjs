import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/loadouts-06/vite-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const errors = []
async function run(base, width, height, lang, flat, missing = false) {
  const touch = width < 960
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch })
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(10500)
  await page.addInitScript(
    ({ flat, missing, width }) => {
      const queue = []
      let now = 0
      window.requestAnimationFrame = (cb) => queue.push(cb)
      window.next = (ticks) => {
        for (let i = 0; i < ticks; i++) {
          now += 1000 / 30
          for (const cb of queue.splice(0)) cb(now)
        }
      }
      if (flat) {
        const ctx = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : ctx.call(this, name, ...args)
        }
      }
      if (missing) {
        for (const prop of ['localStorage', 'AudioContext', 'speechSynthesis', 'webkitAudioContext'])
          Object.defineProperty(window, prop, { value: undefined })
        return
      }
      window.voices = []
      Object.defineProperty(window, 'speechSynthesis', {
        value: Object.assign(new EventTarget(), {
          speak(u) {
            window.voices.push([u.lang, u.text])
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
      if (!localStorage.getItem('dead-air.tape.1')) {
        localStorage.setItem(
          'dead-air.tape.1',
          JSON.stringify({
            xp: 99,
            cash: 630,
            chapter: 2,
            hero: 0,
            unlocked: 3,
            attempts: 1,
            gear: [0, 1, 2],
            relations: [0, 1, 2, 0, 1, 2],
            ending: -1,
            best: { run: 549 },
          })
        )
        const position =
          width === 320
            ? { x: 0, z: 58, escort: 0, van: [{ x: 0, z: 58 }], target: 3, cleared: 1 }
            : width === 740
            ? { x: 0, z: 58 }
            : { x: -19, z: 44 }
        localStorage.setItem('dead-air.port.1', JSON.stringify(position))
      }
    },
    { flat, missing, width }
  )
  const next = (n) => page.evaluate((n) => window.next(n), n)
  const button = (name, attr = 'action') => page.locator('[data-' + attr + '="' + name + '"]:visible').first()
  const hit = async (name, attr) => {
    const b = button(name, attr)
    if (touch) await b.tap()
    else await b.click()
  }
  const port = (name) => hit(name, 'port')
  const get = () => page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.tape.1')))
  const shot = async (label) => {
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + '/kit-' + [engine, width, lang, label].join('-') + '.jpg',
        quality: 94,
      })
  }
  const check = async () => {
    const [pageSpill, panelSpill, controlSpill] = await page.evaluate(() => {
      const k = document.querySelector('#kit-rig')
      return [
        document.documentElement.scrollWidth - innerWidth,
        k.scrollWidth - k.clientWidth,
        Math.max(...Array.from(k.querySelectorAll('button'), (b) => b.scrollWidth - b.clientWidth)),
      ]
    })
    assert(
      Math.max(pageSpill, panelSpill, controlSpill) < 4,
      JSON.stringify({ width, lang, pageSpill, panelSpill, controlSpill })
    )
  }
  await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
  await hit('world')
  await page.locator('#port[data-view]').waitFor()
  await next(3)
  assert(!(await page.locator('#kit-hud').isVisible()))
  await port('map')
  await hit('mods')
  await check()
  await shot('initial')
  await hit('kit0')
  assert.equal(await button('kit3').getAttribute('aria-pressed'), 'true')
  await hit('kit4')
  assert.equal(await button('kit11').getAttribute('aria-pressed'), 'true')
  await check()
  await shot('courier')
  if (!missing) {
    assert.equal((await get()).kit, 0, 'preview cannot modify the saved loadout')
    const [spoken, text] = await page.evaluate(() => window.voices.at(-1))
    assert.equal(spoken.slice(0, 2), lang)
    assert(text.includes(await button('kit4').innerText()))
    await hit('mute')
    const before = await page.evaluate(() => window.voices.length)
    await hit('kit5')
    assert.equal(await page.evaluate(() => window.voices.length), before, 'mute applies to workshop')
    await hit('mute')
    await hit('kit2')
    assert.equal((await get()).kit, 0)
    await hit('kit0')
    await hit('kit6')
    await hit('lang')
    assert.equal(await button('kit6').getAttribute('aria-pressed'), 'true')
    await hit('lang')
    await hit('lang')
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
  }
  await hit('kit5')
  await check()
  await shot('escort')
  await hit('kit1')
  assert.equal(await button('kit0').getAttribute('aria-expanded'), 'false')
  if (!missing) {
    const profile = await get()
    assert.equal(profile.kit, 14)
    assert.equal(profile.xp, 99)
    assert.equal(profile.cash, 630)
    assert.deepEqual(profile.gear, [0, 1, 2])
    assert.equal(profile.best.run, 549)
    await hit('buy0')
    assert.deepEqual((await get()).gear, [1, 1, 2])
    assert.equal((await get()).cash, 530)
  }
  await hit('back')
  await next(3)
  assert.equal(await page.locator('#shell').getAttribute('data-screen'), 'world')
  assert.equal(await page.locator('[data-port=pulse] #kit-hud').count(), 1)
  await port('pulse')
  await next(4)
  await shot('mirror')
  const hud = page.locator('#kit-hud')
  const thrust = page.locator('#kit-thrust')
  assert.equal(await hud.getAttribute('data-tone'), 'field')
  assert(await hud.locator('svg').isVisible())
  if (width === 320) {
    // A narrow phone uses the same bindings. Earn a second pulse by moving
    // the group, then spend the charge by tapping its live control.
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await next(84)
    assert(await thrust.isVisible())
    assert.equal(await hud.getAttribute('data-tone'), 'ready')
    await shot('towing')
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
    await port('pulse')
    await next(5)
    assert.equal(await hud.getAttribute('data-tone'), 'field')
    assert.equal(
      await hud
        .locator('em')
        .first()
        .evaluate((n) => n.style.getPropertyValue('--kit-fill')),
      '0%'
    )
    await shot('replay')
  }
  await port('map')
  await hit('mods')
  await hit('kit0')
  await hit('kit15')
  await hit('kit18')
  await check()
  await hit('kit1')
  if (!missing) assert.equal((await get()).kit, 26)
  await hit('back')
  await next(300)
  await port('pulse')
  await next(3)
  await shot('lure')
  assert.equal(await hud.getAttribute('data-tone'), 'field')
  assert(await hud.locator('svg').isVisible())
  assert.equal(
    await button('pulse', 'port').evaluate((n) => n.scrollWidth <= n.clientWidth + 1),
    true,
    'timed field fits the existing control'
  )
  if (width === 740) {
    await port('map')
    await hit('mods')
    await hit('kit0')
    await hit('kit4')
    await hit('kit1')
    await hit('back')
    await next(245)
    await port('mount')
    await port('pulse')
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await next(19)
    await page.keyboard.up('w')
    await page.keyboard.down('d')
    await next(12)
    await shot('slide')
    assert.equal(await thrust.textContent(), 'Go!')
    assert.equal(await hud.getAttribute('data-tone'), 'field')
    await page.keyboard.up('d')
    await page.keyboard.down('w')
    await next(18)
    await shot('exit')
    assert.equal(await hud.getAttribute('data-tone'), 'ready')
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
    await page.keyboard.press('Space')
    await next(4)
    assert.equal(await hud.getAttribute('data-tone'), 'field')
  }
  if (!missing) {
    await page.reload()
    await hit('world')
    await next(4)
    await port('map')
    await hit('mods')
    await hit('kit0')
    assert.equal(await button(width === 740 ? 'kit17' : 'kit18').getAttribute('aria-pressed'), 'true')
    await hit('kit3')
    await hit('kit1')
    assert.equal((await get()).kit, 0)
  }
  console.log(
    engine,
    width,
    height,
    lang,
    flat ? 'map' : '3D',
    missing ? 'storage and audio absent' : 'speech, mute, purchase, reload'
  )
  await page.close()
}
try {
  if (server) await server.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  for (const test of [
    [320, 640, 'de', true],
    [390, 844, 'ru', false],
    [740, 360, 'en', true],
    [1280, 790, 'ru', false],
    [375, 700, 'en', true, true],
  ])
    await run(base, ...test)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  if (server) await server.close()
}
