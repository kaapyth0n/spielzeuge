// Play through a new profile using visible UI controls, real input bindings and
// the production game loop. Only the animation clock and random seed are fixed.
import { pilot } from './dead-air-pilots.mjs'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const server = process.env.BASE_URL
  ? null
  : await createServer({
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
let browser
try {
  await server?.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  const launch = process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : existsSync(chromium.executablePath())
    ? {}
    : { channel: 'chrome' }
  browser = process.env.ENGINE === 'webkit' ? await webkit.launch() : await chromium.launch(launch)
  const mobile = process.env.MOBILE === '1'
  const software = process.env.SOFTWARE === '1'
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    isMobile: mobile,
    hasTouch: mobile,
  })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript((software) => {
    if (software) {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (name, ...args) {
        return name === 'webgl2' ? null : get.call(this, name, ...args)
      }
    }
    const queue = []
    let now = 0
    window.requestAnimationFrame = (cb) => queue.push(cb)
    window.nextFrame = (ticks) => {
      now += (ticks * 1000) / 60 + 0.00001
      for (const cb of queue.splice(0)) cb(now)
    }
    Math.random = () => 42.5 / 1e8
  }, software)
  await page.goto(new URL('/dead-air/', base).href)
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.tape.1')))
  const button = (action) => page.locator('[data-action="' + action + '"]').first()
  const click = (action) => (mobile ? button(action).tap() : button(action).click())
  const screen = () => page.locator('#shell').getAttribute('data-screen')
  // The animation clock is paused between inputs. Use the player's skip
  // button for each new scene. Repeat visits may go straight through.
  const skipScene = async () => {
    const skip = page.locator('[data-cut=skip]')
    if (await skip.isVisible()) await (mobile ? skip.tap() : skip.click())
  }

  async function tune(freq) {
    await click('dial')
    assert.ok(await button('tuned').isDisabled())
    const before = (await save())?.cash ?? 0
    for (let i = 0; i < 3; i++) {
      const current = Number(await page.locator('.dial strong').nth(i).innerText())
      const step = (Number(freq[i]) - current + 10) % 10
      for (let k = 0; k < Math.min(step, 10 - step); k++) await click((step < 6 ? 'plus' : 'minus') + i)
    }
    await click('tuned')
    await skipScene()
    assert.equal((await save()).cash, before + 50)
  }

  async function checkTouchPad(mode) {
    const bits = ['1', '2']
    if (mode !== 'top' && mode !== 'drive') bits.push('4')
    if (mode !== 'top') bits.push('8')
    bits.push('16', '32')
    if (['idle', 'brawl', 'duel'].includes(mode)) bits.push('48')
    assert.equal(await page.locator('.pad button:visible').count(), bits.length)
    // Tap each control before advancing the countdown. Observe the actual
    // pointer handler, including reset on release, in each phone orientation.
    await page.evaluate((count) => {
      const log = (window.pressLog = [])
      const read = () => {
        log.push(document.querySelector('.pad .pressed')?.dataset.bit)
        if (log.length === count) window.removeEventListener('pointerdown', read)
      }
      window.addEventListener('pointerdown', read)
    }, bits.length)
    for (const bit of bits) await page.locator('[data-bit="' + bit + '"]').tap()
    assert.deepEqual(await page.evaluate(() => window.pressLog), bits)
    assert.equal(await page.locator('.pad .pressed').count(), 0)
  }

  async function mission(mode) {
    await click('launch')
    await skipScene()
    assert.equal(await screen(), 'play')
    if (mobile) {
      const bounds = await page.locator('#game').boundingBox()
      assert.ok(bounds.width >= 300 && bounds.height > 155, 'playfield too small: ' + JSON.stringify(bounds))
      await checkTouchPad(mode)
    }
    if (mode === 'idle') {
      await click('pause')
      assert.equal(await page.locator('.overlay').count(), 1)
      await click('pause')
    }
    const profile = await save()
    const gear = ['side', 'top', 'drive'].includes(mode) ? 0 : ['run', 'fly'].includes(mode) ? 1 : 2
    const power = profile.gear[gear] + Number(profile.xp >= 600) + Number(profile.relations.includes(3))
    const record = mode === 'idle' ? [] : await pilot(mode, { ...profile, power })
    const ticks = await page.evaluate((record) => {
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX']
      let prior = 0,
        tick = -120
      function set(mask) {
        for (const [index, code] of keys.entries()) {
          const bit = 1 << index
          if ((mask ^ prior) & bit) {
            window.dispatchEvent(new KeyboardEvent(mask & bit ? 'keydown' : 'keyup', { code, bubbles: true }))
          }
        }
        prior = mask
      }
      const at = (t) => record[t] || 0
      while (document.querySelector('#game') && !document.querySelector('[data-cut=skip]') && tick < 16000) {
        const mask = at(tick)
        set(mask)
        // The game caps catch-up at 120 ms, so combine at most 7 identical ticks.
        let batch = 1
        while (batch < 7 && at(tick + batch) === mask) batch++
        window.nextFrame(batch)
        tick += batch
      }
      set(0)
      return tick
    }, record)
    const closing = page.locator('.cut:not(.cut-finished)')
    assert.equal(await closing.getAttribute('data-shot'), mode === 'idle' ? 'brawl' : mode)
    assert.equal(await closing.getAttribute('data-phase'), mode === 'idle' ? 'loss' : 'win')
    if (software) {
      await page.evaluate(() => {
        for (let i = 0; i < 13; i++) window.nextFrame(6)
      })
      const source = await closing.locator('img').evaluate(async (img) => {
        await img.decode()
        return new URL(img.currentSrc).pathname
      })
      const { width, height } = page.viewportSize()
      const name = ['drive', 'fly', 'side', 'top', 'jump'].includes(mode)
        ? mode + '-proof'
        : mode === 'idle'
        ? 'brawl-loss'
        : mode + '-win'
      assert.equal(source, '/dead-air/film/' + (width < height ? 'tall-' : '') + name + '.webp')
    }
    await skipScene()
    assert.equal(await screen(), 'result', mode)
    const result = await page.locator('.result h1').innerText()
    const saved = await save()
    console.log(mode, result, ticks, 'ticks, chapter', saved.chapter, 'XP', saved.xp, 'credits', saved.cash)
    return saved
  }

  async function gear(id) {
    await click('mods')
    if (id === 0) {
      await click('hero2')
      assert.equal((await save()).hero, 2)
    }
    await click('buy' + id)
    assert.equal((await save()).gear[id], 1)
    await click('back')
  }

  async function bond(id) {
    await click('people')
    await click('date' + id)
    await skipScene()
    await click('place' + ((id + 1) % 3))
    await click('talk')
    await click('place' + (id % 3))
    await click('answer1')
    await click('talk')
    await click('answer0')
    await click('gift')
    assert.equal((await save()).relations[id], 3)
    await click('people')
    await click('back')
  }

  await click('mute')
  await click('story')
  const modes = ['brawl', 'side', 'jump', 'top', 'duel', 'run', 'drive', 'fly']
  for (const [chapter, mode] of modes.entries()) {
    if (mobile && chapter === 3) await page.setViewportSize({ width: 740, height: 360 })
    if (mobile && chapter === 6) await page.setViewportSize({ width: 320, height: 640 })
    assert.equal(await screen(), 'story')
    const freq = { 0: '899', 3: '742', 7: '107' }[chapter]
    if (freq) await tune(freq)
    if (chapter === 0) {
      const attempt = await mission('idle')
      assert.equal(attempt.chapter, 0)
      assert.equal(attempt.attempts, 1)
      assert.equal(attempt.xp, 40)
    }
    if (chapter === 1) {
      await gear(0)
      await bond(0)
      await bond(1)
      await click('lang')
    }
    if (chapter === 2) await gear(2)
    if (chapter === 3) {
      await gear(1)
      const old = await save()
      await page.reload()
      await click('story')
      assert.deepEqual(await save(), old)
      assert.equal(await page.locator('html').getAttribute('lang'), 'de')
    }
    if (chapter === 5) await click('lang')
    const current = await mission(mode)
    assert.equal(current.chapter, chapter + 1, mode + ' did not advance')
    assert.equal(current.attempts, 0)
    assert.ok(current.best[mode] > 0)
    await click('story')
  }
  await click('end')
  await skipScene()
  const endings = []
  for (const i of [0, 1, 2]) {
    if (i) await click('choose')
    await click('ending' + i)
    assert.equal((await save()).ending, i)
    endings.push(await page.locator('.ending [data-voice]').innerText())
  }
  assert.equal(new Set(endings).size, 3)
  const earned = await save()
  await page.reload()
  await click('story')
  await click('end')
  assert.equal(await page.locator('.ending [data-voice]').innerText(), endings[2])
  await click('again')
  const next = await save()
  assert.deepEqual(next, { ...earned, chapter: 0, ending: -1, attempts: 0, unlocked: 0 })
  assert.equal(await button('dial').isVisible(), true)
  assert.deepEqual(errors, [])
  console.log(
    'DEAD AIR • eight missions, three signals, retry, upgrades, two dates, three endings and next season passed'
  )
} finally {
  await browser?.close()
  await server?.close()
}
