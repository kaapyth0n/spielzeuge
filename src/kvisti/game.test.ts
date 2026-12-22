import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  advent,
  bot,
  care,
  claim,
  dateKey,
  egg,
  finalDay,
  load,
  looks,
  need,
  newGame,
  pet,
  phoenix,
  reward,
  save,
  seasonNow,
  tasks,
  winner,
  winterPrize,
} from './game.ts'
import { styleFor } from './people.ts'
import { petWear, species } from './pets.ts'

describe('Kvisti companions', () => {
  it('only fulfils the current request of the selected companion', () => {
    const g = newGame()
    expect(need(g)).toBeUndefined()
    care(g, 'hospital')
    egg(g)
    egg(g)
    g.active = 1
    expect(need(g)).toBe('wantMix')
    care(g, 'hospital')
    expect(g.xp).toBe(0)
    g.active = 0
    expect(need(g)).toBe('hospital')
    care(g, 'fish')
    expect(g.xp).toBe(0)
    care(g, 'hospital')
    care(g, 'hospital')
    expect(g.xp).toBe(10)
    expect(need(g)).toBe('fish')
    expect(care(g, 'fish')).toBe('hatch')
    expect(pet(g).stage).toBe(1)
    expect(need(g)).toBe('home')
    care(g, 'home')
    expect(care(g, 'tree')).toBe('grown')
    expect(pet(g)).toMatchObject({ stage: 2, progress: 0 })
    expect(g.xp).toBe(40)
    expect(g.pets[1]).toMatchObject({ stage: 0, progress: 0 })
    for (const place of [...pet(g).plan!]) {
      if (place === 'wantLights') {
        expect(care(g, 'tree')).toBe('againLights')
        care(g, 'tree')
      } else expect(care(g, place)).toBe('heart')
    }
    expect(pet(g).stage).toBe(2)
    expect(g.xp).toBe(80)
  })

  it('gives one gift per local date, even across New Year, without replacing an active pet', () => {
    const g = newGame()
    const before = new Date(2026, 11, 31, 23, 59)
    const after = new Date(2027, 0, 1)
    expect(dateKey(before)).toBe(20261231)
    expect(claim(g, before)).toBe(true)
    const first = pet(g)
    expect(claim(g, before)).toBe(false)
    expect(claim(g, after)).toBe(true)
    expect(claim(g, before)).toBe(false)
    expect(g.pets).toHaveLength(2)
    expect(pet(g)).toBe(first)
    expect(g.daily).toBe(20270101)
  })

  it('requires all distinct activities for each batch of five eggs', () => {
    const g = newGame()
    g.quest = ['fish', 'race', 'race']
    expect(reward(g)).toBe(false)
    expect(g.xp).toBe(0)
    expect(g.pets).toHaveLength(0)
    for (let i = 0; i < 3; i++) {
      g.quest = [...tasks]
      expect(reward(g)).toBe(true)
      expect(g.quest).toEqual([])
      expect(reward(g)).toBe(false)
      expect(g.pets).toHaveLength((i + 1) * 5)
    }
    expect(g.xp).toBe(150)
    expect(new Set(g.pets.map((p) => p.kind))).toEqual(new Set([0, 1, 2, 3, 4, 5, 6]))
    expect(g.pets.every((p) => p.stage === 0)).toBe(true)
  })
})

describe('Kvisti seasonal events', () => {
  it('changes seasons in March, June, September and December', () => {
    expect(Array.from({ length: 12 }, (_, i) => seasonNow(new Date(2026, i, 1)))).toEqual([
      0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0,
    ])
  })

  it('opens each available Advent door once per December, with an egg behind every third door', () => {
    const g = newGame()
    const today = new Date(2026, 11, 6)
    expect(advent(g, new Date(2026, 10, 30), 1)).toBe(false)
    for (const day of [-1, 0, 1.5, 7]) expect(advent(g, today, day)).toBe(false)
    const last = new Date(2026, 11, 31)
    for (let day = 1; day <= 24; day++) {
      expect(advent(g, last, day)).toBe(true)
      expect(advent(g, last, day)).toBe(false)
      expect(g.pets).toHaveLength(Math.floor(day / 3))
    }
    expect(advent(g, last, 25)).toBe(false)
    expect(g.pets.some((p) => p.kind === phoenix)).toBe(false)
    expect(g.xp).toBe(320)
    expect(advent(g, new Date(2027, 11, 1), 1)).toBe(true)
  })

  it('reserves the phoenix for the winter leader on the final day of February, including leap years', () => {
    const g = newGame()
    const final = new Date(2027, 1, 28)
    expect(finalDay(final)).toBe(true)
    expect(winterPrize(g, final, [])).toBe(false)
    egg(g)
    expect(winterPrize(g, new Date(2027, 1, 27), [])).toBe(false)
    expect(winterPrize(g, final, [0, 2])).toBe(false)
    egg(g)
    egg(g)
    expect(winterPrize(g, final, [1, 2])).toBe(true)
    expect(winterPrize(g, final, [1])).toBe(false)
    expect(finalDay(new Date(2028, 1, 28))).toBe(false)
    expect(winterPrize(g, new Date(2028, 1, 29), [3])).toBe(true)
    expect(finalDay(new Date(2028, 2, 1))).toBe(false)
    expect(g.pets.filter((p) => species[p.kind] === 'phoenix')).toHaveLength(2)
  })
})

describe('Kvisti tic-tac-toe', () => {
  it('recognises rows, columns, both diagonals, unfinished boards and draws', () => {
    for (const line of ['012', '345', '678', '036', '147', '258', '048', '246']) {
      const board = Array(9).fill(0)
      for (const slot of line) board[Number(slot)] = 1
      expect(winner(board)).toBe(1)
    }
    expect(winner([2, 2, 2, 1, 2, 1, 1, 1, 2])).toBe(2)
    expect(winner([1, 2, 1, 1, 2, 2, 2, 1, 0])).toBe(0)
    expect(winner([1, 2, 1, 1, 2, 2, 2, 1, 1])).toBe(3)
  })

  it('takes a win before blocking, otherwise blocks or picks a free square without changing the board', () => {
    expect(bot([1, 1, 0, 2, 2, 0, 0, 0, 1])).toBe(5)
    expect(bot([1, 2, 0, 2, 1, 0, 0, 0, 0])).toBe(8)
    const board = [0, 0, 0, 0, 1, 0, 0, 0, 0]
    const before = [...board]
    expect(board[bot(board)]).toBe(0)
    expect(board).toEqual(before)
  })
})

describe('Kvisti save recovery', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('resumes the selected baby, outfit, progress, friends and calendar with an independent save', () => {
    const data = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => data.get(key),
      setItem: (key: string, value: string) => data.set(key, value),
    })
    const g = newGame()
    const today = new Date(2026, 11, 5)
    claim(g, today)
    advent(g, today, 3)
    g.active = 1
    care(g, 'wantMix', 11)
    const next = need(g)!
    if (next === 'wantLights') {
      care(g, 'tree')
      care(g, 'tree')
    } else care(g, next)
    g.style = styleFor(5)
    pet(g).wear = 3
    expect(pet(g)).toMatchObject({ stage: 1, mix: 11, progress: 2 })
    g.friends = [1, 2]
    g.quest = ['games']
    g.lights = true
    g.wall = 1
    g.best = 27.1
    g.trophy = 2026
    save(g)
    const resumed = load()
    expect(resumed).toEqual(g)
    expect(need(resumed)).toBe(need(g))
    expect(claim(resumed, today)).toBe(false)
    expect(advent(resumed, today, 3)).toBe(false)
    pet(resumed).plan!.reverse()
    expect(need(load())).toBe(need(g))
  })

  it('keeps valid fields when a save has broken indices, duplicate tasks or missing progress', () => {
    const bad = {
      style: { face: looks.face.length, cut: -1, skin: 2 },
      pets: [
        null,
        { kind: -1, stage: 1, wear: 3 },
        { kind: 2, stage: 3, wear: 1 },
        { kind: 0, stage: 0, wear: petWear.length },
        { kind: 3, stage: 2, wear: 1 },
      ],
      active: 12,
      quest: ['fish', 'fish', 'unknown'],
      xp: -1,
      friends: [-1, 2, '0', 0.1],
    }
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(bad) })
    expect(load()).toEqual({
      ...newGame(),
      style: { ...newGame().style, skin: 2 },
      eggNumber: 1,
      pets: [{ kind: 3, stage: 2, wear: 1, progress: 0, plan: expect.arrayContaining(['hospital']) }],
      quest: ['fish'],
      friends: [2],
    })
  })

  it('starts fresh when JSON is malformed or storage is unavailable', () => {
    vi.stubGlobal('localStorage', { getItem: () => '{' })
    expect(load()).toEqual(newGame())
    vi.stubGlobal('localStorage', undefined)
    const g = load()
    expect(g).toEqual(newGame())
    egg(g)
    expect(() => save(g)).not.toThrow()
    expect(g.pets).toHaveLength(1)
  })
})
