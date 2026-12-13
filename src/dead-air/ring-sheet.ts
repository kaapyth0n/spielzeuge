import { type Ctx } from './street-art'
import type { Fighter } from './street-fight'

// A single, optional sheet for machines without WebGL. Each pose has a
// fixed anchor at the moving root, so both renderers share the same flight.
export const cell = { width: 158, height: 184, x: 79, y: 123, scale: 1.04, columns: 12 }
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

export function finishSheet() {
  let img: HTMLImageElement | undefined
  return {
    load() {
      if (img || typeof Image === 'undefined') return
      img = new Image()
      img.decoding = 'async'
      img.src = '/dead-air/actors/ring.webp?cast=12'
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
      c.scale(f.dir * size, size)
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
      c.restore()
      return true
    },
  }
}
