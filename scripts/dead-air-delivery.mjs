import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const { ToySpeech } = await server.ssrLoadModule('/src/speech.ts')
const { Delivery } = await server.ssrLoadModule('/src/dead-air/delivery.ts')
const { speechAt } = await server.ssrLoadModule('/src/dead-air/actors-voice.ts')
const { readSleeve, emptySleeve } = await server.ssrLoadModule('/src/dead-air/sleeve.ts')
await server.close()
const before = emptySleeve()
before.scenes[0].pledge = 1
delete before.scenes[0].memory
const migrated = readSleeve(before)
assert.equal(migrated.scenes[0].memory, 0)
assert.equal(migrated.scenes[0].pledge, 1)
before.scenes[0].memory = 999
assert.deepEqual(migrated, readSleeve(before))
const voices = []
const synth = {
  addEventListener() {},
  speak(a) {
    voices.push(a)
  },
  cancel() {},
  getVoices: () => [],
}
globalThis.window = { speechSynthesis: synth, setTimeout, clearTimeout }
globalThis.SpeechSynthesisUtterance = class extends EventTarget {
  constructor(text) {
    super()
    this.text = text
  }
}
const actor = new ToySpeech()
const tick = new Delivery()
let time = 0
let events = 0
for (const [lang, prefix, line, mark] of [
  ['ru', 'Ника. ', 'Если мой голос пропадёт, как ты меня найдёшь?', 'как'],
  ['de', 'Nika. ', 'Wenn meine Stimme verstummt, wie findest du mich?', 'wie'],
  ['en', 'Nika. ', 'If I lose my voice, how will you find me?', 'how'],
]) {
  const read = (elapsed, duration = 4) => tick.take(line, elapsed, duration, time)
  time = 0
  const text = prefix + line
  const deliver = tick.begin(text, time)
  const say = () =>
    actor.speak(text, lang, 0.7, undefined, (kind, index) => {
      events++
      deliver(kind, index, time)
    })
  say()
  const a = voices.at(-1)
  assert.equal(a.lang.slice(0, 2), lang)
  const emit = (kind, n) => a.dispatchEvent(Object.assign(new Event(kind), { charIndex: n }))
  time = 0.24
  assert.equal(tick.speaking(), false)
  assert.equal(read(0.24).voice, 0)
  emit('start', 0)
  assert.equal(tick.speaking(), true)
  assert.equal(tick.speaking(text), true)
  assert.equal(tick.speaking(line), false)
  emit('boundary', 0)
  assert.equal(read(0.24).voice, 0)
  time = 0.69
  emit('boundary', prefix.length)
  assert.equal(read(0.69).voice, 1)
  assert.equal(read(0.69).speech, 0)
  let prev = 0
  const marker = line.indexOf(mark)
  for (let n = 1; n < 80; n++) {
    time += 1 / 60
    if (n === 18) emit('boundary', prefix.length + marker)
    if (n === 20) emit('boundary', prefix.length + 1)
    const { speech } = read(time)
    assert(speech >= prev && speech - prev <= 0.051)
    if (n === 76) assert(Math.abs(speech - 4 * speechAt(line, marker) - 58 / 60) < 0.15)
    prev = speech
  }
  emit('end', text.length)
  assert.equal(tick.speaking(), false)
  assert.deepEqual(read(time), { voice: 0, speech: 4 })
  say()
  const count = events
  emit('error', 0)
  emit('boundary', 0)
  emit('start', 0)
  assert.equal(events, count)
  actor.silence()
  voices.at(-1).dispatchEvent(new Event('start'))
  assert.equal(events, count)
  const silent = tick.begin(text, 0)
  assert.equal(read(0.63).speech, 0.63)
  silent('error', 0, time)
  assert.equal(read(1.14).speech, 1.14)
  const mute = tick.begin(text, 0)
  tick.cancel()
  mute('start', 0, 1.3)
  assert.equal(tick.speaking(), false)
  assert.deepEqual(read(1.3), { voice: 1, speech: 1.3 })
  let fraction = 0
  tick.recorded(line, () => fraction)
  assert.equal(tick.speaking(line), true)
  assert.equal(tick.speaking(text), false)
  fraction = 0.99
  assert.equal(tick.speaking(), true)
  fraction = 1
  assert.equal(tick.speaking(), false)
}
actor.destroy()
console.log(
  'DE EN RU: voice start, name prefix, word markers, monotone catch-up, end, mute, errors, old events, silent fallback and old saves passed'
)
