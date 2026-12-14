// Start Vite and the relay, or set BASE_URL=https://spielzeuge.kapitonov.su.
// Runs in real time. Each page has a separate browser context and storage.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'

const base = new URL('/dead-air/', process.env.BASE_URL || 'http://localhost:5173')
const launch = process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH }
  : existsSync(chromium.executablePath())
  ? {}
  : { channel: 'chrome' }
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const browser = process.env.ENGINE === 'webkit' ? await webkit.launch() : await chromium.launch(launch)
const errors = []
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

  const shot = async (label) => {
    if (shots) await all((p, i) => p.screenshot({ path: shots + '/' + label + '-' + langs[i] + '.jpg', quality: 92 }))
  }
  const noOverflow = async () =>
    all(async (p) =>
      assert.equal(
        await p.evaluate(() => {
          const stage = document.querySelector('#stage')
          return Math.max(document.documentElement.scrollWidth - innerWidth, stage.scrollWidth - stage.clientWidth)
        }),
        0
      )
    )
  await shot('desk')
  await noOverflow()
  await guest.locator('#air-vote').selectOption({ index: 9 })
  await click(guest, 'vote')
  await click(host, 'pickVote1')
  await host.locator('[data-action=relay][aria-pressed=true]').waitFor()
  await click(guest, 'undoVote')
  await button(host, 'pickVote1').waitFor({ state: 'detached' })
  await click(host, 'switchSet')
  await all((p) => p.locator('.night-flow').waitFor())
  await shot('take1')
  await noOverflow()
  const races = ['run', 'fly', 'brawl']
  if (!process.env.LOBBY) {
    for (const [i, name] of races.entries()) {
      const dj = players[i]
      await dj.locator('#match-selector').waitFor()
      await dj.locator('#match-selector').selectOption(name)
      await dj
        .locator('#match-selector')
        .locator('option[value=' + name + ']:checked')
        .waitFor({ state: 'attached' })
      await all((p) =>
        p
          .locator('.night-flow b')
          .filter({ hasText: 'P' + (i + 1) })
          .waitFor()
      )
      await start()
      await host.waitForTimeout(3300)
      await host.keyboard.press('c')
      await all((p) => p.locator('.crew-signals span').filter({ hasText: 'P1' }).waitFor())
      await host.waitForTimeout(390)
      await guest.locator('[data-bit="64"]').tap()
      await all((p) => p.locator('.crew-signals span').filter({ hasText: 'P2' }).waitFor())
      await shot(name + '-signal')
      await all((p) => p.locator('.result h1').waitFor({ timeout: 118000 }))
      const scores = await all(async (p) => (await p.locator('.score b').allTextContents()).map(Number))
      for (const s of scores) assert.deepEqual(s, scores[0])
      console.log(name, i, scores[0])
      if (i < 2) {
        await players[i + 1].locator('#air-vote').selectOption({ index: [3, 1][i] })
        await click(players[i + 1], 'vote')
        await host.locator('.requests div').waitFor()
      } else {
        await all(async (p) => {
          const dim = await p.locator('.night-strip canvas').evaluate((c) => [c.width, c.height])
          assert.deepEqual(dim, [1800, 792])
          await button(p, 'saveSet').waitFor()
        })
        await shot('third')
        const pic = host.waitForEvent('download')
        await click(host, 'saveSet')
        const png = await pic
        if (shots) await png.saveAs(shots + '/three.png')
        await png.delete()
      }
      await noOverflow()
      await click(host, 'rematch')
      await lobby(code, 3)
      if (i < 2) {
        const n = await players[i + 1].locator('#match-selector').inputValue()
        assert.equal(n, races[i + 1])
      }
      await noOverflow()
      await shot('after' + i)
    }
  }
  await click(host, 'back')
  players.shift()
  await all(async (p, i) => {
    await p.locator('.seat.filled').nth(2).waitFor({ state: 'detached' })
    assert.equal(await p.locator('#pin').textContent(), code)
    assert.equal(await button(p, 'start').count(), i ? 0 : 1)
  })
  await shot('newhost')
  await start()
  await click(mobile, 'back')
  await guest.locator('.seat.filled').nth(1).waitFor({ state: 'detached' })
  await click(guest, 'back')
  assert.deepEqual(errors, [])
  console.log('Desk, requests, three seats, same room code after host exit, next match passed.')
} finally {
  await browser.close()
}
