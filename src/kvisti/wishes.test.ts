import { afterEach, describe, expect, it, vi } from 'vitest'
import { identical, validPlan, type PetData } from '../../server/kvisti/companion.ts'
import { exchange, jobs, reachGoal, takeJob } from './adventures.ts'
import { care, egg, load, need, newGame, pet, reward, save, tasks, type Game } from './game.ts'
import { canFly } from './pets.ts'
import { canChoose, chooseWish, eggPlan, planFor, request, targets, wish, wishes } from './wishes.ts'

afterEach(() => vi.unstubAllGlobals())
function local(data: object) {
  let json = JSON.stringify(data)
  vi.stubGlobal('localStorage', {
    getItem: () => json,
    setItem: (_: string, value: string) => {
      json = value
    },
  })
}
function complete(g: Game) {
  const w = need(g)!
  if (w === 'wantLights') {
    if (!pet(g).lit) expect(care(g, 'tree')).toBe('againLights')
    return care(g, 'tree')
  }
  return care(g, w, pet(g).kind === 11 ? 12 : 11)
}

describe('Individual wish lists', () => {
  it('gives every group of five a different opening, even across a cycle boundary', () => {
    const g = newGame()
    for (let n = 0; n < 11; n++) {
      g.quest = [...tasks]
      expect(reward(g)).toBe(true)
      const batch = g.pets.slice(-5)
      expect(new Set(batch.map((p) => targets[wish(p)][1])).size).toBe(5)
    }
    expect(g.pets.slice(0, 4).map(wish)).toEqual(['hospital', 'wantMix', 'wantLights', 'wantPark'])
    expect(new Set(g.pets.map(wish))).toEqual(new Set(wishes))
    expect(eggPlan(1, 1)).not.toEqual(eggPlan(1, 2))
  })
  it('lets every egg hatch and grow with no second pet, paid item or friend', () => {
    const long = ['wantPark', 'wantShells', 'wantPairs', 'wantScoop']
    for (let serial = 0; serial < wishes.length * 3; serial++) {
      const g = newGame()
      g.eggNumber = serial
      egg(g, serial % 16)
      const p = pet(g)
      const plan = planFor(p)
      expect(new Set(plan.map((k) => targets[k][1])).size).toBe(4)
      expect(plan.slice(2)).not.toContain('wantMix')
      for (let i = 1; i < 4; i++) expect(long.includes(plan[i]) && long.includes(plan[i - 1])).toBe(false)
      for (let i = 0; i < 4; i++) {
        expect(need(g)).toBe(plan[i])
        expect(complete(g)).toBe(['heart', 'hatch', 'heart', 'grown'][i])
        expect(g.xp).toBe((i + 1) * 10)
        expect(validPlan(p.plan, p)).toBe(true)
      }
      expect(g.pets).toEqual([p])
      expect(p.stage).toBe(2)
      expect(targets[need(g)!][1]).not.toBe(targets[plan[3]][1])
      expect(p.plan).not.toContain('wantMix')
    }
  })
  it('keeps the first sparkle per egg over a switch, a wrong activity and a reload', () => {
    const g = newGame()
    local(g)
    egg(g)
    egg(g)
    expect(chooseWish(pet(g), 'wantLights')).toBe(true)
    const plan = structuredClone(pet(g).plan)
    expect(care(g, 'tree')).toBe('againLights')
    expect(request(pet(g))).toBe('againLights')
    expect(chooseWish(pet(g), 'wantLights')).toBe(false)
    care(g, 'fish')
    g.active = 1
    care(g, 'tree')
    expect(g.xp).toBe(0)
    save(g)
    const again = load()
    expect(again.pets[1].lit).toBeUndefined()
    again.active = 0
    expect(pet(again)).toMatchObject({ progress: 0, lit: 1, plan })
    care(again, 'tree')
    care(again, 'tree')
    expect(pet(again).lit).toBeUndefined()
    expect(pet(again).progress).toBe(1)
    expect(need(again)).toBe(plan![1])
    expect(again.xp).toBe(10)
    expect(complete(again)).toBe('hatch')
  })
  it('keeps hearts through a change and previews without consuming any of the collection', () => {
    const g = newGame()
    egg(g, 11)
    const p = pet(g)
    care(g, 'hospital')
    chooseWish(p, 'wantMix')
    const before = structuredClone(g)
    for (const helper of [undefined, 11, 7, 9, 16, -1]) care(g, 'wantMix', helper)
    expect(g).toEqual(before)
    expect(care(g, 'wantMix', 15)).toBe('hatch')
    expect(p).toMatchObject({ kind: 11, stage: 1, mix: 15, progress: 2 })
    expect(canFly(p)).toBe(false)
    expect(chooseWish(p, 'wantMix')).toBe(false)
    expect(g.pets).toEqual([p])
    expect(g.xp).toBe(20)
    const n = jobs.findIndex((j) => j.goal === 'wash')
    takeJob(g, n)
    chooseWish(p, 'wantBath')
    expect(reachGoal(g, 'wash')).toBe(true)
    care(g, 'wantBath')
    chooseWish(p, 'wantPark')
    expect(care(g, 'wantPark')).toBe('grown')
    expect(canFly(p)).toBe(true)
    expect(g.xp).toBe(40)
  })
  it('can change any step without leaving a future egg-only activity after hatching', () => {
    const g = newGame()
    g.eggNumber = 1
    egg(g)
    const p = pet(g)
    for (let i = 0; i < 5; i++) {
      for (const w of wishes) {
        const copy = structuredClone(p)
        const ok = canChoose(p, w) && wish(p) !== w
        expect(chooseWish(copy, w)).toBe(ok)
        if (ok) expect(wish(copy)).toBe(w)
        expect(copy.progress).toBe(p.progress)
        expect(validPlan(copy.plan, copy)).toBe(true)
        expect(copy.plan!.slice(2)).not.toContain('wantMix')
      }
      complete(g)
    }
  })
  it('varies untouched older eggs, honours started ones and repairs broken optional fields', () => {
    const old = { kind: 0, stage: 0, wear: 1 }
    local({
      pets: [
        old,
        old,
        old,
        old,
        { ...old, progress: 1 },
        { ...old, stage: 1 },
        { ...old, stage: 1, progress: 3 },
        { ...old, stage: 1, progress: 3, plan: ['tree', 'a', 'wantMix', 'wantLights'], lit: 1, mix: 99 },
      ],
    })
    const g = load()
    expect(g.pets.map(wish)).toEqual(['hospital', 'wantMix', 'wantLights', 'wantPark', 'fish', 'home', 'tree', 'tree'])
    expect(g.pets[7]).toEqual({ ...old, stage: 1, progress: 3 })
    expect(load()).toEqual(g)
    save(g)
    expect(load()).toEqual(g)
  })
  it('checks the precise wishes, progress and borrowed wings before exchanging a pet', () => {
    const g = newGame()
    egg(g, 0)
    const p = pet(g)
    chooseWish(p, 'wantMix')
    care(g, 'wantMix', 12)
    chooseWish(p, 'wantLights')
    care(g, 'tree')
    const sent = structuredClone(p)
    const other: PetData = { ...sent, kind: 1, mix: 11 }
    for (const stale of [
      { ...sent, lit: undefined },
      { ...sent, plan: eggPlan(0) },
      { ...sent, mix: 15 },
    ]) {
      expect(identical(p, stale)).toBe(false)
      expect(exchange(g, [p], [stale], [other])).toBe(false)
    }
    expect(exchange(g, [p], [sent], [other])).toBe(true)
    local(g)
    const again = load()
    expect(pet(again)).toEqual(other)
    expect(care(again, 'tree')).toBe('hatch')
    complete(again)
    complete(again)
    expect(canFly(pet(again))).toBe(true)
  })
})
