import { delivery } from './delivery'
import { lang } from './ui'
import { script, type TakeId } from './voice-lines'
import { pendingLine } from './voice-track'

// A scene's clock can keep advancing while Web Audio is interrupted. Also
// cover the first download and device speech. Bound the wait independently
// of the visual hold, in case the context or the synthesizer never returns.
export function speaking(id: TakeId, elapsed: number, expectedEnd = 0) {
  const words = script[id][lang]
  if (elapsed >= Math.max(expectedEnd, words.length / 10) + 4) return false
  return pendingLine(id) || delivery.speaking(words)
}
