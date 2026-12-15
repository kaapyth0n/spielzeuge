import { btn, icon, lang, t } from './ui'
import { script } from './voice-lines'
import { speakerNames } from './speaker-names'
import type { DockProgress } from './dock-run'

const cuts = ['dock-deck', 'dock-bell', 'dock-late', 'dock-ask', 'dock-all', 'dock-mine'] as const
// The two spools remember their position while the driver opens settings
// or changes the language. No transition depends on having an audio device.
export class BusDeck {
  private at = 0
  advance(next: number, tape: DockProgress, start: boolean) {
    if (tape.dockLights !== 7 || !Number.isInteger(next) || next < 0 || next >= cuts.length) return false
    const valid = start
      ? next === 0
      : next === 0 ||
        next === this.at ||
        (this.at === 3 ? next === 4 || next === 5 : this.at < 3 && next === this.at + 1)
    if (!valid) return false
    this.at = next
    if (next === 4 || next === 5) tape.dockCut = next - 3
    return true
  }
  markup(tape: DockProgress) {
    const i = this.at,
      part = script[cuts[i]]
    const head = t('Голос семёрки', 'Die Stimme der Sieben', 'Voice of the seven')
    const keys = [
      icon('play') + t('Пуск', 'Abspielen', 'Play'),
      '⏏ ' + t('Снять автостоп', 'Bandstopp lösen', 'Release auto-stop'),
      t('Взглянуть на Руслана', 'Ruslan ansehen', 'Look at Ruslan') + ' →',
    ]
    const cut = (n: number, label: string) =>
      btn('intercom' + (n + 3), (tape.dockCut === n ? '✓ ' : '') + label, n === 1 ? 'hot' : '')
    const next =
      i < 3
        ? btn('intercom' + (i + 1), keys[i], 'hot')
        : i === 3
        ? cut(1, t('Целиком в салон', 'Alles im Bus spielen', 'Play it all on the bus')) +
          cut(2, t('После щелчка только тебе', 'Nach dem Klick nur für dich', 'Keep the last bit for yourself'))
        : btn('closeport', t('Выйти из автобуса', 'Aussteigen', 'Step off the bus'), 'hot') +
          btn('intercom0', '◀◀ ' + t('Перемотать', 'Zurückspulen', 'Rewind'))
    const name = speakerNames()[part.speaker]
    const reel = (n: number) =>
      `<span class="drum" style="--turns:${10 + (n ? Math.min(i, 3) : 3 - Math.min(i, 3)) * 6}px"><i></i></span>`
    const leds = Array.from(
      { length: 28 },
      (_, i) =>
        `<i style="--level:${28 + Math.abs(Math.sin(i * 1.902) * Math.cos(i * 0.43)) * 72}%;--delay:${
          -(i % 7) * 0.11
        }s"></i>`
    ).join('')
    const ticks = ['00:00', '00:02', '00:06', '00:07', '00:07', '00:02']
    return `<article class="port-talk deck-talk">
    <div class="deck-night d${i}" aria-hidden="true">
      <div class="deck-mast"><b>07</b><span>89.9 FM</span><small>● ${ticks[i]}</small></div>
      <div class="deck-body">
        <div class="deck-label"><b>А</b><span>${head}</span><em>07</em></div>
        <div class="deck-aperture">${reel(0)}<div>${leds}</div>${reel(1)}</div>
        <div class="deck-sill"></div>
      </div>
    </div>
    <h2>07 · ${head}</h2>
    <div class="deck-quote"><strong>${name}</strong><p data-voice>${part[lang]}</p></div>
    <div class="deck-keys">${next}
      ${btn('intercom' + i, icon('sound') + t('Ещё раз', 'Nochmal', 'Replay'))}
    </div></article>`
  }
}
