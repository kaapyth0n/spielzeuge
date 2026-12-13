import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
// The proofs include deliberately close packs, even when a live
// collision solver would already have forced a lane change.
const out = process.env.OUT || 'tmp/dead-air/crane'
await mkdir(out, { recursive: true })
const app = await createServer({
  configFile: false,
  plugins: [
    {
      name: 'camera-test',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/race-view.ts')) return
        return code.replace(
          'road.reflect(renderer, camera, fleet)',
          'window.chase(camera,fleet,index,renderer.info);road.reflect(renderer, camera, fleet)'
        )
      },
    },
  ],
  cacheDir: out + '/vite',
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, watch: null, hmr: false, ws: false },
})
await app.listen()
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const err = []
const reduced = !!process.env.REDUCED,
  mobile = !!process.env.MOBILE
try {
  const page = await browser.newPage({
    viewport: mobile ? { width: 844, height: 390 } : { width: 1280, height: 720 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  page.on('pageerror', (e) => err.push(String(e)))
  page.on('console', (e) => {
    if (e.type() === 'error') err.push(e.text())
  })
  await page.route('**/proof', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html>' }))
  await page.goto(new URL('/proof', app.resolvedUrls.local[0]).href)
  await page.exposeFunction('save', async (file, url) => {
    if (!/^[a-z0-9-]+$/.test(file)) throw Error(file)
    await writeFile(out + '/' + file + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  })
  const stats = await page.evaluate(
    async ({ only }) => {
      const { races } = await import('/src/dead-air/races.ts')
      const { createRaceView } = await import('/src/dead-air/race-view.ts')
      const { dashboard } = await import('/src/dead-air/race-overlay.ts')
      const sim = races('drive', { count: 3, level: 0, power: 1, hero: 0, seed: 40777588, fx: () => {} })
      const { race } = sim
      const { cars, finish } = race
      const view = createRaceView(race, false)
      const canvas = document.createElement('canvas'),
        c = canvas.getContext('2d')
      canvas.width = innerWidth
      canvas.height = innerHeight
      const reports = []
      let name = '',
        driving = 0,
        shot = 0
      window.chase = (cam, fleet, index) => {
        cam.updateMatrixWorld(true)
        const loc = cam.position.clone()
        const near = [],
          hidden = [],
          clip = []
        for (let i = 0; i < cars.length; i++) {
          const car = fleet[i]
          const inside = i === index && driving === 2
          car.updateMatrixWorld(true)
          if (!car.visible && !inside && Math.abs(cars[i].s - cars[index].s) < 11) hidden.push(i)
          const { x, y, z } = car.worldToLocal(cam.position.clone())
          if (i !== index && Math.abs(x) < 1.44 && y < 1.78 && y > -0.17 && z > -3.96 && z < 1.35) clip.push(i)
          if (i === index && inside && Math.abs(x + 0.21) > 0.3) near.push({ x, y, z })
        }
        reports.push({ name, index, eye: loc.toArray(), near, hidden, clip, driving, shot, fov: cam.fov })
      }
      const rear = [
        [0, 0],
        [0.025, -5.43],
        [0.491, -0.38],
        [-0.5, 1.66],
        [0.12, 12],
        [-0.3, 17],
      ]
      const cab = [
        [0.692, 0],
        [0.055, 0],
        [0.641, 8.35],
        [-0.54, 4.19],
        [0.59, -8.12],
        [0, 19],
      ]
      const wet = [
        [-0.62, 0],
        [0, -3.47],
        [0.08, 4.44],
        [0.64, 4],
        [-0.71, 7.69],
        [-0.24, 32],
      ]
      const back = [
        [-0.125, 0],
        [-0.12, -5.44],
        [0.435, -2],
        [-0.722, 2],
        [0.079, 6.11],
        [0.612, 9.82],
      ]
      const pass = [
        [0, 0],
        [0.01, -7.08],
        [0.5, 16],
        [-0.5, 24],
        [0.084, 27],
        [0.56, 33],
      ]
      const row = [
        [0, 0],
        [0.495, 0],
        [-0.495, 0],
        [0.09, 12],
        [-0.54, 12],
        [0.623, 13],
      ]
      const start = [
        [0, 0],
        [-0.62, 0],
        [0.62, 0],
        [0.62, 8],
        [-0.62, 8],
        [0.04, -8],
      ]
      const edge = [
        [0.783, 0],
        [0.227, 0],
        [-0.322, 1],
        [0.691, -5.44],
        [-0.44, -7],
        [0.07, 8.2],
      ]
      const shots = [
        ['first', 0, start, 0, 0, 0, 1, 125],
        ['grid', 0, start],
        ['chase', 384, rear],
        ['low', 558, pass, 1],
        ['cab', 615, cab, 2],
        ['bonnet', 726, cab, 3],
        ['wet', 1897, wet],
        ['blue', 2533, wet, 2],
        ['rear', 1088, row, 0, 1],
        ['high', 1365, row, 0, 2],
        ['front', 1233, rear, 0, 3],
        ['triple', 578, rear, 0, 0, 0, 3],
        ['triple-low', 2034, pass, 1, 0, 0, 3],
        ['split', 546, pass, 1, 0, 0, 2],
        ['split-cab', 619, cab, 2, 0, 0, 2],
        ['split-cross', finish + 32, edge, 0, 0, 27, 2],
        ['triple-cab', 959, rear, 2, 0, 0, 3],
        ['triple-front', 448, rear, 3, 0, 0, 3],
        ['stripe', finish - 12, row],
        ['check', finish + 5, back, 0, 0, 5],
        ['line', finish + 24, row, 0, 0, 22],
        ['edge', finish + 45, edge, 0, 0, 36],
        ['side', finish + 62, rear, 0, 0, 47],
        ['win', finish + 94, back, 0, 0, 78],
        ['brake', finish + 124, edge, 0, 0, 128],
        ['tie', finish + 77, rear, 0, 0, 60, 3],
        ['crane', finish + 124, edge, 0, 0, 128, 3],
      ]
      for (const [title, s, layout, mode = 0, vhs = 0, age = 0, n = 1, cd = 0] of shots) {
        if (only && !only.includes(title)) continue
        name = title
        driving = mode
        shot = vhs
        race.t += 300
        for (const [i, p] of cars.entries()) {
          const [x, dz] = layout[i]
          const arrived = age && s + dz >= finish ? race.t - age - dz * 0.92 : undefined
          Object.assign(p, {
            x,
            s: s + dz,
            v: s ? 1.193 : 0.42,
            vx: 0,
            arrived,
            place: 1 + layout.filter(([, a]) => a > dz).length,
          })
        }
        const screens = cars.slice(0, n)
        const before = JSON.stringify(cars)
        if (!view.draw(c, screens, cd, undefined, vhs, mode)) throw Error('Missing stage')
        if (JSON.stringify(cars) !== before) throw Error('Camera changed simulation')
        if (!vhs) {
          c.save()
          c.scale(innerWidth / 640, innerHeight / 360)
          dashboard(c, race, screens, ['en', 'ru', 'de'][shots.findIndex((a) => a[0] === title) % 3], cd)
          c.restore()
        }
        await save(name, canvas.toDataURL('image/jpeg', 0.952))
      }
      view.dispose()
      sim.dispose?.()
      return reports
    },
    { only: process.env.ONLY?.split(' ') }
  )
  const bad = stats.filter(({ clip, hidden, near }) => clip.length || hidden.length || near.length)
  await writeFile(out + '/cam.json', JSON.stringify(stats, null, 2))
  console.log(stats.length + ' views, ' + bad.length + ' failures')
  assert.ok(stats.length > 0, 'capture hook inactive')
  assert.deepEqual(err, [])
  assert.deepEqual(
    bad.map(({ name, index, clip, hidden, near }) => [name, index, clip, hidden, near]),
    []
  )
} finally {
  if (err.length) console.error(err[0])
  await browser.close()
  await app.close()
}
