import type { Lang } from '../languages'
export type { Lang }
export const L = 1,
  R = 2,
  U = 4,
  D = 8,
  A = 16,
  B = 32
export type Mode = 'brawl' | 'duel' | 'jump' | 'side' | 'top' | 'drive' | 'run' | 'fly' | 'surge'
export type Fx =
  | 'hit'
  | 'jump'
  | 'boost'
  | 'coin'
  | 'boom'
  | 'shot'
  | 'select'
  | 'clang'
  | 'rush'
  | 'heavy'
  | 'snap'
  | 'sling'
  | 'rupture'
  | 'reactor'
  | 'splash'
  | 'knockout'
  | 'crowd'
  | 'slag'
  | 'clear'
  | 'loss'
  | 'taps'
  | 'dynamo'
  | 'whistle'
  | 'china'
  | 'cable'
  | 'chequer'
  | 'brace'
  | 'slipstream'
  | 'catapult'
  | 'swallow'
  | 'induction'
  | 'ground'
export interface Setup {
  /** Silent opening reel. Only the renderer reads this, never the rules or the relay. */
  entrance?: { progress: number }
  /** False when an earlier client or relay needs the original roof physics. */
  tide?: boolean
  /** Opt in only when the full crew supports the revised escort and return rules. */
  convoy?: boolean
  /** Initial radio sectors for an eligible private trip. */
  dockLights?: number
  breakwater?: boolean
  splice?: boolean
  league?: boolean
  pick?: number
  team?: boolean
  practice?: boolean
  count: number
  level: number
  seed: number
  power: number
  hero: number
  view?: number
  fx: (s: Fx) => void
  speak?: (line: import('./voice-lines').TakeId) => void
}
export interface Result {
  champion?: number
  lifted?: number
  /** Three local channels, one per section of the selected route. */
  returned?: number
  transmission?: Record<Lang, string>
  highlights?: Record<Lang, string>[]
  won: boolean
  scores: number[]
}
export interface Game {
  splice?: import('./race-splice').Splice
  tick(keys: number[]): void
  draw(c: CanvasRenderingContext2D, lang: Lang, width?: number): void
  result?: Result
  convoy?: import('./shoot-radio').ConvoyRadio
  roof?: import('./street-jump-radio').RoofRadio
  /** A brief window for the presentation layer to keep a photo of the last action. */
  readonly shutter?: boolean
  readonly photoTime?: number
  /** Avoid showing a placeholder during the first frame of a preview. */
  loadingArt?(): boolean
  /** Position of the subject in the 2D stage, in logical pixels. */
  lead?(): { x: number; y: number }
  dispose?(): void
  dojo?: {
    lesson(lang: Lang): string
    help(lang: Lang): string
    shift(dir: number): void
    good: boolean
    page: number
    passed: number
  }
}
export function rng(seed: number) {
  let n = seed >>> 0
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}
