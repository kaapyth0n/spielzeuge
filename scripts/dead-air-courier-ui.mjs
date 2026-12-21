// Start at the Salt Diner in a pre-workshop save. The pilot uses the same
// arrow, distance and speed as the player, never a route or a game object.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { hearRun, runAudio } from './dead-air-run-audio.mjs'

const wk = process.env.ENGINE === 'webkit'
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/courier-ui-' + (wk ? 'wk' : 'cr'),
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
})
const { script } = await server.ssrLoadModule('/src/dead-air/voice-lines.ts')
const { titles, runs } = await server.ssrLoadModule('/src/dead-air/courier-copy.ts')
if (!process.env.BASE_URL) await server.listen()
const base = process.env.BASE_URL || server.resolvedUrls.local[0]
const browser = wk
  ? await webkit.launch()
  : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const errors = []
const save = 'dead-air.port.1'
const tape = 'dead-air.tape.1'

// Read the HUD ten times a second. The keyboard still goes through the
// browser. Every key change lasts at least three 30 Hz simulation ticks.
async function drive(page, job, challenge, announce) {
  let target,
    step = 0,
    legStart = 0,
    sent = false,
    blocked = 0,
    reverse = 0
  let keys = new Set()
  const steer = async (next) => {
    for (const key of keys) if (!next.has(key)) await page.keyboard.up(key)
    for (const key of next) if (!keys.has(key)) await page.keyboard.down(key)
    keys = next
  }
  try {
    for (let tick = 0; tick < 600; tick++) {
      const { destination, distance, angle, speed, gas } = await page.evaluate((move) => {
        if (move) window.advance(3)
        const hint = document.querySelector('#pr-hint').textContent
        const turn = parseFloat(document.querySelector('#pr-next svg').style.transform.slice(7))
        return {
          destination: hint.split(' / ')[0].trim(),
          distance: Number(hint.match(/\/\s*(\d+)/)?.[1]),
          angle: Math.atan2(Math.sin(turn), Math.cos(turn)),
          speed: Number(document.querySelector('#pr-velocity').textContent),
          gas: parseFloat(document.querySelector('#pr-gas').style.width),
        }
      }, tick)
      if (destination !== target) {
        if (target) {
          await announce(++step)
          if (step === 3) return
        }
        target = destination
        legStart = tick
        sent = false
      }
      assert(Number.isFinite(distance) && Number.isFinite(angle), destination)
      blocked = speed < 3 ? blocked + 1 : 0
      if (blocked >= 9 && !reverse) {
        reverse = 6
        blocked = 0
      }
      const bend = Math.abs(angle)
      let x = bend > 0.18 ? Math.sign(angle) : 0
      let z = bend > 1.35 || (bend > 0.63 && speed > 32) ? 0 : -1
      if (bend > 2.23 && speed > 18) z = 1
      if (reverse) {
        reverse--
        z = 1
        x = -x
      }
      let boost = bend < 0.25 && distance > 14 && z < 0 && gas > 9
      if (!reverse && challenge && job === 0 && step === 1 && distance < 14) {
        // Coast into the clinic instead of taking the rolling time bonus.
        if (speed > 25 && distance <= 9) z = 1
        else if (speed >= 11) z = 0
        else if (bend < 0.7) z = -1
      }
      if (challenge && job === 1) {
        // Save turbo for the long straight after the depot.
        if (step === 0) boost = false
        if (step === 1 && tick - legStart < 50 && z < 0 && bend < 0.72 && gas > 3) boost = true
      }
      if (challenge && job === 2 && step !== 1 && distance <= 19 && !sent) {
        await page.keyboard.press('Space')
        sent = true
      }
      const next = new Set()
      if (z) next.add(z < 0 ? 'KeyW' : 'KeyS')
      if (x) next.add(x < 0 ? 'KeyA' : 'KeyD')
      if (boost) next.add('Shift')
      await steer(next)
    }
    assert.fail('No delivery result on route ' + job)
  } finally {
    await steer(new Set())
  }
}

async function run(lang, width, height, job, mode = 'master') {
  const touch = width < 960
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
  const tag = [wk ? 'wk' : 'cr', lang, width, job, mode].join('-')
  const timeout = mode === 'timeout',
    challenge = mode === 'master',
    fallback = mode === 'fallback'
  page.on('pageerror', (e) => errors.push(tag + ' ' + e.message))
  page.setDefaultTimeout(10000)
  const get = (key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const advance = (ticks) => page.evaluate((n) => window.advance(n), ticks)
  const hit = async (name, action = 'action') => {
    const control = page.locator('[data-' + action + '="' + name + '"]:visible').first()
    if (touch) await control.tap()
    else {
      // WASD engages mouse look. Release it before clicking the radar.
      if (await page.evaluate(() => !!document.pointerLockElement)) {
        await page.keyboard.press('Escape')
        await page.waitForFunction(() => !document.pointerLockElement, null, { polling: 25 })
      }
      await control.click()
    }
  }
  const shot = (label) =>
    process.env.SHOTS &&
    page.screenshot({ path: process.env.SHOTS + '/run-' + tag + '-' + label + '.jpg', quality: 93 })
  const announce = async (step) => {
    const line = timeout && step === 3 ? script['run-late'] : runs[job][step]
    await hearRun(page, lang, line, fallback)
    assert((await page.locator('#parcel-say').innerText()).includes(line[lang]), tag + ' ' + line.id)
    if (step < 3) {
      assert(await page.locator('#parcel').isVisible(), tag)
      assert((await page.locator('#pr-tip').textContent()).includes(step + 1 + ' / 3'), tag)
      if (step === 2) {
        const phase = await page.locator('#parcel').getAttribute('data-phase')
        assert.equal(phase, challenge ? (job === 2 ? 'ready' : 'done') : 'missed', tag)
      }
    } else {
      const receipt = await page.locator('#parcel-say b').textContent()
      assert.equal(receipt.includes('★'), challenge, tag)
      assert.equal(receipt.includes('100 ₡'), !timeout, tag)
    }
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll('#parcel, #parcel-say')]
        .filter((node) => {
          const rect = node.getBoundingClientRect()
          return (
            rect.width &&
            (node.scrollWidth > node.clientWidth + 2 ||
              rect.left < -1 ||
              rect.right > innerWidth + 1 ||
              rect.top < -1 ||
              rect.bottom > innerHeight + 1)
          )
        })
        .map((node) => node.id)
    )
    assert.deepEqual(overflow, [], tag + ' ' + line.id)
    await shot(line.id)
  }
  const checkNoPin = async () => {
    await hit('map', 'port')
    await hit('mods')
    assert.equal(await page.locator('[data-action=todiner]').count(), 0, tag)
    await hit('back')
    await advance(3)
  }
  try {
    await runAudio(page, fallback)
    await page.addInitScript(
      ({ save, tape }) => {
        const frames = []
        let now = 0
        window.requestAnimationFrame = (cb) => frames.push(cb)
        window.advance = (n) => {
          for (let i = 0; i < n; i++) {
            now += 1000 / 30
            for (const cb of frames.splice(0)) cb(now)
          }
        }
        // Exercise the same fallback as phones without WebGL.
        const context = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : context.call(this, name, ...args)
        }
        if (localStorage.getItem(tape)) return
        localStorage.setItem('dead-air.cuts', 'off')
        localStorage.setItem(
          tape,
          JSON.stringify({
            hero: 0,
            xp: 99,
            cash: 630,
            chapter: 2,
            unlocked: 3,
            attempts: 1,
            gear: [0, 0, 0],
            relations: [0, 1, 2, 0, 1, 2],
            ending: -1,
            best: { run: 549 },
          })
        )
        localStorage.setItem(
          save,
          JSON.stringify({ x: -31, z: 39, target: 9, clock: 61, bearing: 1.57, visitedPort: true })
        )
      },
      { save, tape }
    )
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await hit('world')
    await page.locator('#port[data-view=map]').waitFor()
    await advance(5)
    if (timeout) await checkNoPin()
    await hit('interact', 'port')
    await hearRun(page, lang, script['run-orders'], fallback)
    for (let i = 0; i < 3; i++) {
      const order = page.locator('[data-action=job' + i + ']')
      assert((await order.textContent()).includes(titles[i][lang]), tag)
      assert(await order.evaluate((b) => b.scrollWidth <= b.clientWidth + 2), tag)
    }
    await shot('diner')
    await hit('job' + job)
    await advance(9)
    await announce(0)
    if (timeout) {
      await checkNoPin()
      assert.equal((await get(save)).job, job)
      await advance(30 * 53)
      await announce(3)
    } else {
      await hit('mount', 'port')
      await advance(5)
      await drive(page, job, challenge, announce)
    }
    await advance(45)
    await hit('map', 'port')
    const p = await get(save),
      profile = await get(tape)
    assert.equal(p.job, -1)
    assert.equal(p.reserve, timeout ? 0 : 1)
    assert.equal(p.packages, timeout ? 0 : 1 << job)
    assert.equal(p.courier.stars, challenge ? 1 << job : 0)
    assert.equal(p.courier.best[job] > 0, !timeout)
    assert.equal(profile.cash, timeout ? 630 : 730)
    assert.equal(profile.xp, timeout ? 99 : 229)
    assert.equal(profile.best.run, 549)
    await page.reload()
    await hit('world')
    await advance(5)
    await hit('map', 'port')
    await hit('mods')
    await hit('kit0')
    assert.equal(await page.locator('#kit-cycle').getAttribute('data-bike-stars'), String(p.courier.stars))
    assert.deepEqual((await get(save)).courier.best, p.courier.best)
    await shot('medal')
    console.log(tag, 'best', p.courier.best[job], 'stars', p.courier.stars)
  } finally {
    await page.close()
  }
}

try {
  await run('ru', 1280, 720, 0)
  await run('de', 390, 844, 1)
  await run('en', 844, 390, 2)
  await run('de', 568, 320, 2, 'timeout')
  await run('ru', 320, 568, 2, 'fallback')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
