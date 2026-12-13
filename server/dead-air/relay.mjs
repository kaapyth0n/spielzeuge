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
function lobby(room, aborted = false) {
  room.frame = -1
  room.players.forEach((s, i) =>
    send(s, {
      kind: 'lobby',
      slot: i,
      count: room.players.length,
      mode: room.mode,
      code: room.code,
      aborted,
      ...(room.team ? { team: true } : {}),
    })
  )
}
function leave(ws) {
  const room = ws.room
  if (!room) return
  ws.room = undefined
  const i = room.players.indexOf(ws)
  room.players.splice(i, 1)
  if (i === 0) {
    rooms.delete(room.code)
    for (const s of room.players) {
      s.room = undefined
      s.close(4001, 'host left')
    }
  } else lobby(room, room.frame >= 0)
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
      if (!room || room.players.length >= 3 || room.frame >= 0) return ws.close(4002, 'unavailable')
      ws.room = room
      room.players.push(ws)
      return lobby(room)
    }
    const host = room.players[0] === ws
    if (m.kind === 'keys' && Number.isInteger(m.keys) && room.frame >= 0) {
      ws.keys = m.keys & (room.mode === 'surge' ? 127 : 63)
      ws.held |= ws.keys
    }
    if (!host) return
    if (m.kind === 'mode' && room.frame < 0 && modes.has(m.mode)) {
      room.mode = m.mode
      room.team = m.team === true && ['drive', 'top', 'side', 'surge'].includes(m.mode)
      lobby(room)
    }
    if (m.kind === 'start' && room.frame < 0 && room.players.length > 1) {
      room.frame = 0
      const seed = randomInt(2 ** 30)
      room.players.forEach((s) => {
        s.keys = s.held = 0
        send(s, { kind: 'start', seed })
      })
    }
    if (m.kind === 'end' && room.frame >= 0) lobby(room)
  })
})
// 30 packets/s, two fixed simulation steps per packet. Latch taps between packets.
setInterval(() => {
  for (const room of rooms.values()) {
    if (room.frame < 0) continue
    if (++room.frame > 30 * 240) {
      lobby(room, true)
      continue
    }
    const packet = room.players.map((s) => {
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
