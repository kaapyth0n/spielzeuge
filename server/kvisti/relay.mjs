// Private groups only. Nothing written to disk, no lookup by name, no message history.
// The relay retains only live player state, active challenges and invitations.
import { createServer } from 'node:http'
import { hasWings, identical, validPlan, wingHelper } from './companion.ts'
import { randomInt } from 'node:crypto'
import { WebSocketServer, WebSocket } from 'ws'

const server = createServer((req, res) => {
  res.writeHead(req.url === '/kvisti/health' ? 200 : 404, {
    'Content-Type': 'text/plain',
    'Cache-Control': 'no-store',
  })
  res.end('KVISTI\n')
})
const sockets = new WebSocketServer({
  server,
  path: '/kvisti/wire',
  maxPayload: 192 * 1024,
  perMessageDeflate: false,
  verifyClient: ({ origin }) => !process.env.ORIGIN || origin === process.env.ORIGIN,
})
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const rooms = new Map()
const phrases = new Set(['hi', 'come', 'play', 'wow', 'thanks', 'bye'])
function invite() {
  let code
  do {
    code = Array.from({ length: 8 }, () => alphabet[randomInt(alphabet.length)]).join('')
  } while (rooms.has(code))
  return code
}
function send(ws, data) {
  if (ws.bufferedAmount > 512 * 1024) return ws.terminate()
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data))
}
function broadcast(room, data, except) {
  for (const ws of room.members) if (ws !== except) send(ws, data)
}
const listening = (room) => room.members.filter((p) => p.radio).map((p) => p.id)
// Players who opened a previous build can finish a session safely. They
// don't know the new species and wardrobe indices or the indoor maps.
function visiblePeer(other, viewer) {
  const p = other.state
  if (viewer.modern) return !viewer.wishes && p.ride === 4 && p.pet.mix ? { ...p, ride: 3 } : p
  const { style, pet, ride, area, x } = p
  return {
    ...p,
    home: undefined,
    x: area >= 5 ? 100 : x,
    ride: ride === 4 ? 3 : ride,
    style: {
      ...style,
      face: style.face % 6,
      outfit: style.outfit % 12,
      bottom: style.bottom % 8,
      accessory: style.accessory % 6,
    },
    pet: pet.kind < 8 ? pet : { ...pet, kind: 0 },
  }
}
function roster(room) {
  for (const ws of room.members)
    send(ws, {
      type: 'room',
      code: room.code,
      id: ws.id,
      host: room.members[0].id,
      peers: room.members.filter((p) => p !== ws).map((p) => visiblePeer(p, ws)),
      listening: listening(room),
    })
}
function join(ws, msg) {
  const state = avatar(msg.state)
  if (!state || typeof msg.code !== 'string') return ws.close(4003)
  let room
  if (msg.code === '') {
    room = { code: invite(), members: [], seq: 0 }
    rooms.set(room.code, room)
  } else {
    room = rooms.get(msg.code)
    if (!room) return ws.close(4001)
    if (room.members.length >= 6) return ws.close(4002)
  }
  ws.id = [1, 2, 3, 4, 5, 6].find((id) => !room.members.some((p) => p.id === id))
  ws.wishes = msg.version === 3
  ws.modern = msg.version === 2 || ws.wishes
  ws.room = room
  ws.state = { ...state, id: ws.id }
  room.members.push(ws)
  roster(room)
}
function leave(ws) {
  const room = ws.room
  if (!room) return
  if (ws.game) finish(ws.game, { type: 'cancel' })
  if (room.wedding?.invited.has(ws)) {
    if (room.wedding.host === ws) finishWedding(room)
    else {
      room.wedding.invited.delete(ws)
      room.wedding.going.delete(ws)
      updateWedding(room)
    }
  }
  room.members.splice(room.members.indexOf(ws), 1)
  ws.room = null
  if (!room.members.length) rooms.delete(room.code)
  else roster(room)
}
const index = (n, length) => Number.isInteger(n) && n >= 0 && n < length
const styles = { skin: 6, hair: 10, cut: 8, face: 16, outfit: 22, bottom: 12, accessory: 10, iris: 8 }
function companion(raw) {
  if (!raw) return
  const { kind, stage, wear, progress = 0, plan, lit, mix } = raw
  if (!index(kind, 16) || !index(stage, 3) || !index(wear, 5) || !index(progress, 4)) return
  const pet = { kind, stage, wear, progress }
  if (mix !== undefined) {
    if (!wingHelper(mix) || mix === kind) return
    pet.mix = mix
  }
  if (plan !== undefined) {
    if (!validPlan(plan, pet)) return
    pet.plan = plan
  }
  if (lit !== undefined) {
    if (lit !== 1 || pet.plan?.[progress] !== 'wantLights') return
    pet.lit = lit
  }
  return pet
}
function avatar(s) {
  if (!s?.pet || !s.style || !index(s.ride, 5)) return
  const { x, y, z, yaw, speed, ride } = s
  const pet = companion(s.pet)
  if (![x, y, z, yaw, speed].every((n) => Number.isFinite(n) && Math.abs(n) <= 10000)) return
  if (!pet || (ride === 4 && (pet.stage !== 2 || !hasWings(pet.kind, pet.mix)))) return
  const style = {}
  for (const [key, count] of Object.entries(styles)) {
    if (key === 'iris' && s.style.iris === undefined) {
      style.iris = 0
      continue
    }
    if (!index(s.style[key], count)) return
    style[key] = s.style[key]
  }
  const home =
    s.area === 7 &&
    index(s.home?.owner, 7) &&
    index(s.home?.wall, 6) &&
    Array.isArray(s.home?.layout) &&
    s.home.layout.length === 6 &&
    s.home.layout.every((n) => index(n, 10))
      ? { owner: s.home.owner, wall: s.home.wall, layout: s.home.layout }
      : undefined
  return {
    active: index(s.active, s.total) ? s.active : 0,
    home,
    x,
    y,
    z,
    yaw,
    area: index(s.area, 32) ? s.area : x > 60 ? 1 : 0,
    speed: Math.max(0, Math.min(1, speed)),
    style,
    ride,
    total: index(s.total, 1000000) ? s.total : 0,
    jump: !!s.jump,
    wave: !!s.wave,
    dance: !!s.dance,
    pet,
  }
}

// Each challenge has two fixed participants and its own ID to reject stale taps.
// A pet trade never substitutes a pet changed after the offer.
function update(game) {
  const { id, mode, accepted, board, turn, pets } = game
  for (const ws of game.pair)
    send(ws, {
      type: 'challenge',
      id,
      mode,
      accepted,
      board,
      turn,
      pets,
      offers: game.offers,
      revision: game.revision,
      ids: game.pair.map((p) => p.id),
      picked: game.picks.has(ws),
    })
}
function finish(game, result) {
  clearTimeout(game.timer)
  for (const ws of game.pair) {
    ws.game = null
    send(ws, { ...result, id: game.id })
  }
}
function offer(ws, msg) {
  const other = ws.room.members.find((p) => p.id === msg.to)
  if (!other || other === ws || ws.game || other.game || !['grid', 'trade', 'duel'].includes(msg.mode)) {
    return send(ws, { type: 'busy' })
  }
  const pair = [ws, other]
  const pets = pair.map((p) => p.state.pet)
  if (msg.mode !== 'grid' && pair.some((p) => !p.state.total)) return send(ws, { type: 'busy' })
  const editable = msg.mode === 'trade' && pair.every((p) => p.modern)
  // A previous app build cannot keep the wings or the half-finished wish on receipt.
  if (msg.mode !== 'grid' && (ws.modern !== other.modern || ws.wishes !== other.wishes))
    return send(ws, { type: 'update' })
  if (!editable && msg.mode !== 'grid' && pets.some((p) => p.kind === 7)) return send(ws, { type: 'rare' })
  const game = {
    id: ++ws.room.seq,
    mode: msg.mode,
    pair,
    offers: editable
      ? pair.map((p) => (p.state.pet.kind === 7 ? [] : [{ ...p.state.pet, slot: p.state.active }]))
      : undefined,
    revision: editable ? 0 : undefined,
    pets,
    accepted: false,
    board: Array(9).fill(0),
    turn: ws.id,
    picks: new Map(),
  }
  game.timer = setTimeout(() => finish(game, { type: 'cancel' }), editable ? 180000 : 60000)
  ws.game = other.game = game
  update(game)
}
// Only send the actual offer. Collections and saves remain on each device.
function validateOffer(items, state) {
  if (!Array.isArray(items) || items.length > 3) return
  const slots = new Set()
  const clean = []
  for (const entry of items) {
    const slot = entry?.slot
    const pet = companion(entry)
    if (!pet || !index(slot, state.total) || slots.has(slot) || pet.kind === 7) return
    if (slot === state.active && !identical(pet, state.pet)) return
    slots.add(slot)
    clean.push({ slot, ...pet })
  }
  return clean
}
function updateWedding(room) {
  const { host, id, invited, going } = room.wedding
  for (const p of invited)
    send(p, { type: 'wedding', action: 'invite', id, leader: host.id, accepted: going.has(p), count: going.size })
}
function finishWedding(room, plan) {
  const { host, id, invited, going, timer } = room.wedding
  clearTimeout(timer)
  room.wedding = null
  for (const p of invited) {
    if (plan && (going.has(p) || p === host)) send(p, { type: 'wedding', action: 'start', id, plan })
    else send(p, { type: 'wedding', action: 'end', id })
  }
}
function wedding(ws, msg) {
  const room = ws.room
  const party = room.wedding
  if (msg.action === 'invite') {
    if (party || Date.now() - ws.lastInvite < 5000 || ws.game) return send(ws, { type: 'busy' })
    const invited = new Set(room.members.filter((p) => p.modern && !p.game))
    if (invited.size < 2) return send(ws, { type: 'busy' })
    ws.lastInvite = Date.now()
    const timer = setTimeout(() => finishWedding(room), 90000)
    room.wedding = { host: ws, id: ++room.seq, invited, going: new Set(), timer }
    return updateWedding(room)
  }
  if (!party || msg.id !== party.id || !party.invited.has(ws)) return
  if (ws === party.host) {
    if (msg.action === 'cancel') return finishWedding(room)
    if (msg.action !== 'start') return
    const { partner, guests } = msg
    if (
      !index(partner, 16) ||
      !Array.isArray(guests) ||
      guests.length > 6 ||
      new Set(guests).size !== guests.length ||
      !guests.every((i) => index(i, 16) && i !== partner)
    )
      return
    return finishWedding(room, {
      host: ws.state.style,
      partner,
      guests,
      friends: [...party.going].map((p) => p.state.style),
    })
  }
  if (msg.action === 'join' && !ws.game) party.going.add(ws)
  else if (msg.action === 'decline') {
    party.going.delete(ws)
    party.invited.delete(ws)
    send(ws, { type: 'wedding', action: 'end', id: party.id })
  } else return
  updateWedding(room)
}
const triples = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]
function challenge(ws, msg) {
  const game = ws.game
  if (!game || game.id !== msg.id) return
  if (msg.type === 'cancel') return finish(game, { type: 'cancel' })
  const [a, b] = game.pair
  if (game.mode === 'trade') {
    if (game.offers) {
      if (msg.revision !== game.revision) return update(game)
      if (msg.type === 'edit') {
        const items = validateOffer(msg.items, ws.state)
        if (!items) return
        game.offers[ws === a ? 0 : 1] = items
        game.accepted = false
        game.revision++
        return update(game)
      }
      if (!game.offers.every((offer) => offer.length > 0)) return
    }
    // The guest accepts the offer first. The initiator sees the exact pair
    // again and approves the permanent exchange as a separate final step.
    if (msg.type !== 'accept') return
    if (game.accepted && ws === a) return finish(game, { type: 'swap', offers: game.offers, revision: game.revision })
    if (ws !== b || game.accepted) return
    game.accepted = true
    return update(game)
  }
  if (!game.accepted) {
    if (msg.type !== 'accept' || ws !== b) return
    clearTimeout(game.timer)
    game.timer = setTimeout(() => finish(game, { type: 'cancel' }), 180000)
    game.accepted = true
    return update(game)
  }
  if (msg.type !== 'move') return
  if (game.mode === 'grid') {
    if (game.turn !== ws.id || !index(msg.move, 9) || game.board[msg.move]) return
    game.board[msg.move] = ws.id
    const won = triples.some((t) => t.every((i) => game.board[i] === ws.id))
    if (won || !game.board.includes(0))
      return finish(game, {
        type: 'result',
        winner: won ? ws.id : 0,
        board: game.board,
      })
    game.turn = (ws === a ? b : a).id
    update(game)
  } else if (game.mode === 'duel') {
    if (!index(msg.move, 3) || game.picks.has(ws)) return
    game.picks.set(ws, msg.move)
    if (game.picks.size < 2) return update(game)
    const picks = [game.picks.get(a), game.picks.get(b)]
    const result = (picks[0] - picks[1] + 3) % 3
    finish(game, { type: 'result', winner: [0, a.id, b.id][result], picks })
  }
}

sockets.on('connection', (ws) => {
  if (sockets.clients.size > 256) return ws.close(4002)
  ws.alive = true
  ws.budget = 80
  ws.idle = 0
  ws.lastInvite = ws.lastPhoto = ws.lastChat = ws.lastOffer = 0
  ws.on('pong', () => {
    ws.alive = true
  })
  ws.on('close', () => leave(ws))
  ws.on('error', () => ws.terminate())
  ws.on('message', (data, binary) => {
    if (--ws.budget < 0) return ws.close(4004)
    const room = ws.room
    const now = Date.now()
    if (binary) {
      // Only a live 50 ms packet of mono PCM, and only between opted-in players.
      if (!room || !ws.radio || data.length !== 1600) return
      const packet = Buffer.allocUnsafe(1602)
      packet.writeUInt16LE(ws.id)
      data.copy(packet, 2)
      for (const p of room.members) {
        if (p !== ws && p.radio && p.readyState === WebSocket.OPEN && p.bufferedAmount < 48000) p.send(packet)
      }
      return
    }
    if (data.length > 1024 && (!room || now - ws.lastPhoto < 1500)) return
    let m
    try {
      m = JSON.parse(data)
    } catch {
      return
    }
    if (!m || typeof m.type !== 'string') return
    if (!room) return m.type === 'join' ? join(ws, m) : ws.close(4003)
    ws.idle = 0
    if (m.type === 'state') {
      const state = avatar(m.state)
      if (!state) return
      if (
        ws.game &&
        ws.game.mode !== 'grid' &&
        (!state.total ||
          (ws.game.offers && (state.total !== ws.state.total || state.active !== ws.state.active)) ||
          !identical(state.pet, ws.state.pet))
      ) {
        finish(ws.game, { type: 'cancel' })
      }
      ws.state = { ...state, id: ws.id }
      for (const viewer of room.members)
        if (viewer !== ws) send(viewer, { type: 'state', peer: visiblePeer(ws, viewer) })
    } else if (m.type === 'wedding' && ws.modern) {
      wedding(ws, m)
    } else if (m.type === 'radio') {
      if (ws.radio === (m.on === true)) return
      ws.radio = m.on === true
      broadcast(room, { type: 'radio', listening: listening(room) })
    } else if (m.type === 'chat' && now - ws.lastChat >= 320) {
      if (!phrases.has(m.cue) && !index(m.cue, 8)) return
      ws.lastChat = now
      broadcast(room, { type: 'chat', id: ws.id, cue: m.cue })
    } else if (m.type === 'photo' && now - ws.lastPhoto >= 1500) {
      if (typeof m.photo !== 'string' || !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(m.photo)) return
      ws.lastPhoto = now
      broadcast(room, { type: 'photo', id: ws.id, photo: m.photo })
    } else if (m.type === 'offer' && now - ws.lastOffer >= 500) {
      ws.lastOffer = now
      offer(ws, m)
    } else if (m.type === 'remove' && room.members[0] === ws) {
      const other = room.members.find((p) => p.id === m.to)
      if (!other || other === ws) return
      rooms.delete(room.code)
      room.code = invite()
      rooms.set(room.code, room)
      leave(other)
      other.close(4005)
    } else challenge(ws, m)
  })
})
setInterval(() => {
  for (const ws of sockets.clients) {
    ws.budget = 80
    if (++ws.idle > (ws.room ? 120 : 12)) ws.close(4006)
  }
}, 1000)
setInterval(() => {
  for (const ws of sockets.clients) {
    if (!ws.alive) ws.terminate()
    else {
      ws.alive = false
      ws.ping()
    }
  }
}, 15000)
server.listen(Number(process.env.PORT || 8790), process.env.HOST || '127.0.0.1')
