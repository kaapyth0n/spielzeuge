import { picture } from './faces'
import atlas from './atlas.json'
import marked from './wind.json'

// Vega seen from the side, alive: her hair flutters, the wheels turn, the
// springs give and the exhausts burn. The drawings are the six poses of
// side-vega; `scripts/on-air-wind.py side` marked on them what moves.
type Pose = { roots: number[][]; wheels: number[][]; hair: number[] }
const sheets = (['side-vega', 'side-moves'] as const).map((name) => ({ name, poses: marked[name] as Pose[], frames: atlas[name].frames }))
const frames = sheets[0].frames
const SOLO_POSE = 1
// The poses of the second sheet follow those of the first one.
export const SLIDE_POSE = 6
export const RAIL_POSE = 7
const pose = (frame: number) => {
  const n = frame < frames.length ? 0 : 1
  const at = frame - n * frames.length
  return { sheet: n, frame: sheets[n].frames[at], ...sheets[n].poses[at] }
}
// The hair repeats after so many pictures. One is shown per tick at full speed.
const LOOP = 24
const COLUMNS = 6
// Hair swings out of its box.
const ROOM = 26
// Mouths of the two exhausts from the rear axle, on a level bike.
const PIPES = [
  [-5.5, -29.5],
  [-4, -3],
]
// The part of each tyre that nothing covers, in degrees from the right, clockwise.
const FREE = [
  [30, 250],
  [-76, 165],
]
const TAU = Math.PI * 2
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const clamp = (x: number, most: number) => Math.max(-most, Math.min(most, x))

type Pixels = { data: Uint8ClampedArray; width: number; height: number }

// One picture of the hair in the wind. `phase` runs from 0 to 1. Every wave
// makes a whole number of turns, so the last picture leads into the first one.
export function flutter(sheet: Pixels, marks: Pixels, pose: Pose, out: Pixels, phases: number[], place: (n: number) => [number, number]) {
  const [rx, ry, reach] = pose.roots[0]
  const [bx, by, bw, bh] = pose.hair
  const w = bw + 2 * ROOM,
    h = bh + 2 * ROOM
  const W = sheet.width
  // Strands with their transparency already in the colour.
  const hair = new Float32Array(w * h * 4)
  for (let y = 0; y < bh; y++)
    for (let x = 0; x < bw; x++) {
      const from = ((by + y) * W + bx + x) * 4,
        to = ((y + ROOM) * w + x + ROOM) * 4
      const a = (sheet.data[from + 3] * marks.data[from]) / 65025
      for (let c = 0; c < 3; c++) hair[to + c] = sheet.data[from + c] * a
      hair[to + 3] = a
    }
  const turns = phases.map((p) => [1, 2, 3, 5].map((n) => [Math.sin(TAU * p * n), Math.cos(TAU * p * n)]))
  const wave = [0, 0, 0, 0, 0, 0, 0, 0]
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const ax = bx - ROOM + x + 0.5 - rx,
        ay = by - ROOM + y + 0.5 - ry
      const d = Math.hypot(ax, ay),
        u = d / reach
      if (u > 1.35) continue
      const loose = smooth(0.08, 1.05, u)
      const turn = Math.atan2(ay, -ax)
      // sin(a - t) falls apart into sin a, cos a and the turn of the picture.
      const angles = [u * 2.1, u * 5.4, u * 9.7 + turn * 3, u * 17 + turn * 7]
      for (let i = 0; i < 4; i++) {
        wave[i * 2] = Math.sin(angles[i])
        wave[i * 2 + 1] = Math.cos(angles[i])
      }
      for (let n = 0; n < phases.length; n++) {
        const t = turns[n]
        const at = (i: number) => wave[i * 2] * t[i][1] - wave[i * 2 + 1] * t[i][0]
        const across = ((at(1) + 0.55 * at(2) + 0.3 * at(3)) * 0.085 * loose + at(0) * 0.09 * smooth(0.1, 0.9, u)) * reach
        const along = loose * (0.05 + 0.04 * t[0][0])
        const sx = x + (ay / Math.max(d, 1)) * across - ax * along,
          sy = y - (ax / Math.max(d, 1)) * across - ay * along
        const ix = Math.floor(sx),
          iy = Math.floor(sy)
        if (ix < 0 || iy < 0 || ix >= w - 1 || iy >= h - 1) continue
        const fx = sx - ix,
          fy = sy - iy
        const o = (iy * w + ix) * 4
        const k00 = (1 - fx) * (1 - fy),
          k10 = fx * (1 - fy),
          k01 = (1 - fx) * fy,
          k11 = fx * fy
        const o2 = o + w * 4
        const a = hair[o + 3] * k00 + hair[o + 7] * k10 + hair[o2 + 3] * k01 + hair[o2 + 7] * k11
        if (a < 0.004) continue
        const [px, py] = place(n)
        const to = ((py + y) * out.width + px + x) * 4
        for (let c = 0; c < 3; c++)
          out.data[to + c] = (hair[o + c] * k00 + hair[o + 4 + c] * k10 + hair[o2 + c] * k01 + hair[o2 + 4 + c] * k11) / a
        out.data[to + 3] = a * 255
      }
    }
}

function sheetOf(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return [canvas, canvas.getContext('2d', { willReadFrequently: true })!] as const
}
function pixels(img: HTMLImageElement) {
  const [, g] = sheetOf(img.naturalWidth, img.naturalHeight)
  g.drawImage(img, 0, 0)
  return g.getImageData(0, 0, img.naturalWidth, img.naturalHeight)
}

type Parts = { body: HTMLCanvasElement[]; fire: HTMLCanvasElement; hair: HTMLCanvasElement[]; wheel: HTMLImageElement }
let parts: Promise<Parts | undefined> | undefined

// Cuts the drawings up once per visit.
async function cut(): Promise<Parts | undefined> {
  const [wheel, ...drawn] = await Promise.all([picture('side-wheel'), ...sheets.flatMap(({ name }) => [picture(name), picture(name + '-wind')])])
  const sheet = pixels(drawn[0]),
    marks = pixels(drawn[1])
  // A browser may hand out noise instead of the picture, to stop websites from
  // recognising a visitor. Then she keeps her still drawing.
  const [x0, y0, w0, h0] = frames[0]
  const seat = ((y0 + h0 - 90) * sheet.width + x0 + Math.round(w0 / 2)) * 4
  if (marks.data[seat] > 20 || marks.data[seat + 1] < 235 || marks.data[seat + 2] > 20 || sheet.data[seat + 3] < 235) return
  const { width, height } = sheet
  const [body, b] = sheetOf(width, height)
  const [fire, f] = sheetOf(width, height)
  const solid = b.createImageData(width, height),
    flames = f.createImageData(width, height)
  // Below the flames is the wheel of the first pose, which sits at the same place.
  const [x1, y1, w1, h1] = frames[SOLO_POSE]
  const dx = x0 - x1 - 48,
    dy = y0 - y1 + 31
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const to = (y * width + x) * 4
      let from = to
      const mark = marks.data[to + 2]
      if (mark > 90 && mark < 170 && x < x1 + w1 && y > y1 && y < y1 + h1) {
        for (let c = 0; c < 4; c++) flames.data[to + c] = sheet.data[to + c]
        if (x + dx < x0 || y + dy >= y0 + h0) continue
        from = ((y + dy) * width + x + dx) * 4
      }
      if (marks.data[from + 2] > 200) continue
      const shade = 1 - (0.62 * marks.data[from]) / 255
      for (let c = 0; c < 3; c++) solid.data[to + c] = sheet.data[from + c] * shade
      solid.data[to + 3] = (sheet.data[from + 3] * marks.data[from + 1]) / 255
    }
  b.putImageData(solid, 0, 0)
  f.putImageData(flames, 0, 0)
  const more = pixels(drawn[2]),
    moreMarks = pixels(drawn[3])
  const [second, s] = sheetOf(more.width, more.height)
  const rest = s.createImageData(more.width, more.height)
  for (let at = 0; at < more.data.length; at += 4) {
    if (moreMarks.data[at + 2] > 200) continue
    const shade = 1 - (0.62 * moreMarks.data[at]) / 255
    for (let c = 0; c < 3; c++) rest.data[at + c] = more.data[at + c] * shade
    rest.data[at + 3] = (more.data[at + 3] * moreMarks.data[at + 1]) / 255
  }
  s.putImageData(rest, 0, 0)
  const hair: HTMLCanvasElement[] = []
  const phases = Array.from({ length: LOOP }, (_, i) => i / LOOP)
  for (const [n, { poses }] of sheets.entries())
    for (const pose of poses) {
      const w = pose.hair[2] + 2 * ROOM,
        h = pose.hair[3] + 2 * ROOM
      const [canvas, g] = sheetOf(w * COLUMNS, h * (LOOP / COLUMNS))
      const out = g.createImageData(canvas.width, canvas.height)
      flutter(n ? more : sheet, n ? moreMarks : marks, pose, out, phases, (i) => [(i % COLUMNS) * w, Math.floor(i / COLUMNS) * h])
      g.putImageData(out, 0, 0)
      hair.push(canvas)
      // Let the loading picture move between two poses.
      await new Promise((done) => setTimeout(done))
    }
  return { body: [body, second], fire, hair, wheel }
}

// Marks on the rubber show that a tyre rolls, wherever nothing covers it.
export function tread(g: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number, from: number, to: number) {
  g.lineCap = 'butt'
  g.strokeStyle = '#cfc4ea'
  for (let i = 0; i < 9; i++) {
    const long = i % 3 ? 0.13 : 0.34
    const a = (((turn + (i * TAU) / 9 + (i % 2) * 0.1 - from) % TAU) + TAU) % TAU
    const free = Math.min(a, to - from - a - long)
    if (free <= 0) continue
    g.globalAlpha = 0.34 * Math.min(1, free * 3)
    g.lineWidth = r * (i % 3 ? 0.045 : 0.06)
    g.beginPath()
    g.arc(x, y, r * (i % 3 ? 0.93 : 0.79), from + a, from + a + long)
    g.stroke()
  }
}

export class SideBike {
  readonly ready: Promise<unknown>
  private still: HTMLImageElement[] = []
  private parts?: Parts
  private time = Math.random() * 60
  private phase = 0
  private turn = 0
  private lean = 0
  private lift = 0
  private push = 0
  private veil?: readonly [HTMLCanvasElement, CanvasRenderingContext2D]
  constructor() {
    this.ready = Promise.all([...sheets.map(({ name }, n) => picture(name).then((i) => (this.still[n] = i))), (parts ??= cut()).then((p) => (this.parts = p))])
    // A lost picture may be asked for again.
    this.ready.catch(() => (parts = undefined))
  }
  // `v` is the speed (1 is cruising), `px` the way since the last picture in
  // pixels of the drawing. `dt` counts in sixtieths of a second.
  move(dt: number, v: number, px: number, vy: number, calm: boolean) {
    this.time += dt
    this.phase = (this.phase + dt * (0.3 + 0.7 * Math.min(1.5, v)) * (calm ? 0.35 : 1)) % LOOP
    // Any faster and the five spokes seem to run backwards.
    this.turn = (this.turn + Math.min(px / 56, 0.5 * dt)) % TAU
    this.lean += (clamp(-vy * 0.03, 0.34) - this.lean) * Math.min(1, dt * 0.13)
    // The springs carry the rider, the wheels stay on the road.
    for (let left = dt; left > 0; left -= 0.5) {
      const step = Math.min(0.5, left)
      this.push += (-this.lift * 0.09 - this.push * 0.2) * step
      this.lift += this.push * step
    }
    if (calm) this.lift = this.push = 0
    else if (!vy) this.push += (Math.random() - 0.5) * 0.5 * Math.min(1.3, v) * dt
  }
  land(force: number) {
    this.push -= force
  }
  draw(g: CanvasRenderingContext2D, frame: number, x: number, y: number, scale: number, look: { turn?: number; up?: number; fire?: boolean } = {}) {
    const { sheet, frame: f } = pose(frame)
    const still = this.still[sheet]
    if (!still) return
    const [sx, sy, w, h, foot] = f
    g.save()
    g.translate(x, y)
    if (look.turn) g.rotate(look.turn)
    g.scale(scale, scale * (look.up ?? 1))
    g.translate(-foot, -h)
    if (!this.parts) g.drawImage(still, sx, sy, w, h, 0, 0, w, h)
    else if (g.globalAlpha > 0.99) this.compose(g, this.parts, frame, look.fire)
    else {
      // See-through as one picture, not layer by layer.
      const pad = 60,
        k = 0.75
      const [canvas, v] = (this.veil ??= sheetOf(620 * k, 440 * k))
      v.setTransform(1, 0, 0, 1, 0, 0)
      v.clearRect(0, 0, canvas.width, canvas.height)
      v.setTransform(k, 0, 0, k, pad * k, pad * k)
      this.compose(v, this.parts, frame, look.fire)
      g.drawImage(canvas, -pad, -pad, 620, 440)
    }
    g.restore()
  }
  private compose(g: CanvasRenderingContext2D, { body: bodies, fire, hair, wheel }: Parts, frame: number, burning?: boolean) {
    const { sheet, frame: cell, wheels, roots, hair: box } = pose(frame)
    const [sx, sy, w, h] = cell
    const body = bodies[sheet]
    // Nothing turns while the bike lies on its side.
    const [[ax, ay], [bx, by]] = wheels.length ? wheels : [[0, 0], [1, 0]] // prettier-ignore
    const pitch = Math.atan2(by - ay, bx - ax)
    for (const [x, y, r] of wheels) {
      g.save()
      g.translate(x - sx, y - sy)
      g.rotate(this.turn)
      g.drawImage(wheel, -r - 0.7, -r - 0.7, 2 * r + 1.4, 2 * r + 1.4)
      g.restore()
    }
    // Everything above the seat moves with the springs, everything below the
    // axles does not, and what is between them gives way.
    const lift = wheels.length ? clamp(this.lift, 7) : 0
    const top = h - 150,
      low = h - 62
    if (Math.abs(lift) < 0.15) g.drawImage(body, sx, sy, w, h, 0, 0, w, h)
    else {
      g.drawImage(body, sx, sy + low, w, h - low, 0, low, w, h - low)
      g.drawImage(body, sx, sy + top, w, low - top + 1, 0, top - lift, w, low - top + 1 + lift)
      g.drawImage(body, sx, sy, w, top + 1, 0, -lift, w, top + 1)
    }
    for (const [i, [x, y, , r]] of wheels.entries())
      tread(g, x - sx, y - sy, r, this.turn, pitch + (FREE[i][0] * Math.PI) / 180, pitch + (FREE[i][1] * Math.PI) / 180)
    g.globalAlpha = 1
    const [rx, ry] = roots[0]
    const hw = box[2] + 2 * ROOM,
      hh = box[3] + 2 * ROOM
    const n = Math.floor(this.phase)
    g.save()
    g.translate(rx - sx, ry - sy - lift)
    g.rotate(this.lean + 0.06 * Math.sin(this.time * 0.11) + 0.035 * Math.sin(this.time * 0.187))
    g.drawImage(hair[frame], (n % COLUMNS) * hw, Math.floor(n / COLUMNS) * hh, hw, hh, box[0] - ROOM - rx, box[1] - ROOM - ry, hw, hh)
    g.restore()
    if (!burning || !wheels.length) return
    const [fx, fy] = frames[SOLO_POSE]
    for (const [i, [px, py]] of PIPES.entries()) {
      const t = this.time + i * 2.3
      g.save()
      g.translate(ax - sx, ay - sy)
      g.rotate(pitch)
      g.translate(px, py)
      g.scale(0.92 + 0.16 * Math.sin(t * 1.3) + 0.12 * Math.sin(t * 2.9), 1 + 0.12 * Math.sin(t * 2.1))
      g.drawImage(fire, fx, fy + 130 + i * 38, 98, 38, -98, i ? -8.5 : -17.5, 98, 38)
      g.restore()
    }
  }
}
