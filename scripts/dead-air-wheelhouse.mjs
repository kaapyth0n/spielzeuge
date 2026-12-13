// Per-camera captures and a deterministic, simulated stretch of wet road.
// N=1..3, ONLY='grid night cab', SAVE_DIR=tmp/road, PERF=180, PHONE=1.
import { createServer } from 'vite'
import { chromium, webkit } from 'playwright-core'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
const dir = process.env.SAVE_DIR || 'tmp/road'
const n = +(process.env.N || 1)
const phone = !!process.env.PHONE
if (![1, 2, 3].includes(n)) throw Error('N must be between 1 and 3')
const w = phone ? 844 : 1280,
  h = phone ? 475 : 720
const only = process.env.ONLY?.split(' ') || []
const perf = +(process.env.PERF || 0)
await mkdir(dir, { recursive: true })
const v = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/cache-wheelhouse',
  optimizeDeps: { include: ['three'], noDiscovery: true },
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
  plugins: [
    {
      name: 'wheelhouse',
      enforce: 'pre',
      transform(s, id) {
        if (id.endsWith('/race-view.ts'))
          return s.replace(
            /(const renderer = new T.WebGLRenderer\([^\n]+\))/,
            '$1; window.measure=renderer;renderer.info.autoReset=false'
          )
      },
      configureServer(dev) {
        dev.middlewares.use('/__road', (_, res) => {
          res.setHeader('content-type', 'text/html')
          res.end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">')
        })
      },
    },
  ],
})
let browser
try {
  await v.listen()
  browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({
    viewport: { width: w, height: h },
    reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (m) => errors.push(m.message))
  await page.goto(v.resolvedUrls.local[0] + '__road')
  await page.exposeFunction('save', (name, data) =>
    writeFile(dir + '/' + name + '.jpg', Buffer.from(data.split(',')[1], 'base64'))
  )
  const result = await page.evaluate(
    async ({ n, w, h, only, perf, hero, mode, hud, lang }) => {
      const { createRaceView } = await import('/src/dead-air/race-view.ts')
      const { races } = await import('/src/dead-air/races.ts')
      const { dashboard } = await import('/src/dead-air/race-overlay.ts')
      const g = races('drive', { count: n, hero, power: 0, seed: 982125, level: 0, fx() {} })
      const { race } = g
      const p = race.cars[0],
        opponents = race.cars.slice(n)
      const screen = document.createElement('canvas'),
        ctx = screen.getContext('2d', { alpha: false })
      screen.width = w
      screen.height = h
      ctx.scale(w / 640, h / 360)
      const view = createRaceView(race, false)
      if (!view || !window.measure) throw Error('Missing race renderer')
      const scenes = {
        grid: [0, 0, 120],
        start: [1, 0, 10],
        rush: [484],
        pink: [1042],
        sky: [1420],
        jump: [1568],
        night: [1975],
        rain: [2067],
        blue: [2480],
        dawn: [3305],
        approach: [race.finish - 116],
        sprint: [race.finish - 116],
        hood: [382, 3],
        cab: [437, 2],
        glass: [1916, 2],
        club: [2470, 2],
        low: [588, 1],
        reverse: [375, 0, 0, 3],
        close: [1796, 0, 0, 1],
        top: [2072, 0, 0, 2],
        save: [race.finish + 38, 0, 0, 0, 0, 48],
        runout: [race.finish + 25, 0, 0, 0, 0, 24],
        goal: [race.finish + 49, 0, 0, 0, 0, 103],
        flag: [race.finish + 50, 0, 0, 0, 0, 228],
        multi: [1890, [2, 0, 1]],
        lineup: [1942, 0, 0, 3],
      }
      for (let i = 0; i < 3; i++)
        for (let q = 1; q <= 3; q++)
          scenes['rival' + i + '-' + q] = [i === 0 ? 452 : i === 1 ? 1846 : 2688, 0, 0, q, n + i]
      const results = []
      function set(s) {
        race.t = Math.round(s * 0.9)
        for (const [i, o] of race.cars.entries()) {
          Object.assign(o, {
            s: s + (i < n ? -i * 1.6 : [n > 1 ? 17 : 14, n > 2 ? 14 : 8, -11][i - n]),
            x: i < n ? [0, -0.61, 0.61][i] : [-0.6, 0.59, -0.34][i - n],
            v: 1.26,
            vx: i % 2 ? -0.009 : 0.008,
            flight: 0,
            pitch: 0,
            key: 0,
            heat: 60,
            charge: 78,
            boost: false,
            burst: 0,
            kickUntil: 0,
            hit: 0,
            place: i + 1,
            arrived: undefined,
          })
        }
      }
      function draw(views, countdown, shot, drive) {
        const info = window.measure.info
        info.reset()
        if (!view.draw(ctx, views, countdown, undefined, shot, drive)) throw Error('Lost race view')
        if (hud && !shot) dashboard(ctx, race, views, lang, countdown)
        return [info.render.calls, info.render.triangles]
      }
      for (const [name, [s, cam = 0, countdown = 0, shot = 0, car = 0, arrive = 0]] of Object.entries(scenes)) {
        if (only.length && !only.includes(name)) continue
        set(s)
        if (arrive) {
          for (const [j, o] of opponents.entries())
            Object.assign(o, { x: [-0.6, 0.61, 0][j], s: s - [n > 1 ? 9.3 : 4.1, n > 2 ? 8.23 : 0.64, 13][j] })
          for (const [j, o] of race.cars.slice(0, n).entries())
            Object.assign(o, { x: [0.04, -0.61, 0.62][j], vx: 0, v: 1.26 * Math.max(0, 1 - arrive / 120) ** 2 })
        }
        if (name === 'sprint') Object.assign(p, { kickUntil: race.t + 42 })
        if (name === 'jump') Object.assign(p, { flight: 3.64, pitch: 0.052, x: -0.37 })
        if (name === 'rush' || name === 'rain') Object.assign(p, { boost: true, v: 1.49, vx: 0.015 })
        if (name === 'lineup')
          for (const [i, o] of opponents.entries())
            Object.assign(o, { x: [-0.6, 0, 0.61][i], s: p.s - [8.1, 10.6, 12.4][i] })
        if (car) {
          for (const o of race.cars) if (o !== race.cars[car]) o.s -= 130
          Object.assign(race.cars[car], { x: 0.05, s })
        }
        const views = car ? [race.cars[car]] : race.cars.slice(0, n)
        let stats
        for (let i = 0; i < 5; i++) {
          race.t++
          if (arrive) for (const o of views) o.arrived = race.t - arrive
          stats = draw(views, countdown, shot, cam)
        }
        await window.save(name, screen.toDataURL('image/jpeg', 0.98))
        results.push({ name, draws: stats[0], tris: stats[1] })
      }
      // Pixel checks with the clock stopped. Only the traffic behind the
      // driver moves in the first pair, then only speed / gear / revs.
      set(435)
      for (const [j, o] of race.cars.entries()) if (j > 0) o.s = p.s - 198 - j * 7
      const rear = opponents[2]
      Object.assign(rear, { x: 0, s: p.s - 10 })
      const read = (mode, shot = 0, views = [p]) => {
        const snapshot = JSON.stringify(race.cars)
        if (!view.draw(ctx, views, 0, undefined, shot, mode)) throw Error('Missing frame')
        if (snapshot !== JSON.stringify(race.cars)) throw Error('The renderer mutated a driver')
        return ctx.getImageData(0, 0, w, h).data
      }
      function delta(a, b, x = 0, y = 0, width = 1, height = 1) {
        let count = 0,
          total = 0
        for (let i = Math.floor(x * w); i < Math.floor((x + width) * w); i++)
          for (let j = Math.floor(y * h); j < Math.floor((y + height) * h); j++) {
            const index = (j * w + i) * 4
            for (let k = 0; k < 3; k++) {
              if (Math.abs(a[index + k] - b[index + k]) > 13) count++
              total++
            }
          }
        return count / total
      }
      const car = read(2)
      const vhs = delta(car, read(undefined, 4))
      rear.s -= 193
      const empty = read(2)
      const mirror = delta(car, empty, 0.496, 0.14, 0.221, 0.102)
      const road = delta(car, empty, 0.26, 0.38, 0.48, 0.245)
      p.v = 0.532
      const gauge = delta(empty, read(2), 0.456, 0.735, 0.088, 0.105)
      const normal = read(0)
      const low = delta(normal, read(1))
      const hood = delta(normal, read(3))
      const cab = delta(normal, read(2))
      p.arrived = race.t - 52
      const tape = delta(normal, read(undefined))
      const cinema = delta(normal, read(0))
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      let mixed
      if (n > 1) {
        set(1890)
        const group = race.cars.slice(0, n)
        const baseline = read(0, 0, group)
        const changed = read([0, 2, 2], 0, group)
        mixed = delta(baseline, changed, 0, 0, 1 / n, 1)
      }
      const contrast = { vhs, mirror, road, gauge, low, hood, cab, tape, cinema, mixed, reduced }
      if (
        vhs > 0.0001 ||
        tape > 0.0001 ||
        mirror < 0.006 ||
        road > 0.002 ||
        gauge < 0.015 ||
        Math.min(low, hood, cab) < 0.25 ||
        (reduced ? cinema > 0.0001 : cinema < 0.25) ||
        (mixed || 0) > 0.0001
      )
        throw Error('Camera regression ' + JSON.stringify(contrast))

      const times = []
      if (perf) {
        const next = () => new Promise((r) => requestAnimationFrame(r))
        const views = race.cars.slice(0, n)
        let stamp = await next()
        for (let j = -22; j < perf; j++) {
          set(1777 + j * 1.24)
          draw(views, 0, 0, mode)
          const now = await next()
          if (j >= 0) times.push(now - stamp)
          stamp = now
        }
      }
      const fps = times.length ? Math.round((times.length * 1e4) / times.reduce((a, b) => a + b)) / 10 : undefined
      times.sort((a, b) => a - b)
      const p95 = times.length ? +times[Math.floor(0.95 * times.length)].toFixed(2) : undefined
      const memory = { ...window.measure.info.memory }
      view.dispose()
      return { results, contrast, perf: times.length, fps, p95, memory }
    },
    {
      w,
      h,
      n,
      only,
      perf,
      hero: +(process.env.HERO || 0),
      mode: +(process.env.MODE || 0),
      lang: process.env.LANG_GAME || 'ru',
      hud: !!process.env.HUD,
    }
  )
  assert.deepEqual(errors, [])
  if (!process.env.HUD && ['approach', 'sprint'].every((s) => result.results.some((x) => x.name === s))) {
    const a = await readFile(dir + '/approach.jpg'),
      b = await readFile(dir + '/sprint.jpg')
    assert.equal(a.equals(b), !!process.env.REDUCED, 'Only change framing during a sprint when motion is enabled')
  }
  await writeFile(dir + '/data.json', JSON.stringify(result, null, 2))
  console.log(result)
} finally {
  await browser?.close()
  await v.close()
}
