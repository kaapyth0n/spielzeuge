import type { Fx, Game } from './engine'
import { fight } from './street-fight'
import { booth } from './ring-view'
import { Bout, watchRing, type Cue } from './ring-log'

// Scrubbing replays the original inputs against the original seed. All
// retries live inside this separate simulation. Never advance the campaign
// from this player, publish room inputs or call the original reward path.
export class Rewind {
  readonly tape: Bout
  readonly changes: Cue[]
  private effect: (key: Fx) => void
  private audible = false
  private live: Bout | undefined
  private clean?: ReturnType<typeof booth>
  private cursor = 0
  private base = 0
  private end = 0
  game: Game
  frame = 0
  branch: 'none' | 'ready' | 'on' | 'done' = 'none'
  starting = 0
  constructor(tape: Bout, effect: (key: Fx) => void, won: boolean) {
    this.tape = tape
    this.effect = effect
    this.changes = tape.sequence()
    this.clean = booth(tape.duel)
    this.game = this.make()
    const closer = won
      ? this.changes.findLastIndex((c) => c.fatal && c.owned)
      : this.changes.findLastIndex((c) => c.target === tape.slot && c.change > 0)
    this.jump(closer >= 0 ? closer : this.changes.length - 1)
  }
  private make() {
    return fight(
      this.tape.duel,
      {
        ...this.tape.setup,
        fx: (key) => {
          if (this.audible) this.effect(key)
        },
      },
      this.clean
    )
  }
  get cue() {
    return this.changes[this.cursor]
  }
  get picked() {
    return this.cursor
  }
  get playing() {
    return this.branch === 'on' || this.branch === 'ready'
  }
  get trying() {
    return this.branch !== 'none'
  }
  get warmup() {
    return Math.ceil(this.starting / 27)
  }
  get stopped() {
    return this.branch === 'done' || (!this.trying && this.frame >= this.tape.duration)
  }
  get duration() {
    return this.tape.duration
  }
  get progress() {
    return this.branch === 'none' ? this.frame / this.duration : (this.frame - this.base) / (this.end - this.base)
  }
  get recent() {
    const n = this.tape.notes.findLast((c) => c.at <= this.frame && c.at > this.frame - 46)
    return n ?? (this.frame < this.cue.at && this.frame + 100 >= this.cue.at ? this.cue : undefined)
  }
  get marks() {
    const summary = (events: Cue[], start: number) => {
      const combat = events.filter((n) => n.at > start && n.at <= start + this.end - this.base)
      const lost = combat.reduce((sum, n) => sum + (n.target === 0 ? Math.max(n.change, 0) : 0), 0)
      const hit = combat.reduce((sum, n) => sum + (n.owned ? Math.max(n.change, 0) : 0), 0)
      return { lost, hit }
    }
    return { then: summary(this.tape.notes, this.base), now: summary(this.live?.notes ?? [], 0) }
  }
  jump(to: number) {
    this.cursor = Math.max(0, Math.min(this.changes.length - 1, to))
    const anchor = Math.max(0, this.cue.at - 87)
    this.seek(anchor, false)
  }
  seek(to: number, choose = true) {
    this.audible = false
    const target = Math.min(this.duration, Math.max(0, Math.round(to)))
    if (this.trying || target < this.frame) {
      this.frame = 0
      this.game = this.make()
    }
    this.branch = 'none'
    this.live = undefined
    while (this.frame < target) this.original()
    if (choose) {
      const index = this.changes.findIndex((c) => c.at >= target)
      this.cursor = index < 0 ? this.changes.length - 1 : index
    }
  }
  private original() {
    this.game.tick(this.tape.mask(this.frame))
    this.frame++
  }
  retry() {
    if (this.tape.players !== 1) return false
    this.jump(this.cursor)
    const spot = watchRing(this.game)
    if (!spot) return false
    // The decisive contact may be at the start of the next round.
    // Always resume from a live step, not a victory hold or countdown.
    while (this.frame < this.cue.at - 1 && (watchRing(this.game)?.ending || !watchRing(this.game)?.field[0]?.hp))
      this.original()
    if (this.game.result || !watchRing(this.game)?.field[0]?.hp) return false
    this.starting = 54
    this.base = this.frame
    this.end = Math.max(this.base + 1, Math.min(this.tape.duration, this.cue.at + 129))
    this.live = new Bout(this.tape.duel, { ...this.tape.setup, fx: () => {} })
    this.live.begin(this.game)
    this.branch = 'ready'
    return true
  }
  input(i: number) {
    if (this.playing || this.branch === 'done') return this.last
    return this.tape.mask(Math.max(0, this.frame - 1))[i] ?? 0
  }
  private last = 0
  step(mask = 0) {
    if (this.stopped) return
    if (!this.trying) {
      this.audible = true
      this.original()
      this.audible = false
      if (this.changes[this.cursor + 1] && this.frame > this.cue.at + 45) this.cursor++
      return
    }
    if (this.starting) {
      if (this.starting === 54 || this.starting === 27) this.effect('select')
      if (--this.starting === 0) {
        this.branch = 'on'
        this.effect('boost')
      }
      this.last = 0
      return
    }
    this.last = mask
    this.audible = true
    this.game.tick([mask])
    this.audible = false
    this.frame++
    this.live?.record(this.game, [mask])
    if (this.frame >= this.end || this.game.result) this.branch = 'done'
  }
  dispose() {
    this.clean?.dispose()
    this.clean = undefined
    this.live = undefined
  }
}
