import { type Ctx } from './street-art'
import type { Fighter } from './street-fight'

// A single, optional sheet for machines without WebGL. Each pose has a
// fixed anchor at the moving root, so both renderers share the same flight.
export const cell = { width: 158, height: 184, x: 79, y: 123, scale: 1.04, columns: 18 }
export const sequence = {
  stagger: [0, 0.34],
  sweep: [0, 0.33, 0.54],
  launch: [0, 0.28, 0.54],
  fall: [0.69, 0.87],
  throw: [0, 0.23, 0.43, 0.57, 0.69, 0.79, 0.87, 0.96],
  rest: [0, 5, 16],
  stand: [15, 27, 37],
  win: [0, 17, 27, 40, 58, 77],
  toss: [-5, 0, 4, 8, 11, 15, 18, 22],
  upper: [0, 4, 10],
  low: [0, 4, 10],
  held: [0, 3, 6, 8, 11, 14, 16],
  offer: [4, 9, 15, 21, 28, 34, 41, 49, 56, 66, 79, 98],
  turn: [4, 13, 19],
}
type Clip = keyof typeof sequence
export const poses = (Object.keys(sequence) as Clip[]).flatMap((name) => sequence[name].map((at) => ({ name, at })))
function index(name: Clip, at: number) {
  let nearest = 0,
    best = Infinity
  for (let i = 0; i < poses.length; i++) {
    const pose = poses[i]
    if (pose.name !== name) continue
    const diff = Math.abs(at - pose.at)
    if (diff < best) {
      best = diff
      nearest = i
    }
  }
  return nearest
}

function frame(f: Fighter, remaining: number) {
  if (f.graceBeat) {
    const roll = f.id === 5 && f.fall?.direction === f.graceSide && f.graceBeat < 23
    return index(roll ? 'turn' : 'offer', f.graceBeat)
  }
  if (f.grabbed) return index('held', f.grabbed.age)
  if (f.hp) {
    const s = f.swing
    if (s) {
      const at = s.tick - s.wind
      if (f.skill === 'throw' && at >= -5 && at < 25 && (at <= 0 || s.landed)) return index('toss', at)
      if (f.skill === 'uppercut' && at >= 0 && at < 16) return index('upper', at)
      if (f.skill === 'sweep' && at >= 0 && at < 16) return index('low', at)
      return -1
    }
    return index('win', 82 - remaining)
  }
  if (f.stand > 4) return index('stand', f.stand)
  const { kind, duration } = f.fall ?? { kind: 'stagger', duration: 18 }
  const age = f.death - duration
  if (age >= 0) return index('rest', age)
  const t = f.death / duration
  if (kind === 'throw') return index('throw', t)
  if (t > 0.62) return index('fall', t)
  if (kind === 'launch' || kind === 'knockback') return index('launch', t)
  return index(kind === 'sweep' ? 'sweep' : 'stagger', t)
}

// Keep the little tape attached to the baked wrist even on machines that
// cannot open a WebGL context. Transfer to the receiving hand at frame 48.
function label(c: Ctx, f: Fighter, t: number) {
  const giving = f.id === 5
  if (t <= 14 || giving !== t < 48) return
  const lift = Math.max(0, Math.min(1, (t - 18) / 20))
  const take = Math.max(0, Math.min(1, (t - 49) / 7))
  const cradle = Math.max(0, Math.min(1, (t - 56) / 21))
  const x = giving ? 12 + 17 * lift : 35 - 11 * take - 8 * cradle,
    y = giving ? 20 + 11 * lift : 38 + 9 * take + 3 * cradle
  c.save()
  c.translate(x, -y)
  c.rotate(giving ? 0.17 : -0.13)
  if (t > 35 && t < 52) {
    c.fillStyle = '#ffbe4838'
    c.beginPath()
    c.arc(0, 0, 9, 0, Math.PI * 2)
    c.fill()
  }
  c.fillStyle = '#ffd064'
  c.fillRect(-5, -3, 10, 6)
  c.fillStyle = '#2e1728'
  c.fillRect(-4, -2, 8, 3)
  c.fillStyle = '#e3fff8'
  c.fillRect(-3, -1, 2, 1.5)
  c.fillRect(1, -1, 2, 1.5)
  c.restore()
}

export function finishSheet() {
  let img: HTMLImageElement | undefined
  return {
    load() {
      if (img || typeof Image === 'undefined') return
      img = new Image()
      img.decoding = 'async'
      img.src = '/dead-air/actors/ring.webp?cast=16'
    },
    draw(c: Ctx, f: Fighter, unit: number, remaining: number) {
      const { x, y, width, height, columns, scale } = cell
      if (!img?.complete || img.naturalWidth !== width * columns) return false
      const current = frame(f, remaining)
      if (current < 0) return false
      const tile = f.id * poses.length + current
      const size = (unit * (f.id === 5 ? 1.23 : 1)) / scale
      c.save()
      c.imageSmoothingEnabled = true
      c.translate(f.x, f.y)
      const side = f.graceBeat === 0 && f.id === 5 && f.fall ? -f.fall.direction : f.dir
      c.scale(side * size, size)
      if (!f.z) {
        c.save()
        c.scale(1, -0.28)
        c.globalAlpha = 0.16
        c.drawImage(
          img,
          (tile % columns) * width,
          Math.floor(tile / columns) * height,
          width,
          height,
          -x,
          -y,
          width,
          height
        )
        c.restore()
      }
      c.drawImage(
        img,
        (tile % columns) * width,
        Math.floor(tile / columns) * height,
        width,
        height,
        -x,
        -y - f.z / size,
        width,
        height
      )
      if (f.graceBeat) label(c, f, f.graceBeat)
      c.restore()
      return true
    },
  }
}
