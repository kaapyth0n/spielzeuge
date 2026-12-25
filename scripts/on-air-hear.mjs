// Records the effects of ON AIR exactly as the game makes them.
//
//   node scripts/on-air-hear.mjs <folder> [effect …]
//
// The real sound.ts runs in a browser, only its AudioContext is an offline one,
// so nothing is played aloud and a second of sound takes a few milliseconds.
// `motor-<speed>` and `motor-boost` are the motorcycle, `drive` is 14 seconds of
// speeding up, boosting and slowing down, `air-<place>` is the background of a
// scene. Prints the loudest 0.4 seconds and the peak of every file: that is how
// two effects are compared.
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [folder, ...wanted] = process.argv.slice(2)
if (!folder) throw new Error('Where to? node scripts/on-air-hear.mjs <folder> [effect …]')
const all =
  'boost choke dodge perfect hurt kill ram clank tell strike shot full solo soloEnd note smash jump land mine wave down back touch phase jam clear select move back-out step crash cut ignite splash crowd punch stray ring chord fluff stab final blast fall mark clean motor-0.3 motor-1 motor-boost air-rain air-street air-bridge air-roof air-studio air-garage air-bar'
const names = wanted.length ? wanted : all.split(' ')
mkdirSync(folder, { recursive: true })
const server = await createServer({ logLevel: 'error', server: { port: 0, hmr: false, watch: null } })
await server.listen()
const origin = server.resolvedUrls.local[0]
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const page = await browser.newPage()
page.on('pageerror', (e) => console.error(String(e)))
await page.route('**/quiet.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>quiet</title>' }))
await page.goto(origin + 'quiet.html')
for (const name of names) {
  const data = await page.evaluate(async (name) => {
    const seconds = name === 'drive' ? 14 : 4,
      rate = 48000
    const tape = new OfflineAudioContext(2, rate * seconds, rate)
    Object.defineProperty(tape, 'state', { get: () => 'running' })
    tape.resume = async () => {}
    window.AudioContext = function () {
      return tape
    }
    const { Sound } = await import('/src/on-air/sound.ts')
    const sound = new Sound()
    sound.wake()
    await sound.foley?.loaded?.()
    const motor = name.match(/^motor-(.+)$/)
    if (motor) sound.motor(motor[1] === 'boost' ? 1.4 : +motor[1], motor[1] === 'boost')
    else if (name === 'drive') {
      // speed at second 0, 2, 4 …
      const plan = [0.2, 0.7, 1, 1, 1.4, 1.4, 0.8, 0.5]
      for (let t = 0; t < seconds; t += 0.1) {
        const i = Math.floor(t / 2),
          v = plan[i] + (plan[i + 1] - plan[i]) * (t / 2 - i)
        void tape.suspend(t).then(() => {
          sound.motor(v, t > 7 && t < 10.5)
          return OfflineAudioContext.prototype.resume.call(tape)
        })
      }
    } else if (name.startsWith('air-')) {
      sound.air?.(name.slice(4))
      // The background is fetched when it is needed.
      await new Promise((r) => setTimeout(r, 400))
    } else sound.hit(name)
    const heard = await tape.startRendering()
    const out = new Int16Array(heard.length * 2)
    for (const c of [0, 1]) heard.getChannelData(c).forEach((v, i) => (out[i * 2 + c] = Math.max(-1, Math.min(1, v)) * 32767))
    let text = ''
    const bytes = new Uint8Array(out.buffer)
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
    return btoa(text)
  }, name)
  const pcm = Buffer.from(data, 'base64')
  const head = Buffer.alloc(44)
  head.write('RIFF', 0)
  head.writeUInt32LE(36 + pcm.length, 4)
  head.write('WAVEfmt ', 8)
  for (const [at, v, wide] of [[16, 16, 1], [20, 1], [22, 2], [24, 48000, 1], [28, 192000, 1], [32, 4], [34, 16]]) wide ? head.writeUInt32LE(v, at) : head.writeUInt16LE(v, at) // prettier-ignore
  head.write('data', 36)
  head.writeUInt32LE(pcm.length, 40)
  const file = join(folder, name + '.wav')
  writeFileSync(file, Buffer.concat([head, pcm]))
  const said = execFileSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=sample:metadata=1,ametadata=print:key=lavfi.r128.M:file=-', '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString()
  const loud = Math.max(...[...said.matchAll(/r128\.M=(-?[\d.]+)/g)].map((m) => +m[1]))
  let peak = 0
  for (let i = 0; i < pcm.length; i += 2) peak = Math.max(peak, Math.abs(pcm.readInt16LE(i)))
  console.log(name.padEnd(12), `${loud.toFixed(1)} LUFS`, `peak ${(20 * Math.log10(peak / 32767 || 1e-5)).toFixed(1)} dB`)
}
await browser.close()
await server.close()
