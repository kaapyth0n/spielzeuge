import { disk, line, panel, poly, halo, mod, playerColors, type Ctx } from './race-art'
import type { Driver, Race } from './races'
import { goldStart, goldEnd } from './relay-race-pulse'
import { tapeIcon } from './relay-race-hud'
const ink = '#170f2b',
  rose = '#ff3869',
  cream = '#ffefbd',
  amber = '#ffba47',
  teal = '#4fffe5'
const text = (c: Ctx, x: number, y: number, n: number) => {
  c.fillStyle = cream
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = n + 'px "Russo One",sans-serif'
  c.fillText('07', x, y)
}
// Final repeater is part of the track. Each transponder lights an input
// on the gantry. The frequency goes live only if the tape beat Train 07.
function repeater(c: Ctx, r: Race, x: number, y: number, scale: number, span = 0) {
  const q = r.relay!
  const won = q.outcome === 'won'
  const color = won ? teal : q.outcome ? rose : amber
  const age = r.t - (q.end?.at ?? r.t)
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const tick = reduced ? 0 : r.t * 0.16
  const rail = span ? span / scale : 68
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.scale(scale, scale)
  for (const d of [-1, 1]) {
    const b = d * rail
    panel(c, b - 6, -30, 12, span ? 61 : 102, ink)
    panel(c, b - 4, -28, 8, 56, '#443562')
    for (let i = 0; i < 6; i++) line(c, ink, 2, b - 4, i * 9 - 25, b + 5, i * 9 - 18)
    panel(c, b - 6 * d - 1, -30, 2, 57, color)
    panel(c, b - 3, -36, 6, 6, color)
    halo(c, b, -33, 14, color + '96')
    line(c, ink, 5, d * 52, -12, b, -12, b, 20, d * 52, 12)
    line(c, '#62496e', 2, d * 52, 10, b, 16)
    if (span) {
      for (let j = 0; j < 13; j++) {
        const w = 2 + 5 * Math.sin(1.7 * j + tick)
        panel(c, b + w, 38 + j * 4, 11 - j * 0.65, 2, color + '80')
      }
    }
  }
  panel(c, -rail, -4, rail * 2, 8, ink)
  panel(c, -rail, -2, rail * 2, 2, color)
  panel(c, -63, -23, 126, 49, ink)
  panel(c, -62, -21, 124, 3, color)
  panel(c, -60, 18, 120, 1, '#855785')
  panel(c, -59, -16, 118, 32, '#221635')
  const call = won ? cream : q.outcome ? rose : '#9b8098'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = call
  c.font = '23px "Russo One",sans-serif'
  c.fillText(q.outcome && !won ? '07' : '89.9', 0, 1)
  for (let j = 0; j < 5; j++) {
    const length = won ? 5 + Math.round(9 * Math.abs(Math.sin(j * 0.73 + tick))) : 2
    for (const d of [-1, 1]) {
      panel(c, d * (36 + j * 5) - 1, -length, 3, length * 2, color)
      if (length > 8) panel(c, d * (36 + j * 5) - 1, -length, 3, 2, cream)
    }
  }
  for (const [j, s] of q.crew.entries()) {
    const k = (j - (q.crew.length - 1) * 0.5) * 26
    panel(c, k - 11, 20, 22, 4, s.docked && s.driven > 160 ? playerColors[j] : '#573656')
  }
  if (won && !reduced) {
    for (let i = 0; i < 18; i++) {
      const a = i % 2 === 0 ? 1 : -1
      const u = mod(age + i * 31, 66) / 66
      const h = -22 + 48 * u * u - (17 + (i % 8) * 8) * u
      const z = rail * a - a * u * (12 + (i % 5) * 11)
      panel(c, z, h, 3, 3, i % 4 === 0 ? cream : playerColors[i % q.crew.length])
    }
  }
  c.restore()
}

// A train on a more distant viaduct. The nose, like the HUD marker,
// follows actual track distance so a pass in either direction is visible.
export function express(c: Ctx, r: Race, p: Driver, road: number, scale: number) {
  const q = r.relay!
  const x = 127 + (q.express - p.s) * 1.38,
    y = road - scale * 63
  c.save()
  c.translate(0, y)
  c.globalAlpha = 0.78
  panel(c, -2, 0, 644, 6, ink)
  panel(c, -2, 0, 644, 1, '#da648a')
  for (let i = -mod(p.s * 1.38, 154); i < 650; i += 154) {
    panel(c, i, 6, 10, 150, ink)
    line(c, ink, 4, i - 27, 5, i + 5, 28, i + 34, 4)
    line(c, '#d14570', 1, i + 5, 15, i + 5, 150)
    panel(c, i - 9, 6, 24, 2, '#962f57')
  }
  if (x > 0 && x < 640 + scale * 540) {
    c.globalAlpha = 0.95
    c.translate(x, 0)
    c.scale(scale, scale)
    for (let i = 0; i < 5; i++) {
      const left = -96 * (i + 1)
      panel(c, left, -19, 94, 15, ink)
      panel(c, left + 4, -23, 76, 6, '#492042')
      for (let f = 0; f < 3; f++) panel(c, left + 9 + f * 17, -24, 14, 2, '#b03b61')
      panel(c, left, -20, 90, 3, q.trainBrake ? teal : rose)
      panel(c, left, -8, 92, 3, '#ec3b55')
      panel(c, left, -3, 94, 2, '#fb9145')
      for (let j = 0; j < 9; j++) {
        const a = left + 4 + j * 9
        if (j >= 6 && !i) continue
        panel(c, a, -15, 6, 5, j % 3 === i % 3 ? '#a9536e' : cream)
        panel(c, a + 1, -13, 4, 3, j % 3 === i % 3 ? '#632451' : '#fe8c63')
        if (j % 4 === 0) panel(c, a - 1, -9, 8, 2, ink)
      }
      for (const j of [9, 74]) disk(c, left + j, -3, 3, ink)
      if (!i) {
        poly(c, '#972343', -32, -22, -9, -18, 0, -8, 0, -4, -34, -4)
        poly(c, ink, -29, -17, -12, -17, -4, -9, -29, -9)
        panel(c, -4, -8, 6, 3, cream)
        text(c, -21, -12.5, 9)
        halo(c, 0, -7, 15, '#ffb853')
        line(c, '#ffd397bc', 1, 0, -7, 42, -7)
      }
    }
    const hot = q.jam || q.trainBoost
    panel(c, -68, -29, 18, 6, ink)
    if (hot) {
      halo(c, -59, -28, 28, '#ff2a5999')
      for (let i = 0; i < 3; i++) {
        c.beginPath()
        c.arc(-59, -28, 6 + mod(r.t * 0.4 + i * 8, 24), Math.PI * 1.15, Math.PI * 1.85)
        c.strokeStyle = rose
        c.stroke()
      }
    }
  }
  c.restore()
  const amph = 127 + (r.finish + 140 - p.s) * 3.25
  if (amph < 810 && amph > -125) repeater(c, r, amph, road - 47 * scale, scale)
}
type At = (s: number) => number
export function waterfront(c: Ctx, r: Race, p: Driver, half: number, xAt: At, yAt: At) {
  const q = r.relay!
  const width = Math.min(11, half * 0.078)
  const rail = (s: number) => xAt(s) + half + width + 11
  c.save()
  for (let i = 0; i < 34; i++) {
    const s = p.s - 55 + i * 6 - mod(p.s, 6)
    const x = rail(s),
      y = yAt(s)
    const a = rail(s + 6),
      b = yAt(s + 6)
    line(c, ink, width * 1.9, x, y + 1, a, b - 1)
    for (const d of [-1, 1]) {
      const u = d * width * 0.64
      line(c, d < 0 ? '#ab556d' : '#673577', 2, x + u, y + 0.5, a + u, b - 0.5)
    }
    line(c, '#974365', 1, x - width, y, x + width, y)
  }
  for (let i = 0; i < 6; i++) {
    const s = q.express - i * 18 - 9
    const y = yAt(s)
    if (y < -30 || y > 390) continue
    c.save()
    c.translate(rail(s), y)
    c.rotate(Math.atan2(rail(s + 8) - rail(s - 8), 38.08))
    const z = width
    panel(c, -z, -21, z * 2, 42, ink)
    panel(c, -z + 2, -19, z * 2 - 4, 38, '#8e3454')
    panel(c, -z + 3, -17, z * 2 - 6, 32, '#38143b')
    for (let j = 0; j < 4; j++) panel(c, -z + 4, 3 + j * 3, z * 2 - 8, 1, '#b17791')
    for (const d of [-1, 1]) {
      panel(c, z * d - 1, -19, 2, 39, q.trainBrake ? teal : rose)
      for (let j = 0; j < 5; j++) panel(c, z * d - 1, -17 + j * 7, 2, 4, cream)
    }
    if (!i) {
      text(c, 0, -7, Math.min(11, 1.3 * z))
      panel(c, -z, -20, z * 2, 3, '#fff7c0')
      halo(c, 0, -20, 16, '#ffb649b3')
    }
    c.restore()
  }
  c.restore()
  const gantry = r.finish + 96
  if (yAt(gantry) > -45 && yAt(gantry) < 409)
    repeater(c, r, xAt(gantry), yAt(gantry), Math.min(1.24, half / 90), half + 4)
}

type Pos = { x: number; y: number; k: number }
export function tapeFlight(c: Ctx, r: Race, locate: (p: Driver) => Pos, loose: (s: number, x: number) => Pos) {
  const q = r.relay!
  const owner = r.cars[q.owner]
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const w = q.wave
  const age = r.t - (w?.at || 0)
  const ready = w && age >= goldStart
  const receiver = q.link >= 0 ? r.cars[q.link] : w ? r.cars[w.from] : null
  const shot = q.shot
  const here = locate(owner)
  let cargo = q.free ? loose(q.free.s, q.free.x) : here
  const reel = q.free || q.crack ? rose : q.guard >= 0 ? teal : amber
  c.save()
  const pulse = q.flash
  if (pulse) {
    const charged = pulse.mode === 'boost' || pulse.mode === 'triple'
    const hue = charged ? amber : teal
    const f = (r.t - pulse.at) / 52
    for (const pilot of r.cars) {
      if (!(pulse.team & (1 << pilot.id))) continue
      const u = locate(pilot)
      if (!u.k) continue
      c.save()
      c.translate(u.x, u.y)
      c.scale(u.k, u.k)
      if (r.mode === 'side') c.translate(30, 3)
      else if (r.mode === 'top') c.translate(0, -14)
      else c.translate(0, 16)
      c.globalAlpha = 1 - f
      if (!reduced && charged) {
        for (let i = 0; i < 7; i++) {
          const radial = (i % 2 === 0 ? -1 : 1) * (11 + ((i * 7) % 16))
          const accel = (7 * i + f * 113) % 68
          const x = r.mode === 'side' ? -27 - accel : radial
          const y = r.mode === 'side' ? radial : 26 + accel
          line(c, i % 2 ? cream : hue, 1.4, x, y, x - (r.mode === 'side' ? 19 : 0), y + (r.mode === 'side' ? 0 : 19))
        }
      }
      for (const sign of [-1, 1]) {
        const side = r.mode === 'side'
        const x = sign * ((side ? 48 : 25) + (reduced ? 0 : f * 10))
        line(c, hue, 2, x, -7, x + sign * 5, 0, x, 7)
      }
      c.restore()
    }
  }
  if (receiver || shot) {
    const from = shot?.origin ? loose(shot.origin.s, shot.origin.x) : shot ? locate(r.cars[shot.from]) : here
    const to = receiver ? locate(receiver) : here
    if (from.k > 0 && to.k > 0) {
      const midpoint = (from.x + to.x) / 2
      const lift = Math.min(41, Math.abs(from.x - to.x) * 0.18 + 13)
      const cy = Math.min(from.y, to.y) - lift
      const at = (u: number) => ({
        x: from.x + (to.x - from.x) * u,
        y: (1 - u) ** 2 * from.y + 2 * u * (1 - u) * cy + u * u * to.y,
        k: from.k + (to.k - from.k) * u,
      })
      c.beginPath()
      c.moveTo(from.x, from.y)
      c.quadraticCurveTo(midpoint, cy, to.x, to.y)
      c.strokeStyle = receiver ? (ready ? '#ffcd56e9' : '#92ffec80') : '#ffc25773'
      c.lineWidth = 2
      c.stroke()
      const a = shot ? Math.min(1, (r.t - shot.at) / 25) : w ? age / goldEnd : reduced ? 0.53 : mod(r.t / 32, 1)
      if (shot) cargo = at(a)
      for (let j = 0; j < 5; j++) {
        const v = a - j * 0.053
        if (v <= 0) continue
        const dot = at(v)
        disk(c, dot.x, dot.y, 2.4 - j * 0.32, receiver ? (ready ? amber : teal) : cream)
      }
    }
  }
  if (cargo.k > 0) {
    const { x, y, k } = cargo
    const yo = y + (reduced ? 0 : Math.sin(r.t * 0.12) * 2)
    if (w && age > 17) {
      const theta = -Math.PI * 0.5
      c.beginPath()
      c.arc(x, yo, 17 * k, theta, theta + (Math.PI * 2 * age) / goldEnd)
      c.strokeStyle = ready ? amber : teal
      c.lineWidth = 2
      c.stroke()
      if (w.fed) disk(c, x + 17 * k, yo, 3.8 * k, cream)
    }
    halo(c, x, yo, 20 * k, reel + '7f')
    if (q.free) {
      for (const d of [-1, 1]) {
        line(c, ink, 4, x + d * 9 * k, yo, x + d * 18 * k, yo - 9 * k)
        line(c, teal, 2, x + d * 12 * k, yo - 9 * k, x + d * 24 * k, yo - 9 * k)
        line(c, teal, 1, x + d * 18 * k, yo - 6 * k, x + d * 19 * k, yo + 5 * k)
      }
      poly(c, cream, x - 6 * k, yo - 21 * k, x + 6 * k, yo - 21 * k, x, yo - 14 * k)
    } else {
      for (const d of [-1, 1]) {
        const u = x + d * 14 * k
        if (q.guard >= 0 || q.jam)
          line(
            c,
            q.jam ? rose : teal,
            1.7,
            u,
            yo - 8 * k,
            u + d * 4 * k,
            yo - 4 * k,
            u + d * 4 * k,
            yo + 5 * k,
            u,
            yo + 8 * k
          )
      }
    }
    tapeIcon(c, x, yo, r.t, k, reel)
  }
  c.restore()
}
