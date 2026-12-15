import type { Game, Lang, Setup } from './engine'
import type { Fighter } from './street-fight'
import type { Discharge, PierCall } from './ring-circuit'

type Moment = {
  field: Fighter[]
  alarm: number
  lane: number
  round: number
  wave: number
  stop: number
  ending?: string
  current?: Discharge
  breaker: boolean
  message?: PierCall
  prompt(lang: Lang): string
}
const readers = new WeakMap<Game, () => Moment>()
export function ringside(game: Game, read: () => Moment) {
  readers.set(game, read)
}
export const watchRing = (g: Game) => readers.get(g)?.()

export type Cause =
  | 'guard'
  | 'launch'
  | 'overhead'
  | 'throw'
  | 'sweep'
  | 'pulse'
  | 'run'
  | 'down'
  | 'stand'
  | 'exposed'
  | 'punish'
  | 'normal'
  | 'fury'
  | 'link'
  | 'cover'
  | 'save'
  | 'release'
  | 'final'
export type Cue = {
  at: number
  source: number
  target: number
  hp: number
  change: number
  kind: Cause
  fatal: boolean
  owned: boolean
}
function cause(t: Fighter, pulse: boolean, s?: Fighter): Cause {
  if (!s) return pulse ? 'pulse' : 'normal'
  if (s.skill === 'throw') return 'throw'
  if (s.skill === 'sweep') return 'sweep'
  if (s.skill === 'uppercut') return 'launch'
  if (s.skill === 'air') return 'overhead'
  if (s.swing?.counter) return 'punish'
  if (t.broken) return 'guard'
  if (s.id === 5 && s.fury) return 'fury'
  if (s.swing?.move === 'dash') return 'run'
  if (s.swing?.linked) return 'link'
  return 'normal'
}

// One input per simulation step, including hit stop. The tape never contains
// DOM events, save data, room IDs, graphics, or another person's name.
export class Bout {
  readonly setup: Omit<Setup, 'fx'>
  readonly duel: boolean
  readonly players: number
  readonly inputs: number[] = []
  readonly notes: Cue[] = []
  readonly awards = { damage: 0, recovered: 0, loss: 0 }
  private hp = new WeakMap<Fighter, number>()
  private turn = -1
  private open = false
  constructor(duel: boolean, options: Setup) {
    const { count, hero, level, power, seed, view } = options
    this.setup = { count, hero, level, power, seed, view }
    this.duel = duel
    this.players = count
  }
  get slot() {
    return this.setup.view ?? 0
  }
  begin(game: Game) {
    const moment = watchRing(game)
    if (!moment) return
    this.prime(moment)
    this.open = true
  }
  private prime(moment: Moment) {
    this.turn = moment.round * 10 + moment.wave
    for (const f of moment.field) this.hp.set(f, f.hp)
  }
  record(game: Game, input: number[]) {
    if (!this.open) return
    const frame = watchRing(game)
    if (!frame) return
    if (this.inputs.length >= 36000) {
      this.open = false
      this.inputs.length = this.notes.length = 0
      return
    }
    this.inputs.push((input[0] & 63) | ((input[1] & 63) << 6) | ((input[2] & 63) << 12))
    if (frame.round * 10 + frame.wave !== this.turn) this.prime(frame)
    const at = this.inputs.length
    for (const f of frame.field) {
      const prev = this.hp.get(f) ?? f.hp
      this.hp.set(f, f.hp)
      if (prev === f.hp) continue
      const change = prev - f.hp
      if (change < 0) {
        if (!prev && f.saved && !frame.ending) {
          this.notes.push({
            at,
            source: f.helper,
            target: f.index,
            hp: f.hp,
            change,
            kind: 'save',
            fatal: false,
            owned: f.helper === this.slot,
          })
          this.awards.recovered++
        }
        continue
      }
      // The same step can contain both an old contact and a new
      // discharge. Use the event from the lane, not the previous alarm.
      const pulse = frame.current?.age === 0 && frame.current.victims.includes(f.index)
      const by = f.fall?.by ?? f.grabbed?.by.index
      const source =
        frame.field.find((a) => a.index === by) ??
        frame.field.find((a) => a.swing?.hit.has(f) && a.swing.tick >= a.swing.wind && a.swing.tick < a.swing.wind + 7)
      const owner = pulse ? (f.ai ? frame.current!.owner : -1) : (source?.index ?? -1)
      const owned = owner === this.slot
      if (f.index === this.slot) this.awards.loss += change
      if (owned) this.awards.damage += change
      const kind = cause(f, pulse, pulse ? undefined : source)
      this.notes.push({
        at,
        source: owner,
        target: f.index,
        hp: f.hp,
        change,
        kind,
        fatal: f.hp === 0,
        owned,
      })
    }
  }
  get duration() {
    return this.inputs.length
  }
  mask(tick: number) {
    const value = this.inputs[tick] ?? 0
    return Array.from({ length: this.players }, (_, i) => (value >>> (i * 6)) & 63)
  }
  last(slot: number) {
    return (
      this.notes.findLast((n) => n.target === slot && n.change > 1) ??
      this.notes.findLast((n) => n.owned) ??
      this.notes.at(-1)
    )
  }
  sequence() {
    const highlights: Cue[] = []
    for (const cue of this.notes) {
      const prior = highlights.at(-1)
      const priority = (n: Cue) =>
        Number(n.fatal) * 5 + Number(n.kind === 'save') * 3 + Number(n.target === this.slot) * 2 + Number(n.owned)
      if (!prior || cue.at - prior.at >= 56) highlights.push(cue)
      else if (priority(cue) > priority(prior) || (priority(cue) === priority(prior) && !prior.fatal))
        highlights[highlights.length - 1] = cue
    }
    if (!highlights.length)
      highlights.push({
        at: this.duration,
        source: -1,
        target: -1,
        hp: 0,
        change: 0,
        kind: 'final',
        owned: false,
        fatal: false,
      })
    return highlights
  }
}
