import { translations } from './voice-lines'
import type { Cue } from './ring-log'
import type { Lang } from './engine'
import { line } from './story'

const hints = {
  pulse: line(...translations('coach-pulse')),
  throw: line(...translations('coach-throw')),
  guard: line(...translations('coach-guard')),
  sweep: line(...translations('coach-sweep')),
  launch: line(...translations('coach-launch')),
  overhead: line(...translations('coach-overhead')),
  run: line(...translations('coach-run')),
  punish: line(...translations('coach-punish')),
  fury: line(...translations('coach-fury')),
  normal: line(...translations('coach-normal')),
  duel: line(...translations('coach-duel')),
  link: line(...translations('coach-link')),
  save: line(...translations('coach-save')),
  finish: line(...translations('coach-finish')),
  friend: line(...translations('coach-friend')),
  landed: line(...translations('coach-landed')),
}
export function advice(cue: Cue, duel: boolean, slot: number) {
  if (cue.kind === 'save') return hints.save
  if (cue.kind === 'final') return hints.finish
  if (cue.kind === 'pulse' && cue.source < 0) return hints.pulse
  if (cue.owned) return cue.kind === 'link' ? hints.link : hints.landed
  if (cue.target !== slot) return hints.friend
  if (!duel) return cue.kind === 'fury' ? hints.fury : hints.normal
  if (cue.kind === 'normal' || cue.kind === 'link') return hints.duel
  return cue.kind in hints ? hints[cue.kind as keyof typeof hints] : hints.duel
}
export function quickTip(cue: Cue | undefined, duel: boolean, lang: Lang) {
  if (!cue) return hints.finish[lang]
  const kind = cue.kind
  if (kind === 'pulse') return (cue.owned ? hints.landed : cue.source >= 0 ? hints.friend : hints.pulse)[lang]
  if (!duel) return kind === 'fury' ? hints.fury[lang] : hints.normal[lang]
  if (kind === 'normal' || kind === 'link') return hints.duel[lang]
  return kind in hints ? hints[kind as keyof typeof hints][lang] : hints.duel[lang]
}
