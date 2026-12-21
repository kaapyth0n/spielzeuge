// Run against Vite, preview or the public site. Use the actual book and
// controls. The audio probe observes the last three buses and mutes the OS.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { readMix, recordMix } from './voice-room/record.mjs'

const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/domik-' + engine.name() + '/vite',
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    })
await server?.listen()
const base = new URL(process.env.BASE_URL || server.resolvedUrls.local[0])
const browser = await engine.launch(
  engine === chromium && !existsSync(chromium.executablePath()) ? { channel: 'chrome' } : {}
)
const output = 'tmp/domik-' + engine.name()
await mkdir(output, { recursive: true })
const errors = []
const game = '/domik/'
const names = { ru: 'Домик-книжка', de: 'Mein Bücherhaus', en: 'Storybook House' }
const store = 'spielzeuge.domik.1'
const read = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || 'null'), store)
const by = (page, id) => page.locator(`#pieces [data-piece="${id}"]`)
const nav = (page, id) => page.locator(`[data-page="${id}"]`)
const button = (page, key) => page.locator(`[data-do="${key}"]:visible`).first()
const shot = async (page, name) => {
  // Avoid capturing the half-transparent opening frames of the dialog.
  await page.evaluate(() =>
    Promise.all(
      document
        .querySelector('dialog')
        ?.getAnimations()
        .map((a) => a.finished.catch(() => {})) ?? []
    )
  )
  await page.screenshot({ path: `${output}/${name}.png` })
}
const point = async (node) => {
  const box = await node.boundingBox()
  assert.ok(box, 'Hidden: ' + node)
  return [box.x + box.width / 2, box.y + box.height / 2]
}
async function drag(page, from, to, touch = false, cancel = false) {
  const [x, y] = await point(by(page, from))
  const [tx, ty] = Array.isArray(to) ? to : await point(typeof to === 'string' ? by(page, to) : to)
  let client
  if (touch && engine === chromium) {
    client = await page.context().newCDPSession(page)
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] })
  } else {
    await page.mouse.move(x, y)
    await page.mouse.down()
  }
  for (let n = 1; n <= 9; n++) {
    const dx = x + ((tx - x) * n) / 9,
      dy = y + ((ty - y) * n) / 9
    if (client)
      await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: dx, y: dy, id: 1 }] })
    else await page.mouse.move(dx, dy)
  }
  if (client) {
    await client.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] })
    await client.detach()
  } else await page.mouse.up()
}

function probe(noSound, mix = false) {
  window.fallbacks = []
  window.clips = []
  window.cues = []
  if (noSound) {
    for (const key of ['AudioContext', 'webkitAudioContext', 'speechSynthesis'])
      Object.defineProperty(window, key, { value: undefined })
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('Storage disabled')
      },
    })
    return
  }
  Object.defineProperty(window, 'speechSynthesis', {
    value: {
      getVoices: () => [],
      cancel() {},
      speak(u) {
        if (u.volume) window.fallbacks.push([u.lang, u.text])
      },
    },
  })
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    value: class extends EventTarget {
      constructor(text) {
        super()
        this.text = text
      }
    },
  })
  const tag = new WeakMap()
  const original = AudioNode.prototype.connect,
    start = AudioBufferSourceNode.prototype.start
  const get = Response.prototype.arrayBuffer,
    decode = BaseAudioContext.prototype.decodeAudioData
  Response.prototype.arrayBuffer = function (...args) {
    const p = get.apply(this, args)
    p.then(
      (bytes) => tag.set(bytes, new URL(this.url).pathname),
      () => {}
    )
    return p
  }
  BaseAudioContext.prototype.decodeAudioData = function (bytes, ...args) {
    const p = decode.call(this, bytes, ...args)
    p.then(
      (b) => tag.set(b, tag.get(bytes)),
      () => {}
    )
    return p
  }
  AudioBufferSourceNode.prototype.start = function (...args) {
    const path = tag.get(this.buffer)
    if (path) window.clips.push(path)
    if (mix && path?.startsWith('/domik/voices/')) {
      const cue = { path, start: args[0] ?? this.context.currentTime, ended: false }
      window.cues.push(cue)
      this.addEventListener('ended', () => {
        cue.ended = true
      })
    }
    return start.apply(this, args)
  }
  let master
  const meters = []
  AudioNode.prototype.connect = function (destination, ...args) {
    if (destination !== this.context.destination) return original.call(this, destination, ...args)
    if (mix) {
      // Sum the three final buses at unity just like the destination. The
      // shared worklet takes one master signal and outputs only silence.
      if (!master) {
        master = this.context.createGain()
        original.call(master, destination)
      }
      original.call(this, master)
      return destination
    }
    const meter = this.context.createAnalyser()
    const mute = this.context.createGain()
    mute.gain.value = 0
    original.call(this, meter)
    original.call(meter, mute)
    original.call(mute, destination)
    meters.push(meter)
    return destination
  }
  const data = new Float32Array(2048)
  window.signal = (bus) => {
    const meter = meters[bus]
    if (!meter || meter.context.state !== 'running') return 0
    meter.getFloatTimeDomainData(data)
    return data.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
  }
}
async function setup(w, h, noSound = false, mix = false) {
  const page = await browser.newPage({
    viewport: { width: w, height: h },
    isMobile: w < 1000,
    hasTouch: true,
    serviceWorkers: 'block',
  })
  page.setDefaultTimeout(7500)
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error' && /NaN|undefined|<path>|<svg>|Expected/.test(msg.text())) errors.push(msg.text())
  })
  if (mix) await page.addInitScript({ content: '(' + recordMix + ')();(' + probe + ')(false,true)' })
  else await page.addInitScript(probe, noSound)
  return page
}
async function waitClip(page, lang, id) {
  try {
    await page.waitForFunction(
      (path) => window.clips.at(-1) === path && window.signal(0) > 0.001,
      `/domik/voices/${lang}/${id}.mp3`,
      { polling: 18, timeout: 4800 }
    )
  } catch (e) {
    console.error(
      'Expected clip',
      lang,
      id,
      await page.evaluate(() => [window.clips, window.fallbacks, window.signal(0)])
    )
    throw e
  }
}
const silent = async (page) => {
  await page.waitForTimeout(170)
  const levels = await page.evaluate(() => [0, 1, 2].map((bus) => window.signal(bus)))
  assert.ok(
    levels.every((n) => n < 0.0001),
    'mute ' + levels
  )
}
async function across(page) {
  const result = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id)
    const bad = Array.from(document.querySelectorAll('header button,header a,nav button, #pieces button')).flatMap(
      (el) => {
        const r = el.getBoundingClientRect()
        const name = el.getAttribute('aria-label')
        if (!name || name.includes('undefined')) return ['label ' + el.outerHTML.slice(0, 100)]
        if (!r.width) return []
        return r.left < -0.6 || r.right > innerWidth + 0.6 || r.bottom > innerHeight + 6
          ? [[name, r.left, r.right, r.bottom]]
          : []
      }
    )
    return { duplicates: ids.filter((id, i) => ids.indexOf(id) !== i), bad }
  })
  assert.deepEqual(result, { duplicates: [], bad: [] })
}

async function play(lang, w, h, full) {
  const page = await setup(w, h)
  const test = `${lang}-${w}x${h}`
  const tap = async (id) => by(page, id).tap()
  const act = async (key) => button(page, key).tap()
  const go = async (id) => {
    await nav(page, id).tap()
    await page.locator('.turning').waitFor({ state: 'detached' })
    assert.equal((await read(page)).room, id)
  }
  try {
    await page.goto(new URL('/?lang=' + lang, base).href)
    const card = page.locator('.catalog-grid a').first()
    assert.equal((await card.locator('.toy-card-name').textContent()).trim(), names[lang])
    await card.tap()
    await page.waitForURL(new URL(game, base).href)
    await page.locator('#pieces [data-piece=girl]').waitFor()
    assert.equal(await page.title(), names[lang])
    await page.evaluate(() => document.fonts.ready)
    await across(page)
    await shot(page, test + '-room')
    // First tap after the catalog, without a preceding sound/language action.
    await tap('girl')
    await waitClip(page, lang, 'hello')
    await act('mute')
    await silent(page)
    assert.equal((await read(page)).muted, true)
    await page.reload()
    await tap('cat')
    assert.deepEqual((await read(page)).hearts, ['pet'])
    await silent(page)
    await act('mute')
    await waitClip(page, lang, 'sound')
    await tap('music')
    await page.waitForFunction(() => window.signal(1) > 0.0005 && window.signal(2) > 0.0005, null, { polling: 10 })
    await act('mute')
    await silent(page)
    await act('mute')
    await tap('music')
    assert.equal((await read(page)).music, false)
    const next = lang === 'en' ? 'ru' : 'en'
    await tap('girl')
    await waitClip(page, lang, 'tickle')
    await act('language')
    await page.waitForTimeout(125)
    assert.ok(await page.evaluate(() => window.signal(0) < 0.0001), 'language picker left speech playing')
    await page.locator('dialog [data-lang=' + next + ']').tap()
    await waitClip(page, next, 'room')
    assert.equal(await page.evaluate(() => localStorage.getItem('spielzeuge.lang')), next)
    await act('language')
    await page.locator('dialog [data-lang=' + lang + ']').tap()
    await waitClip(page, lang, 'room')
    assert.deepEqual(await page.evaluate(() => window.fallbacks), [])
    await act('mute')
    if (engine === chromium) {
      await drag(page, 'broom', 'leaves', true, true)
      assert.equal((await read(page)).coins, 0)
      assert.equal(await page.locator('.dragging').count(), 0)
    }
    await drag(page, 'broom', 'leaves', true)
    assert.equal((await read(page)).coins, 3)
    await tap('mop')
    await tap('tracks')
    assert.equal((await read(page)).coins, 6)
    await act('shop')
    await shot(page, test + '-shop')
    await page.locator('[data-gift=tower]').tap()
    assert.equal((await read(page)).coins, 6)
    await page.locator('[data-gift=bow]').tap()
    assert.equal((await read(page)).bow, true)
    assert.equal((await read(page)).coins, 3)
    await tap('yarn')
    await drag(page, 'cat', 'bed', true)
    assert.deepEqual(new Set((await read(page)).hearts), new Set(['pet', 'play', 'nap']))
    await go('kitchen')
    await across(page)
    await shot(page, test + '-kitchen')
    await drag(page, 'fish', 'cat', true)
    assert.equal((await read(page)).stage, 1)
    await tap('berry')
    await tap('waffle')
    assert.equal((await read(page)).coins, 12)
    await drag(page, 'waffle', 'girl', true)
    assert.equal((await read(page)).topped, false)
    await go('closet')
    await across(page)
    await drag(page, 'fairy', 'girl', true)
    assert.equal((await read(page)).outfit, 'fairy')
    await tap('mirror')
    assert.equal((await read(page)).hair, 1)
    await shot(page, test + '-closet')
    await go('garden')
    await across(page)
    await tap('can')
    await tap('tulip')
    await drag(page, 'tulip', 'basket', true)
    assert.deepEqual((await read(page)).picked, ['tulip'])
    for (const f of ['daisy', 'rose']) {
      await drag(page, 'can', f, true)
      if (f === 'rose') await shot(page, test + '-garden')
      await tap(f)
    }
    assert.equal((await read(page)).coins, 20)
    await tap('swing')
    assert.equal((await read(page)).places.girl.dock, 'swing')
    await go('room')
    await drag(page, 'bunny', nav(page, 'kitchen'), true)
    assert.equal((await read(page)).room, 'kitchen')
    assert.equal((await read(page)).places.bunny.dock, 'hand')
    await page.reload()
    await by(page, 'bunny').waitFor()
    assert.equal((await read(page)).outfit, 'fairy')
    assert.equal(await page.evaluate(() => document.documentElement.lang), lang)
    await drag(page, 'fish', nav(page, 'room'), true)
    await by(page, 'fish').waitFor()
    await page.locator('.turning').waitFor({ state: 'detached' })
    await tap('fish')
    await tap('cat')
    assert.ok((await read(page)).hearts.includes('feed'))
    await act('help')
    await shot(page, test + '-help')
    await page.locator('dialog [data-do=camera]').tap()
    await act('photo')
    await page.locator('dialog .print img').evaluate((img) => img.decode())
    await shot(page, test + '-photo')
    await act('close')
    if (full) {
      await act('heart')
      await page.locator('[data-hint=nap]').tap()
      await tap('cat')
      await tap('bed')
      assert.equal((await read(page)).places.cat.dock, 'bed')
      await tap('window')
      assert.equal((await read(page)).night, true)
      await shot(page, test + '-bed')
      await act('shop')
      await page.locator('[data-gift=bubbles]').tap()
      await tap('bubbles')
      assert.equal(await page.locator('.bubble').count(), 6)
      // The bubbles never stand still for a locator actionability check.
      await page.touchscreen.tap(...(await point(page.locator('.bubble').first())))
      assert.equal(await page.locator('.bubble').count(), 5)
      await act('next')
      assert.equal(await page.locator('.bubble').count(), 0)
      await page.keyboard.press('ArrowRight')
      assert.equal((await read(page)).room, 'kitchen')
      await by(page, 'water').press('Enter')
      await by(page, 'cat').press('Space')
      assert.ok((await read(page)).hearts.includes('feed'))
    }
    console.log(
      engine.name(),
      test,
      'catalog, cold speech, mix, mute, drag, taps, growth, jobs, carry, photo and save OK'
    )
  } catch (error) {
    console.log(test, await read(page))
    await shot(page, test + '-failure')
    throw error
  } finally {
    await page.close()
  }
}

async function failures() {
  const delayed = await setup(1280, 800)
  try {
    await delayed.route('**/assets/domik-*.css', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 370))
      await route.continue()
    })
    await delayed.goto(new URL(game, base).href)
    await delayed.reload()
    await delayed.waitForFunction(() => document.querySelector('#book')?.clientWidth > 1100)
    // Also cover a pure container resize on the development server.
    await delayed.locator('#space').evaluate((el) => {
      el.style.height = '210px'
    })
    await delayed.waitForFunction(() => document.querySelector('#book').clientWidth < 510)
    await delayed.locator('#space').evaluate((el) => {
      el.style.height = ''
    })
    await delayed.waitForFunction(() => document.querySelector('#book').clientWidth > 1100)
    console.log(engine.name(), 'late stylesheet, reload and resizing without viewport change OK')
  } finally {
    await delayed.close()
  }

  const page = await setup(390, 844)
  try {
    await page.route('**/domik/voices/ru/hello.mp3*', (route) => route.abort())
    await page.goto(new URL(game, base).href)
    await by(page, 'girl').tap()
    await page.waitForFunction(() => window.fallbacks.length === 1)
    assert.equal((await page.evaluate(() => window.fallbacks))[0][0], 'ru-RU')
    await button(page, 'language').tap()
    await page.locator('dialog [data-lang=en]').tap()
    await waitClip(page, 'en', 'room')
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })))
    await silent(page)
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })))
    await by(page, 'cat').tap()
    await waitClip(page, 'en', 'pet')
    await page.route('**/domik/voices/en/help.mp3*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 670))
      await route.continue().catch(() => {})
    })
    await button(page, 'help').tap()
    await button(page, 'close').tap()
    await page.waitForTimeout(820)
    assert.ok(await page.evaluate(() => window.signal(0) < 0.0001), 'late voice after closing help')
    await silent(page)
    assert.ok(!(await page.evaluate(() => window.clips)).some((p) => p.endsWith('/help.mp3')))
    assert.equal(await page.evaluate(() => window.fallbacks.length), 1)
    console.log(engine.name(), 'missing voice, delayed response, hide, return and cancellation OK')
  } finally {
    await page.close()
  }

  const quiet = await setup(320, 568, true)
  try {
    await quiet.goto(new URL(game, base).href)
    await by(quiet, 'leaves').tap()
    assert.equal(await quiet.locator('.money b').textContent(), '3')
    await button(quiet, 'shop').tap()
    await quiet.locator('[data-gift=bow]').tap()
    assert.equal(await quiet.locator('.money b').textContent(), '0')
    await nav(quiet, 'kitchen').tap()
    await by(quiet, 'fish').tap()
    await by(quiet, 'cat').tap()
    assert.ok((await quiet.locator('.progress').getAttribute('aria-label')).includes('1/4'))
    console.log(engine.name(), 'playable without audio or storage')
  } finally {
    await quiet.close()
  }
}

async function mixControls() {
  const page = await setup(360, 640)
  const act = (key) => button(page, key).tap()
  const settings = async () => {
    await act('help')
    await page.locator('dialog [data-do=sound]').tap()
  }
  const slider = (channel, key) => page.locator('[data-volume=' + channel + ']').press(key)
  try {
    await page.goto(new URL('/domik/?lang=de', base).href)
    await settings()
    await waitClip(page, 'de', 'sound')
    await slider('speech', 'Home')
    await slider('effects', 'Home')
    await slider('music', 'End')
    await page.waitForFunction(() => window.signal(1) > 0.001)
    assert.ok(await page.evaluate(() => window.signal(0) === 0 && window.signal(2) === 0))
    assert.equal(await page.locator('dialog [data-do=music]').getAttribute('aria-pressed'), 'true')
    await act('close')
    await page.reload()
    await by(page, 'cat').tap()
    await page.waitForFunction(() => window.signal(1) > 0.001)
    assert.deepEqual(await page.evaluate(() => window.clips), [])
    assert.deepEqual((await read(page)).levels, { music: 100, effects: 0, speech: 0 })
    await settings()
    await slider('music', 'Home')
    await silent(page)
    await slider('speech', 'End')
    await waitClip(page, 'de', 'sound')
    await slider('effects', 'End')
    await page.waitForFunction(() => window.signal(2) > 0.001)
    await page.locator('dialog [data-do=mute]').tap()
    await silent(page)
    assert.equal((await read(page)).muted, true)
    await act('close')
    await by(page, 'music').tap()
    await silent(page)
    await act('mute')
    await page.waitForFunction(() => window.signal(1) > 0.0005 && window.signal(0) > 0.001)
    console.log(engine.name(), 'independent speech, effects and music levels, save, mute and restore OK')
  } catch (error) {
    console.log(await read(page))
    await shot(page, 'sound-failure')
    throw error
  } finally {
    await page.close()
  }
}

async function growUp() {
  const page = await setup(320, 568)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const act = (key) => button(page, key).tap()
  const tap = (id) => by(page, id).tap()
  const go = (room) => nav(page, room).tap()
  const gift = async (id) => {
    await act('shop')
    await page.locator('[data-gift=' + id + ']').tap()
    assert.ok((await read(page)).gifts.includes(id))
  }
  try {
    await page.goto(new URL(game, base).href)
    await act('mute')
    // Stroke in place, then carry on with single taps. Use only money
    // earned here, including when buying the most expensive gift.
    const [x, y] = await point(by(page, 'cat'))
    await page.mouse.move(x, y)
    await page.mouse.down()
    for (const offset of [-16, 17, -16, 0]) await page.mouse.move(x + offset, y + 3)
    await page.mouse.up()
    assert.deepEqual((await read(page)).hearts, ['pet'])
    assert.ok(!(await read(page)).places.cat)
    const baby = (await by(page, 'cat').boundingBox()).width
    for (let i = 1; i <= 3; i++) {
      for (const id of ['cat', 'yarn', 'cat', 'bed']) await tap(id)
      await go('kitchen')
      for (const id of ['fish', 'bowl', 'berry', 'waffle', 'waffle', 'girl']) await tap(id)
      await go('room')
      assert.equal((await read(page)).stage, i)
      for (const id of ['leaves', 'tracks']) await tap(id)
      assert.equal((await read(page)).coins, 15 * i)
    }
    assert.ok((await by(page, 'cat').boundingBox()).width > baby * 1.25)
    await go('garden')
    for (const flower of ['tulip', 'daisy', 'rose']) {
      await tap(flower)
      await tap('basket')
    }
    assert.equal((await read(page)).coins, 53)
    for (const id of ['bow', 'ball', 'cushion', 'brush', 'bubbles', 'tower']) await gift(id)
    assert.equal((await read(page)).coins, 2)
    await tap('tower')
    assert.equal((await read(page)).places.cat.dock, 'tower')
    await gift('bow')
    assert.equal((await read(page)).bow, false)
    await gift('bow')
    assert.equal((await read(page)).bow, true)
    await gift('brush')
    await tap('brush')
    assert.ok((await read(page)).hearts.includes('pet'))
    for (const costume of ['bee', 'dino', 'pajamas', 'sailor', 'strawberry', 'fairy']) {
      await tap(costume)
      assert.equal((await read(page)).outfit, costume)
    }
    await gift('cushion')
    await tap('cushion')
    assert.equal((await read(page)).places.cat.dock, 'cushion')
    await tap('ball')
    await tap('girl')
    assert.equal((await read(page)).places.ball.dock, 'hand')
    await go('kitchen')
    // The top handle of the open fridge stays exposed above the food.
    const fridge = by(page, 'fridge')
    const area = await fridge.boundingBox()
    const handle = { position: { x: 0.36 * area.width, y: 0.17 * area.height } }
    await fridge.tap(handle)
    assert.equal(await by(page, 'fish').count(), 0)
    await fridge.tap(handle)
    assert.equal(await by(page, 'fish').count(), 1)
    await drag(page, 'ball', 'table', true)
    assert.equal((await read(page)).places.ball.dock, 'table')
    await tap('water')
    await tap('cat')
    await go('room')
    await tap('girl')
    await tap('cat')
    await tap('bed')
    for (const id of ['cat', 'girl']) assert.equal((await read(page)).places[id].dock, 'bed')
    assert.equal((await read(page)).coins, 6)
    await page.setViewportSize({ width: 568, height: 320 })
    // WebKit can deliver the resize event one frame after updating innerWidth.
    await page.waitForFunction(
      () =>
        !document.querySelector('#domik').classList.contains('portrait') &&
        document.querySelector('nav').getBoundingClientRect().bottom <= innerHeight + 6
    )
    await across(page)
    await shot(page, 'grown-up')
    await page.reload()
    await by(page, 'girl').waitFor()
    assert.equal((await read(page)).gifts.length, 6)
    assert.equal((await read(page)).stage, 3)
    assert.equal((await read(page)).coins, 6)
    await act('help')
    await page.locator('dialog [data-do=arrange]').tap()
    assert.deepEqual((await read(page)).places, {})
    assert.equal((await read(page)).gifts.length, 6)
    console.log(engine.name(), 'all stages, renewable jobs, six costumes, six gifts, both in bed, rotation and tidy OK')
  } catch (error) {
    console.log(await read(page))
    await shot(page, 'growth-failure')
    throw error
  } finally {
    await page.close()
  }
}

// Optional, needs ffmpeg and uv. Listen to the captures in tmp/domik-*/.
async function checkMix(lang) {
  const page = await setup(390, 844, false, true)
  try {
    await page.goto(new URL('/domik/?lang=' + lang, base).href)
    const steps = [
      ['girl', 'hello'],
      ['music', 'melody'],
      ['cat', 'pet'],
      ['yarn', 'play'],
      ['leaves', 'sweep'],
      ['kitchen', 'kitchen'],
      ['fish', 'fish'],
      ['cat', 'fed'],
    ]
    for (const [index, [id, clip]] of steps.entries()) {
      await (id === 'kitchen' ? nav(page, id) : by(page, id)).tap()
      try {
        await page.waitForFunction((i) => window.cues[i]?.ended, index)
      } catch (error) {
        console.error('Waiting for', lang, clip, await page.evaluate(() => [window.cues, window.fallbacks]))
        await shot(page, 'mix-' + lang + '-failure')
        throw error
      }
      assert.equal(await page.evaluate((i) => window.cues[i].path, index), `/domik/voices/${lang}/${clip}.mp3`)
      if (clip === 'pet') await page.waitForTimeout(1250)
    }
    await page.waitForTimeout(370)
    const { rate, samples } = await readMix(page)
    const out = `${output}/mix-${lang}.wav`
    execFileSync(
      'ffmpeg',
      ['-loglevel', 'error', '-y', '-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', '-', out],
      { input: samples }
    )
    const cues = await page.evaluate(() => window.cues)
    assert.equal(cues.length, steps.length)
    assert.deepEqual(await page.evaluate(() => window.fallbacks), [])
    const args = cues.flatMap((c) => ['--at', String(c.start), 'public' + c.path])
    console.log(out)
    execFileSync('uv', ['run', 'scripts/voice-room/measure-mix.py', out, ...args], { stdio: 'inherit' })
  } finally {
    await page.close()
  }
}

try {
  if (process.argv.includes('--mix')) {
    for (const lang of ['ru', 'de', 'en']) await checkMix(lang)
  } else if (process.argv.includes('--grow')) {
    await growUp()
  } else if (process.argv.includes('--levels')) {
    await mixControls()
  } else {
    for (const [lang, w, h, full] of [
      ['ru', 1280, 800, true],
      ['de', 320, 568, false],
      ['en', 390, 844, true],
      ['ru', 844, 390, false],
      ['de', 768, 1024, false],
    ]) {
      if (!process.env.WIDTH || +process.env.WIDTH === w) await play(lang, w, h, full)
    }
    if (!process.env.WIDTH) {
      await growUp()
      await mixControls()
      await failures()
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
