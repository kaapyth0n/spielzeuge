import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { hearRun, runAudio } from './dead-air-run-audio.mjs'

// A fixed recording of keyboard inputs for seed 42. Each character holds
// the direction and button mask for 12 ticks. The game drives every rider.
const ride =
  'gggggg00w4ggg00yiik0ooooo0000gggog0000gggog00000gggy22o44kk8ooo000ggooggw400g0gggyiio4kkk888oo000ggogggg0008ggw4g000gggyii488oooo0000gggoggg0000gw400g0gggoggg000wkgg00ggoogw4ggg000gyi4k80000ggoggw4ggg00000000000'
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/dock-' + engine,
  logLevel: 'error',
  server: { host: '127.0.0.1', open: false, hmr: false, watch: null },
})
const { script } = await server.ssrLoadModule('/src/dead-air/voice-lines.ts')
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const errors = []
const name = (id) => script['dock-' + id]
async function check(base, lang, width, height, mode = 'ride') {
  const label = [engine, lang, width, height, mode].join('-')
  const missing = mode === 'silent',
    fallback = mode === 'fallback',
    coach = mode === 'coach',
    touch = width < 1000
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    serviceWorkers: 'block',
  })
  page.setDefaultTimeout(12500)
  page.setDefaultNavigationTimeout(40000)
  page.on('pageerror', (e) => errors.push(label + ' ' + e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errors.push(m.text().slice(-160))
  })
  const snap = async (id) => {
    if (shots) await page.screenshot({ path: shots + '/' + label + '-' + id + '.png' })
  }
  const press = async (act, key = 'action') => {
    const b = page.locator('[data-' + key + '="' + act + '"]:visible').first()
    if (touch) await b.tap()
    else await b.click()
  }
  const run = (ticks) => page.evaluate((n) => window.advance(n), ticks)
  const tape = () => page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.tape.1')))
  const hear = async (id, l = lang) => {
    if (!missing) await hearRun(page, l, name(id), fallback)
  }
  const open = async () => {
    await page.locator('#port[data-view]').waitFor()
    await run(14)
    await press('interact', 'port')
    await page.locator('[data-action="intercom0"]').first().waitFor()
  }
  try {
    if (!missing) await runAudio(page)
    if (fallback) await page.route('**/dead-air/voices/*/dock-*.mp3*', (r) => r.abort())
    await page.addInitScript(
      ({ mode, ride }) => {
        if (mode === 'coach') {
          const native = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (name, ...args) {
            return name === 'webgl2' ? null : native.call(this, name, ...args)
          }
          const write = CanvasRenderingContext2D.prototype.fillText
          window.railCues = []
          CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
            if (this.canvas.id === 'game' && String(text).includes('B (X)')) window.railCues.push(text)
            write.call(this, text, ...args)
          }
        }
        let q = [],
          now = 0,
          last = 0
        window.requestAnimationFrame = (cb) => q.push(cb)
        window.advance = (n, command = 0) => {
          const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX']
          keys.forEach((code, j) => {
            const bit = 1 << j
            if ((last ^ command) & bit)
              window.dispatchEvent(new KeyboardEvent(command & bit ? 'keydown' : 'keyup', { code, bubbles: true }))
          })
          last = command
          while (n > 0) {
            const step = Math.min(n, 6)
            now += (step * 1000) / 60 + 0.000001
            n -= step
            for (const f of q.splice(0)) f(now)
          }
        }
        let i = 0
        window.playUntil = (end) => {
          for (; i < end; ++i) window.advance(12, parseInt(ride[i] || '0', 36))
        }
        if (mode === 'silent') {
          for (const n of ['localStorage', 'AudioContext', 'webkitAudioContext', 'speechSynthesis'])
            Object.defineProperty(window, n, { value: undefined })
          return
        }
        localStorage.setItem('dead-air.cuts', 'off')
        if (localStorage.getItem('dead-air.tape.1')) return
        localStorage.setItem(
          'dead-air.port.1',
          JSON.stringify({
            x: 13,
            z: 39,
            target: 7,
            visitedPort: true,
            clock: 4,
            inbox: (1 << 30) | (1 << 4),
            heard: 1 << 30,
            lastCall: 4,
          })
        )
        localStorage.setItem(
          'dead-air.tape.1',
          JSON.stringify({
            xp: 128,
            cash: 310,
            chapter: 2,
            hero: 1,
            unlocked: 3,
            attempts: 1,
            gear: [0, 1, 0],
            relations: [0, 2, 0, 0, 0, 0],
            ending: -1,
            best: { run: 129 },
            dockLights: mode === 'ride' || mode === 'coach' ? 0 : 7,
          })
        )
      },
      { mode, ride }
    )
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await page.evaluate(() => document.fonts.ready)
    if (mode === 'ride' || missing || coach) {
      await press('arcade')
      await press('mode2')
      const riders = new Set()
      for (let i = 0; i < 3; i++) {
        await run(8)
        riders.add(await page.locator('[data-action=bikePilot]').innerText())
        await press('bikePilot')
      }
      assert.equal(riders.size, 3)
      await press('bikePilot')
      await page.evaluate(() => {
        const original = Math.random
        Math.random = () => 42.1 / 1e8
        document.querySelector('[data-action=launch]').click()
        Math.random = original
      })
      if (missing) {
        for (let i = 0; i < 500 && !(await page.locator('#game').count()); ++i) await run(6)
      }
      await page.locator('#game').waitFor()
      await run(24)
      await hear('start')
      await run(96)
      const lane = page.locator('.dock-air')
      assert((await lane.innerText()).includes(name('start')[lang]))
      if (coach) {
        // Make no inputs. The first rail passes by, the radio explains
        // how to catch the next one and the debrief uses actual impacts.
        if (shots) {
          let snapped = false
          for (let i = 0; i < 34; ++i) {
            await run(12)
            if (!snapped && (await page.evaluate(() => window.railCues.length > 0))) {
              await snap('approach')
              snapped = true
            }
          }
        } else await run(408)
        assert((await lane.innerText()).includes(name('rail')[lang]), await lane.innerText())
        await hear('rail')
        await snap('rail')
        for (let i = 0; i < 50 && !(await page.locator('.race-tip').count()); ++i) await run(90)
        const cues = await page.evaluate(() => window.railCues)
        assert(cues.some((word) => word.includes('РЕЛЬС')))
        assert(cues.some((word) => word.includes('ПРЫГАЙ')))
        const tip = page.locator('.race-tip')
        await tip.waitFor()
        for (const word of [/Удары о (барьеры|дроны)/, /getroffen/, /hits/]) {
          assert.match(await tip.innerText(), word)
          assert(await tip.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
          if (shots) await page.waitForTimeout(400)
          await snap('tip-' + (await page.evaluate(() => document.documentElement.lang)))
          await press('lang')
        }
        console.log(label, 'rail guidance, recorded coaching and personalised result in RU, DE and EN passed')
        return
      }
      for (const [end, id] of [
        [10, 'air'],
        [25, 'first'],
        [73, 'second'],
        [141, 'third'],
        [217, 'complete'],
      ]) {
        await page.evaluate((n) => window.playUntil(n), end)
        if (id !== 'air' && id !== 'complete') {
          assert((await lane.innerText()).includes(name(id)[lang]), label + ' ' + id + ' ' + (await lane.innerText()))
          await hear(id)
        }
        if (id === 'complete') await page.waitForTimeout(350)
        await snap(id)
      }
      if (missing) {
        for (let i = 0; i < 480 && !(await page.locator('.dock-log').count()); ++i) await run(6)
        await page.locator('.dock-log').waitFor()
        console.log(label, 'three districts playable without storage or audio')
        return
      }
      await hear('complete')
      const saved = await tape()
      assert.equal(saved.dockLights, 7)
      assert(saved.dockGold)
      assert.equal(saved.best.run, 129)
      assert.equal(saved.hero, 1)
      assert.equal(saved.chapter, 2)
      await press('pinBus')
      await hear('way')
      const dest = await page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.port.1')).target)
      assert.equal(dest, 3)
    } else await press('world')
    await open()
    await press('intercom0')
    await hear('deck')
    if (mode === 'ride') {
      await press('mute')
      await page.waitForTimeout(250)
      assert((await page.evaluate(() => window.peak())) < 0.001)
      await press('mute')
    }
    const choice = lang === 'de' ? 5 : 4
    for (const [step, id] of [
      [1, 'bell'],
      [2, 'late'],
      [3, 'ask'],
      [choice, choice === 4 ? 'all' : 'mine'],
    ]) {
      await press('intercom' + step)
      assert.equal(await page.locator('.deck-quote [data-voice]').innerText(), name(id)[lang])
      await hear(id)
      const rect = await page
        .locator('.pr-sheet')
        .evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight])
      assert(rect[0] < 3, label + ' horizontal overflow ' + rect)
      if (step === 2 || step === 3) await snap(id)
    }
    assert.equal((await tape()).dockCut, choice - 3)
    await press('closeport')
    await open()
    await hear(choice === 4 ? 'room' : 'bell')
    if (mode === 'ride') {
      await press('intercom0')
      await hear('deck')
      await press('lang')
      const next = { ru: 'de', de: 'en', en: 'ru' }[lang]
      await hear('deck', next)
      assert(
        await page.evaluate(
          (l) =>
            !window.recordings.some(
              (r) => r.path?.includes('/' + l + '/dock-') && !r.disconnected && !r.stopped && !r.ended
            ),
          lang
        )
      )
    }
    await page.reload()
    await press('world')
    await open()
    await hear(choice === 4 ? 'room' : 'bell', await page.evaluate(() => document.documentElement.lang))
    await press('intercom0')
    for (const k of [1, 2, 3, choice === 4 ? 5 : 4]) await press('intercom' + k)
    assert.equal((await tape()).dockCut, choice === 4 ? 2 : 1)
    await press('closeport')
    await press('guide', 'port')
    await press('replayfm4')
    await hear('call', await page.evaluate(() => document.documentElement.lang))
    console.log(label, 'OK, verified both cuts and persistence')
  } catch (error) {
    await snap('error')
    console.error(
      label,
      errors,
      await page.evaluate(() => [
        document.querySelector('#shell')?.dataset.screen,
        document.body.innerText.slice(-430),
        window.recordings?.slice(-3),
      ])
    )
    throw error
  } finally {
    await page.close()
  }
}
try {
  if (!process.env.BASE_URL) await server.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  for (const row of [
    ['ru', 390, 844, 'coach'],
    ['ru', 390, 844],
    ['de', 568, 320],
    ['en', 1280, 720],
    ['en', 320, 568, 'fallback'],
    ['ru', 360, 780, 'silent'],
  ]) {
    if (!process.env.ONLY || row.includes(process.env.ONLY)) await check(base, ...row)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
