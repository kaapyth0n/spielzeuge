import type { Game, PetData } from './game.ts'
import { identical } from '../../server/kvisti/companion.ts'
import { nextPlan } from './wishes.ts'

// Indices are persisted and sent to friends. Append new items without moving old ones.
export const furniture = [
  'empty',
  'theatre',
  'sofa',
  'piano',
  'bookcase',
  'aquarium',
  'flowers',
  'cake',
  'telescope',
  'disco',
] as const
export const initialRoom = [4, 2, 5, 6, 0, 3]
export const walls = [0xffb3c9, 0x9fe5ff, 0xa0e8d0, 0xceb7ff, 0xffd792, 0x96a6e2]
export const jobs = [
  { person: 2, line: 'bathJob', reward: 9, go: 'visit:home', goal: 'wash' },
  { person: 4, line: 'shellJob', reward: 8, go: 'travel:bay', goal: 'shells' },
  { person: 3, line: 'lightJob', reward: 11, go: 'travel:grove', goal: 'fireflies' },
  { person: 0, line: 'skyJob', reward: 10, go: 'visit:park', goal: 'skyGoal' },
] as const
export type Goal = (typeof jobs)[number]['goal']
export const ordinaryKinds = [0, 1, 2, 3, 4, 5, 6]
export function takeJob(g: Game, i: number) {
  if (g.orders[i] !== 0) return false
  g.orders[i] = 1
  return true
}
export function reachGoal(g: Game, goal: Goal) {
  const i = jobs.findIndex((j) => j.goal === goal)
  if (g.orders[i] !== 1) return false
  g.orders[i] = 2
  return true
}
export function finishJob(g: Game, i: number) {
  if (g.orders[i] !== 2) return false
  g.orders[i] = 3
  // Tim's owl is the flying tutorial. Keep its two quick steps.
  const baby: PetData = { kind: jobs[i].reward, wear: 0, stage: 1, progress: 2 }
  if (jobs[i].goal !== 'fireflies') baby.plan = nextPlan()
  g.pets.push(baby)
  g.active = g.pets.length - 1
  g.xp += 35
  return true
}

export function previewFusion(g: Game, picks: readonly PetData[]) {
  if (picks.length !== 3 || new Set(picks).size !== 3 || picks.some((p) => !g.pets.includes(p) || p.kind === 7)) return
  const sum = picks.reduce((n, p) => n + p.kind, 0)
  // Reordering a set cannot change its preview.
  const possible = [12, 13, 14].filter((k) => !picks.some((p) => p.kind === k))
  // Three different machine pets unlock the hidden butterfly cat.
  if (!possible.length) possible.push(15)
  return {
    kind: possible[sum % possible.length],
    stage: 2,
    wear: 0,
    progress: 0,
    plan: nextPlan(undefined, sum * 37 + g.pets.length),
  }
}
export function combine(g: Game, picks: readonly PetData[], expected: number) {
  const result = previewFusion(g, picks)
  if (!result || result.kind !== expected) return false
  g.pets = g.pets.filter((p) => !picks.includes(p))
  g.pets.push(result)
  g.active = g.pets.length - 1
  g.xp += 30
  return true
}

// Compare the exact selected objects, including two identical-looking pets in different slots.
export function exchange(g: Game, picks: readonly PetData[], sent: readonly PetData[], received: readonly PetData[]) {
  if (
    !picks.length ||
    !received.length ||
    picks.length > 3 ||
    received.length > 3 ||
    picks.length !== sent.length ||
    new Set(picks).size !== picks.length ||
    picks.some((p, i) => !g.pets.includes(p) || p.kind === 7 || !identical(p, sent[i])) ||
    received.some((p) => p.kind === 7)
  )
    return false
  const keep = g.pets.filter((p) => !picks.includes(p))
  g.active = keep.length
  g.pets = [...keep, ...received.map((p) => ({ ...p }))]
  return true
}
