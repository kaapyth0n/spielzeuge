// Exercise the real opening with music, rain, radio filters and a cold page.
// Run with npm run test:dead-air-voice-mix [-- ru de en].
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { audioProbe } from './dead-air-audio-probe.mjs'
import { readMix, recordMix } from './voice-room/record.mjs'

const engine = process.env.ENGINE || 'chromium'
const screens = {
  ru: { width: 820, height: 1180 },
  de: { width: 1180, height: 820 },
  en: { width: 390, height: 844 },
}
const languages = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(screens)
assert(languages.every((key) => Object.hasOwn(screens, key)))
assert(['chromium', 'webkit'].includes(engine))
const opening = ['ticket', 'sister', 'window', 'glass', 'flood', 'lost']
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/dead-air/mix-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    })
let browser

async function check(lang) {
  const page = await browser.newPage({ viewport: screens[lang], isMobile: true, hasTouch: true })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  const tap = (id) =>
    page
      .locator('[data-action="' + id + '"]:visible')
      .first()
      .tap()
  const end = (id) => page.waitForFunction((id) => recordings.some((r) => r.beat === id && r.ended), id)
  try {
    // Install in order so the probe records the original source path and
    // the worklet sees the final mix. Don't change the game's fader levels.
    await page.addInitScript({
      content: '(' + audioProbe + ')({monitorOutput:false});(' + recordMix + ')()',
    })
    const base = process.env.BASE_URL || server.resolvedUrls.local[0]
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href, { waitUntil: 'domcontentloaded' })
    await tap('prologue')
    await tap('flHold')
    await end('glass')
    await tap('flKnock')
    await page.waitForTimeout(410)
    await tap('flKnock')
    await end('lost')
    await page.waitForTimeout(420)
    const { rate, samples } = await readMix(page)
    const out = 'tmp/voice-room/opening-' + engine + '-' + lang + '.wav'
    mkdirSync('tmp/voice-room', { recursive: true })
    execFileSync(
      'ffmpeg',
      ['-loglevel', 'error', '-y', '-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', '-', out],
      {
        input: samples,
      }
    )
    console.log(out)
    const [rows, native] = await page.evaluate(() => [recordings, nativeLines])
    assert.deepEqual(errors, [])
    assert.deepEqual(native, [])
    assert.deepEqual(
      rows.map((r) => r.path),
      opening.map((id) => '/dead-air/voices/' + lang + '/' + id + '.mp3')
    )
    for (const r of rows) assert(r.ended && !r.stopped && !r.disconnected, r.path)
    const cues = rows.flatMap((r) => ['--at', String(r.start), 'public' + r.path])
    execFileSync('uv', ['run', 'scripts/voice-room/measure-mix.py', out, ...cues], { stdio: 'inherit' })
  } finally {
    await page.close()
  }
}

try {
  await server?.listen()
  browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  for (const lang of languages) await check(lang)
} finally {
  await browser?.close()
  await server?.close()
}
