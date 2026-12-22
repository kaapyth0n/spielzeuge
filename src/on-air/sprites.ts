import atlas from './atlas.json'
import { picture } from './faces'

// Cut-out figures for the flat scenes. Frames keep three anchors: the point
// where the feet or wheels stand, and the middle and floor of their old cell.
type Frame = [x: number, y: number, w: number, h: number, foot: number, middle: number, floor: number]
type Sheet = { w: number; h: number; frames: (Frame | null)[] }
const sheets = atlas as unknown as Record<string, Sheet>

export class Sprite {
  private img?: HTMLImageElement
  private readonly sheet: Sheet
  private readonly ground: number
  readonly ready: Promise<unknown>
  constructor(name: string) {
    this.sheet = sheets[name]
    this.ground = Math.min(...this.sheet.frames.map((f) => f?.[6] ?? 1e9))
    this.ready = picture(name).then((img) => (this.img = img))
  }
  size(frame: number) {
    const f = this.sheet.frames[frame]!
    return [f[2], f[3]] as const
  }
  draw(
    g: CanvasRenderingContext2D,
    frame: number,
    x: number,
    y: number,
    scale: number,
    look: { flip?: boolean; turn?: number; by?: 'foot' | 'middle' | 'centre'; up?: number } = {}
  ) {
    const f = this.sheet.frames[frame]
    if (!f || !this.img) return
    const [sx, sy, w, h, foot, middle, floor] = f
    g.save()
    g.translate(x, y)
    if (look.turn) g.rotate(look.turn)
    g.scale(look.flip ? -scale : scale, scale * (look.up ?? 1))
    if (look.by === 'centre') g.drawImage(this.img, sx, sy, w, h, -w / 2, -h / 2, w, h)
    else if (look.by === 'middle') g.drawImage(this.img, sx, sy, w, h, -middle, -h - floor + this.ground, w, h)
    else g.drawImage(this.img, sx, sy, w, h, -foot, -h, w, h)
    g.restore()
  }
}
