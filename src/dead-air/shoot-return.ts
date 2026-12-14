import type { Fx, Lang } from './engine'
import type { Escort, Pos } from './shoot-escort'
import { blue, box, clamp, dark, gold, path, rose, text, white, words, type Ctx } from './street-art'

type Lock = Pos & { delay: number; lanes: number[] }
type Sight = { angle: number; age: number; side: number; rays: number[] }
type Echo = { age: number; from: Pos[]; junction: Pos; phase: number; score: number }

// One answer per segment. The old evasion routes stay open. Doing nothing
// never pays, and farming an idle boss never creates more opportunities.
export class ReturnSignal {
  lock?: Lock
  sight?: Sight
  echo?: Echo
  cleared = 0
  takes: number[]
  constructor(players: number) {
    this.takes = Array.from({ length: players }, () => 0)
  }
  open() {
    this.lock = this.sight = undefined
  }
  step(e: Escort, phase: number, cycle: number, release: boolean[], fx: (s: Fx) => void) {
    if (this.echo && ++this.echo.age > 41) this.echo = undefined
    const w = e.warning
    if (!w || w.delay <= 0 || cycle >= 208 || this.cleared & (1 << phase)) {
      this.lock = undefined
      return false
    }
    if (!this.lock) {
      // The crossing keeps its altitude. Lock the target before the
      // pilot moves. Always allow a horizontal approach in < 0.65 s.
      const direction = w.x < 320 ? 1 : -1
      const x = e.vertical ? w.x + direction * (e.aid === 'med' ? 84 : 106) : w.x
      const y = e.vertical ? w.y : 164
      const lanes = [x]
      if (e.aid === 'jet' && w.x - direction * 95 >= 166 && w.x - direction * 95 <= 474)
        lanes.push(w.x - direction * 95)
      this.lock = { x, y, delay: w.delay, lanes }
    }
    const l = this.lock
    l.delay = w.delay
    const senders: number[] = []
    for (const [i, p] of e.crew.entries()) {
      if (p.hp <= 0) continue
      // An ally may be standing on the chosen crossing when the sweep is
      // announced. Let everyone see it arm before resolving that overlap.
      if (e.vertical && w.delay > 50) continue
      if (
        e.vertical
          ? Math.abs(p.y - l.y) < 19 && l.lanes.some((x) => Math.abs(p.x - x) < (e.aid === 'med' ? 27 : 20))
          : release[i]
      )
        senders.push(i)
    }
    if (!senders.length) return false
    const score = Math.floor((e.aid ? 480 : 320) / senders.length)
    this.echo = {
      age: 0,
      junction: { x: l.x, y: l.y },
      phase,
      score,
      from: senders.map((i) => {
        const p = e.crew[i]
        this.takes[i]++
        p.score += score
        // A drone already cancels the sweep. Give its carrier a reason
        // to send a reply anyway, without promising an extra life.
        p.spread = Math.max(p.spread, e.aid === 'spark' ? 117 : 62)
        p.shield = Math.max(p.shield, e.aid === 'med' ? 74 : 39)
        if (e.aid === 'jet') p.charge = 100
        return { x: p.x, y: p.y }
      }),
    }
    w.cancelled = true
    this.cleared |= 1 << phase
    this.lock = undefined
    this.sight = undefined
    fx('swallow')
    return true
  }
  jammed(phase: number, cycle: number) {
    return cycle < 148 && !!(this.cleared & (1 << phase))
  }
  cue(e: Escort, lang: Lang) {
    if (!this.lock) return ''
    if (e.vertical)
      return words(
        lang,
        '↕ УЙДИ ИЛИ ПЕРЕСЕКИ ЗОЛОТОЕ КОЛЬЦО',
        '↕ AUSWEICHEN ODER DURCH DEN GOLDRING',
        '↕ DODGE OR CROSS THE GOLD RING'
      )
    if (!e.crew.some((p) => p.hp > 0 && this.lock!.delay > 32 - p.focus)) {
      return e.aid === 'spark'
        ? words(lang, 'ДРОН ПРИКРОЕТ', 'DROHNE GIBT DECKUNG', 'DRONE COVER')
        : words(lang, 'B ПРЫГНИ ИЛИ УЙДИ В СТОРОНУ', 'B SPRINGEN ODER ZUR SEITE', 'B JUMP OR STEP ASIDE')
    }
    if (e.crew.some((p) => p.hp > 0 && p.focus >= 32))
      return words(lang, 'A ×4 · ВЕРНИ СИГНАЛ', 'A ×4 · SIGNAL ZURÜCKSENDEN', 'A ×4 · RETURN THE SIGNAL')
    return e.aid === 'spark'
      ? words(
          lang,
          'ОТПУСТИ A · ВЕРНИ ИМПУЛЬС ×4',
          'A LOSLASSEN · IMPULS MIT ×4 ZURÜCK',
          'RELEASE A · SEND A ×4 PULSE BACK'
        )
      : words(lang, 'B ПРЫЖОК ИЛИ ОТПУСТИ A ДЛЯ ×4', 'B SPRUNG ODER A LOSLASSEN FÜR ×4', 'B JUMP OR RELEASE A FOR ×4')
  }
  aim(origin: Pos, p: Pos, vertical: boolean, phase: number, late: boolean) {
    // All trajectories use the angle shown on screen. The transmitter
    // moves during wind-up but never retargets a last-moment dodge.
    const side = vertical && phase > 0 ? (origin.x > 320 ? -1 : 1) * 58 : 0
    const angle = Math.atan2(p.y - origin.y, p.x - origin.x - side)
    const gap = phase === 2 ? 0.235 : 0.31
    // Canal vanes launch with a central opening in the second layer.
    // On the train the same layer sweeps down from the leading spar.
    const half = phase === 2 ? 3 : 2
    const rays: number[] = []
    for (let i = -half; i <= half; i++) {
      if (vertical && phase === 1 && i === 0) continue
      rays.push(angle + i * gap * (late ? 0.82 : 1))
    }
    this.sight = { angle, side, age: 0, rays }
  }
  draw(c: Ctx, origin: Pos, e: Escort, phase: number) {
    const l = this.lock,
      s = this.sight
    c.save()
    if (s) {
      const t = clamp(s.age / 29, 0, 1)
      const x = origin.x + s.side,
        y = origin.y
      c.lineDashOffset = -s.age
      c.setLineDash([6, 7])
      c.strokeStyle = t < 0.7 ? '#ffc766ac' : '#ff507bbf'
      for (const a of s.rays) {
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + Math.cos(a) * (92 + 92 * t), y + Math.sin(a) * (92 + 92 * t))
        c.stroke()
      }
      c.setLineDash([])
      const dx = x + Math.cos(s.angle) * 34,
        dy = y + Math.sin(s.angle) * 34
      text(c, '!', dx, dy, t > 0.72 ? white : gold, 17)
    }
    if (l) {
      if (!e.vertical) {
        c.lineWidth = 1.5
        c.setLineDash([3, 5])
        c.lineDashOffset = l.delay * 0.7
        for (const p of e.crew) {
          if (!p.hp || p.focus === 0) continue
          c.beginPath()
          c.strokeStyle = p.focus >= 32 ? white : gold + 'ab'
          c.moveTo(p.x, p.y - 22)
          c.quadraticCurveTo(p.x, l.y - 44, l.x, l.y)
          c.stroke()
        }
        c.setLineDash([])
      }
      for (const x of l.lanes) {
        const y = l.y
        c.save()
        c.translate(Math.round(x), Math.round(y))
        const size = e.aid === 'med' ? 26 : 20
        const hue = e.vertical && l.delay > 50 ? white : l.delay > 10 ? gold : white
        c.beginPath()
        c.arc(0, 0, size - 3, 0, Math.PI * 2)
        c.fillStyle = dark + 'cb'
        c.fill()
        for (const [r, w, col] of [
          [size, 6, dark],
          [size, 3, hue],
          [size - 5, 1, white],
        ] as const) {
          c.beginPath()
          c.arc(0, 0, r, -Math.PI / 2, Math.PI * (r === size ? 1.5 : (2 * l.delay) / 60 - 0.5))
          c.lineWidth = w
          c.strokeStyle = col
          c.stroke()
        }
        for (const i of [-1, 1]) {
          c.save()
          c.scale(i, 1)
          path(c, dark, size + 4, -8, size + 13, -8, size + 8, 0, size + 13, 8, size + 4, 8, size - 2, 0)
          path(c, hue, size + 5, -6, size + 10, -6, size + 5, 0, size + 10, 6, size + 5, 6, size, 0)
          c.restore()
        }
        text(
          c,
          e.vertical ? (e.aid === 'med' ? '+' : e.aid === 'jet' ? 'ϟ' : '↔') : '×4',
          0,
          0,
          white,
          e.vertical ? 18 : 14
        )
        c.restore()
      }
    }
    const h = this.echo
    if (h && h.phase === phase) {
      const t = Math.min(1, h.age / 8)
      for (const a of h.from) {
        c.globalAlpha = clamp(1.7 - h.age * 0.095, 0, 1)
        for (let i = -1; i <= 1; i++) {
          c.beginPath()
          c.moveTo(a.x, a.y)
          const start = e.vertical ? a : h.junction
          const u = e.vertical ? t : clamp((t - 0.35) / 0.65, 0, 1)
          if (!e.vertical) {
            const f = Math.min(1, t / 0.35)
            c.quadraticCurveTo(
              a.x,
              a.y + (start.y - a.y - 32) * f,
              a.x + (start.x - a.x) * f,
              a.y + (start.y - a.y) * f
            )
          }
          if (u) {
            const x = start.x + (origin.x - start.x) * u,
              y = start.y + (origin.y - start.y) * u
            c.quadraticCurveTo((start.x + x) / 2 + i * 31, (start.y + y) / 2 + i * 54, x, y)
          }
          c.lineWidth = i === 0 ? 4 : 2
          c.strokeStyle = i === 0 ? white : blue
          c.stroke()
        }
        c.globalAlpha = clamp((41 - h.age) / 11, 0, 1)
        text(c, '+' + h.score, a.x, clamp(a.y - 30 - h.age * 0.43, 65, 317), gold, 14)
      }
    }
    c.restore()
  }
}

export function approach(c: Ctx, lang: Lang, left: number) {
  // Both playfields stay visible through the last approach. Never put
  // a title panel between the player and a moving obstacle.
  box(c, dark, 310, 2, 130, 26)
  text(c, words(lang, 'ГЛУШИТЕЛЬ', 'STÖRSENDER', 'JAMMER'), 375, 12, white, 13)
  for (const i of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const x = 375 + (54 + 6 * k) * i
      path(c, rose, x, 7, x - i * 4, 12, x, 17, x + 3 * i, 17, x - i, 12, x + 3 * i, 7)
    }
  }
  box(c, rose, 313, 22, 124 * clamp(1 - left / 130, 0, 1), 3)
}
