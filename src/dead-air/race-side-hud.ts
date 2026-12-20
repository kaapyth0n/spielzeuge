import { railCue } from './dock-coach'
import { U, type Lang } from './engine'
import type { Driver, Race } from './races'
import { line, panel, poly, type Ctx, type Ink } from './race-art'

const words = (ru: string, de: string, en: string) => ({ ru, de, en })
const notices = {
  wire: words('РЕЛЬС', 'SCHIENE', 'RAIL'),
  wake: words('РУКАВ', 'NEBENARM', 'SIDE CHANNEL'),
  gate: words('ИСКРА', 'FUNKE', 'SPARK'),
  clear: words('ЦЕПЬ · ТУРБО', 'KETTE · TURBO', 'CHAIN · TURBO'),
  cut: words('ВИРАЖ', 'KEHRE', 'CARVE'),
  pass: words('ПЕРЕХВАТ +9', 'ABGEFANGEN +9', 'TAKEOVER +9'),
  shield: words('ПРИКРЫТИЕ', 'GEBLOCKT', 'GUARDED'),
  spray: words('СДУЛО −6', 'SOG −6', 'WAKE −6'),
  reverse: words('ОХЛАЖДЕНИЕ', 'KÜHLUNG', 'COOLING'),
  dive: words('КУВЫРОК', 'VORWÄRTS', 'FRONT FLIP'),
  miss: words('РАЗРЫВ', 'ABRISS', 'BROKEN CHAIN'),
}
const pass = words('A · ОБГОН', 'A · VORBEI', 'A · PASS')
const carve = words('ОТПУСТИ B', 'B LOSLASSEN', 'RELEASE B')
const lineUp = words('БОКОВОЙ ХОД', 'NEBENARM', 'SIDE CHANNEL')
const defend = words('ЗАЩИТА', 'BLOCK', 'GUARD')
const risk = words('ПОДХВАТ', 'WIND', 'DRAFT')
const bar = '#0a0624ed',
  gold = '#ffd77a',
  teal = '#76fff3'
export function branchHud(
  c: Ctx,
  lang: Lang,
  race: Race,
  p: Driver,
  w: number,
  h: number,
  mx: number,
  my: number,
  span: number,
  text: (word: string, x: number, y: number, n: number, tint: Ink) => void
) {
  const b = p.branch!
  const q = b.lane >= 0 ? race.branches![b.lane] : undefined
  const side = race.mode === 'side'
  let cue = ''
  if (q) {
    const next = q.marks.find((m) => m.s > p.s)
    const gap = next ? next.s - p.s : 0
    panel(c, mx - 3, my, span + 7, 25, bar)
    for (let j = 0; j < q.marks.length; j++) {
      const m = q.marks[j],
        x = mx + ((j + 0.5) * span) / q.marks.length
      const color = m.s <= p.s ? (b.marks & (1 << j) ? teal : '#987195') : m === next ? '#fffbd9' : '#8979a0'
      if (side) {
        const arrow = !j ? '→' : m.key === U ? '↑' : '↓'
        text(arrow, x - 5, my + 10, 15, color)
      } else {
        const px = mx + span * (0.5 + 0.45 * m.x)
        const y = my + 15 - 5 * j
        line(c, color, 2, px - 4, y, px, y - 3, px + 4, y)
      }
    }
    if (!side) {
      const x = mx + span * (0.5 + 0.45 * p.x)
      poly(c, gold, x - 4, my + 18, x, my + 12, x + 4, my + 18)
    }
    panel(c, mx, my + 21, span, 2, '#443152')
    panel(c, mx, my + 21, span * Math.max(0, 1 - gap / 54), 2, gold)
  } else if (!side) {
    const next = race.branches!.find((q) => q.s > p.s && q.s - p.s < 108)
    if (next) cue = lineUp[lang]
  }
  // The slot between position and speed stays visible in all three splits.
  // Change the instruction at takeoff and at each arrow on the rail.
  if (side && !race.relay) {
    const hint = railCue(race, p, lang, h < 190 ? p.id : 0)
    if (hint) {
      const font = h < 190 ? 13 : 15
      const width = hint.text.length * font * 0.61 + 22
      const left = (w - width) / 2 - 9
      const ink = hint.tone === 'hit' ? teal : hint.tone === 'miss' ? '#ff8195' : gold
      const jump = hint.tone === 'jump'
      panel(c, left, 5, width, font + 9, jump ? gold : bar)
      panel(c, left, font + 13, width, 2, ink)
      text(hint.text, left + 10, 10 + font / 2, font, jump ? '#100b21' : ink)
    }
  }
  // Leave the playfield clear in three-player and portrait splits.
  if (cue && !race.relay && h > 190 && w >= 315) {
    const width = cue.length * 7 + 14
    panel(c, w - width, my + 27, width, 16, bar)
    text(cue, w - width + 7, my + 35, 11, gold)
  }
  if (!race.relay && h > 190) {
    const target = b.draft >= 10 && b.target >= 0
    const value =
      b.warning && b.lane < 0
        ? (side ? '↓ ' : 'B ') + defend[lang]
        : b.turn >= 8
        ? carve[lang]
        : target
        ? pass[lang]
        : b.draft > 3
        ? risk[lang]
        : ''
    if (value && !p.lock && !p.hit) {
      const y = my + 24
      panel(c, 0, y, value.length * 7 + 14, 16, bar)
      text(value, 5, y + 8, 11, b.warning ? '#ffa989' : b.turn >= 8 || target ? gold : teal)
    }
  }
  if (side && !race.relay && b.lane < 0 && h > 190 && (b.mix || b.mixUntil > race.t)) {
    const x = w - 61,
      y = h - 22
    panel(c, x, y, 58, 18, bar)
    for (let i = 0; i < 3; i++)
      text('←↑→'[i], x + 6 + i * 17, y + 9, 13, b.mixUntil > race.t ? gold : b.mix & (1 << i) ? teal : '#746681')
  }
  if (b.mixUntil > race.t && !p.hit && !p.lock) return words('ТРИ ТРЮКА', 'DREI TRICKS', 'TRICK TRIO')[lang]
  if ((b.slipUntil ?? 0) > race.t && !p.hit && !p.lock) return words('В СТРУЕ', 'IM SOG', 'SLIPSTREAM')[lang]
  return b.note && !p.hit && !p.lock ? notices[b.sign][lang] : ''
}
