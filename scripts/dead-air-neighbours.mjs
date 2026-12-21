import { audioProbe, expectRecording } from './dead-air-audio-probe.mjs'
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
  if (!missing) await page.addInitScript(audioProbe)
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
  const line = async (label) => {
    const visit = page.locator('.ne-visit')
    assert.equal(await visit.getAttribute('data-speaker'), String(id))
    assert.equal(await visit.getAttribute('data-line'), label)
    const boxes = await page.locator('.ne-visit h2,.ne-visit .ne-words,.ne-visit button').evaluateAll((l) =>
      l.map((el) => {
        const b = el.getBoundingClientRect()
        return [b.x, b.y, b.right, b.bottom].map(Math.round)
      })
    )
    assert.ok(
      boxes.every(([x, y, r, d]) => x >= 0 && y >= -1 && r <= inner.w + 1 && d <= inner.h + 2),
      label + ' ' + JSON.stringify(boxes) + ' ' + width
    )
    await snap('worker-' + id + '-' + label)
  }
  const inner = { w: width, h: height }
  try {
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    if (!missing) {
      const [x, z] = [
        [-4.45, 52.92],
        [-28, -40.65],
        [-57.7, 43.91],
        [75, -43.1],
      ][id]
      await page.evaluate(([k, o]) => localStorage.setItem(k, JSON.stringify(o)), [key, { x, z, clock: 0, target: 7 }])
      await page.reload()
    }
    await ask()
    if (missing) {
      await page.keyboard.down('KeyW')
      await page.keyboard.down('KeyA')
      await pass(27)
      await page.keyboard.up('KeyA')
      await pass(9)
      await page.keyboard.up('KeyW')
      await pass(4)
    }
    if (!missing) {
      await command('map')
      await snap('map-' + id)
      assert.equal(await page.locator('.ne-list button').count(), 4)
      await action('lookfor' + id)
      await pass(2)
      const name = [/Ас[яЯ]|Asja|Asya/i, /Лев|Lew|Lev/i, /Тая|Taja|Taya/i, /Марек|Marek/i][id]
      assert.match(await page.locator('#pr-hint').innerText(), name)
      assert.equal((await get()).target, 7)
    }
    await snap('worker-' + id + '-before')
    const second = await page.locator('[data-port=chat]').isVisible()
    const prompt = page.locator(second ? '[data-port=chat]' : '.pr-use [data-port=interact]')
    const title = await prompt.textContent()
    assert.match(title, [/Ас[яЯ]|Asja|Asya/i, /Лев|Lew|Lev/i, /Тая|Taja|Taya/i, /Марек|Marek/i][id])
    if (width > 900) await page.keyboard.press(second ? 'KeyU' : 'KeyE')
    else await command(second ? 'chat' : 'interact')
    await pass(12)
    await line('meet')
    const words = page.locator('.ne-words'),
      first = await words.innerText()
    if (!missing) {
      assert.equal((await get()).street, 1 << (2 * id))
      await expectRecording(page, lang, ['asya', 'lev', 'taya', 'marek'][id] + '-hello')
    }
    await action('lang')
    assert.notEqual(await words.innerText(), first)
    await action('lang')
    await action('lang')
    await page.keyboard.press('Digit1')
    await pass(8)
    await line('story')
    const quote = await page.locator('.ne-echo').innerText()
    await action('lang')
    assert.notEqual(quote, await page.locator('.ne-echo').innerText())
    await action('lang')
    await action('lang')
    await pass(30)
    await snap('worker-' + id + '-reaction')
    await action('converse0')
    await pass(36)
    await line('choose')
    await action('converse' + (id % 2))
    await pass(32)
    await line('onward')
    await action('converse0')
    await pass(2)
    if (!missing) {
      const state = await get()
      assert.equal(state.street, (2 + (id % 2)) << (2 * id))
      assert.equal(state.target, 7)
      assert.equal(state.fitted, 0)
      assert.equal(state.listensOnFoot, 1 << id)
      assert.doesNotMatch(
        await page.locator('#pr-hint').innerText(),
        [/Ася|Asja|Asya/i, /Лев|Lew|Lev/i, /Тая|Taja|Taya/i, /Марек|Marek/i][id]
      )
      await page.reload()
      await ask()
    }
    await page.keyboard.press('KeyU')
    await pass(5)
    await line('return')
    await action('converse0')
    await action('converse' + (1 - (id % 2)))
    await action('converse0')
    if (!missing) assert.equal((await get()).street, (3 - (id % 2)) << (2 * id))
    if (flat && id === 3) {
      // The port runs on the test clock but dialogue plays in real time.
      // Let both people finish before advancing to the next street corner.
      const finish = async (before) => {
        await expectRecording(page, lang, undefined, before)
        await page.waitForFunction(
          (index) => window.recordings.slice(index).every((r) => r.ended && !r.stopped),
          before,
          { polling: 40, timeout: 18000 }
        )
      }
      const seed = async (patch) => {
        if (await page.locator('.pr-sheet').count()) await action('closeport')
        await action('back')
        await page.locator('[data-action=world]').waitFor()
        await page.evaluate(([k, o]) => localStorage.setItem(k, JSON.stringify(o)), [key, patch])
        await page.reload()
        await ask()
        await finish(0)
      }
      const radio = page.locator('#pr-air')
      const latest = async () => {
        const seen = []
        for (let i = 0; i < 42; i++) {
          const before = await page.evaluate(() => window.recordings.length)
          await pass(10)
          if (!(await radio.isVisible())) continue
          const phrase = await radio.locator('span').innerText()
          const event = await radio.getAttribute('data-cue')
          if (!seen.includes(phrase)) {
            assert.ok(event.startsWith('street0:'), event)
            seen.push(phrase)
            if (process.env.SHOTS) await page.waitForTimeout(280)
            await snap('pair-' + seen.length)
            await finish(before)
          }
        }
        return seen
      }
      const common = { clock: 31, x: 66, z: -43.6, heard: 0x7fffffff, inbox: 0x7fffffff }
      await seed(common)
      await pass(14)
      assert.equal(await radio.isVisible(), false)
      const heard = await latest()
      assert.equal(heard.length, 2, JSON.stringify(heard))
      assert.deepEqual(await latest(), [])
      assert.equal((await get()).inbox, 0x7fffffff)
      await seed({ ...common, fitted: 192, street: 192 })
      const after = await latest()
      assert.ok(after.every((s) => !heard.includes(s)))
      assert.equal(after.length, 2, JSON.stringify(after))
      await seed({ ...common, lifted: true, fitted: 192, street: 192 })
      const kindness = await latest()
      assert.equal(kindness.length, 2, JSON.stringify(kindness))
      assert.match(kindness[0], /Смотритель|Wächter|Warden/i)
      assert.ok(kindness.every((s) => ![...heard, ...after].includes(s)))
      assert.equal((await get()).lifted, true)
      await seed({ ...common, ride: true })
      assert.deepEqual(await latest(), [])
      // Lev and the clinic use independent buttons when they share the same doorway.
      await seed({ clock: 0, x: -29.36, z: -39.25 })
      assert.ok(await page.locator('[data-port=chat]').isVisible())
      await snap('shared-door')
      await command('chat')
      assert.equal(await page.locator('.ne-visit').getAttribute('data-speaker'), '1')
      await action('closeport')
      await page.keyboard.press('KeyE')
      assert.equal(await page.locator('.ne-visit').count(), 0)
      assert.equal(await page.locator('.pr-sheet').count(), 1)
      console.log('market pair, new reply, quiet ride, competing priorities', width)
    }
    assert.deepEqual(errors, [])
  } catch (error) {
    console.log(
      'on',
      engine,
      lang,
      id,
      width,
      height,
      await page.locator('#port').getAttribute('class'),
      await page.locator('.pr-use').first().textContent()
    )
    throw error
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
    ['en', 2, 844, 390, false],
    ['ru', 3, 1536, 864, !!process.env.FAST],
    ['de', 3, 320, 568, true],
    ['de', 1, 568, 320, true],
    ['en', 0, 390, 844, true, true],
  ]) {
    if (process.env.ONLY && !process.env.ONLY.split(' ').includes(String(args[2]))) continue
    await check(base, ...args)
    console.log(engine, ...args, 'portrait, choice, return, redirect')
  }
} finally {
  await browser.close()
  await server?.close()
}
