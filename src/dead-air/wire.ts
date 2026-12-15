import type { Mode } from './engine'
// Clients before the standing start and new corner physics sent no version.
const driveVersion = 2
const brawlVersion = 2
export type RequestSide = { mode: Mode; team: boolean; breakwater?: boolean }
export type Desk = {
  lineup: number
  take?: number
  requests: (RequestSide | null)[]
  reviews: boolean[]
  ending: boolean
}
export type Room = {
  coast?: boolean
  breakwater?: boolean
  mixedDrive?: boolean
  mixedBrawl?: boolean
  tide?: boolean
  desk?: Desk
  promoted?: boolean
  team?: boolean
  code: string
  slot: number
  count: number
  mode: Mode
  aborted: boolean
}
export class Wire {
  socket?: WebSocket
  room?: Room
  last = -1
  open(
    mode: Mode,
    code: string,
    onLobby: (r: Room) => void,
    onStart: (n: number) => void,
    onFrame: (k: number[]) => void,
    onClose: (n: number) => void,
    onDesk: (desk: Desk) => void
  ) {
    this.close()
    let socket: WebSocket
    try {
      socket = this.socket = new WebSocket(
        (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/dead-air/wire'
      )
    } catch {
      onClose(0)
      return
    }
    const timer = setTimeout(() => {
      if (socket === this.socket && !this.room) socket.close()
    }, 9000)
    socket.onopen = () =>
      this.send({
        ...(code ? { kind: 'join', code } : { kind: 'create', mode }),
        desk: 1,
        coast: 1,
        driveVersion,
        brawlVersion,
        tide: 1,
      })
    socket.onmessage = (event) => {
      if (this.socket !== socket) return
      const msg = JSON.parse(event.data)
      if (Array.isArray(msg)) onFrame(msg)
      else if (msg.kind === 'lobby') {
        clearTimeout(timer)
        this.room = msg
        onLobby(msg)
      } else if (msg.kind === 'desk' && this.room?.desk) {
        this.room.desk = msg
        onDesk(msg)
      } else if (msg.kind === 'start') {
        this.last = -1
        const desk = this.room?.desk
        if (desk) {
          desk.requests.fill(null)
          desk.reviews.fill(false)
          desk.ending = false
        }
        onStart(msg.seed)
      }
    }
    socket.onclose = (e) => {
      clearTimeout(timer)
      if (this.socket !== socket) return
      this.socket = undefined
      this.room = undefined
      onClose(e.code)
    }
  }
  send(data: unknown) {
    if (this.socket?.readyState === 1) this.socket.send(JSON.stringify(data))
  }
  input(keys: number) {
    if (this.last === keys) return
    this.last = keys
    this.send({ kind: 'keys', keys })
  }
  close() {
    const socket = this.socket
    this.socket = undefined
    this.room = undefined
    socket?.close()
  }
}
