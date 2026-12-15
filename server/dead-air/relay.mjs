// The clock and input stream are shared. Game logic, art, names and saves stay on the devices.
import { createServer } from 'node:http'
import { randomInt } from 'node:crypto'
import { WebSocketServer, WebSocket } from 'ws'

const server = createServer((req, res) => {
  res.writeHead(req.url === '/dead-air/health' ? 200 : 404, {
    'Content-Type': 'text/plain',
    'Cache-Control': 'no-store',
  })
  res.end('DEAD AIR 89.9\n')
})
const sockets = new WebSocketServer({ server, path: '/dead-air/wire', maxPayload: 256, perMessageDeflate: false })
const modes = new Set(['jump', 'brawl', 'drive', 'side', 'top', 'run', 'fly', 'duel', 'surge'])
const rooms = new Map()
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function invite() {
  let code
  do {
    code = Array.from({ length: 5 }, () => alphabet[randomInt(alphabet.length)]).join('')
  } while (rooms.has(code))
  return code
}
function send(ws, msg) {
  if (ws.bufferedAmount > 64000) return ws.terminate()
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg))
}
// Friends on older builds still share the original quick lobby. The new
// controls arrive only when every seat can draw the same desk.
const hasDesk = (room) => room.players.every((player) => player.desk)
const hasEcho = (room) => room.mode === 'jump' && room.players.every((p) => p.tide && p.echo)
const hasCoast = (room) => room.players.every((player) => player.coast)
// The relay sends inputs only. Different tyre rules would put the same
// cars in different places, even on the original course.
const mixedDrive = (room) =>
  room.mode === 'drive' && room.players.some((s) => s.driveVersion !== room.players[0].driveVersion)
const mixedBrawl = (room) =>
  room.mode === 'brawl' && room.players.some((s) => s.brawlVersion !== room.players[0].brawlVersion)
const course = (room, m) => m.mode === 'drive' && m.breakwater === true && hasCoast(room)
const together = (mode, choice) => choice === true && ['drive', 'top', 'side', 'surge'].includes(mode)
function resetDesk(room) {
  clearTimeout(room.ending)
  room.ending = undefined
  room.take = undefined
  room.lineup = (room.lineup ?? 0) + 1
  room.players.forEach((s) => {
    s.request = undefined
    s.review = false
  })
}
function desk(room) {
  return {
    lineup: room.lineup,
    take: room.take,
    requests: room.players.map((s) => s.request ?? null),
    reviews: room.players.map((s) => !!s.review),
    ending: !!room.ending,
  }
}
function refresh(room) {
  const update = { kind: 'desk', ...desk(room) }
  room.players.forEach((s) => send(s, update))
}
function backToDesk(room) {
  if (room.frame < 0) return
  clearTimeout(room.ending)
  room.ending = undefined
  for (const s of room.players) s.review = false
  if (room.take !== undefined) {
    room.take = room.take < 2 ? room.take + 1 : undefined
    // A request made on the result screen can cue that guest's turn.
    const next = room.players[(room.take ?? 0) % room.players.length]
    if (room.take !== undefined && next.request) {
      room.mode = next.request.mode
      room.team = next.request.team
      room.breakwater = course(room, next.request)
    }
  }
  lobby(room)
}
function lobby(room, aborted = false, promoted = false) {
  room.frame = -1
  // A new seat can still have yesterday's client. Always put everyone
  // on the same road, including after a handover or a mixed-version join.
  room.breakwater = course(room, room)
  room.complete = false
  room.players.forEach((s, i) =>
    send(s, {
      kind: 'lobby',
      slot: i,
      count: room.players.length,
      mode: room.mode,
      code: room.code,
      aborted,
      ...(hasDesk(room) ? { desk: desk(room), promoted } : {}),
      ...(room.team ? { team: true } : {}),
      ...(hasCoast(room) ? { coast: true, breakwater: room.breakwater } : {}),
      ...(mixedDrive(room) ? { mixedDrive: true } : {}),
      // The roof run has a legacy path. Only lift the old dash rules
      // when every peer (and the relay) can agree before the first tick.
      ...(room.mode === 'jump' && room.players.every((p) => p.tide) ? { tide: true } : {}),
      ...((room.mode === 'run' || room.mode === 'fly') && room.players.every((p) => p.convoy) ? { convoy: true } : {}),
      ...(hasEcho(room) ? { echo: true } : {}),
      ...(mixedBrawl(room) ? { mixedBrawl: true } : {}),
    })
  )
}
function leave(ws) {
  const room = ws.room
  if (!room) return
  ws.room = undefined
  const i = room.players.indexOf(ws)
  const keep = hasDesk(room)
  room.players.splice(i, 1)
  resetDesk(room)
  if (!room.players.length || (i === 0 && !keep)) {
    rooms.delete(room.code)
    for (const s of room.players) {
      s.room = undefined
      s.close(4001, 'host left')
    }
  } else lobby(room, room.frame >= 0, i === 0)
}
// Target frames smooth arrival jitter. Never let an input wait for more
// than two extra packets, go backwards or carry into the next round.
// All edges in one bin share the legacy OR latch. Keep the final held
// state separately so that a released tap lasts exactly one packet.
function queueInput(ws, room, m) {
  if (m.run !== room.run || !Number.isSafeInteger(m.seq) || m.seq <= ws.seq || !Number.isSafeInteger(m.at)) return
  ws.seq = m.seq
  const next = room.frame + 1
  const tail = ws.queue.at(-1)
  const at = Math.min(next + 2, Math.max(next, tail?.at ?? 0, m.at))
  const keys = m.keys & 127
  const entry = { at, received: next, seq: m.seq, keys, held: keys }
  if (at === tail?.at) {
    entry.held |= tail.held
    ws.queue[ws.queue.length - 1] = entry
  } else ws.queue.push(entry)
}

sockets.on('connection', (ws, req) => {
  if (sockets.clients.size > 300 || (process.env.ORIGIN && req.headers.origin !== process.env.ORIGIN))
    return ws.close(4003)
  ws.alive = true
  ws.idle = 0
  ws.budget = 100
  ws.on('pong', () => {
    ws.alive = true
  })
  ws.on('error', () => ws.terminate())
  ws.on('close', () => leave(ws))
  ws.on('message', (raw) => {
    if (--ws.budget < 0) return ws.close(4004)
    ws.idle = 0
    let m
    try {
      m = JSON.parse(raw.toString())
    } catch {
      return ws.close(4004)
    }
    if (!m || typeof m !== 'object') return
    let room = ws.room
    if (!room) {
      if (m.kind === 'create' && modes.has(m.mode)) {
        room = { code: invite(), mode: m.mode, players: [], frame: -1 }
        rooms.set(room.code, room)
      } else if (m.kind === 'join') room = rooms.get(m.code)
      if (room?.frame >= 0 && m.desk === 1 && room.players.length < 3) return ws.close(4006, 'in play')
      if (!room || room.players.length >= 3 || room.frame >= 0) return ws.close(4002, 'unavailable')
      ws.room = room
      ws.tide = m.tide === 1
      ws.convoy = m.convoy === 1
      ws.echo = m.desk === 1 && m.echo === 1
      ws.desk = m.desk === 1
      ws.coast = ws.desk && m.coast === 1
      ws.driveVersion = Number.isSafeInteger(m.driveVersion) && m.driveVersion > 0 ? m.driveVersion : 1
      ws.brawlVersion = Number.isSafeInteger(m.brawlVersion) && m.brawlVersion > 0 ? m.brawlVersion : 1
      room.players.push(ws)
      resetDesk(room)
      return lobby(room)
    }
    const host = room.players[0] === ws
    const modern = hasDesk(room)
    if (m.kind === 'keys' && Number.isInteger(m.keys) && room.frame >= 0) {
      if (ws.queue) return queueInput(ws, room, m)
      if (m.run !== undefined) return
      ws.keys = m.keys & (room.mode === 'surge' || modern ? 127 : 63)
      ws.held |= ws.keys
    }
    if (modern && m.kind === 'request' && (m.mode === null || modes.has(m.mode))) {
      ws.request = m.mode
        ? { mode: m.mode, team: together(m.mode, m.team), ...(course(room, m) ? { breakwater: true } : {}) }
        : undefined
      refresh(room)
      return
    }
    // The limit applies to a running simulation. Once all screens have
    // reached results, stop sending empty frames and allow a photo review.
    if (modern && room.frame >= 0 && m.kind === 'results') {
      ws.finished = true
      room.complete = room.players.every((p) => p.finished)
      return
    }
    if (modern && room.frame >= 0 && m.kind === 'review') {
      ws.review = m.active === true
      if (room.ending && !room.players.some((s) => s.review)) backToDesk(room)
      else refresh(room)
      return
    }
    if (modern && host && room.frame < 0 && m.kind === 'set' && room.players.length > 1) {
      if (m.active && room.take === undefined) room.take = 0
      if (!m.active) room.take = undefined
      lobby(room)
      return
    }
    const picker = room.players[(room.take ?? 0) % room.players.length]
    if (m.kind === 'mode' && room.frame < 0 && modes.has(m.mode) && picker === ws) {
      room.mode = m.mode
      room.breakwater = course(room, m)
      room.team = together(m.mode, m.team)
      lobby(room)
    }
    if (!host) return
    if (m.kind === 'start' && room.frame < 0 && room.players.length > 1) {
      if (mixedDrive(room) || mixedBrawl(room)) return lobby(room)
      room.frame = 0
      const seed = randomInt(2 ** 30)
      const echo = hasEcho(room)
      room.run = (room.run ?? 0) + 1
      room.players.forEach((s) => {
        s.finished = false
        s.keys = s.held = s.seq = 0
        s.queue = echo ? [] : undefined
        s.request = undefined
        s.review = false
        send(s, { kind: 'start', seed, ...(echo ? { run: room.run } : {}) })
      })
    }
    if (m.kind === 'end' && room.frame >= 0 && !room.ending) {
      // Give a friend watching a replay a chance to keep the picture.
      // One shared deadline, even when a second replay opens.
      if (modern && room.players.some((s) => s.review)) {
        room.ending = setTimeout(() => backToDesk(room), 8000)
        refresh(room)
      } else backToDesk(room)
    }
  })
})
// 30 packets/s, two fixed simulation steps per packet. Latch taps between packets.
setInterval(() => {
  for (const room of rooms.values()) {
    if (room.frame < 0 || room.complete) continue
    if (++room.frame > 30 * 240) {
      resetDesk(room)
      lobby(room, true)
      continue
    }
    const packet = room.players.map((s) => {
      const next = s.queue?.[0]
      if (next && next.at === room.frame) {
        s.queue.shift()
        s.keys = next.keys
        // Private receipt immediately before the ordinary shared array.
        send(s, { kind: 'ack', run: room.run, frame: room.frame, seq: next.seq, received: next.received })
        return next.held
      }
      const mask = s.keys | s.held
      s.held = 0
      return mask
    })
    for (const s of room.players) send(s, packet)
  }
}, 1000 / 30)
setInterval(() => {
  for (const s of sockets.clients) {
    s.budget = 100
    if (++s.idle > (s.room ? 900 : 12)) s.close(4005)
  }
}, 1000)
setInterval(() => {
  for (const s of sockets.clients) {
    if (!s.alive) {
      s.terminate()
      continue
    }
    s.alive = false
    s.ping()
  }
}, 20000)
server.listen(Number(process.env.PORT || 8789), process.env.HOST || '127.0.0.1')
