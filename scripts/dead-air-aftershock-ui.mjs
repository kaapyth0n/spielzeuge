// The same physical key events used in production. Advance the clock only
// after a held state or a change, and check the visible receipt on both engines.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { record } from './dead-air-aftershock.mjs'

const site = process.env.BASE_URL || 'http://localhost:5173'
const browser =
  process.env.ENGINE === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(
        process.env.CHROMIUM_PATH
          ? { executablePath: process.env.CHROMIUM_PATH }
          : existsSync(chromium.executablePath())
          ? {}
          : { channel: 'chrome' }
      )
const errors = []
const shots = process.env.SHOTS
if (shots) mkdirSync(shots, { recursive: true })
async function run(mode, count, choice, lang, width, height, quiet) {
  const mobile = width <= 860
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: quiet ? 'reduce' : 'no-preference',
    acceptDownloads: true,
  })
  page.setDefaultTimeout(9500)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    localStorage.setItem('dead-air.cuts', 'off') // Match the recorded input and impact ticks.
    let time = 0
    const queue = []
    window.requestAnimationFrame = (cb) => queue.push(cb)
    window.simFrame = (n) => {
      time += (n * 1000) / 60 + 0.00001
      for (const cb of queue.splice(0)) cb(time)
    }
    Math.random = () => 899.5 / 1e8
    window.foley = []
    if (window.AudioBufferSourceNode) {
      const play = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.buffer) window.foley.push(this.buffer.duration)
        return play.apply(this, args)
      }
    }
  })
  await page.goto(new URL('/dead-air/?lang=' + lang, site).href)
  const action = (word) => page.locator('[data-action="' + word + '"]').first()
  const click = (name) => (mobile ? action(name).tap() : action(name).click())
  if (quiet) await click('mute')
  await click('arcade')
  await click('count' + count)
  await click(mode === 'run' ? 'mode7' : 'mode3')
  await click('launch')
  // The local game includes the convoy rescue and its scoring bonus.
  const { masks, result, contact } = record(mode, count, choice, 899, false, true)
  const replay = await page.evaluate(
    ({ masks, contact }) => {
      const codes = [
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX'],
        ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG'],
        ['KeyJ', 'KeyL', 'KeyI', 'KeyK', 'KeyO', 'KeyP'],
      ]
      const at = (n) => masks[n] || []
      let prior = [],
        tick = -120
      const hold = (next) => {
        for (const [i, row] of codes.entries())
          for (const [j, code] of row.entries()) {
            if ((prior[i] ^ next[i]) & (1 << j))
              window.dispatchEvent(new KeyboardEvent(next[i] & (1 << j) ? 'keydown' : 'keyup', { code, bubbles: true }))
          }
        prior = next
      }
      while (tick < contact + 1) {
        hold(at(tick))
        let batch = 1
        while (batch < 7 && tick + batch <= contact && String(at(tick + batch)) === String(at(tick))) batch++
        window.simFrame(batch)
        tick += batch
      }
      hold([])
      const photos = []
      for (let age = 0; age < 144; age++) {
        const canvas = document.querySelector('#game')
        if (!canvas) throw Error('Missing frame ' + age)
        if ([0, 24, 46, 74, 129].includes(age)) photos.push(canvas.toDataURL('image/jpeg', 0.4))
        window.simFrame(1)
      }
      return { frames: new Set(photos).size, scene: document.querySelector('#shell').dataset.screen }
    },
    { masks, contact }
  )
  assert.deepEqual(replay, { frames: 5, scene: 'result' })
  assert.deepEqual(await page.locator('.score b').allTextContents(), result.scores.map(String))
  const bits = await page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.port.1') ?? '{}').dispatch)
  assert.ok(result.returned)
  assert.equal(bits, result.returned << (mode === 'run' ? 3 : 6))
  const phrase = page.locator('[data-reception]')
  assert.ok((await phrase.textContent()).includes(result.transmission[lang]))
  await action('snapshot').waitFor()
  const sizes = await page.evaluate(() => [
    document.body.scrollWidth,
    document.querySelector('#stage').scrollWidth,
    document.querySelector('#frame-film canvas').width,
  ])
  assert.ok(sizes[0] <= width + 1 && sizes[1] <= width + 1 && sizes[2] >= 640, 'overflow ' + JSON.stringify(sizes))
  await page.waitForTimeout(510)
  if (shots) await page.screenshot({ path: shots + '/' + lang + '-' + mode + count + '.png' })
  if (!mobile) {
    const file = page.waitForEvent('download')
    await click('snapshot')
    const download = await file
    assert.match(download.suggestedFilename(), new RegExp('^DEAD-AIR-' + mode + '-.*png$'))
    assert.equal(await download.failure(), null)
  }
  const events = await page.evaluate(() => window.foley)
  if (quiet) assert.equal(events.length, 0)
  else if (events.length)
    for (const d of [2.12, mode === 'run' ? 1.31 : 1.72, 1.09])
      assert.ok(
        events.some((x) => Math.abs(x - d) < 0.07),
        'missing cue ' + d + ' among ' + events.slice(-12)
      )
  await click('lang')
  assert.ok(!(await phrase.textContent()).includes(result.transmission[lang]))
  assert.ok(await action('snapshot').isVisible())
  await click('launch')
  assert.equal(await page.locator('.last-frame').count(), 0)
  await page.close()
  console.log(
    lang,
    width + 'x' + height,
    mode,
    count + 'P',
    replay.frames,
    'phases',
    result.scores,
    events.length,
    'buffer starts'
  )
}
try {
  await run('run', 3, 0, 'ru', 1440, 860, false)
  await run('fly', 1, 1, 'de', 390, 844, true)
  await run('run', 2, 0, 'en', 844, 390, true)
  await run('fly', 3, 0, 'ru', 320, 568, true)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
