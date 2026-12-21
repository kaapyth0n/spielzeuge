import type { Lang, Setup } from './engine'
import { box, gold, text, white, words, type Ctx } from './street-art'
import { mark } from './street-jump-relay'
import { tapeFrame } from './street-jump-city'
import type { Escort } from './shoot-escort'
import { translations, script } from './voice-lines'

// Each entry is a section of the actual route. The queue of boss assists
// is packed, so it cannot tell us which passenger was heard.
export const convoyTapes = {
  run: ['convoy-train', 'convoy-bag', 'convoy-kite', 'convoy-horn'],
  fly: ['convoy-lock', 'convoy-coat', 'convoy-reels', 'convoy-rope'],
} as const

const accents = [gold, '#78ffee', '#ffca5a', '#f6a6ff']

function caller(vertical: boolean, channel: number, lang: Lang) {
  if (!channel) return vertical ? words(lang, ...translations('name-nika')) : words(lang, ...translations('name-kira'))
  const job =
    channel === 1
      ? words(lang, 'Медик', 'Sanitäterin', 'Medic')
      : channel === 2
      ? words(lang, 'Киномеханик', 'Vorführer', 'Projectionist')
      : words(lang, 'Докер', 'Dockarbeiter', 'Docker')
  return mark(channel) + ' · ' + job
}

export class ConvoyRadio {
  private channel = 0
  private until = 0
  private readonly vertical: boolean
  private readonly crew: Escort
  private assist = -1
  private lastScreen?: HTMLCanvasElement
  private stamp = ''
  private readonly speak: Setup['speak']
  caption = ''
  hint = ''

  constructor(crew: Escort, speak: Setup['speak']) {
    this.crew = crew
    this.vertical = crew.vertical
    this.speak = speak
  }

  private get id() {
    return convoyTapes[this.vertical ? 'fly' : 'run'][this.channel]
  }

  tune(tick: number, newlyHeard: number) {
    if (tick !== 1 && !newlyHeard) return
    this.channel = newlyHeard ? 32 - Math.clz32(newlyHeard) : 0
    this.until = tick + (newlyHeard ? 178 : 194)
    this.speak?.(this.id)
  }

  close() {
    this.until = 0
    this.assist = -1
    this.caption = this.hint = ''
  }

  // The portrait display resolves signals in section order. A missed
  // channel stays dark. Assists arrive in delivery order at the Jammer.
  monitor(screen: HTMLCanvasElement) {
    if (!screen) return
    const e = this.crew
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const frame = still ? 0 : Math.floor(e.time / 5)
    const stamp = [frame, e.returned, e.section, this.assist].join('/')
    if (screen === this.lastScreen && this.stamp === stamp) return
    const c = screen.getContext('2d')
    if (!c) return
    this.lastScreen = screen
    this.stamp = stamp
    c.clearRect(0, 0, screen.width, screen.height)
    let delivered = 0
    for (let i = 0; i < 3; i++) {
      const heard = !!(e.returned & (1 << i))
      const active = e.section === i || (heard && delivered === this.assist)
      const tone = active || heard ? accents[i + 1] : '#9d95be'
      c.save()
      c.translate(150 * i, 0)
      c.beginPath()
      c.rect(0, 0, 144, 92)
      c.clip()
      c.globalAlpha = heard ? 1 : active ? 0.53 : 0.22
      tapeFrame(c, i, heard ? frame * 5 : 0, false)
      c.globalAlpha = 1
      if (!heard) {
        for (let y = 1; y < 66; y += 3) box(c, '#090920aa', 0, y, 144, 1)
        if (active) box(c, '#fff4cf59', 0, (frame * 2) % 66, 144, 2)
      }
      box(c, '#201935', 0, 66, 144, 26)
      box(c, tone, 0, 66, 144, active ? 3 : 1)
      text(c, mark(i + 1), 21, 80, tone, 17)
      const aid = heard ? e.saved[delivered++] : undefined
      if (aid) text(c, aid === 'spark' ? '◆' : aid === 'jet' ? '×3' : '+', 116, 80, tone, 17)
      for (let j = 0; j < 12; j++) {
        const height = active
          ? 3 + Math.round(11 * Math.abs(Math.sin(frame * 0.5 + j * 1.13)))
          : heard
          ? 3 + ((j * 7) % 9)
          : 2
        box(c, tone, 45 + j * 4, 80 - Math.floor(height / 2), 2, height)
      }
      c.restore()
    }
  }

  draw(c: Ctx, tick: number, lang: Lang, hint: string, small: boolean, reduced: boolean, phase: number) {
    this.assist = this.crew.aid ? phase : -1
    this.hint = hint
    this.caption = ''
    if (tick >= this.until) return
    const name = caller(this.vertical, this.channel, lang)
    const line = script[this.id][lang]
    this.caption = name + '　' + line
    if (small) return
    // The canal bank above the dock and the strip below the train roof
    // stay outside the player's path, even while the crew is dodging.
    const tint = accents[this.channel]
    const left = this.vertical ? 509 : 78
    const y = this.vertical ? 56 : 297
    const width = this.vertical ? 124 : 484
    c.save()
    c.translate(left, y)
    box(c, '#0c0927f2', 0, 0, width, this.vertical ? 126 : 32)
    box(c, tint, 0, 0, width, 2)
    for (let i = 0; i < 7; i++) {
      const h = reduced ? 2 + ((i * 3) % 6) : Math.floor(2 + 6 * Math.abs(Math.sin(i * 1.13 + tick * 0.21)))
      box(c, tint, (this.vertical ? 49 : 9) + 4 * i, (this.vertical ? 15 : 17) - h, 2, 2 * h)
    }
    if (this.vertical) {
      text(c, name, 62, 35, tint, Math.min(14, 183 / name.length))
      const rows: string[] = []
      c.font = 'bold 15px "IBM Plex Mono", monospace'
      for (const word of line.split(' ')) {
        const row = rows.length - 1
        if (row < 0 || c.measureText(rows[row] + ' ' + word).width > 115) rows.push(word)
        else rows[row] += ' ' + word
      }
      const step = Math.min(18, 75 / rows.length)
      rows.forEach((row, i) =>
        text(c, row, 62, 84 + (i - (rows.length - 1) / 2) * step, white, Math.min(15, step, 186 / row.length))
      )
    } else {
      const size = Math.min(16, 688 / this.caption.length)
      text(c, name, 42, 17, tint, size, 'left')
      const x = c.measureText(name).width + 57
      text(c, line, x, 17, white, size, 'left')
    }
    c.restore()
  }
}
