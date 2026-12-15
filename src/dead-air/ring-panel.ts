import type { Fighter } from './street-fight'
import { A, B, U, D, L, R, type Lang } from './engine'
import { type Ctx, type Painter, box, path, text, blue, gold, rose, white, words } from './street-art'
import { trim } from './street-sprites'
import type { Dojo } from './street-gym'

export const label = (f: Fighter, lang: Lang) => (f.ai ? words(lang, 'БОТ', 'CPU', 'CPU') : 'P' + (f.index + 1))
export type Follow = { link: boolean; signature: boolean }

export function corner(
  c: Ctx,
  team: Fighter[],
  duel: boolean,
  art: Painter,
  lang: Lang,
  stage: string,
  clock: number,
  dojo?: Dojo,
  follow?: (f: Fighter) => Follow
) {
  for (const f of team) {
    const east = f.index === 1
    const base = f.index === 2 ? 47 : 0
    const col = trim[f.id]
    const full = f.charge >= 100
    c.save()
    c.translate(east ? 640 : 0, base)
    if (east) c.scale(-1, 1)
    path(c, '#06051ad9', 4, 4, 270, 4, 251, 45, 4, 45)
    path(c, col, 5, 4, 263, 4, 262, 6, 5, 6)
    for (let i = 0; i < 3; i++) {
      const x = 263 - i * 5
      path(c, i < f.rounds ? gold : '#f1e5ff55', x, 9, x + 3, 9, x - 6, 19, x - 9, 19)
    }
    const w = 198
    const hp = (w * f.hp) / f.max
    box(c, '#46204b', 50, 21, w, 8)
    box(c, f.hp < f.max * 0.25 ? rose : col, 50, 21, hp, 8)
    box(c, '#ffffffaa', 50, 21, hp, 2)
    for (let i = 1; i < 8; i++) box(c, '#2609285e', 50 + (i * w) / 8, 21, 1, 8)
    path(c, '#38243d', 49, 33, 179, 33, 175, 40, 45, 40)
    const p = f.charge * 1.3
    path(c, full ? white : f.charge >= 24 ? gold : rose, 49, 33, 49 + p, 33, 45 + p, 40, 45, 40)
    for (const n of [14, 24, 36, 50, 75]) {
      const x = 49 + n * 1.3
      path(c, '#281333ca', x, 33, x + 1, 33, x - 3, 40, x - 4, 40)
    }
    path(c, '#ff93cd', 94, 41, 98, 41, 96, 44)
    box(c, '#ffffff44', 201, 34, 41, 5)
    box(c, f.dash ? '#9282af' : blue, 201, 34, 41 * (1 - f.dash / 90), 5)
    if (f.strain) {
      box(c, '#170b2a', 49, 44, w, 3)
      box(c, f.strain >= 66 ? rose : gold, 49, 44, w * Math.min(1, f.strain / 66), 3)
    }
    art.portrait(c, f.id, 11, 10)
    c.restore()
    const print = (s: string, x: number, y: number, color: string, size = 12, right = false) =>
      text(c, s, east ? 640 - x : x, base + y, color, size, right !== east ? 'right' : 'left')
    print(label(f, lang), 50, 14, col)
    print(f.hp + '', 80, 14, white)
    print('B', 196, 38, f.dash ? '#b8a6c4' : blue, 11, true)
    print(f.charge + '', 112, 37, white, 12)
    if (full) print('A+B', 176, 37, gold, 11, true)
    const next = follow?.(f)
    if (f.swing && next && (next.link || next.signature)) {
      // Keep both follow-ups on this player's strip when several fighters
      // share a lane. The remaining window drains towards the portrait.
      const w = 88 * Math.min(1, (f.swing.length - f.swing.tick) / 16)
      box(c, col, east ? 640 - 153 - w : 153, base + 19, w, 2)
      if (next.link) print('› A ‹', next.signature ? 195 : 241, 13, blue, 13, true)
      if (next.signature) print('› B ‹', 241, 13, '#ffb4db', 13, true)
    } else if (!duel) print(String(f.score).padStart(6, '0'), 244, 14, white, 12, true)
    else if (f.strain >= 66) print(words(lang, 'ПРОБОЙ', 'BRUCH', 'BREAK'), 236, 14, rose, 12, true)
    else {
      for (let i = 0; i < 2; i++) {
        const a = east ? 640 - 227 + 14 * i : 227 - 14 * i
        path(c, i < f.rounds ? gold : '#674577', a, base + 8, a + 5, base + 13, a, base + 18, a - 5, base + 13)
      }
    }
  }
  path(c, '#09061ae6', 274, 4, 366, 4, 346, 45, 294, 45)
  path(c, gold, 294, 44, 346, 44, 345, 46, 295, 46)
  const caption = dojo ? dojo.page + 1 + '/10' : stage
  text(c, caption, 320, 14, gold, 11)
  text(c, dojo ? (dojo.good ? '✓' : '∞') : String(clock), 320, 32, dojo?.good ? blue : clock < 10 ? rose : white, 21)
  if (dojo) {
    for (let i = 0; i < 10; i++) {
      const x = 260 + i * 12
      box(c, '#120929d4', x, 49, 12, 6)
      box(c, dojo.passed & (1 << i) ? blue : i === dojo.page ? gold : '#63486d', x + 2, 50, 9, 4)
    }
    const mask = team[0].previous
    const labels = ['←', '↑', '↓', '→', 'A', 'B']
    ;[L, U, D, R, A, B].forEach((bit, i) => {
      const x = 254 + i * 25 + (i > 3 ? 6 : 0)
      const active = !!(mask & bit)
      path(c, active ? blue : '#0b071be7', x - 8, 334, x + 13, 334, x + 9, 355, x - 12, 355)
      box(c, active ? gold : '#c4bfff85', x - 11, 354, 20, 2)
      text(c, labels[i], x, 345, active ? gold : white, 15)
    })
  }
}
