// Exercise the real Canvas2D view at fixed game ticks, including solo
// recordings, overlapping crews, failure/success and missing atlases.
// SAVE_DIR=.work/paint node scripts/dead-air-shoot-paint.mjs
import assert from 'node:assert/strict'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import path from 'node:path'
import { createServer } from 'vite'
import { chromium, webkit } from 'playwright-core'
import { pilots } from './dead-air-shoot.mjs'

const save = process.env.SAVE_DIR
const reduced = !!process.env.REDUCED
const mobile = !!process.env.PHONE
const lost = !!process.env.COLD
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: save?.startsWith('.work/') ? '.work/vite-skyline' : 'tmp/vite-skyline',
  server: {
    host: '127.0.0.1',
    port: 0,
    open: false,
    hmr: false,
    watch: null,
    ws: false,
  },
  optimizeDeps: { noDiscovery: true },
  plugins: [
    {
      name: 'shoot-light-test',
      enforce: 'pre',
      transform(code, id) {
        // Use the same game script for the CPU and rendered runs. Vite's
        // SSR build normally adds studio directions to the result dialogue.
        if (id.endsWith('/voices/recording.ts')) return 'export const forRecording = false'
        if (id.endsWith('/shoot.ts'))
          return code.replace(
            'return game',
            'game.view=()=>({crew,drones,relay,gates,pulses,rays,pods,phase,escort,echoes}); return game'
          )
      },
    },
  ],
})
let browser
try {
  await server.listen()
  const { shoot } = await server.ssrLoadModule('/src/dead-air/shoot.ts')
  // Match the CPU readback surface on the offscreen atlases as well.
  // Chromium can otherwise switch rasterizers between identical draws,
  // changing a handful of antialiased pixels. Keep the strict hash below.
  browser = process.env.WEBKIT
    ? await webkit.launch()
    : await chromium.launch({ channel: 'chrome', args: process.env.GPU ? [] : ['--disable-accelerated-2d-canvas'] })
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 720 },
    hasTouch: mobile,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !lost) errors.push(m.text())
  })
  page.on('pageerror', (m) => errors.push(String(m)))
  await page.route('**/crossing', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><body style="margin:0;background:#100829"><canvas id="surface" width="640" height="360" style="image-rendering:pixelated;width:100%;height:auto"></canvas></body>',
    })
  )
  if (lost) await page.route('**/*.webp*', (route) => route.abort())
  await page.goto(server.resolvedUrls.local[0] + 'crossing')
  for (const range of ['latin', 'cyrillic']) {
    const source = new URL(
      './files/ibm-plex-mono-' + range + '-600-normal.woff2',
      import.meta.resolve('@fontsource/ibm-plex-mono/latin-600.css')
    )
    const data = (await readFile(source)).toString('base64')
    await page.addStyleTag({
      content:
        '@font-face{font-family:"IBM Plex Mono";font-weight:600;src:url(data:font/woff2;base64,' +
        data +
        ') format("woff2")}',
    })
  }
  await page.evaluate(async () => {
    await document.fonts.load('bold 14px "IBM Plex Mono"', 'A Г')
  })
  if (save) {
    await mkdir(save, { recursive: true })
    if (mobile)
      await page.exposeFunction('mobileFrame', async (id) =>
        page
          .locator('#surface')
          .screenshot({ path: path.join(save, id + '-mobile.png') })
          .then(() => undefined)
      )
    await page.exposeFunction('save', async (id, data) =>
      writeFile(path.join(save, id + '.png'), Buffer.from(data.split(',')[1], 'base64'))
    )
  }
  // Verify that the painted lock and its breakaway variant agree with
  // geometry, independent of which rescue the pilots manage to reach.
  const tests = await page.evaluate(async () => {
    const { lock, shutter } = await import('/src/dead-air/shoot-art-lock.ts')
    const { uplink } = await import('/src/dead-air/shoot-art-uplink.ts')
    const { barge } = await import('/src/dead-air/shoot-support-art.ts')
    const { bossRig, railScene } = await import('/src/dead-air/shoot-detail.ts')
    const { Aftermath, collapse } = await import('/src/dead-air/shoot-fall.ts')
    const { ReturnSignal } = await import('/src/dead-air/shoot-return.ts')
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    c.canvas.width = 640
    c.canvas.height = 360
    const reset = () => c.clearRect(0, 0, 640, 360)
    const alpha = (x, y) => c.getImageData(x, y, 1, 1).data[3]
    for (const slot of [24, 27, 32]) {
      reset()
      lock(c, { x: 211, y: 180, branch: 426, slot, half: 55 }, 171, false)
      for (const [x, r] of [
        [211, 55],
        [426, slot],
      ]) {
        for (const s of [-1, 1]) {
          if (alpha(x + s * (r + 19), 180) < 220 || alpha(x + s * (r - 18), 186) > 85)
            throw Error('Lock edge lost at ' + [x, r, s])
        }
      }
    }
    reset()
    const door = { x: 248, y: 224, high: true, plug: 248 }
    shutter(c, door, 40, false)
    if (!alpha(248, 179)) throw Error('Missing live shutter')
    reset()
    shutter(c, { ...door, broken: 10 }, 40, false)
    if (alpha(248, 179) || alpha(248, 240)) throw Error('Solid debris after charge')
    const pixel = (x, y) => c.getImageData(x, y, 1, 1).data
    for (const kind of ['med', 'jet']) {
      reset()
      barge(c, { x: 274, y: 148, kind, cell: 1 }, 0)
      const badge = pixel(274, 160)
      reset()
      barge(c, { x: 274, y: 148, kind, cell: 0 }, 0)
      if (Math.abs(badge[0] - pixel(274, 160)[0]) < 50) throw Error('Missing shared guard on ' + kind)
      const pontoon = alpha(298, 151) > 200
      if (pontoon !== (kind === 'jet')) throw Error('Lost cargo silhouette')
    }
    const origin = { x: 320, y: 180, age: 0, hit: 0 }
    for (const vertical of [true, false]) {
      reset()
      bossRig(c, origin, vertical, 0, true, undefined, false, true)
      const shut = pixel(320, 180)
      const keel = alpha(320, 217) > 200
      if (shut[0] > 150 || shut[1] < 200 || keel !== vertical) throw Error('Shielded receiver or keel missing')
      reset()
      bossRig(c, origin, vertical, 0, false, undefined, false, true)
      if (pixel(320, 180)[0] < 200) throw Error('Receiver did not open')
      const shot = c.getImageData(195, 104, 250, 132).data
      for (const reduced of [false, true]) {
        reset()
        bossRig(c, { ...origin, age: 17 }, vertical, 0, false, undefined, false, reduced)
        const frame = c.getImageData(195, 104, 250, 132).data
        if (frame.some((v, i) => v !== shot[i]) === reduced) throw Error('Jammer motion setting ignored')
      }
    }
    // Real aim locks to one fan. The moving hull must not cover the warning.
    for (const x of [270, 370]) {
      const side = x < 320 ? 58 : -58
      const d = { ...origin, x }
      const signal = new ReturnSignal(1)
      signal.aim(d, { x: x + side, y: 270 }, true, 2, false)
      signal.sight.age = 24
      reset()
      bossRig(c, d, true, 2, false, signal.sight, false, true)
      if (pixel(x + side, 180)[1] < 220 || pixel(x + side, 211)[1] < 220 || pixel(x - side, 180)[1] > 180)
        throw Error('Wrong fan or hidden wind-up on ' + side)
    }
    // An unserved middle stop cannot inherit the final rescue. Check
    // only visible signs, including the travelling train near its seam.
    const ending = new Aftermath(origin, { won: true }, false)
    const e = { time: 2339, returned: 5, crew: [], saved: ['med', 'jet'], vertical: true }
    ending.age = 70
    if (ending.lit(e).doors.some(Boolean)) throw Error('Door opened before impact settled')
    ending.age = collapse
    const seen = []
    const draw = c.fillText.bind(c)
    c.fillText = (s, x, y) => {
      const u = c.getTransform().e + x
      if (u >= 12 && u < 628 && ['07', 'M', '✦'].includes(s)) seen.push(s)
      draw(s, x, y)
    }
    for (const vertical of [true, false]) {
      e.vertical = vertical
      reset()
      seen.length = 0
      if (vertical) ending.draw(c, e, 0, null, e.time, () => {})
      else railScene(c, e.time + collapse - 6, ending.lit(e))
      if (seen.sort().join('') !== '07✦') throw Error('Wrong rescued passengers: ' + seen)
    }
    c.fillText = draw
    for (let id = 0; id < 3; id++) {
      reset()
      uplink(c, [{ burst: 0 }], id, 20, false)
      if (!alpha(36, 146) || c.getImageData(127, 0, 513, 360).data.some(Boolean))
        throw Error('Portrait in playable lane')
      reset()
      uplink(c, [{ burst: 29 }], id, 2471, false)
      if (alpha(36, 146)) throw Error('Portrait over boss')
    }
    return true
  })
  assert.ok(tests)
  const stamps = (
    process.env.TICKS ||
    '1 60 124 185 260 316 408 535 669 802 941 1080 1238 1460 1623 1793 1935 2035 2190 2407 2752 3025'
  )
    .split(' ')
    .map(Number)
  const rows = []
  for (const mode of (process.env.MODES || 'run fly').split(' '))
    for (const count of (process.env.COUNT || '1 2 3').split(' ').map(Number)) {
      const lang = ['ru', 'de', 'en'][count - 1]
      const setup = { count, hero: +process.env.HERO || 0, power: 0, level: 0, seed: 899, convoy: true }
      const game = shoot(mode, { ...setup, fx() {} })
      const masks = []
      let input = 0
      for (let i = 0; !game.result && i < 6400; i++) {
        if (i % 4 === 0) input = pilots[mode](game.view(), i)
        const second =
          mode === 'run' ? 16 | (i % 153 === 2 ? 32 : 0) : 16 | (i % 154 < 74 ? 2 : 1) | (i % 361 === 0 ? 32 : 0)
        const third = mode === 'run' ? 16 | (i % 97 > 66 ? 8 : 0) : 16 | (i % 127 < 74 ? 1 : 2)
        const mask = [input, second, third].slice(0, count)
        game.tick(mask)
        masks.push(mask)
      }
      assert.ok(game.result)
      const result = await page.evaluate(
        async ({ mode, setup, masks, lang, stamps, lost }) => {
          const { shoot } = await import('/src/dead-air/shoot.ts')
          const canvas = document.getElementById('surface')
          const c = canvas.getContext('2d', { willReadFrequently: true })
          const shots = [],
            times = []
          function hash() {
            const data = c.getImageData(0, 0, 640, 360).data
            let n = 1
            for (let i = 0; i < data.length; i += 7) n = (Math.imul(n, 31) + data[i]) >>> 0
            return n
          }
          const game = shoot(mode, { ...setup, fx() {} })
          game.draw(c, lang)
          if (!lost) {
            const { atlas } = await import('/src/dead-air/street-sprites.ts')
            const pilot = (setup.hero + setup.count - 1) % 3
            const pose = atlas([pilot])
            const paths = [
              'art/' + (mode === 'fly' ? 'canal' : 'rail'),
              ...['actors/rig-0', 'actors/rig-1', 'actors/rig-2'],
            ]
            await Promise.all(
              paths.map(async (path) => {
                const i = new Image()
                i.src = '/dead-air/' + path + '.webp' + (path.startsWith('actors') ? '?cast=12' : '')
                await i.decode()
              })
            )
            // The warm run should exercise the baked pilot, never silently
            // accept the smaller procedural stand-in used by COLD.
            const samples = new Set()
            for (const [action, t] of [
              ['portrait', 0],
              ['run', 0],
              ['run', 8],
            ]) {
              const frame = pose(pilot, action, t)
              if (frame.width !== 336 || frame.height !== 224) throw Error('Cold pilot rig ' + pilot)
              c.reset()
              c.drawImage(frame, 0, 0)
              samples.add(hash())
            }
            if (samples.size !== 3) throw Error('Missing portrait or frozen run on rig ' + pilot)
          }
          const targets = new Set(stamps)
          if (window.mobileFrame) targets.add(620)
          for (let d of [112, 88, 55, 18, 0]) targets.add(masks.length - d)
          for (let i = 0; i < masks.length; i++) {
            game.tick(masks[i])
            const tick = i + 1
            if (!targets.has(tick) && (tick % 23 !== 0 || tick > 2450)) continue
            // Compare two independent frames. Reusing the previous backing
            // store can change a few anti-aliased edges during a long
            // Chromium run even when the draw commands are identical.
            if (targets.has(tick)) c.reset()
            const base = c.getTransform()
            const before = performance.now()
            game.draw(c, lang)
            times.push(performance.now() - before)
            if (
              String(c.getTransform()) !== String(base) ||
              c.globalAlpha !== 1 ||
              c.globalCompositeOperation !== 'source-over'
            )
              throw Error('Escaped context at ' + tick)
            if (!targets.has(tick)) continue
            const key = hash()
            c.reset()
            game.draw(c, lang)
            if (hash() !== key) throw Error('Renderer advanced on a second draw at ' + mode + ' ' + tick)
            const id = mode + setup.count + '-' + String(tick).padStart(4, '0')
            if (window.mobileFrame && (tick === 620 || tick === 2035 || tick === masks.length))
              await window.mobileFrame(id)
            if (window.save) await window.save(id, canvas.toDataURL())
            shots.push(key)
          }
          times.sort((a, b) => a - b)
          return {
            outcome: game.result,
            unique: new Set(shots).size,
            p50: times[Math.floor(times.length * 0.5)],
            p95: times[Math.floor(times.length * 0.95)],
          }
        },
        { mode, setup, masks, lang, stamps, lost }
      )
      assert.equal(JSON.stringify(game.result), JSON.stringify(result.outcome), 'view affects gameplay')
      assert.ok(result.unique >= Math.min(7, stamps.length))
      if (mobile && save)
        await page.locator('#surface').screenshot({ path: path.join(save, mode + count + '-screen.png') })
      rows.push({
        mode,
        count,
        lang,
        frames: masks.length,
        won: !!game.result.won,
        shots: result.unique,
        median: result.p50.toFixed(2),
        p95: result.p95.toFixed(2),
      })
    }
  assert.deepEqual(errors, [])
  console.table(rows)
  if (save) await writeFile(path.join(save, 'report.json'), JSON.stringify(rows, null, 2))
} finally {
  await browser?.close()
  await server.close()
}
