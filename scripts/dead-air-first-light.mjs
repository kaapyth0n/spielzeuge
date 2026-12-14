import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/first-light/vite-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await server?.listen()
const url = process.env.BASE_URL || server.resolvedUrls.local[0]
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const dir = process.env.SHOTS
if (dir) await mkdir(dir, { recursive: true })
const failures = []
function monitor(page) {
  page.setDefaultTimeout(10000)
  page.on('pageerror', (err) => failures.push(err.message))
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().includes('/dead-air/')) failures.push(r.status() + ' ' + r.url())
  })
}
async function story(lang, width, height, mode = 'flat', hero = 0) {
  const mobile = width < 1000,
    live = mode === 'live',
    replay = mode === 'replay',
    missing = mode === 'missing'
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: replay ? 'reduce' : 'no-preference',
  })
  monitor(page)
  await page.addInitScript(
    ({ live, replay, missing }) => {
      const q = []
      let now = performance.now()
      window.requestAnimationFrame = (cb) => q.push(cb)
      window.step = (count = 1, ms = 100) => {
        for (let i = 0; i < count; i++) {
          now += ms
          for (const cb of q.splice(0)) cb(now)
        }
      }
      if (!live) {
        const original = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : original.call(this, name, ...args)
        }
      }
      if (missing) {
        for (const key of ['localStorage', 'AudioContext', 'speechSynthesis', 'webkitAudioContext'])
          Object.defineProperty(window, key, { value: undefined })
      } else {
        localStorage.setItem('dead-air.mute', '1')
        if (replay)
          localStorage.setItem(
            'dead-air.port.1',
            JSON.stringify({ target: 5, x: 0, z: 58, clock: 50, known: 1, course: 6 })
          )
      }
    },
    { live, replay, missing }
  )
  const press = async (act) => {
    const point = await page.evaluate((act) => {
      const b = document.querySelector('[data-action="' + act + '"]')
      if (!b) throw Error(act + ' missing at ' + document.querySelector('.fl')?.dataset.beat)
      const r = b.getBoundingClientRect()
      return [r.left + r.width / 2, r.top + r.height / 2]
    }, act)
    if (mobile) {
      // WebKit can deliver the synthesized click after touchend.
      await page.evaluate(() => {
        window.clicked = false
        document.addEventListener('click', () => (window.clicked = true), { once: true, capture: true })
      })
      await page.touchscreen.tap(...point)
      await page.waitForFunction(() => window.clicked, null, { polling: 20 })
    } else await page.mouse.click(...point)
  }
  const step = (n) => page.evaluate((n) => window.step(n), n)
  const check = async (beat) => {
    const report = await page.evaluate(() => {
      const bad = []
      for (const node of document.querySelectorAll(
        '.fl button,.fl-live p,.fl-caption,.fl-beats,.fl-shelters,.fl-name,.fl-live .portrait,#fl-dial,#bar button,#bar .back'
      )) {
        const box = node.getBoundingClientRect()
        if (!box.width || !box.height) continue
        const tag = node.dataset.action || node.id || node.className || node.tagName
        if (box.left < -0.6 || box.top < -0.6 || box.bottom > innerHeight + 1 || box.right > innerWidth + 1)
          bad.push([tag, 'clipped', box.toJSON()])
        if (node.matches('input, button,a')) {
          const front = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
          if (!node.contains(front)) bad.push([tag, 'occluded', front?.outerHTML.slice(0, 100)])
        }
      }
      return {
        beat: document.querySelector('.fl')?.dataset.beat || document.querySelector('#shell').dataset.screen,
        bad,
      }
    })
    if (report.bad.length) failures.push([lang, width, beat, ...report.bad])
    if (dir) await page.screenshot({ path: dir + '/' + engine + '-' + lang + width + '-' + beat + '.jpg', quality: 94 })
    assert.equal(report.beat, beat, lang + width + ' ' + beat)
  }
  try {
    await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
    await page.waitForSelector('[data-action=prologue]', { state: 'attached' })
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.locator('[data-fm="0"]').getAttribute('data-action'), replay ? 'world' : 'prologue')
    if (hero) await press(hero === 1 ? 'heroRight' : 'heroLeft')
    await check('home')
    await press('prologue')
    if (live) await page.waitForFunction(() => document.querySelector('.fl-ready'), null, { polling: 100 })
    await step(2)
    if (!live) await page.waitForTimeout(100)
    await check('ticket')
    assert.match(await page.locator('.fl-caption').textContent(), /Место у окна|Am Fenster|Window seat/)
    assert.match(
      await page.locator('.fl-live').textContent(),
      { ru: /Порт Аврора/, de: /Hafen Aurora/, en: /Port Aurora/ }[lang]
    )
    await press('flPause')
    assert.equal(await page.locator('.fl-paused').count(), 1)
    await step(96)
    await press('flPause')
    await press('flReplay')
    await press('flNext')
    await check('sister')
    assert.match(await page.locator('.fl-name').textContent(), /Вы|Du|You/)
    await press('flNext')
    await check('hold')
    await press('flHold')
    await check('window')
    await press('flNext')
    await step(5)
    await check('glass')
    const rhythm = () => page.locator('.fl-rhythm').getAttribute('data-count')
    assert.equal(await rhythm(), '0')
    if (replay) {
      await page.evaluate(() => {
        let held = false
        Object.defineProperty(navigator, 'getGamepads', {
          value: () => [{ index: 0, buttons: [{ pressed: held }], axes: [0, 0] }],
        })
        window.knock = () => {
          window.step()
          held = true
          window.step()
          held = false
          window.step()
        }
      })
    }
    const tap = () =>
      replay ? page.evaluate(() => window.knock()) : mobile ? press('flKnock') : page.keyboard.press('Space')
    await tap()
    assert.equal(await rhythm(), '1')
    if (!live) {
      await step(80)
      assert.equal(await rhythm(), '1', 'no timeout or forced knock')
      await press('flPause')
      await step(30)
      await press('flPause')
      assert.equal(await rhythm(), '1', 'preserve the player’s knock on pause')
    }
    await step(3)
    await tap()
    assert.equal(await rhythm(), '2')
    await step(8)
    assert.equal(await rhythm(), '3')
    await check('glass')
    await page.evaluate(() => {
      for (let i = 0; i < 120 && document.querySelector('.fl').dataset.beat === 'glass'; i++) window.step()
    })
    await check('flood')
    await press('flNext')
    await check('lost')
    await press('flNext')
    await check('cut')
    if (live) await press('flNext')
    else await step(91)
    await check('morning')
    assert.match(await page.locator('.fl-caption').textContent(), [/Вега|Vega/, /Руслан|Ruslan/, /Кира|Kira/][hero])
    await press('flNext')
    await step(1)
    await check('tune')
    if (hero === 1 || replay) await press('flFind')
    else {
      await page.locator('#fl-dial').evaluate((range) => {
        range.value = '898'
        range.dispatchEvent(new Event('input'))
      })
      await step(8)
      assert.equal(await page.locator('.fl').getAttribute('data-beat'), 'tune')
      await page.keyboard.press('ArrowRight')
    }
    await step(13)
    await check('echo')
    if (!live) {
      await page.evaluate(() => {
        for (let i = 0; i < 60 && !/Стук|Klopfen|Knocking/.test(document.querySelector('.fl-live').textContent); i++)
          window.step()
      })
      assert.match(await page.locator('.fl-live').textContent(), /Стук|Klopfen|Knocking/)
      await press('flReplay')
      assert.doesNotMatch(await page.locator('.fl-live').textContent(), /Стук|Klopfen|Knocking/)
    }
    await press('flNext')
    await check('voice')
    assert.equal(await rhythm(), '3', '2089 repeats the window code')
    await press('flNext')
    await check('tide')
    assert.deepEqual(await page.locator('.fl-shelters b').allTextContents(), ['11', '14', '17'])
    await press('flNext')
    await check('works')
    await press('flNext')
    await check('answer')
    await press('flAnswer')
    await check('hero')
    assert.match(await page.locator('.fl-live').textContent(), [/Вега|Vega/, /Руслан|Ruslan/, /Кира|Kira/][hero])
    assert.match(await page.locator('.fl-name').textContent(), /Вы|Du|You/)
    await press('flNext')
    await check('why')
    assert.match(
      await page.locator('.fl-live').textContent(),
      [/бак|Tank|tank/, /билет|Fahrkarte|ticket/, /зонт|Schirm|umbrella/][hero]
    )
    assert.equal(await page.locator('.fl-live .portrait').count(), 1)
    await press('flNext')
    await check('choose')
    await press(hero === 1 ? 'flWorks' : 'flStudio')
    await check('departure')
    await press('flNext')
    await page.waitForSelector('#port', { state: 'attached' })
    assert.equal(await page.locator('.fl').count(), 0)
    if (!missing) {
      const save = await page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.port.1')))
      assert.equal(save.target, replay ? 5 : hero === 1 ? 0 : 7)
      if (replay) assert.equal(save.course, 6)
      await press('back')
      assert.equal(await page.locator('[data-fm="0"]').getAttribute('data-action'), 'world')
      await press('prologue')
      await press('back')
      assert.equal(await page.locator('.fl').count(), 0)
      await press('prologue')
      await press('flSkip')
      await page.waitForSelector('#port', { state: 'attached' })
    }
    console.log(engine, lang, width, height, mode, hero, 'ok')
  } finally {
    await page.close()
  }
}
// Run the game's actual MP3 decoder and measure the final mix. Isolate
// speech from score and effects, and silence output to the host computer.
async function soundcheck() {
  const page = await browser.newPage({ viewport: { width: 840, height: 460 }, hasTouch: true })
  monitor(page)
  await page.addInitScript(() => {
    localStorage.setItem(
      'dead-air.mix.1',
      JSON.stringify({ pick: 'off', levels: { effects: 0, score: 0, speech: 100 } })
    )
    const native = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (name, ...args) {
      return name === 'webgl2' ? null : native.call(this, name, ...args)
    }
    const original = AudioNode.prototype.connect,
      start = AudioBufferSourceNode.prototype.start
    const samples = new Float32Array(4096)
    window.monitors = []
    window.recordings = []
    // Follow the actual bytes through decoding and playback. The opening
    // preloads several takes, so a successful request alone proves little.
    const paths = new WeakMap()
    function track(result, path) {
      if (path)
        result.then(
          (value) => paths.set(value, path),
          () => {}
        )
      return result
    }
    const bytes = Response.prototype.arrayBuffer
    Response.prototype.arrayBuffer = function (...args) {
      const path = this.url.includes('/dead-air/voices/') && new URL(this.url).pathname
      return track(bytes.apply(this, args), path)
    }
    const decode = BaseAudioContext.prototype.decodeAudioData
    BaseAudioContext.prototype.decodeAudioData = function (data, ...args) {
      return track(decode.call(this, data, ...args), paths.get(data))
    }
    const sources = new WeakMap()
    const stop = AudioBufferSourceNode.prototype.stop,
      disconnect = AudioNode.prototype.disconnect
    AudioBufferSourceNode.prototype.stop = function (...args) {
      const result = stop.apply(this, args)
      if (sources.has(this)) sources.get(this).stopped = true
      return result
    }
    AudioNode.prototype.disconnect = function (...args) {
      const result = disconnect.apply(this, args)
      if (sources.has(this)) sources.get(this).disconnected = true
      return result
    }
    window.nativeLines = []
    Object.defineProperty(window, 'speechSynthesis', {
      value: Object.assign(new EventTarget(), {
        speak(u) {
          if (u.text.trim()) window.nativeLines.push(u.text)
        },
        cancel() {},
        getVoices() {
          return []
        },
        resume() {},
      }),
    })
    AudioNode.prototype.connect = function (destination, ...args) {
      if (destination === this.context.destination) {
        const monitor = this.context.createAnalyser()
        monitor.fftSize = samples.length
        const quiet = this.context.createGain()
        quiet.gain.value = 0
        original.call(this, monitor)
        original.call(monitor, quiet)
        original.call(quiet, destination)
        window.monitors.push(monitor)
        return destination
      }
      return original.call(this, destination, ...args)
    }
    AudioBufferSourceNode.prototype.start = function (...args) {
      const path = paths.get(this.buffer)
      if (path) {
        const row = {
          path,
          beat: document.querySelector('.fl[data-beat]')?.dataset.beat,
          ended: false,
          duration: this.buffer.duration,
          lang: document.documentElement.lang,
        }
        sources.set(this, row)
        this.addEventListener('ended', () => (row.ended = true))
        window.recordings.push(row)
      }
      return start.apply(this, args)
    }
    window.peak = () => {
      let peak = 0
      for (const m of window.monitors) {
        if (m.context.state !== 'running') continue
        m.getFloatTimeDomainData(samples)
        for (const x of samples) peak = Math.max(peak, Math.abs(x))
      }
      return peak
    }
  })
  try {
    await page.goto(new URL('/dead-air/?lang=ru', url).href)
    const hit = (act) =>
      page
        .locator('[data-action="' + act + '"]')
        .first()
        .click()
    const audible = async (lang, count, id = 'ticket') => {
      await page.waitForFunction(
        ([n, ticket]) =>
          (ticket && window.nativeLines.length) || (window.recordings.length >= n && window.peak() > 0.012),
        [count, id === 'ticket'],
        { polling: 25 }
      )
      const { rows, plain } = await page.evaluate(() => ({ rows: window.recordings, plain: window.nativeLines }))
      if (id === 'ticket') assert.deepEqual(plain, [], 'unexpected native speech during ticket')
      assert.equal(rows.length, count)
      const row = rows[count - 1]
      assert.equal(row.lang, lang)
      assert.equal(row.path, '/dead-air/voices/' + lang + '/' + id + '.mp3')
      if (id === 'ticket') assert.equal(row.beat, 'ticket')
    }
    await hit('prologue')
    await audible('ru', 1)
    await hit('lang')
    await audible('de', 2)
    await hit('lang')
    await audible('en', 3)
    const lines = await page.evaluate(() => window.recordings)
    // WebKit can stop processing a detached node before it dispatches ended.
    assert.ok(lines.slice(0, 2).every((line) => line.stopped && line.disconnected))
    assert.ok(!lines[2].stopped && !lines[2].ended)
    await hit('flPause')
    await page.waitForTimeout(280)
    assert.equal(await page.evaluate(() => window.peak()), 0)
    await hit('flPause')
    await audible('en', 4)
    await hit('mute')
    assert.equal(await page.evaluate(() => localStorage.getItem('dead-air.mute')), '1')
    await page.waitForTimeout(260)
    assert.equal(await page.evaluate(() => window.peak()), 0)
    await hit('mute')
    await audible('en', 5)
    await hit('flSkip')
    await audible('en', 6, 'check')
    await audible('en', 7, 'knock')
    assert.ok(!(await page.evaluate(() => window.recordings[5].stopped)), 'station ID cut off by first call')
    console.log(engine, 'voice-only PCM at final output, language cancellation, pause, mute and port handoff passed')
    for (const [lang, id, position] of [
      ['ru', 'lada-gate', { x: -31, z: 49 }],
      ['de', 'studio-door', { x: 10, z: 50 }],
      ['ru', 'windowroom', { x: 10, z: 48, room: 7, rx: -3.35, rz: -1.1 }],
      ['en', 'bus', { x: 13, z: 39, escort: 0, target: 3, van: [{ x: 11, z: 39 }] }],
    ]) {
      if (await page.locator('.pr-sheet').count()) await hit('closeport')
      await hit('back')
      if (await page.locator('#port').count()) await hit('back') // leave the studio, then the city
      await page.locator('.fq-list').waitFor()
      await page.evaluate(
        (place) => localStorage.setItem('dead-air.port.1', JSON.stringify({ clock: 55, ...place })),
        position
      )
      await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
      await hit('world')
      await page.locator('#port[data-view]').waitFor()
      await page.waitForTimeout(330)
      const before = await page.evaluate(() => window.recordings.length)
      await page.keyboard.press('KeyE')
      await page.locator('#pr-dialog [data-voice]').first().waitFor()
      const voice = await page.locator('#pr-dialog [data-voice]').first().innerText()
      assert.ok(voice)
      console.log(lang, id, voice.slice(0, 40))
      await audible(lang, before + 1, id)
      if (id === 'lada-gate') {
        await hit('lead')
        await audible(lang, before + 2, 'lada-lead')
        await page.keyboard.press('KeyB')
        await audible(lang, before + 3, 'lada-halt')
        await page.keyboard.press('KeyB')
        await audible(lang, before + 4, 'lada-go')
      } else if (id === 'bus') {
        await hit('drop')
        await audible(lang, before + 2, 'cue-lada')
        await audible(lang, before + 3, 'nika-answer')
        assert(!(await page.evaluate(() => window.recordings.at(-2).stopped)), 'Nika interrupted Lada')
      }
    }
  } catch (e) {
    console.error(
      await page.evaluate(() => ({
        recordings: window.recordings,
        plain: window.nativeLines,
        peak: window.peak(),
        state: window.monitors.map((x) => x.context.state),
      }))
    )
    throw e
  } finally {
    await page.close()
  }
}

try {
  await soundcheck()
  await story('ru', 390, 844, 'live')
  await story('de', 320, 568, 'flat', 1)
  await story('en', 844, 390, 'missing', 2)
  await story('de', 568, 320, 'replay')
  await story('ru', 1440, 810, 'flat')
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
  await server?.close()
}
