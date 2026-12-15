import type { Lang } from './engine'
import type { Race, Driver } from './races'
import { stamp } from './race-lap'
import type { RivalField } from './race-sport-driver'

// One edit to the current take. Keep only five seconds. The car objects
// themselves must survive because the mirrors and the stripe hold references.
type Frame = { tick: number; cars: Driver[]; reset: () => void; safe: boolean }
export class Splice {
  private frames: Frame[] = []
  private r: Race
  private field: RivalField
  private head = 0
  private offset = 0
  private cursor = 0
  private silent = false
  used = false
  winding = false
  constructor(r: Race, field: RivalField) {
    this.r = r
    this.field = field
    this.record()
  }
  get ready() {
    return !this.used && this.r.deadline === undefined && this.r.cars[0].arrived === undefined && this.r.t >= 60
  }
  record() {
    const r = this.r,
      p = r.cars[0]
    if (this.used || r.t % 3 || p.arrived !== undefined) return
    const safe =
      !p.hit &&
      !p.lock &&
      !p.jumpLine &&
      Math.abs(p.x) < 0.77 &&
      !r.gates.some((g) => g.s - p.s > 0 && g.s - p.s < 42 && g.type === 'block' && Math.abs(p.x - g.x) < 0.41)
    this.frames.push({ tick: r.t, cars: r.cars.map((q) => ({ ...q })), reset: this.field.restorePoint(), safe })
    if (this.frames.length > 101) this.frames.shift()
  }
  rewind(reduced: boolean) {
    if (!this.ready) return false
    this.used = true
    const time = this.r.t
    this.head = this.frames.length - 1
    this.offset = this.frames.findLastIndex((f) => f.tick <= time - 198 && f.safe)
    if (this.offset < 0) this.offset = this.frames.findIndex((f) => f.safe && f.tick <= time - 75)
    if (this.offset < 0) this.offset = 0
    this.cursor = 0
    this.silent = reduced
    this.winding = true
    return true
  }
  advance() {
    const length = this.silent ? 1 : 39
    this.cursor++
    const progress = Math.min(1, this.cursor / length)
    const blend = progress * progress * (3 - 2 * progress)
    const frame = this.frames[Math.round(this.head + (this.offset - this.head) * blend)]
    this.r.t = frame.tick
    for (const p of this.r.cars) {
      const row = frame.cars[p.id]
      for (const key of Object.keys(p) as (keyof Driver)[]) if (!(key in row)) delete p[key]
      Object.assign(p, row)
    }
    if (this.cursor < length + 60) return false
    frame.reset()
    this.frames.length = 0
    this.winding = false
    return true
  }
  overlay(c: CanvasRenderingContext2D, l: Lang) {
    if (!this.winding) return
    const label = (
      this.cursor >= (this.silent ? 1 : 39)
        ? { ru: 'На старт', en: 'Ready', de: 'Bereit' }
        : { ru: 'Перемотка', en: 'Rewind', de: 'Rücklauf' }
    )[l]
    c.save()
    c.resetTransform()
    const w = c.canvas.width,
      h = c.canvas.height
    const size = Math.max(16, Math.min(w / 27, h / 15))
    const y = h * 0.42
    c.fillStyle = '#18276238'
    c.fillRect(0, 0, w, h)
    c.translate(w * 0.5, y)
    c.fillStyle = '#090817df'
    c.fillRect(-6.34 * size, -0.94 * size, 12.68 * size, 1.88 * size)
    c.font = '700 ' + size * 0.8 + 'px "IBM Plex Mono",monospace'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#affceb'
    c.fillText(label + '  ' + stamp(this.r.t), 0, 0)
    const part = this.cursor - (this.silent ? 1 : 39)
    c.fillStyle = '#ed497b'
    c.fillRect(-6.34 * size, 0.94 * size, 12.68 * size * (part <= 0 ? 1 : 1 - part / 60), size * 0.113)
    c.restore()
  }
}
