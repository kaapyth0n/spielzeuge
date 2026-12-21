import type { Port } from './tide'
import { script } from './voice-lines'

export const crewVoices = ['vega', 'ruslan', 'kira', 'sol', 'grom', 'nika'] as const
export function walkLine(id: number, cue: 'go' | 'wait' | 'follow' | 'here' | 'echo' | 'a' | 'b' | 'mail' | 'post') {
  return script[`walk-${crewVoices[id]}-${cue}` as const]
}

// Five bits per person. A leading one stores the length even if all four
// notes are low. Zero means the player went straight to the choice.
function phrase(p: Port, id: number) {
  return (p.motifs >>> (id * 5)) & 31
}
export function walkCount(p: Port, id: number) {
  return 31 - Math.clz32(phrase(p, id) || 1)
}
export function walkNotes(p: Port, id: number) {
  const count = walkCount(p, id)
  const written = (1 << count) - 1
  // The companion fills any unplayed beats, also on legacy saves.
  const rest = p.answers & (1 << id) ? 9 : 6
  return (phrase(p, id) & written) | (rest & ~written)
}
// In the carriage each gesture falls on one of the two halves of a beat.
// The result only touches the synth. Both field tracks stay locked until
// their own recordings are found and still need the correct relative delay.
export function walkRiff(p: Port, id: number) {
  if (!(p.memories & (1 << id)) || !walkCount(p, id)) return 0
  const four = walkNotes(p, id)
  let riff = 0
  for (let i = 0; i < 4; i++) riff |= 1 << (2 * i + ((four >> i) & 1))
  return riff
}
export function writeBeat(p: Port, id: number, high: 0 | 1) {
  const at = walkCount(p, id) % 4
  const notes = (walkNotes(p, id) & ((1 << at) - 1)) | (high << at) | (2 << at)
  const shift = id * 5
  p.motifs = (p.motifs & ~(31 << shift)) | (notes << shift)
  return at
}
