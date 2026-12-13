import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

// A real walk-up and two-shot through the port renderer. SAVE_DIR writes proof frames.
const app = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/street-stage-vite',
  server: {
    port: 5494,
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
      name: 'street-stage',
      configureServer(dev) {
        dev.middlewares.use('/__daywalk', (_, res) => {
          res.setHeader('content-type', 'text/html')
          res.end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">')
        })
      },
    },
  ],
})
await app.listen()
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const errors = []
const dir = process.env.SAVE_DIR
if (dir) await mkdir(dir, { recursive: true })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (m) => errors.push(String(m)))
  await page.goto(app.resolvedUrls.local[0] + '__daywalk')
  await page.exposeFunction('save', async (f, data) => {
    if (dir) await writeFile(path.join(dir, f + '.jpg'), Buffer.from(data.split(',')[1], 'base64'))
  })
  const log = await page.evaluate(
    async ({ capture, fast }) => {
      const { Tide, fresh } = await import('/src/dead-air/tide.ts')
      const { open, pt, lineOfSight, dist } = await import('/src/dead-air/port.ts')
      const { neighbours } = await import('/src/dead-air/street-life.ts')
      const { findMarks } = await import('/src/dead-air/port-street-shot.ts')
      const { createView } = await import('/src/dead-air/port-view.ts')
      const game = (state, hero) =>
        new Tide(
          Object.assign(fresh(), state),
          { hero, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) },
          () => {}
        )
      const canvas = document.createElement('canvas'),
        view = createView(canvas)
      if (!view) throw Error('WebGL 2 unavailable')
      const stats = [],
        fails = []
      const shot = async (label) => {
        if (capture) await window.save(label, canvas.toDataURL('image/jpeg', 0.955))
      }
      const modes = ['warm', 'guarded', 'urgent', 'sad']
      const sizes = [
        [1280, 720, 0.37],
        [390, 844, 0.51],
        [568, 320, 0.47],
      ]
      let count = 0
      for (const [w, h, bottom] of sizes) {
        for (let id = 0; id < 4; id++) {
          const tag = id + '-' + w
          const clock = [20, 138, 248, 122][id]
          const scene = game({ clock }, (id + sizes.findIndex((s) => s[0] === w)) % 3)
          const n = neighbours(scene)[id]
          const p = scene.p
          for (let index = 0; index < 16; index++) {
            const yaw = id * 1.76 + w * 0.002 + index * 0.393
            const x = n.x + Math.sin(yaw) * 1.71,
              z = n.z + Math.cos(yaw) * 1.71
            if (!open(x, z, true) || !lineOfSight(n, { x, z })) continue
            Object.assign(p, { x, z, yaw: yaw + Math.PI, bearing: -yaw })
            break
          }
          if (dist(p, n) > 2) throw Error('No safe approach ' + tag)
          view.draw(scene, 0, w, h)
          if (w === 1280) await shot(tag + '-before')
          for (let i = 0; i < (fast ? 3 : 12); i++) {
            const human = i >= (fast ? 2 : 8)
            const take = {
              site: -1,
              street: id,
              human,
              shot: 'close',
              text: 'Значит, на той стороне всё ещё горит свет?',
              mood: modes[id],
              elapsed: human ? 0.97 : 0.82 + i * 0.08,
              duration: 3.72,
              dt: 1 / 12,
              bottom,
            }
            view.draw(scene, 0, w, h, take)
            const eye = view.project(n, [1.6, 1.76, 1.58, 1.7][id])
            if (!eye || eye.y <= 0.03 || eye.y >= 1 - bottom - 0.06 || eye.x < 0.05 || eye.x > 0.95)
              fails.push([tag, i, eye])
            if (i === (fast ? 1 : 7)) {
              await shot(tag + '-talk')
              stats.push([tag, eye])
            }
            if (!fast && i === 11) await shot(tag + '-reply')
          }
          view.draw(scene, 0, w, h)
          for (let i = 0; i < 32; i++) {
            const r = 0.7 + (i % 5) * 0.57,
              t = (Math.PI * i) / 16
            const q = pt(n.x + r * Math.sin(t), n.z + r * Math.cos(t))
            if (!open(q.x, q.z, true) || !lineOfSight(n, q)) continue
            const mark = findMarks(n, q, n.yaw, [], w / h)
            if (
              !lineOfSight(n, mark.eye) ||
              !lineOfSight(mark.other, mark.eye) ||
              !open(mark.other.x, mark.other.z, true, 0.25)
            )
              fails.push([tag, i, mark])
            count++
          }
        }
      }
      view.dispose()
      return { count, stats, fails }
    },
    { capture: !!dir, fast: !!process.env.FAST }
  )
  console.log(JSON.stringify(log))
  assert.deepEqual(errors, [])
  assert.deepEqual(log.fails, [])
} finally {
  await browser.close()
  await app.close()
}
