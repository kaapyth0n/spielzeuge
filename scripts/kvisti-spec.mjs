// Run against either a local preview or the published build. No debug hooks.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'

const base = new URL(process.env.BASE_URL || 'http://localhost:5173/')
const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const browser = await engine.launch(
  engine === chromium
    ? {
        ...(!existsSync(chromium.executablePath()) ? { channel: 'chrome' } : {}),
        args: ['--enable-unsafe-swiftshader'],
      }
    : {},
)
const errors = []
const shots = 'tmp/kvisti'
await mkdir(shots, { recursive: true })
const profiles = [
  ['ru', 1280, 800, 'Квисти Мир'],
  ['de', 320, 700, 'Kvisti Welt'],
  ['en', 740, 360, 'Kvisti World'],
]
async function scene(lang, width, height, title) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: lang !== 'ru',
    hasTouch: true,
    serviceWorkers: 'block',
  })
  page.setDefaultTimeout(12500)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    // Meter the signal at the actual audio destination, separating the toy
    // speech context from the effects context. Deliver silence to the OS.
    const meters = []
    const node = AudioNode.prototype.connect
    const voices = new WeakSet()
    const hook = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      voices.add(this.context)
      return hook.call(this, ...args)
    }
    AudioNode.prototype.connect = function (target, ...rest) {
      if (target !== this.context.destination) return node.call(this, target, ...rest)
      const meter = this.context.createAnalyser(),
        silence = this.context.createGain()
      silence.gain.value = 0
      meters.push(meter)
      node.call(this, meter)
      node.call(meter, silence)
      node.call(silence, target)
      return target
    }
    const samples = new Float32Array(2048)
    window.signal = () =>
      meters.some((m) => {
        if (!voices.has(m.context)) return false
        m.getFloatTimeDomainData(samples)
        return samples.some((v) => Math.abs(v) > 0.003)
      })
    window.spoken = []
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: (u) => {
          if (u.volume) {
            window.spoken.push(u.text)
            window.speechLevel = u.volume
          }
        },
        cancel() {},
        getVoices: () => [],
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
  })
  const press = async (label, root = '#body') => page.locator(root + ' [data-do="' + label + '"]').tap()
  const dock = (k) => press(k, '#dock')
  const setting = (k) => press(k, '#settings')
  const close = () => page.locator('#close').tap()
  const go = (k) => press('visit:' + k, '#action')
  const snapshot = (name) => page.screenshot({ path: shots + '/' + lang + '-' + name + '.png' })
  const game = () => page.evaluate(() => JSON.parse(localStorage.getItem('spielzeuge.kvisti.1')))
  try {
    await page.goto(new URL('/?lang=' + lang, base).href)
    const link = page.locator('.catalog-grid a.toy-card--kvisti').filter({ hasText: title })
    await link.tap()
    await page.waitForURL('**/kvisti/')
    await page.locator('#dock button').first().waitFor()
    assert.equal(await page.title(), title)
    await snapshot('start')
    await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/kvisti/voices/' + lang + '/hospital.mp3') && r.ok()),
      press('claimNow', '#action'),
    ])
    await page.waitForFunction(() => window.signal())
    await setting('mute')
    await page.waitForFunction(() => !window.signal())
    await page.reload()
    await page.locator('[data-do="unmute"]').waitFor()
    await setting('unmute')
    await dock('pets')
    for (const [action, id] of [
      ['pickWish', 'choose-wish'],
      ['choose:wantMix', 'want-mix'],
      ['wingLab', 'choose-wings'],
    ]) {
      await setting('mute')
      await page.waitForFunction(() => !window.signal())
      await setting('unmute')
      await Promise.all([
        page.waitForResponse((r) => r.url().endsWith('/kvisti/voices/' + lang + '/' + id + '.mp3') && r.ok()),
        press(action),
      ])
      await page.waitForFunction(() => window.signal())
    }
    await press('pets')
    await press('pickWish')
    await press('choose:hospital')
    await close()
    await page.waitForFunction(() => !window.signal())
    await go('hospital')
    await page.waitForFunction(() => window.signal())
    await setting('language')
    assert.notEqual(await page.locator('html').getAttribute('lang'), lang)
    for (let i = 0; i < 2; i++) await setting('language')
    await page.waitForFunction(() => window.signal())
    assert.equal(await page.title(), title)
    for (const n of [2, 0, 1]) await press('snow:' + n)
    assert.equal((await game()).pets[0].progress, 1)
    await close()
    await go('fish')
    await press('cast')
    await snapshot('river')
    await press('pull')
    assert.equal((await game()).pets[0].stage, 1)
    await go('home')
    await press('decorate', '#playbar')
    await press('wall:3', '#playbar')
    await press('place:1', '#playbar')
    await press('resume', '#playbar')
    await press('bath', '#playbar')
    await press('soap', '#playbar')
    await press('rinse', '#playbar')
    await press('resume', '#playbar')
    await press('sleep', '#playbar')
    await snapshot('bed')
    await press('resume', '#playbar')
    await go('tree')
    await press('light')
    assert.equal((await game()).pets[0].stage, 2)
    await dock('pets')
    await press('wear:2')
    await press('ride:3')
    await page.locator('#action [data-do="ride:0"]').waitFor()
    await snapshot('ride')
    await dock('garage')
    await press('ride:2')
    await page.locator('#down').waitFor()
    await page.waitForTimeout(1000)
    await snapshot('flight')
    await press('ride:0', '#action')
    await press('wardrobe', '#right')
    for (const tag of ['face', 'cut', 'outfit', 'accessory']) {
      await press('tab:' + tag)
      await press('look:2')
    }
    await press('done')
    await dock('map')
    await snapshot('map')
    await press('visit:games')
    await press('match')
    for (let n = 0; n < 5; n++) {
      const board = await page.locator('.board button').allTextContents()
      if (await page.locator('#body [data-do=match]').count()) break
      await press('cell:' + board.indexOf(''))
    }
    await close()
    await dock('map')
    await press('visit:wedding')
    await press('inviteGuest:7')
    await press('party')
    await press('photo', '#playbar')
    assert.ok(await page.locator('.photo').evaluate((image) => image.naturalWidth > 100))
    await close()
    await page.reload()
    await page.locator('#dock button').first().waitFor()
    const restored = await game()
    assert.equal(restored.style.cut, 2)
    assert.equal(restored.wall, 3)
    assert.equal(restored.room[4], 1)
    assert.equal(restored.pets.length, 1)
    assert.equal(restored.pets[0].wear, 2)
    assert.equal(restored.pets[0].stage, 2)
    assert.equal(await page.evaluate(() => window.spoken.length), 0)
    await page.route('**/voices/*/map.mp3', (route) => route.abort())
    await dock('map')
    await page.waitForFunction(() => window.spoken.length > 0)
    assert.match(await page.evaluate(() => window.spoken.at(-1)), /карт|Karte|map/)
    assert.equal(await page.evaluate(() => window.speechLevel), 0.48)
    await close()
    await page.waitForFunction(() => !window.signal())
    console.log(
      lang,
      width,
      height,
      'catalog, cold speech, mute, language, growth, ride, flight, closet, arcade, photo, restore and fallback OK',
    )
  } catch (error) {
    await snapshot('failure').catch(() => {})
    throw error
  } finally {
    await page.close()
  }
}
try {
  for (const args of profiles) await scene(...args)
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    for (const key of ['AudioContext', 'webkitAudioContext', 'speechSynthesis', 'localStorage'])
      Object.defineProperty(window, key, {
        get() {
          throw Error('Unavailable')
        },
      })
  })
  await page.goto(new URL('/kvisti/', base).href)
  await page.locator('#action [data-do=claimNow]').tap()
  await page.locator('#action [data-do="visit:hospital"]').tap()
  for (let i = 0; i < 3; i++) await page.locator('[data-do="snow:' + i + '"]').tap()
  await page.locator('#close').tap()
  await page.locator('#action [data-do="visit:fish"]').waitFor()
  assert.deepEqual(errors, [])
  console.log('No audio, speech or storage OK')
} finally {
  await browser.close()
}
