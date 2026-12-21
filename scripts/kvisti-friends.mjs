// Run against Vite or the published game. The two clean profiles enter only the
// room created by this run. A synthetic tone replaces the hardware microphone.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'

const origin = new URL(process.env.BASE_URL || 'http://localhost:5173/').origin
const route = new URL('/kvisti/', origin)
const launch = (engine) =>
  engine === 'webkit'
    ? webkit.launch()
    : chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const browser = await launch(process.env.ENGINE)
let guest = browser
const errors = []
const players = []
const net = (page, action) => page.locator('[data-net="' + action + '"]')
const press = (page, action) => net(page, action).click()
const use = (page, action, root = '#body') => page.locator(root + ' [data-do="' + action + '"]').click()
const open = (page) => use(page, 'friends', '#dock')
const close = (page) => page.locator('#close').click()

async function player(lang, invitation = '') {
  const page = await (invitation ? guest : browser).newPage({
    viewport: lang === 'ru' ? { width: 390, height: 844 } : { width: 980, height: 600 },
    isMobile: true,
    hasTouch: true,
  })
  players.push(page)
  page.setDefaultTimeout(15000)
  page.on('pageerror', (e) => errors.push(lang + ' ' + e.message))
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: async () => {
          const c = new AudioContext()
          await c.resume()
          const oscillator = c.createOscillator()
          const output = c.createMediaStreamDestination()
          oscillator.connect(output)
          oscillator.start()
          window.track = output.stream.getAudioTracks()[0]
          return output.stream
        },
      },
    })
    // Count received frames even when the listener turns the walkie down to zero.
    window.incoming = 0
    window.WebSocket = class extends WebSocket {
      constructor(...args) {
        super(...args)
        this.addEventListener('message', (e) => {
          if (e.data instanceof ArrayBuffer && e.data.byteLength === 1602) window.incoming++
        })
      }
    }
    // Measure rendered radio samples separately from speech and effects.
    // The test tone never reaches the system output.
    const connect = AudioNode.prototype.connect
    let meter
    AudioNode.prototype.connect = function (target, ...args) {
      if (target !== this.context.destination || this.buffer?.sampleRate !== 16000 || this.buffer.length !== 800)
        return connect.call(this, target, ...args)
      if (!meter) {
        meter = this.context.createAnalyser()
        const mute = this.context.createGain()
        mute.gain.value = 0
        connect.call(meter, mute)
        connect.call(mute, target)
      }
      connect.call(this, meter)
      return target
    }
    const samples = new Float32Array(2048)
    window.radioLevel = () => {
      if (!meter || meter.context.state !== 'running') return 0
      meter.getFloatTimeDomainData(samples)
      return samples.reduce((peak, s) => Math.max(peak, Math.abs(s)), 0)
    }
    window.radioSignal = () => window.radioLevel() > 0.01
  })
  const response = await page.goto(route.href + '?lang=' + lang + invitation)
  assert.ok(response.ok())
  await page.locator('#dock [data-do="friends"]').waitFor({ state: 'attached' })
  assert.equal(await page.locator('html').getAttribute('lang'), lang)
  return page
}

async function claim(page) {
  await use(page, 'gift', '#left')
  await use(page, 'today')
  await page.locator('#overlay').waitFor({ state: 'hidden' })
}
async function progress(page, value) {
  await page.waitForFunction((expected) => {
    const save = JSON.parse(localStorage.getItem('spielzeuge.kvisti.1'))
    return save?.pets[save.active]?.progress === expected
  }, value)
}

try {
  const a = await player('ru')
  await claim(a)
  await use(a, 'map', '#dock')
  await use(a, 'visit:hospital')
  for (let i = 0; i < 3; i++) await use(a, 'snow:' + i)
  await progress(a, 1)
  await close(a)
  await use(a, 'map', '#dock')
  await use(a, 'visit:tree')
  await close(a)
  await open(a)
  await press(a, 'create')
  const code = (await net(a, 'share').innerText()).replace(/[^A-Z2-9]/g, '')
  assert.equal(code.length, 8)
  if (process.env.FRIEND_ENGINE) guest = await launch(process.env.FRIEND_ENGINE)
  console.log('Host', browser.browserType().name(), '· Guest', guest.browserType().name())
  const b = await player('de', '#friends=' + code)
  await press(b, 'join')
  await net(a, 'peer-2').waitFor()
  await net(b, 'peer-1').waitFor()
  await close(b)
  await claim(b)
  await progress(b, 0)
  const marker = b.locator('#markers .remote[data-do="peer1"]')
  await marker.waitFor()
  assert.match(await marker.innerText(), /Freund 1/)
  await marker.click()
  await net(b, 'peer-1').waitFor()
  await press(b, 'meet')
  await b.locator('#overlay').waitFor({ state: 'hidden' })
  await marker.waitFor()
  console.log(origin, '· invitation, separate languages, live 3D friend marker OK')

  // Meeting the friend already cached the greeting. Request a different line.
  await press(a, 'chat')
  await Promise.all([
    b.waitForResponse((r) => r.url().endsWith('/kvisti/voices/de/come.mp3') && r.ok()),
    b.locator('#dock .alert[data-do="friends"]').waitFor(),
    press(a, 'come'),
  ])
  await open(b)
  assert.match(await b.locator('.kr-log').innerText(), /Komm zu mir!/)
  await press(a, 'photo')
  await b.waitForFunction(() => document.querySelector('.kr-log img')?.naturalWidth > 0)
  console.log('German caption, recorded cue and shared photo OK')

  await press(b, 'friends')
  await press(a, 'friends')
  await press(a, 'trade')
  await press(b, 'review')
  await press(b, 'accept')
  await press(a, 'review')
  await press(a, 'accept')
  await Promise.all([progress(a, 0), progress(b, 1)])
  console.log('Both players confirmed and received the exchanged pets')

  for (const page of [a, b]) {
    await press(page, 'radio')
    await press(page, 'on')
    await net(page, 'hold').waitFor()
    await close(page)
    await page.locator('#walkie').waitFor()
  }
  const rect = await a.locator('#walkie').boundingBox()
  await a.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
  await a.mouse.down()
  await b.waitForFunction(() => window.radioSignal())
  await a.mouse.up()
  await a.waitForFunction(() => window.track.readyState === 'ended')
  const volume = async (n) => {
    await use(b, 'sound', '#settings')
    await b.locator('#mix-radio').fill(String(n))
    await close(b)
  }
  await volume(0)
  await b.waitForFunction(() => !window.radioSignal())
  const inactive = await b.evaluate(() => window.incoming)
  await a.mouse.down()
  await b.waitForFunction((n) => window.incoming >= n + 7, inactive)
  assert.equal(await b.evaluate(() => window.radioLevel()), 0)
  await a.mouse.up()
  await a.waitForFunction(() => window.track.readyState === 'ended')
  await volume(30)
  await a.mouse.down()
  await b.waitForFunction(() => window.radioLevel() > 0.08)
  assert.ok(await b.evaluate(() => window.radioLevel() <= 0.201))
  await a.mouse.up()
  await a.waitForFunction(() => window.track.readyState === 'ended')
  console.log('Radio packets arrive with the fader down, and the 30% setting limits the received tone')
  await use(b, 'mute', '#settings')
  await b.locator('#walkie').waitFor({ state: 'hidden' })
  assert.equal(await b.evaluate(() => window.radioSignal()), false)
  await open(a)
  await press(a, 'leave')
  await marker.waitFor({ state: 'detached' })
  await open(b)
  await press(b, 'leave')
  assert.deepEqual(errors, [])
  console.log('Push-to-talk signal, release, mute and room cleanup OK')
} catch (error) {
  await mkdir('tmp/kvisti-friends', { recursive: true })
  for (const [i, page] of players.entries()) {
    await page.screenshot({ path: 'tmp/kvisti-friends/player-' + i + '.png', timeout: 5000 }).catch(() => {})
  }
  console.error(errors)
  throw error
} finally {
  await Promise.all([browser.close(), guest !== browser && guest.close()])
}
