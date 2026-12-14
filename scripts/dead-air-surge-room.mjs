// Start Vite and the relay, or set BASE_URL=https://spielzeuge.kapitonov.su.
// Runs in real time. Each page has a separate browser context and storage.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import { pilot } from './dead-air-surge-pilot.mjs'
import { chromium } from 'playwright-core'

const base = new URL('/dead-air/', process.env.BASE_URL || 'http://localhost:5173')
const launch = process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH }
  : existsSync(chromium.executablePath())
  ? {}
  : { channel: 'chrome' }
const browser = await chromium.launch(launch)
const errors = []
const app = await createServer({
  cacheDir: 'tmp/dead-air/surge-room',
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
const model = await app.ssrLoadModule('/src/dead-air/surge-sim.ts')
let run,
  drive,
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
    run = model.makeSurge(3, packet.seed)
    drive = pilot(run, model, 'normal', false, 8, 0.08)
    frames = 0
    return
  }
  if (!run || !Array.isArray(packet)) return
  frames++
  if (frames <= 60) return
  model.stepSurge(run, packet)
  model.stepSurge(run, packet)
  if (!busy && !run.extracted && !(frames % 4)) {
    busy = true
    const inputs = drive().slice()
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
      run.clock,
      'seconds',
      run.total,
      'saved',
      model.fixedCount(run),
      'repaired',
      run.drivers.map((d) => +d.voted)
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
  page.on('console', (e) => {
    if (e.text().includes('Surge') || e.type() === 'error') console.log(langs[i], e.text().slice(0, 320))
  })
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
  await click(host, 'relay')
  await all((p) => p.locator('.team-pick,.team-tag').filter({ hasText: '89.9' }).waitFor())
  await click(host, 'relay')
  await host.locator('#match-selector').selectOption('surge')
  await track(['Последний рейс', 'Letzte Fahrt', 'Last service'])
  await click(host, 'relay')
  await all((p) => p.locator('.team-pick,.team-tag').filter({ hasText: '91' }).waitFor())
  await click(host, 'relay')
  await all((p) => p.locator('.team-pick,.team-tag').filter({ hasText: '174' }).waitFor())
  await shot('shift-room')
  await start()
  await host.waitForTimeout(3800)
  await shot('shift-action')
  const layers = await all((p) => p.locator('#game').getAttribute('data-layer'))
  console.log('Relay started', layers)
  if (!process.env.SOFTWARE) assert.deepEqual(layers, ['webgl', 'webgl', 'webgl'])
  const results = await all(async (p, i) => {
    await p.locator('#shell[data-screen=result]').waitFor({ timeout: 200000 })
    const points = (await p.locator('.score b').allTextContents()).map(Number)
    const result = await p.locator('.result h1').textContent()
    console.log(langs[i], result, points)
    return {
      points,
      won: result === ['Победа', 'Gewonnen', 'Victory'][i],
      pass: await p.evaluate(() => JSON.parse(localStorage.getItem('dead-air.tape.1')).express),
    }
  })
  await shot('shift-result')
  assert.deepEqual(results[0], results[1])
  assert.deepEqual(results[0], results[2])
  assert.equal(results[0].won, run.extracted)
  assert.ok(results[0].won && results[0].pass === run.total)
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
  await click(mobile, 'back')
  await click(mobile, 'world')
  await mobile.locator('#port[data-view]').waitFor()
  await mobile.keyboard.press('m')
  await button(mobile, 'lastbus').waitFor()
  await shot('shift-after')
  await mobile.goto(base.href)
  await mobile.evaluate(() => localStorage.setItem('dead-air.port.1', JSON.stringify({ x: -44, z: 49 })))
  await mobile.reload()
  await click(mobile, 'world')
  await mobile.locator('#port[data-view]').waitFor()
  await mobile.keyboard.press('m')
  await click(mobile, 'busride22')
  assert.equal(await mobile.evaluate(() => JSON.parse(localStorage.getItem('dead-air.port.1')).z), -49)
  await mobile.reload()
  await click(mobile, 'world')
  await mobile.locator('#port[data-view]').waitFor()
  await mobile.keyboard.press('m')
  await button(mobile, 'busride19').waitFor()
  assert.equal(await button(mobile, 'busride22').count(), 0)
  await shot('shift-pass')
  assert.deepEqual(errors, [])
  console.log('Three browser pilots extracted, results match, room reset, pass persisted on every client.')
} finally {
  await browser.close()
  await app.close()
}
