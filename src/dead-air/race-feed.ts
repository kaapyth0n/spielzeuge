import type { Game, Lang } from './engine'
import type { Race, Driver } from './races'
import { drawDrive } from './race-drive'
import { dashboard } from './race-overlay'
import { MotorMix } from './race-motor'
import { listener } from './race-hearing'
import { Timelapse, type Mirage } from './race-lap'
import type { createRaceView } from './race-view'

type View = ReturnType<typeof createRaceView>
function software(c: CanvasRenderingContext2D, race: Race, views: Driver[], rival?: Mirage, entrance?: number) {
  const tot = (c.canvas.width * 360) / c.canvas.height
  for (const [index, p] of views.entries()) {
    const x = Math.floor((index * tot) / views.length)
    const w = Math.floor(((index + 1) * tot) / views.length) - x
    c.save()
    c.translate(x, 0)
    c.beginPath()
    c.rect(0, 0, w, 360)
    c.clip()
    if (entrance !== undefined) {
      // Move the lens, not the starting grid, while the 3D view loads.
      // Both renderers can then switch at any point in the same take.
      const zoom = 1 + 0.94 * (1 - entrance) ** 2
      c.translate((w / 2) * (1 - zoom), 276 * (1 - zoom))
      c.scale(zoom, zoom)
    }
    drawDrive(c, race, p, w, rival)
    c.restore()
  }
}
// A restored tab, a preview and an online view must all read the same race.
// Loading WebGL, losing a context or discarding a preview never blocks a tick.
export class Feed {
  driving = 0
  readonly sunset = new Timelapse()
  readonly coast = new Timelapse(true)
  lap = this.sunset
  private sound = new MotorMix()
  private pilot?: Driver
  private current?: Race
  private slot?: number
  private stage?: View
  private failed = false
  private static view?: typeof createRaceView
  private importing = false
  enter(g: Game, personal: boolean, slot?: number) {
    this.close()
    if (!('race' in g)) return
    const race = g.race as Race
    this.current = race
    this.slot = slot
    this.lap = race.breakwater ? this.coast : this.sunset
    this.lap.select(race, personal)
  }
  tick() {
    if (this.current) this.lap.tick(this.current)
  }
  listen(g: Game | { race: Race }, cd: number, out?: AudioNode, slot?: number) {
    if (!out || !('race' in g) || ('result' in g && g.result) || (typeof document !== 'undefined' && document.hidden))
      return this.quiet()
    const race = g.race as Race
    this.pilot = listener(race, slot, this.pilot)
    this.sound.play(out, this.pilot, race, cd)
  }
  quiet() {
    this.sound.stop()
    this.pilot = undefined
  }
  draw(
    c: CanvasRenderingContext2D,
    g: Game | { race: Race },
    lang: Lang,
    cd: number,
    out?: AudioNode,
    preview = false,
    reel?: { slot: number; shot: number; entrance?: number }
  ) {
    if (!('race' in g)) return
    const race = g.race as Race
    const views = reel
      ? [race.cars[reel.slot]]
      : this.slot == null || preview
      ? race.cars.filter((p) => p.human)
      : [race.cars[this.slot]]
    if (this.current !== race) {
      this.close()
      this.current = race
    }
    if (!preview) this.listen(g, cd, out, reel?.slot ?? this.slot)
    const rival = preview || reel ? undefined : this.lap.rival
    const cameras = race.relay && !reel ? views.map((p) => race.relay!.camera(race, p)) : views
    let ok = false
    if (!this.failed) {
      if (Feed.view) {
        try {
          if (!this.stage) {
            this.stage = Feed.view(race, preview)
            if (!this.stage) this.failed = true
          }
          ok = this.stage?.draw(c, cameras, cd, rival, reel?.shot, reel || preview ? undefined : this.driving, reel?.entrance) ?? false
        } catch {
          this.failed = true
        }
      } else if (!this.importing) {
        this.importing = true
        import('./race-view')
          .then((module) => {
            Feed.view = module.createRaceView
          })
          .catch(() => {
            this.failed = true
          })
          .finally(() => {
            this.importing = false
          })
      }
    }
    const layer = ok ? 'webgl' : (preview || reel) && this.importing ? 'loading' : 'canvas'
    if (c.canvas.dataset.layer !== layer) c.canvas.dataset.layer = layer
    if (!ok) software(c, race, cameras, rival, reel?.entrance)
    if (!preview && !reel) dashboard(c, race, views, lang, cd, rival)
  }
  close() {
    this.quiet()
    try {
      this.stage?.dispose()
    } catch {
      /* A lost WebGL context is already released. */
    }
    this.current = this.slot = this.stage = undefined
    this.failed = false
  }
}
