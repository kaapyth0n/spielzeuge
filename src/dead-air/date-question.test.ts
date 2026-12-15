import { afterEach, describe, expect, it, vi } from 'vitest'
import { askQuestion, questionFor } from './date-question'
import { sites } from './port'
import { calls, eventFor, receiveCall } from './port-stories'
import { restore, SAVE } from './profile'
import { choose, emptySleeve, readSleeve, recordField } from './sleeve'
import { fresh, PORT_SAVE, readPort, Tide } from './tide'
import { recordedLine } from './voice-track'
import { walkLine } from './walk-phrase'

const crewNames = ['vega', 'ruslan', 'kira', 'sol', 'grom', 'nika']
const messages = [24, 13, 12, 16, 14, 19]
const setup = (id: number) => {
  const p = fresh()
  const crew = { ...restore(), hero: (id + 1) % 3 }
  const g = new Tide(p, crew, () => {})
  const reload = () => {
    const data: Record<string, string> = { [PORT_SAVE]: JSON.stringify(p), [SAVE]: JSON.stringify(crew) }
    vi.stubGlobal('localStorage', { getItem: (key: string) => data[key] ?? null })
    return new Tide(readPort(), restore(), () => {})
  }
  return { g, p, crew, q: crew.sleeve.scenes[id], reload }
}
afterEach(() => vi.unstubAllGlobals())

describe('Personal questions after calls and walks', () => {
  for (const [id, name] of crewNames.entries()) {
    it('lets ' + name + ' reply to the right incident just once, including after a reload', () => {
      const { g, p, crew, q, reload } = setup(id)
      // Already through Nika’s opening call. Let the normal city rules pick
      // the next message, not just a bit injected into an empty inbox.
      p.inbox = p.heard = 1 << 30
      if (id === 0) {
        p.ride = true
        g.speed = 16
      } else {
        // Stand in range of the call but outside the site interaction.
        const [x, z] = [
          [-31, 44],
          [-31, 44],
          [-31, -44],
          [-75, -44],
          [-22, 19],
        ][id - 1]
        Object.assign(p, { x, z })
        expect(g.nearest()).toBe(-1)
        if (id === 1) {
          p.saved = 1
          // The invitation to power the clinic comes first.
          const first = eventFor(g)!
          expect(first.id).toBe(29)
          receiveCall(g, first)
        }
        if (id === 2) p.packages = 1
      }
      const cue = eventFor(g)!
      expect(cue).toMatchObject({ id: messages[id], person: id })
      expect(askQuestion(g, id)).toBeUndefined()
      receiveCall(g, cue)
      const invitation = questionFor(g, id)!
      expect(invitation).toMatchObject({ source: 'call', response: { id: 'meet-' + name + '-call', speaker: name } })
      expect(p.heard).toBe(1 << 30)
      expect(q.replied).toBe(false)
      expect(crew.relations[id]).toBe(0)
      crew.relations[id] = 1
      const later = questionFor(g, id)!
      for (const lang of ['ru', 'de', 'en'] as const) {
        expect(invitation.prompt[lang]).toContain('?')
        expect(recordedLine(cue.line[lang], lang)).toBe('meet-' + name + '-incoming')
        expect(recordedLine(invitation.response[lang], lang)).toBe('meet-' + name + '-call')
        expect(later.prompt[lang]).toContain('?')
        expect(invitation.prompt[lang]).not.toBe(later.prompt[lang])
      }
      crew.relations[id] = 0
      q.slight = 1
      expect(askQuestion(g, id)).toEqual(invitation)
      expect(q).toMatchObject({ replied: true, slight: 1, pledge: 0, trust: 0, cut: 0, heart: 0 })
      expect(p.heard).toBe((1 << 30) | (1 << cue.id))
      expect(askQuestion(g, id)).toBeUndefined()
      expect(crew.relations[id]).toBe(1)
      expect(crew.xp).toBe(25)

      const loaded = reload()
      expect(loaded.p.heard).toBe((1 << 30) | (1 << cue.id))
      expect(askQuestion(loaded, id)).toBeUndefined()
      expect(loaded.crew.relations[id]).toBe(1)
      expect(loaded.crew.xp).toBe(25)
    })

    it.each(['call', 'mail', 'post'])('lets ' + name + ' finish a bond with a saved %s question', (source) => {
      const { g, p, crew, q, reload } = setup(id)
      crew.relations[id] = 2
      crew.cash = 81
      receiveCall(g, calls[messages[id]])
      if (source !== 'call') p.memories = 1 << id
      if (source === 'post') p.answers = 1 << id
      const before = { ...q }
      const topic = questionFor(g, id)!
      expect(topic.source).toBe(source === 'call' ? 'call' : 'walk')
      for (const lang of ['ru', 'de', 'en'] as const) {
        expect(topic.prompt[lang]).toContain('?')
        expect(recordedLine(topic.response[lang], lang)).toBe(
          (source === 'call' ? 'meet-' : 'walk-') + name + '-' + source
        )
      }
      for (const pledge of [1, 2]) {
        q.pledge = pledge
        expect(askQuestion(g, id)).toBeUndefined()
      }
      q.pledge = 0
      expect(askQuestion(g, id)).toEqual(topic)
      expect(askQuestion(g, id)).toBeUndefined()
      expect(q).toEqual({ ...before, replied: true })
      expect(crew).toMatchObject({ xp: 25, cash: 81 })
      expect(p.heard).toBe(source === 'call' ? 1 << messages[id] : 0)
      const loaded = reload()
      expect(loaded.crew.relations[id]).toBe(3)
      expect(loaded.crew.sleeve!.scenes[id]).toEqual({ ...before, replied: true })
      expect(askQuestion(loaded, id)).toBeUndefined()
      expect(loaded.crew.xp).toBe(25)
    })

    it.each([0, 1])('recalls ' + name + '’s walk ending %i before an unrelated call', (branch) => {
      const { g, p, crew } = setup(id)
      const { x, z } = sites[28 + id]
      Object.assign(p, { x, z })
      expect(g.stroll(id)).toBe(true)
      expect(questionFor(g, id)).toBeUndefined()
      expect(g.remember(branch)).toBe(true)
      const prompt = questionFor(g, id)!
      expect(prompt.source).toBe('walk')
      for (const lang of ['ru', 'de', 'en'] as const) {
        expect(prompt.prompt[lang]).toContain('?')
        expect(recordedLine(prompt.response[lang], lang)).toBe(walkLine(id, branch ? 'post' : 'mail').id)
      }
      expect(prompt.response).toBe(walkLine(id, branch ? 'post' : 'mail'))
      receiveCall(g, calls[messages[id]])
      expect(askQuestion(g, id)).toEqual(prompt)
      expect(askQuestion(g, id)).toBeUndefined()
      expect(crew.relations[id]).toBe(2)
      expect(crew.xp).toBe(125)
      expect(crew.cash).toBe(branch ? 0 : 150)
      expect(p.reserve).toBe(branch)
      expect(p.heard).toBe(0)
      expect(p.answers).toBe(branch << id)
      expect(g.canFollowTrace(id)).toBe(true)
    })
  }

  it('honours a heard call, waits for a free moment and respects an existing promise', () => {
    const id = 2
    const { crew, p, g, q } = setup(id)
    p.heard = p.inbox = 1 << messages[id]
    for (const invalid of [-1, 0.5, 6, NaN]) expect(askQuestion(g, invalid)).toBeUndefined()
    for (const key of ['job', 'escort', 'train', 'out'] as const) {
      p[key] = 0
      expect(askQuestion(g, id)).toBeUndefined()
      p[key] = -1
    }
    crew.hero = id
    expect(askQuestion(g, id)).toBeUndefined()
    crew.hero = 0
    for (const v of [-1, 3, 4, 0.5, NaN]) {
      crew.relations[id] = v
      expect(askQuestion(g, id)).toBeUndefined()
    }
    crew.relations[id] = 1
    expect(questionFor(g, id)?.source).toBe('call')
    q.pledge = 1
    recordField(crew.sleeve, id * 2 + 1)
    expect(choose(crew.sleeve, id, 2)).toBe(true)
    expect(askQuestion(g, id)).toBeUndefined()
    p.memories = 1 << id
    expect(askQuestion(g, id)).toBeUndefined()
    expect(q).toMatchObject({ trust: 1, pledge: 1, cut: 2, replied: false })
    expect(crew.xp).toBe(0)
  })

  it('keeps Sol’s clinic lit after the bond, without spending a cell or claiming trust', () => {
    const { g, crew, reload } = setup(3)
    crew.relations[3] = 2
    receiveCall(g, calls[16])
    expect(g.active(4)).toBe(false)
    expect(askQuestion(g, 3)?.source).toBe('call')
    const loaded = reload()
    expect(loaded.active(4)).toBe(true)
    expect(loaded.p.power).toBe(0)
    expect(loaded.crew.sleeve!.scenes[3].trust).toBe(0)
  })

  it('never rewards a second question after the same person takes a walk', () => {
    const id = 3
    const { g, p, crew } = setup(id)
    receiveCall(g, calls[messages[id]])
    expect(askQuestion(g, id)?.source).toBe('call')
    const { x, z } = sites[id + 28]
    Object.assign(p, { x, z })
    expect(g.stroll(id)).toBe(true)
    expect(g.remember(1)).toBe(true)
    expect(crew.relations[id]).toBe(2)
    expect(askQuestion(g, id)).toBeUndefined()
    expect(crew.xp).toBe(125)
  })

  it('does not offer a walk reply when a legacy tape and port disagree on the first step', () => {
    const { g, p } = setup(2)
    p.memories = 1 << 2
    p.inbox = 1 << messages[2]
    expect(askQuestion(g, 2)).toBeUndefined()
  })

  it('keeps unrelated memories and edits in older saves without a reply flag', () => {
    const sleeve = emptySleeve()
    Object.assign(sleeve.scenes[0], { memory: 2, slight: 2, pledge: 1, pattern: [1, 4, 6, 0, 0] })
    for (const replied of [undefined, -1, 1, 'true', null]) {
      const data = JSON.stringify(sleeve, (key, value) => (key === 'replied' ? replied : value))
      expect(readSleeve(JSON.parse(data))).toEqual(sleeve)
    }
  })
})
