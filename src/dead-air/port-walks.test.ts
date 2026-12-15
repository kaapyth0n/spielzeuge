import { afterEach, describe, expect, it, vi } from 'vitest'
import { sites } from './port'
import { walkApproaches } from './port-walk-spots'
import { fresh, readPort, Tide, type Port } from './tide'
import { walkNotes, walkCount, walkLine, walkRiff } from './walk-phrase'

const party = (id: number, save: Partial<Port> = {}) => {
  const { x, z } = sites[id + 28]
  const p = { ...fresh(), x, z, ...save }
  const crew = {
    hero: (id + 1) % 3,
    xp: 0,
    cash: 0,
    relations: Array(6).fill(0),
    gear: [0, 0, 0],
    sleeve: { scenes: Array.from({ length: 6 }, () => ({ heart: 1, trust: 0 })) },
  }
  const inform = vi.fn()
  const g = new Tide(p, crew, inform)
  return { p, crew, g, inform }
}
function load(data: unknown) {
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(data) })
  return readPort()
}
afterEach(() => vi.unstubAllGlobals())

describe('The six walks', () => {
  for (const id of [0, 1, 2, 3, 4, 5]) {
    it.each([0, 1])(
      `keeps the recorded pattern for partner ${id}, choice %i, through mid-scene and final reloads`,
      (answer) => {
        const { g, p, inform } = party(id)
        expect(g.stroll(id)).toBe(true)
        expect(inform.mock.calls[0][0].message).toBe(walkLine(id, 'go'))
        g.ride()
        expect(inform.mock.calls[1][0].message).toBe(walkLine(id, 'wait'))
        g.ride()
        expect(inform.mock.calls[2][0].message).toBe(walkLine(id, 'follow'))
        g.duet(id, 0)
        g.duet(id, 1)
        expect(walkCount(p, id)).toBe(2)
        const { g: live, p: state, crew } = party(id, load(p))
        expect(state.out).toBe(id)
        expect(live.duet(id, 0)).toBe(2)
        expect(live.duet(id, 1)).toBe(3)
        expect(walkNotes(state, id)).toBe(10)
        expect(state.memories).toBe(0)
        expect(crew.cash + crew.xp + state.reserve).toBe(0)
        expect(live.remember(2)).toBe(false)
        expect(live.remember(answer)).toBe(true)
        expect(crew.cash).toBe(answer ? 0 : 150)
        expect(crew.xp).toBe(100)
        expect(state.reserve).toBe(answer)
        expect(crew.relations[id]).toBe(1)
        expect(crew.sleeve.scenes[id]).toEqual({ heart: 1, trust: 0 })
        expect(state.out).toBe(-1)
        expect(state.memories).toBe(1 << id)
        expect(state.answers).toBe(answer << id)
        expect(live.stroll(id)).toBe(false)
        const replay = new Tide(load(state), crew, inform)
        expect(replay.walkTrace()).toBe(id)
        expect(replay.visible(id + 28)).toBe(false)
        expect(replay.followTrace(id)).toBe(sites[id + 28].name)
        expect(replay.destination).toBe(id + 28)
        expect(load(replay.p).target).toBe(id + 28)
        expect(walkNotes(replay.p, id)).toBe(10)
        Object.assign(replay.p, walkApproaches[id])
        expect(replay.walkTrace()).toBe(id)
        const before = JSON.stringify([replay.p, crew])
        expect(replay.remember(answer)).toBe(false)
        expect(replay.duet(id, 1)).toBe(-1)
        expect(JSON.stringify([replay.p, crew])).toBe(before)
      }
    )
    it(`can skip all gestures and inspect a legacy save at site ${id}`, () => {
      const { g, p } = party(id)
      g.stroll(id)
      expect(g.remember(0)).toBe(true)
      expect(walkCount(p, id)).toBe(0)
      expect(walkRiff(p, id)).toBe(0)
      const { g: old } = party(id, load({ ...p, memories: 63, answers: 21, motifs: undefined }))
      expect(old.walkTrace()).toBe(id)
      expect(walkNotes(old.p, id)).toBe(id % 2 ? 6 : 9)
      expect(old.p.motifs).toBe(0)
      expect(old.p.memories).toBe(63)
    })
  }
  it('transcribes each possible walk into a distinct eight-pad synth row after the answer', () => {
    const rows = new Set<number>()
    for (let pattern = 0; pattern < 16; pattern++) {
      const { g, p } = party(2)
      g.stroll(2)
      for (let beat = 0; beat < 4; beat++) g.duet(2, pattern & (1 << beat) ? 1 : 0)
      expect(walkRiff(p, 2)).toBe(0)
      g.remember(1)
      const riff = walkRiff(load(p), 2)
      for (let beat = 0; beat < 4; beat++) expect((riff >> (2 * beat)) & 3).toBe(1 + ((pattern >> beat) & 1))
      rows.add(riff)
    }
    expect(rows.size).toBe(16)
  })
  it('keeps all six patterns distinct and a fifth input starts a fresh phrase', () => {
    const { g, p, crew } = party(0)
    for (let id = 0; id < 6; id++) {
      const { x, z } = sites[id + 28]
      Object.assign(p, { x, z })
      crew.hero = (id + 1) % 3
      expect(g.stroll(id)).toBe(true)
      for (const v of [0, 0, 1, 1] as const) g.duet(id, v)
      for (let j = 0; j < 4; j++) expect(g.duet(id, (id * 3) & (1 << j) ? 1 : 0)).toBe(j)
      expect(g.remember(id % 2)).toBe(true)
    }
    const state = load(p)
    expect(state.memories).toBe(63)
    expect(state.answers).toBe(42)
    for (let i = 0; i < 6; i++) expect(walkNotes(state, i)).toBe(i * 3)
  })
  it('respects a broken promise even if it happened during a walk', () => {
    const { g, p, crew } = party(3)
    expect(g.stroll(3)).toBe(true)
    crew.sleeve.scenes[3].trust = 1
    expect(g.remember(1)).toBe(false)
    g.checkWalk()
    expect(p.out).toBe(-1)
    expect(g.stroll(3)).toBe(false)
    expect(p.reserve + crew.xp + crew.cash).toBe(0)
    crew.sleeve.scenes[3].trust = 2
    expect(g.stroll(3)).toBe(true)
    expect(g.remember(1)).toBe(true)
    expect(crew.sleeve.scenes[3].trust).toBe(2)
  })
  it('mends a stale outing without repaying it or wiping an unrelated escort', () => {
    const { p } = party(4)
    const save = load({
      ...p,
      memories: 80,
      answers: 63,
      motifs: 'bad',
      out: 4,
      escort: 0,
      waiting: true,
      van: [{ x: p.x, z: p.z }],
    })
    expect(save).toMatchObject({ out: -1, memories: 16, answers: 16, motifs: 0, escort: 0, waiting: true })
    const { g } = party(4, save)
    expect(g.walkTrace()).toBe(-1)
    expect(g.remember(1)).toBe(false)
    expect(g.p.escort).toBe(0)
  })
  it('rejects a missing companion, the active hero and distant parties', () => {
    const { p, g, crew } = party(0)
    expect(g.stroll(crew.hero)).toBe(false)
    expect(g.stroll(6)).toBe(false)
    expect(g.stroll(0)).toBe(true)
    p.van = []
    expect(g.remember(1)).toBe(false)
    p.van = [{ x: p.x - 8, z: p.z }]
    expect(g.remember(1)).toBe(false)
    crew.hero = 0
    g.checkWalk()
    expect(p.out).toBe(-1)
  })
  it('never overrides the drawbridge control or any regular site', () => {
    const { g, p } = party(5, { memories: 63, x: -7.2, z: 10.5 })
    expect(g.nearest()).toBe(5)
    expect(g.walkTrace()).toBe(-1)
    for (let i = 0; i < 28; i++) {
      const { x, z } = sites[i]
      Object.assign(p, { x, z, below: i >= 23 })
      p.memories = 0
      const usual = g.nearest()
      p.memories = 63
      expect(g.nearest()).toBe(usual)
      expect(g.walkTrace()).toBe(-1)
    }
  })
  it.each([{ job: 1 }, { escort: 0 }, { train: 2 }, { below: true }, { ride: true }, { out: 3 }])(
    'stays out of the way during %o',
    (busy) => {
      const { g } = party(4, { memories: 16, ...busy })
      expect(g.walkTrace()).toBe(-1)
      expect(g.visible(32)).toBe(false)
    }
  )
})
