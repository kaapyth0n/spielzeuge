import atlas from './atlas.json'
import type { Speaker } from './voice-lines'

// Drawn portraits that blink and speak. A portrait is one cell of the
// emotion sheet; eyelids and lips are small patches from a second sheet.
type Patch = [number, number, number, number, number, number]
type FaceData = {
  w: number
  h: number
  cell: [number, number]
  fx?: { eyes: Patch[]; mouth: Patch[] }
  shift?: [number, number][]
}
const data = atlas as unknown as Record<string, FaceData>
const pictures = new Map<string, Promise<HTMLImageElement>>()
export function picture(name: string) {
  let p = pictures.get(name)
  if (!p) {
    p = new Promise((done, fail) => {
      const img = new Image()
      const lost = () => {
        clearTimeout(slow)
        // A late answer must not throw away a second try that has worked.
        if (pictures.get(name) === p) pictures.delete(name)
        fail(new Error('missing art: ' + name))
      }
      const good = () => {
        clearTimeout(slow)
        done(img)
      }
      let slow = setTimeout(lost, 25_000)
      img.onload = () => {
        clearTimeout(slow)
        if (!img.decode) return good()
        // Drawing it undecoded only costs a dropped frame.
        slow = setTimeout(good, 4000)
        img.decode().then(good, good)
      }
      img.onerror = lost
      img.src = `/on-air/art/${name}.webp`
    })
    pictures.set(name, p)
  }
  return p
}
export type Drawn = Exclude<Speaker, 'signal'>
export const drawn = (who: Speaker): who is Drawn => who !== 'signal'
export const loadFace = (who: Drawn) => Promise.all([picture('face-' + who), picture(`face-${who}-fx`)])

// Broad shoulders reach the edge of the drawing. They sink into the dark
// there, otherwise a straight cut shows over whoever sits next to them.
let edge: HTMLCanvasElement | undefined
function shoulders() {
  if (edge) return edge
  edge = document.createElement('canvas')
  edge.width = edge.height = 512
  const g = edge.getContext('2d')!
  const mask = g.createImageData(512, 512)
  for (let y = 0; y < 512; y++) {
    const down = Math.max(0, Math.min(1, (y - 290) / 110))
    for (let x = 0; x < 512; x++) {
      const t = Math.min(1, (Math.min(x, 511 - x) + 1) / 84)
      mask.data[(y * 512 + x) * 4 + 3] = 255 * (1 - down * (1 - t * t * (3 - 2 * t)))
    }
  }
  g.putImageData(mask, 0, 0)
  return edge
}

export class Face {
  readonly who: Drawn
  mood = 0
  private readonly canvas = document.createElement('canvas')
  private readonly g: CanvasRenderingContext2D
  private art?: HTMLImageElement
  private fx?: HTMLImageElement
  private next = 1.4 + Math.random() * 2
  private shut = 0
  private lips = 0
  private hold = 0
  private old = -1
  private blend = 0

  constructor(who: Drawn) {
    this.who = who
    this.canvas.width = this.canvas.height = 512
    this.g = this.canvas.getContext('2d')!
    void loadFace(who).then(([art, fx]) => {
      this.art = art
      this.fx = fx
    })
  }
  feel(mood: number) {
    if (mood === this.mood) return
    this.old = this.mood
    this.blend = 1
    this.mood = mood
    // People blink when their expression changes.
    this.next = Math.min(this.next, 0.04)
  }
  // `mouth` 0–4 as measured by the sound; seconds since the last frame.
  update(dt: number, mouth: number) {
    this.next -= dt
    if (this.next < 0) {
      this.shut = 0.17
      this.next = Math.random() < 0.16 ? 0.24 : 1.8 + Math.random() * 3.6
    }
    this.shut = Math.max(0, this.shut - dt)
    this.blend = Math.max(0, this.blend - dt * 6)
    // Twelve drawings a second, like the films this wants to be.
    this.hold -= dt
    if (this.hold <= 0) {
      // The wide "ah" belongs to laughter and anger. Quiet lines stay quiet.
      this.lips = mouth === 2 && this.mood !== 2 && this.mood !== 3 ? (this.lips === 4 ? 1 : 4) : mouth
      this.hold = 1 / 12
    }
  }
  private cell(g: CanvasRenderingContext2D, mood: number) {
    const [w, h] = data['face-' + this.who].cell
    g.drawImage(this.art!, (mood % 3) * w, Math.floor(mood / 3) * h, w, h, 0, 0, 512, 512)
  }
  // Draws the portrait with its lower edge centred on x, y.
  draw(
    out: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    look: { flip?: boolean; alpha?: number; dim?: number; light?: string } = {}
  ) {
    if (!this.art || !this.fx) return
    const g = this.g
    const info = data['face-' + this.who]
    g.globalCompositeOperation = 'source-over'
    g.globalAlpha = 1
    g.clearRect(0, 0, 512, 512)
    this.cell(g, this.mood)
    if (info.fx && info.shift) {
      const [dy, dx] = info.shift[this.mood]
      const put = ([sx, sy, w, h, px, py]: Patch) => g.drawImage(this.fx!, sx, sy, w, h, px + dx, py + dy, w, h)
      if (this.shut > 0) put(info.fx.eyes[this.shut > 0.13 || this.shut < 0.04 ? 0 : 1])
      if (this.lips) put(info.fx.mouth[this.lips - 1])
    }
    if (this.blend > 0 && this.old >= 0) {
      g.globalAlpha = this.blend
      this.cell(g, this.old)
      g.globalAlpha = 1
    }
    g.globalCompositeOperation = 'source-atop'
    if (look.light) {
      const l = g.createLinearGradient(0, 512, look.flip ? 0 : 512, 0)
      l.addColorStop(0, look.light)
      l.addColorStop(0.75, 'rgba(0,0,0,0)')
      g.fillStyle = l
      g.fillRect(0, 0, 512, 512)
    }
    if (look.dim) {
      g.fillStyle = `rgba(9,4,28,${look.dim})`
      g.fillRect(0, 0, 512, 512)
    }
    g.globalCompositeOperation = 'destination-in'
    g.drawImage(shoulders(), 0, 0)
    out.save()
    out.globalAlpha *= look.alpha ?? 1
    out.translate(x, y)
    if (look.flip) out.scale(-1, 1)
    out.drawImage(this.canvas, -size / 2, -size, size, size)
    out.restore()
  }
}
