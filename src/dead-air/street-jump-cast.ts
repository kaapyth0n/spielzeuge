import type { Runner } from './street-jump'
import { box, clamp, gold, dark, text, type Painter, type Ctx } from './street-art'
import { trim } from './street-sprites'
import { pilotTag } from './roof-pilot'

// Orthographic side view, two texels per logical pixel at 640×360. The
// runner's origin is the centre of their footprint, including in the air.
export const cell = { width: 144, height: 160, x: 68, y: 148, columns: 20, density: 69 }
// Logical pixels from the foot anchor to the centre of the closed fist.
// These coordinates are also checked offline against every skinned pose.
export const grip = { x: 9, y: -60.5 }
export function strap(p: Runner) {
  return p.zip ? Math.min(7, p.zip.ticks * 2) : 0
}
export const moves = {
  sprint: 24,
  vault: 14,
  sling: 9,
  thrust: 4,
  land: 7,
  launch: 6,
  answer: 12,
  rest: 4,
  reply: 4,
  roll: 21,
  touch: 11,
  dive: 5,
  recoil: 6,
  brake: 5,
}
export type Move = keyof typeof moves
export const frames = (Object.keys(moves) as Move[]).flatMap((name) =>
  Array.from({ length: moves[name] }, (_, at) => ({ name, at }))
)

// Space a group in the lens only. Update once per simulation tick so that
// a close pass cannot teleport the cable and runner when their order swaps.
// Applying the same translation to the trolley, shadows, labels and trail
// keeps those layers together, even at a lower display rate.
export function spaceCrew(crew: Runner[]) {
  if (crew.length < 2) return
  for (const p of crew) {
    const g = p.gear
    let goal = 0
    if (!p.arrival && !p.rescue)
      for (const q of crew)
        if (q !== p && !q.arrival && !q.rescue) {
          const f = Math.max(0, 1 - Math.abs(q.x - p.x) / 29) * Math.max(0, 1 - Math.abs(q.y - p.y) / 43)
          goal += Math.sign(p.x - q.x || p.index - q.index) * 11 * f
        }
    g.offset = g.offset === undefined ? goal : g.offset + clamp(goal - g.offset, -2.4, 2.4)
    const head = g.trail[0]
    if (head) head.offset = g.offset
  }
}
export function lane(p: Runner, crew: Runner[]) {
  return crew.length > 1 ? p.gear.offset ?? 0 : 0
}
const start = Object.fromEntries(
  (Object.keys(moves) as Move[]).map((name) => [name, frames.findIndex((f) => f.name === name)])
) as Record<Move, number>

interface Trace {
  x: number
  y: number
  frame: number
  offset: number
  dir: number
}
export const gear = () => ({
  stride: 0,
  offset: undefined as number | undefined,
  touch: false,
  roll: 0,
  direction: 1,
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
  g.stride = 0.5
  g.touch = Math.abs(p.vx) > 0.25
  g.sink = g.press = clamp(Math.round(impact * 0.93), 4, 10)
  g.released = 0
}

// Count distance relative to the moving roof. The first ten samples after a
// running landing use the same foot positions as the supporting half-stride.
const cycle = 68
export function footfall(p: Runner, dx: number) {
  const g = p.gear
  if (p.rescue) {
    g.trail.length = 0
    g.sink = g.released = g.skid = g.roll = 0
    return
  }
  if (g.sink) g.sink--
  if (g.released) g.released--
  if (g.trick) g.trick--
  if (g.skid) g.skid--
  if (g.roll) g.roll--
  if (p.line || p.zip || p.ledge || p.dash || p.stun) g.roll = 0
  else if (!p.jumps && p.vy < -8) {
    g.roll = moves.roll
    g.direction = p.face
  }
  if (p.ledge && !p.dash) {
    if (!g.sink || g.sink + 1 !== g.press) g.stride = (g.stride + Math.min(7, Math.abs(dx)) / cycle) % 1
    if (p.vx * p.face < 0.25 || g.stride < 0.5 || g.stride > 0.92) g.touch = false
  } else {
    g.sink = 0
    g.touch = false
  }
  const trail = g.trail
  const reused = trail.length >= 10 ? trail.pop()! : { x: 0, y: 0, frame: 0, dir: 1, offset: 0 }
  reused.x = p.x
  reused.y = p.y
  reused.dir = g.roll ? g.direction : p.face
  reused.frame = clip(p)
  trail.unshift(reused)
}
export function linePose(p: Runner) {
  const { hook, span } = p.line!
  const a = Math.atan2(hook.x - p.x, p.y - 29 - hook.y)
  const reach = Math.min(33, span * 0.68)
  return { x: p.x + Math.sin(a) * reach, y: p.y - 29 - Math.cos(a) * reach, tilt: a - p.face * 0.27 }
}
function clip(p: Runner, reduce = false) {
  const g = p.gear
  if (p.zip) return start.sling + clamp(Math.round(5.5 + Math.sin(p.zip.ticks * 0.14) * 1.5), 0, 8)
  if (p.line) {
    const u = ((p.x - p.line.hook.x) * p.face) / p.line.span
    return start.sling + clamp(Math.round(4.5 + u * 5.5), 0, 8)
  }
  if (p.stun) return start.recoil + clamp(Math.floor((13 - p.stun) * 0.5), 0, moves.recoil - 1)
  if (p.dash) {
    if (!p.ledge) return start.dive + clamp(Math.floor((10 - p.dash) * 0.5), 0, moves.dive - 1)
    return start.thrust + (p.dash >= 10 ? 0 : p.dash >= 8 ? 1 : p.dash >= 3 ? 2 : 3)
  }
  if (g.roll && !reduce) return start.roll + moves.roll - g.roll
  if (g.released && !p.ledge) return start.launch + clamp(Math.floor((11 - g.released) * 0.58), 0, 5)
  if (!p.ledge) return start.vault + clamp(Math.round((p.vy + 8.2) * 0.74), 0, moves.vault - 1)
  if (g.skid) return start.brake + clamp(moves.brake - g.skid, 0, moves.brake - 1)
  if (g.touch) return start.touch + Math.round((g.stride - 0.5) * moves.sprint)
  if (g.sink) return start.land + clamp(Math.floor(7 - (g.sink * 7) / Math.max(1, g.press)), 0, 6)
  if (Math.abs(p.vx) > 0.12) return start.sprint + (Math.round(g.stride * moves.sprint) % moves.sprint)
  return start.answer
}

export function athletes(art: Painter, reduce: boolean) {
  const img = typeof Image === 'undefined' ? undefined : new Image()
  if (img) {
    img.decoding = 'async'
    img.src = '/dead-air/actors/highline.webp?cast=2'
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
    } else if (p.zip || p.line) {
      // The generic atlas has no overhead grip. Suspend its shoulders in
      // a visible harness instead of leaving a handle floating by the head.
      c.beginPath()
      c.moveTo(x - 5 * dir, y - 29)
      c.lineTo(x - 13 * dir, y - 51)
      c.lineTo(x + grip.x * dir, y + grip.y)
      c.lineTo(x + 14 * dir, y - 39)
      c.lineTo(x, y - 28)
      c.lineWidth = 3
      c.strokeStyle = dark
      c.stroke()
      c.lineWidth = 1
      c.strokeStyle = trim[p.id]
      c.stroke()
      art.sprite(c, p.id, 'fall', t, x, y, 0.6, dir)
    } else {
      const pose = p.stun
        ? 'hurt'
        : p.dash
        ? 'dash'
        : !p.ledge
        ? p.vy < 0
          ? 'rise'
          : 'fall'
        : Math.abs(p.vx) > 0.1
        ? 'run'
        : 'idle'
      art.sprite(c, p.id, pose, t, x, y, 0.714, dir)
    }
  }
  function jet(c: Ctx, p: Runner, scroll: number, t: number) {
    const { trail } = p.gear
    const boost = p.dash || p.rocket || p.zip
    if (reduce || (!boost && !p.draft) || !trail.length || p.rescue) return
    c.save()
    const col = p.gear.trick ? gold : trim[p.id]
    for (const i of !boost || p.zip ? [] : [8, 5, 3]) {
      const v = trail[i]
      if (!v) continue
      c.globalAlpha = (10 - i) * 0.043
      body(c, p, v.x + v.offset - scroll, v.y, v.frame, v.dir, t)
    }
    for (let i = 0; i < (boost ? 5 : 2); i++) {
      c.globalAlpha = 0.6 - i * 0.084
      c.strokeStyle = col
      c.lineWidth = i === 0 ? 2.2 : 1
      c.beginPath()
      for (let j = 0; j < trail.length - i; j++) {
        const at = trail[j]
        const y = at.y - 6 - i * 7 + Math.sin((t - j) * 0.21 + 3 * i) * 1.6
        if (!j) c.moveTo(at.x + at.offset - scroll, y)
        else c.lineTo(at.x + at.offset - scroll, y)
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
    if (!p.stun && p.flash && !reduce && p.flash % 8 < 3) c.globalAlpha = 0.74
    if (!p.arrival) {
      const lamp = c.createRadialGradient(x, y - 31, 0, x, y - 31, 43)
      lamp.addColorStop(0, p.stun ? '#090815ef' : '#090815ad')
      lamp.addColorStop(1, '#0b041300')
      c.fillStyle = lamp
      c.fillRect(x - 43, y - 74, 86, 86)
    }
    c.shadowColor = p.stun ? trim[p.id] : dark
    c.shadowOffsetY = 1
    c.shadowBlur = reduce ? 0 : 1.55
    let frame = answer === undefined ? clip(p, reduce) : start.answer + clamp(answer, 0, 11)
    if (frame === start.answer) frame = start.rest + (Math.floor((t + 17 * p.id) / 22) % 4)
    else if (answer !== undefined && answer > 11) frame = start.reply + (Math.floor((answer - 12) * 0.71) % 4)
    if (p.line) {
      const hand = linePose(p)
      c.translate(hand.x + x - p.x, hand.y)
      c.rotate(hand.tilt)
      body(c, p, -grip.x * p.face, -grip.y, frame, p.face, t)
      box(c, dark, -6, -2, 12, 4)
      box(c, col, -6, -2, 12, 1)
      box(c, '#fffada', -6, -1, 2, 2)
      box(c, '#fffada', 4, -1, 2, 2)
    } else body(c, p, x, y + strap(p), frame, p.gear.roll && !reduce ? p.gear.direction : p.face, t)
    c.restore()
  }
  return { paint, loading: () => img?.complete === false }
}

// Try all close positions first. The local pilot's outlined label needs
// another pair of columns when two teammates cross over the same wire.
const nearby = [[0, -20, 20]]
const online = [...nearby, [-40, 40, -60, 60]]

// Keep the three readouts together on a shared wire. A tiny label may
// follow an overlapping crew member to the other side of their silhouette.
export function readouts(c: Ctx, runners: Runner[], scroll: number, scores = runners, view?: number) {
  const party = runners.length > 1
  const labelWidth = view === undefined ? 9 : 10
  const placed: { x: number; y: number; w: number }[] = []
  const covers = (x: number, y: number, width: number, own?: Runner) =>
    runners.some(
      (q) =>
        q !== own &&
        !q.rescue &&
        Math.abs(q.x - scroll + lane(q, runners) - x) < width + 29 &&
        Math.abs(q.y - 31 - y) < 44
    ) || placed.some((q) => Math.abs(x - q.x) < width + q.w && Math.abs(y - q.y) < 19)
  for (const p of runners) {
    if (p.rescue || (p.arrival && !party)) continue
    const centre = clamp(p.x - scroll + lane(p, runners), 11, 629)
    const above = p.y - (p.distress ? 102 : 76)
    const below = Math.min(294, p.y + 14)
    let x = centre
    let y = above >= 51 ? above : below
    if (party) {
      // A runner crossing overhead can occupy the place where the lower
      // partner's badge would normally be drawn. Keep both silhouettes.
      // At the edge of the three-player HUD, the lower partner can also
      // block all rows below. Hold the badge beside the panel until clear.
      const corner = runners.length === 3 && !p.zip && above < 90 && centre >= 174 && centre < 215
      if (corner && !covers(218, 51, labelWidth)) {
        x = 218
        y = 51
      } else {
        search: for (const candidates of view === undefined ? nearby : online)
          for (const rise of [0, 20, 40])
            for (const row of [above - rise, below + rise])
              for (const dx of candidates) {
                const col = centre + dx
                const top = runners.length === 3 && (p.zip || col < 215) ? 90 : 51
                if (col < 11 || col > 629 || row < top || row > 294 || covers(col, row, labelWidth, p)) continue
                x = col
                y = row
                break search
              }
      }
      placed.push({ x, y, w: 10 })
      if (p.index === view) pilotTag(c, x, y, trim[p.id])
      text(c, 'P' + (p.index + 1), x, y, trim[p.id], 11)
    }
    if (p.arrival) continue
    box(c, dark, x - 8, y + 6, 16, 4)
    for (let j = 0; j < 2; j++) box(c, j < p.jumps ? trim[p.id] : '#574468', x - 7 + j * 8, y + 7, 6, 2)
  }
  // At the apex a score above the runner would be clamped onto their
  // face by the HUD. Leave the centre clear and look to either side.
  for (const p of runners) {
    const { trick, gain } = scores[p.index].gear
    if (!trick || p.distress || p.rescue) continue
    const centre = p.x - scroll + lane(p, runners)
    const base = Math.max(55, p.y - 83 - (49 - trick) * 0.22)
    for (let i = 0; i < 18; i++) {
      const x = centre + (i % 2 ? -56 : 56)
      const y = base + Math.floor(i / 2) * 19
      if (x < 20 || x > 620 || y > 294 || (runners.length === 3 && x < 219 && y < 90)) continue
      if (covers(x, y, 22)) continue
      placed.push({ x, y, w: 20 })
      text(c, '+' + gain, x, y, gold, 14)
      break
    }
  }
}
