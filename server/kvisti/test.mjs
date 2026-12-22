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
async function join(code = '', version = 1) {
  const ws = new WebSocket('ws://127.0.0.1:' + port + '/kvisti/wire', { origin: 'https://test.local' })
  clients.push(ws)
  const messages = []
  ws.on('message', (data, binary) => messages.push(binary ? { type: 'packet', data } : JSON.parse(data)))
  ws.on('close', (status) => messages.push({ type: 'close', status }))
  await once(ws, 'open')
  const send = (msg) => ws.send(Buffer.isBuffer(msg) ? msg : JSON.stringify(msg))
  send({ type: 'join', code, state, version })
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

  // New clients can edit selections and each revision needs fresh consent.
  const owner = await join('', 2)
  const room = (await owner.next('room')).code
  const visitor = await join(room, 2)
  await Promise.all([owner.next('room'), visitor.next('room')])
  const fancy = {
    ...state,
    style: { ...state.style, accessory: 9, face: 15, iris: 7, outfit: 21, bottom: 11 },
    ride: 4,
    y: 19,
    pet: { kind: 15, stage: 2, wear: 4 },
  }
  owner.send({ type: 'state', state: fancy })
  const flying = (await visitor.next('state')).peer
  assert.equal(flying.y, 19)
  assert.equal(flying.ride, 4)
  assert.deepEqual(flying.style, fancy.style)
  const old = await join(room)
  const compatible = (await old.next('room')).peers[0]
  assert.ok(compatible.pet.kind < 8 && compatible.style.face < 6 && compatible.ride < 4)
  old.close()
  const home = { owner: 0, layout: [1, 2, 3, 4, 0, 9], wall: 4 }
  owner.send({ type: 'state', state: { ...state, area: 7, home } })
  assert.deepEqual((await visitor.next('state')).peer.home, home)
  owner.send({ type: 'offer', to: 2, mode: 'trade' })
  async function proposals() {
    const first = await owner.next('challenge')
    assert.deepEqual(first, await visitor.next('challenge'))
    return first
  }
  const offer0 = await proposals()
  const step = { id: offer0.id, revision: 0 }
  const first = offer0.offers[0][0]
  const second = { slot: 1, kind: 12, stage: 2, wear: 0, progress: 0 }
  for (const items of [
    [first, first],
    [first, { ...second, kind: 7 }],
    [{ ...second, slot: 2 }],
    [{ ...first, stage: 1 }],
    [first, second, second, second],
  ]) {
    owner.send({ type: 'edit', items, ...step })
  }
  owner.send({ type: 'edit', items: [first, second], ...step })
  const offer1 = await proposals()
  assert.equal(offer1.revision, 1)
  assert.deepEqual(offer1.offers[0], [first, second])
  visitor.send({ type: 'accept', ...step })
  assert.equal((await proposals()).accepted, false)
  visitor.send({ type: 'accept', ...step, revision: 1 })
  assert.equal((await proposals()).accepted, true)
  owner.send({ type: 'edit', items: [second], ...step, revision: 1 })
  assert.equal((await proposals()).accepted, false)
  owner.send({ type: 'accept', ...step, revision: 1 })
  assert.equal((await proposals()).revision, 2)
  visitor.send({ type: 'accept', ...step, revision: 2 })
  assert.equal((await proposals()).accepted, true)
  visitor.send({ type: 'cancel', ...step })
  assert.equal((await owner.next('cancel')).id, offer0.id)
  assert.equal(owner.count('swap'), 0)
  assert.equal(visitor.count('swap'), 0)
  await wait(510)
  owner.send({ type: 'offer', to: 2, mode: 'trade' })
  const final = await proposals()
  const confirm = { type: 'accept', id: final.id, revision: 1 }
  visitor.send({ type: 'edit', items: [first, second], id: final.id, revision: 0 })
  const ready = await proposals()
  visitor.send(confirm)
  assert.equal((await proposals()).accepted, true)
  owner.send(confirm)
  for (const player of [owner, visitor]) assert.deepEqual((await player.next('swap')).offers, ready.offers)
  const audience = await join(room, 2)
  await audience.next('room')
  owner.send({ type: 'wedding', action: 'invite' })
  const invite = await owner.next('wedding')
  const ticket = { type: 'wedding', id: invite.id }
  assert.deepEqual(invite, await visitor.next('wedding'))
  assert.deepEqual(invite, await audience.next('wedding'))
  audience.send({ ...ticket, action: 'decline' })
  assert.equal((await audience.next('wedding')).action, 'end')
  await Promise.all([visitor.next('wedding'), owner.next('wedding')])
  visitor.send({ ...ticket, action: 'join' })
  assert.equal((await visitor.next('wedding')).accepted, true)
  assert.equal((await owner.next('wedding')).count, 1)
  owner.send({ ...ticket, action: 'start', partner: 2, guests: [0, 1, 3] })
  const plan = await visitor.next('wedding')
  assert.deepEqual(plan, await owner.next('wedding'))
  assert.equal(plan.plan.friends.length, 1)
  assert.deepEqual(plan.plan.guests, [0, 1, 3])
  assert.equal(audience.count('wedding'), 0)
  for (const client of [owner, audience, visitor]) client.close()
  console.log('Kvisti · shared room, flight, editable trades, revisions, declined and accepted wedding invitations OK')
  // New egg histories are transmitted intact. Keep old clients in the room,
  // but don't let a client without these fields discard them during a trade.
  const flyer = await join('', 3)
  const nest = (await flyer.next('room')).code
  const friend = await join(nest, 3)
  const older = await join(nest, 2)
  await Promise.all([friend.next('room'), older.next('room')])
  const wishes = ['wantMix', 'wantLights', 'wantPark', 'wantBath']
  const hybrid = { kind: 2, stage: 2, progress: 0, wear: 2, mix: 15, plan: ['wantPairs', 'tree', 'wantScoop', 'fish'] }
  const egg = { kind: 0, stage: 0, progress: 1, wear: 0, plan: wishes, lit: 1, mix: 12 }
  for (const pet of [
    { ...hybrid, mix: 99 },
    { ...hybrid, mix: undefined },
    { ...hybrid, stage: 0 },
  ]) {
    flyer.send({ type: 'state', state: { ...state, ride: 4, pet } })
  }
  flyer.send({ type: 'state', state: { ...state, ride: 4, pet: hybrid } })
  const overTown = (await friend.next('state')).peer
  assert.equal(overTown.ride, 4)
  assert.deepEqual(overTown.pet, hybrid)
  assert.equal((await older.next('state')).peer.ride, 3)
  older.send({ type: 'offer', to: 1, mode: 'trade' })
  await older.next('update')
  friend.send({ type: 'state', state: { ...state, pet: egg } })
  assert.deepEqual((await flyer.next('state')).peer.pet, egg)
  friend.send({ type: 'offer', to: 1, mode: 'trade' })
  const crossing = await flyer.next('challenge')
  assert.deepEqual(crossing.offers[0], [{ ...egg, slot: 0 }])
  for (const pet of [
    { ...egg, lit: undefined },
    { ...egg, mix: 11 },
    { ...egg, plan: ['tree', 'wantLights', 'fish', 'home'] },
  ]) {
    friend.send({ type: 'edit', items: [{ ...pet, slot: 0 }], id: crossing.id, revision: 0 })
  }
  for (const pet of [
    { ...egg, plan: ['tree'] },
    { ...egg, lit: 9 },
    { ...egg, mix: 7 },
    { ...egg, plan: ['fish', 'tree', 'wantMix', 'home'] },
  ]) {
    friend.send({ type: 'edit', items: [{ ...pet, slot: 1 }], id: crossing.id, revision: 0 })
  }
  friend.send({
    type: 'edit',
    items: [
      { ...egg, slot: 0 },
      { ...hybrid, slot: 1 },
    ],
    id: crossing.id,
    revision: 0,
  })
  assert.deepEqual((await flyer.next('challenge')).offers[0], [
    { ...egg, slot: 0 },
    { ...hybrid, slot: 1 },
  ])
  friend.send({ type: 'state', state: { ...state, pet: { ...egg, lit: undefined } } })
  assert.equal((await flyer.next('cancel')).id, crossing.id)
  for (const client of [flyer, friend, older]) client.close()
  console.log('Kvisti · hybrid flight, old client compatibility, validated plans and half-lit offers OK')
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
