// Exercise a real private room with disposable browser profiles. The native
// share sheet is replaced with a capture so no real invitation ever goes out.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'

const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const base = new URL('/kvisti/', process.env.BASE_URL || 'http://localhost:5173/')
const dir = 'tmp/kvisti-playdate'
await mkdir(dir, { recursive: true })
const browser = await engine.launch(
  engine === chromium && !existsSync(chromium.executablePath()) ? { channel: 'chrome' } : {},
)
const players = [],
  errors = []
const target = (page, key, root = '#body') => page.locator(root + ' [data-do="' + key + '"]')
const act = (page, key, root) => target(page, key, root).tap()
const net = (page, key) => page.locator('[data-net="' + key + '"]')
const press = (page, key) => net(page, key).tap()
const shot = (page, key) => page.screenshot({ path: dir + '/' + engine.name() + '-' + key + '.png' })
const game = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('spielzeuge.kvisti.1')))
const close = (page) => page.locator('#close').tap()
async function start(lang, pets, url = base.href) {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: lang === 'ru' ? { width: 390, height: 844 } : { width: 1024, height: 768 },
    serviceWorkers: 'block',
  })
  players.push(page)
  page.setDefaultTimeout(15500)
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.addInitScript(
    ([language, pets]) => {
      localStorage.setItem('spielzeuge.lang', language)
      localStorage.setItem('spielzeuge.kvisti.mute', '1')
      localStorage.setItem(
        'spielzeuge.kvisti.1',
        JSON.stringify({
          pets: pets.map((item) => (typeof item === 'number' ? { kind: item, stage: 2, progress: 0, wear: 0 } : item)),
        }),
      )
      Object.defineProperty(navigator, 'share', {
        value: async ({ url }) => {
          window.shared = url
        },
      })
      const send = WebSocket.prototype.send
      window.voicePackets = 0
      WebSocket.prototype.send = function (data) {
        if (data instanceof ArrayBuffer) window.voicePackets++
        else if (typeof data === 'string') {
          const packet = JSON.parse(data)
          if (packet.type === 'state') window.lastState = packet.state
        }
        send.call(this, data)
      }
    },
    [lang, pets],
  )
  await page.goto(url)
  await page.locator('#dock button').first().waitFor({ state: 'attached' })
  return page
}
async function offerCheck(p, n) {
  await p.waitForFunction((count) => document.querySelectorAll('.kr-entry').length === count, n)
}
try {
  const egg = {
    kind: 1,
    stage: 0,
    progress: 1,
    wear: 0,
    plan: ['wantMix', 'wantLights', 'wantPark', 'wantScoop'],
    mix: 11,
    lit: 1,
  }
  const mount = {
    kind: 2,
    stage: 2,
    progress: 0,
    wear: 3,
    mix: 15,
    plan: ['wantBath', 'wantPairs', 'wantLights', 'fish'],
  }
  const a = await start('ru', [egg, 3, 7, 9, 8])
  await act(a, 'help', '#settings')
  await act(a, 'guide:friends')
  await a.locator('#coach').waitFor()
  await act(a, 'friends', '#dock')
  await press(a, 'create')
  await net(a, 'sendlink').waitFor()
  await a.locator('.kr-qr svg').waitFor()
  const qr = a.locator('.kr-qr svg')
  await shot(a, 'link')
  // An on-screen lesson must never obscure the code a friend is scanning.
  const scan = await qr.boundingBox()
  const label = await a.locator('#coach').boundingBox()
  assert.ok(label && label.y + label.height < scan.y)
  await press(a, 'zoom')
  await shot(a, 'zoom')
  assert.ok((await qr.boundingBox()).width > scan.width)
  await press(a, 'zoom')
  await press(a, 'sendlink')
  await a.waitForFunction(() => window.shared)
  const link = await a.evaluate(() => window.shared)
  const code = (await net(a, 'share').innerText()).replace(/[^A-Z2-9]/g, '')
  assert.equal(link, base.href + '#friends=' + code)
  assert.ok(await qr.isVisible())
  const b = await start('de', [4, 6, mount, 10], link)
  await shot(b, 'received')
  assert.equal(await b.locator('html').getAttribute('lang'), 'de')
  await press(b, 'join')
  await net(a, 'peer-2').waitFor()
  await net(b, 'peer-1').waitFor()
  const original = await game(a)
  await press(a, 'trade')
  await press(a, 'select-1')
  await offerCheck(b, 3)
  assert.equal(await net(a, 'select-2').count(), 0, 'protected seasonal pet should stay out of an offer')
  await press(b, 'review')
  await press(b, 'accept')
  await net(a, 'review').waitFor()
  await press(a, 'select-3')
  await Promise.all([offerCheck(a, 4), offerCheck(b, 4)])
  assert.equal(await net(a, 'review').count(), 0, 'editing must withdraw prior approval')
  await net(b, 'review').waitFor()
  await press(b, 'cancel')
  await net(a, 'trade').waitFor()
  assert.deepEqual(await game(a), original)
  await a.waitForTimeout(540)
  await press(a, 'trade')
  await press(a, 'select-1')
  await offerCheck(b, 3)
  await press(b, 'select-2')
  await offerCheck(a, 4)
  await offerCheck(b, 4)
  await press(b, 'select-0')
  await offerCheck(a, 3)
  await offerCheck(b, 3)
  await shot(b, 'offer')
  await press(b, 'review')
  await press(b, 'accept')
  await press(a, 'review')
  await shot(a, 'review')
  await press(a, 'accept')
  await Promise.all([net(a, 'trade').waitFor(), net(b, 'trade').waitFor()])
  assert.deepEqual(
    (await game(a)).pets.map((p) => p.kind),
    [7, 9, 8, mount.kind],
  )
  assert.deepEqual(
    (await game(b)).pets.map((p) => p.kind),
    [4, 6, 10, 1, 3],
  )
  assert.deepEqual((await game(a)).pets[3], mount)
  assert.deepEqual((await game(b)).pets[3], egg)
  console.log(
    'Private invitation, edit, withdrawal, decline, protection and 2-for-1 exchange with borrowed wings and a half-finished wish OK',
  )
  await close(a)
  await close(b)
  await act(b, 'visit:tree', '#action')
  await act(b, 'light')
  const hatch = (await game(b)).pets[3]
  assert.deepEqual(hatch, { kind: 1, stage: 1, progress: 2, wear: 0, plan: egg.plan, mix: 11 })
  await act(a, 'ride:3', '#action')
  await a.waitForFunction(() => window.lastState?.ride === 3 && window.lastState.y === 0)
  await act(a, 'ride:4', '#action')
  await a.waitForFunction(() => window.lastState?.ride === 4 && window.lastState.y > 5)
  if (engine === chromium) {
    const cdp = await a.context().newCDPSession(a)
    for (const [button, up] of [
      ['#jump', true],
      ['#down', false],
    ]) {
      const { x, y, width, height } = await a.locator(button).boundingBox()
      const touchPoints = [{ x: x + width / 2, y: y + height / 2, id: 0 }]
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
      await a.waitForFunction((up) => (up ? window.lastState.y > 10 : window.lastState.y < 7), up)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
  } else {
    await a.keyboard.down('Space')
    await a.waitForFunction(() => window.lastState.y > 10)
    await a.keyboard.up('Space')
    await a.keyboard.down('Shift')
    await a.waitForFunction(() => window.lastState.y < 7)
    await a.keyboard.up('Shift')
  }
  await shot(a, 'flight')
  await act(a, 'land', '#action')
  await a.waitForFunction(() => window.lastState.ride === 3 && window.lastState.y === 0)
  console.log('Winged mount walks, takes off on command, climbs, descends and lands')
  await act(a, 'map', '#dock')
  await act(a, 'visit:home')
  await act(a, 'decorate', '#playbar')
  await act(a, 'slot:2', '#markers')
  await act(a, 'place:1', '#playbar')
  await act(a, 'wall:3', '#playbar')
  await act(a, 'resume', '#playbar')
  await a.waitForFunction(() => window.lastState.home?.layout[2] === 1 && window.lastState.home.wall === 3)
  await act(b, 'friends', '#dock')
  await press(b, 'meet')
  await b.waitForFunction(() => window.lastState?.home?.owner === 1 && window.lastState.home.layout[2] === 1)
  assert.equal(await target(b, 'decorate', '#playbar').count(), 0)
  await shot(b, 'visitor')
  await act(a, 'decorate', '#playbar')
  await act(a, 'place:3', '#playbar')
  await act(a, 'resume', '#playbar')
  await b.waitForFunction(() => window.lastState.home?.layout[2] === 3)
  assert.notEqual((await game(b)).room[2], 3)
  await act(a, 'leave', '#playbar')
  await act(b, 'leave', '#playbar')
  await act(a, 'map', '#dock')
  await act(a, 'visit:wedding')
  await act(a, 'inviteGroup')
  await act(b, 'attend', '#rsvp')
  await a.waitForFunction(() => document.querySelector('#inviteGroup')?.innerText.includes('1'))
  await act(a, 'party')
  await Promise.all([a, b].map((p) => p.locator('body.celebrating').waitFor()))
  await b.waitForTimeout(2280)
  await shot(b, 'wedding')
  for (const p of [a, b]) {
    await act(p, 'endParty', '#playbar')
    assert.equal(await p.evaluate(() => window.voicePackets), 0)
    await act(p, 'friends', '#dock')
    await press(p, 'leave')
  }
  assert.deepEqual(errors, [])
  console.log(engine.name(), 'shared house visit, live layout, guest isolation and attended wedding OK')
} catch (err) {
  console.log(errors)
  for (const [i, p] of players.entries()) await shot(p, 'failure' + i).catch(() => {})
  throw err
} finally {
  await browser.close()
}
