import type { Fx, Lang, Result } from './engine'
import type { Escort, Pos } from './shoot-escort'
import { barge } from './shoot-support-art'
import { jammerWreck } from './shoot-art-jammer'
import { deckhand } from './shoot-art-passage'
import { skiff } from './shoot-detail'
import { corona, halo, shock, smooth, spray } from './shoot-blast'
import { atlas, trim } from './street-sprites'
import { script } from './voice-lines'
import { blue, box, dark, gold, path, text, white, words, type Ctx } from './street-art'

// The damaging simulation is sealed on contact. The detonation, debris and
// released convoy then advance on the same integer clock on all clients.
export const collapse = 144,
  loss = 54
const breach = 35,
  impact = 63,
  knock = 91

// Log only the hit which actually drained the last pip. A shield brushing
// the gate in the same tick must not overwrite the explanation.
export type Cut = 'ray' | 'low' | 'high' | 'sweep' | 'wall' | 'lane' | 'hull'
export function retry(cause: Cut, vertical: boolean, timedOut: boolean, shield: boolean) {
  if (timedOut) return shield ? script['convoy-time-gate'] : script['convoy-time-open']
  switch (cause) {
    case 'lane':
      return script['convoy-lane']
    case 'low':
      return script['convoy-low']
    case 'high':
      return script['convoy-high']
    case 'wall':
      return script['convoy-wall']
    case 'sweep':
      return vertical ? script['convoy-canal'] : script['convoy-roof']
    case 'hull':
      return script['convoy-hull']
    case 'ray':
      return vertical ? script['convoy-charge'] : script['convoy-deflect']
  }
}

export function transmission(e: Escort) {
  if (!e.vertical) {
    if (e.saved.length === 3) return script['convoy-windows']
    if (e.saved.length) return script['convoy-door']
    return script['convoy-wall-call']
  }
  if (e.saved.includes('med') && e.saved.includes('jet')) return script['convoy-both']
  if (e.saved.includes('med')) return script['convoy-ward']
  if (e.saved.includes('jet')) return script['convoy-freight']
  return script['convoy-bank']
}

type Display = { core: boolean; wing: (c: Ctx, side: number) => void }
type Rig = (pos: Pos, display: Display) => void

function motion(t: number, vertical: boolean) {
  const d = Math.min(30, Math.max(0, t - 5))
  return vertical ? { x: 0, y: d * 0.49 } : { x: -1.84 * d, y: -Math.sin(d * 0.104) * 13 }
}

function position(origin: Pos, t: number, vertical: boolean) {
  const d = motion(t, vertical)
  const pullIn = vertical ? (320 - origin.x) * smooth(t / 35) * 0.27 : 0
  return { x: origin.x + d.x + pullIn, y: origin.y + d.y }
}

// Both layers of a broken wing use the same local pivot. Mirroring is
// inherited from the live airframe. The nearer array lets go first.
function display(c: Ctx, t: number, vertical: boolean, y: number): Display {
  return {
    core: t < breach + 3,
    wing: (_, side) => {
      const n = Math.max(0, t - (side < 0 ? 9 : 20))
      if (!n) return
      const spin = (side < 0 ? -1 : 1) * n * (vertical ? 0.045 : 0.069)
      const dy = -n * 3.1 + n * n * 0.135
      const limit = vertical ? 66 : Math.max(-2, 282 - y - 29)
      const drift = vertical ? n * 0.62 : (1.41 - side * 1.32) * n
      if (dy > limit) {
        const sink = (dy - limit) / (vertical ? 35 : 141)
        c.globalAlpha *= 1 - smooth(sink)
        if (sink >= 1) return
      }
      c.translate(56 + drift, Math.min(dy, limit) + Math.max(0, dy - limit) * (vertical ? 0.74 : 0.03))
      c.rotate(spin)
      c.translate(-56, 0)
    },
  }
}

function wreck(c: Ctx, center: Pos, t: number, water: boolean) {
  // The transmitter loses its cabling, flips and either skips along the
  // roof or slips under the canal. The collision time also places the sound.
  if (t < breach + 2) return
  const dt = t - impact,
    p = Math.min(1, (t - breach) / (impact - breach))
  const x = center.x + (water ? -15 : 25) * p
  const surface = water ? center.y + 61 : 282 - 25
  const y = center.y + (surface - center.y) * p - 130 * p * (1 - p)
  const bounce = dt < 0 ? 0 : Math.max(0, Math.sin(dt * 0.21)) * 18 * Math.exp(-dt * 0.064)
  const u = x - (water ? 0 : 0.83) * Math.max(0, dt)
  const v = y + (water ? Math.max(0, dt) * 1.57 : -bounce)
  if (!water) {
    box(c, '#190b24aa', u - 27, 279, 53, 4)
    if (dt >= 0) halo(c, u, 278, 51, (1 - smooth(dt / 63)) * 0.59)
  }
  if (!water || dt < 19) {
    c.save()
    c.translate(Math.round(u), Math.round(v))
    if (water) c.globalAlpha = 1 - smooth(dt / 19)
    c.rotate(-(t - breach) * 0.135 + Math.max(0, dt) * 0.099)
    jammerWreck(c, water, t < impact)
    c.restore()
  }
  if (water) {
    c.save()
    c.beginPath()
    c.rect(145, 0, 350, 360)
    c.clip()
    spray(c, x, surface, dt, 1.31)
    spray(c, Math.max(177, center.x - 94), center.y + 53, dt + 11, 0.72)
    spray(c, Math.min(463, center.x + 94), center.y + 48, dt + 4, 0.81)
    c.restore()
  } else if (dt >= 0 && dt < 62) {
    for (let j = 0; j < 31; j++) {
      const n = (dt + j * 9) % 21
      const ax = u + 19 + n * (1.2 + (j % 8) * 0.49)
      const ay = 279 - n * (0.85 + (j % 6) * 0.72) + n * n * 0.13
      if (ay < 282) box(c, j % 4 ? gold : white, ax, ay, 1 + (j % 6), 1)
    }
  }
}

function battery(c: Ctx, anchor: Pos, t: number, vertical: boolean, reduced: boolean, draw: Rig) {
  const p = position(anchor, t, vertical),
    center = position(anchor, breach, vertical)
  const fade = (0.38 + 0.38 * smooth((t - 14) / 20)) * (1 - smooth((t - 36) / 67))
  c.save()
  c.globalAlpha *= fade
  box(c, '#0d092d', 0, 0, 640, 360)
  c.restore()
  if (t < 74) {
    c.save()
    c.beginPath()
    c.rect(0, 0, 640, vertical ? 360 : 282)
    c.clip()
    draw(p, display(c, t, vertical, p.y))
    c.restore()
  }
  const a = position(anchor, 10, vertical)
  const b = position(anchor, 21, vertical)
  shock(c, { x: a.x - 46, y: a.y - 9 }, t - 10, 0.5, vertical, reduced)
  shock(c, { x: b.x + 47, y: b.y + 4 }, t - 21, 0.57, vertical, reduced)
  if (t < breach) {
    if (t < 9) corona(c, p, t, 0.58 * (1 - t / 9))
    const heat = smooth((t - 13) / (breach - 13))
    halo(c, p.x, p.y, 31 + heat * 63, 0.3 + heat * 0.57, true)
    if (heat > 0) {
      for (let j = 0; j < 8; j++) {
        const angle = j * 0.785 + t * 0.039,
          r = 92 * (1 - heat)
        const h = Math.round(p.x + r * Math.cos(angle)),
          v = Math.round(p.y + r * Math.sin(angle))
        path(c, '#71ffff', h - 1, v - 1, h + 1, v + 2, p.x + (h - p.x) * 0.58, p.y + (v - p.y) * 0.58)
      }
      box(c, white, p.x - 7 - 13 * heat, p.y - 4, 14 + 26 * heat, 8)
    }
  }
  shock(c, center, t - breach, 1.17, vertical, reduced)
  wreck(c, center, t, vertical)
}

function traffic(
  c: Ctx,
  e: Escort,
  hero: number,
  pose: ReturnType<typeof atlas>,
  tick: number,
  t: number,
  won: boolean,
  reduced: boolean
) {
  const live = e.crew.filter((p) => p.hp > 0)
  const regroup = smooth((t - 8) / 56),
    passage = smooth((t - 77) / 77)
  if (e.vertical && won && t > 70) {
    // Supplies are packed in arrival order. Preserve their original call signs
    // even when the middle berth is empty.
    let i = 0
    for (let station = 0; station < 3; station++) {
      if (!(e.returned & (1 << station))) continue
      const lane = i - (e.saved.length - 1) / 2
      const kind = e.saved[i++]
      const x = 320 + lane * 85
      const y = Math.round(406 - (t - 70) * 2.95 + Math.abs(lane) * 20)
      barge(c, { x, y, kind }, tick)
      deckhand(c, x, y, station, reduced ? 0 : t, kind === 'med')
    }
  }
  for (const [i, p] of e.crew.entries()) {
    if (won ? !p.hp : p.hp > 0) continue
    const side = live.indexOf(p) - (live.length - 1) * 0.5
    const id = (i + hero) % 3,
      color = trim[i]
    c.save()
    if (e.vertical) {
      const x = won ? p.x + (320 + side * 87 - p.x) * regroup : p.x
      const y = won ? p.y + (228 + Math.abs(side) * 23 - p.y) * regroup - 166 * passage : p.y + 0.38 * t
      if (!won && p.hp <= 0) {
        c.translate(x, y)
        c.rotate(0.013 * t)
        c.translate(-x, -y)
        c.globalAlpha = 1 - smooth((t - 11) / 41)
      }
      skiff(c, { ...p, x, y, prev: 0, burst: 0, cd: 0 }, id, color, tick)
      if (won && t > 69) {
        path(c, color + '77', x - 3, y + 17, x + 3, y + 17, x, y + 34 + 37 * passage)
        box(c, white, x - 1, y + 17, 2, 11 + 14 * passage)
      }
      if (!won && p.hp <= 0) spray(c, x, y + 7, t, 0.58)
    } else {
      const n = Math.max(0, t - 6)
      const x = won ? Math.round(p.x + (207 + side * 53 - p.x) * regroup + passage * 83) : p.x
      const y = Math.min(258, p.y + Math.max(-4, p.dy) * n * 0.6 + n * n * 0.23)
      const frame =
        !won && !p.hp ? 'hurt' : y < 257 ? 'aimFall' : t < 16 ? (p.duck ? 'duck' : 'aim') : t < 44 ? 'duck' : 'run'
      box(c, '#160d31b8', x - 19, 280, 38, 3)
      c.drawImage(pose(id, frame, tick + 4 * i), x - 53, y - 47, 118, 78)
    }
    c.restore()
  }
}

function receiver(c: Ctx, lang: Lang, t: number, stage: Result) {
  if (!stage.won) {
    c.save()
    c.globalAlpha = smooth(t / 43) * 0.67
    box(c, dark, 0, 0, 640, 360)
    c.restore()
    if (t > 14) {
      const w = 148 * smooth((t - 14) / 9)
      box(c, dark, 320 - w * 0.5, 168, w, 31)
      box(c, '#f64070', 320 - w * 0.5, 168, w, 2)
      if (t > 20) text(c, words(lang, 'НЕТ СВЯЗИ', 'KEIN EMPFANG', 'SIGNAL LOST'), 320, 183, white, 16)
    }
    return
  }
  const inset = 12 * smooth(t / 26)
  box(c, dark, 0, 0, 640, inset)
  box(c, dark, 0, 360 - inset, 640, inset)
  if (t < knock - 9) return
  const opacity = smooth((t - knock + 9) / 8)
  c.save()
  // Leave the train windows and the stern of the rescue convoy unobstructed.
  c.translate(31, 38)
  c.globalAlpha = opacity
  if (t > 120) c.globalAlpha *= 1 - smooth((t - 120) / 21)
  box(c, '#0b0925ec', 0, 0, 142, 36)
  box(c, blue, 0, 0, 3, 36)
  text(c, '89.9', 33, 19, white, 16)
  for (let j = 0; j < 3; j++) {
    const age = t - knock - [0, 10, 22][j]
    const x = 62 + j * 25,
      amp = age < 0 ? 0 : Math.exp(-age * 0.085)
    box(c, age < 0 ? '#715276' : blue, x, 17, 20, 2)
    for (let k = 0; k < 5; k++) {
      const h = amp * [3, 8, 13, 6, 3][k]
      box(c, white, x + 3 * k + 3, 17 - h, 2, h * 2)
    }
  }
  c.restore()
}

export class Aftermath {
  age = 0
  sealed: Result
  origin: Pos
  private reduced: boolean
  constructor(origin: Pos, sealed: Result, reduced: boolean) {
    this.origin = { x: origin.x, y: origin.y }
    this.sealed = sealed
    this.reduced = reduced
  }
  next(fx: (s: Fx) => void, vertical: boolean) {
    const t = ++this.age
    if (this.sealed.won) {
      if (t === 10 || t === 21) fx('rupture')
      if (t === breach) fx('reactor')
      if (t === impact) fx(vertical ? 'splash' : 'slag')
      if (t === knock) fx('taps')
    }
    if (t >= (this.sealed.won ? collapse : loss)) return this.sealed
  }
  camera(c: Ctx, vertical: boolean) {
    if (this.reduced || !this.sealed.won) return
    const t = this.age,
      n = t - breach
    const push = 1 + 0.12 * smooth(t / 34) * (1 - smooth(n / 61))
    const shake = n < 0 ? 0 : 4 * Math.exp(-n * 0.14)
    const x = vertical ? this.origin.x : 586,
      y = vertical ? 132 : 229
    c.translate(x * (1 - push) + Math.sin(n * 2) * shake, y * (1 - push) + Math.cos(n * 1.4) * shake)
    c.scale(push, push)
  }
  lit(e: Escort) {
    if (!this.sealed.won || !e.returned) return 0
    const doors = [0, 1, 2].map((i) => {
      if (!(e.returned & (1 << i))) return 0
      const elapsed = this.age - (knock - 18 + i * 10)
      return this.reduced ? +(elapsed > 0) : smooth(elapsed / 13)
    })
    // Settle the near track by at most half a carriage over the shot.
    // The final three doorways fit at x=64, 314 and 564, even when the
    // only rescue would otherwise be between the two edges of the view.
    const end = 2 * (e.time + collapse - 6)
    const offset = ((210 - (end % 250) + 375) % 250) - 125
    const shift = Math.round(offset * smooth((this.age - 6) / (collapse - 6)))
    return { doors, shift }
  }
  down(c: Ctx, e: Escort, hero: number, pose: ReturnType<typeof atlas>, tick: number) {
    traffic(c, e, hero, pose, tick, this.age, false, this.reduced)
  }
  draw(c: Ctx, e: Escort, hero: number, pose: ReturnType<typeof atlas>, tick: number, rig: Rig) {
    const { age, origin, reduced, sealed } = this
    if (sealed.won) battery(c, origin, age, e.vertical, reduced, rig)
    traffic(c, e, hero, pose, tick, age, sealed.won, reduced)
  }
  radio(c: Ctx, lang: Lang) {
    receiver(c, lang, this.age, this.sealed)
  }
}
