// Run against a live relay with node server/dead-air/test.mjs.
// BASE_URL=https://spielzeuge.kapitonov.su exercises the same flow over WSS.
import assert from 'node:assert/strict'
import { on, once } from 'node:events'
import test from 'node:test'
import WebSocket from 'ws'

const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:8789')
const wire = new URL('/dead-air/wire', base)
wire.protocol = base.protocol === 'https:' ? 'wss:' : 'ws:'

test('DEAD AIR relay synchronizes the crew and handles departures', { timeout: 25000 }, async (t) => {
  const health = await fetch(new URL('/dead-air/health', base), { signal: t.signal })
  assert.equal(health.status, 200)
  assert.equal((await health.text()).trim(), 'DEAD AIR 89.9')

  async function connect(request) {
    const ws = new WebSocket(wire, { origin: base.origin, handshakeTimeout: 8000 })
    t.after(() => ws.terminate())
    // Queue every message and terminal close code, including packets arriving
    // while another client is still connecting or waiting for the same tick.
    const inbox = on(ws, 'packet', { signal: t.signal })
    ws.on('message', (raw) => ws.emit('packet', raw.toString()))
    ws.on('close', (code) => ws.emit('packet', code))
    await once(ws, 'open')
    const send = (msg) => ws.send(JSON.stringify(msg))
    send(request)
    return {
      send,
      leave: () => ws.close(1000),
      async next() {
        const {
          value: [value],
        } = await inbox.next()
        return typeof value === 'string' ? JSON.parse(value) : value
      },
    }
  }

  const host = await connect({ kind: 'create', mode: 'drive' })
  const first = await host.next()
  const code = first.code
  assert.match(code, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/)
  assert.deepEqual(first, { kind: 'lobby', count: 1, slot: 0, mode: 'drive', code, aborted: false })

  const join = () => connect({ kind: 'join', code })
  async function unavailable(invite, reason) {
    const guest = await connect({ kind: 'join', code: invite })
    assert.equal(await guest.next(), 4002, reason)
  }
  const crew = [host]
  let mode = 'drive',
    team = false
  const read = () => Promise.all(crew.map((client) => client.next()))
  const expectLobby = (packets, aborted = false) =>
    assert.deepEqual(
      packets,
      crew.map((_, slot) => ({
        kind: 'lobby',
        count: crew.length,
        slot,
        mode,
        code,
        aborted,
        ...(team ? { team: true } : {}),
      }))
    )
  async function start() {
    host.send({ kind: 'start' })
    const packets = await read()
    const { seed } = packets[0]
    assert.ok(Number.isInteger(seed))
    assert.deepEqual(
      packets,
      crew.map(() => ({ kind: 'start', seed }))
    )
  }
  async function waitForKeys(keys) {
    for (;;) {
      const packets = await read()
      const frame = packets[0]
      assert.ok(Array.isArray(frame))
      assert.equal(frame.length, crew.length)
      assert.deepEqual(
        packets,
        crew.map(() => frame)
      )
      if (frame.every((v, i) => v === keys[i])) return
    }
  }
  async function returnToLobby(aborted) {
    for (;;) {
      const packets = await read()
      if (!Array.isArray(packets[0])) return expectLobby(packets, aborted)
      assert.deepEqual(
        packets,
        crew.map(() => packets[0])
      )
    }
  }

  for (let i = 0; i < 2; i++) {
    crew.push(await join())
    expectLobby(await read())
  }
  await unavailable(code, 'room is full')
  await unavailable('00000', 'invalid invite')
  mode = 'surge'
  host.send({ kind: 'mode', mode })
  expectLobby(await read())
  team = true
  host.send({ kind: 'mode', mode, team })
  expectLobby(await read())
  await start()
  await waitForKeys([0, 0, 0])
  crew[1].send({ kind: 'keys', keys: 64 })
  await waitForKeys([0, 64, 0])
  host.send({ kind: 'end' })
  await returnToLobby(false)
  mode = 'drive'
  host.send({ kind: 'mode', mode, team })
  expectLobby(await read())
  team = false
  mode = 'top'
  host.send({ kind: 'mode', mode })
  expectLobby(await read())
  await start()
  await waitForKeys([0, 0, 0])
  const inputs = [17, 8, 34]
  crew.forEach((client, i) => client.send({ kind: 'keys', keys: inputs[i] }))
  await waitForKeys(inputs)
  crew[1].send({ kind: 'keys', keys: 0 })
  await waitForKeys([17, 0, 34])
  host.send({ kind: 'end' })
  await returnToLobby(false)

  await start()
  await waitForKeys([0, 0, 0])
  const [leaving] = crew.splice(1, 1)
  leaving.leave()
  let packet = await leaving.next()
  while (Array.isArray(packet)) packet = await leaving.next()
  assert.equal(packet, 1000)
  await returnToLobby(true)

  host.leave()
  assert.equal(await crew[1].next(), 4001, 'host closed the room')
  await unavailable(code, 'expired invite')
})
