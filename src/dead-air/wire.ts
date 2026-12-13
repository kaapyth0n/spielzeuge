import type { Mode } from './engine'
export type Room = { team?: boolean; code: string; slot: number; count: number; mode: Mode; aborted: boolean }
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
    onClose: (n: number) => void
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
    socket.onopen = () => this.send(code ? { kind: 'join', code } : { kind: 'create', mode })
    socket.onmessage = (event) => {
      if (this.socket !== socket) return
      const msg = JSON.parse(event.data)
      if (Array.isArray(msg)) onFrame(msg)
      else if (msg.kind === 'lobby') {
        clearTimeout(timer)
        this.room = msg
        onLobby(msg)
      } else if (msg.kind === 'start') {
        this.last = -1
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
