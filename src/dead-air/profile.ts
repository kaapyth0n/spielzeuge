import { readDock } from './dock-run'
import { emptySleeve, readSleeve } from './sleeve'
import type { Mode } from './engine'
import { readKit } from './kit'
import { slots, writeProgress } from './progress'
export const SAVE = slots.profile
function freshProfile() {
  return {
    ...readDock(),
    sleeve: emptySleeve(),
    kit: 0,
    purr: 0,
    pawBest: 0,
    pawGift: false,
    ticket43: 0,
    ticketStamps: 0,
    homeTape: false,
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
}
export function restore() {
  const initial = freshProfile()
  try {
    const data = JSON.parse(localStorage.getItem(SAVE) || 'null')
    if (!data) return initial
    Object.assign(data, readDock(data))
    data.kit = readKit(data.kit)
    data.purr = data.clue === 5 && Number.isInteger(data.purr) && data.purr > 0 && data.purr <= 3 ? data.purr : 0
    data.pawGift = data.clue === 5 && data.pawGift === true
    data.ticket43 = data.purr && (data.ticket43 === 1 || data.ticket43 === 2) ? data.ticket43 : 0
    data.ticketStamps = data.ticket43
      ? 3
      : data.purr && Number.isInteger(data.ticketStamps) && data.ticketStamps >= 0 && data.ticketStamps <= 3
      ? data.ticketStamps
      : 0
    data.homeTape = data.homeTape === true || data.ending === 2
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
export const save = () => writeProgress(SAVE, tape)
export function resetProfile() {
  // The carriage and the field recorder keep references to the sleeve.
  const next = freshProfile()
  // Don't re-save obsolete fields carried over by restore() from older versions.
  for (const key of Object.keys(tape)) if (!Object.hasOwn(next, key)) Reflect.deleteProperty(tape, key)
  Object.assign(tape.sleeve, next.sleeve)
  Object.assign(tape, next, { sleeve: tape.sleeve })
}
export const rank = () => 1 + Math.floor(tape.xp / 300)
export const bonded = () => tape.relations.filter((x) => x === 3).length
// A broken promise suspends active help, never the skills or progress
// already earned on a previous visit. A saved broadcast remains replayable.
export const crewCount = () =>
  tape.relations.filter((level, id) => level === 3 && tape.sleeve.scenes[id].trust !== 1).length
export const gear = (m: Mode) => (['drive', 'side', 'top'].includes(m) ? 0 : m === 'run' || m === 'fly' ? 1 : 2)
export const power = (m: Mode) => Math.min(5, tape.gear[gear(m)] + Number(rank() >= 3) + Number(bonded() > 0))
