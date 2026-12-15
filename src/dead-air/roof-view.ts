import type { Game } from './engine'
import { roofPreview, type RoofPreview } from './street-jump'
import type { Forecast } from './wire'

type Move = 'jump' | 'boost'
type Play = (cue: Move | 'select') => void
type Heard = { kind: Move; time: number; left: number }

// Each refresh may replay a takeoff many times. Remember the action the
// player actually heard, including which of the two jumps this was.
class PilotSounds {
  private readonly heard: Heard[] = []
  private through = 0
  private starting = false
  count = 4

  private play: Play
  constructor(play: Play) {
    this.play = play
  }

  // Use the same clock as the visible start. A changing network estimate
  // must never put a number back on screen or repeat a count-in click.
  beat(ticks: number) {
    const count = Math.max(0, Math.ceil(ticks / 40))
    this.starting = false
    if (count >= this.count) return
    this.starting = !count && this.count < 4
    this.count = count
    if (count) this.play('select')
    else if (this.starting) this.play('boost')
  }

  start(confirmed: number) {
    while (this.heard.length && this.heard[0].time < confirmed - 8) this.heard.shift()
  }

  finish(through: number) {
    this.through = Math.max(this.through, through)
  }

  cue = (kind: Move, time: number, left: number, predicted: boolean) => {
    if (predicted && time < this.through - 1) return
    const i = this.heard.findIndex((e) => e.kind === kind && e.left === left && Math.abs(e.time - time) <= 8)
    if (i >= 0) {
      if (!predicted) this.heard.splice(i, 1)
      return
    }
    if (predicted) this.heard.push({ kind, time, left })
    if (kind !== 'boost' || !this.starting || !predicted) this.play(kind)
  }
}

export function roofView(game: Game, seat: number, fx: Play) {
  const sounds = new PilotSounds(fx)
  const copy = roofPreview(game, sounds.cue)
  if (copy) return new RoofView(game, copy, seat, sounds)
}

// A scratch course owns the pose that is drawn. Only the real game can
// issue a call, advance the shutter or award a run.
class RoofView {
  private camera = 0
  private time = 0
  private priorY?: number
  private last?: Forecast

  private real: Game
  private copy: RoofPreview
  private seat: number
  private sounds: PilotSounds

  constructor(real: Game, copy: RoofPreview, seat: number, sounds: PilotSounds) {
    this.real = real
    this.copy = copy
    this.seat = seat
    this.sounds = sounds
  }

  get countIn() {
    return this.sounds.count
  }

  show(f: Forecast | undefined, countdown: number) {
    const { real, copy } = this
    this.sounds.beat(countdown - (f ? f.ticks - 1 : 0))
    if (!f || copy.confirmed.finale || real.shutter || real.result || countdown >= f.ticks) return real
    // rAF can outpace both the 60 Hz game and the 30 Hz relay.
    const last = this.last
    if (
      last &&
      last.frame === f.frame &&
      last.ticks === f.ticks &&
      f.packets.every((row, i) => row[this.seat] === last.packets[i][this.seat])
    )
      return copy.game
    this.last = f
    const now = copy.confirmed
    this.sounds.start(now.time)
    copy.sync(true)
    // Two game steps per packet. Ignore the same countdown ticks as the
    // real game, even on a packet which straddles the starting gun.
    for (let i = countdown; i < f.ticks && !copy.closing; i++) copy.game.tick(f.packets[i >> 1])
    const next = copy.predicted
    this.sounds.finish(next.time)
    // Other runners can turn, fall or let go of a cable before we learn
    // of it. Follow their actual camera, with room for our own takeoff.
    const pilot = next.runners[this.seat]
    const dt = Math.max(0, next.time - this.time)
    this.time = next.time
    const target = pilot.rescue ? now.scroll : Math.min(now.goal - 508, Math.max(now.scroll, Math.round(pilot.x) - 340))
    this.camera = Math.max(this.camera - 9 * dt, Math.min(this.camera + 11 * dt, target))
    copy.present(this.camera, this.priorY)
    this.priorY = pilot.rescue || pilot.arrival ? undefined : pilot.y
    return copy.game
  }
}
