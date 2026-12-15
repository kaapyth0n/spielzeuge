// Run against a live relay with node server/dead-air/test.mjs.
// BASE_URL=https://spielzeuge.kapitonov.su exercises the same flow over WSS.
import assert from 'node:assert/strict'
import { on, once } from 'node:events'
import test from 'node:test'
import WebSocket from 'ws'

const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:8789')
const wire = new URL('/dead-air/wire', base)
wire.protocol = base.protocol === 'https:' ? 'wss:' : 'ws:'

// Each independent room has its own lifetime. A slow handshake in a
// previous room must not spend the next one's WSS time budget.
function connections(t) {
  return async function connect(request) {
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
}

test('DEAD AIR relay synchronizes the crew and handles departures', { timeout: 40000 }, async (t) => {
  const health = await fetch(new URL('/dead-air/health', base), { signal: t.signal })
  assert.equal(health.status, 200)
  assert.equal((await health.text()).trim(), 'DEAD AIR 89.9')
  const connect = connections(t)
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
  await start()
  await waitForKeys([0, 0, 0])
  host.send({ kind: 'end' })
  await returnToLobby(false)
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
  assert.equal(await crew[1].next(), 4001, 'legacy host closed the room')
  await unavailable(code, 'expired invite')
})

test('Radio desk rotates hosts and waits for reviews', { timeout: 40000 }, (t) => studioCheck(connections(t)))
for (const currentHost of [false, true]) {
  const host = currentHost ? 'a current' : 'an earlier'
  for (const [mode, check] of [
    ['drive', driveRulesCheck],
    ['brawl', brawlRulesCheck],
    ['jump', jumpRulesCheck],
    ['convoy', convoyRulesCheck],
  ]) {
    test(`Mixed ${mode} rules with ${host} host`, { timeout: 40000 }, (t) => check(connections(t), currentHost))
  }
}

async function readRoom(players, kind, predicate = () => true) {
  return Promise.all(
    players.map(async (p, i) => {
      for (;;) {
        const m = await p.next()
        if (Array.isArray(m)) continue
        assert.equal(m.kind, kind)
        assert.ok(predicate(m, i), JSON.stringify(m))
        return m
      }
    })
  )
}
async function startRoom(players) {
  players[0].send({ kind: 'start' })
  const packets = await readRoom(players, 'start')
  assert.ok(Number.isInteger(packets[0].seed) && packets.every((m) => m.seed === packets[0].seed))
}

// Unlike the coast, these modes always look the same in the lobby. Every
// guest must agree on the rules before we send that first shared packet.
async function convoyRulesCheck(connect, currentHost) {
  const earlier = { desk: 1, tide: 1, echo: 1 }
  const current = { ...earlier, convoy: 1 }
  const host = await connect({ kind: 'create', mode: 'run', ...(currentHost ? current : earlier) })
  const crew = [host]
  const lobby = (mode, enabled) =>
    readRoom(crew, 'lobby', (m) =>
      m.mode === mode && m.count === crew.length && m.convoy === (enabled ? true : undefined) && !m.echo
    )
  const [{ code }] = await lobby('run', currentHost)
  const join = (flags) => connect({ kind: 'join', code, ...flags })
  crew.push(await join(currentHost ? earlier : current))
  await lobby('run', false)
  crew.push(await join(current))
  await lobby('run', false)
  host.send({ kind: 'mode', mode: 'fly' })
  await lobby('fly', false)
  await startRoom(crew)
  crew.splice(currentHost ? 1 : 0, 1)[0].leave()
  const reset = await lobby('fly', true)
  assert.ok(reset.every((m) => m.aborted))
  crew.push(await join(current))
  await lobby('fly', true)
  for (const mode of ['fly', 'run', 'duel']) {
    if (mode !== 'fly') {
      crew[0].send({ kind: 'mode', mode })
      await lobby(mode, mode !== 'duel')
    }
    await startRoom(crew)
    crew[0].send({ kind: 'end' })
    await lobby(mode, mode !== 'duel')
  }
  crew.forEach((p) => p.leave())
}

async function jumpRulesCheck(connect, currentHost) {
  const previous = { desk: 1, coast: 1, driveVersion: 2, brawlVersion: 2 }
  const latest = { ...previous, tide: 1 }
  const host = await connect({ kind: 'create', mode: 'jump', ...(currentHost ? latest : previous) })
  const players = [host]
  const lobby = (tide, mode = 'jump') =>
    readRoom(players, 'lobby', (m) => m.count === players.length && m.mode === mode && Boolean(m.tide) === tide)
  const [{ code }] = await lobby(currentHost)
  players.push(await connect({ kind: 'join', code, ...(currentHost ? previous : latest) }))
  await lobby(false)
  await startRoom(players)
  host.send({ kind: 'end' })
  await lobby(false)
  players.push(await connect({ kind: 'join', code, ...latest }))
  await lobby(false)
  players.splice(currentHost ? 1 : 0, 1)[0].leave()
  await lobby(true)
  players[0].send({ kind: 'mode', mode: 'duel' })
  await lobby(false, 'duel')
  players[0].send({ kind: 'mode', mode: 'jump' })
  await lobby(true)
  await startRoom(players)
  players.forEach((p) => p.leave())
}

async function brawlRulesCheck(connect, currentHost) {
  const previous = { desk: 1, coast: 1, driveVersion: 2 }
  const current = { ...previous, brawlVersion: 2 }
  const host = await connect({ kind: 'create', mode: 'brawl', ...(currentHost ? current : previous) })
  const [{ code }] = await readRoom([host], 'lobby')
  const join = (version) => connect({ kind: 'join', code, ...version })
  const players = [host, await join(currentHost ? previous : current)]
  const lobby = (mode, mixed) =>
    readRoom(players, 'lobby', (m) =>
      m.mode === mode && m.count === players.length && !!m.mixedBrawl === mixed && !m.mixedDrive
    )
  await lobby('brawl', true)
  host.send({ kind: 'start' })
  await lobby('brawl', true)
  host.send({ kind: 'mode', mode: 'drive' })
  await lobby('drive', false)
  await startRoom(players)
  host.send({ kind: 'end' })
  await lobby('drive', false)
  players.push(await join(current))
  await lobby('drive', false)
  host.send({ kind: 'mode', mode: 'brawl' })
  await lobby('brawl', true)
  players.splice(currentHost ? 1 : 0, 1)[0].leave()
  await lobby('brawl', false)
  await startRoom(players)
  players.forEach((p) => p.leave())
}

async function driveRulesCheck(connect, currentHost) {
  const current = { desk: 1, coast: 1, driveVersion: 2 }
  // An older host supports the desk and handover. An older guest in
  // the other run predates even the desk. Neither sent a rules version.
  const previous = currentHost ? {} : { desk: 1, coast: 1 }
  const host = await connect({ kind: 'create', mode: 'drive', ...(currentHost ? current : previous) })
  const players = [host]
  const [first] = await readRoom(players, 'lobby', (m) => m.mixedDrive === undefined)
  const { code } = first
  const join = (version) => connect({ kind: 'join', code, ...version })
  const lobby = (mode, mixed, check = () => true) =>
    readRoom(players, 'lobby', (m, i) =>
      m.code === code && m.slot === i && m.count === players.length && m.mode === mode &&
      m.mixedDrive === (mixed ? true : undefined) && !m.aborted && check(m)
    )
  players.push(await join(currentHost ? previous : current))
  await lobby('drive', true)
  host.send({ kind: 'start' })
  await lobby('drive', true)

  // The same two clients can play another mode and return to the desk.
  host.send({ kind: 'mode', mode: 'side', team: true })
  await lobby('side', false, (m) => m.team)
  await startRoom(players)
  host.send({ kind: 'end' })
  await lobby('side', false)
  players.push(await join(current))
  await lobby('side', false)
  host.send({ kind: 'mode', mode: 'drive', team: true, breakwater: true })
  const route = (m) => m.team && !!m.breakwater === !currentHost
  await lobby('drive', true, route)
  host.send({ kind: 'start' })
  await lobby('drive', true, route)

  // Removing the odd version, including by host promotion, unlocks
  // the new race immediately without changing the invite or mode.
  players.splice(currentHost ? 1 : 0, 1)[0].leave()
  await lobby('drive', false, (m) => m.promoted === !currentHost && route(m))
  await startRoom(players)
  players[0].send({ kind: 'end' })
  await lobby('drive', false)
}

// In an updated room the crew can pass the dial around. Old builds above
// still see exactly the original, smaller packet set.
async function studioCheck(connect) {
  const players = [await connect({ kind: 'create', mode: 'jump', desk: 1, coast: 1 })]
  const first = await players[0].next()
  const { code } = first
  const enter = (coast = 1) => connect({ kind: 'join', code, desk: 1, coast })
  const read = (kind, predicate) => readRoom(players, kind, predicate)
  const start = () => startRoom(players)
  for (let n = 2; n <= 3; n++) {
    players.push(await enter())
    await read('lobby', (m, i) => m.slot === i && m.desk.requests.length === n && !m.promoted)
  }
  const [a, b, c] = players
  a.send({ kind: 'mode', mode: 'drive', breakwater: true, team: true })
  await read('lobby', (m) => m.coast && m.breakwater && m.team)
  a.send({ kind: 'mode', mode: 'jump', breakwater: true })
  await read('lobby', (m) => m.coast && !m.breakwater && !m.team)
  a.send({ kind: 'set', active: true })
  await read('lobby', (m) => m.desk.take === 0)
  b.send({ kind: 'request', mode: 'side', team: true })
  await read('desk', (m) => m.requests[1]?.mode === 'side' && m.requests[1].team)
  c.send({ kind: 'request', mode: 'duel', team: true })
  await read('desk', (m) => m.requests[2]?.mode === 'duel' && !m.requests[2].team)
  await start()
  c.send({ kind: 'keys', keys: 64 })
  for (const p of players) {
    let sample = await p.next()
    while (sample[2] === 0) sample = await p.next()
    assert.deepEqual(sample, [0, 0, 64])
  }
  b.send({ kind: 'request', mode: 'drive', team: true, breakwater: true })
  await read('desk', (m) => m.requests[1].mode === 'drive' && m.requests[1].breakwater && !m.requests[2])
  c.send({ kind: 'review', active: true })
  await read('desk', (m) => m.reviews[2] && !m.ending)
  a.send({ kind: 'end' })
  await read('desk', (m) => m.ending)
  c.send({ kind: 'review', active: false })
  await read('lobby', (m) => m.desk.take === 1 && m.mode === 'drive' && m.breakwater && m.team)
  b.send({ kind: 'mode', mode: 'run' })
  await read('lobby', (m) => m.mode === 'run' && !m.team && !m.breakwater)
  await start()
  a.send({ kind: 'end' })
  await read('lobby', (m) => m.desk.take === 2 && m.mode === 'run')
  c.send({ kind: 'mode', mode: 'brawl' })
  await read('lobby', (m) => m.mode === 'brawl')
  await start()
  for (const p of players) p.send({ kind: 'results' })
  b.send({ kind: 'review', active: true })
  await read('desk')
  a.send({ kind: 'end' })
  await read('desk', (m) => m.ending)
  const when = Date.now()
  for (const p of players) {
    const lobby = await p.next()
    assert.equal(lobby.kind, 'lobby', 'all-finished rooms should stop ticking')
    assert.ok(lobby.desk.take === undefined && !lobby.desk.ending)
  }
  assert.ok(Date.now() - when >= 6900)
  await start()
  players.shift().leave()
  await read('lobby', (m, i) => m.code === code && m.slot === i && m.count === 2 && m.aborted && m.promoted)
  await start()
  const late = await enter()
  assert.equal(await late.next(), 4006)
  b.send({ kind: 'end' })
  await read('lobby', (m) => !m.promoted && !m.aborted)
  players.shift().leave()
  await read('lobby', (m) => m.count === 1 && m.promoted && m.slot === 0)
  players.push(await enter())
  await read('lobby', (m, i) => m.code === code && m.slot === i && m.count === 2 && !m.promoted)
  players[0].send({ kind: 'mode', mode: 'drive', breakwater: true })
  await read('lobby', (m) => m.coast && m.breakwater)
  players.push(await enter(0))
  await read('lobby', (m) => !m.coast && !m.breakwater && m.mode === 'drive')
  players[0].send({ kind: 'mode', mode: 'drive', breakwater: true })
  await read('lobby', (m) => !m.coast && !m.breakwater && m.mode === 'drive')
}

test(
  'High tide sends private receipts, keeps shared masks and clears queued inputs on restart',
  { timeout: 40000 },
  async (t) => {
    const connect = connections(t)
    const current = { desk: 1, tide: 1, echo: 1 }
    const a = await connect({ kind: 'create', mode: 'jump', ...current })
    const { code } = await a.next()
    const b = await connect({ kind: 'join', code, ...current })
    const crew = [a, b]
    const lobby = (echo, aborted = false) =>
      readRoom(crew, 'lobby', (m) => m.tide && !!m.echo === echo && m.aborted === aborted)
    await lobby(true)
    const old = await connect({ kind: 'join', code, desk: 1, tide: 1 })
    crew.push(old)
    await lobby(false)
    await startRoom(crew)
    a.send({ kind: 'keys', keys: 16 })
    for (const p of crew) {
      let mask = await p.next()
      while (mask[0] === 0) mask = await p.next()
      assert.deepEqual(mask, [16, 0, 0])
    }
    crew.pop().leave()
    await lobby(true, true)
    crew.push(await connect({ kind: 'join', code, ...current }))
    await lobby(true)
    async function start() {
      crew[0].send({ kind: 'start' })
      const [{ run }] = await readRoom(crew, 'start', (m) => Number.isSafeInteger(m.run) && m.run > 0)
      return run
    }
    const run = await start()
    const change = (seq, keys) => a.send({ kind: 'keys', keys, seq, run, at: 9000 })
    // Clamped to at most two extra packets. Press and release may coalesce.
    change(1, 80)
    change(2, 0)
    change(1, 1)
    let frame = 0,
      ack = 0,
      pulse = false
    while (ack !== 2 || !pulse) {
      frame++
      let packet = await a.next()
      if (packet.kind === 'ack') {
        assert.equal(packet.run, run)
        assert.equal(packet.frame, frame)
        assert.ok(packet.received <= frame && frame - packet.received <= 2)
        assert.ok(packet.seq > ack && packet.seq <= 2)
        ack = packet.seq
        packet = await a.next()
      }
      assert.ok(Array.isArray(packet))
      for (const p of crew.slice(1)) assert.deepEqual(await p.next(), packet)
      if (!ack) assert.deepEqual(packet, [0, 0, 0])
      else if (!pulse || ack === 1) {
        assert.deepEqual(packet, [80, 0, 0])
        pulse = true
      } else assert.deepEqual(packet, [0, 0, 0])
    }
    for (const p of crew) assert.deepEqual(await p.next(), [0, 0, 0])
    // Hand over the same invite to the next host, then send a delayed
    // input from the prior run. It cannot move anyone or retire seq 1.
    crew.shift().leave()
    await lobby(true, true)
    const next = await start()
    assert.notEqual(next, run)
    b.send({ kind: 'keys', run, seq: 1, keys: 1, at: 1 })
    b.send({ kind: 'keys', run: next, seq: 1, keys: 2, at: 1 })
    const [m] = await readRoom([b], 'ack')
    assert.equal(m.run, next)
    assert.equal(m.seq, 1)
    assert.equal(m.frame, m.received)
    assert.deepEqual(await b.next(), [2, 0])
    for (let i = 1; i <= m.frame; i++) assert.deepEqual(await crew[1].next(), [i === m.frame ? 2 : 0, 0])
  }
)
