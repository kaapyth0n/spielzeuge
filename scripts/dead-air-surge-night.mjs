// Feed a complete input recording to a local 3-way split, two single
// seats and the no-WebGL chart. No position or score is injected.
// SHOTS=... optionally stores frames. PORT=... fixes the local Vite port.
import { createServer } from 'vite'
import { chromium, webkit } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { sortie } from './dead-air-surge-links.mjs'

const app = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: {
    host: '127.0.0.1',
    port: Number(process.env.PORT) || 0,
    strictPort: true,
    open: false,
    hmr: false,
    watch: null,
    ws: false,
  },
})
await app.listen()
const out = process.env.SHOTS
if (out) await mkdir(out, { recursive: true })
const engine = process.env.ENGINE
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(
        process.env.CHROMIUM_PATH
          ? { executablePath: process.env.CHROMIUM_PATH }
          : existsSync(chromium.executablePath())
          ? {}
          : { channel: 'chrome' }
      )
const errors = []
try {
  const model = await app.ssrLoadModule('/src/dead-air/surge-sim.ts')
  const links = await app.ssrLoadModule('/src/dead-air/surge-links.ts')
  const seed = 8927
  const s = model.makeSurge(3, seed)
  const { stats, replay } = sortie(s, model, links, {
    record: true,
    all: true,
    route: true,
    assist: true,
    delay: 18,
    weak: true,
    drops: 0.06,
  })
  assert.ok(stats.won && stats.replies && stats.lamps === 3 && stats.byAlly && stats.people === 18)
  const lamp = s.net.lamps.find((l) => l.on && !(l.hands & (1 << l.leader)))
  const log = model.makeSurge(3, seed)
  const frames = {
    street: 48,
    detour: lamp.on - 52,
    light: lamp.on + 24,
    board: replay.length + 4,
    night: replay.length + 110,
  }
  for (const keys of replay) {
    model.stepSurge(log, keys)
    if (!frames.call && log.runners.some((p) => links.incoming(log, p))) frames.call = log.tick
    if (!frames.reply && log.net.radios.some((a) => a.last)) frames.reply = log.tick + 18
  }
  assert.ok(frames.call && frames.reply)
  const captures = Object.entries(frames).sort((a, b) => a[1] - b[1])
  let receipt
  for (const [lang, seat, width, height, flat] of [
    ['ru', null, 1440, 810, false],
    ['de', 2, 630, 810, false],
    ['en', 1, 1440, 810, false],
    ['en', 0, 630, 810, true],
  ]) {
    const touch = width < 700
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: touch,
      hasTouch: touch,
      reducedMotion: flat ? 'reduce' : 'no-preference',
    })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(-440))
    })
    try {
      await page.route('**/*', (r) => (new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort()))
      await page.route('**/shift-replay', (r) =>
        r.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><link rel="stylesheet" href="/src/dead-air/style.css?direct"><body style="margin:0"><canvas id="game"></canvas>',
        })
      )
      await page.goto(app.resolvedUrls.local[0] + 'shift-replay')
      const layer = await page.evaluate(
        async ({ lang, width, height, seat, flat, seed, replay }) => {
          localStorage.setItem('dead-air.mute', '1')
          if (flat) {
            const get = HTMLCanvasElement.prototype.getContext
            HTMLCanvasElement.prototype.getContext = function (name, ...args) {
              return name.includes('webgl') ? null : get.call(this, name, ...args)
            }
          }
          const { surge } = await import('/src/dead-air/surge-game.ts')
          const { ShiftAudio } = await import('/src/dead-air/surge-audio.ts')
          const { departure, stepDeparture } = await import('/src/dead-air/surge-sim.ts')
          const c = document.querySelector('canvas'),
            ctx = c.getContext('2d')
          c.width = width
          c.height = height
          c.style.cssText = 'max-width:none;max-height:none;display:block;width:' + width + 'px;height:' + height + 'px'
          const g = surge({ count: 3, seed, level: 0, power: 0, hero: 0, fx() {}, view: seat ?? undefined })
          const draw = () => g.draw(ctx, lang)
          draw()
          if (!flat)
            for (let k = 0; k < 60 && c.dataset.layer !== 'webgl'; k++) {
              await new Promise((r) => setTimeout(r, 110))
              draw()
            }
          await document.fonts.ready
          let tick = 0,
            event
          // Render the same moment with and without its melodic cue. The
          // deterministic motor and wind bed cancels out in the difference.
          window.measures = async () => {
            const evening = departure(g.run)
            for (let i = 0; i < 20; i++) stepDeparture(evening)
            async function mix(s, muted = false) {
              const ctx = new OfflineAudioContext(2, 24000, 48000)
              const a = new ShiftAudio()
              a.update(s, muted ? undefined : ctx.destination)
              const pcm = await ctx.startRendering()
              a.close()
              return pcm.getChannelData(0)
            }
            const peak = (a, b) => a.reduce((p, v, i) => Math.max(p, Math.abs(v - (b ? b[i] : 0))), 0)
            const b = structuredClone(event)
            b.net.radios.forEach((r) => (r.last = 0))
            const normal = await mix(event)
            const depart = await mix(evening)
            const clean = await mix(b)
            const still = await mix({ ...evening, departure: 1 })
            return {
              reply: peak(normal, clean),
              outro: peak(depart, still),
              muted: peak(await mix(event, true)),
              maximum: Math.max(peak(normal), peak(depart)),
            }
          }
          window.frame = (at) => {
            while (tick < at) {
              g.tick(replay[tick] || [])
              tick++
              if (!event && g.run.net.radios.some((a) => a.last)) event = structuredClone(g.run)
            }
            const before = JSON.stringify(g.run)
            draw()
            if (JSON.stringify(g.run) !== before) throw Error('drawing changed game state')
            return { label: c.getAttribute('aria-label'), result: g.result, layer: c.dataset.layer }
          }
          window.shutdown = () => g.dispose()
          return c.dataset.layer
        },
        { lang, width, height, seat, flat, seed, replay }
      )
      assert.equal(layer, flat ? 'map' : 'webgl')
      for (const [key, at] of captures) {
        const { label, result, layer: active } = await page.evaluate((n) => window.frame(n), at)
        assert.ok(label.includes({ ru: 'Спасены', de: 'Gerettet', en: 'Saved' }[lang]))
        assert.equal(result, undefined, 'must show the departure before scores')
        assert.equal(active, layer)
        if (out) await page.screenshot({ path: out + '/' + lang + (seat ?? 'split') + '-' + key + '.jpg', quality: 94 })
      }
      const { result } = await page.evaluate((n) => window.frame(n), replay.length + 149)
      assert.ok(result?.won && result.highlights?.length === 3)
      if (!receipt) receipt = result
      else assert.deepEqual(result, receipt, 'same points on every seat')
      if (seat === null) {
        const volumes = await page.evaluate(() => window.measures())
        console.log('Offline mix', volumes)
        assert.ok(volumes.reply > 0.001 && volumes.outro > 0.001 && volumes.maximum < 1 && volumes.muted === 0)
      }
      await page.evaluate(() => window.shutdown())
      console.log(lang, seat, layer, result.scores)
    } finally {
      await page.close()
    }
  }
  assert.deepEqual(errors, [])
  console.log(stats, frames)
} finally {
  await browser.close()
  await app.close()
}
