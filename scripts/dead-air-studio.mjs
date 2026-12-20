// Capture the signal entering the real browser destination. System speakers and
// installed voice quality are outside this test. No test hooks in the game.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'

const base = process.env.BASE_URL || 'http://localhost:5173'
const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const browser = await engine.launch(
  engine === webkit
    ? {}
    : process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : existsSync(chromium.executablePath())
    ? {}
    : { channel: 'chrome' }
)
const shots = process.env.SHOTS
if (shots) mkdirSync(shots, { recursive: true })
const errors = []
async function check(lang, w, h, scenario) {
  const page = await browser.newPage({
    viewport: { width: w, height: h },
    hasTouch: true,
    isMobile: w < 900,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(11000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (req) => {
    if (/suno\.com/.test(req.url())) errors.push('External playback: ' + req.url())
  })
  if (scenario === 'offline') await page.route('**/dead-air/music/*', (r) => r.abort())
  await page.addInitScript(() => {
    window.streams = []
    window.contexts = []
    window.utterances = []
    const values = new Float32Array(2048)
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (node, ...args) {
      if (node === this.context.destination && !this.context.captured) {
        const meter = this.context.createAnalyser()
        const quiet = this.context.createGain()
        quiet.gain.value = 0
        connect.call(this, meter)
        connect.call(meter, quiet)
        connect.call(quiet, node)
        this.context.captured = meter
        contexts.push(this.context)
        return node
      }
      if (this.mediaElement && !streams.includes(this.mediaElement)) streams.push(this.mediaElement)
      return connect.call(this, node, ...args)
    }
    window.db = () => {
      const c = contexts.at(-1)
      if (c?.state !== 'running') return -140
      c.captured.getFloatTimeDomainData(values)
      return 10 * Math.log10(values.reduce((acc, y) => acc + y * y, 0) / values.length + 1e-14)
    }
    window.active = () => streams.filter((el) => el.getAttribute('src') && !el.paused)
    Object.defineProperty(window, 'speechSynthesis', {
      value: Object.assign(new EventTarget(), {
        getVoices: () => [],
        cancel() {},
        resume() {},
        speak(u) {
          if (u.text.trim()) utterances.push([u.lang, u.volume, u.text])
          u.dispatchEvent(new Event('start'))
          setTimeout(() => u.dispatchEvent(new Event('end')), 120)
        },
      }),
    })
  })
  const act = (id) => page.locator(`[data-action="${id}"]:visible`).first().click()
  const pick = (id) => page.locator(`[data-pick="${id}"]`).click()
  const range = (selector, n) =>
    page.locator(selector).evaluate((el, n) => {
      el.value = String(n)
      for (const event of ['input', 'change']) el.dispatchEvent(new Event(event, { bubbles: true }))
    }, n)
  const ready = async (name) => {
    await page.waitForFunction(
      (name) => active().some((el) => el.src.endsWith(name + '.mp3') && el.currentTime > 0 && !el.seeking),
      name
    )
    await page.waitForFunction(
      () =>
        !document.querySelector('.sp-seek').disabled &&
        Array.from(document.querySelectorAll('.sp-meter i')).some(
          (el) => parseFloat(el.style.getPropertyValue('--peak')) > 0
        )
    )
  }
  const shot = async (label) => {
    if (shots) await page.screenshot({ path: `${shots}/${lang}-${label}.jpg`, quality: 93 })
  }
  try {
    await page.goto(base + '/dead-air/?lang=' + lang, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-action=story]')
    assert.deepEqual(await page.evaluate(() => [streams.length, contexts.length]), [0, 0])
    const start = Date.now()
    if (scenario === 'brief') await page.keyboard.press('n')
    else await act('radio')
    if (scenario === 'offline') {
      await page.waitForSelector('#player.sp-standby')
      await page.waitForFunction(
        () =>
          document.querySelector('.sp-state')?.textContent?.toLowerCase().includes('backup') &&
          !active().length &&
          db() > -63
      )
      assert.ok(await page.locator('.sp-seek').isDisabled())
      console.log(lang, 'blocked station, generated fallback', await page.locator('.sp-state').innerText())
      await shot('backup')
      await act('stop')
      return
    }
    await ready('salt')
    await page.waitForFunction(() => db() > -62)
    console.log(lang, 'cold first PCM, ms', Date.now() - start)
    await shot('first')
    await range('.sp-seek', 69)
    await page.waitForFunction(() => active().at(-1)?.currentTime > 68 && !active().at(-1)?.seeking)
    await pick('redline')
    await ready('redline')
    await page.waitForFunction(() => active().length === 1 && active()[0].currentTime > 1.3)
    const gain = await page.evaluate(() => db())
    assert.ok(gain > -64 && gain < -8, 'Redline full mix ' + gain)
    await shot('redline')
    if (scenario === 'brief') {
      await act('stop')
      await act('story')
      await page.waitForFunction(() => active().length === 1 && active()[0].src.endsWith('redline.mp3'))
      await act('radio')
      await pick('auto')
      await ready('platform')
      await page.keyboard.press('Escape')
      assert.ok(await page.locator('#player').isHidden())
      console.log(lang, 'manual lock across scene, then auto to Platform', gain.toFixed(1))
      return
    }
    await pick('platform')
    await ready('platform')
    await shot('platform')
    await pick('salt')
    await ready('salt')
    await page.waitForFunction(() => active().length === 1 && active()[0].currentTime >= 68)
    console.log(
      lang,
      'bookmarked, dBFS',
      await page.evaluate(() => [active()[0].currentTime.toFixed(1), db().toFixed(1)])
    )
    await range('[data-fader=speech]', 37)
    await page.waitForFunction(() => Math.abs(utterances.at(-1)?.[1] - 0.37) < 0.001)
    await range('[data-fader=effects]', 0)
    await range('[data-fader=score]', 0)
    await page.waitForFunction(() => active().length === 0 && db() < -94)
    await range('[data-fader=score]', 72)
    await ready('salt')
    await range('[data-fader=speech]', 0)
    const silent = await page.evaluate(() => utterances.length)
    await pick('synth')
    await page.waitForFunction(() => active().length === 0 && db() > -65)
    await pick('redline')
    await ready('redline')
    assert.equal(await page.evaluate(() => utterances.length), silent)
    await range('.sp-seek', 178.5)
    await page.waitForFunction(
      () => active().length === 1 && active()[0].currentTime < 35 && active()[0].currentTime > 17
    )
    await page.keyboard.press('m')
    await page.waitForFunction(() => !active().length && contexts.at(-1).state === 'closed')
    await act('lang')
    assert.equal(await page.locator('#player').isVisible(), true)
    await act('mute')
    await ready('redline')
    await act('stop')
    await page.evaluate(() => {
      window.pad = 0
      Object.defineProperty(navigator, 'getGamepads', {
        value: () => [
          {
            index: 0,
            axes: [0, 0, 0, 0],
            buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: !!(pad & (1 << i)) })),
          },
        ],
      })
    })
    await page.waitForTimeout(140)
    await page.evaluate(() => (window.pad = 256))
    await page.waitForSelector('#player[role=dialog]')
    await page.evaluate(() => (window.pad = 2))
    await page.waitForSelector('#player[role=dialog]', { state: 'hidden' })
    assert.equal(await page.locator('#shell').getAttribute('data-screen'), 'home')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await act('radio')
    await ready('redline')
    assert.equal(await page.locator('[data-fader=effects]').inputValue(), '0')
    assert.equal(await page.locator('[data-fader=speech]').inputValue(), '0')
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await page.waitForFunction(() => !active().length && contexts.at(-1).state === 'suspended')
    await page.evaluate(() => {
      delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await page.waitForFunction(() => contexts.length === 1 && active().length === 1 && db() > -62)
    console.log(lang, 'actual mix, looping, mute, language, reload, hidden and restored ok')
  } catch (err) {
    console.log(
      await page.evaluate(() => ({
        html: document.querySelector('#player')?.innerText?.slice(0, 200),
        voice: window.utterances?.slice(-2),
        ctx: window.contexts?.map((c) => c.state),
        db: window.db?.(),
        sources: window.streams?.map((e) => [e.src.slice(-20), e.currentTime, e.paused, e.readyState]),
      })),
      errors
    )
    await shot('error')
    throw err
  } finally {
    await page.close()
  }
}
try {
  await check('ru', 1440, 900, 'full')
  await check('de', 375, 760, 'brief')
  await check('en', 844, 390, 'offline')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
