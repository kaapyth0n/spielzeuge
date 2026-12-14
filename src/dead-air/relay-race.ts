import { A, B, U, L, R, D, type Fx, type Mode, type Lang, type Result } from './engine'
import type { Driver, Race } from './races'
import { linkWave, receive, type Flash, type Wave } from './relay-race-pulse'
import { assist, dock, finish, returned, type Finish } from './relay-race-end'
import { stamp } from './race-lap'

type Cue =
  | 'brake'
  | 'draft'
  | 'sign'
  | 'transfer'
  | 'scratch'
  | 'save'
  | 'guard'
  | 'loaded'
  | 'patch'
  | 'caught'
  | 'debt'
  | 'drop'
  | 'shunt'
  | 'quiet'
  | 'strike'
  | 'standby'
  | 'remote'
type Notice = { tag: Cue; until: number; id: number }
type Sound = (s: Fx) => void
const runner = () => ({
  stamps: 0,
  time: undefined as number | undefined,
  sync: 0,
  feeds: 0,
  reply: false,
  remote: false,
  request: 0,
  clean: 0,
  driven: 0,
  held: 0,
  active: 0,
  last: 0,
  style: 0,
  sent: 0,
  catches: 0,
  backup: 0,
  aided: 0,
  drops: 0,
  idle: 0,
  docked: false,
  used: false,
  pull: 0,
})
type Runner = ReturnType<typeof runner>
const tr = (lang: Lang, ru: string, de: string, en: string) => ({ ru, de, en }[lang])
export function relayHint(mode: Mode, lang: Lang) {
  const side = mode === 'side'
  const keys = side
    ? tr(lang, 'B прыжок · ↓ пригнись', 'B Sprung · ↓ ducken', 'B jump · ↓ duck')
    : tr(lang, 'B тормоз', 'B Bremse', 'B brake')
  return (
    keys +
    tr(
      lang,
      ' · A нитро. Обгоните 07. Два пилота с лентой берут по 2 заряда. Для паса оба ↑ рядом' +
        (side ? ' на земле' : '') +
        '. Ещё ↑ на золоте — разгон пары, иначе охлаждение. При помехах отпустите A. ↑ подбор.',
      ' · A Nitro. Schlagt Zug 07. Zwei Fahrer holen je 2 Ladungen mit Band. Pass: nah' +
        (side ? ' am Boden' : '') +
        ' beide ↑. Noch mal ↑ bei Gold für Doppelturbo, sonst kühlen. Bei Störung A loslassen. ↑ zum Fangen.',
      ' · A boost. Beat 07. Two riders need 2 charges each with the tape. Pass: both ↑ close' +
        (side ? ' on ground' : '') +
        '. Tap ↑ again on gold for a twin boost or wait to cool. Release A when jammed. ↑ to catch.'
    )
  )
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const style = (p: Driver) => p.branch?.clears ?? p.rings
const ground = (r: Race, p: Driver) => !p.jump && !p.jumpLine && (r.mode !== 'side' || p.branch!.lane < 0)
export const acceptRange = 34
export const catchRange = 30
export const towers = [0.22, 0.47, 0.74]
export const jamDuration = 230
export const quietDuration = 66

// State belongs to this particular race. It never reads a local camera, a
// campaign flag, controller ownership, real clock or the result of a draw.
export class Relay {
  wave?: Wave
  flash?: Flash
  end?: Finish
  private nextPulse = 0
  private trainTarget = 0
  // The result displays the margin at the beam. The locomotive rolls on.
  get express() {
    return this.train + this.trainTarget
  }
  owner = 0
  train = 123
  speed = 0
  crew: Runner[]
  call?: Notice
  link = -1
  window = 0
  secure = 0
  crack = 0
  guard = -1
  shieldUsed = 0
  passes = 0
  free?: { s: number; x: number; life: number; from: number }
  shot?: { from: number; to: number; at: number; origin?: { s: number; x: number } }
  trainBoost = 0
  trainBrake = 0
  jam?: { id: number; left: number; quiet: number }
  tower = 0
  escaped = 0
  lost = 0
  private scored = -1
  private pending = 0
  private makers = 0
  private lastDraft = -300
  outcome: 'late' | 'missing' | 'won' | undefined
  private credit = -1
  private rescued = false
  private seed: number
  private accepted = 0
  constructor(count: number, seed: number) {
    this.crew = Array.from({ length: count }, runner)
    this.seed = seed >>> 0
  }
  get seals() {
    let n = 0
    for (const s of this.crew) if (s.stamps === 2) n++
    return n
  }
  get valid() {
    return this.seals >= 2
  }
  private note(r: Race, tag: Cue, id = this.owner, duration = 66) {
    this.call = { tag, until: r.t + duration, id }
  }
  private clear() {
    this.link = -1
    this.window = 0
    this.crew.forEach((q) => (q.request = 0))
  }
  camera(r: Race, p: Driver) {
    if (!this.crew[p.id]?.docked || this.end) return p
    const id = assist(this, r)
    const target = r.cars[id < 0 ? this.owner : id]
    // Keep the side-on photo continuous when the pack is still visible.
    return p.arrived === undefined || p.s - target.s > 68 ? target : p
  }
  up(r: Race, p: Driver) {
    if (p.arrived !== undefined || p.s >= r.finish || p.hit > 17 || p.lock > 64 || !ground(r, p)) return false
    return !this.secure || !!this.free
  }
  // Both drivers opt in with a fresh press. An airborne trick, an arrow on
  // a rail or a button left held by a disconnected pad cannot grant consent.
  prepare(r: Race, keys: number[], fx: Sound) {
    this.pending = 0
    if (this.secure) this.secure--
    if (this.call && this.call.until < r.t) this.call = undefined
    if (this.shot && this.shot.at + 34 < r.t) this.shot = undefined
    if (this.window && !--this.window) this.clear()
    if (this.flash && r.t - this.flash.at > 51) this.flash = undefined
    for (let i = 0; i < this.crew.length; i++) if (!(keys[i] & U)) this.crew[i].reply = false
    if (this.wave) receive(this, r, keys, fx)
    for (let i = 0; i < this.crew.length; i++) {
      const p = r.cars[i],
        s = this.crew[i],
        input = keys[i] ?? 0
      s.last = p.s
      s.pull = 0
      if (s.docked) {
        const pilot = assist(this, r)
        const signal = !s.remote && !!(input & U)
        s.remote = !!(input & U)
        if (!s.used && !this.free && !this.end?.closing && signal && pilot >= 0) {
          const a = r.cars[pilot]
          s.used = true
          s.aided++
          const boost = Math.min(34, Math.round(p.charge * 0.4))
          a.charge = Math.min(100, a.charge + boost)
          a.heat = Math.max(0, a.heat - 25)
          a.burst = Math.max(a.burst, 20 + boost)
          p.charge = 0
          fx('boost')
          this.note(r, 'remote', i)
        }
        continue
      }
      s.idle = input ? 0 : s.idle + 1
      if (s.request) s.request--
      if (s.active) s.active--
      if (input & ~p.key & (A | B | L | R | D)) s.active = 150
      if (this.end) continue
      if (
        this.link < 0 &&
        (!this.secure || this.free) &&
        input & U &&
        !(p.key & U) &&
        ground(r, p) &&
        !(r.mode === 'side' && input & B)
      ) {
        if (!s.request) fx('select')
        s.request = this.free ? 62 : 173
      }
    }
    if (this.end) return
    if (this.link >= 0) {
      this.crew[this.link].pull = this.toward(this.link, this.owner)
      this.crew[this.owner].pull = this.toward(this.owner, this.link)
      return
    }
    if (this.free || this.secure) return
    if (!this.crew[this.owner].request) {
      // A third keyboard left untouched for five seconds can be bypassed
      // by two active players. No single rider can supply both signatures.
      if (this.crew.length !== 3 || this.crew[this.owner].idle < 300) return
    }
    const a = r.cars[this.owner]
    // Reward a pilot who still needs stamps. Among equally useful partners
    // prefer the closer one, then rotate exact ties independently of P1.
    const options = this.crew.map((q, id) => ({ q, id })).filter(({ q, id }) => q.request && id !== this.owner)
    if (!options.length) return
    if (!this.crew[this.owner].request) {
      this.note(r, 'standby', this.owner)
    }
    const n = this.crew.length
    const priority = (i: number) => (this.crew[i].stamps === 2 && !this.valid ? 150 : 0) + Math.abs(a.s - r.cars[i].s)
    const rotate = (i: number) => (i + this.seed + this.passes) % n
    options.sort((a, b) => priority(a.id) - priority(b.id) || rotate(a.id) - rotate(b.id))
    this.link = options[0].id
    this.window = 250 + Math.min(126, Math.max(0, Math.round((Math.abs(a.s - r.cars[this.link].s) - 103) * 0.82)))
    this.accepted = r.t
    if (Math.abs(a.s - r.cars[this.link].s) > acceptRange) fx('brace')
  }
  // The towing pair trades speed. This cannot teleport a lagging driver or
  // remove a gate. Steering, cooling and clean jumps remain the players' job.
  private toward(id: number, other: number) {
    const diff = this.crew[other].last - this.crew[id].last
    const gap = Math.abs(diff)
    // The pair agreed to a tow. Put most of the extra power into the
    // rear car, then taper it before both axles enter the handoff zone.
    const extra = clamp((gap - 53) / 88, 0, 1)
    return clamp((gap - 13) * 0.018, 0, 1) * (diff > 0 ? 0.37 + 0.29 * extra : -0.28 + 0.16 * extra)
  }
  // A precision overtake by a teammate cools the carrier instead of
  // stealing speed. Only one exchange per fresh stretch of track pays.
  draft(r: Race, p: Driver, o: Driver) {
    if (this.end || !p.human || !o.human || this.free || (this.owner !== p.id && this.owner !== o.id)) return
    if (!this.crew[p.id].active || !this.crew[o.id].active || p.s - this.lastDraft < 300) return
    this.lastDraft = p.s
    for (const rider of [p, o]) {
      rider.charge = Math.min(100, rider.charge + 7)
      rider.heat = Math.max(0, rider.heat - 12)
    }
    this.note(r, 'draft', p.id, 38)
  }
  heat(p: Driver) {
    return !this.end && !this.free && this.owner === p.id ? 1.52 : 1.12
  }
  install(id: number) {
    this.guard = id
    this.makers = 1 << id
    this.crew[id].backup++
  }
  incident(r: Race, p: Driver, fx: Sound) {
    if (this.end || this.free || this.owner !== p.id) return false
    if (this.guard >= 0) {
      this.note(r, 'save', this.guard)
      this.crew.forEach((s, i) => {
        if (this.makers & (1 << i)) s.aided++
      })
      this.shieldUsed++
      this.guard = -1
      p.flash = 24
      p.event = 'close'
      fx('clang')
      return true
    }
    if (this.crack) {
      this.lose(r, p, fx)
    } else {
      this.crack = 2
      this.note(r, 'scratch')
    }
    return false
  }
  private lose(r: Race, p: Driver, fx: Sound) {
    if (this.free) return
    this.clear()
    this.crack = 0
    this.guard = -1
    this.jam = undefined
    this.credit = -1
    this.wave = undefined
    this.flash = undefined
    this.crew[p.id].drops++
    this.free = { s: Math.min(r.finish - 12, p.s + 25), x: p.x * 0.54, life: 228, from: p.id }
    this.shot = undefined
    this.note(r, 'drop', p.id, 105)
    fx('snap')
  }
  private transfer(r: Race, id: number, fx: Sound, catching = false) {
    const from = this.owner
    const source = r.cars[from],
      dest = r.cars[id]
    this.clear()
    this.owner = id
    this.secure = 92
    this.crack = 0
    this.shot = { from, to: id, at: r.t, origin: this.free ? { s: this.free.s, x: this.free.x } : undefined }
    this.free = undefined
    this.credit = from !== id && (catching || this.crew[from].active) ? from : -1
    this.rescued = catching
    if (!catching) {
      source.heat = Math.max(0, source.heat - 42)
      dest.heat = Math.max(0, dest.heat - 18)
      if (this.jam) {
        this.escaped++
        this.jam = undefined
        this.note(r, 'shunt', id, 89)
        source.burst = Math.max(source.burst, 37)
        dest.burst = Math.max(dest.burst, 56)
      } else this.note(r, 'transfer', id)
    } else this.note(r, 'caught', id)
    // A transfer can only generate one pulse per fresh stretch. Waiting
    // on a console or swapping on the spot never generates a charge.
    if (
      !catching &&
      this.crew[from].active &&
      this.crew[id].active &&
      dest.s >= this.nextPulse &&
      dest.s < r.finish - 90
    ) {
      this.nextPulse = dest.s + 365
      this.wave = linkWave(this, r, from)
    }
    fx('sling')
  }
  private catch(r: Race, fx: Sound) {
    const d = this.free!
    d.life--
    d.s = Math.min(r.finish - 12, d.s + 0.87)
    d.x *= 0.995
    let best = Infinity,
      to = -1
    for (let i = 0; i < this.crew.length; i++) {
      const p = r.cars[i]
      const gap = Math.abs(d.s - p.s)
      if (!this.crew[i].request || !this.up(r, p) || gap > catchRange || (i === d.from && d.life > 148)) continue
      if (r.mode !== 'side' && Math.abs(d.x - p.x) > 0.84) continue
      const value = gap + (i === d.from ? 40 : 0) + ((i + this.seed) % this.crew.length) * 1e-6
      if (value < best) {
        best = value
        to = i
      }
    }
    if (to >= 0) {
      this.transfer(r, to, fx, true)
    } else if (d.life <= 0) {
      if (this.crew[d.from].docked && assist(this, r) < 0) {
        d.life = 1
        return
      }
      // A rescue drone returns it, but the train now has a clear signal.
      this.trainBoost += 93
      // Never restore a dropped tape on the far side of the finish.
      const id = this.crew[d.from].docked ? assist(this, r) : d.from
      if (id < 0) return
      this.transfer(r, id, fx, true)
      this.note(r, 'debt', id, 114)
    }
  }
  private advance(r: Race, p: Driver, s: Runner, fx: Sound) {
    if (s.docked) return
    if ((p.id !== this.owner || this.free) && p.arrived !== undefined) {
      if (s.active) s.driven += Math.max(0, r.finish - s.last)
      dock(this, p)
      if (this.link === p.id) this.clear()
      return
    }
    const fresh = p.clean > s.clean
    const support = style(p) > s.style || p.cooling === 33
    s.style = style(p)
    s.clean = p.clean
    if (s.active) {
      s.driven += Math.max(0, p.s - s.last)
    }
    if (this.free) return
    if (this.owner === p.id) {
      if (s.active) s.held += Math.max(0, p.s - s.last)
      if (p.lock === 100) {
        this.lose(r, p, fx)
        return
      }
      if (fresh && s.active && !p.hit) {
        if (this.crack && !--this.crack) this.note(r, 'patch')
        if (this.credit >= 0) {
          if (this.rescued) s.catches++
          else if (Math.floor(p.s / 300) > this.scored) {
            this.scored = Math.floor(p.s / 300)
            this.crew[this.credit].sent++
            this.passes++
          }
          this.credit = -1
          // Credit only on a fresh pad, never for swapping in place.
          p.charge = Math.min(100, p.charge + 10)
        }
        if (s.stamps < 2) {
          s.stamps++
          if (s.stamps === 2) {
            if (this.seals === 3 && this.guard < 0) this.pending |= 1 << p.id
            // The new signature holds one traction feeder at the
            // substation. A third pilot is optional, but buys time too.
            if (this.valid) this.trainBrake += r.mode === 'side' ? 132 : r.mode === 'top' ? 78 : 52
            this.note(r, this.valid ? 'brake' : 'sign')
            fx('coin')
          }
        }
      }
    } else if (support && this.guard < 0 && s.active) {
      this.pending |= 1 << p.id
    }
  }
  private interfere(r: Race, fx: Sound) {
    // Train 07 draws current at three masts along the route. Each call
    // tracks the original rider, never bouncing to the new tape owner.
    if (!this.jam && !this.free && this.tower < towers.length && this.train >= r.finish * towers[this.tower]) {
      this.tower++
      this.jam = { id: this.owner, left: jamDuration, quiet: 0 }
      fx('snap')
    }
    const j = this.jam
    if (!j) return
    const a = r.cars[j.id]
    j.left--
    j.quiet = a.key & A ? 0 : j.quiet + 1
    if (!j.left) {
      this.jam = undefined
      if (j.quiet >= quietDuration) {
        // Cooling voluntarily preserves the team's shield for a later hit.
        this.escaped++
        this.note(r, 'quiet')
        fx('select')
      } else if (this.guard >= 0) {
        this.incident(r, a, fx)
        this.escaped++
      } else {
        this.lost++
        this.trainBoost += 93
        this.lose(r, a, fx)
        this.note(r, 'strike', a.id, 112)
      }
    }
  }
  step(r: Race, fx: Sound): Result | undefined {
    if (this.end) {
      this.trainTarget += this.speed
      if (!this.end.closing)
        for (let i = 0; i < this.crew.length; i++) {
          const s = this.crew[i],
            p = r.cars[i]
          if (!s.docked && s.active) s.driven += Math.max(0, Math.min(p.s, r.finish) - s.last)
        }
      if (finish(this, r, fx)) return this.tally()
      return
    }
    const goal = r.finish
    const fraction = clamp(this.train / goal, 0, 1)
    this.speed =
      (r.mode === 'side' ? 1.006 : r.mode === 'top' ? 0.952 : 0.98) +
      fraction * 0.315 +
      (this.trainBoost > 0 ? 0.84 : 0)
    if (this.trainBrake) {
      this.speed -= Math.min(0.52, this.trainBrake * 0.04)
      this.trainBrake--
    }
    if (this.trainBoost) this.trainBoost--
    this.train += this.speed
    for (let i = 0; i < this.crew.length; i++) this.advance(r, r.cars[i], this.crew[i], fx)
    if (this.pending && this.guard < 0 && !this.free) {
      // A simultaneous clear is a shared shield, with credit for every
      // contributor, even if a different slot appears first on the HUD.
      this.makers = this.pending
      this.crew.forEach((s, i) => {
        if (this.pending & (1 << i)) {
          s.backup++
          this.guard = i
        }
      })
      this.note(r, 'guard', this.guard)
      fx('clang')
    }
    if (this.free) this.catch(r, fx)
    else if (this.link >= 0) {
      const p = r.cars[this.owner],
        other = r.cars[this.link]
      if (
        this.accepted + 10 <= r.t &&
        this.up(r, p) &&
        this.up(r, other) &&
        Math.abs(p.s - other.s) <= acceptRange &&
        (r.mode === 'side' || Math.abs(p.x - other.x) <= 1.05) &&
        Math.abs(p.v - other.v) <= 0.45
      )
        this.transfer(r, other.id, fx)
    }
    this.interfere(r, fx)
    const a = r.cars[this.owner]
    if (this.free && a.arrived !== undefined) dock(this, a)
    const previous = this.crew[a.id].last
    const tapeFinish = !this.free && a.arrived !== undefined && !this.crew[a.id].docked
    const trainFinish = this.train >= goal
    const arrival = previous >= goal ? 1 : (goal - previous) / Math.max(0.00001, a.s - previous)
    if (tapeFinish && (!trainFinish || arrival < 1 - (this.train - goal) / this.speed))
      this.outcome = this.valid ? 'won' : 'missing'
    else if (trainFinish || r.t >= 5400 || this.crew.every((s) => s.docked)) this.outcome = 'late'
    if (!this.outcome) return
    const at = this.outcome === 'late' ? r.t - clamp((this.train - goal) / this.speed, 0, 1) : a.arrived!
    const gap =
      this.outcome === 'late' ? Math.min(0, (this.free?.s ?? a.s) - goal) : goal - this.train + (r.t - at) * this.speed
    this.end = { at: r.t, stamp: at, gap, closing: 0, winner: a.id }
    this.clear()
    this.jam = undefined
    this.flash = undefined
    this.wave = undefined
    this.call = undefined
    this.shot = undefined
    finish(this, r, fx)
    fx(this.outcome === 'won' ? 'chequer' : 'whistle')
  }
  private tally(): Result {
    const won = this.outcome === 'won'
    const highlights = this.crew.map((q) => {
      const text = (x: Lang) => {
        const stats = [tr(x, 'Заряды', 'Ladungen', 'Charges') + '\u00a0' + q.stamps + '/2']
        const extra = [
          [q.sync, tr(x, 'Рывки', 'Schübe', 'Launches')],
          [q.feeds, tr(x, 'Вклад', 'Strom', 'Feeds')],
          [q.sent, tr(x, 'Пасы', 'Pässe', 'Passes')],
          [q.catches, tr(x, 'Спасения', 'Rettungen', 'Saves')],
          [q.backup, tr(x, 'Щиты', 'Schilde', 'Shields')],
          [q.drops, tr(x, 'Потери', 'Verluste', 'Drops')],
        ] as const
        for (const [n, k] of extra) if (n && stats.length < 3) stats.push(k + '\u00a0' + n)
        if (q.time !== undefined && q.driven > 160) stats.splice(2, 1, stamp(q.time))
        return stats.join(' · ')
      }
      return { ru: text('ru'), de: text('de'), en: text('en') }
    })
    const scores = this.crew.map((q) =>
      Math.round(
        Math.max(
          0,
          q.driven * 0.32 +
            q.held * 0.87 +
            q.stamps * 420 +
            q.sent * 225 +
            q.sync * 230 +
            q.feeds * 126 +
            (q.time !== undefined && q.driven > 160
              ? 280 + (won && returned(this) === this.crew.length ? 170 : 0)
              : 0) +
            q.catches * 300 +
            q.backup * 125 +
            q.aided * 180 -
            q.drops * 110 +
            (won && q.driven > 160 ? 800 : 0)
        )
      )
    )
    return { won, highlights, scores }
  }
  summary(lang: Lang) {
    const start =
      this.outcome === 'won'
        ? tr(lang, 'Лента в эфире', 'Band auf Sendung', 'Tape on air')
        : this.outcome === 'late'
        ? tr(lang, 'Поезд 07 ушёл', 'Zug 07 ist weg', 'Train 07 got away')
        : tr(lang, 'Нужны два пилота', 'Zwei Fahrer nötig', 'Two riders needed')
    return (
      start +
      ' · ' +
      tr(lang, 'Пилоты', 'Fahrer', 'Riders') +
      ' ' +
      this.seals +
      '/' +
      (this.seals === 3 ? 3 : 2) +
      ' · ' +
      tr(lang, 'Пасы', 'Pässe', 'Passes') +
      ' ' +
      this.passes +
      ' · ' +
      tr(lang, 'Помехи', 'Störungen', 'Jams evaded') +
      ' ' +
      this.escaped +
      '/' +
      this.tower +
      ' · ' +
      tr(lang, 'Финиш', 'Ziel', 'Home') +
      ' ' +
      returned(this) +
      '/' +
      this.crew.length
    )
  }
}
