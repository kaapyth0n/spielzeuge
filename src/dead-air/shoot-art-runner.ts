import { A } from './engine'
import { box, path, text, white, dark, gold, type Ctx } from './street-art'
import { frameIndex } from './actors-atlas'
import type { atlas } from './street-sprites'
import type { Pilot } from './shoot-escort'
import { glow, line, oval, plate } from './shoot-art-light'

// Each source is the reusable sheet window for exactly one cast member.
// A one-pixel reflected rim keeps the original cel ink visible against both
// the sunset and the storm. Never read or edit the source sheet in place.
const suits = new WeakMap<HTMLCanvasElement, Map<number, HTMLCanvasElement>>()
function rim(frame: HTMLCanvasElement, n: number, tint: string) {
  let bank = suits.get(frame)
  if (!bank) {
    bank = new Map()
    suits.set(frame, bank)
  }
  let sprite = bank.get(n)
  if (!sprite) {
    // Keep the detail of the packaged 336px pose in the close-up and
    // the 2x playfield. A missing sheet still has its 1x ink fallback.
    const scale = frame.width >= 256 ? 2 : 1
    const w = 128 * scale,
      h = 84 * scale
    // Do the rim and cel boost on the GPU. Reading the atlas back on a
    // newly visited pose used to stall the first steps on a phone.
    const film = plate(w, h, (c) => {
      c.beginPath()
      c.rect(21 * scale, 2 * scale, 75 * scale, 78 * scale)
      c.clip()
      c.drawImage(frame, 0, 0, w, h)
    })
    function reflection(color: string, x: number, y: number) {
      return plate(w, h, (c) => {
        c.drawImage(film, 0, 0)
        c.globalCompositeOperation = 'source-in'
        box(c, color, 0, 0, w, h)
        c.globalCompositeOperation = 'destination-out'
        c.drawImage(film, x, y)
      })
    }
    const key = reflection('#ffcf89', -1, 1)
    const rim = reflection(tint, 1, -1)
    sprite = plate(w, h, (c) => {
      c.drawImage(film, -1, 0)
      c.drawImage(film, 1, 0)
      c.drawImage(film, 0, -1)
      c.drawImage(film, 0, 1)
      c.globalCompositeOperation = 'source-in'
      box(c, '#090723', 0, 0, w, h)
      c.globalCompositeOperation = 'source-over'
      c.drawImage(film, 0, 0)
      c.globalCompositeOperation = 'lighter'
      c.globalAlpha = 0.16
      c.drawImage(film, 0, 0)
      c.globalCompositeOperation = 'source-over'
      c.globalAlpha = 0.47
      c.drawImage(key, 0, 0)
      c.globalAlpha = 0.29
      c.drawImage(rim, 0, 0)
    })
    bank.set(n, sprite)
  }
  return sprite
}
function emitter(c: Ctx, id: number, col: string, flash: boolean, charge: number, ready: boolean, t: number) {
  const kick = flash ? -2 : 0
  c.translate(kick, 0)
  const long = id === 1 ? 3 : id === 2 ? 2 : 0
  const end = 23 + long
  const hot = ready ? gold : col
  path(c, dark, -2, -3, 3, -6, 9, -6, 10, -4, end - 4, -4, end - 1, -3, end + 1, 2, 16, 5, 12, 4, 8, 7, 5, 4, 0, 3)
  path(c, '#696598', -1, -3, 4, -5, 9, -5, 14, -3, end, -3, end, 1, 7, 2, 4, 0, -1, 0)
  // Exposed enamel on the upper surface, shadow cast over the glove.
  path(c, '#303353', -3, -3, 4, -4, 8, -2, 7, 5, 1, 7, 3, 1, -3, 0)
  box(c, col, 1, -3, 3, 1)
  box(c, '#deddf2', 4, -5, 5, 1)
  box(c, '#e8c99d', 9, -4, 9, 1)
  box(c, '#211b45', 5, -3, 16, 4)
  box(c, hot, 7, -2, end - 9, 1)
  if (id === 1) {
    box(c, dark, 7, -7, 7, 16)
    box(c, '#855062', 8, -6, 5, 13)
    for (let i = 0; i < 4; i++) box(c, hot, 8, -5 + i * 3, 4, 1)
    box(c, '#ffb178', 7, -7, 5, 1)
  }
  if (id === 2) {
    path(c, dark, 0, -6, 11, -8, 17, -4, 11, -4)
    line(c, col, 1, 2, -6, 11, -7)
  }
  box(c, dark, end - 4, -5, 4, 9)
  box(c, '#c18691', end - 4, -4, 2, 7)
  box(c, hot, end - 2, -3, 1, 5)
  box(c, white, end, -2, 1, 3)
  box(c, col, 0, -3, 4, 2)
  path(c, '#18112d', -1, 2, 4, 1, 7, 2, 5, 5, 1, 5)
  box(c, id === 1 ? '#bd794f' : '#e69a81', 0, 2, 4, 2)
  box(c, '#ffd9ad', 0, 2, 1, 1)
  if (charge > 6) {
    const r = 2 + Math.floor(charge / 7)
    glow(c, end + 2, -1, r * 3.1, r * 2.7, hot)
    for (let i = 0; i < 3; i++) {
      const a = t * 0.133 + 2.094 * i
      const x = end + 1 + (r + 1) * Math.cos(a),
        y = -1 + (r + 1) * Math.sin(a)
      box(c, hot, x, y, 2, 2)
    }
    oval(c, white, end + 2, -1, r * 0.61, r * 0.59)
    if (ready) text(c, 'A', end + 1, -16, gold, 15)
  }
  if (flash) {
    glow(c, end, 0, 19, 13, col, 0.8)
    path(
      c,
      col,
      end,
      -2,
      end + 3,
      -8,
      end + 5,
      -3,
      end + 17,
      -6,
      end + 10,
      -1,
      end + 20,
      0,
      end + 6,
      2,
      end + 8,
      5,
      end + 1,
      2
    )
    path(c, white, end, -2, end + 5, -4, end + 4, -2, end + 12, -1, end + 3, 1, end, 1)
  }
}
// Aim during the release by averaging the newest spread. Never lock the
// artwork to a target that the simulation has already removed.
export function bearing(rays: { owner: number; dx: number; dy: number; x: number }[], p: Pilot, seat: number) {
  if (p.cd < 1) return 0
  let count = 0,
    x = -1,
    dy = 0,
    dx = 0
  for (let j = rays.length - 1; j >= 0; j--) {
    const r = rays[j]
    if (r.owner !== seat) continue
    if (!count) x = r.x
    if (r.x - x > 5 || r.x - p.x > 124) break
    count++
    dy += r.dy
    dx += r.dx
  }
  return count ? Math.max(-0.58, Math.min(0.58, Math.atan2(dy, dx))) * Math.min(1, p.cd * 0.26) : 0
}
export function runner(
  c: Ctx,
  p: Pilot,
  id: number,
  col: string,
  pose: ReturnType<typeof atlas>,
  tick: number,
  onDeck: boolean,
  focusTime: number,
  reduced: boolean,
  angle = 0
) {
  const x = Math.round(p.x),
    y = Math.round(p.y)
  const stance = p.duck ? 'duck' : !onDeck && y < 257 ? (p.dy < 0 ? 'aimRise' : 'aimFall') : 'aim'
  const grounded = stance === 'aim' || p.duck
  const frame = pose(id, stance, tick)
  const t = reduced ? 0 : tick
  c.save()
  c.translate(x, y)
  if (grounded) {
    oval(c, '#080620bc', 0, 24, 20, 2)
    box(c, col + '8b', -16, 23, 27, 1)
    for (let j = 0; j < 4; j++) {
      const life = ((t + j * 4) % 18) / 18
      box(c, (j % 2 ? col : '#ffcb93') + '88', -12 - 29 * life, 22 - Math.sin(life * 3.14) * (j + 1), 2 + j, 1)
    }
  }
  // The headband and brake ribbon trail the shoulder instead of the hand.
  const recoil = p.prev & A && p.cd >= 6
  const lift = stance === 'aim' ? Math.round(1.14 * Math.sin(t * 0.392699 - 1.6)) : 0
  const yy = (p.duck ? -10 : stance === 'aimFall' ? -23 : -27) + lift - (id === 1 ? 2 : 0)
  const wave = Math.round(3 * Math.sin(t * 0.23))
  const ox = id === 1 ? -5 : -1
  const scarf = id === 0 ? '#ed315f' : id === 1 ? '#e7873a' : '#aa63ec'
  path(
    c,
    dark,
    ox + 6,
    yy - 3,
    -9,
    yy - 4,
    -20,
    yy - 2 + wave,
    -34,
    yy - 6 - wave,
    -25,
    yy,
    -37,
    yy + 3,
    -21,
    yy + 3 + wave,
    -7,
    yy + 2,
    ox + 5,
    yy + 4
  )
  path(
    c,
    scarf,
    ox,
    yy - 2,
    -12,
    yy - 3,
    -20,
    yy - 1 + wave,
    -30,
    yy - 4 - wave,
    -23,
    yy + 1,
    -30,
    yy + 2,
    -19,
    yy + 2 + wave,
    -7,
    yy + 1,
    ox + 5,
    yy + 3
  )
  line(c, col, 1, -10, yy - 2, -20, yy + wave)
  // A secondary ribbon has a shorter lag and a stitched hem.
  path(c, scarf, ox, yy - 2, -12, yy - 2, -23, yy + 7 + wave, -28, yy + 7 + wave, -17, yy + 6, -9, yy, ox + 6, yy + 1)
  box(c, col, -24, yy + 6 + wave, 3, 1)
  c.drawImage(rim(frame, frameIndex(stance, tick), col), -58, -54, 128, 84)
  c.translate(p.duck ? 19 : 16, (p.duck ? 1 : stance === 'aimFall' ? -11 : -15) + lift - (id === 1 ? 1 : 0))
  c.rotate(angle)
  if (recoil && !reduced) {
    glow(c, -5, 0, 17, 14, col, 0.22)
    box(c, '#fff2c2', -3, -9, 2, 1)
  }
  emitter(c, id, col, !!recoil, p.focus, p.focus === focusTime, t)
  c.restore()
}
