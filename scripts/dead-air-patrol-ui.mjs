import { chromium, webkit } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/dead-air/patrol-vite-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
if (server) await server.listen()
const root = new URL('/dead-air/', process.env.BASE_URL || server.resolvedUrls.local[0])
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const errors = []

async function run(lang, width, height, mode) {
  const flat = mode === 'flat'
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 900,
    hasTouch: true,
    reducedMotion: flat ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(18000)
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(-270))
  })
  const grab = (label) =>
    shots
      ? page.screenshot({ path: [shots + '/' + engine, lang, width, mode, label].join('-') + '.jpg', quality: 92 })
      : undefined
  const options =
    mode === 'search'
      ? { x: -24, z: 37.5, job: 0, clock: 30.5, seconds: 50 }
      : mode === 'free'
      ? { x: 0, z: 58, clock: 38, saved: 3, ending: 0 }
      : { x: -16, z: 44, bearing: -Math.PI / 2, escort: 1, target: 3 }
  await page.addInitScript(
    ({ flat, options }) => {
      const queue = []
      let now = 0
      window.requestAnimationFrame = (cb) => queue.push(cb)
      window.step = (n, code) => {
        const key = (kind) => window.dispatchEvent(new KeyboardEvent(kind, { code, bubbles: true, cancelable: true }))
        if (code) key('keydown')
        const rows = []
        for (let i = 0; i < n; i++) {
          now += 100
          for (const cb of queue.splice(0)) cb(now)
          const msg = document.querySelector('.pr-alert'),
            box = msg.getBoundingClientRect()
          rows.push({
            hp: parseFloat(document.querySelector('#pr-life').style.width),
            red: msg.classList.contains('danger'),
            text: msg.innerText,
            spill: box.right > innerWidth + 1 || box.left < -0.1 || msg.scrollWidth - msg.clientWidth > 3,
          })
        }
        if (code) key('keyup')
        return rows
      }
      if (flat) {
        const old = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : old.call(this, name, ...args)
        }
      }
      localStorage.setItem('dead-air.mute', '1')
      localStorage.setItem('dead-air.port.1', JSON.stringify(options))
      Object.defineProperty(window, 'speechSynthesis', { value: undefined })
    },
    { flat, options }
  )
  const pass = (n, code) => page.evaluate(([k, c]) => window.step(k, c), [n, code])
  const tap = (name) =>
    page
      .locator('[data-port="' + name + '"]:visible')
      .first()
      .tap()
  try {
    await page.goto(root.href + '?lang=' + lang)
    await page.locator('[data-action=world]').first().tap()
    await page.locator('#port[data-view]').waitFor()
    const view = await page.locator('#port').getAttribute('data-view')
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
    if (flat || engine === 'chrome') assert.equal(view, flat ? 'map' : '3d')
    if (mode === 'free') {
      const samples = [...(await pass(30, 'KeyW')), ...(await pass(90))]
      assert(samples.every((s) => s.hp === 100 && !s.red))
      await grab('quiet')
    } else if (mode === 'search') {
      const samples = [...(await pass(2)), ...(await pass(5, 'KeyD')), ...(await pass(12, 'KeyW'))]
      await grab('hidden')
      assert(samples.some((s) => s.red))
      assert(!samples.at(-1).red)
      assert.match(samples.at(-1).text, /×/)
      assert((await pass(49, 'KeyW')).every((s) => s.hp === 100))
    } else {
      const first = await pass(5)
      assert.equal(first.at(-1).red, true)
      assert.match(first.at(-1).text, { ru: /Конвой/, en: /Convoy/, de: /Konvoi/ }[lang])
      await grab('seen')
      const lock = await pass(4)
      await grab('pursuit')
      const wind = await pass(4)
      await grab('ring')
      assert(
        [...first, ...lock, ...wind].every((s) => s.red && s.hp === 100 && !s.spill),
        JSON.stringify({ first, lock, wind })
      )
      if (mode === 'resume') {
        await tap('map')
        await page.locator('.pr-sheet').waitFor()
        await grab('map')
        await pass(100)
        await page.keyboard.press('KeyM')
        const fromPause = await pass(15)
        assert(fromPause.every((s) => s.hp === 100))
        assert((await pass(14)).some((s) => s.hp < 100))
        const recovery = await pass(46)
        assert(recovery.every((s) => !s.red && s.hp >= 65))
      } else {
        await tap('pulse')
        const interrupted = await pass(5)
        assert(interrupted.every((s) => s.hp === 100 && !s.red))
        await grab('jam')
        assert.equal(await page.evaluate(() => localStorage.getItem('dead-air.mute')), '1')
      }
    }
    console.log(engine, lang, width, height, view, mode)
  } finally {
    await page.close()
  }
}

// Use the real oscillators and their stereo pan, without speaker output.
// Even at 120 Hz, one approach and one ring produce exactly two brief cues.
async function sound() {
  const page = await browser.newPage({ hasTouch: true })
  try {
    await page.addInitScript(() => {
      localStorage.setItem('dead-air.mute', '1')
      Object.defineProperty(window, 'speechSynthesis', { value: undefined })
    })
    await page.goto(root.href)
    await page.locator('[data-action=world]').first().tap()
    await page.locator('#port[data-view]').waitFor()
    const output = () => page.evaluate(async () => !!(await import('/src/dead-air/ui.ts')).sound.output)
    assert(!(await output()))
    const mute = page.locator('[data-action=mute]:visible').first()
    await mute.tap()
    await page.waitForFunction(async () => !!(await import('/src/dead-air/ui.ts')).sound.output, null, {
      timeout: 5000,
    })
    await mute.tap()
    assert(!(await output()))
    const results = await page.evaluate(async () => {
      const { patrolAudio } = await import('/src/dead-air/port-audio.ts')
      const { Tide, fresh } = await import('/src/dead-air/tide.ts')
      const out = []
      for (const job of [-1, 0]) {
        const ctx = new OfflineAudioContext(2, 48000 * 4, 48000)
        const g = new Tide(
          { ...fresh(), x: -16, z: 44, job, seconds: 40 },
          { cash: 0, hero: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) },
          () => {}
        )
        let count = 0
        const old = ctx.createOscillator.bind(ctx)
        ctx.createOscillator = () => {
          count++
          return old()
        }
        for (let i = 0; i < 4 * 120; i++) {
          g.tick(1 / 120, { x: 0, z: 0, sprint: false })
          patrolAudio(g, ctx.destination, i / 120)
        }
        const buf = await ctx.startRendering()
        const peak = [0, 1].map((side) => buf.getChannelData(side).reduce((a, v) => Math.max(a, Math.abs(v)), 0))
        out.push({ job, count, peak })
      }
      return out
    })
    assert.equal(results[0].count, 0)
    assert.equal(results[0].peak[0], 0)
    assert.equal(results[1].count, 2)
    const [left, right] = results[1].peak
    assert(left > right && right > 0.002 && left < 0.06, JSON.stringify(results))
    console.log(engine, 'mute, peak left and right', results)
  } finally {
    await page.close()
  }
}

try {
  await run('ru', 1160, 722, 'resume')
  await run('de', 390, 844, 'pulse')
  await run('en', 667, 375, 'pulse')
  await run('ru', 320, 568, 'flat')
  await run('en', 940, 610, 'search')
  await run('de', 390, 844, 'free')
  if (!process.env.BASE_URL || process.env.LOCAL_AUDIO) await sound()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
