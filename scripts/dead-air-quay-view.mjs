import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { quayPilot } from './dead-air-quay.mjs'

const out = process.env.SAVE_DIR
if (out) await mkdir(out, { recursive: true })
const app = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { host: '127.0.0.1', open: false, watch: null, hmr: false },
  plugins: [
    {
      name: 'quay-screen',
      configureServer(dev) {
        dev.middlewares.use('/__quay', (_, res) => {
          res.setHeader('content-type', 'text/html')
          res.end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">')
        })
      },
    },
  ],
})
await app.listen()
const { Tide, fresh } = await app.ssrLoadModule('/src/dead-air/tide.ts')
const { packs } = await app.ssrLoadModule('/src/dead-air/quay.ts')
const crew = { hero: 1, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }
function record(pack, loss = false) {
  const pilot = quayPilot()
  const start = {
    x: packs[pack].x,
    z: packs[pack].z + (pack === 2 ? 3 : pack === 3 ? 0 : -3),
    victory: (1 << pack) - 1,
    clock: pack === 3 ? 59 : 22,
  }
  const g = new Tide(Object.assign(fresh(), start), structuredClone(crew), () => {})
  const tape = []
  for (let n = 0; n < 10000 && !g.battle.outcome; n++) {
    const i = loss ? { x: 0, z: 0, sprint: false, attack: n === 0 } : pilot(g)
    tape.push(i)
    if (i.pulse) g.pulse()
    g.tick(1 / 60, i)
  }
  assert.equal(g.battle.outcome?.kind, loss ? 'fail' : 'win')
  return { start, tape, loss, pack }
}
const dock = record(3),
  market = record(0),
  defeat = record(3, true)
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
try {
  for (const [lang, w, h, quiet, flat] of [
    ['ru', 1440, 810, false, false],
    ['de', 390, 844, true, false],
    ['en', 844, 390, true, true],
  ]) {
    const page = await browser.newPage({
      viewport: { width: w, height: h },
      reducedMotion: quiet ? 'reduce' : 'no-preference',
      hasTouch: lang !== 'ru',
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.route('**/*', (r) => (new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort()))
    await page.goto(app.resolvedUrls.local[0] + '__quay')
    await page.exposeFunction(
      'save',
      async (name, data) => out && writeFile(out + '/' + lang + '-' + name + '.jpg', Buffer.from(data, 'base64'))
    )
    const stats = await page.evaluate(
      async ({ lang, w, h, quiet, flat, crew, dock, market, defeat, snap }) => {
        localStorage.setItem('spielzeuge.lang', lang)
        localStorage.setItem('dead-air.mute', quiet ? '1' : '0')
        const { Tide, fresh } = await import('/src/dead-air/tide.ts')
        const { createView } = await import('/src/dead-air/port-view.ts')
        const { autoLook } = await import('/src/dead-air/port-strike.ts')
        const { glass } = await import('/src/dead-air/port-hud.ts')
        const { endMix } = await import('/src/dead-air/port-impact.ts')
        const ui = await import('/src/dead-air/ui.ts')
        const fx = [],
          ducks = [],
          text = []
        ui.sound.fx = (id) => fx.push(id)
        ui.sound.duck = (s) => ducks.push(s)
        const canvas = () => Object.assign(document.createElement('canvas'), { width: w, height: h })
        const dest = canvas(),
          ctx = dest.getContext('2d')
        const hud = canvas(),
          cg = hud.getContext('2d'),
          web = canvas()
        const print = cg.fillText.bind(cg)
        cg.fillText = (label, ...args) => {
          if (label.length > 10 && !text.includes(label)) text.push(label)
          print(label, ...args)
        }
        const view = flat ? undefined : createView(web)
        if (!view && !flat) throw Error('Missing local WebGL')
        const still = { x: 0, z: 0, sprint: false }
        const run = (g, input) => {
          autoLook(g, 1 / 60)
          if (input.pulse) g.pulse()
          const a = g.p.bearing
          g.tick(1 / 60, {
            ...input,
            x: input.x * Math.cos(a) + input.z * Math.sin(a),
            z: input.z * Math.cos(a) - input.x * Math.sin(a),
          })
          endMix(g, ui.fx, ui.duck)
        }
        function draw(g, frame) {
          view?.draw(g, 0, w, h)
          if (frame) {
            glass(cg, g, view, w, h)
            if (view) ctx.drawImage(web, 0, 0, w, h)
            ctx.drawImage(hud, 0, 0)
            if (snap) return save(frame, dest.toDataURL('image/jpeg', 0.952).split(',')[1])
          }
        }
        const marketAngles = []
        if (view) {
          for (const z of [51, 51.9]) {
            const p = Object.assign(fresh(), { x: -14, z, yaw: Math.PI, bearing: 0, clock: 22 })
            const g = new Tide(p, structuredClone(crew), () => {})
            let off = 0,
              head = 0,
              middle = 0
            for (let i = 0; i < 120; i++) {
              run(g, { ...still, heavy: i >= 5 && i <= 35 })
              await draw(g, [7, 25, 48, 75, 108].includes(i) ? 'wall-' + z + '-' + i : '')
              if (!i) continue
              if (!view.project(p, g.leap.y)) off++
              if (!view.project(p, g.leap.y + 1)) middle++
              if (!view.project(p, g.leap.y + 1.86)) head++
            }
            marketAngles.push({ z, off, middle, head })
          }
        }
        const finish = []
        for (const trial of [market, dock, defeat]) {
          const { start, tape, loss, pack } = trial
          const p = Object.assign(fresh(), start)
          const g = new Tide(p, structuredClone(crew), () => {})
          const label = loss ? 'rescue' : pack === 3 ? 'dock' : 'market'
          const points = loss
            ? [-1, 20, 43, 70, 72, 93, 110]
            : pack === 3
              ? [-1, 0, 21, 66, 100, 124, 153, 181, 198, 222, 256, 273]
              : [-1, 0, 12, 24, 46, 71, 98, 118, 154]
          let hidden = 0,
            head = 0,
            ticks = 0,
            state
          const onset = tape.length - 1
          for (let n = 0; n <= onset + points.at(-1); n++) {
            const d = n - onset
            run(g, tape[n] ?? still)
            if (!d) state = g.battle.outcome?.kind
            if (d < -60) continue
            await draw(g, points.includes(d) ? label + '-' + d : '')
            if (d >= 0 && g.battle.outcome && !loss && view) {
              ticks++
              if (!view.project(p, g.leap.y)) hidden++
              if (pack === 3 && d >= 53 && !view.project({ x: -22, z: 0 }, 17.38)) head++
            }
          }
          finish.push({ label, hidden, head, ticks, state })
        }
        view?.dispose()
        const levels = []
        if (!quiet) {
          const ctx = new OfflineAudioContext(2, 48000, 48000)
          for (const id of ['knockout', 'slag', 'rupture', 'reactor', 'splash']) {
            const file = await fetch('/dead-air/foley/' + id + '.mp3')
            if (!file.ok) throw Error('Missing local cue ' + id)
            const track = await ctx.decodeAudioData(await file.arrayBuffer())
            const rms = track.getChannelData(0).reduce((s, x) => s + x * x, 0) / track.length
            if (!Number.isFinite(rms) || rms < 0.000001) throw Error('Empty cue ' + id)
            levels.push([id, Math.round(10 * Math.log10(rms))])
          }
        }
        return { lang: ui.lang, marketAngles, finish, fx, ducks, levels, text }
      },
      { lang, w, h, quiet, flat, crew, dock, market, defeat, snap: !!out }
    )
    console.log(JSON.stringify(stats))
    assert.equal(stats.lang, lang)
    assert.deepEqual(errors, [])
    assert.deepEqual(
      stats.fx,
      quiet ? [] : ['knockout', 'slag', 'knockout', 'rupture', 'reactor', 'splash', 'knockout']
    )
    assert.deepEqual(stats.ducks, quiet ? [] : [1.56, 1.17])
    for (const entry of stats.marketAngles) assert.equal(entry.off + entry.middle + entry.head, 0)
    for (const entry of stats.finish) {
      assert.equal(entry.state, entry.label === 'rescue' ? 'fail' : 'win')
      assert.equal(entry.hidden + entry.head, 0)
    }
    assert.ok(stats.text.some((t) => t.includes({ ru: 'МОСТА', de: 'BRÜCKEN', en: 'BRIDGES' }[lang])))
    assert.ok(stats.text.some((t) => t.includes({ ru: 'ПОТЕРЯН', de: 'VERLOREN', en: 'LOST' }[lang])))
    await page.close()
  }
} finally {
  await browser.close()
  await app.close()
}
