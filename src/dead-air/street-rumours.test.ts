import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fresh, Tide } from './tide'
import { PassingTalk } from './street-rumours'

const radio = vi.hoisted(() => ({ revision: 0, pending: false, speaking: false, said: [] as string[] }))
vi.mock('./ui', () => ({
  lang: 'ru',
  sound: {},
  t: (ru: string) => ru,
  voiceBusy: () => radio.pending || radio.speaking,
  get speechRevision() {
    return radio.revision
  },
  say: (text: string) => {
    radio.revision++
    radio.pending = true
    radio.said.push(text)
  },
  hush: () => {
    radio.revision++
    radio.pending = radio.speaking = false
  },
}))
vi.mock('./voice-track', () => ({ pendingLine: () => radio.pending, prepareDialogue: vi.fn() }))
vi.mock('./delivery', () => ({ delivery: { speaking: () => radio.speaking } }))

function corner() {
  const box = { dataset: {}, innerHTML: '' } as HTMLElement
  const p = { ...fresh(), x: 66, z: -41.3, clock: 10 }
  const game = new Tide(p, { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
  const conversation = new PassingTalk()
  const listen = (dt: number) => {
    p.clock += dt
    return conversation.listen(game, box, dt)
  }
  expect(listen(1.3)).toBe(true)
  return { listen, game, box }
}

describe('passing conversation', () => {
  beforeEach(() => {
    radio.revision = 0
    radio.pending = radio.speaking = false
    radio.said = []
  })
  it('keeps captions and gestures in sync until a slow recording and its answer both finish', () => {
    const { listen, box, game } = corner()
    const first = box.innerHTML
    expect(listen(3)).toBe(true)
    radio.pending = false
    radio.speaking = true
    expect(listen(8)).toBe(true)
    expect(radio.said).toHaveLength(1)
    expect(box.innerHTML).toBe(first)
    expect(game.conversation?.speaker).toBe(0)
    radio.speaking = false
    expect(listen(0.1)).toBe(true)
    expect(radio.said).toHaveLength(1)
    expect(listen(0.3)).toBe(true)
    expect(radio.said).toHaveLength(2)
    expect(box.innerHTML).not.toBe(first)
    expect(game.conversation?.speaker).toBe(1)
    radio.pending = false
    radio.speaking = true
    expect(listen(9)).toBe(true)
    radio.speaking = false
    expect(listen(0.4)).toBe(false)
    expect(game.conversation).toBeUndefined()
    expect(listen(8)).toBe(false)
  })
  it('leaves a higher priority call alone and releases the speakers', () => {
    const { listen, game } = corner()
    const revision = ++radio.revision
    expect(listen(6)).toBe(false)
    expect(game.conversation).toBeUndefined()
    expect(radio.revision).toBe(revision)
    expect(radio.pending).toBe(true)
    expect(listen(3)).toBe(false)
    expect(radio.said).toHaveLength(1)
  })
  it('cancels the download on departure and allows another attempt', () => {
    const { listen, game } = corner()
    game.p.x += 8
    expect(listen(1)).toBe(false)
    expect(radio.pending).toBe(false)
    game.p.x -= 8
    expect(listen(2)).toBe(true)
    expect(radio.said[1]).toBe(radio.said[0])
  })
})
