import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

// Inspect production meshes in the pit and on the road. SAVE_DIR writes native
// proof frames. WEBKIT=1 selects the second engine. PERF=120 measures RAF.
const app = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/pit-vite',
  optimizeDeps: { include: ['three'], noDiscovery: true },
  server: {
    port: 0,
    host: '127.0.0.1',
    open: false,
    watch: null,
    hmr: false,
    fs: {
      allow: [process.cwd(), path.dirname(path.dirname(createRequire(import.meta.url).resolve('playwright-core')))],
    },
  },
  plugins: [
    {
      name: 'pit',
      configureServer(dev) {
        dev.middlewares.use('/__pit', (_, res) => {
          res.setHeader('content-type', 'text/html')
          res.end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">')
        })
      },
    },
  ],
})
await app.listen()
const browser = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome', headless: true })
const errors = []
const dir = process.env.SAVE_DIR
if (dir) await mkdir(dir, { recursive: true })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (m) => errors.push(String(m)))
  await page.goto(app.resolvedUrls.local[0] + '__pit')
  await page.evaluate(async () => {
    const { pit } = await import('/src/dead-air/interceptor-pit.ts')
    const canvas = document.createElement('canvas')
    document.body.style.margin = 0
    document.body.append(canvas)
    const unsupported = pit(
      {
        getContext() {
          return null
        },
      },
      false
    )
    if (unsupported !== undefined) throw Error('Missing context must use fallback')
    globalThis.canvas = canvas
    globalThis.viewer = pit(canvas, false)
  })
  const checks = await page.evaluate(async () => {
    const { interceptor } = await import('/src/dead-air/interceptor.ts')
    const { pairing } = await import('/src/dead-air/interceptor-grid.ts')
    const checks = []
    for (let id = 0; id < 3; id++) {
      const team = pairing(id, id)
      const car = interceptor(id, false, id, false, false)
      const materials = (group) => {
        const sprung = group.getObjectByName('sprung chassis')
        const shell = sprung.children[0]
        const enamel = shell.geometry.getAttribute('enamel')
        let visor = 0,
          hood = 0
        for (let i = 0; i < enamel.count; i++) {
          const code = enamel.getW(i)
          if (code > 15.5 && code < 31.5) visor++
          if (code > 47.5) hood++
        }
        shell.geometry.computeBoundingBox()
        return { visor, hood, hull: shell.geometry.boundingBox }
      }
      const drive = materials(car.group),
        still = materials(team.scene)
      const eye = { x: -5, y: 1.55, z: -6 }
      const anchors = []
      for (let f = 0; f < 183; f++) {
        team.step(f / 60, 1 / 60, eye, 0, false)
        if (f % 30 === 0) anchors.push(team.boots.map((p) => p.toArray()))
      }
      checks.push({
        id,
        ui: still.visor,
        run: drive.visor,
        hinge: still.hood,
        raceHinge: drive.hood,
        equalHull: drive.hull.equals(still.hull),
        anchors,
      })
      car.dispose()
      team.dispose()
    }
    return checks
  })
  for (const q of checks) {
    assert.equal(q.ui, 0, 'empty parked seat')
    assert.ok(q.run > 90, 'driver in the road car')
    assert.equal(q.hinge > 0, q.id === 0, 'retractable lamps only on the first coupe')
    assert.equal(q.raceHinge, 0, 'mechanics stay fixed in active races')
    assert.equal(q.equalHull, true, 'race and display hulls coincide')
    for (const frame of q.anchors)
      for (const boot of frame) {
        assert.ok(boot.every(Number.isFinite), 'grounded feet')
        assert.ok(Math.hypot(boot[0] + 1.54, boot[1] + 1.98) < 0.42, 'boots stay by the door')
        assert.ok(Math.hypot(boot[0] - boot[2], boot[1] - boot[3]) > 0.173, 'sole does not roll away')
      }
  }
  for (const [name, id, angle, track, seat, width = 1280, height = 720, zoom = 0] of [
    ['front', 0, 0, 0, 0],
    ['mask', 1, 0.18, 1, 1],
    ['kite', 2, -0.69, 0, 2],
    ['tail', 2, -2.62, 1, 0],
    ['portrait', 0, 0, 1, 0, 390, 844],
    ['phone', 2, -0.4, 1, 2, 844, 390],
    ['slender', 1, 0, 0, 0, 320, 568],
    ['vega', 0, -0.074, 0, 0, 1280, 720, 1],
    ['ruslan', 1, -0.28, 1, 1, 1280, 720, 1],
    ['kira', 2, -0.51, 0, 2, 1280, 720, 1],
    ['profile', 0, -1.47, 1, 0, 1024, 768],
  ]) {
    const sample = await page.evaluate(
      ([id, angle, track, seat, width, height, count, zoom]) => {
        Object.assign(canvas.style, { width: width + 'px', height: height + 'px' })
        const start = performance.now()
        for (let j = 0; j < count; j++)
          if (!viewer.step(1 / 60, id, angle, track, seat, zoom)) throw Error('lost context')
        return { ms: performance.now() - start, data: canvas.toDataURL('image/jpeg', 0.974) }
      },
      [id, angle, track, seat, width, height, Number(process.env.N) || 68, zoom]
    )
    if (dir) await writeFile(path.join(dir, name + '.jpg'), Buffer.from(sample.data.split(',')[1], 'base64'))
    assert.ok(sample.data.length > 15000, name)
  }
  const metrics = await page.evaluate(async (n) => {
    const raf = () => new Promise((resolve) => requestAnimationFrame(resolve))
    const times = []
    let prev = await raf()
    for (let i = 0; i < n; i++) {
      viewer.step(1 / 60, 0, -0.5 * Math.sin(i / 41), 1, 0, 0.7)
      const now = await raf()
      times.push(now - prev)
      prev = now
    }
    const stats = n
      ? { fps: (1000 * n) / times.reduce((a, b) => a + b), p95: times.sort((a, b) => a - b)[Math.floor(n * 0.95)] }
      : {}
    viewer.dispose()
    viewer.dispose()
    if (viewer.step(1 / 60, 0, 0, 0)) throw Error('disposed renderer accepted a frame')
    const { pit } = await import('/src/dead-air/interceptor-pit.ts')
    const frozen = pit(canvas, true)
    const snapshot = (angle = 0) => {
      frozen.step(0.082, 0, angle, 0)
      return canvas.toDataURL('image/jpeg', 0.96)
    }
    snapshot()
    const first = snapshot()
    for (let i = 0; i < 4; i++) frozen.step(0.07, 0, 0, 0)
    const paused = first === snapshot()
    const interactive = first !== snapshot(-0.842)
    frozen.dispose()
    return { paused, interactive, ...stats }
  }, Number(process.env.PERF) || 0)
  assert.deepEqual(errors, [])
  assert.ok(metrics.paused, 'reduced-motion view keeps its pose')
  assert.ok(metrics.interactive, 'manual orbit available in reduced motion')
  console.log('Pit tests passed in ' + browser.browserType().name(), metrics)
} finally {
  await browser.close()
  await app.close()
}
