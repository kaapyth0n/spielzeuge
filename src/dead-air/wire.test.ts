import { afterEach, expect, it, vi } from 'vitest'
import { Wire } from './wire'

afterEach(() => vi.unstubAllGlobals())

function connection(echo = true) {
  let now = 0
  vi.stubGlobal('performance', { now: () => now })
  vi.stubGlobal('location', { protocol: 'http:', host: 'localhost' })
  const outgoing: { kind: string; keys: number; seq: number; at: number }[] = []
  vi.stubGlobal(
    'WebSocket',
    class {
      readyState = 1
      send(raw: string) {
        outgoing.push(JSON.parse(raw))
      }
      close() {}
    }
  )
  const wire = new Wire()
  const frames: number[][] = []
  const open = () => {
    wire.open('jump', '', vi.fn(), vi.fn(), (k) => frames.push(k), vi.fn(), vi.fn())
    const ws = wire.socket!
    ws.onopen!({} as Event)
    const accept = (data: unknown) => ws.onmessage!({ data: JSON.stringify(data) } as MessageEvent)
    accept({ kind: 'lobby', slot: 1, count: 2, mode: 'jump', tide: true, echo })
    accept({ kind: 'start', seed: 42, ...(echo ? { run: 1 } : {}) })
    return accept
  }
  const accept = open()
  const ack = (seq: number, frame: number, received = frame) => accept({ kind: 'ack', run: 1, seq, frame, received })
  const deliver = (ms: number, keys = 0) => {
    now += ms
    accept([2, keys])
  }
  return { wire, accept, open, outgoing, frames, ack, deliver, wait: (ms: number) => (now += ms) }
}

it('separates the brief OR latch, the held key and repeated masks, including an input between ACK and frame', () => {
  const { wire, ack, frames, deliver, outgoing } = connection()
  wire.input(82)
  wire.input(2)
  expect(wire.forecast()?.packets).toEqual([[0, 18]])
  ack(2, 1)
  wire.input(82)
  expect(outgoing.at(-1)?.seq).toBe(3)
  deliver(33, 82)
  expect(frames).toEqual([[2, 82]])
  expect(wire.forecast()?.packets).toEqual([[2, 18]])
  ack(3, 2)
  deliver(33, 82)
  wire.input(16)
  wire.input(0)
  ack(5, 3)
  deliver(33, 16)
  expect(wire.forecast()?.packets.every((p) => p[1] === 0)).toBe(true)
  expect(frames).toEqual([
    [2, 82],
    [2, 82],
    [2, 16],
  ])
})

it('samples actual transit time, advances between packets, freezes on a gap and never retimes a pending command', () => {
  const { wire, outgoing, ack, deliver, wait } = connection()
  wire.input(0)
  // Each ACK arrives after eight packets in transit and up to two waiting.
  for (let frame = 1; frame <= 60; frame++) {
    if (frame === 8) ack(1, 8)
    if (frame === 18) ack(2, 18, 17)
    if (frame === 27) ack(3, 27, 26)
    if (frame === 36) ack(4, 36, 35)
    if (frame === 45) ack(5, 45, 44)
    deliver(1000 / 30)
  }
  expect(outgoing.map((m) => m.kind)).toEqual(['create', ...Array(5).fill('keys')])
  expect(wire.forecast()).toMatchObject({ frame: 60, leadPackets: 9, ticks: 17 })
  wait(17)
  expect(wire.forecast()?.ticks).toBe(18)
  wait(20)
  wire.input(16)
  expect(outgoing.at(-1)?.at).toBe(70)
  expect(wire.forecast()?.packets.at(-1)).toEqual([2, 16])
  wait(1200)
  expect(wire.forecast()?.ticks).toBe(22)
  deliver(0)
  expect(wire.forecast()?.ticks).toBe(20)
  expect(wire.forecast()?.packets.map((k) => k[1])).toEqual([...Array(8).fill(0), 16, 16])
  expect(outgoing.at(-1)?.at).toBe(70)
})

it('resumes on the first paint after a stalled batch instead of delaying the clock twice', () => {
  const { wire, ack, deliver, wait } = connection()
  wire.input(2)
  ack(1, 1)
  for (let i = 0; i < 3; i++) deliver(33, 2)
  wait(134)
  const before = wire.forecast()!
  for (let i = 0; i < 4; i++) deliver(0, 2)
  const drained = wire.forecast()!
  expect(drained.frame * 2 + drained.ticks).toBeGreaterThan(before.frame * 2 + before.ticks)
  wait(17)
  expect(wire.forecast()?.ticks).toBe(drained.ticks + 1)
})

it('keeps authoritative masks flowing after an invalid receipt, overflow or stale socket', () => {
  const { wire, outgoing, frames, accept, open, ack, deliver } = connection()
  wire.input(2)
  ack(1, 8)
  expect(wire.forecast()).toBeUndefined()
  deliver(33, 2)
  const next = open()
  accept([2, 16])
  expect(frames).toEqual([[2, 2]])
  for (let i = 0; i < 70; i++) wire.input(i % 2)
  expect(wire.forecast()).toBeUndefined()
  expect(outgoing.at(-1)?.seq).toBe(70)
  next([2, 1])
  expect(frames).toEqual([
    [2, 2],
    [2, 1],
  ])
  next({ kind: 'lobby', mode: 'jump', echo: true, tide: true, count: 2, slot: 0 })
  next({ kind: 'start', seed: 5, run: 2 })
  expect(wire.forecast()?.frame).toBe(0)
  next({ kind: 'ack', frame: 1, seq: 70, run: 1, received: 1 })
  next([0, 0])
  expect(wire.forecast()?.frame).toBe(1)
  wire.send({ kind: 'results' })
  expect(wire.forecast()).toBeUndefined()
  wire.close()
})

it('sends unmodified input to older relays', () => {
  const { wire, outgoing, deliver, frames } = connection(false)
  wire.input(16)
  wire.input(16)
  wire.input(0)
  expect(wire.forecast()).toBeUndefined()
  expect(outgoing.slice(1)).toEqual([
    { kind: 'keys', keys: 16 },
    { kind: 'keys', keys: 0 },
  ])
  deliver(33, 16)
  expect(frames).toEqual([[2, 16]])
})

it('never repeats a held press to calibrate during countdown or carries it into the next match', () => {
  const { wire, outgoing, ack, deliver, accept } = connection()
  wire.input(18)
  ack(1, 1)
  for (let frame = 1; frame <= 60; frame++) deliver(33, 18)
  expect(outgoing.slice(1).map((m) => m.keys)).toEqual([18])
  expect(wire.forecast()?.packets.at(-1)).toEqual([2, 18])
  wire.input(0)
  ack(2, 61)
  deliver(33)
  expect(wire.forecast()?.packets.at(-1)).toEqual([2, 0])
  accept({ kind: 'lobby', mode: 'jump', slot: 1, count: 2, tide: true, echo: true })
  expect(wire.forecast()).toBeUndefined()
  accept({ kind: 'start', seed: 42, run: 2 })
  wire.input(0)
  expect(outgoing.at(-1)).toMatchObject({ run: 2, keys: 0, seq: 1 })
  expect(wire.forecast()?.packets).toEqual([[0, 0]])
})
