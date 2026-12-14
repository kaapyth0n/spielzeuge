import type { Runner } from './street-jump'
import { box, clamp, gold, dark, type Painter, type Ctx } from './street-art'
import { trim } from './street-sprites'

// Orthographic side view, two texels per logical pixel at 640×360. The
// runner's origin is the centre of their footprint, including in the air.
export const cell = { width: 144, height: 160, x: 68, y: 148, columns: 12, density: 69 }
export const moves = { sprint: 16, vault: 10, sling: 9, thrust: 4, land: 7, launch: 6, answer: 12, rest: 4, reply: 4 }
export type Move = keyof typeof moves
export const frames = (Object.keys(moves) as Move[]).flatMap((name) =>
  Array.from({ length: moves[name] }, (_, at) => ({ name, at }))
)

// Move overlapping silhouettes the same amount as their tether and
// trolley. This is purely a lens offset; no collider is displaced.
export function lane(p: Runner, crew: Runner[]) {
  if (crew.length < 2 || p.arrival) return 0
  let offset = 0
  for (const q of crew)
    if (q !== p && !q.arrival && !q.rescue) {
      const f = Math.max(0, 1 - Math.abs(q.x - p.x) / 29) * Math.max(0, 1 - Math.abs(q.y - p.y) / 43)
      offset += Math.sign(p.x - q.x || p.index - q.index) * 11 * f
    }
  return offset
}
const start = Object.fromEntries(
  (Object.keys(moves) as Move[]).map((name) => [name, frames.findIndex((f) => f.name === name)])
) as Record<Move, number>

interface Trace {
  x: number
  y: number
  frame: number
  dir: number
}
export const gear = () => ({
  stride: 0,
  sink: 0,
  released: 0,
  press: 0,
  trail: [] as Trace[],
  trick: 0,
  gain: 0,
  skid: 0,
})

export function settle(p: Runner, impact: number) {
  const g = p.gear
  g.stride = 0.375
  g.sink = g.press = clamp(Math.round(impact * 0.93), 4, 10)
  g.released = 0
}

// Foot distance, not time, controls the sprint. One full cycle covers
// 76 cm / 0.375 at 34.5 px per metre; a stationary runner doesn't slide.
export function footfall(p: Runner, dx: number) {
  const g = p.gear
  if (p.rescue) {
    g.trail.length = 0
    g.sink = g.released = 0
    return
  }
  if (g.sink) g.sink--
  if (g.released) g.released--
  if (g.trick) g.trick--
  if (g.skid) g.skid--
  if (p.ledge && !p.dash && !g.sink) g.stride = (g.stride + Math.min(7, Math.abs(dx)) / 68) % 1
  if (!p.ledge) g.sink = 0
  const trail = g.trail
  const reused = trail.length >= 10 ? trail.pop()! : { x: 0, y: 0, frame: 0, dir: 1 }
  reused.x = p.x
  reused.y = p.y
  reused.dir = p.face
  reused.frame = clip(p)
  trail.unshift(reused)
}
export function linePose(p: Runner) {
  const { hook, span } = p.line!
  const a = Math.atan2(hook.x - p.x, p.y - 29 - hook.y)
  const reach = Math.min(33, span * 0.68)
  return { x: p.x + Math.sin(a) * reach, y: p.y - 29 - Math.cos(a) * reach, tilt: a - p.face * 0.27 }
}
function clip(p: Runner) {
  const g = p.gear
  if (p.zip) return start.sling + clamp(Math.round(5.5 + Math.sin(p.zip.ticks * 0.14) * 1.5), 0, 8)
  if (p.line) {
    const u = ((p.x - p.line.hook.x) * p.face) / p.line.span
    return start.sling + clamp(Math.round(4.5 + u * 5.5), 0, 8)
  }
  if (p.dash) return start.thrust + (p.dash >= 10 ? 0 : p.dash >= 8 ? 1 : p.dash >= 3 ? 2 : 3)
  if (g.released && !p.ledge) return start.launch + clamp(Math.floor((11 - g.released) * 0.58), 0, 5)
  if (!p.ledge) return start.vault + clamp(Math.round((p.vy + 8.2) * 0.51), 0, 9)
  if (g.sink) return start.land + clamp(Math.floor(7 - (g.sink * 7) / Math.max(1, g.press)), 0, 6)
  if (g.skid) return start.land + 3
  if (Math.abs(p.vx) > 0.12) return start.sprint + (Math.floor(g.stride * 16) & 15)
  return start.answer
}

export function athletes(art: Painter, reduce: boolean) {
  const img = typeof Image === 'undefined' ? undefined : new Image()
  if (img) {
    img.decoding = 'async'
    img.src = '/dead-air/actors/highline.webp'
  }
  const { columns, width, height, x: cx, y: cy } = cell
  const count = frames.length
  function body(c: Ctx, p: Runner, x: number, y: number, n: number, dir: number, t: number) {
    if (
      img?.complete &&
      img.naturalWidth === columns * width &&
      img.naturalHeight === Math.ceil((count * 3) / columns) * height
    ) {
      const tile = n + p.id * count
      c.save()
      c.translate(x, y)
      c.scale(dir * 0.5, 0.5)
      c.drawImage(
        img,
        (tile % columns) * width,
        Math.floor(tile / columns) * height,
        width,
        height,
        -cx,
        -cy,
        width,
        height
      )
      c.restore()
    } else {
      const pose = p.dash ? 'dash' : !p.ledge ? (p.vy < 0 ? 'rise' : 'fall') : Math.abs(p.vx) > 0.1 ? 'run' : 'idle'
      art.sprite(c, p.id, pose, t, x, y, 0.714, dir)
    }
  }
  function jet(c: Ctx, p: Runner, scroll: number, t: number) {
    const { trail } = p.gear
    const boost = p.dash || p.rocket || p.zip
    if (reduce || !boost || !trail.length || p.rescue) return
    c.save()
    const col = p.gear.trick ? gold : trim[p.id]
    for (const i of p.zip ? [] : [8, 5, 3]) {
      const v = trail[i]
      if (!v) continue
      c.globalAlpha = (10 - i) * 0.043
      body(c, p, v.x - scroll, v.y, v.frame, v.dir, t)
    }
    for (let i = 0; i < 5; i++) {
      c.globalAlpha = 0.6 - i * 0.084
      c.strokeStyle = col
      c.lineWidth = i === 0 ? 2.2 : 1
      c.beginPath()
      for (let j = 0; j < trail.length - i; j++) {
        const at = trail[j]
        const y = at.y - 6 - i * 7 + Math.sin((t - j) * 0.21 + 3 * i) * 1.6
        if (!j) c.moveTo(at.x - scroll, y)
        else c.lineTo(at.x - scroll, y)
      }
      c.stroke()
    }
    c.restore()
  }
  function paint(c: Ctx, p: Runner, x: number, y: number, scroll: number, t: number, answer?: number) {
    c.save()
    const col = trim[p.id]
    if (p.ledge) {
      c.fillStyle = '#0a031ae0'
      c.beginPath()
      c.ellipse(x, y, 18, 2, 0, 0, Math.PI * 2)
      c.fill()
      if (answer === undefined) box(c, col, x - 10, y, 21, 1)
    }
    jet(c, p, scroll, t)
    if (p.flash && !reduce && p.flash % 8 < 3) c.globalAlpha = 0.66
    if (!p.arrival) {
      const lamp = c.createRadialGradient(x, y - 31, 0, x, y - 31, 43)
      lamp.addColorStop(0, '#090815ad')
      lamp.addColorStop(1, '#0b041300')
      c.fillStyle = lamp
      c.fillRect(x - 43, y - 74, 86, 86)
    }
    c.shadowColor = dark
    c.shadowOffsetY = 1
    c.shadowBlur = reduce ? 0 : 1.55
    let frame = answer === undefined ? clip(p) : start.answer + clamp(answer, 0, 11)
    if (frame === start.answer) frame = start.rest + (Math.floor((t + 17 * p.id) / 22) % 4)
    else if (answer !== undefined && answer > 11) frame = start.reply + (Math.floor((answer - 12) * 0.71) % 4)
    if (p.line) {
      const hand = linePose(p)
      c.translate(hand.x + x - p.x, hand.y)
      c.rotate(hand.tilt)
      body(c, p, -9 * p.face, 60.5, frame, p.face, t)
      box(c, dark, -6, -2, 12, 4)
      box(c, col, -6, -2, 12, 1)
      box(c, '#fffada', -6, -1, 2, 2)
      box(c, '#fffada', 4, -1, 2, 2)
    } else if (p.stun) art.sprite(c, p.id, 'hurt', t, x, y, 0.714, p.face)
    else body(c, p, x, y, frame, p.face, t)
    c.restore()
  }
  return { paint }
}
