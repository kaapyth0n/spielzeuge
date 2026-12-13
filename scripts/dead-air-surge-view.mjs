// Exercise the WebGL views independently of the 2D dashboard. Each draw must
// be copied synchronously, including in the three-player split. Set SHOTS to
// a scratch directory to inspect frames from this exact replay.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const output = process.env.SHOTS
if (output) await mkdir(output, { recursive: true })
const engine = process.env.ENGINE || 'chromium'
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/vite-surge-view-' + engine,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null, ws: false },
})
const failures = []

async function run(browser, mobile) {
  const name = mobile ? 'touch' : 'desktop'
  const page = await browser.newPage({
    viewport: mobile ? { width: 844, height: 390 } : { width: 1280, height: 720 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  })
  page.on('pageerror', (err) => failures.push(err.message))
  page.on('console', (m) => {
    if (m.type() === 'error') failures.push(m.text().slice(-670))
  })
  try {
    await page.route('**/surge-playtest', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">',
      })
    )
    await page.goto(server.resolvedUrls.local[0] + 'surge-playtest')
    const report = await page.evaluate(async (keep) => {
      const { createSurge } = await import('/src/dead-air/surge-view.ts')
      const { makeSurge, stepSurge } = await import('/src/dead-air/surge-sim.ts')
      const { followRunner } = await import('/src/dead-air/surge-scene-camera.ts')
      const { open } = await import('/src/dead-air/port.ts')
      const check = (v, m) => {
        if (!v) throw Error(m)
      }
      check(!createSurge({ getContext: () => null }), 'WebGL2 unavailable, expected 2D hand-off')
      const c = document.createElement('canvas'),
        out = document.createElement('canvas')
      out.width = 960
      out.height = 540
      const ctx = out.getContext('2d', { willReadFrequently: true })
      const start = performance.now(),
        view = createSurge(c)
      check(view, 'Expected the hardware view on a WebGL2-capable browser')
      const setup = performance.now() - start
      const stills = {}
      let views = 0
      function draw(s, label, solo) {
        const list = solo === undefined ? s.runners.map((p) => p.id) : [solo]
        const width = 960 / list.length
        const original = JSON.stringify(s)
        const signatures = []
        for (const [j, id] of list.entries()) {
          const p = s.runners[id]
          view.draw(s, id, width, 540)
          views++
          const center = view.project(p, p.voted ? 1.44 : 1.04)
          check(
            center && center.x > 0.11 && center.x < 0.89 && center.y > 0.15 && center.y < 0.95,
            label + ' runner out of frame ' + id
          )
          check(!view.project({ x: 1e6, z: 0 }, 1), 'remote coordinates projected into HUD')
          ctx.drawImage(c, j * width, 0, width, 540)
          check(c.width === width && c.height === 540, label + ' incorrect canvas dimensions')
          const data = ctx.getImageData(j * width, 0, width, 540).data
          let lo = 255,
            hi = 0,
            hash = 1
          for (let index = 0; index < data.length; index += 4 * 313) {
            const l = (data[index] + data[index + 1] + data[index + 2]) / 3
            lo = Math.min(lo, l)
            hi = Math.max(hi, l)
            hash = Math.imul(hash ^ Math.floor(l), 16777619)
          }
          check(hi - lo > 50, label + ' blank or underexposed view ' + id)
          signatures.push(hash)
        }
        check(JSON.stringify(s) === original, 'Rendering mutated the lockstep simulation')
        check(new Set(signatures).size === list.length, label + ' camera reused between runners')
        if (keep && label) stills[label] = out.toDataURL('image/jpeg', 0.957).split(',')[1]
        return signatures.join()
      }
      for (const count of [1, 2, 3]) {
        const s = makeSurge(count, 42),
          initial = s.runners.map((p) => p.z)
        const before = draw(s, 'start-' + count)
        const contacts = s.runners.map(() => new Set())
        for (let i = 0; i < 36; i++) {
          stepSurge(s, [4, 4, 4])
          if (count === 3 && i % 2) {
            view.draw(s, i % 3, 320, 540)
            for (const p of s.runners) {
              const foot = view.step(p.id)
              if (foot) {
                check(Number.isFinite(foot.x + foot.z) && Math.abs(foot.side) === 1, 'invalid footfall')
                contacts[p.id].add(foot)
              }
            }
          }
        }
        if (count === 3)
          check(
            contacts.every((set) => set.size >= 1),
            'no footfall from a running actor'
          )
        for (const [i, p] of s.runners.entries()) check(initial[i] - p.z > 3, 'runner ' + i + ' never advanced')
        check(draw(s, 'run-' + count) !== before, 'stale target after advancing')
        for (let i = 36; i < 158; i++) stepSurge(s, [4, 4, 4])
        draw(s, 'bus-' + count)
        if (count === 3) draw(s, 'remote-kira', 2)
      }

      // Get to each weather state using the same fixed-step clock as play.
      const shift = makeSurge(3, 42),
        phases = []
      for (const [tick, key] of [
        [0, 'dusk'],
        [1770, 'night'],
        [2190, 'warning'],
        [2365, 'lightning'],
        [2478, 'flood'],
      ]) {
        while (shift.tick < tick) stepSurge(shift, [0, 0, 0])
        if (key === 'warning') check(shift.siren > 0, 'missed the warning')
        if (key === 'flood') check(shift.storm > 0, 'missed the flood front')
        phases.push(draw(shift, key, 0))
      }
      check(new Set(phases).size === phases.length, 'weather replay produced duplicate frames')
      const ride = makeSurge(3, 42)
      const lead = ride.runners[0]
      Object.assign(lead, { x: ride.bus.x, z: ride.bus.z, voted: true, yaw: ride.bus.yaw, bearing: ride.bus.yaw })
      draw(ride, 'on-board', 0)
      const water = makeSurge(3, 42)
      Object.assign(water.runners[0], { x: 0, z: 13 })
      Object.assign(water.runners[1], { x: 80, z: -71, bearing: 2.33 })
      Object.assign(water.runners[2], { x: -43, z: -74 })
      water.clock = 13
      draw(water, 'quays')
      draw(water, 'crossing', 0)
      draw(water, 'harbour', 1)

      // In narrow alleys a short boom must remain usable in portrait.
      const subject = water.runners[2]
      let positions = 0
      for (const aspect of [320 / 540, 960 / 540]) {
        const rig = followRunner(false),
          point = rig.camera.position.clone()
        for (let x = -90; x <= 90; x += 3.8)
          for (let z = -81; z <= 81; z += 3.8) {
            if (!open(x, z, true)) continue
            water.clock += 0.5
            Object.assign(subject, { x, z, bearing: Math.sin(x + z) * Math.PI })
            const eye = rig.pose(water, subject, aspect)
            point.set(x, 1.04, z).project(eye)
            check(
              Math.abs(point.x) < 0.94 && Math.abs(point.y) < 0.94 && point.z < 1 && point.z > 0,
              'camera at ' + x + ' / ' + z
            )
            const head = point.set(x, 1.88, z).project(eye).y
            const sole = point.set(x, 0, z).project(eye).y
            check(
              head - sole > 0.23 && sole > -0.88 && head < 0.72,
              'cropped or flattened actor at ' + x + ' / ' + z
            )
            positions++
          }
      }
      check(c.getContext('webgl2').getError() === 0, 'WebGL error')
      view.dispose()
      // Reusing the same canvas must not depend on old post-processing targets.
      const second = createSurge(c)
      check(second, 'failed to recreate renderer')
      const retry = makeSurge(1, 42)
      second.draw(retry, 0, 960, 540)
      check(second.project(retry.runners[0], 1), 'missing camera on replay')
      second.dispose()
      return { stills, views, positions, setup: Math.round(setup) }
    }, !!output)
    if (output)
      for (const [key, data] of Object.entries(report.stills)) {
        await writeFile(output + '/' + name + '-' + key + '.jpg', Buffer.from(data, 'base64'))
      }
    const { views, positions, setup } = report
    console.log(name, { views, positions, setupMs: setup })
  } finally {
    await page.close()
  }
}
let browser
try {
  await server.listen()
  browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch(
          process.env.CHROMIUM_PATH
            ? { executablePath: process.env.CHROMIUM_PATH }
            : existsSync(chromium.executablePath())
              ? {}
              : { channel: 'chrome' }
        )
  await run(browser, false)
  await run(browser, true)
  assert.deepEqual(failures, [])
} finally {
  await browser?.close()
  await server.close()
}
