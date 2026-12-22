// BASE_URL=http://localhost:5173 node scripts/kvisti-courses.mjs
// Use only the map and player controls. Playwright's clock makes the joystick
// hold times independent of the frame rate on a software-rendered test runner.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { platforms } from '../src/kvisti/clouds.ts'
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
    reducedMotion: 'reduce',
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(12700)
  await page.addInitScript(() => {
    window.presses = []
    addEventListener(
      'click',
      (e) => window.presses.push(e.target.closest('[data-do]')?.dataset.do ?? e.target.id),
      true,
    )
  })
  const now = new Date()
  await page.clock.install({ time: now })
  await page.clock.pauseAt(new Date(+now + 2000))
  await page.goto(url.href)
  const press = (action) =>
    page
      .locator('[data-do="' + action + '"]:visible')
      .first()
      [touch ? 'tap' : 'click']()
  await press('mute')
  const mission = () => page.locator('#mission').textContent()
  const step = (ms) => page.clock.runFor(ms)
  async function enter(activity) {
    await press('map')
    await press('visit:' + activity)
    await press('run:' + activity)
    await step(64)
    if (!(await mission())) {
      console.log(
        errors,
        await page.evaluate(() => [
          window.presses,
          document.body.className,
          document.getElementById('heading').textContent,
        ]),
      )
      await page.screenshot({ path: 'tmp/kvisti-course-start.png' })
    }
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
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('spielzeuge.kvisti.1')))
  async function wish(key) {
    await press('pets')
    await press('pickWish')
    await press('choose:' + key)
    await press('close')
    const game = await save()
    const pet = game.pets[game.active]
    assert.equal(pet.plan[pet.progress], key)
  }
  return { page, enter, mission, step, victory, press, wish, save }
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

async function park({ enter, mission, step, victory, press, wish, save }, fingers) {
  await press('claimNow')
  await wish('wantPark')
  await press('visit:park')
  await press('run:park')
  await step(64)
  await press('end')
  assert.equal((await save()).pets[0].progress, 0)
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
      assert.equal((await save()).pets[0].progress, 0)
    }
  }
  assert.equal(await victory(35), 0)
  assert.equal((await save()).pets[0].progress, 1)
  console.log('The first parkour wish needs a real finish, even after a fall or a restart')
}

// Aim with a real two-finger gesture, using the published route layout.
async function advanced({ page, mission, step, press, wish }, fingers) {
  await wish('wantPark')
  await press('map')
  await press('visit:park')
  await press('level:1')
  await press('run:park')
  await step(64)
  for (const level of [1, 2, 3]) {
    if (level > 1) {
      await press('map')
      await press('visit:park')
      await press('level:' + level)
      await press('run:park')
      await step(64)
    }
    await press('changeLevel')
    await press('level:' + level)
    await press('run:park')
    await step(64)
    const points = platforms(level)
    const count = points.length - 1
    let x = points[0].start,
      z = 0
    const frames = 57
    for (let i = 1; i <= count; i++) {
      const target = points[i]
      const until = 0.064 + (i - 1) * frames * 0.016 + 0.8
      const drift = target.drift ? Math.sin(until * (level === 2 ? 1.31 : 1.69) + i * 2.2) * 0.91 : 0
      const dx = target.start + drift * 0.68 - x,
        dz = target.z - z
      const d = Math.hypot(dx, dz)
      const ticks = Math.min(frames - 1, Math.round(d / 5.8 / 0.016))
      await fingers.move((70 * dx) / d, (70 * dz) / d, true)
      await step(ticks * 16)
      await fingers.release()
      await step((frames - ticks) * 16)
      x += (dx / d) * ticks * 0.016 * 5.8
      z += (dz / d) * ticks * 0.016 * 5.8
      if (target.drift) {
        const freq = level === 2 ? 1.31 : 1.69
        x += 0.91 * (Math.sin((until + 0.112) * freq + i * 2.2) - Math.sin(until * freq + i * 2.2))
      }
      const text = await mission()
      if (i < count) assert.ok(text.includes(i + ' / ' + count), 'level ' + (level + 1) + ' jump ' + i + ' got ' + text)
      else assert.equal(text, '', 'finish on level ' + (level + 1))
    }
    console.log('Completed level', level + 1, 'with', count, 'touch jumps')
  }
  const game = await page.evaluate(() => JSON.parse(localStorage.getItem('spielzeuge.kvisti.1')))
  assert.deepEqual(game.cloudWins, [1, 1, 1, 1])
  assert.equal(game.pets[0].stage, 1)
  assert.equal(game.pets[0].progress, 2)
}
async function islands({ page, mission, step, press, wish, save }, fingers) {
  await wish('wantShells')
  const hint = async (pattern) => {
    await step(64)
    assert.ok(await page.locator('#guideArrow').isVisible())
    assert.match(await page.locator('#coach span').innerText(), pattern)
  }
  async function flyLesson() {
    await press('help')
    await press('guide:fly')
    await step(64)
  }
  for (const i of [1, 2]) {
    if (i === 2) await flyLesson()
    await press('quest')
    await press('jobs')
    if (i === 2) await hint(/Тиму.*совёнка/)
    await press('job:' + i)
    await press('errand:' + i)
    await step(64)
    assert.equal((await save()).orders[i], 1)
    assert.match(await mission(), /0 \/ 5/)
    const seen = new Set()
    for (let n = 0; n < 150; n++) {
      const count = Number((await mission()).match(/(\d+) \/ 5/)[1])
      seen.add(count)
      if (count === 5) break
      // Follow the visible arrow exactly. It must handle detours itself.
      const dir = await page.locator('#mission b').evaluate((el) => parseFloat(el.style.rotate))
      await fingers.move(65 * Math.sin(dir), -65 * Math.cos(dir), false)
      await step(240)
      await fingers.release()
      await step(16)
    }
    assert.deepEqual([...seen], [0, 1, 2, 3, 4, 5])
    const completed = await save()
    assert.equal(completed.orders[i], 2)
    if (i === 1) assert.equal(completed.pets[0].progress, 3, 'one shell run counts for the wish and the villager')
    assert.ok(completed.records[i - 1] > 0)
    if (i === 2) assert.ok(completed.records[1] <= 430)
    await page.locator('#returnJob [data-do="job:' + i + '"]').tap()
    await press('errand:' + i)
    const result = await save()
    assert.equal(result.orders[i], 3)
    assert.equal(result.pets[result.active].kind, i === 1 ? 8 : 11)
    assert.equal(result.pets[result.active].stage, 1)
    await press('close')
    await press('map')
    await press('visit:spawn')
    await step(64)
    console.log(
      i === 1 ? 'Seashells' : 'Fireflies',
      'followed the arrow in',
      completed.records[i - 1] / 10,
      's, rare pet received',
    )
  }
  // With the young owl, the same lesson now helps fulfil its wishes.
  await flyLesson()
  await hint(/вырастет/)
  await press('pets')
  await hint(/спать/)
  await press('visit:home')
  await page.locator('#playbar [data-do=sleep]').tap()
  await press('resume')
  await press('visit:tree')
  await press('light')
  await step(64)
  const grown = await save()
  assert.equal(grown.pets[grown.active].stage, 2)
  await flyLesson()
  await hint(/крыльями/)
  await press('pets')
  await press('ride:4')
  await step(1248)
  await press('land')
  await step(2944)
  assert.ok(await page.locator('#action [data-do="ride:4"]').isVisible())
  await press('ride:0')
  console.log('The flight lesson led to Tim, the baby owl, growth, takeoff and landing')

  // Reproduce a flight straight to the north rail. The trees behind the
  // fence used to fill the screen when turning back to face the rider.
  await press('map')
  await press('visit:spawn')
  await press('ride:3')
  await press('ride:4')
  await page.keyboard.down('ArrowUp')
  await step(5360)
  await page.keyboard.up('ArrowUp')
  await press('land')
  await step(3456)
  await page.keyboard.down('q')
  await step(1168)
  await page.keyboard.up('q')
  await step(448)
  assert.ok(await page.locator('#action [data-do="ride:4"]').isVisible())
  const centre = await page.screenshot({ clip: { x: 125, y: 325, width: 140, height: 172 } })
  const colours = await page.evaluate(async (png) => {
    const photo = new Image()
    photo.src = 'data:image/png;base64,' + png
    await photo.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 70
    canvas.height = 86
    const ctx = canvas.getContext('2d')
    ctx.drawImage(photo, 0, 0, 70, 86)
    const pixels = ctx.getImageData(0, 0, 70, 86).data
    const palette = new Set()
    for (let i = 0; i < pixels.length; i += 4)
      palette.add((pixels[i] >> 5) * 64 + (pixels[i + 1] >> 5) * 8 + (pixels[i + 2] >> 5))
    return palette.size
  }, centre.toString('base64'))
  await page.screenshot({ path: 'tmp/kvisti-north-fence.png' })
  assert.ok(colours > 24, 'The rider is obscured at the north fence (' + colours + ' colours)')
  console.log('The camera turns back towards town after landing by the forest', colours)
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
  const best = await victory(fingers ? 60 : 25)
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
  await advanced(mobile, fingers)
  await islands(mobile, fingers)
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
