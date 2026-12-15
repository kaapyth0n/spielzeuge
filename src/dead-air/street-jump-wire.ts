import { launchWindow, mark, rideY, type ReturnLine } from './street-jump-relay'
import { grip, strap } from './street-jump-cast'
import { box, path, blue, dark, white, rose, gold, text, clamp, type Ctx } from './street-art'
import { bar, glow } from './street-jump-terminal'
import type { Runner } from './street-jump'
import type { Target } from './street-jump-air'
import { trim } from './street-sprites'

const brass = '#e48861',
  steel = '#544778',
  ink = '#1c1738'

function fastLine(c: Ctx, l: ReturnLine, scroll: number, t: number, crew: Runner[], reduced: boolean) {
  const begin = l.rail.x + l.rail.w * 0.47
  const end = l.end
  if (begin > scroll + 675 || end < scroll - 20) return
  const power = l.active
  const rolling = crew.some((p) => p.zip?.track === l)
  const hue = rolling ? white : power ? gold : '#ae7c77'
  const x0 = begin - scroll,
    x1 = end - scroll
  const y0 = l.rail.y - 61,
    y1 = l.exit - 61
  c.save()
  c.globalAlpha = power ? 1 : 0.6
  // A real insulated bypass above the live gates. Supports are deliberately
  // thinner than the playable ledges and use a round instead of flat end.
  for (const [x, y] of [
    [x0, y0],
    [x1, y1],
  ]) {
    bar(c, x, y, x + 21, 0, dark, 5)
    bar(c, x + 2, y, x + 23, 0, steel, 1)
    bar(c, x, y, x - 17, 0, dark, 3)
    box(c, dark, x - 9, y - 12, 18, 14)
    box(c, hue, x - 6, y - 9, 12, 3)
  }
  c.beginPath()
  c.moveTo(x0, y0)
  c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 26.5, x1, y1)
  c.strokeStyle = dark
  c.lineWidth = 4
  c.stroke()
  c.strokeStyle = hue
  c.lineWidth = 1.5
  c.stroke()
  for (let j = 0; j < 7; j++) {
    const f = (((reduced || !power ? 0 : t * (rolling ? 2.45 : 0.61)) + j * 25) % 175) / 175
    const x = x0 + (x1 - x0) * f
    const y = rideY(l, x + scroll) - 61
    box(c, dark, x - 3, y - 3, 6, 6)
    box(c, hue, x - 1, y - 2, 3, 4)
  }
  if (rolling) {
    const begin = x1 - launchWindow
    const center = begin + launchWindow / 2
    const y = rideY(l, center + scroll) - 61
    c.beginPath()
    for (let j = 0; j <= 16; j++) {
      const x = begin + (j * launchWindow) / 16
      const v = rideY(l, x + scroll) - 61
      if (!j) c.moveTo(x, v)
      else c.lineTo(x, v)
    }
    c.strokeStyle = gold
    c.lineWidth = 4
    c.stroke()
    c.strokeStyle = white
    c.lineWidth = 1
    c.stroke()
    for (let j = 0; j <= 10; j++) {
      const x = begin + (j * launchWindow) / 10,
        v = rideY(l, x + scroll) - 61
      box(c, gold, x - 1, v - 5, 2, 10)
    }
    path(c, dark, center - 21, y + 12, center + 20, y + 12, center + 20, y + 33, center - 21, y + 33)
    text(c, 'A', center - 9, y + 23, gold, 15)
    path(
      c,
      white,
      center + 1,
      y + 17,
      center + 12,
      y + 17,
      center + 12,
      y + 28,
      center + 9,
      y + 28,
      center + 9,
      y + 22,
      center + 2,
      y + 29,
      center - 1,
      y + 26,
      center + 6,
      y + 20,
      center + 1,
      y + 20
    )
    const end = l.to.x + l.to.w * (l.id === 2 ? 0.62 : 0.78) - scroll
    for (const s of [-1, 1]) bar(c, end + 12 * s, l.to.y - 13, end, l.to.y - 5, blue, 2)
  }
  if (power && !rolling) {
    const x = l.rail.x + l.rail.w - scroll - 19
    const y = l.rail.y - 28
    path(c, dark, x - 24, y - 12, x + 20, y - 12, x + 31, y, x + 20, y + 11, x - 24, y + 11)
    text(c, 'B', x - 11, y, gold, 15)
    for (let j = 0; j < 2; j++) {
      const f = x + 2 + j * 9
      path(c, hue, f, y - 7, f + 4, y - 7, f + 10, y, f + 4, y + 7, f, y + 7, f + 6, y)
    }
  }
  c.restore()
}

function platform(c: Ctx, l: ReturnLine, scroll: number, t: number, reduced: boolean) {
  const b = l.bridge,
    x = b.x - scroll,
    w = b.w
  if (x > 665 || x + w < -30) return
  const y = b.y,
    u = x + w * 0.5
  const a = clamp(l.opened / 48, 0, 1)
  const hue = l.pulse ? white : gold
  if (!l.active) {
    for (const at of [x + 14, x + w - 14]) {
      box(c, dark, at - 8, 292, 16, 30)
      box(c, brass, at - 6, 295, 12, 4)
      box(c, rose, at - 3, 290, 6, 2)
    }
    return
  }
  for (const i of [-1, 1]) {
    const p0 = u + i * (w * 0.5 - 18)
    bar(c, p0, 331, u + i * 13, y + 14, dark, 8)
    bar(c, p0, 331, u + i * 13, y + 14, steel, 4)
    bar(c, p0, 331, u + i * 13, y + 14, white, 1)
    bar(c, u + i * 11, 331, p0, y + 14, dark, 6)
    bar(c, u + i * 11, 331, p0, y + 14, brass, 2)
  }
  box(c, dark, x, y, w, 16)
  box(c, hue, x, y, w, 3)
  box(c, ink, x + 4, y + 6, w - 8, 7)
  for (let i = 0; i < w - 22; i += 15) {
    const px = x + 6 + i
    box(c, steel, px, y + 7, 11, 4)
    box(c, hue, px + 2, y + 7, 6, 2)
  }
  box(c, dark, u - 22, y + 3, 44, 21)
  text(c, mark(l.id), u, y + 13, hue, 15)
  for (const i of [-1, 1]) {
    const at = u + i * 38
    const d = reduced ? 0 : (t * 0.46) % 16
    path(
      c,
      blue,
      at - 9,
      y - 9 - d,
      at,
      y - 16 - d,
      at + 9,
      y - 9 - d,
      at + 9,
      y - 5 - d,
      at,
      y - 11 - d,
      at - 9,
      y - 5 - d
    )
    if (l.pulse) glow(c, at, y - 5, gold, 24)
  }
  if (!reduced && (l.pulse || a < 1)) {
    for (let i = 0; i < 24; i++) {
      const d = (t + i * 7) % 29
      const lift = ((i % 3) + 4) * d * 0.55 - 0.096 * d * d
      box(c, i % 2 ? white : blue, x + ((i * 59) % w), y + 9 - lift, 1, 1 + (i % 3))
    }
  }
}

export function connections(c: Ctx, lines: ReturnLine[], scroll: number, t: number, crew: Runner[], reduced: boolean) {
  for (const l of lines) {
    fastLine(c, l, scroll, t, crew, reduced)
    platform(c, l, scroll, t, reduced)
  }
}

export function carriage(c: Ctx, p: Runner, scroll: number, t: number, reduced: boolean) {
  if (!p.zip) return
  const x = p.x - scroll + grip.x,
    y = rideY(p.zip.track, p.x + grip.x + (p.gear.offset ?? 0)) - 61
  const hand = p.y + grip.y + strap(p)
  bar(c, x, y, x, hand, dark, 5)
  bar(c, x, y, x, hand, white, 1.5)
  box(c, dark, x - 4, hand - 1, 9, 3)
  box(c, trim[p.id], x - 3, hand, 7, 1)
  box(c, dark, x - 11, y - 6, 21, 10)
  for (let i = 0; i < 2; i++) {
    const u = x - 6 + i * 10
    c.beginPath()
    c.arc(u, y - 1, 4, 0, Math.PI * 2)
    c.strokeStyle = gold
    c.lineWidth = 1.4
    c.stroke()
    box(c, white, u - 1, y - 2, 2, 2)
  }
  if (!reduced)
    for (let i = 0; i < 12; i++) {
      const age = (t + i * 17) % 19
      box(
        c,
        i % 2 ? gold : white,
        x - age * (2 + (i % 4)),
        y - age * ((i % 3) - 1) * 0.92 + age * age * 0.056,
        1 + (i % 4),
        1
      )
    }
}

// Show the next contact. Use a cross for danger so the difference
// stays visible without relying on colour.
export function landing(c: Ctx, p: Runner, target: Target, scroll: number) {
  // Mark the material point that will catch the runner, so the light
  // rides a moving lift or skiff instead of hovering above the water.
  const x = target.x - scroll + (target.kind === 'deck' ? target.deck.x - target.left : 0)
  const y = target.kind === 'deck' ? target.deck.y : target.y
  if (x < 0 || x > 640) return
  const risk = target.kind === 'danger' || target.kind === 'water'
  const hue = risk ? rose : target.kind === 'spring' ? gold : trim[p.id]
  const w = clamp(10 + target.inTicks * 0.35, 10, 23)
  c.save()
  c.globalAlpha = clamp(1.1 - target.inTicks / 90, 0.6, 1)
  if (!risk) {
    c.beginPath()
    c.ellipse(x, y - 1, w, 2, 0, 0, Math.PI * 2)
    c.fillStyle = dark
    c.fill()
    box(c, hue, x - w, y - 2, w * 2, 2)
  }
  for (const side of [-1, 1]) {
    const cx = x + side * w
    const top = y - 6
    bar(c, cx, top - 3, cx - side * 5, top, dark, 6)
    bar(c, cx, top + 3, cx - side * 5, top, dark, 6)
    bar(c, cx, top - 3, cx - side * 5, top, hue, 2)
    bar(c, cx, top + 3, cx - side * 5, top, hue, 2)
  }
  if (risk) text(c, '×', x, y - 7, rose, 17)
  else if (target.inTicks > 12) box(c, white, x - 1, y - 7, 2, 5)
  c.restore()
}

export function help(c: Ctx, x: number, y: number, t: number, reduced: boolean) {
  const b = clamp(y - 81, 62, 281)
  path(c, dark, x - 24, b - 9, x + 24, b - 9, x + 24, b + 8, x + 6, b + 8, x, b + 14, x - 6, b + 8, x - 24, b + 8)
  const hue = reduced || t % 30 < 15 ? gold : white
  text(c, 'SOS', x, b, hue, 13)
  for (const i of [-1, 1]) box(c, hue, x + i * 18 - 1, b - 5, 2, 10)
}

export function airlift(c: Ctx, scroll: number, players: Runner[], t: number, hold: number, reduced: boolean) {
  if (!hold) return
  c.save()
  c.globalAlpha = hold / 20
  for (const p of players) {
    if (p.arrival || p.rescue) continue
    const x = p.x - scroll
    const g = c.createLinearGradient(x, 230, x, 321)
    g.addColorStop(0, '#52ffe400')
    g.addColorStop(1, '#52ffe478')
    c.fillStyle = g
    c.fillRect(x - 35, 230, 70, 91)
    for (let i = 0; i < 16; i++) {
      const v = 314 - (((reduced ? 0 : t * 2) + i * 13) % 79)
      box(c, i % 3 ? blue : white, x - 34 + ((i * 27) % 69), v, 1, 3 + (i % 4))
    }
  }
  c.restore()
}

export function wake(c: Ctx, x: number, y: number, t: number, load: number, col: string) {
  const f = t / load
  if (f <= 0 || f >= 1) return
  const w = 27 * (1 - f) + 11
  c.save()
  c.globalAlpha = Math.max(0.15, f)
  for (const sign of [-1, 1]) {
    const u = x + sign * w
    path(c, col, x + sign * 7, y, u, y, u + sign * 11, y - 2, x + sign * 17, y - 2)
    box(c, white, u, y - 3, 3, 1)
  }
  c.restore()
}
