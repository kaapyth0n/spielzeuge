import type { Mode } from './engine'

// Racing and rescue have their own seat liveries. Match the join lights,
// calls and printout to the particular event, even as the dial moves.
const race = ['#56fffa', '#ff73b3', '#ffcc54']
const stage = [race[0], race[2], race[1]]
export function lamps(mode: Mode) {
  return mode === 'surge' || mode === 'side' || mode === 'top' || mode === 'drive' ? race : stage
}
