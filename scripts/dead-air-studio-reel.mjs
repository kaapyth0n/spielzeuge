// Seed the last metre of an earlier studio visit, then use the live controls.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { audioProbe } from './dead-air-audio-probe.mjs'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/reel/vite-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    })
const shots = process.env.SHOTS
if (shots) mkdirSync(shots, { recursive: true })
await server?.listen()
const base = process.env.BASE_URL || server.resolvedUrls.local[0]
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const errors = []
async function visit(lang, width, height, mode) {
  const audio = mode === 'audio',
    late = mode === 'late',
    effects = mode === 'effects',
    fallback = mode === 'fallback',
    mobile = width < 1000,
    flat = mode !== 'drag'
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: true,
    reducedMotion: mode === 'silent' ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(8500)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().includes('/dead-air/')) errors.push(r.url())
  })
  if (audio || effects || fallback) await page.addInitScript(audioProbe)
  if (fallback) await page.route('**/voices/*/reel-label.mp3*', (route) => route.abort())
  if (effects)
    await page.addInitScript(() => {
      const start = AudioBufferSourceNode.prototype.start
      window.rolls = []
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.buffer?.sampleRate === 24000 && Math.abs(this.buffer.duration - 5.12) < 0.001) {
          const row = { ended: false }
          window.rolls.push(row)
          this.addEventListener('ended', () => (row.ended = true))
        }
        return start.apply(this, args)
      }
    })
  await page.addInitScript(
    ({ flat, audio, late, effects, fallback }) => {
      if (flat) {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (id, ...args) {
          return id === 'webgl2' ? null : get.call(this, id, ...args)
        }
      }
      localStorage.setItem(
        'dead-air.mix.1',
        JSON.stringify({ pick: 'off', levels: { effects: effects ? 100 : 0, score: 0, speech: effects ? 0 : 100 } })
      )
      localStorage.setItem('dead-air.mute', audio || effects || fallback ? '0' : '1')
      localStorage.setItem('dead-air.cuts', 'off')
      if (!localStorage.getItem('dead-air.port.1'))
        localStorage.setItem(
          'dead-air.port.1',
          JSON.stringify({
            clock: 55,
            visitedPort: true,
            x: 10,
            z: 50,
            room: 7,
            entered: 1,
            target: 7,
            rx: 3.88,
            rz: 2.7,
            radio: late ? { bus: 1, relay: 0, focus: 1, clues: 65535, freq: 913 } : { bus: 0, clues: 8192, freq: 899 },
          })
        )
    },
    { flat, audio, late, effects, fallback }
  )
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.port.1')).radio)
  const action = (a) =>
    page
      .locator('[data-action=' + a + ']:visible')
      .first()
      .tap()
  const audible = async (id, language = lang) => {
    if (!audio) return
    await page.waitForFunction(
      (path) => window.recordings.at(-1)?.path === path && !window.recordings.at(-1).ended && window.peak() > 0.01,
      '/dead-air/voices/' + language + '/' + id + '.mp3',
      { polling: 25, timeout: 12500 }
    )
  }
  const capture = async (name) => {
    await page.evaluate(() => document.fonts.ready)
    if (shots)
      await page.screenshot({ path: shots + '/' + engine + '-' + lang + width + '-' + name + '.jpg', quality: 94 })
    const [dx, dy] = await page
      .locator('.pr-sheet')
      .evaluate((el) => [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight])
    assert.ok(dx <= 1 && dy <= 1, JSON.stringify({ lang, width, height, mode, name, dx, dy }))
  }
  const interact = async () => {
    await page.locator('[data-port=interact]').tap()
    await page.locator('[data-choice=flip]').waitFor()
  }
  try {
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await action('world')
    await page.locator('#port[data-view]').waitFor()
    await interact()
    if (fallback)
      await page.waitForFunction(() =>
        window.nativeLines.includes(document.querySelector('.pr-sheet [data-voice]').innerText)
      )
    await audible('reel-label')
    await capture('front')
    assert.doesNotMatch(await page.locator('.pr-sheet').innerText(), /89[.,]2/)
    await action('pick0')
    await page.locator('.reel').waitFor()
    await audible('window')
    await capture('play')
    if (effects) {
      const running = (count) =>
        page.waitForFunction(
          (n) => window.rolls.length === n && !window.rolls.at(-1).ended && window.peak() > 0.011,
          count,
          { polling: 18 }
        )
      const silent = () =>
        page.waitForFunction(() => window.rolls.at(-1).ended && window.peak() < 0.001, undefined, {
          timeout: 1800,
          polling: 30,
        })
      await running(1)
      await action('lang')
      await silent()
      await action('pick0')
      await running(2)
      await action('closeport')
      await silent()
      console.log(engine, lang, 'effects on output and early stop on language change and exit passed')
      return
    }
    if (late) {
      assert.equal(await page.locator('.reel-tune').count(), 0)
      await action('pick1')
      assert.deepEqual(((r) => [r.freq, r.bus, r.focus, r.clues, r.on])(await read()), [913, 1, 1, 65535, false])
      return
    }
    assert.equal((await read()).clues, 8196)
    if (audio) {
      await audible('reel-match')
      await action('pick0')
      await audible('window')
      const at = await page.evaluate(() => window.recordings.length - 1)
      await action('lang')
      await page.waitForFunction((i) => window.recordings[i].stopped || window.recordings[i].disconnected, at)
      await page.waitForFunction(
        () => window.recordings.at(-1)?.path.endsWith('/window.mp3') && !window.recordings.at(-1).path.includes('/ru/')
      )
      await action('mute')
      await page.waitForFunction(() => window.peak() === 0)
      await action('mute')
      for (let i = 0; i < 2; i++) await action('lang')
    }
    await action('pick1')
    await audible('reel-flip')
    assert.match(await page.locator('.pr-sheet').innerText(), /89[.,]2/)
    assert.equal((await read()).freq, 899)
    if (!flat) await page.waitForTimeout(1020)
    await capture('back')
    await action('pick0')
    const slider = page.locator('.reel-slide')
    await slider.waitFor()
    assert.equal(await page.locator('.reel-tune').isVisible(), false)
    await action('reelright')
    await page.waitForFunction(() => document.querySelector('.reel-slide')?.ariaValueNow === '5')
    if (mode === 'drag') {
      const box = await slider.boundingBox(),
        x = box.x + box.width * 0.6,
        y = box.y + box.height * 0.5,
        target = x - box.width / 6
      if (engine === 'chromium' && mobile) {
        const client = await page.context().newCDPSession(page)
        for (const [type, a] of [
          ['touchStart', x],
          ['touchMove', target],
          ['touchEnd', 0],
        ])
          await client.send('Input.dispatchTouchEvent', { type, touchPoints: a ? [{ x: a, y }] : [] })
      } else {
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(target, y, { steps: 9 })
        await page.mouse.up()
      }
    } else
      for (let i = 0; i < 5; i++)
        if (mobile) await action('reelleft')
        else await page.keyboard.press('ArrowLeft')
    await page.locator('.reel.aligned').waitFor()
    await audible('cue-tape')
    assert.match(await page.locator('.reel-lag').innerText(), /460/)
    await capture('aligned')
    if (mode === 'silent') {
      await action('pick0')
      await page.locator('.reel.aligned .reel-tune').waitFor()
    }
    await action('reeltune')
    await audible('reel-tune')
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('dead-air.port.1')).radio.freq === 892)
    await capture('tuned')
    const r = await read()
    assert.deepEqual([r.clues, r.freq, r.bus, r.seen, r.marks.length], [8196, 892, 0, 0, 0])
    await action('closeport')
    if (audio) {
      await page.waitForFunction(() => window.recordings.at(-1).stopped || window.recordings.at(-1).disconnected)
    }
    await page.reload()
    await action('world')
    await page.locator('#port[data-view]').waitFor()
    assert.equal((await read()).freq, 892)
  } catch (e) {
    console.error(
      lang,
      width,
      mode,
      await page.evaluate(() => [document.body.innerText.slice(-480), window.recordings?.slice(-3)]),
      errors
    )
    if (shots) await page.screenshot({ path: shots + '/failed.jpg' })
    throw e
  } finally {
    await page.close()
  }
  console.log(engine, lang, width, height, mode, 'passed')
}
try {
  for (const args of [
    ['ru', 390, 844, 'drag'],
    ['de', 320, 568, 'silent'],
    ['en', 568, 320, 'silent'],
    ['de', 844, 390, 'drag'],
    ['en', 1220, 740, 'silent'],
    ['ru', 375, 712, 'late'],
    ['en', 390, 844, 'effects'],
    ['de', 568, 320, 'fallback'],
    ['ru', 390, 844, 'audio'],
  ])
    await visit(...args)
  assert.deepEqual(errors, [])
  console.log(engine, 'studio aligned, flipped, saved, late route and voice isolation passed')
} finally {
  await browser.close()
  await server?.close()
}
