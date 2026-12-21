import type { SceneCue, Shot, Phase } from './cut-list'
import { rolls } from './film-rolls'

// These files live under public/. Vite doesn't fingerprint them. Changing
// one reel must bypass the service worker's old stale-while-revalidate copy.
export const firstLightPlate = (index: number, tall = false) =>
  '/dead-air/first-light/' + (tall ? 'tall-' : '') + index + '.webp?roll=' + rolls.prologue
export const interceptClip = (clip: string, type: 'webp' | 'mp4') =>
  '/dead-air/broadcast/' + clip + '.' + type + '?roll=' + rolls.broadcast

export type Exhibit = 'side' | 'jump' | 'top' | 'drive' | 'fly'
export const isExhibit = (shot: Shot): shot is Exhibit =>
  shot === 'side' || shot === 'jump' || shot === 'top' || shot === 'drive' || shot === 'fly'

// The Archive preserves the evidence from the story, not the generic
// winner's lap for a different route, bike or pilot.
export function filmKey(shot: Shot, phase: Phase, variant = 0, story = false) {
  if (story && phase === 'win' && isExhibit(shot)) return shot + '-proof'
  const varies =
    shot === 'delivery' ||
    shot === 'wing' ||
    shot === 'drive' ||
    shot === 'side' ||
    shot === 'fly' ||
    shot === 'top' ||
    shot === 'brawl' ||
    shot === 'jump' ||
    (shot === 'duel' && phase === 'loss')
  return shot + '-' + phase + (varies && (variant === 1 || variant === 2) ? '-' + variant : '')
}
const url = (key: string) => '/dead-air/film/' + key + '.webp?roll=' + rolls.film
export const filmPrint = (shot: Shot, phase: Phase, variant = 0, story = false) =>
  url(filmKey(shot, phase, variant, story))
type Frame = Pick<SceneCue, 'shot' | 'phase' | 'voice' | 'actor' | 'parcel'>
export const storyShot = (cue: Frame) => cue.voice === 'after-' + cue.shot
export function filmPair(cue: Frame) {
  const key = filmKey(cue.shot, cue.phase, cue.parcel ?? cue.actor, storyShot(cue))
  return { wide: url(key), tall: url('tall-' + key) }
}
