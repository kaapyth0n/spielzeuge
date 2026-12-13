import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'

const dir = process.env.SAVE_DIR || 'tmp/residents'
const ids = (process.env.IDS || '15 7 0 1 2 3 12 4 5 6 8 9 10 11 13 14').split(' ').map(Number)
const angles = (process.env.ANGLES || '0 38 78').split(' ').map(Number)
const port = process.env.PORT_SHOTS === '1'
const far = process.env.FAR === '1'
const time = Number(process.env.TIME || 0.58)
const size = +(process.env.SIZE || 410)
const server = await createServer({
  configFile: false,
  plugins: [
    {
      name: 'passengers',
      configureServer(dev) {
        dev.middlewares.use('/__residents', (_, res) => {
          res.setHeader('content-type', 'text/html')
          res.end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">')
        })
      },
    },
  ],
  logLevel: 'error',
  cacheDir: 'tmp/resident-vite',
  optimizeDeps: { include: ['three'], entries: ['src/dead-air/actors.ts'] },
  server: {
    host: '127.0.0.1',
    port: 18631,
    hmr: false,
    watch: null,
    open: false,
    fs: {
      allow: [process.cwd(), path.dirname(path.dirname(createRequire(import.meta.url).resolve('playwright-core')))],
    },
  },
})
await server.listen()
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
const errors = []
try {
  await mkdir(dir, { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (m) => errors.push(String(m)))
  await page.goto(server.resolvedUrls.local[0] + '__residents')
  await page.exposeFunction('save', async (key, url) =>
    writeFile(path.join(dir, key + '.jpg'), Buffer.from(url.split(',')[1], 'base64'))
  )
  const result = await page.evaluate(
    async ({ ids, angles, port, time, size, far }) => {
      const actors = await import('/src/dead-air/actors.ts')
      const T = await import('/@id/three')
      const renderer = new T.WebGLRenderer({ antialias: true })
      const stage = new T.Scene()
      stage.background = new T.Color(0x302b4d)
      const c = new T.PerspectiveCamera(far ? 57 : 29, 1, 0.05, 12)
      const eye = new T.Vector3(),
        target = new T.Vector3()
      const board = document.createElement('canvas'),
        rows = board.getContext('2d')
      board.width = size * angles.length
      board.height = size * ids.length
      renderer.setSize(size, size, false)
      const all = []
      for (const [row, id] of ids.entries()) {
        const actor = actors.createResident(id, !far)
        stage.add(actor.root)
        for (let tick = 0; tick <= Math.round(60 * time); tick++)
          actor.animate('idle', tick, {
            dt: 1 / 60,
            speed: 0,
            look: { x: 0.08, y: 1.662, z: 1.45 },
            performance: {
              role: 'speak',
              mood: 'warm',
              text: 'Огонь на пирсе. Видишь?',
              elapsed: tick / 60,
              duration: 3.26,
            },
          })
        actor.body.eyes.getWorldPosition(eye)
        target.copy(eye)
        target.y -= far ? 0.73 : 0.051
        for (const [col, deg] of angles.entries()) {
          const r = (deg * Math.PI) / 180
          c.position.copy(target).add(new T.Vector3(Math.sin(r), 0.042, Math.cos(r)).multiplyScalar(far ? 2.16 : 1.046))
          c.lookAt(target)
          renderer.render(stage, c)
          if (renderer.info.render.calls !== 1) throw Error('resident needs more than a single draw')
          rows.drawImage(renderer.domElement, col * size, row * size)
        }
        all.push([id, renderer.info.render.triangles, +eye.y.toFixed(3)])
        stage.remove(actor.root)
        actor.dispose()
      }
      await window.save(far ? 'distance' : 'faces', board.toDataURL('image/jpeg', 0.98))
      renderer.dispose()
      if (port) {
        const { Tide, fresh } = await import('/src/dead-air/tide.ts')
        const { sites } = await import('/src/dead-air/port.ts')
        const { createView } = await import('/src/dead-air/port-view.ts')
        const canvas = document.createElement('canvas'),
          view = createView(canvas)
        if (!view) throw Error('WebGL unavailable')
        for (const id of [0, 1, 2]) {
          const { x, z } = sites[id]
          for (const [w, h] of [
            [1280, 720],
            [390, 844],
          ]) {
            const sim = new Tide(
              Object.assign(fresh(), { x: x + 2.21, z: z - 1.11, clock: 21.12 }),
              { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) },
              () => {}
            )
            view.draw(sim, 0, w, h)
            for (let i = 0; i < 38; i++) {
              view.draw(sim, 0, w, h, {
                site: id,
                rider: id,
                shot: 'close',
                text: [
                  'Два удара ложкой по кружке. Сразу друг за другом.',
                  'Волну легко сложить из старого билета.',
                  'Три удара. В море на них ответит свой.',
                ][id],
                elapsed: i / 30,
                duration: 3.26,
                mood: 'warm',
                bottom: 0.34,
                dt: 1 / 30,
              })
              if (i === 17 || i === 37)
                await window.save('rider-' + id + '-' + w + '-' + i, canvas.toDataURL('image/jpeg', 0.977))
            }
          }
        }
        view.dispose()
      }
      return all
    },
    { ids, angles, port, time, size, far }
  )
  assert.deepEqual(errors, [])
  console.log('resident, triangles, standing eye level', result)
} finally {
  await browser.close()
  await server.close()
}
