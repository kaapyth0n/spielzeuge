// Stable checkpoints for visual and draw-call comparison. Input and timing remain in the simulation.
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
const tmp = process.env.OUT || 'tmp/dead-air/weather'
await mkdir(tmp, { recursive: true })
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: tmp + '/vite',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null, ws: false },
  plugins: [
    {
      name: 'viaduct-stats',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/race-view.ts')) return
        return code.replace(
          'const scene = new T.Scene()',
          'window.stats=renderer.info;renderer.info.autoReset=false;const scene = new T.Scene()'
        )
      },
    },
  ],
})
let browser
try {
  await server.listen()
  const launch = process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : existsSync(chromium.executablePath())
    ? {}
    : { channel: 'chrome' }
  browser = await chromium.launch(launch)
  const page = await browser.newPage({ reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.route('**/__bake', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><link rel="icon" href="data:,">' })
  )
  await page.goto(new URL('/__bake', server.resolvedUrls.local[0]).href)
  await page.exposeFunction(
    'save',
    async (file, data) => await writeFile(tmp + '/' + file + '.jpg', Buffer.from(data.split(',')[1], 'base64'))
  )
  const reports = []
  for (const n of (process.env.N || '1 3').split(' ').map(Number)) {
    await page.setViewportSize({ width: process.env.MOBILE ? 667 : 1280, height: process.env.MOBILE ? 375 : 720 })
    const data = await page.evaluate(
      async ({ n, only, bench, seed, relay, mobile }) => {
        const { races } = await import('/src/dead-air/races.ts')
        const { createRaceView } = await import('/src/dead-air/race-view.ts')
        const { midnight, rainfall } = await import('/src/dead-air/viaduct-course.ts')
        for (const [s, dark, rain] of [
          [0, 0, 0],
          [900, 0, 0],
          [1190, 1, 0],
          [1777, 1, 1],
          [2420, 1, 0],
          [2720, 0, 0],
        ]) {
          if (midnight(s) !== dark || rainfall(s) !== rain) throw Error('Incorrect light or weather at ' + s)
        }
        for (let i = 1; i < 3680; i++) {
          for (const at of [midnight, rainfall])
            if (!(at(i) >= 0 && at(i) <= 1 && Math.abs(at(i) - at(i - 1)) < 0.055))
              throw Error('Weather discontinuity at ' + i)
        }
        const start = performance.now()
        const sim = races('drive', { count: n, seed, hero: 0, power: 0, level: 0, team: relay, fx: () => {} })
        const { race } = sim
        const { cars, finish } = race
        // Exercise context refusal and the software view in all three languages.
        const native = HTMLCanvasElement.prototype.getContext
        try {
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return type === 'webgl2' ? null : native.call(this, type, ...args)
          }
          if (createRaceView(race, false)) throw Error('Expected the software path')
          const flat = document.createElement('canvas')
          flat.width = 640
          flat.height = 360
          const ctx = flat.getContext('2d')
          for (const lang of ['ru', 'de', 'en']) {
            ctx.clearRect(0, 0, 640, 360)
            sim.draw(ctx, lang)
            if (!ctx.getImageData(320, 180, 1, 1).data[3]) throw Error('Empty fallback ' + lang)
          }
        } finally {
          HTMLCanvasElement.prototype.getContext = native
        }
        const view = createRaceView(race, false)
        if (!view) throw Error('Missing WebGL renderer')
        const init = Math.round(performance.now() - start)
        const canvas = document.createElement('canvas')
        canvas.width = innerWidth
        canvas.height = innerHeight
        const c = canvas.getContext('2d')
        const picks =
          n === 1
            ? [
                ['pumps', 906],
                ['drain', 983, 0, 0, 2],
                ['fish', 2434],
                ['blues', 2557],
                ['aqua', 2419, 0, 0, 2],
                ['cargo', 1307],
                ['ferry', 1370],
                ['sluice', 1450],
                ['moon', 1698],
                ['train', 1980],
                ['dolphin', 2540],
                ['cloud', 2778],
                ['low', 157, 0, 0, 1],
                ['cab', 0, 0, 0, 2],
                ['water', 61, 0, 0, 2],
                ['glass', 2018, 0, 0, 2],
                ['hood', 1484, 0, 0, 3],
                ['grid', 0, 125],
                ['start', 0],
                ['charge', 65],
                ['recover', 116],
                ['delta', 265],
                ['coast', 533],
                ['pink', 1040],
                ['city', 1220],
                ['fork', 1495],
                ['neon', 1814],
                ['rain', 2018],
                ['tele', 1945],
                ['flare', finish - 2],
                ['away', finish + 59],
                ['fly', finish + 2, 0, 0, 0, 3],
                ['side', finish + 18, 0, 0, 0, 33],
                ['launch', finish + 43, 0, 0, 0, 72],
                ['won', finish + 63, 0, 0, 0, 138],
                ['dive', 2288],
                ['tube', 2499],
                ['dawn', 2708],
                ['sea', 2894],
                ['arches', 3220],
                ['finish', finish - 80],
                ['stripe', finish - 15],
                ['reverse', 1820, 0, 3],
              ]
            : [
                ['drivers', 1870, 0, 0, 2],
                ['split', 80],
                ['storm', 1836],
                ['mixed', 254, true],
              ]
        if (relay && n > 1) picks.push(['handoff', 4140], ['convoy', finish - 41], ['marina', 3902])
        const views = cars.slice(0, n)
        const gl = view.canvas.getContext('webgl2')
        const pose = () => JSON.stringify(cars.map((p) => [p.id, p.s, p.x, p.v, p.vx, p.flight, p.pitch, p.hit]))
        function draw(s, countdown, shot = 0, mode = 0, age) {
          race.t = Math.round(s * 0.94 + 74)
          for (const [i, p] of cars.entries()) {
            const gap = [0, 24, 12, 43, 65, 84][i] ?? i * 14
            p.s = s + gap + (countdown === true ? [0, 1650, 2650, 0, 0, 0][i] : 0)
            p.arrived = age ? race.t - age : undefined
            p.v = s ? 1.09 : 0.42
            p.x = [0, -0.52, 0.62, -0.13, 0.19, -0.61][i] ?? 0.22
          }
          const old = bench ? null : pose()
          window.stats.reset()
          if (!view.draw(c, views, countdown === true ? 0 : countdown || 0, undefined, shot, mode))
            throw Error('Missing frame')
          if (!bench && old !== pose()) throw Error('View changed the simulation at ' + s)
          return [window.stats.render.calls, window.stats.render.triangles]
        }
        const shots = {}
        const image = new Image()
        image.src = '/dead-air/art/crew.webp'
        await image.decode().catch(() => {})
        await new Promise((resolve) => requestAnimationFrame(resolve))
        for (const [name, s, t, shot, mode, age] of picks) {
          if (only && !only.includes(name)) continue
          shots[name] = draw(s, t, shot, mode, age)
          if (gl.getError() !== gl.NO_ERROR) throw Error('WebGL error in ' + name)
          const pixels = c.getImageData(0, 0, canvas.width, canvas.height).data
          for (let i = 0; i < n; i++) {
            let dark = 255,
              bright = 0
            for (let y = 9; y < canvas.height; y += 11)
              for (let x = Math.floor((i * canvas.width) / n) + 1; x < ((i + 1) * canvas.width) / n; x += 11) {
                const r = (y * canvas.width + x) * 4
                const luma = (pixels[r] + pixels[r + 1] + pixels[r + 2]) / 3
                bright = Math.max(bright, luma)
                dark = Math.min(dark, luma)
              }
            if (bright - dark < 83) throw Error('Blank frame ' + name + ' view ' + i)
          }
          await window.save(name, canvas.toDataURL('image/jpeg', 0.965))
        }
        const samples = []
        const next = () => new Promise(requestAnimationFrame)
        if (bench)
          for (let i = -20; i < 86; i++) {
            const a = await next()
            const before = performance.now()
            draw(1780 + i, 0, 0, bench === 'cab' ? 2 : 0)
            const cpu = performance.now() - before
            if (i >= 0) samples.push([a, cpu])
          }
        const cpu = samples.map((p) => p[1]).sort((a, b) => a - b)
        const fps = samples.length
          ? Math.round(((samples.length - 1) * 1000) / (samples.at(-1)[0] - samples[0][0]))
          : null
        const result = {
          n,
          mobile,
          init,
          shots,
          memory: { ...window.stats.memory },
          fps,
          median: cpu[43],
          p95: cpu[82],
        }
        view.dispose()
        return result
      },
      {
        n,
        only: process.env.ONLY?.split(' '),
        bench: process.env.BENCH || '',
        mobile: !!process.env.MOBILE,
        seed: Number(process.env.SEED || 42),
        relay: !!process.env.RELAY,
      }
    )
    reports.push(data)
    console.log(data)
  }
  if (errors.length) throw Error(errors.join('\n'))
  await writeFile(tmp + '/summary.json', JSON.stringify(reports, null, 2))
} finally {
  await browser?.close()
  await server.close()
}
