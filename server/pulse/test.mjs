// Starts the counter on a free port and tries to get something in that does not
// belong there.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const data = await mkdtemp(join(tmpdir(), 'pulse-'))
const child = spawn(process.execPath, [fileURLToPath(new URL('pulse.mjs', import.meta.url))], {
  env: { ...process.env, PORT: '0', DATA: data, ORIGIN: 'https://game.test', MINUTE: '12', MONTH: '600' },
  stdio: ['ignore', 'pipe', 'inherit'],
})
try {
  const port = await new Promise((done, fail) => {
    child.stdout.on('data', (d) => done(/:(\d+)/.exec(String(d))[1]))
    child.on('exit', () => fail(new Error('did not start')))
  })
  const base = `http://127.0.0.1:${port}/on-air/pulse`
  const post = async (body, headers = {}) =>
    (await fetch(base, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { origin: 'https://game.test', ...headers } })).status
  const good = { visit: '0123abcd', event: 'ride', leg: 'kai-1', level: 1, hurts: 3 }
  assert.equal((await fetch(base + '/health')).status, 200)
  assert.equal((await fetch(base)).status, 405)
  assert.equal((await fetch(base + '/../../etc/passwd')).status, 404)
  assert.equal(await post(good, { 'x-forwarded-for': '203.0.113.7', 'user-agent': 'Secret/1.0' }), 204)
  assert.equal(await post(good, { origin: 'https://elsewhere.test' }), 403)
  for (const bad of [
    'no json',
    '[]',
    'null',
    { ...good, visit: 'somebody' },
    { ...good, event: 'A long sentence, typed by hand' },
    { ...good, mail: 'someone@example.com' },
    { ...good, seconds: 1.5 },
    { ...good, seconds: -1 },
    { ...good, seconds: { deep: 1 } },
    { ...good, day: '2020-01-01' },
    Object.fromEntries([...Array(20)].map((_, i) => ['k' + 'abcdefghijklmnopqrst'[i], 1])),
  ])
    assert.equal(await post(bad), 400, JSON.stringify(bad))
  assert.equal(await post('x'.repeat(3000)).catch(() => 413), 413)
  // The rest of the minute, then no more, and the file stays small.
  const rest = []
  for (let i = 0; i < 14; i++) rest.push(await post(good))
  assert.deepEqual(rest, [...Array(11).fill(204), 429, 429, 429])
  child.kill('SIGTERM')
  await new Promise((done) => child.on('exit', done))
  const files = await readdir(data)
  assert.equal(files.length, 1)
  const text = await readFile(join(data, files[0]), 'utf8')
  const lines = text.trim().split('\n').map((l) => JSON.parse(l))
  assert.deepEqual(Object.keys(lines[0]), ['day', 'visit', 'event', 'leg', 'level', 'hurts'])
  assert.match(lines[0].day, /^\d{4}-\d\d-\d\d$/)
  assert.ok(!/203\.0|Secret|127\.0/.test(text), 'no address and no browser in the file')
  assert.ok(text.length < 720, 'the file stops growing')
  console.log('ok')
} finally {
  child.kill()
  await rm(data, { recursive: true, force: true })
}
