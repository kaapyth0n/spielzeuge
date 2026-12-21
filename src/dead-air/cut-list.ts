import { translations } from './voice-lines'
import type { Mode } from './engine'
import type { TakeId } from './voice-lines'
import { line, tracks, type Text } from './story'

export type Location = 'studio' | 'diner' | 'garage' | 'cinema'
export type Shot = Mode | Location | 'metro' | 'broadcast' | 'date' | 'dawn' | 'return' | 'bridge' | 'wing' | 'seat' | 'delivery'
export type Phase = 'in' | 'win' | 'loss'
export type SceneCue = {
  shot: Shot
  phase: Phase
  title: Text
  voice?: TakeId
  actor?: number
  parcel?: number
  // Different contexts get separate premieres. An arcade run should never
  // spend a story scene. Repeated attempts within a chapter stay fast.
  premiere: string
}

const outcomes: Record<Mode, TakeId> = {
  drive: 'out-road',
  top: 'out-road',
  side: 'out-road',
  brawl: 'out-ring',
  duel: 'out-ring',
  fly: 'out-sky',
  run: 'out-sky',
  jump: 'out-sky',
  surge: 'out-help',
}
export function eventScene(
  mode: Mode,
  phase: Phase,
  context: string,
  actor: number,
  title = tracks[mode][0],
  breakwater = false
): SceneCue {
  return {
    shot: mode,
    phase,
    actor,
    title:
      mode === 'drive' && title === tracks.drive[0] && phase === 'in' ? line('Виадук', 'Viadukt', 'Viaduct') : title,
    premiere: context + '/' + mode + '/' + phase + (breakwater ? '/coast' : ''),
    voice:
      phase === 'in'
        ? `in-${mode}`
        : phase === 'loss'
        ? undefined
        : context === 'story' && mode !== 'surge'
        ? `after-${mode}`
        : outcomes[mode],
  }
}
export const roomShots = { 1: 'cinema', 7: 'studio', 8: 'garage', 9: 'diner' } as const
const portShots = {
  studio: ['studio', 'door-studio', 'in'],
  diner: ['diner', 'door-diner', 'in'],
  garage: ['garage', 'door-garage', 'in'],
  cinema: ['cinema', 'door-cinema', 'in'],
  metro: ['metro', 'down-metro', 'in'],
  dispatch: ['metro', 'dispatch', 'win'],
  delivery: ['delivery', 'start-job', 'in'],
  date: ['date', 'meet-night', 'in'],
  quest: ['studio', 'cat-tape', 'in'],
  dial: ['broadcast', 'first-call', 'in'],
  wing: ['wing', 'lift-wing', 'in'],
  return: ['return', 'return-pier', 'in'],
  bridge: ['bridge', 'open-road', 'in'],
  safe: ['return', 'bus-home', 'win'],
  everyone: ['dawn', 'all-home', 'win'],
  broadcast: ['broadcast', 'live-air', 'in'],
  finale: ['dawn', 'new-day', 'win'],
} as const satisfies Record<string, readonly [Shot, TakeId, Phase]>

export function portScene(id: keyof typeof portShots, title: Text, variation = ''): SceneCue {
  const [shot, voice, phase] = portShots[id]
  return { shot, phase, voice, title, premiere: id + variation }
}
export const harbourTitle = line(...translations('menu-port'))
export const dawnTitle = line('Первая смена', 'Frühschicht', 'First shift')
export const rollCall = (n: number) =>
  line(`В безопасности · ${n} / 42`, `In Sicherheit · ${n} / 42`, `Safe · ${n} / 42`)

export type Frequency = 'first' | 'always' | 'off'
const pref = 'dead-air.cuts'
function load(): Frequency {
  try {
    const mode = localStorage.getItem(pref)
    if (mode === 'off' || mode === 'always') return mode
  } catch {
    /* use the session default */
  }
  return 'first'
}
export let frequency = load()
export function cycleScenes() {
  frequency = frequency === 'first' ? 'always' : frequency === 'always' ? 'off' : 'first'
  try {
    localStorage.setItem(pref, frequency)
  } catch {
    /* in-memory setting */
  }
}
export const settings = {
  first: line(...translations('scenes-new')),
  always: line(...translations('scenes-always')),
  off: line(...translations('scenes-off')),
}
