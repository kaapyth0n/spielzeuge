// Fixed-tick rooftop route on the real port renderer. Set SHOTS to keep
// the gameplay frames, ENGINE=webkit for the WebKit pass.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { rooftopDemo } from './dead-air-loft-pilot.mjs'
const output = process.env.SHOTS
if (output) await mkdir(output, { recursive: true })
const engine = process.env.ENGINE || 'chromium'
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/vite-loft-view-' + engine,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
  // Give the page and the Vite module client the same loopback origin.
  // Intercepting the document with page.route produced spurious socket
  // errors before the camera checks, especially on mobile browsers.
  plugins: [
    {
      name: 'loft-playtest',
      configureServer(dev) {
        dev.middlewares.use('/loft-playtest', (_, res) => {
          res.setHeader('content-type', 'text/html')
          res.end(
            '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,">'
          )
        })
      },
    },
  ],
})
const errors = []
async function run(browser, mobile) {
  const name = mobile ? 'touch' : 'desktop'
  const viewport = mobile ? { width: 390, height: 844 } : { width: 960, height: 540 }
  const page = await browser.newPage({
    viewport,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  })
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-720))
  })
  try {
    await page.goto(server.resolvedUrls.local[0] + 'loft-playtest')
    const report = await page.evaluate(
      async ({ keep, replay, mobile }) => {
        const { Tide, fresh } = await import('/src/dead-air/tide.ts')
        const { createView } = await import('/src/dead-air/port-view.ts')
        const { roofs, locals, launch } = await import('/src/dead-air/loft-plan.ts')
        const { dist } = await import('/src/dead-air/port.ts')
        const { cameraRig } = await import('/src/dead-air/port-camera.ts')
        const { PerspectiveCamera, Vector3 } = await import('/node_modules/three/build/three.module.js')
        const check = (v, m) => {
          if (!v) throw Error(m)
        }
        const make = (hero, start = {}) =>
          new Tide(
            Object.assign(fresh(), start),
            { hero, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) },
            () => {}
          )
        const tick = (g, input = {}) => {
          g.trafficFree = undefined
          g.tick(1 / 60, { x: 0, z: 0, sprint: false, ...input })
        }
        check(!createView({ getContext: () => null }), 'expected WebGL hand-off')
        const c = document.createElement('canvas'),
          out = document.createElement('canvas')
        out.width = innerWidth
        out.height = innerHeight
        const ctx = out.getContext('2d', { willReadFrequently: true })
        const start = performance.now()
        const view = createView(c)
        check(view, 'missing WebGL2')
        const setupMs = Math.round(performance.now() - start)
        const shots = {}
        let views = 0,
          minY = 1,
          maxY = 0
        const draw = (g, label) => {
          const { p, leap } = g
          const original = JSON.stringify(p)
          view.draw(g, 0, innerWidth, innerHeight)
          const center = view.project(p, leap.y + 1)
          check(
            center && center.x > 0.11 && center.x < 0.89 && center.y > 0.1 && center.y < 0.92,
            'hero cropped: ' + [label, p.clock, p.x, p.z, leap.y, JSON.stringify(center)].join('/')
          )
          views++
          minY = Math.min(minY, center.y)
          maxY = Math.max(maxY, center.y)
          check(original === JSON.stringify(p), 'rendering mutated the save')
          if (!label) return
          ctx.drawImage(c, 0, 0, out.width, out.height)
          const d = ctx.getImageData(0, 0, out.width, out.height).data
          let hi = 0,
            lo = 255
          for (let i = 0; i < d.length; i += 4 * 317) {
            const l = (d[i] + d[i + 1] + d[i + 2]) / 3
            hi = Math.max(hi, l)
            lo = Math.min(lo, l)
          }
          check(hi - lo > 48, 'blank view at ' + label)
          if (keep) shots[label] = out.toDataURL('image/jpeg', 0.965).split(',')[1]
        }
        const g = make(mobile ? 1 : 0, replay.start)
        const keys = new Set([
          0, 72, 102, 120, 164, 188, 214, 224, 237, 251, 264, 281, 326, 372, 403, 442, 491, 555, 631, 706, 814,
        ])
        let n = 0
        draw(g, 'street')
        for (const clip of replay.clips) {
          if (clip.bearing != null) g.p.bearing = clip.bearing
          for (let i = 0; i < clip.ticks; i++) {
            tick(g, clip.input)
            n++
            if (keys.has(n) || n % 8 === 0) draw(g, keys.has(n) ? 'tick' + n : undefined)
          }
        }
        check(g.loft.roof === locals[1].roof && g.p.loft.rings & 1, 'missed the studio/cafe transfer')
        draw(g, 'cafe')
        // All four vents must deliver different actors to a real surface.
        for (const a of launch) {
          const q = make((a.id + 2) % 3, { x: a.x, z: a.z })
          const r = roofs[locals[a.id].roof]
          q.loft.selected = r.id
          const duration = Math.round((a.y / 17 + 0.52 + dist(a, r) / 13) * 60)
          tick(q, { jump: true })
          check(q.loft.lift === a.id, 'unavailable vent ' + a.id)
          for (let i = 0; i < duration + 124; i++) {
            tick(q, i < duration ? { z: -1 } : {})
            if (i % 20 === 1 || i === duration - 24) draw(q, i === duration - 24 ? 'target' + a.id : undefined)
          }
          check(q.loft.roof === r.id && Math.abs(q.leap.y - r.y) < 0.01, 'missed landing ' + a.id)
          draw(q, 'vent' + a.id)
        }
        let viewsChecked = 0
        const camera = new PerspectiveCamera(59, innerWidth / innerHeight, 0.05, 214)
        const lens = cameraRig(camera, mobile),
          vec = new Vector3()
        for (const r of roofs) {
          const l = fresh().loft
          Object.assign(l, { deck: r.id, x: r.x, z: r.z, quests: 15, beacons: 15 })
          const q = make(r.id % 3, { loft: l, clock: r.id === 3 ? 8 : r.id * 20 })
          check(q.loft.roof === r.id && q.leap.y === r.y, 'deck not restored ' + r.id)
          draw(q, 'roof' + r.id)
          for (const [x, z] of [
            [0, 0],
            [r.a - 0.47, 0],
            [0, r.b - 0.47],
            [0, 0.47 - r.b],
            [0.47 - r.a, 0],
          ]) {
            q.p.x = r.x + x
            q.p.z = r.z + z
            for (let i = 0; i < 24; i++) {
              q.p.clock += 0.5
              q.p.bearing = (i * Math.PI) / 12
              lens(q, 0.19 * Math.sin(i), 1 / 60)
              camera.updateMatrixWorld()
              for (const height of [0.09, 1, 1.88]) {
                vec.set(q.p.x, r.y + height, q.p.z).project(camera)
                check(
                  Math.abs(vec.x) < 0.94 && Math.abs(vec.y) < 0.978 && vec.z > 0 && vec.z < 1,
                  'bad roof camera ' + [r.id, x, z, i, height]
                )
              }
              viewsChecked++
            }
          }
        }
        // Dismount by hand and let the camera ease back to street level.
        const studio = roofs[10]
        const loft = { ...fresh().loft, deck: 10, x: studio.x, z: studio.z - studio.b + 1 }
        const landing = make(2, { loft, clock: 110 })
        for (let f = 0; f < 151; f++) {
          tick(landing, f < 45 ? { z: -1, jump: f === 0 } : { jump: f === 45 })
          if (f % 5 === 0) draw(landing, f % 25 === 0 ? 'descent' + f : undefined)
        }
        check(
          !landing.loft.active && landing.leap.y === 0 && !landing.leap.air,
          'folded wing failed to return to the street'
        )
        view.dispose()
        return { shots, views, viewsChecked, setupMs, minY, maxY }
      },
      { keep: !!output, replay: rooftopDemo({ delivery: true }), mobile }
    )
    if (output)
      for (const [k, v] of Object.entries(report.shots))
        await writeFile(output + '/' + name + '-' + k + '.jpg', Buffer.from(v, 'base64'))
    delete report.shots
    console.log(name, report)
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
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}
