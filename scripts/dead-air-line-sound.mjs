import { chromium, webkit } from 'playwright-core'
import { existsSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const app = await createServer({
  optimizeDeps: { noDiscovery: true },
  cacheDir: 'tmp/vite-line',
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
})
await app.listen()
const wk = process.env.ENGINE === 'webkit'
const b = wk
  ? await webkit.launch()
  : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
try {
  const p = await b.newPage()
  await p.goto(new URL('/dead-air/', app.resolvedUrls.local[0]).href)
  const result = await p.evaluate(async (take) => {
    const { streetLines, impulse } = await import('/src/dead-air/line-foley.ts')
    const { fieldObjects, readRadioSave } = await import('/src/dead-air/port-probe-state.ts')
    const { signalStep } = await import('/src/dead-air/port-probe-pulse.ts')
    const rate = 48000,
      duration = 34
    const ctx = new OfflineAudioContext(2, rate * duration, rate)
    const out = ctx.createGain()
    out.connect(ctx.destination)
    const g = { speed: 0, p: { radio: readRadioSave(null), clock: 0, bearing: 0, job: -1, escort: -1, x: 0, z: 0 } }
    const hit = []
    for (let id = 0; id < 4; id++) {
      const o = fieldObjects[id]
      g.p.x = o.x + (id % 2 ? 7 : -7)
      g.p.z = o.z
      const phrase = streetLines(out)
      for (let i = 0; i < 6 * 60; i++) {
        const t = i / 60
        g.p.clock = t
        phrase(g, 6 * id + t, false)
        if (i && signalStep(id, g.p.radio, t) >= 0.3 && signalStep(id, g.p.radio, t - 1 / 60) < 0.3) hit.push([id, t])
      }
      for (const mute of ['closed', 'quiet', 'radio']) {
        const silent = streetLines(out)
        g.p.radio = readRadioSave(
          mute === 'closed' ? { bus: 1, relay: 1, vera: 2, muted: true } : { on: mute === 'radio' }
        )
        for (let i = 0; i < 6 * 60; i++) {
          g.p.clock = i / 60
          silent(g, 24 + i / 60, mute === 'quiet')
        }
      }
      g.p.radio = readRadioSave(null)
    }
    for (const [i, t] of [0.5, 0.89, 1.29].entries()) {
      impulse(out, 'chip', 30 + t, 0.35, 0.129, 1 - i * 0.012)
      impulse(out, 'ceramic', 30 + t + 0.009, 0.44, 0.066, 0.991)
    }
    const audio = await ctx.startRendering()
    const channels = [audio.getChannelData(0), audio.getChannelData(1)]
    const levels = (a, b) =>
      channels.map((x) => {
        const v = x.subarray(Math.round(a * rate), Math.round(b * rate))
        const [sum, peak] = v.reduce(([s, p], n) => [s + n * n, Math.max(p, Math.abs(n))], [0, 0])
        return [
          Math.round(10 * Math.log10(sum / v.length + 1e-14) * 10) / 10,
          Math.round(20 * Math.log10(peak + 1e-7) * 10) / 10,
        ]
      })
    const data = Array.from({ length: 5 }, (_, i) => levels(i * 6, (i + 1) * 6))
    const pulses = hit.map(([id, t]) => [id, t, levels(6 * id + t, 6 * id + t + 0.125).map((x) => x[1])])
    if (take) {
      const arr = new Float32Array(rate * duration * 2)
      for (let i = 0; i < arr.length; i++) arr[i] = channels[i % 2][i >> 1]
      window.bytes = new Uint8Array(arr.buffer)
    }
    return { data, pulses, tea: levels(30, 34) }
  }, !!process.env.LINE_F32)
  console.log(JSON.stringify(result))
  const { data, pulses, tea } = result
  // The initial partial phrase is deliberately inaudible. The player
  // arrives on the previous cycle's last tap.
  const partial = pulses.shift()
  assert(partial[0] === 0 && partial[1] < 0.3 && partial[2].every((v) => v === -140))
  assert.deepEqual(
    pulses.map((x) => x[0]),
    [0, 0, 0, 1, 1, 1, 2, 2, 3, 3]
  )
  for (let i = 0; i < 4; i++) {
    const [l, r] = data[i]
    assert((i % 2 === 0 ? r[0] - l[0] : l[0] - r[0]) > 5)
    assert(Math.max(l[1], r[1]) < -8 && Math.max(l[1], r[1]) > -38)
  }
  assert(data[4].every((x) => x[1] === -140))
  assert(tea[1][1] > -28)
  for (const [i, t, peak] of pulses) assert(Math.max(...peak) > -42, JSON.stringify({ i, t, peak }))
  if (process.env.LINE_F32) {
    const len = await p.evaluate(() => window.bytes.length)
    const arr = []
    for (let i = 0; i < len; i += 600000) {
      const s = await p.evaluate((i) => {
        let s = ''
        for (let j = i; j < Math.min(i + 600000, window.bytes.length); j += 20000)
          s += String.fromCharCode(...window.bytes.subarray(j, j + 20000))
        return btoa(s)
      }, i)
      arr.push(Buffer.from(s, 'base64'))
    }
    writeFileSync(process.env.LINE_F32, Buffer.concat(arr))
  }
} finally {
  await b.close()
  await app.close()
}
