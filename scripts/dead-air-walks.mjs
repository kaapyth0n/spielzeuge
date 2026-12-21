// Use real saved journeys to reach the six scenes without bypassing their
// interaction guards. Check both renderers and listen after the mixer.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { audioProbe } from './dead-air-audio-probe.mjs'

const wk = process.env.ENGINE === 'webkit'
const vite = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/walk-vite-' + (wk ? 'wk' : 'cr'),
  server: { port: 0, host: '127.0.0.1', hmr: false, watch: null },
})
const { sites } = await vite.ssrLoadModule('/src/dead-air/port.ts')
const { takes } = await vite.ssrLoadModule('/src/dead-air/voice-lines.ts')
if (!process.env.BASE_URL) await vite.listen()
const base = process.env.BASE_URL || vite.resolvedUrls.local[0]
const browser = wk
  ? await webkit.launch()
  : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const people = ['vega', 'ruslan', 'kira', 'sol', 'grom', 'nika']
const languages = ['ru', 'de', 'en']
const errors = []
async function run(id, width, height, lang, flat, answer, missing = false) {
  const key = 'dead-air.port.1'
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: true,
    isMobile: width < 1050,
    reducedMotion: flat ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(8500)
  page.on('pageerror', (e) => errors.push(e.message))
  const row = people[id]
  const label = [lang, width, row, flat ? 'flat' : 'stage', answer, missing ? 'fallback' : ''].join('-')
  const button = (name, port = false) =>
    page.locator('[data-' + (port ? 'port' : 'action') + '="' + name + '"]:visible').first()
  const hit = (name, port = false) => button(name, port).tap()
  const save = () =>
    page.evaluate((k) => {
      const { out, memories, answers, reserve, motifs, target } = JSON.parse(localStorage.getItem(k))
      const { xp, cash, relations } = JSON.parse(localStorage.getItem('dead-air.tape.1'))
      return { out, memories, answers, reserve, motifs, xp, cash, relations, target }
    }, key)
  const grab = async (tag) => {
    const overflow = await page.locator('.pr-sheet').evaluate((el) => {
      const card = el.getBoundingClientRect()
      const bad = Array.from(el.querySelectorAll('.wk-take button')).filter((b) => {
        const r = b.getBoundingClientRect()
        return (
          r.top < card.top - 1 ||
          r.bottom > card.bottom + 1 ||
          r.right > card.right + 1 ||
          r.left < card.left - 1 ||
          r.height < 36
        )
      })
      return {
        spill: Math.max(0, el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
        bad: bad.map((b) => b.innerText),
      }
    })
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + label + tag + '.jpg', quality: 89 })
    assert.ok(overflow.spill <= 2 && !overflow.bad.length, label + ' ' + tag + ' ' + JSON.stringify(overflow))
  }
  const rec = (ending, language = lang) => '/dead-air/voices/' + language + '/walk-' + row + '-' + ending + '.mp3'
  const words = (ending, language = lang) => takes.find((k) => k.id === 'walk-' + row + '-' + ending)[language]
  const spoken = async (ending, language = lang) => {
    const caption = words(ending, language)
    assert.equal(await page.locator('.wk-take [data-voice]').innerText(), caption, label)
    if (missing) {
      await page.waitForFunction((s) => window.nativeLines.includes(s), caption)
      return 0
    }
    await page.waitForFunction(
      (path) => window.recordings.some((r) => r.path === path && !r.stopped && !r.ended),
      rec(ending, language)
    )
    const peak = await page.evaluate(async () => {
      let peak = 0
      for (let i = 0; i < 18; i++) {
        await new Promise((r) => setTimeout(r, 20))
        peak = Math.max(peak, window.peak())
      }
      return peak
    })
    assert.ok(peak > 0.001, label + ' ' + ending + ' signal ' + peak)
    return Number(peak.toFixed(4))
  }
  const enter = async () => {
    await hit('world')
    await page.locator('#port[data-view]').waitFor()
    if (flat || !wk) assert.equal(await page.locator('#port').getAttribute('data-view'), flat ? 'map' : '3d', label)
    await hit('interact', true)
    await page.locator('[data-walk="' + id + '"]').waitFor()
  }
  try {
    await page.addInitScript(audioProbe)
    await page.addInitScript(
      ({ flat, id, key, site, answer }) => {
        if (flat) {
          const get = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (name, ...args) {
            return name === 'webgl2' ? null : get.call(this, name, ...args)
          }
        }
        if (sessionStorage.started) return
        sessionStorage.started = 'yes'
        localStorage.setItem('dead-air.mute', '0')
        localStorage.setItem('dead-air.mix.1', JSON.stringify({ levels: { speech: 100, effects: 0, score: 0 } }))
        localStorage.setItem('dead-air.cuts', 'off')
        localStorage.setItem(
          'dead-air.tape.1',
          JSON.stringify({
            xp: 0,
            cash: 0,
            chapter: 0,
            unlocked: 0,
            hero: (id + 1) % 3,
            attempts: 0,
            ending: -1,
            relations: Array(6).fill(0),
            gear: [0, 0, 0],
            best: {},
          })
        )
        localStorage.setItem(
          key,
          JSON.stringify({
            x: site.x,
            z: site.z,
            clock: 64,
            target: 0,
            out: id,
            visitedPort: true,
            van: [{ x: site.x + 1, z: site.z }],
          })
        )
      },
      { id, flat, key, site: sites[28 + id], answer }
    )
    if (missing) await page.route('**/dead-air/voices/*/walk-*.mp3*', (r) => r.abort())
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await enter()
    const signals = [await spoken('here')]
    await grab('open')
    if (missing) {
      await hit('memory0')
      await spoken('a')
      assert.equal((await save()).memories, 1 << id)
      console.log(label, 'device fallback requested and choice committed')
      return
    }
    if (id === 2 || id === 5) {
      await hit('mute')
      await page.waitForFunction(() => window.peak() < 0.0001)
      assert.equal(await page.evaluate(() => localStorage.getItem('dead-air.mute')), '1')
      await hit('phrase0')
      await page.waitForTimeout(130)
      assert.equal(await page.evaluate(() => window.peak()), 0)
      await hit('mute')
    } else await hit('phrase0')
    await page.keyboard.press('ArrowRight')
    assert.equal((await save()).motifs, 6 << (id * 5))
    if (id === 2 && !flat) {
      await page.reload()
      await enter()
      assert.equal(await page.locator('.wk-staff .ink').count(), 2)
    }
    await hit('phrase1')
    await hit('phrase1')
    signals.push(await spoken('echo'))
    await grab('phrase')
    assert.equal((await save()).xp, 0)
    await hit('memory' + answer)
    const result = answer ? 'b' : 'a'
    signals.push(await spoken(result))
    await grab('reply')
    const before = await save()
    assert.deepEqual(
      [
        before.xp,
        before.cash,
        before.reserve,
        before.relations[id],
        before.memories,
        before.answers,
        before.out,
        before.motifs,
      ],
      [100, answer ? 0 : 150, answer, 1, 1 << id, answer << id, -1, 30 << (id * 5)]
    )
    if (id === 1) {
      await hit('lang')
      const other = await page.evaluate(() => document.documentElement.lang)
      assert.notEqual(other, lang)
      signals.push(await spoken(result, other))
      assert.ok(
        await page.evaluate(
          (path) => window.recordings.some((r) => r.path === path && (r.stopped || r.ended || r.disconnected)),
          rec(result)
        )
      )
      lang = other
    }
    await hit('closeport')
    await page.reload()
    await enter()
    assert.equal(await page.locator('[data-action^=memory]').count(), 0)
    assert.equal(await page.locator('.wk-take .portrait').count(), 0)
    await grab('return')
    await hit('phrase1')
    await hit('walktape')
    const message = answer ? 'post' : 'mail'
    signals.push(await spoken(message))
    await grab('tape')
    assert.deepEqual(await save(), before)
    await hit('closeport')
    await page.waitForFunction(
      (path) => window.recordings.some((r) => r.path === path && (r.ended || r.disconnected || r.stopped)),
      rec(message)
    )
    if (flat) {
      await hit('back')
      await hit('crate')
      await hit('carriage' + id)
      await hit('arranger')
      const rowBits = () =>
        page
          .locator('.mx-cell')
          .evaluateAll((buttons) =>
            buttons.reduce((mask, b, i) => mask | (Number(b.getAttribute('aria-pressed') === 'true') << i), 0)
          )
      const old = await rowBits()
      await hit('walkriff')
      await page.waitForFunction((path) => window.recordings.some((r) => r.path === path), rec('echo'))
      assert.equal(await page.locator('.mx-status').innerText(), words('echo'))
      const riff = (old & 65535) | (169 << 16)
      assert.equal(await rowBits(), riff)
      const spill = await page.locator('.mx-board').evaluate((el) => el.scrollWidth - el.clientWidth)
      assert.ok(spill <= 2, 'Mixer overflow ' + spill)
      if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + label + 'riff.jpg', quality: 89 })
      await hit('undo')
      assert.equal(await rowBits(), old)
      await hit('walkriff')
      await hit('press')
      const pattern = await page.evaluate(
        (i) => JSON.parse(localStorage.getItem('dead-air.tape.1')).sleeve.scenes[i].pattern,
        id
      )
      assert.deepEqual(pattern.slice(2), [169, 0, 0])
      assert.deepEqual(await save(), before)
    }
    console.log(label, 'peaks', signals, 'final score', before.xp)
  } catch (e) {
    console.error(
      label,
      await page.evaluate(() => ({
        text: document.querySelector('#port')?.innerText.slice(-280),
        native: window.nativeLines?.slice(-3),
        recent: window.recordings?.slice(-3),
      }))
    )
    throw e
  } finally {
    await page.close()
  }
}
try {
  for (const [id, width, height] of [
    [0, 1280, 720],
    [1, 844, 390],
    [2, 390, 844],
    [3, 320, 568],
    [4, 667, 375],
    [5, 375, 667],
  ]) {
    await run(id, width, height, languages[(id + 1) % 3], false, id % 2)
    await run(id, width, height, languages[id % 3], true, 1 - (id % 2))
  }
  for (const [i, language] of languages.entries()) await run(i + 2, 390, 844, language, true, 0, true)
  assert.deepEqual(errors, [])
  console.log(
    'Six pairs, twelve outcomes, four-note recall, no extra XP, audio, mute, language, cancellation and fallback OK'
  )
} finally {
  await browser.close()
  await vite.close()
}
