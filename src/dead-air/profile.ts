import { emptySleeve, readSleeve } from './sleeve'
import type { Mode } from './engine'
import { readKit } from './kit'
export const SAVE = 'dead-air.tape.1'
export function restore() {
  const initial = {
    sleeve: emptySleeve(),
    kit: 0,
    purr: 0,
    pawBest: 0,
    pawGift: false,
    express: 0,
    xp: 0,
    clue: 0,
    cash: 0,
    chapter: 0,
    unlocked: 0,
    hero: 0,
    attempts: 0,
    relations: [0, 0, 0, 0, 0, 0],
    gear: [0, 0, 0],
    best: {} as Partial<Record<Mode, number>>,
    ending: -1,
  }
  try {
    const data = JSON.parse(localStorage.getItem(SAVE) || 'null')
    if (!data) return initial
    data.kit = readKit(data.kit)
    data.purr = data.clue === 5 && Number.isInteger(data.purr) && data.purr > 0 && data.purr <= 3 ? data.purr : 0
    data.pawGift = data.clue === 5 && data.pawGift === true
    data.pawBest =
      data.purr && Number.isInteger(data.pawBest) && data.pawBest > 0 && data.pawBest <= 3000 ? data.pawBest : 0
    data.express = Number.isInteger(data.express) && data.express >= 0 && data.express <= 18 ? data.express : 0
    data.sleeve = readSleeve(data.sleeve)
    for (const k of ['xp', 'cash', 'chapter', 'unlocked', 'hero', 'attempts', 'ending'])
      if (!Number.isSafeInteger(data[k])) return initial
    if (data.clue !== undefined && (!Number.isInteger(data.clue) || data.clue < 0 || data.clue > 5)) return initial
    if (data.chapter < 0 || data.chapter > 8 || data.hero < 0 || data.hero > 2 || data.ending < -1 || data.ending > 2)
      return initial
    for (const [k, n] of [
      ['relations', 6],
      ['gear', 3],
    ] as const)
      if (
        !Array.isArray(data[k]) ||
        data[k].length !== n ||
        !data[k].every((v: number) => Number.isInteger(v) && v >= 0 && v <= 3)
      )
        return initial
    if (!data.best || typeof data.best !== 'object' || !Object.values(data.best).every(Number.isFinite)) return initial
    return { ...initial, ...data } as typeof initial
  } catch {
    return initial
  }
}
export const tape = restore()
export const save = () => {
  try {
    localStorage.setItem(SAVE, JSON.stringify(tape))
  } catch {
    /* In-memory campaign */
  }
}
export const rank = () => 1 + Math.floor(tape.xp / 300)
export const bonded = () => tape.relations.filter((x) => x === 3).length
export const gear = (m: Mode) => (['drive', 'side', 'top'].includes(m) ? 0 : m === 'run' || m === 'fly' ? 1 : 2)
export const power = (m: Mode) => Math.min(5, tape.gear[gear(m)] + Number(rank() >= 3) + Number(bonded() > 0))
