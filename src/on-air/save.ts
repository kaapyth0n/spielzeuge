import { browserLang, chosenLang, DEFAULT_LANG, type Lang } from '../languages'
import type { Tape } from './ride'

export const order = ['prologue', 'base', 'highway', 'under', 'kai', 'evening'] as const
export type SceneId = (typeof order)[number]
export interface Save {
  at: SceneId
  // Scenes that may be replayed from the menu.
  open: SceneId[]
  level: 0 | 1 | 2
  tape: Tape
  drums: boolean
  longSolo: boolean
  answers: Record<string, number>
  // Under the bridge: the stage she has reached, and the best percentage of the
  // melody per stage.
  side: { at: number; best: number[] }
  finished?: boolean
}
const STAGES = 5
const whole = (n: unknown, most: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(most, Math.floor(n))) : 0)
const KEY = 'on-air.save'

export const fresh = (level: 0 | 1 | 2 = 1): Save => ({
  at: 'prologue',
  open: ['prologue'],
  level,
  tape: 'graze',
  drums: false,
  longSolo: false,
  answers: {},
  side: { at: 0, best: Array(STAGES).fill(0) },
})

// Whatever is in the storage, the game gets a complete and valid save.
export function readSave(text: string | null): Save | undefined {
  let raw: Partial<Save> | null
  try {
    raw = JSON.parse(text ?? 'null') as Partial<Save> | null
  } catch {
    return
  }
  if (!raw || typeof raw !== 'object' || !order.includes(raw.at as SceneId)) return
  const at = raw.at as SceneId
  const open = Array.isArray(raw.open) ? raw.open : []
  return {
    at,
    open: order.filter((o) => o === 'prologue' || o === at || open.includes(o)),
    level: ([0, 1, 2] as const).find((l) => l === raw.level) ?? 1,
    tape: raw.tape === 'ram' ? 'ram' : 'graze',
    drums: raw.drums === true,
    longSolo: raw.longSolo === true,
    answers: raw.answers && typeof raw.answers === 'object' && !Array.isArray(raw.answers) ? raw.answers : {},
    // Saves from before the runner have none of this.
    side: { at: whole(raw.side?.at, STAGES - 1), best: Array.from({ length: STAGES }, (_, i) => whole(raw.side?.best?.[i], 100)) },
    finished: raw.finished === true,
  }
}
export function loadSave() {
  try {
    return readSave(localStorage.getItem(KEY))
  } catch {
    return
  }
}
// A link or an earlier choice decides about the language, then the browser.
// Whoever has played before there was a choice on the title knows the game in
// Russian and keeps it.
export const firstLang = (): Lang => chosenLang() ?? (loadSave() ? DEFAULT_LANG : browserLang())
// An old scene or a ride with friends plays with a copy. Nothing that happens
// there is written down, except for a better score.
const copies = new WeakMap<Save, Save>()
export function copyOf(save: Save): Save {
  const copy = { ...save, open: [...save.open], answers: { ...save.answers }, side: { at: 0, best: [...save.side.best] } }
  copies.set(copy, save)
  return copy
}
export function keepScore(save: Save, stage: number, percent: number) {
  const real = copies.get(save) ?? save
  if (percent <= real.side.best[stage]) return
  save.side.best[stage] = real.side.best[stage] = percent
  store(real)
}
// The test room of episode two stands beside the story and needs no save.
const ROOM = 'on-air.room'
export function bestRoom() {
  try {
    return whole(Number(localStorage.getItem(ROOM)), 100)
  } catch {
    return 0
  }
}
export function keepRoom(percent: number) {
  try {
    if (percent > bestRoom()) localStorage.setItem(ROOM, String(percent))
  } catch {
    // Then the next round is the best one.
  }
}
export function store(save: Save) {
  if (copies.has(save)) return
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {
    // Without storage the evening still goes on.
  }
}
