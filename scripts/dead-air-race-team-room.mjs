// Run npm run dev:radio first, or set BASE_URL to test an existing deployment.
// Runs in real time. Each page has a separate browser context and storage.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import { race, play } from './dead-air-race-team.mjs'
import { chromium } from 'playwright-core'

const app = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/relay-07/vite-room',
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await app?.listen()
const base = new URL('/dead-air/', process.env.BASE_URL || app.resolvedUrls.local[0])
const launch = process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH }
  : existsSync(chromium.executablePath())
  ? {}
  : { channel: 'chrome' }
const browser = await chromium.launch(launch)
const errors = []
let game,
  frames = 0,
  busy = false
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const shot = async (label) => {
  if (shots) await all((p, i) => p.screenshot({ path: shots + '/' + langs[i] + '-' + label + '.jpg', quality: 94 }))
}
function follow(frame) {
  const packet = JSON.parse(frame.payload)
  if (packet.kind === 'start') {
    game = race('side', packet.seed, 3)
    frames = 0
    return
  }
  if (!game || game.result || !Array.isArray(packet)) return
  frames++
  if (frames <= 60) return
  game.tick(packet)
  if (!game.result) game.tick(packet)
  if (!busy && !game.result && !(frames % 3)) {
    busy = true
    const inputs = players.map((_, i) => play(game.race, i, game.race.t))
    void all((page, i) =>
      page.evaluate((mask) => {
        const prior = window.lastMask || 0
        for (const [j, code] of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX'].entries())
          if ((prior ^ mask) & (1 << j))
            window.dispatchEvent(new KeyboardEvent(mask & (1 << j) ? 'keydown' : 'keyup', { code, bubbles: true }))
        window.lastMask = mask
      }, inputs[i])
    )
      .catch((e) => errors.push(String(e)))
      .finally(() => {
        busy = false
      })
  }
  if (frames % 450 === 0)
    console.log(
      game.race.t / 60,
      'seconds',
      game.race.relay.passes,
      'passes',
      game.race.relay.seals,
      'signed',
      game.race.cars.slice(0, 3).map((p) => Math.round(p.s))
    )
}
const players = []
const langs = ['ru', 'de', 'en']
const you = ['Ты', 'Du', 'You']
const button = (p, action) => p.locator('[data-action="' + action + '"]')
const click = (p, action) => button(p, action).click()
const screen = (p, name) => p.locator('#shell[data-screen="' + name + '"]').waitFor()
const all = (fn) => Promise.all(players.map(fn))

async function open(i, code = '') {
  const page = await browser.newPage(
    i === 0
      ? { viewport: { width: 1280, height: 800 } }
      : {
          viewport: i === 1 ? { width: 852, height: 393 } : { width: 390, height: 844 },
          hasTouch: true,
          isMobile: true,
        }
  )
  page.setDefaultTimeout(12000)
  page.on('pageerror', (e) => errors.push(langs[i] + ' ' + e.message))
  if (i === 0)
    page.on('websocket', (ws) => {
      if (ws.url().endsWith('/dead-air/wire')) ws.on('framereceived', follow)
    })
  players.push(page)
  const url = new URL(base)
  url.searchParams.set('lang', langs[i])
  if (code) url.searchParams.set('room', code)
  await page.goto(url.href)
  await screen(page, code ? 'online' : 'home')
  await click(page, 'mute')
  if (!code) await click(page, 'online')
  return page
}

async function lobby(code, count) {
  await all(async (p, i) => {
    await screen(p, 'room')
    await p
      .locator('.seat.filled')
      .nth(count - 1)
      .waitFor()
    if (count < 3) await p.locator('.seat.filled').nth(count).waitFor({ state: 'detached' })
    assert.equal(await p.locator('#pin').textContent(), code)
    assert.ok((await p.locator('.seat').nth(i).textContent()).includes(you[i]))
    assert.equal(await button(p, 'start').count(), i === 0 ? 1 : 0)
    if (!i) assert.equal(await button(p, 'start').isEnabled(), count > 1)
  })
}

async function track(names) {
  await all(async (p, i) => {
    await p.locator('.card h1').filter({ hasText: names[i] }).waitFor()
  })
}

async function start() {
  await click(players[0], 'start')
  await all(async (p, i) => {
    await screen(p, 'play')
    await p.locator('#game').waitFor()
    assert.equal(await button(p, 'pause').count(), 0)
    if (i) await p.locator('.pad [data-bit="16"]').waitFor()
  })
}

try {
  const host = await open(0)
  await click(host, 'create')
  await screen(host, 'room')
  const code = await host.locator('#pin').textContent()
  assert.match(code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/)
  await lobby(code, 1)

  const guest = await open(1)
  await guest.locator('#code').fill(code.toLowerCase())
  assert.equal(await guest.locator('#code').inputValue(), code)
  await click(guest, 'join')
  await lobby(code, 2)
  const mobile = await open(2, code)
  assert.equal(await mobile.locator('#code').inputValue(), code)
  await click(mobile, 'join')
  await lobby(code, 3)

  await track(['Шоссе на закат', 'Abendrot', 'Sunset freeway'])
  await click(host, 'next')
  await track(['Зона отчуждения', 'Sperrzone', 'Exclusion zone'])
  await click(host, 'next')
  await track(['Красный причал', 'Roter Kai', 'Red docks'])
  await click(host, 'relay')
  await all((p) => p.locator('.team-pick,.team-tag').filter({ hasText: '89.9' }).waitFor())
  await shot('relay-room')
  await start()
  await host.waitForTimeout(9200)
  await shot('relay-action')
  const results = await all(async (p, i) => {
    await p.locator('#shell[data-screen=result]').waitFor({ timeout: 110000 })
    const points = (await p.locator('.score b').allTextContents()).map(Number)
    const result = await p.locator('.result h1').textContent()
    console.log(langs[i], result, points)
    const stats = await p.locator('.score small').allTextContents()
    assert.deepEqual(
      stats,
      game.result.highlights.map((t) => t[langs[i]])
    )
    return { points, won: result === ['Победа', 'Gewonnen', 'Victory'][i] }
  })
  await shot('relay-result')
  assert.deepEqual(results[0], results[1])
  assert.deepEqual(results[0], results[2])
  assert.deepEqual(results[0], { points: game.result.scores, won: game.result.won })
  const q = game.race.relay
  console.log(q.summary('en'), game.race.t / 60, 's')
  assert.ok(results[0].won && q.passes > 0 && q.seals >= 2)
  await click(host, 'rematch')
  await lobby(code, 3)
  await click(host, 'back')
  await screen(host, 'online')
  await button(guest, 'start').waitFor()
  assert.equal(await guest.locator('#pin').textContent(), code)
  assert.ok(await button(guest, 'start').isEnabled())
  await click(guest, 'back')
  await screen(guest, 'online')
  await button(mobile, 'start').waitFor()
  assert.equal(await mobile.locator('#pin').textContent(), code)
  assert.ok(await button(mobile, 'start').isDisabled())
  await click(mobile, 'back')
  await screen(mobile, 'online')
  assert.deepEqual(errors, [])
  console.log('Three browser pilots passed the tape, beat 07, identical scores, translated highlights, room reset.')
} finally {
  await browser.close()
  await app?.close()
}
