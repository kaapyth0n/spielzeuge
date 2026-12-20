// Run from the repository root with node server/kvisti/test.mjs after npm ci --prefix server/kvisti.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'
import { WebSocket } from 'ws'

const port = 15861
const relay = spawn(process.execPath, ['server/kvisti/relay.mjs'], {
  env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), ORIGIN: 'https://test.local' },
  stdio: 'inherit',
})
const clients = []
const state = {
  x: 3,
  y: 0,
  z: 2,
  speed: 0,
  ride: 0,
  yaw: 0,
  total: 2,
  pet: { kind: 1, stage: 2, wear: 1 },
  style: { skin: 0, hair: 0, cut: 0, face: 0, outfit: 0, bottom: 0, accessory: 0 },
}
async function join(code = '') {
  const ws = new WebSocket('ws://127.0.0.1:' + port + '/kvisti/wire', { origin: 'https://test.local' })
  clients.push(ws)
  const messages = []
  ws.on('message', (data, binary) => messages.push(binary ? { type: 'packet', data } : JSON.parse(data)))
  ws.on('close', (status) => messages.push({ type: 'close', status }))
  await once(ws, 'open')
  const send = (msg) => ws.send(Buffer.isBuffer(msg) ? msg : JSON.stringify(msg))
  send({ type: 'join', code, state })
  return {
    send,
    count: (type) => messages.filter((m) => m.type === type).length,
    async next(type) {
      for (let i = 0; i < 100; i++) {
        const j = messages.findIndex((m) => m.type === type)
        if (j >= 0) return messages.splice(j, 1)[0]
        await wait(10)
      }
      throw Error('Timed out waiting for ' + type + ' after ' + JSON.stringify(messages))
    },
    close: () => ws.close(),
  }
}
try {
  for (let i = 0; i < 40 && relay.exitCode === null; i++) {
    const response = await fetch('http://127.0.0.1:' + port + '/kvisti/health').catch(() => undefined)
    if (response?.ok) break
    await wait(50)
  }
  assert.equal(relay.exitCode, null)
  const a = await join()
  const { code, id } = await a.next('room')
  assert.match(code, /^[A-HJ-NP-Z2-9]{8}$/)
  assert.equal(id, 1)
  const b = await join(code)
  assert.equal((await b.next('room')).peers[0].id, 1)
  const c = await join()
  await c.next('room')
  assert.equal((await a.next('room')).peers.length, 1)
  a.send({ type: 'state', state: { ...state, x: -4, total: 12, foo: 'not forwarded' } })
  const peer = (await b.next('state')).peer
  assert.equal(peer.total, 12)
  assert.equal(peer.x, -4)
  assert.equal(peer.foo, undefined)
  b.send({ type: 'chat', cue: 'hello' })
  b.send({ type: 'chat', cue: 'hi' })
  assert.equal((await a.next('chat')).cue, 'hi')
  assert.equal(c.count('chat'), 0)
  assert.equal(c.count('state'), 0)

  const frame = Buffer.alloc(1600, 7)
  a.send({ type: 'radio', on: true })
  a.send(frame)
  await wait(50)
  assert.equal(b.count('packet'), 0)
  b.send({ type: 'radio', on: true })
  await wait(30)
  a.send(frame)
  const sound = (await b.next('packet')).data
  assert.equal(sound.readUInt16LE(), 1)
  assert.deepEqual(sound.subarray(2), frame)
  assert.equal(c.count('packet'), 0)

  async function offer(mode) {
    await wait(510)
    a.send({ type: 'offer', to: 2, mode })
    const invite = await b.next('challenge')
    assert.deepEqual(invite, await a.next('challenge'))
    assert.equal(invite.mode, mode)
    return invite.id
  }
  const game = await offer('grid')
  b.send({ type: 'accept', id: game })
  await a.next('challenge')
  await b.next('challenge')
  b.send({ type: 'move', move: 2, id: game }) // out of turn
  for (const [client, move] of [
    [a, 0],
    [b, 3],
    [a, 1],
    [b, 4],
  ]) {
    client.send({ type: 'move', move, id: game })
    assert.equal((await a.next('challenge')).board[move], client === a ? 1 : 2)
    await b.next('challenge')
  }
  a.send({ type: 'move', move: 2, id: game })
  assert.equal((await b.next('result')).winner, 1)
  await a.next('result')

  const duel = await offer('duel')
  b.send({ type: 'accept', id: duel })
  await a.next('challenge')
  await b.next('challenge')
  a.send({ type: 'move', move: 1, id: duel })
  assert.equal((await a.next('challenge')).picked, true)
  const hidden = await b.next('challenge')
  assert.equal(hidden.picked, false)
  assert.equal(hidden.picks, undefined)
  b.send({ type: 'move', move: 0, id: duel })
  assert.equal((await b.next('result')).winner, 1)
  await a.next('result')

  const stale = await offer('trade')
  a.send({ type: 'state', state: { ...state, pet: { kind: 4, stage: 1, wear: 0 } } })
  assert.equal((await b.next('cancel')).id, stale)
  b.send({ type: 'accept', id: stale })
  const trade = await offer('trade')
  b.send({ type: 'accept', id: trade })
  assert.equal((await a.next('challenge')).accepted, true)
  assert.equal((await b.next('challenge')).accepted, true)
  assert.equal(a.count('swap'), 0)
  a.send({ type: 'accept', id: trade })
  assert.equal((await b.next('swap')).id, trade)
  assert.equal((await a.next('swap')).id, trade)
  assert.equal(a.count('swap'), 0)

  const extras = []
  for (let i = 0; i < 4; i++) {
    extras.push(await join(code))
    assert.equal((await a.next('room')).peers.length, i + 2)
  }
  assert.equal((await (await join(code)).next('close')).status, 4002)
  a.send({ type: 'remove', to: 2 })
  assert.equal((await b.next('close')).status, 4005)
  const rotated = await a.next('room')
  assert.notEqual(rotated.code, code)
  assert.equal((await (await join(code)).next('close')).status, 4001)
  for (const p of extras) p.close()
  a.close()
  await wait(80)
  assert.equal((await (await join(rotated.code)).next('close')).status, 4001)
  console.log('KVISTI · room isolation, audio opt-in, challenges, capacity, removal and cleanup OK')
} finally {
  for (const ws of clients) ws.terminate()
  relay.kill()
}
