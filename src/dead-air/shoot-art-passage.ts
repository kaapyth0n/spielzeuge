import { box, dark, path, text, white, type Ctx } from './street-art'
import { glow, line } from './shoot-art-light'
import { mark } from './street-jump-relay'

const paint = ['#fee4bf', '#51233c', '#337db3']
const lit = ['#78ffee', '#ffca5a', '#f6a6ff']

// A person steps into the doorway or leans over a gunwale. Keep a
// distinct coat and light for each of the three original calls.
function salute(c: Ctx, id: number, t: number, jacket: boolean) {
  const phase = Math.sin(t * 0.17 + id)
  const edge = lit[id]
  const x = 7 + Math.round(phase * 3)
  const y = -16 + Math.round(phase * phase * 2)
  box(c, dark, -5, -12, 10, 13)
  box(c, dark, -6, -9, 12, 6)
  box(c, dark, -4, -18, 8, 8)
  box(c, dark, -3, -19, 5, 2)
  box(c, '#ffba80', -2, -15, 5, 4)
  box(c, '#fff0be', 1, -15, 2, 2)
  box(c, id === 0 ? white : edge, -4, -18, 7, 2)
  if (id === 0) box(c, '#f54765', 0, -18, 1, 3)
  if (id === 1) box(c, dark, -3, -15, 6, 1)
  if (id === 2) box(c, white, -3, -19, 5, 1)
  path(c, paint[id], -4, -10, 3, -10, 4, -1, -4, -1)
  box(c, edge, -4, -10, 8, 2)
  box(c, white, 0, -8, 1, 4)
  line(c, dark, 5, 3, -8, x, y)
  line(c, paint[id], 3, 3, -8, x, y)
  box(c, dark, x - 2, y - 4, 5, 5)
  box(c, '#ffdbad', x - 1, y - 3, 3, 3)
  if (jacket) {
    const hem = x + 10 + Math.round(phase * 3)
    path(c, dark, x, y - 6, hem + 2, y - 10, hem, y + 2, x, y)
    path(c, white, x, y - 5, hem, y - 8, hem - 2, y, x, y - 1)
    box(c, '#96b2cf', hem - 4, y - 5, 2, 5)
  }
}

export function door(c: Ctx, x: number, id: number, t: number, open: number) {
  c.save()
  c.translate(x + 12, 41)
  box(c, dark, -13, -31, 27, 32)
  box(c, '#bf5260', -11, -28, 22, 26)
  box(c, '#ffab61', -11, -28, 22, 21)
  box(c, '#ffe49c', -11, -27, 22, 14)
  glow(c, 0, -16, 32, 24, lit[id], 0.5)
  salute(c, id, t, false)
  const width = Math.round(10 - open * 9)
  for (const u of [-11, 11 - width]) {
    box(c, dark, u, -28, width, 27)
    if (width > 2) box(c, '#887fa7', u + 1, -28, width - 2, 25)
  }
  box(c, dark, -12, -3, 24, 3)
  box(c, white, -11, -2, 22, 1)
  c.restore()
}

export function sign(c: Ctx, x: number, y: number, id: number) {
  box(c, dark, x - 13, y - 8, 27, 17)
  box(c, lit[id], x - 12, y + 7, 25, 2)
  text(c, mark(id + 1), x, y, lit[id], id === 2 ? 16 : 13)
}

export function deckhand(c: Ctx, x: number, y: number, id: number, t: number, medical: boolean) {
  c.save()
  c.translate(x, y)
  sign(c, 0, 16, id)
  c.translate(16, 8)
  salute(c, id, t, medical)
  box(c, dark, -7, -3, 13, 5)
  box(c, lit[id], -7, -3, 13, 2)
  c.restore()
}
