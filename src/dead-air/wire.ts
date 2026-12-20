import type { Mode } from './engine'
// Missing = 1. Version 2 added standing starts. Version 3 keeps
// countersteer at the rail and changes close bumper contacts at the line.
const driveVersion = 3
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
  convoy?: boolean
  echo?: boolean
  desk?: Desk
  promoted?: boolean
  team?: boolean
  code: string
  slot: number
  count: number
  mode: Mode
  aborted: boolean
}

type Receipt = { run: number; frame: number; received: number; seq: number }
type Command = { seq: number; sent: number; at: number; keys: number }
export type Forecast = { frame: number; ticks: number; packets: number[][]; leadPackets: number }

// The normal input stream stays authoritative. This short history is only
// for drawing a disposable copy of the run. Every command has one fixed
// target, even when the latency estimate changes while it's in flight.
class Echo {
  private readonly run: number
  private readonly slot: number
  private packet: number[]
  private seq = 0
  private pending: Command[] = []
  private samples: number[] = []
  private adjusted = 0
  private lead = 1
  private arrived = performance.now()
  private target = 0
  private steady = 0
  private receipt?: Receipt
  private off = false
  frame = 0

  constructor(run: number, room: Room) {
    this.run = run
    this.slot = room.slot
    this.packet = Array(room.count).fill(0)
  }

  private stop() {
    this.off = true
    this.pending.length = 0
    this.receipt = undefined
  }

  private horizon(now: number) {
    // One extra 60 Hz step between packets, up to two missing packets.
    // Never run backwards if a packet arrives late or the lead drops.
    const elapsed = Math.min(5, Math.max(-1, Math.floor(((now - this.arrived) * 60) / 1000)))
    this.target = Math.max(this.target, 2 * this.frame + Math.max(1, 2 * this.lead - 1 + elapsed))
    return this.target
  }

  input(keys: number) {
    if (this.pending.length >= 64) this.stop()
    const seq = ++this.seq
    const at = this.off ? this.frame + 1 : Math.ceil(this.horizon(performance.now()) / 2)
    if (!this.off) this.pending.push({ seq, keys, at, sent: this.frame })
    return { kind: 'keys', run: this.run, keys, seq, at }
  }

  ack(m: Receipt) {
    if (this.off || m.run !== this.run) return
    if (
      this.receipt ||
      m.frame !== this.frame + 1 ||
      !Number.isSafeInteger(m.received) ||
      m.received > m.frame ||
      m.received < Math.max(1, m.frame - 2) ||
      !this.pending.some((c) => c.seq === m.seq)
    )
      return this.stop()
    this.receipt = m
  }

  private sample(transit: number) {
    // Measure up to the first available relay packet. Including time
    // spent waiting for our requested packet would inflate every sample.
    if (transit <= 0) return
    this.samples.push(transit)
    if (this.samples.length > 9) this.samples.shift()
    // During countdown take the median. In play keep the current
    // target while it is still in the middle half of the observations.
    const sorted = this.samples.slice().sort((a, b) => a - b)
    const estimate = (q: number) => {
      const value = sorted[Math.floor(sorted.length * q)]
      return Math.min(10, value === 1 ? 1 : value + 1)
    }
    const lead = this.frame < 48 ? estimate(0.5) : Math.max(estimate(0.25), Math.min(estimate(0.75), this.lead))
    if (this.frame < 48) this.lead = lead
    else if (lead !== this.lead && this.frame - this.adjusted >= 24) {
      this.adjusted = this.frame
      this.lead += Math.sign(lead - this.lead)
    }
  }

  confirm(packet: number[]) {
    this.frame++
    // Filter ordinary jitter. When a delayed batch drains, projecting an
    // entire packet into the future for each arrival would freeze the pose
    // a second time. Re-anchor for gaps and early catch-up packets.
    const now = performance.now()
    const ideal = this.arrived + 1000 / 30
    const error = now - ideal
    this.arrived = this.frame <= 1 || error > 66 || error < -1000 / 60 ? now : ideal + error * 0.06
    this.packet = packet
    if (this.off) return
    // Only retire local commands on the actual mask array they produced.
    // For a tap, the latched mask and the held state can be different.
    let expected = this.steady
    if (this.receipt) {
      const m = this.receipt
      this.receipt = undefined
      const n = this.pending.findIndex((c) => c.seq === m.seq)
      const done = this.pending.splice(0, n + 1)
      const last = done[n]
      this.sample(m.received - last.sent)
      this.steady = last.keys
      expected = done.reduce((mask, c) => mask | c.keys, 0)
    }
    if (packet[this.slot] !== expected || this.pending[0]?.sent < this.frame - 30) this.stop()
  }

  forecast(now: number): Forecast | undefined {
    if (this.off) return
    const ticks = this.horizon(now) - this.frame * 2
    const packets = []
    let cursor = 0
    let held = this.steady
    for (let i = 1; i <= Math.ceil(ticks / 2); i++) {
      const row = this.packet.map((k) => k & 63)
      let latch = 0
      while (cursor < this.pending.length && this.pending[cursor].at <= this.frame + i) {
        held = this.pending[cursor++].keys
        latch |= held
      }
      row[this.slot] = (held | latch) & 63
      packets.push(row)
    }
    return { frame: this.frame, ticks, packets, leadPackets: this.lead }
  }
}

export class Wire {
  private echo?: Echo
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
    socket.onopen = () => {
      if (this.socket !== socket) return
      this.send({
        ...(code ? { kind: 'join', code } : { kind: 'create', mode }),
        desk: 1,
        coast: 1,
        driveVersion,
        brawlVersion,
        tide: 1,
        convoy: 1,
        echo: 1,
      })
    }
    socket.onmessage = (event) => {
      if (this.socket !== socket) return
      const msg = JSON.parse(event.data)
      if (Array.isArray(msg)) {
        this.echo?.confirm(msg)
        // Sample only neutral controls during the two-second countdown.
        // Real presses send their own samples and must never be repeated.
        if (this.echo && this.last <= 0 && this.echo.frame <= 36 && this.echo.frame % 9 === 0)
          this.send(this.echo.input(0))
        onFrame(msg)
      } else if (msg.kind === 'ack') this.echo?.ack(msg)
      else if (msg.kind === 'lobby') {
        clearTimeout(timer)
        this.echo = undefined
        this.room = msg
        onLobby(msg)
      } else if (msg.kind === 'desk' && this.room?.desk) {
        this.room.desk = msg
        onDesk(msg)
      } else if (msg.kind === 'start') {
        this.last = -1
        this.echo =
          this.room?.mode === 'jump' && this.room.echo && this.room.tide && Number.isSafeInteger(msg.run) && msg.run > 0
            ? new Echo(msg.run, this.room)
            : undefined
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
      this.echo = undefined
      this.room = undefined
      onClose(e.code)
    }
  }
  forecast(now = performance.now()) {
    return this.echo?.forecast(now)
  }
  send(data: unknown) {
    if ((data as { kind?: string })?.kind === 'results') this.echo = undefined
    if (this.socket?.readyState === 1) this.socket.send(JSON.stringify(data))
  }
  input(keys: number) {
    if (this.last === keys) return
    this.last = keys
    this.send(this.echo?.input(keys) ?? { kind: 'keys', keys })
  }
  close() {
    this.echo = undefined
    const socket = this.socket
    this.socket = undefined
    this.room = undefined
    socket?.close()
  }
}
