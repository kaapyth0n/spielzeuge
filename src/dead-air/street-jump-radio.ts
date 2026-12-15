import type { Lang, Setup } from './engine'
import { box, gold, text, white, words, type Ctx } from './street-art'
import { mark } from './street-jump-relay'
import { script } from './voice-lines'

export const roofTapes = ['roof-doors', 'roof-stairs', 'roof-rain'] as const

// The guide answers the runner under this player's thumb. The shortwave band
// is shared by the crew and stays audible through a zip or a cable release.
export class RoofRadio {
  private id: (typeof roofTapes)[number] | 'roof-air' = 'roof-air'
  private until = 0
  private channel = 0
  caption = ''
  hint = ''

  private readonly speak: Setup['speak']
  constructor(speak: Setup['speak']) {
    this.speak = speak
  }

  tune(time: number, channel = 0) {
    this.channel = channel
    this.id = channel ? roofTapes[channel - 1] : 'roof-air'
    this.until = time + (channel ? 242 : 181)
    this.speak?.(this.id)
  }

  close() {
    this.caption = this.hint = ''
  }

  draw(c: Ctx, time: number, lang: Lang, note: string, small: boolean, source: RoofRadio = this) {
    this.hint = note
    this.caption = ''
    if (time < source.until) {
      const label = source.channel ? mark(source.channel) + words(lang, '  +3 с', '  +3 s', '  +3 s') : '89.9'
      const line = script[source.id][lang]
      this.caption = label + '　' + line
      if (!small) {
        const size = Math.min(14, 813 / line.length)
        const w = Math.ceil((line.length * size * 0.61 + 92) / 2)
        box(c, '#080921ec', 320 - w, 306, w * 2, 22)
        box(c, gold, 320 - w, 306, 3, 22)
        text(c, label, 358 - w, 317, gold, 13)
        text(c, line, 354, 317, white, size)
      }
    }
  }
}
