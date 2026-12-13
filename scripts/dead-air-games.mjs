// Run directly with Node, or set BASE_URL to an existing Vite dev server.
// Pairs a drawing client with a headless client on the same input stream.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const server = process.env.BASE_URL
  ? null
  : await createServer({
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
let browser
try {
  await server?.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  const launch = process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : existsSync(chromium.executablePath())
    ? {}
    : { channel: 'chrome' }
  browser = await chromium.launch(launch)
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/__game-test', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8">' })
  )
  await page.goto(new URL('/__game-test', base).href)

  const report = await page.evaluate(async () => {
    const { A, B, D, L, R, U, rng } = await import('/src/dead-air/engine.ts')
    const { streets } = await import('/src/dead-air/streets.ts')
    const { races } = await import('/src/dead-air/races.ts')
    const { shoot } = await import('/src/dead-air/shoot.ts')
    const modes = {
      brawl: streets,
      duel: streets,
      jump: streets,
      side: races,
      top: races,
      drive: races,
      run: shoot,
      fly: shoot,
    }
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 360
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    await Promise.all(
      ['canal', 'rail', 'docks', 'crew'].map((name) => {
        const img = new Image()
        img.src = '/dead-air/art/' + name + '.webp'
        return img.decode()
      })
    )

    function check(ok, error) {
      if (!ok) throw new Error(error)
    }

    // Recorded control patterns use only public inputs, without reading sim state.
    function race(t) {
      return A | (t % 51 < 10 ? L : t % 51 < 20 ? R : 0)
    }
    const pilots = {
      brawl: (t) => A | B | (t % 498 < 249 ? D : U),
      duel: () => A | B,
      jump: (t) => R | (t % 41 === 0 ? A : 0),
      side: (t) => A | D | (t % 51 === 0 ? B : 0),
      drive: race,
      top: race,
      run: (t) => {
        const jump = t < 1920 ? t % 230 === 17 : (t - 1920) % 53 === 0
        return A | (jump ? B : 0)
      },
      fly: (t) => {
        // Sweep across the channel, then lead the jammer by the flight time.
        const heading = t < 1920 ? ((t + 32) % 128 < 64 ? 1 : -1) : Math.cos((t - 1920 + 23) * 0.024)
        return A | B | (heading > 0.35 ? R : heading < -0.35 ? L : 0)
      },
    }

    function randomInputs(count, seed) {
      const random = rng(seed)
      const held = Array.from({ length: count }, () => ({ key: 0, until: 0 }))
      return (t) =>
        held.map((p) => {
          if (p.until <= t) {
            p.until = t + 3 + Math.floor(random() * 27)
            p.key = [0, L, R][Math.floor(random() * 3)] | [0, U, D][Math.floor(random() * 3)]
            if (random() < 0.64) p.key |= A
            if (random() < 0.32) p.key |= B
          }
          return p.key
        })
    }

    function frame(game, lang, label) {
      ctx.clearRect(0, 0, 640, 360)
      game.draw(ctx, lang)
      check(ctx.getTransform().isIdentity, label + ': renderer moved the coordinate system')
      const pixels = new Uint32Array(ctx.getImageData(0, 0, 640, 360).data.buffer)
      const colors = new Set()
      let hash = 0
      for (let i = 0; i < pixels.length; i += 73) {
        colors.add(pixels[i])
        hash = Math.imul(hash ^ pixels[i], 16777619)
      }
      check(colors.size > 12, label + ': empty frame')
      return hash
    }

    function replay(mode, setup, keys, expected) {
      const label = mode + ' ' + JSON.stringify(setup)
      const effects = [[], []]
      let t = 0
      const [a, b] = effects.map((log) => modes[mode](mode, { ...setup, fx: (id) => log.push([t, id]) }))
      const first = frame(a, 'ru', label)
      for (; t < 16_000 && !a.result && !b.result; t++) {
        const input = keys(t)
        a.tick([...input])
        b.tick([...input])
        if (t % 360 === 0) frame(a, ['de', 'en', 'ru'][(t / 360) % 3], label)
      }
      check(a.result && b.result && t > 0, label + ': diverging or unbounded duration')
      check(a.result.scores.length === setup.count && a.result.scores.every(Number.isFinite), label + ': bad scores')
      check(typeof a.result.won === 'boolean', label + ': no win flag')
      if (expected !== undefined) check(a.result.won === expected, label + ': expected win=' + expected)
      const last = frame(a, 'en', label)
      check(first !== last, label + ': static frame')
      check(last === frame(b, 'en', label), label + ': rendering changed the simulation')
      const result = JSON.stringify(a.result)
      check(result === JSON.stringify(b.result), label + ': desynchronised results')
      a.tick(Array(setup.count).fill(A))
      check(result === JSON.stringify(a.result), label + ': result changed after finish')
      check(JSON.stringify(effects[0]) === JSON.stringify(effects[1]), label + ': desynchronised effects')
      return t
    }

    const report = []
    for (const mode of Object.keys(modes)) {
      const setup = { count: 1, hero: 0, seed: modes[mode] === races ? 42 : 899, level: 0, power: 0 }
      const loss = replay(mode, setup, () => [0], false)
      const win = replay(mode, setup, (t) => [pilots[mode](t)], true)
      const random = [1, 2, 3].map((count) => {
        const seed = 89127 * count
        return replay(
          mode,
          { count, seed, hero: count - 1, level: 2 * count, power: count },
          randomInputs(count, seed + 1)
        )
      })
      report.push({ mode, win, loss, solo: random[0], duo: random[1], trio: random[2] })
    }
    return report
  })
  assert.deepEqual(errors, [])
  assert.equal(report.length, 8)
  console.table(report)
  console.log('DEAD AIR • 40 deterministic replay pairs passed (durations in ticks)')
} finally {
  await browser?.close()
  await server?.close()
}
