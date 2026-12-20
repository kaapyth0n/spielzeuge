// BASE_URL=http://localhost:5173 node scripts/kvisti-courses.mjs
// Use only the map and player controls. Playwright's clock makes the joystick
// hold times independent of the frame rate on a software-rendered test runner.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'

const url = new URL('/kvisti/', process.env.BASE_URL || 'http://localhost:5173/')
const executablePath = process.env.CHROMIUM_PATH
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }),
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []

async function player(touch) {
  const page = await browser.newPage({
    viewport: touch ? { width: 390, height: 790 } : { width: 960, height: 600 },
    isMobile: touch,
    hasTouch: touch,
  })
  page.on('pageerror', (e) => errors.push(e.message))
  const now = new Date()
  await page.clock.install({ time: now })
  await page.clock.pauseAt(new Date(+now + 2000))
  await page.goto(url.href)
  const press = (action) => page.locator('[data-do="' + action + '"]')[touch ? 'tap' : 'click']()
  await press('mute')
  const mission = () => page.locator('#mission').textContent()
  const step = (ms) => page.clock.runFor(ms)
  async function enter(activity) {
    await press('map')
    await press('visit:' + activity)
    await press('run:' + activity)
    await step(64)
    assert.match(await mission(), activity === 'park' ? /0 \/ 6/ : /0 \/ 5/)
  }
  async function victory(xp) {
    assert.equal(await mission(), '')
    assert.ok(await page.locator('#toast').isVisible())
    assert.equal(await page.locator('#left [data-do="quest"]').textContent(), '1/3')
    const save = await page.evaluate(() => JSON.parse(localStorage.getItem('spielzeuge.kvisti.1')))
    assert.equal(save.xp, xp)
    assert.deepEqual(save.quest, ['race'])
    return save.best
  }
  return { page, enter, mission, step, victory }
}

async function fingertips(page) {
  const cdp = await page.context().newCDPSession(page)
  const send = (type, touchPoints = []) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const center = async (selector, id) => {
    const { x, y, width, height } = await page.locator(selector).boundingBox()
    return { x: Math.round(x + width / 2), y: Math.round(y + height / 2), id }
  }
  return {
    async move(dx, dy, jump) {
      const stick = await center('#stick', 0)
      const second = jump ? [await center('#jump', 1)] : []
      await send('touchStart', [stick, ...second])
      await send('touchMove', [{ ...stick, x: stick.x + dx, y: stick.y + dy }, ...second])
    },
    release: () => send('touchEnd'),
  }
}

async function park({ enter, mission, step, victory }, fingers) {
  await enter('park')
  for (let i = 1; i <= 6; i++) {
    // The second jump lines up with the rightward bend in the middle.
    await fingers.move(i === 2 ? 10 : 0, -42, true)
    await step(i === 1 ? 736 : 640)
    await fingers.release()
    await step(256)
    if (i < 6) assert.ok((await mission()).includes(i + ' / 6'), 'missed cloud ' + i)
    if (i === 1) {
      // Walk off the side. The next jump must work from this checkpoint.
      await fingers.move(-42, 0, false)
      await step(416)
      await fingers.release()
      await step(800)
      assert.match(await mission(), /1 \/ 6/)
    }
  }
  assert.equal(await victory(25), 0)
}

async function race({ page, enter, mission, step, victory }, fingers) {
  await enter('race')
  if (fingers) await fingers.move(0, -42, true)
  else await page.keyboard.down('ArrowUp')
  const gates = new Set()
  for (let i = 0; i < 145; i++) {
    const hud = await mission()
    if (!hud) break
    gates.add(Number(hud.match(/(\d+) \/ 5/)[1]))
    await step(240)
  }
  if (fingers) await fingers.release()
  else await page.keyboard.up('ArrowUp')
  assert.deepEqual([...gates], [0, 1, 2, 3, 4], 'holding forward must pass each gate in order')
  const best = await victory(fingers ? 50 : 25)
  assert.ok(best > 0 && best < 35)
  return best
}

try {
  const desktop = await player(false)
  const normal = await race(desktop)
  await desktop.page.close()
  const mobile = await player(true)
  const fingers = await fingertips(mobile.page)
  await park(mobile, fingers)
  const boosted = await race(mobile, fingers)
  assert.ok(boosted < normal, 'the second finger should accelerate the car')
  assert.deepEqual(errors, [])
  console.log(
    'Kvisti reached all six clouds after a fall. Race times',
    normal.toFixed(1),
    's keyboard,',
    boosted.toFixed(1),
    's touch with boost.',
  )
} finally {
  await browser.close()
}
