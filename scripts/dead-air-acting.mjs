import { createServer } from 'vite'
import { Vector3, Euler, Quaternion, PerspectiveCamera } from 'three'
import assert from 'node:assert/strict'

// Sample real joint hierarchies. These tests are independent of browser
// speech availability, antialiasing and the host GPU.
const app = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  cacheDir: 'tmp/acting-ssr',
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
let actors, words, stage, clock
try {
  actors = await app.ssrLoadModule('/src/dead-air/actors.ts')
  words = await app.ssrLoadModule('/src/dead-air/actors-voice.ts')
  stage = await app.ssrLoadModule('/src/dead-air/port-stage.ts')
  clock = await app.ssrLoadModule('/src/dead-air/delivery.ts')
} finally {
  await app.close()
}
const { speechAt, voiceTrack } = words
const { createActor, createResident } = actors
const inspect = voiceTrack()
const line = 'Если мой голос пропадёт, как ты меня найдёшь?'
const other = 'Я ждала. Как же ты меня нашла?'
const table = [
  ['Я у двери. Вера зовёт меня.', 'Вера'],
  ['Hier ist die Tür. Vera ruft mich.', 'Vera'],
  ['I am by the door. Vera is calling.', 'Vera'],
]
for (const [text, anchor] of [
  ...table,
  ['🎙 Schiffe — an der Schleuse…', 'Schleuse'],
  ['Мама, я слышу 89,9.', '89,9'],
]) {
  const index = Array.from({ length: text.length + 1 }, (_, i) => speechAt(text, i))
  assert.equal(index[0], 0)
  assert.equal(index.at(-1), 1)
  assert.equal(speechAt(text, -1), 0)
  assert.equal(speechAt(text, text.length + 5), 1)
  assert.ok(
    index.every((q, i) => Number.isFinite(q) && q >= 0 && q <= 1 && (!i || q >= index[i - 1])),
    text
  )
  const a = text.indexOf(anchor)
  assert.ok(index[a] > 0 && index[a] < index[a + anchor.length])
  const marks = inspect(text, 0, 1).line.pauses
  for (const p of marks) {
    if (p.until === p.from) continue
    assert.equal(inspect(text, (p.from + p.until) / 2, 1).jaw, 0, 'punctuation ' + text)
  }
  if (text.includes('89,9')) assert.equal(marks.length, 2, 'decimal treated as a pause')
}
assert.equal(speechAt('', 0), 0)
assert.equal(inspect('Аааа!', 0.15, 1, 0).jaw, 0)
assert.ok(inspect('', 0.15, 1, 0.6).jaw > 0.4, 'level only')
assert.equal(inspect('', 0.15, 1).jaw, 0)

const rig = (i) => (i >= 16 ? createResident(i, true) : createActor(i))
const range = (a) => Math.max(...a) - Math.min(...a)
const fixed = (n) => +n.toFixed(3)
const aim = { x: 0, y: 1.62, z: 1.55 }
const hand = new Vector3(),
  prev = new Vector3(),
  q = new Quaternion(),
  u = new Euler()
function clip(
  id,
  role,
  text = line,
  { mood = 'guarded', fps = 60, span = 4.2, length = span + 0.8, observe, pose = 'idle', ...options } = {}
) {
  const a = rig(id),
    b = a.body,
    face = b.face
  const wrist = b.limbs[id >= 16 || id === 1 || id === 6 || id === 8 ? 0 : 1].wrist
  const events = [],
    frames = []
  let closed = false
  for (let f = 0; f <= Math.round(length * fps); f++) {
    const t = f / fps
    const motion = { dt: 1 / fps, speed: 0, look: role ? aim : undefined }
    if (role)
      motion.performance = {
        role: t > span && role === 'speak' ? 'wait' : role,
        elapsed: t,
        mood,
        text,
        duration: span,
        ...options,
        ...observe?.(t),
      }
    a.animate(pose, t * 60, motion)
    a.root.updateMatrixWorld(true)
    u.setFromQuaternion(b.head.getWorldQuaternion(q), 'YXZ')
    wrist.getWorldPosition(hand)
    const open = b.eyes.scale.y
    if (open < 0.2 && !closed) events.push(fixed(t))
    closed = open < 0.2
    if (open < 0.045) assert.ok(face.lashes.scale.y > 0.98)
    if (open > 0.4) assert.ok(face.lashes.scale.y < 0.002)
    const gape = 7 - face.lower.position.y
    const yaw = b.pupils.rotation.y,
      drop = b.pupils.rotation.x
    const speed = f ? hand.distanceTo(prev) * fps : 0
    assert.ok(Math.abs(yaw) <= 0.075 && Math.abs(drop) <= 0.045)
    assert.ok(Number.isFinite(u.x + u.y + u.z + speed + gape + open))
    assert.ok(gape >= 0 && gape <= 1.55)
    frames.push({
      t,
      gape,
      open,
      yaw,
      drop,
      heading: u.y,
      pitch: u.x,
      hand: hand.y,
      speed,
      lip: face.corners[0].position.y,
      brow: face.brows[0].position.y,
    })
    prev.copy(hand)
  }
  a.dispose()
  const values = (k) => frames.map((f) => f[k])
  return {
    events,
    frames,
    span: (k) => range(values(k)),
    max: (k) => Math.max(...values(k)),
    path: frames.reduce((n, f) => n + f.speed / fps, 0),
  }
}
const pair = []
for (const fps of [15, 30, 60, 120]) {
  const talk = clip(8, 'speak', line, { fps }),
    listen = clip(0, 'listen', line, { fps })
  const [a] = talk.events,
    [b] = listen.events
  const pause = speechAt(line, line.indexOf(',')) * 4.2
  assert.equal(talk.events.length, 1, 'hold between ideas ' + fps)
  assert.equal(listen.events.length, 1, 'listener reaction ' + fps)
  assert.ok(Math.abs(a - pause) < 0.12 && b - a > 0.16 && b - a < 0.53, 'lag ' + fps)
  assert.ok(talk.path < 2.32 && talk.span('hand') > 0.34)
  assert.ok(talk.span('brow') > 0.3 && talk.span('gape') > 0.75)
  assert.equal(listen.max('gape'), 0)
  assert.ok(talk.span('heading') > 0.19)
  const otherTalk = clip(8, 'speak', other, { fps })
  assert.ok(otherTalk.events[0] < a - 0.5, 'a different clause moves the blink')
  const shout = clip(8, 'speak', 'Стой!', { mood: 'urgent', fps, span: 0.69, length: 1.3 })
  assert.equal(shout.events.length, 0, 'held urgent gaze')
  assert.ok(shout.max('speed') < 3.42)
  pair.push({
    fps,
    speaker: a,
    listener: b,
    early: otherTalk.events[0],
    path: fixed(talk.path),
    urgentPeak: fixed(shout.max('speed')),
  })
}
console.table(pair)

// Changing the browser word clock must move the acting with it. Speech
// held at the selected pause cannot freeze the lids or replay a cue.
const stalled = clip(8, 'speak', line, {
  length: 6,
  observe: (t) => {
    const speech = Math.min(4.2, Math.max(0, t - 0.65 - Math.min(0.81, Math.max(0, t - 2.78))))
    return { speech, role: speech < 4.2 ? 'speak' : 'wait', voice: t < 0.65 || (t >= 2.78 && t < 3.59) ? 0 : 1 }
  },
})
assert.ok(Math.abs(stalled.events[0] - pair[2].speaker - 0.65) < 0.07)
assert.equal(stalled.events.filter((t) => t < 3.69).length, 1)
assert.ok(stalled.frames.filter((f) => f.t < 0.65 || (f.t >= 2.78 && f.t < 3.59)).every((f) => !f.gape))
assert.ok(stalled.frames.filter((f) => f.t >= 3.06 && f.t < 3.56).every((f) => f.open > 0.45))
const level = clip(8, 'speak', line, { voice: 0 })
assert.equal(level.max('gape'), 0)
assert.deepEqual(level.events, [pair[2].speaker])
const quiet = clip(8, 'speak', line, { reduced: true })
assert.ok(quiet.span('heading') < 0.15 && quiet.path < 1)
const target = clip(2, 'listen', line, {
  mood: 'warm',
  observe: (t) => ({ focus: t >= 0.65 && t < 2.55 ? { yaw: 0.22, pitch: 0.52 } : undefined }),
})
const eye = target.frames.find((f) => f.t >= 0.65 && f.drop > 0.027)
const head = target.frames.find((f) => f.t >= 0.65 && f.pitch > 0.23)
assert.ok(head.t - eye.t > 0.04 && head.t - eye.t < 0.31, 'eyes before head')
assert.ok(target.max('pitch') > 0.38 && Math.abs(target.frames.at(-1).pitch) < 0.12)
assert.ok(
  target.events.every((t, k) => !k || t - target.events[k - 1] > 1.24),
  'no repeated closures'
)

for (const [text, word] of table) {
  const warm = clip(8, 'listen', text, { mood: 'warm' })
  const together = clip(8, 'listen', text, { mood: 'warm', reunion: true })
  const sad = clip(8, 'listen', text, { mood: 'sad' })
  const nameAt = speechAt(text, text.indexOf(word)) * 4.2
  const region = (f) => f.t > nameAt + 0.45 && f.t < nameAt + 0.97
  const peak = (c) => Math.max(...c.frames.filter(region).map((f) => f.lip))
  assert.ok(
    peak(together) > peak(warm) + 0.12 && peak(warm) > peak(sad) + 0.36,
    'a change on a remembered name ' + text
  )
  assert.ok(sad.max('pitch') > warm.max('pitch') + 0.071)
  const guest = clip(18, 'listen', text, { mood: 'warm', reunion: true })
  assert.deepEqual(guest.frames, clip(18, 'listen', text, { mood: 'warm' }).frames, 'no cue for another character')
}
const vera = clip(9, 'listen', 'А вот и Ника. Идём домой.', { mood: 'warm', reunion: true })
const veraOld = clip(9, 'listen', 'А вот и Ника. Идём домой.', { mood: 'warm' })
assert.ok(Math.max(...vera.frames.map((f, i) => f.lip - veraOld.frames[i].lip)) > 0.12)
const idle = clip(2, undefined, '', { length: 21 })
assert.ok(idle.events.length >= 3 && idle.events.length <= 7)
assert.ok(range(idle.events.slice(1).map((t, i) => t - idle.events[i])) > 0.3, 'no fixed blink interval')
assert.ok(idle.span('heading') > 0.23)
assert.ok(clip(8, 'wait', '', { length: 15 }).span('yaw') > 0.014)

// Abruptly interrupt each raised hand with an answer. Measure world-space
// velocity including the shoulder, not just a scalar animation weight.
let transitions = 0,
  peak = 0
const moods = ['angry', 'guarded', 'urgent', 'calm', 'warm', 'sad']
for (const id of [0, 1, 2, 7, 8, 16, 17]) {
  const a = rig(id)
  const wrist = a.body.limbs[id >= 16 || id === 1 || id === 8 ? 0 : 1].wrist
  for (const [i, before] of moods.entries())
    for (const j of [1, 2, 3]) {
      transitions++
      for (let f = 0; f <= 120; f++) {
        const t = f / 60,
          next = t >= 1.15
        const performance = next
          ? {
              role: j % 2 ? 'listen' : 'speak',
              mood: moods[(i + j) % 6],
              elapsed: t - 1.15,
              text: 'Посмотри на меня. Ты слышишь?',
            }
          : { role: 'speak', mood: before, elapsed: t, text: line }
        a.animate('idle', f, { dt: 1 / 60, speed: 0, look: aim, performance: { duration: 4.2, ...performance } })
        wrist.getWorldPosition(hand)
        if (next) peak = Math.max(peak, hand.distanceTo(prev) * 60)
        prev.copy(hand)
      }
    }
  a.dispose()
}
assert.ok(peak < 3.55, 'interrupted hand ' + peak)
console.log({
  transitions,
  peak: fixed(peak),
  eyeLead: fixed(head.t - eye.t),
  stalled: stalled.events,
  idle: idle.events,
})

// Free approach, pause at conversation distance, then step back. The
// acknowledgement should not leave a hand raised until the next cut.
for (const id of [0, 1, 2, 7, 8]) {
  const a = rig(id)
  const wrist = a.body.limbs[1].wrist
  let fastest = 0,
    raised = 0,
    relaxed = 0
  for (let f = 0; f <= 480; f++) {
    const t = f / 60,
      near = t >= 1.15 && t < 7
    a.animate(near ? 'listen' : 'idle', f, {
      dt: 1 / 60,
      speed: 0,
      look: near ? { x: 0.22, y: 1.62, z: 1.55 } : undefined,
    })
    wrist.getWorldPosition(hand)
    if (t > 1.125) fastest = Math.max(fastest, 60 * hand.distanceTo(prev))
    if (f === 122) raised = hand.y
    if (f === 364) relaxed = hand.y
    prev.copy(hand)
  }
  assert.ok(raised > relaxed + 0.33 && fastest < 5.2, 'approach ' + id)
  a.dispose()
}

// Exercise the actual stage dispatch. The interaction marker is above
// Nika's head. Its Y must not displace Vega's eyeline, even on a phone.
const exchange = stage.performances(new PerspectiveCamera(55, 0.51, 0.05, 95), false)
const actor = rig(8),
  hero = rig(0)
const mark = { x: -3.35, z: -2.5, y: 1.88 },
  player = { x: -3.58, z: -1.08 }
actor.root.position.set(mark.x, 0.044, mark.z)
const take = {
  elapsed: 0,
  duration: 4.2,
  mood: 'guarded',
  shot: 'pair',
  dt: 1 / 60,
  text: line,
  bottom: 0.4,
  site: 7,
  reunion: true,
}
const captured = []
for (const a of [actor, hero]) {
  const play = a.animate
  a.animate = (pose, t, motion) => {
    captured.push(motion)
    play(pose, t, motion)
  }
}
const cue = clock.delivery.begin(line)
const step = () => {
  captured.length = 0
  exchange.exchange(actor, mark, hero, player, take, 23, () => true, true)
  const [s, l] = captured
  assert.equal(l.performance.role, 'listen')
  assert.equal(l.performance.text, line)
  assert.equal(l.performance.speech, s.performance.speech)
  assert.ok(l.performance.reunion && s.performance.reunion)
  assert.ok(Math.abs(l.look.y - 1.665) < 0.02)
  assert.equal(hero.body.face.lower.position.y, 7)
  take.elapsed += take.dt
  return s.performance
}
assert.equal(step().voice, 0)
cue('start', 0)
const offset = line.indexOf('как')
cue('boundary', offset)
const live = step()
assert.ok(Math.abs(live.speech - 4.2 * speechAt(line, offset)) < 0.17)
cue('end', line.length)
assert.equal(step().role, 'wait')
assert.equal(actor.body.face.lower.position.y, 7)
clock.delivery.cancel()
exchange.resume()
actor.dispose()
hero.dispose()
console.log('PASS RU, DE, EN, retiming, recall, gesture interruptions, street approach and paired studio dispatch')
