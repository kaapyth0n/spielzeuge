import type { Lang } from '../languages'
export type { Lang }
export const L = 1,
  R = 2,
  U = 4,
  D = 8,
  A = 16,
  B = 32
export type Mode = 'brawl' | 'duel' | 'jump' | 'side' | 'top' | 'drive' | 'run' | 'fly'
export type Fx = 'hit' | 'jump' | 'boost' | 'coin' | 'boom' | 'shot' | 'select'
export interface Setup {
  count: number
  level: number
  seed: number
  power: number
  hero: number
  view?: number
  fx: (s: Fx) => void
}
export interface Result {
  won: boolean
  scores: number[]
}
export interface Game {
  tick(keys: number[]): void
  draw(c: CanvasRenderingContext2D, lang: Lang): void
  result?: Result
}
export function rng(seed: number) {
  let n = seed >>> 0
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}
