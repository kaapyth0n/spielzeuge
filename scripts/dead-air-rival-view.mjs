import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'

// PORT_SHOTS=1 adds the actual ring camera with a controlled lineup
// (including a staged duel against a heavy), followed by three real port
// spawns. PHONE=1 uses a vertical port viewport. MOVE=heavy TIME=.52
// samples that motion at contact in the portrait and body sheets.
// Optional FAR=1, WEBKIT=1, ANGLES='0 50 -70', SIZE=400 and IDS='4 5'.
const dir = process.env.SAVE_DIR || 'tmp/rivals'
const ids = (process.env.IDS || '3 4 5').split(' ').map(Number)
const angles = (process.env.ANGLES || '0 45 -85 145').split(' ').map(Number)
const port = process.env.PORT_SHOTS === '1'
const far = process.env.FAR === '1'
const time = Number(process.env.TIME || 0.42)
const size = +(process.env.SIZE || 430)
const move = process.env.MOVE
const phone = process.env.PHONE === '1'
const server = await createServer({
  configFile: false,
  plugins: [
    {
      name: 'rival-cast',
      transform(code, id) {
        if (id.endsWith('/street-fight.ts') && !code.includes('export function fighter('))
          return code + '\nexport {fighter}\n'
      },
      configureServer(dev) {
        dev.middlewares.use('/__rivals', (_, res) => {
          res.setHeader('content-type', 'text/html')
          res.end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">')
        })
      },
    },
  ],
  logLevel: 'error',
  cacheDir: 'tmp/rival-vite',
  optimizeDeps: { include: ['three'], noDiscovery: true },
  server: {
    host: '127.0.0.1',
    port: 18731,
    hmr: false,
    watch: null,
    open: false,
    fs: {
      allow: [process.cwd(), path.dirname(path.dirname(createRequire(import.meta.url).resolve('playwright-core')))],
    },
  },
})
let browser
const errors = []
try {
  await server.listen()
  browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
  await mkdir(dir, { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (m) => errors.push(String(m)))
  await page.goto(server.resolvedUrls.local[0] + '__rivals')
  await page.exposeFunction('save', async (key, url) =>
    writeFile(path.join(dir, key + '.jpg'), Buffer.from(url.split(',')[1], 'base64'))
  )
  const result = await page.evaluate(
    async ({ ids, angles, port, time, size, far, move, phone }) => {
      const actors = await import('/src/dead-air/actors.ts')
      const T = await import('/@id/three')
      const renderer = new T.WebGLRenderer({ antialias: true })
      const stage = new T.Scene()
      stage.background = new T.Color(0x302b4d)
      const c = new T.PerspectiveCamera(26, 1, 0.05, 12)
      const eye = new T.Vector3(),
        target = new T.Vector3()
      const board = document.createElement('canvas'),
        rows = board.getContext('2d')
      board.width = size * angles.length
      board.height = size * ids.length
      renderer.setSize(size, size, false)
      const all = []
      const snap = (name, c) => window.save(name, c.toDataURL('image/jpeg', 0.984))
      for (const shot of ['heads', 'idle', 'combat']) {
        for (const [row, id] of ids.entries()) {
          const actor = actors.createFighter(id, far)
          stage.add(actor.root)
          for (let tick = 0; tick <= Math.round(60 * time); tick++) {
            if (shot === 'combat' || move)
              actors.actionPose(actor, tick, {
                dt: 1 / 60,
                move: move || 'ready',
                side: 1,
                progress: tick / 60,
                impact: 0.52,
                speed: 0,
                reduced: true,
              })
            else actor.animate('idle', tick, { dt: 1 / 60, speed: 0, look: { x: 0.08, y: 1.662, z: 1.45 } })
          }
          actor.body.eyes.getWorldPosition(eye)
          if (shot === 'heads') {
            target.copy(eye)
            target.y -= 0.03
          } else target.set(0, 0.923, 0)
          for (const [col, deg] of angles.entries()) {
            const r = (deg * Math.PI) / 180
            c.position
              .copy(target)
              .add(
                new T.Vector3(Math.sin(r), shot === 'combat' ? 0.19 : 0.071, Math.cos(r)).multiplyScalar(
                  shot === 'heads' ? 1.68 : 4.96
                )
              )
            c.lookAt(target)
            renderer.render(stage, c)
            if (renderer.info.render.calls !== 1) throw Error('fighter needs more than a single draw')
            rows.drawImage(renderer.domElement, col * size, row * size)
          }
          if (shot === 'heads') all.push([id, renderer.info.render.triangles, +eye.y.toFixed(3)])
          stage.remove(actor.root)
          actor.dispose()
        }
        await snap(shot, board)
      }
      renderer.dispose()
      if (port) {
        const { fighter } = await import('/src/dead-air/street-fight.ts')
        const { openRing } = await import('/src/dead-air/ring-scene.ts')
        for (const duel of [true, false]) {
          const ring = openRing(duel, false)
          if (!ring) throw Error('WebGL unavailable')
          const frame = document.createElement('canvas')
          frame.width = 1280
          frame.height = 720
          const context = frame.getContext('2d')
          context.scale(2, 2)
          const floor = duel ? 319 : 269
          const field = [
            fighter(0, 0, 120, duel ? 222 : 127, floor, false),
            fighter(duel ? 4 : 3, 1, 135, duel ? 412 : 249, floor, true),
          ]
          if (!duel) field.push(fighter(4, 2, 130, 526, 279, true), fighter(5, 3, 200, 381, 255, true))
          field.forEach((f, i) => {
            f.dir = i === 0 ? 1 : -1
          })
          for (let t = 0; t <= 18; t++) {
            if (t === 10) {
              const f = field.at(-1)
              f.swing = {
                move: 'cross',
                tick: 0,
                wind: 10,
                length: 26,
                hit: new Set(),
                linked: false,
                counter: false,
                landed: false,
              }
            }
            if (t > 10) field.at(-1).swing.tick++
            ring.draw(context, {
              field,
              elapsed: 786 + t,
              wave: duel ? 0 : 3,
              round: 1,
              alarm: 0,
              offset: 0,
              transition: 0,
              shake: 0,
              stop: 0,
              reduced: false,
            })
            if (t === 8 || t === 18) await snap((duel ? 'duel' : 'brawl') + t, frame)
          }
          ring.dispose()
        }
        const { Tide, fresh } = await import('/src/dead-air/tide.ts')
        const { packs } = await import('/src/dead-air/quay.ts')
        const { createView } = await import('/src/dead-air/port-view.ts')
        const canvas = document.createElement('canvas'),
          view = createView(canvas)
        if (!view) throw Error('WebGL unavailable')
        for (const i of [0, 1, 2]) {
          const { x, z } = packs[i]
          const s = Math.sign(z)
          const sim = new Tide(
            Object.assign(fresh(), {
              x: x + 0.18,
              z: z - 3.1 * s,
              bearing: s < 0 ? 0 : Math.PI,
              yaw: s < 0 ? Math.PI : 0,
              clock: 22.1,
            }),
            { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) },
            () => {}
          )
          for (let n = 0; n < 21; n++) {
            sim.tick(1 / 30, { x: 0, z: 0 })
            view.draw(sim, 0, phone ? 390 : 1280, phone ? 844 : 720)
            if (n === 4 || n === 19) await snap('port-' + i + '-' + n, canvas)
          }
        }
        view.dispose()
      }
      return all
    },
    { ids, angles, port, time, size, far, move, phone }
  )
  assert.deepEqual(errors, [])
  console.log('fighter, triangles, sampled eye level', result)
} finally {
  await browser?.close()
  await server.close()
}
