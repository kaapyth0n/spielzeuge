// Start Vite and the relay, or set BASE_URL=https://spielzeuge.kapitonov.su.
// Runs in real time. Each page has a separate browser context and storage.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'

const base = new URL('/dead-air/', process.env.BASE_URL || 'http://localhost:5173')
const launch = process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH }
  : existsSync(chromium.executablePath())
  ? {}
  : { channel: 'chrome' }
const browser = await chromium.launch(launch)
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

  await track(['Шоссе на закат', 'Abendrot', 'Sunset freeway'])
  await click(host, 'prev')
  await track(['Последний рейс', 'Letzte Fahrt', 'Last service'])
  await click(host, 'prev')
  await track(['Линия огня', 'Feuerlinie', 'Line of fire'])
  await click(host, 'prev')
  await track(['Выше прилива', 'Über der Flut', 'High tide'])
  await click(host, 'prev')
  await track(['Мёртвая вода', 'Totes Wasser', 'Dead water'])
  console.log('Room joined by 3 clients in RU, DE and EN. Racing in real time…')

  const startTime = Date.now()
  await start()
  await host.keyboard.down('z')
  await guest.keyboard.down('x')
  await mobile.waitForTimeout(2750) // Allow the on-screen countdown to finish.
  for (const bit of [16, 1, 2, 16]) await mobile.locator('[data-bit="' + bit + '"]').tap()

  // A listener can operate a local mixer while the other two players race.
  // Dismissing it must not send a spurious back, pause, or rematch.
  await mobile.locator('#bar [data-action="radio"]').tap()
  await mobile.locator('#player[data-online="true"] .sp-warning').waitFor()
  await mobile.locator('#bar [data-action="mute"]').tap()
  await mobile.locator('[data-pick="salt"]').tap()
  await mobile.locator('.sp-title').filter({ hasText: 'Salt on the Windshield' }).waitFor()
  await mobile.waitForFunction(() => Number(document.querySelector('.sp-seek').value) > 0)
  assert.equal(await host.locator('#player').isVisible(), false)
  assert.equal(await guest.locator('#player').isVisible(), false)
  await mobile.locator('#player [data-action="stop"]').tap()
  await screen(mobile, 'play')
  await click(mobile, 'mute')
  const finishes = await all(async (p, i) => {
    await p.locator('#shell:not([data-screen="play"])').waitFor({ timeout: 105000 })
    assert.equal(await p.locator('#shell').getAttribute('data-screen'), 'result')
    const time = Date.now() - startTime
    const points = (await p.locator('.score b').allTextContents()).map(Number)
    const result = await p.locator('.result h1').textContent()
    const rows = await p.locator('.cup-times > span').evaluateAll((nodes) =>
      nodes.map((node) => ({
        id: Number(node.dataset.driver),
        name: node.firstChild.textContent.trim().replace(/^(#\d+|×) /, ''),
        place: node.firstChild.textContent.trim().split(' ')[0],
        stamp: node.querySelector('b').textContent.trim().replace('м', 'm'),
      }))
    )
    assert.equal(rows.length, 6)
    assert.equal(new Set(rows.map((r) => r.id)).size, 6)
    const leaders = rows.filter((r) => r.place === '#1')
    const winner = leaders.length > 1 ? ['Ничья', 'Gleichstand', 'Tie'][i] : ['Победитель', 'Sieger', 'Winner'][i]
    assert.equal(
      result,
      leaders.length
        ? winner + ' · ' + leaders.map((r) => r.name).join(' / ')
        : ['Время вышло', 'Zeit abgelaufen', 'Time up'][i]
    )
    const podium = rows
      .filter((r) => r.id < 3 && /^#[123]$/.test(r.place))
      .map((r) => 'P' + (r.id + 1))
      .sort()
    // Coaching belongs to this driver. The podium is shared by the whole room.
    const tip = p.locator('.stopwatch > .race-tip')
    const driver = 'P' + (i + 1)
    if (podium.includes(driver)) {
      assert.equal(await tip.count(), 0)
    } else {
      assert.equal(await tip.count(), 1)
      const heading = driver + ' · ' + ['Следующий заезд', 'Nächstes Rennen', 'Next race'][i]
      assert.equal(await tip.locator('b').textContent(), heading)
      assert.ok((await tip.textContent()).slice(heading.length).trim())
    }
    const label = await p.locator('.stopwatch > span:not(.race-tip)').first().textContent()
    assert.equal(
      label,
      podium.length
        ? ['На подиуме', 'Auf dem Podium', 'On the podium'][i] + ' · ' + podium.join(' / ')
        : ['Все игроки вне тройки', 'Kein Spieler auf dem Podium', 'No players on the podium'][i]
    )
    assert.equal(points.length, 3)
    assert.ok(points.every((n) => Number.isInteger(n) && n > 0))
    assert.ok((await p.locator('.score span').nth(i).textContent()).includes('◀'))
    assert.equal(await button(p, 'rematch').count(), i === 0 ? 1 : 0)
    return { time, points, won: podium.length > 0, finish: rows.map((r) => [r.id, r.place, r.stamp]) }
  })
  await host.keyboard.up('z')
  await guest.keyboard.up('x')
  console.table(finishes)
  for (const f of finishes) {
    assert.ok(f.time >= 30000 && Math.abs(f.time - finishes[0].time) < 4000)
    assert.deepEqual(f.points, finishes[0].points)
    assert.deepEqual(f.finish, finishes[0].finish)
    assert.equal(f.won, finishes[0].won)
    assert.ok(f.points[0] > f.points[1], 'Nitro must outpace a held brake')
  }

  await click(host, 'rematch')
  await lobby(code, 3)
  await click(host, 'next')
  await track(['Выше прилива', 'Über der Flut', 'High tide'])
  await start()
  // The countdown and pose can run ahead. The current call is common
  // to all devices, including after a language change during playback.
  await all((p, i) =>
    p
      .locator('.roof-cc')
      .filter({ hasText: ['Три ленты', 'Drei Bänder', 'Three tapes'][i] })
      .waitFor({ state: 'attached' })
  )
  await mobile.locator('#bar [data-action="lang"]').tap()
  await mobile.locator('.roof-cc').filter({ hasText: 'Три ленты' }).waitFor()
  await mobile.locator('.pad [data-bit="16"]').tap()
  await button(mobile, 'mainMenu').tap()
  await mobile.locator('dialog[data-confirm=leave]').waitFor()
  await mobile.locator('[data-choice=cancel]').tap()
  await all((p) => screen(p, 'play'))
  await guest.locator('#bar [data-action="radio"]').tap()
  await guest.locator('.sp-warning').waitFor()
  await click(mobile, 'back')
  await screen(mobile, 'online')
  players.pop()
  await lobby(code, 2)
  assert.ok(await guest.locator('#player').isHidden())
  assert.ok(await guest.locator('#stage').evaluate((el) => !el.inert))
  await all(async (p, i) => {
    await p.locator('.invite').getByText(['Матч прерван', 'Spiel abgebrochen'][i]).waitFor()
  })
  await click(host, 'back')
  await screen(host, 'online')
  await screen(guest, 'room')
  await guest.locator('.invite').getByText('Du bist Host. Der Code bleibt.').waitFor()
  assert.equal(await guest.locator('#pin').textContent(), code)
  assert.ok(await button(guest, 'start').isDisabled())
  await click(guest, 'back')
  await screen(guest, 'online')
  // The old Back route stays intact. The direct route also clears an
  // invitation in the URL, so reloading cannot reopen the join screen.
  await click(host, 'create')
  await screen(host, 'room')
  const next = await host.locator('#pin').textContent()
  const link = new URL(mobile.url())
  link.searchParams.set('room', next)
  await mobile.goto(link.href)
  await click(mobile, 'join')
  await screen(mobile, 'room')
  await host.locator('.seat.filled').nth(1).waitFor()
  await click(host, 'start')
  await screen(mobile, 'play')
  await button(mobile, 'mainMenu').tap()
  await mobile.locator('[data-choice=confirm]').tap()
  await screen(mobile, 'home')
  await screen(host, 'room')
  assert.ok(await button(host, 'start').isDisabled())
  assert.equal(new URL(mobile.url()).searchParams.has('room'), false)
  assert.equal(new URL(mobile.url()).searchParams.get('lang'), link.searchParams.get('lang'))
  await mobile.reload()
  await screen(mobile, 'home')
  await click(host, 'mainMenu')
  await host.keyboard.press('Escape')
  await host.locator('dialog').waitFor({ state: 'hidden' })
  await screen(host, 'room')
  await click(host, 'mainMenu')
  await host.locator('[data-choice=confirm]').click()
  await screen(host, 'home')
  assert.deepEqual(errors, [])
  console.log('DEAD AIR • Three-client result, rematch, guest disconnect, host handover and exit to menu passed.')
} catch (error) {
  for (const p of players) {
    console.error(
      await p
        .locator('#stage')
        .textContent({ timeout: 1000 })
        .catch(() => p.url())
    )
  }
  console.error(errors)
  throw error
} finally {
  await browser.close()
}
