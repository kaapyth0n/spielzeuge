import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

// Optional screenshot reel with the port camera, a real walk, compact
// arrivals from a single breadcrumb, and the same scene in software mode.
const app = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/boarding-vite',
  server: {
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
      name: 'passengers',
      configureServer(dev) {
        dev.middlewares.use('/__boarding', (_, res) => {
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
  await page.goto(app.resolvedUrls.local[0] + '__boarding')
  await page.exposeFunction('save', async (f, data) => {
    if (dir) await writeFile(path.join(dir, f + '.jpg'), Buffer.from(data.split(',')[1], 'base64'))
  })
  const log = await page.evaluate(async (capture) => {
    const { Tide, fresh } = await import('/src/dead-air/tide.ts')
    const { sites, dist } = await import('/src/dead-air/port.ts')
    const { passengers, landing } = await import('/src/dead-air/port-passengers.ts')
    const { createView } = await import('/src/dead-air/port-view.ts')
    const { chart } = await import('/src/dead-air/port-hud.ts')
    const game = (state) =>
      new Tide(
        Object.assign(fresh(), state),
        { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) },
        () => {}
      )
    const stats = []
    const canvas = document.createElement('canvas'),
      view = createView(canvas)
    if (!view) throw new Error('WebGL 2 unavailable')
    const flat = document.createElement('canvas')
    async function shot(key, target = canvas) {
      if (capture && key) await window.save(key, target.toDataURL('image/jpeg', 0.946))
    }
    const dt = 1 / 60
    async function stop(sim, site, group, w, h, name) {
      const { p } = sim
      view.draw(sim, 0, w, h)
      await shot(name + '-before')
      sim.deposit(site)
      if (landing(p, group) !== (site === 3 ? 0 : site === 4 ? 1 : 2)) throw Error('not delivered ' + name)
      const state = passengers(sim)
      if (!state.event) throw Error('missing event ' + name)
      const lead = state.members[3 * group]
      const ready = lead.signal
      const samples = [ready, ready + 0.5 * (group + 1) + 0.05, ready + 0.5 * (group + 1) + 1.2]
      let cue = 0
      flat.width = w
      flat.height = h
      const start = performance.now()
      const steps = Math.ceil(state.event.end * 30) + 18
      for (let f = 0; f < steps; f++) {
        p.clock += 1 / 30
        view.draw(sim, 0, w, h)
        if (cue < samples.length && p.clock >= samples[cue]) {
          if (cue === 0 && !view.project(lead, lead.y + 1.5)) throw Error('caller left frame ' + name)
          await shot(name + '-' + cue)
          chart(flat.getContext('2d'), sim, 'flat')
          await shot(name + '-soft-' + cue, flat)
          cue++
        }
      }
      if (cue !== 3 || lead.aboard) throw Error('settling ' + name)
      stats.push([name, steps, Math.round(performance.now() - start)])
      await shot(name + '-after')
    }
    const walk = game({ x: -28.28, z: 48.6, clock: 22 })
    const { p } = walk
    view.draw(walk, 0, 1280, 720)
    walk.escort(0)
    if (p.escort !== 0) throw Error('escort')
    for (let i = 0; i < 1200; i++) {
      const dz = p.z > 40.31 ? -1 : 0
      const dx = !dz && p.x < 10.22 ? 1 : 0
      walk.tick(dt, { x: dx, z: dz, sprint: false })
      if (i % 4 === 0) view.draw(walk, 0, 1280, 720)
      if (!dz && !dx && walk.speed < 0.065) break
    }
    if (dist(p, sites[3]) > 3.1) throw Error('route ended at ' + p.x + ', ' + p.z)
    await stop(walk, 3, 0, 1280, 720, 'walk')
    for (const id of [0, 1, 2]) {
      const { x, z } = sites[id]
      const intro = game({ x: x + 2.21, z: z - 1.11, clock: 21.12 })
      const [w, h] = id === 1 ? [390, 844] : id === 2 ? [844, 390] : [1280, 720]
      view.draw(intro, 0, w, h)
      for (let i = 0; i < 39; i++)
        view.draw(intro, 0, w, h, {
          site: id,
          rider: id,
          shot: 'close',
          text: '••',
          elapsed: i / 30,
          duration: 3.26,
          mood: 'warm',
          bottom: 0.34,
          dt: 1 / 30,
        })
      await shot('caller-' + id)
      const q = sites[id === 2 ? 4 : 3]
      const test = game({ x: q.x, z: q.z, clock: 22.42, power: 16, escort: id, van: [{ x: q.x, z: q.z }] })
      await stop(test, id === 2 ? 4 : 3, id, w, h, 'curb-' + id)
    }
    const barge = game({
      x: -73.72,
      z: 10.36,
      clock: 22.42,
      berth: 1,
      victory: 15,
      escort: 2,
      van: [{ x: -71, z: 10.36 }],
    })
    barge.p.radio.vera = true
    await stop(barge, -1, 2, 1280, 720, 'boat')
    view.dispose()
    return stats
  }, Boolean(dir))
  assert.deepEqual(errors, [])
  console.log('PASS evacuation views [scenario, frames, capture ms]', log)
} finally {
  await browser.close()
  await app.close()
}
