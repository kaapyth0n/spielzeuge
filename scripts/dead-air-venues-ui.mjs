import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const portSave = 'dead-air.port.1'
const appSave = 'dead-air.tape.1'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/dead-air/vite-venues',
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const errors = []
async function visit(base, lang, width, height, hero, trip, film) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 1000, hasTouch: true })
  const snap = async (label) => {
    if (process.env.SHOTS)
      await page.screenshot({ path: process.env.SHOTS + '/' + lang + '-' + label + '.jpg', quality: 94 })
  }
  page.setDefaultTimeout(9000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-440))
  })
  await page.addInitScript(() => {
    const next = []
    let now = 0
    window.requestAnimationFrame = (cb) => next.push(cb)
    window.tick = (ms = 16.667) => {
      now += ms
      for (const cb of next.splice(0)) cb(now)
    }
    window.spoken = []
    Object.defineProperty(window, 'speechSynthesis', {
      value: Object.assign(new EventTarget(), {
        speak: (u) => window.spoken.push([u.lang, u.text]),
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
  })
  const touch = async (name, kind = 'action') =>
    page
      .locator('[data-' + kind + '="' + name + '"]:visible')
      .first()
      .tap()
  const command = (name) => touch(name, 'port')
  const pick = (name) => touch(name, 'choice')
  const state = (key = portSave) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const step = (ms = 100) => page.evaluate((dt) => window.tick(dt), ms)
  const walk = (key, metres) =>
    page.evaluate(
      ([code, metres]) => {
        const hit = (type) =>
          window.dispatchEvent(new KeyboardEvent(type, { code: 'Key' + code, bubbles: true, cancelable: true }))
        hit('keydown')
        for (let ms = (metres / 2.63) * 1000; ms > 0; ms -= 100) window.tick(Math.min(ms, 100))
        hit('keyup')
        window.tick(119)
        window.tick(119)
        window.tick(119)
      },
      [key, metres]
    )
  const sheet = async () => {
    const bounds = await page
      .locator('.pr-sheet')
      .evaluate((n) => [n.scrollWidth - n.clientWidth, n.getBoundingClientRect().right])
    assert.ok(bounds[0] < 3 && bounds[1] <= width + 2, 'horizontal overflow ' + bounds + ' at ' + width)
    for (const text of await page.locator('.pr-sheet [data-voice]').allTextContents())
      assert.ok(text.trim().length > 0)
  }
  const world = async () => {
    await touch('world')
    await page.locator('#port[data-view]').waitFor()
    await step()
    await step()
    assert.equal(await page.locator('#port').getAttribute('data-view'), '3d')
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
  }
  const examine = async (label, pattern, choice) => {
    const target = await page.locator('.pr-use').innerText()
    assert.match(target, pattern)
    await command('interact')
    await step()
    await sheet()
    await snap(label)
    const voice = await page.evaluate(() => window.spoken.at(-1))
    assert.equal(voice[0].slice(0, 2), lang)
    if (choice) {
      if (label === 'starter' || label === 'projector') {
        const before = (await state()).props
        await pick({ car: 'grid', grid: 'car', film: 'faces', faces: 'film' }[choice])
        await step()
        await sheet()
        await snap(label + '-preview')
        await pick(choice)
        await step()
        await sheet()
        assert.equal((await state()).props, before)
        await pick('keep-' + choice)
      } else await pick(choice)
      await step()
      await sheet()
      await snap(label + '-done')
    }
    await touch('closeport')
    await step()
  }
  async function enter(room, x, z) {
    await page.evaluate(
      ({ portSave, appSave, x, z, hero }) => {
        const p = JSON.parse(localStorage.getItem(portSave)) || {}
        localStorage.setItem(portSave, JSON.stringify({ ...p, x, z, room: 0, ride: false, clock: 80 }))
        localStorage.setItem(appSave, JSON.stringify({ ...JSON.parse(localStorage.getItem(appSave)), hero }))
      },
      { portSave, appSave, x, z, hero }
    )
    await page.reload()
    await world()
    await command('interact')
    await sheet()
    await snap('door' + room)
    await touch('inside')
    if (await page.locator('[data-cut=skip]').isVisible()) await touch('skip', 'cut')
    await step()
    await step()
    assert.equal((await state()).room, room)
    await snap('room' + room)
    await command('map')
    await sheet()
    assert.equal(await page.locator('.pr-sites > span').count(), 6)
    await snap('map' + room)
    await touch('closeport')
    await step()
  }
  try {
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await world()
    await command('map')
    await touch('closeport')
    await touch('back')
    await enter(8, 75, 41)
    await walk('D', 3.52)
    await examine('helmet', /шлем|helm/i, 'lift')
    await walk('A', 1.03)
    await walk('W', 2.33)
    await examine('mechanic', hero === 0 ? /руслан|ruslan/i : /вега|vega/i, 'dad')
    await walk('S', 2.33)
    await walk('A', 2.49)
    await walk('W', 1.64)
    await walk('A', 2.33)
    await examine('starter', /пуск|start/i, trip ? 'car' : 'grid')
    await walk('S', 1.7)
    await walk('A', 0.29)
    await examine('waybill', /путев|fahrten|driver/i)
    assert.equal((await state()).props, trip ? 11 : 13)
    await page.reload()
    await world()
    assert.equal((await state()).room, 8)
    await command('mount')
    await step()
    assert.equal((await state()).room, 0)
    await touch('back')
    await enter(1, -75, -49)
    await walk('A', 2.75)
    await examine('canister', /коробка|filmdose|film can/i, 'unpack')
    await walk('D', 4.58)
    await examine('projector', /проектор|projektor|projector/i, film ? 'film' : 'faces')
    await walk('A', 1.83)
    await walk('W', 5.97)
    await walk('D', 4.33)
    await examine('seat', /B14/i)
    await walk('A', 4.33)
    await walk('W', 1.44)
    await walk('A', 1.34)
    await examine('grom', /гром|grom/i, 'hand')
    await walk('A', 3.8)
    await command('interact')
    await step()
    await sheet()
    await snap('phone')
    for (const n of ['4', '1', '7', 'listen']) {
      await pick(n)
      await step()
      await sheet()
    }
    await snap('end')
    assert.match(await page.locator('#pr-dialog [data-voice]').innerText(), /Марта|Marta/)
    assert.equal((await state()).props, 1 | 8 | 16 | 128 | 256 | (trip ? 2 : 4) | (film ? 64 : 32))
    assert.equal((await state(appSave)).hero, hero)
    await touch('closeport')
    await command('map')
    await touch('outside')
    assert.equal((await state()).room, 0)
    console.log('B14', lang, width + '×' + height, hero, '3D, save/reload and two linked choices OK')
  } catch (error) {
    await snap('failure')
    const p = await state()
    console.error(
      lang,
      p && [p.room, p.rx, p.rz, p.props],
      (await page.locator('body').innerText()).slice(-900),
      errors
    )
    throw error
  } finally {
    await page.close()
  }
}
try {
  await server?.listen()
  const url = process.env.BASE_URL || server.resolvedUrls.local[0]
  await visit(url, 'ru', 1280, 720, 1, true, true)
  await visit(url, 'de', 390, 844, 0, false, false)
  await visit(url, 'en', 844, 390, 2, true, false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
