// With Vite and node server/kvisti/relay.mjs running, exercise two independent
// language profiles. A generated sine wave replaces the microphone entirely.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { chromium, webkit } from 'playwright-core'

const base = process.env.BASE_URL || 'http://localhost:5173/'
const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const browser = await engine.launch(
  engine === chromium && !existsSync(chromium.executablePath()) ? { channel: 'chrome' } : {},
)
const errors = []
const control = (page, action) => page.locator('[data-net="' + action + '"]')
const press = (page, action) => control(page, action).click()

async function player(lang, invitation = '') {
  const page = await browser.newPage({ viewport: { width: 320, height: 710 }, isMobile: true, hasTouch: true })
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(4500)
  await page.goto(new URL('/kvisti/health' + invitation, base).href)
  await page.setContent(
    '<!doctype html><meta name="viewport" content="width=device-width"><main style="width:264px; margin:auto; font-family:sans-serif"></main>',
  )
  await page.evaluate(async (lang) => {
    const { createOnline } = await import('/src/kvisti/online.ts')
    const meters = [],
      connect = AudioNode.prototype.connect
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
    AudioNode.prototype.connect = function (target, ...args) {
      if (target !== this.context.destination) return connect.call(this, target, ...args)
      const meter = this.context.createAnalyser(),
        mute = this.context.createGain()
      mute.gain.value = 0
      connect.call(this, meter)
      connect.call(meter, mute)
      connect.call(mute, target)
      meters.push(meter)
      return target
    }
    const samples = new Float32Array(2048)
    window.signal = () =>
      meters.some((meter) => {
        if (meter.context.state !== 'running') return false
        meter.getFloatTimeDomainData(samples)
        return samples.some((s) => Math.abs(s) > 0.01)
      })
    window.lang = lang
    window.state = {
      x: 3,
      y: 0,
      z: 2,
      speed: 0,
      ride: 0,
      yaw: 0,
      total: 5,
      jump: false,
      wave: false,
      dance: false,
      pet: { kind: lang === 'ru' ? 0 : 2, stage: 1, wear: 1 },
      style: { skin: 0, hair: 0, cut: 0, face: 0, outfit: 0, bottom: 0, accessory: 0 },
    }
    window.notices = []
    window.peers = []
    window.room = createOnline({
      lang: () => window.lang,
      muted: () => false,
      state: () => window.state,
      peers: (players) => {
        window.peers = players
      },
      changed: () => {
        window.notified = true
      },
      message: (id, text, cue) => window.notices.push([id, text, cue]),
      photo: () => document.createElement('canvas').toDataURL('image/jpeg'),
      prize: (pet) => {
        window.prize = pet.kind
      },
      trade: (sent, newPet) => {
        if (window.state.pet.kind !== sent.kind) return false
        window.state.pet = newPet
        return true
      },
    })
    window.openPanel = () => window.room.render(document.querySelector('main'))
    const hud = window.room.walkie()
    hud.id = 'walkie'
    document.body.append(hud)
    window.openPanel()
  }, lang)
  return page
}
async function size(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
}
try {
  const a = await player('ru')
  await size(a)
  await press(a, 'create')
  const code = (await control(a, 'share').innerText()).replace(/[^A-Z2-9]/g, '')
  assert.equal(code.length, 8)
  const b = await player('de', '#friends=' + code)
  assert.ok(await b.evaluate(() => window.room.invited()))
  await press(b, 'join')
  await a.waitForFunction(() => window.peers.length === 1)
  await b.waitForFunction(() => window.peers.length === 1)
  await b.evaluate(() => {
    window.state.x = -20
  })
  await a.waitForFunction(() => window.peers[0].x === -20)
  await size(b)
  await press(a, 'chat')
  await size(a)
  await b.evaluate(() => window.room.close())
  await press(a, 'hi')
  await b.waitForFunction(() => window.notified)
  assert.deepEqual(await b.evaluate(() => window.notices.at(-1)), [1, 'Hallo!', 'hi'])
  await b.evaluate(() => {
    window.lang = 'en'
    window.openPanel()
  })
  assert.match(await b.locator('.kr-log').innerText(), /Hello!/)
  await wait(350)
  await press(b, 'sticker-3')
  await a.waitForFunction(() => window.notices.at(-1)[1] === '😮')
  await press(a, 'photo')
  await b.locator('.kr-log img').waitFor()
  await press(b, 'view-0')
  await b.locator('.kr-preview').waitFor()
  await size(b)

  await press(a, 'friends')
  await press(a, 'grid')
  await press(b, 'accept')
  for (const [page, i] of [
    [a, 0],
    [b, 3],
    [a, 1],
    [b, 4],
    [a, 2],
  ])
    await press(page, 'move-' + i)
  await press(b, 'done')
  await press(a, 'done')
  assert.equal(await a.evaluate(() => window.notices.at(-1)[2]), 'win')
  await wait(540)
  await press(a, 'duel')
  await press(b, 'accept')
  await press(a, 'move-1')
  await press(b, 'move-0')
  await a.waitForFunction(() => window.prize === 2)
  await press(a, 'done')
  await press(b, 'done')
  await wait(540)
  await press(a, 'trade')
  await press(b, 'accept')
  await control(a, 'accept').waitFor()
  await b.evaluate(() => {
    window.state.pet.wear = 2
  })
  await control(a, 'trade').waitFor()
  await control(b, 'trade').waitFor()
  assert.equal(await a.evaluate(() => window.state.pet.kind), 0)
  await wait(540)
  await press(a, 'trade')
  await press(b, 'accept')
  await press(a, 'accept')
  await a.waitForFunction(() => window.state.pet.kind === 2)
  await b.waitForFunction(() => window.state.pet.kind === 0)

  for (const page of [a, b]) {
    assert.ok(await page.locator('#walkie').isHidden())
    await press(page, 'radio')
    await press(page, 'on')
    await control(page, 'hold').waitFor()
    assert.ok(await page.locator('#walkie').isVisible())
  }
  await a.evaluate(() => {
    window.room.close()
    window.lang = 'de'
    document.documentElement.lang = 'de'
  })
  assert.match(await a.locator('#walkie').getAttribute('aria-label'), /halten/)
  const rect = await a.locator('#walkie').boundingBox()
  await a.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
  await a.mouse.down()
  await b.waitForFunction(() => window.signal())
  assert.equal(await a.locator('#walkie').getAttribute('aria-pressed'), 'true')
  await a.mouse.up()
  await a.waitForFunction(() => window.track.readyState === 'ended')
  await b.evaluate(() => window.room.silence())
  assert.equal(await b.evaluate(() => window.signal()), false)
  assert.ok(await b.locator('#walkie').isHidden())

  await a.evaluate(() => window.openPanel())
  await press(a, 'friends')
  await press(a, 'confirm')
  await press(a, 'remove')
  await b.waitForFunction(() => window.room.count() === 0)
  await a.waitForFunction(() => !window.peers.length)
  assert.notEqual((await control(a, 'share').innerText()).replace(/[^A-Z2-9]/g, ''), code)
  await press(a, 'leave')
  assert.equal(await a.evaluate(() => window.room.self()), 0)
  assert.deepEqual(errors, [])
  console.log(
    'KVISTI · ' + engine.name() + ' · two mobile clients, RU/DE/EN, snapshots, games, trades, audio signal and stop OK',
  )
} finally {
  await browser.close()
}
