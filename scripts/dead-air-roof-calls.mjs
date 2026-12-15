// Drive the whole course through its real controls. The simulation clock
// advances on input edges. AudioContext and fetch use real time.
import { highlineReplay } from './dead-air-highline.mjs'
import { practice, pilots } from './dead-air-shoot.mjs'
import { escortPilot } from './dead-air-shoot-escort.mjs'
import { audioProbe } from './dead-air-audio-probe.mjs'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { createServer } from 'vite'
import { chromium, webkit } from 'playwright-core'

const wk = process.env.ENGINE === 'webkit'
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/roof-audio-' + (wk ? 'wk' : 'cr'),
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
})
const { script } = await server.ssrLoadModule('/src/dead-air/voice-lines.ts')
if (!process.env.BASE_URL) await server.listen()
const url = process.env.BASE_URL || server.resolvedUrls.local[0]
const browser = wk
  ? await webkit.launch()
  : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const plans = highlineReplay(982)
const stations = [
  [3, 13, 39, 4],
  [19, -44, 49, 1],
  [13, -53, 70, 2],
]
const roof = ['roof-doors', 'roof-stairs', 'roof-rain']
const shoot = await practice()
function escortReplay(mode, mask) {
  const seed = 899,
    plan = [],
    lines = []
  const g = shoot(mode, { seed, count: 1, hero: 0, power: 0, level: 0, convoy: true, fx() {} })
  for (let t = 0; t < 5200 && !g.result; t++) {
    const v = g.view(),
      e = v.escort
    const prev = e.returned
    // Leave two stations unanswered on the sparse route. It must still
    // light the third line, even when that passenger was the first heard.
    const key = t > 1770 || mask & (1 << e.section) ? escortPilot(mode, v, t, 0, e.section % 2) : pilots[mode](v, t)
    plan.push([key])
    g.tick([key])
    if (prev !== e.returned) lines.push([t + 1, 0, e.section, e.returned])
  }
  assert.ok(g.result?.won)
  assert.equal(g.result.returned, mask)
  return { seed, plan, lines, result: g.result }
}
const port = 'dead-air.port.1'
const errors = []
async function play(lang, width, height, row, role, blocked = false, route = 'gold') {
  const channel = route === 'run' ? 1 : route === 'fly' ? 2 : 0
  const mask = channel && row === 2 ? 4 : 7
  const { seed, plan, lines, result } = channel
    ? escortReplay(route, mask)
    : route === 'gold'
    ? plans
    : highlineReplay(899, [route])
  const tapes = channel
    ? ['tamara', 'raf', 'yun'].map((name) => 'cab-' + name + (channel === 1 ? '-drone' : '-barge'))
    : roof
  const contacts =
    channel === 1
      ? ['convoy-bag', 'convoy-kite', 'convoy-horn']
      : channel === 2
      ? ['convoy-coat', 'convoy-reels', 'convoy-rope']
      : roof
  const [site, x, z, to] = stations[row]
  const phone = 'cab-' + role + '-'
  const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 1030, hasTouch: true })
  page.setDefaultTimeout(9000)
  page.on('pageerror', (e) => errors.push(e.message))
  const action = (id, p = false) =>
    page
      .locator('[data-' + (p ? 'port' : 'action') + '="' + id + '"]:visible')
      .first()
      .tap()
  const shot = (label) =>
    process.env.SHOTS &&
    page.screenshot({ path: process.env.SHOTS + '/' + lang + '-' + width + '-' + label + '.jpg', quality: 93 })
  const save = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), port)
  const peaks = []
  async function hear(id) {
    const route = '/dead-air/voices/' + lang + '/' + id + '.mp3'
    await page.waitForFunction(
      (path) => window.recordings.some((r) => r.path === path && !r.ended && !r.stopped && !r.disconnected),
      route,
      { polling: 45 }
    )
    const peak = await page.evaluate(async () => {
      let peak = 0
      for (let i = 0; i < 15; i++) {
        await new Promise((r) => setTimeout(r, 20))
        peak = Math.max(peak, window.peak())
      }
      return +peak.toFixed(4)
    })
    assert.ok(peak > 0.001, id + ' was silent')
    peaks.push([id, peak])
  }
  try {
    await page.addInitScript(audioProbe)
    await page.addInitScript(
      ({ seed, port, x, z, blocked }) => {
        Math.random = () => (seed + 0.5) / 1e8
        localStorage.setItem('dead-air.mute', '0')
        localStorage.setItem('dead-air.cuts', 'off')
        localStorage.setItem('dead-air.mix.1', JSON.stringify({ levels: { speech: 100, score: 0, effects: 0 } }))
        localStorage.setItem(
          port,
          JSON.stringify({ x, z, clock: 67, visitedPort: true, ...(blocked ? { out: 5, van: [{ x, z }] } : {}) })
        )
        const queue = []
        let now = 0,
          tick = -120,
          prior = 0
        window.requestAnimationFrame = (f) => queue.push(f)
        function next(n) {
          now += (1000 * n) / 60 + 0.00001
          for (const f of queue.splice(0)) f(now)
        }
        window.portFrames = () => {
          for (let i = 0; i < 12; i++) next(1)
        }
        window.advanceTo = (plan, end) => {
          while (tick < end && document.getElementById('game')) {
            const mask = plan[tick] || 0
            ;['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX'].forEach((code, i) => {
              if ((mask ^ prior) & (1 << i))
                window.dispatchEvent(new KeyboardEvent(mask & (1 << i) ? 'keydown' : 'keyup', { code, bubbles: true }))
            })
            prior = mask
            let n = 1
            while (n < 6 && tick + n < end && (plan[tick + n] || 0) === mask) n++
            tick += n
            next(n)
          }
        }
      },
      { seed, port, x, z, blocked }
    )
    await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
    await action('arcade')
    await action(['mode6', 'mode7', 'mode3'][channel])
    await action('launch')
    const step = (t) => page.evaluate(([p, n]) => window.advanceTo(p, n), [plan.map((k) => k[0]), t])
    await step(-8)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(410)
    await step(19)
    await hear(['roof-air', 'convoy-train', 'convoy-lock'][channel])
    if (!channel && route !== 'gold') {
      const reply = result.won ? 'roof-here' : 'roof-retry'
      assert.equal(result.returned, 0)
      await step(plan.length - 55)
      await hear(result.won ? 'roof-check' : 'roof-lost')
      await step(plan.length + 6)
      await hear(reply)
      assert.ok((await page.locator('[data-reception]').innerText()).includes(script[reply][lang]))
      assert.equal(await page.locator('[data-action^=roofplay],[data-action^=roofway]').count(), 0)
      assert.equal((await save()).dispatch || 0, 0)
      await shot(route)
      const before = lang
      await action('lang')
      lang = await page.evaluate(() => localStorage.getItem('spielzeuge.lang'))
      assert.notEqual(lang, before)
      await hear(reply)
      assert.ok((await page.locator('[data-reception]').innerText()).includes(script[reply][lang]))
      assert.equal(
        await page.evaluate(
          (l) =>
            window.recordings.filter((r) => r.path.includes('/' + l + '/') && !r.ended && !r.stopped && !r.disconnected)
              .length,
          before
        ),
        0
      )
      console.log(before, route, JSON.stringify(peaks), 'result, save and language swap OK')
      return
    }
    let last = 0
    for (const [tick, seat, , bits] of lines) {
      if (seat || bits === last) continue
      const i = Math.log2(last ^ bits)
      await step(tick + 16)
      await hear(contacts[i])
      await shot('tape' + i)
      await step(tick + 123)
      assert.ok(
        await page
          .locator('.roof-cc')
          .innerText()
          .then((s) => s.includes(script[contacts[i]][lang]))
      )
      last = bits
    }
    assert.equal(last, mask)
    await step(plan.length - 70)
    if (!channel) await hear('roof-check')
    await shot('finale')
    await step(plan.length + 6)
    await page.waitForTimeout(480)
    await hear(channel ? result.transmission.id : 'roof-forty')
    assert.equal(Number(await page.locator('.score b').textContent()), result.scores[0])
    const old = await save()
    assert.equal(old.dispatch, mask << (3 * channel))
    assert.equal(old.taxi, 0)
    await shot('result')
    const available = [0, 1, 2].filter((j) => mask & (1 << j))
    assert.equal(await page.locator('[data-action^=roofplay]').count(), available.length)
    for (const j of [...available, row]) {
      await action('roofplay' + j)
      await hear(tapes[j])
      assert.equal(await page.locator('.roof-answer').innerText(), script[tapes[j]][lang])
    }
    await shot('choose')
    const layout = await page.evaluate(() => {
      const panel = document.getElementById('stage')
      const print = document.querySelector('.last-frame figure').getBoundingClientRect()
      const controls = document.querySelector('.roof-lines').getBoundingClientRect()
      return {
        spill: panel.scrollWidth - panel.clientWidth,
        covers: print.right > controls.left && print.bottom > controls.top,
      }
    })
    assert.ok(layout.spill <= 1 && !layout.covers, JSON.stringify(layout))
    // Tiny screens can scroll. The final action must still be reachable.
    const replay = page.locator('.result [data-action="launch"]')
    await replay.scrollIntoViewIfNeeded()
    assert.ok(
      await replay.evaluate((el) => {
        const r = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
      })
    )
    if (blocked) {
      assert.equal(await page.locator('[data-action^=roofway]').count(), 0)
      assert.equal((await save()).out, 5)
      console.log(lang, 'ongoing walk retained')
      return
    }
    await action('roofway' + row)
    await page.waitForSelector('#port[data-view]')
    await page.evaluate(() => window.portFrames())
    const fresh = await save()
    assert.equal(fresh.target, site)
    assert.equal(fresh.x, old.x)
    assert.equal(fresh.z, old.z)
    await action('interact', true)
    await action('payphone')
    await hear(phone + 'call')
    await shot('switchboard')
    await action('overhear' + channel)
    await hear(tapes[row])
    assert.ok((await page.locator('.tx-panel p').innerText()).includes(script[tapes[row]][lang]))
    await action('station' + (to === 4 ? 1 : 4))
    await hear(phone + 'hint')
    assert.equal((await save()).taxi, 0)
    await action('station' + to)
    await hear(phone + 'home')
    await shot('home')
    assert.equal((await save()).taxi, 1 << row)
    await action('overhear' + channel)
    await hear(tapes[row])
    await action('mute')
    await page.waitForTimeout(250)
    assert.equal(await page.evaluate(() => window.peak()), 0)
    assert.equal((await save()).taxi, 1 << row)
    console.log(route, lang, width + 'x' + height, JSON.stringify(peaks), 'target, replay, hint, paid route, mute OK')
  } catch (e) {
    console.error(
      lang,
      await page.evaluate(() => [
        document.querySelector('#stage')?.innerText.slice(-510),
        window.recordings.slice(-2),
        window.nativeLines?.slice(-2),
      ])
    )
    await shot('fail')
    throw e
  } finally {
    await page.close()
  }
}
try {
  for (const args of [
    ['ru', 1280, 720, 0, 'tamara'],
    ['de', 390, 844, 1, 'raf'],
    ['en', 844, 390, 2, 'yun'],
    ['ru', 320, 568, 0, 'tamara', true],
    ['de', 844, 390, 0, 'tamara', false, 'idle'],
    ['en', 390, 844, 0, 'tamara', false, 'low'],
    ['ru', 360, 740, 0, 'tamara', false, 'run'],
    ['de', 740, 360, 1, 'raf', false, 'fly'],
    ['en', 390, 844, 2, 'yun', false, 'fly'],
  ]) {
    if (process.env.CONVOY_ONLY && !['run', 'fly'].includes(args[6])) continue
    if (!process.env.LANG_TEST || process.env.LANG_TEST === args[0]) await play(...args)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
