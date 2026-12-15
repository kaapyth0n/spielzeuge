import { dist, sites } from './port'
import type { Port, Tide } from './tide'

export const clinicLimit = 18
export const rollingLimit = 22
export const mailStretch = 24
export const radioRange = 24
export const deliverySeconds = [51, 48, 38] as const
// Time perks are awarded at dispatch, rolling bonuses only after a hand-off.
const maximum = (job: number, moves = 2) => deliverySeconds[job] + 4 + 8 + 5 + 3 * moves

// Elapsed time counts live play only. Bonuses and penalties change the
// countdown, never a personal record. Legacy runs have no measured start.
export const emptyRun = (g?: Tide) => ({
  elapsed: g ? 0 : -1,
  progress: 0, // -1 missed, 0 pending, 1 prepared, 2 fulfilled
  streak: 0,
  cooldown: g?.cooldown ?? 0,
  stamina: g?.stamina ?? 100,
  exhaustion: g?.exhaustion ?? false,
  impact: g?.impact ?? 0,
})
export const emptyCourier = () => ({ best: [0, 0, 0], stars: 0, ...emptyRun() })
type Courier = ReturnType<typeof emptyCourier>
export type Handoff = { job: number; move: number; boost: boolean; reason?: 'foot' | 'impact' | 'slow'; until: number }
export type DeliveryResult = {
  job: number
  status: 'win' | 'timeout'
  elapsed: number
  best: boolean
  cell: boolean
  star: boolean
  first: boolean
  until: number
}

export function readCourier(raw: unknown, p: Port): Courier {
  const book = emptyCourier()
  const save = raw && typeof raw === 'object' ? (raw as Partial<Courier>) : {}
  if (Array.isArray(save.best)) {
    for (let i = 0; i < 3; i++) {
      const t = save.best[i]
      if (p.packages & (1 << i) && Number.isFinite(t) && t >= 0.01 && t <= maximum(i))
        book.best[i] = Math.round(t * 100) / 100
    }
  }
  if (typeof save.stars === 'number' && Number.isInteger(save.stars) && save.stars >= 0 && save.stars < 8)
    book.stars = save.stars & p.packages
  if (p.job < 0) return book
  const { elapsed, progress, cooldown, stamina, impact } = save
  if (
    typeof elapsed === 'number' &&
    elapsed >= 0 &&
    p.seconds > 0 &&
    elapsed + p.seconds <= maximum(p.job, p.moves) + 0.001
  )
    book.elapsed = elapsed
  if (typeof cooldown === 'number' && cooldown >= 0 && cooldown <= 10) book.cooldown = cooldown
  if (typeof impact === 'number' && impact >= 0 && impact <= 0.38) book.impact = impact
  if (typeof stamina === 'number' && stamina >= 0 && stamina <= 100) {
    book.stamina = stamina
    book.exhaustion = stamina < 26 && save.exhaustion === true
  }
  // A complete hand-off survives reload. A half-finished turbo line
  // cannot continue from a stationary bike. Require the right leg.
  if (
    progress === -1 ||
    progress === 0 ||
    (progress === 2 && p.moves === 2) ||
    (progress === 1 && (p.job === 2 || (p.job === 1 && p.moves === 1)))
  )
    book.progress = progress
  else if (p.moves) book.progress = -1
  // An old job can earn a new, fully witnessed objective even though
  // its unmeasured start (-1) still rules out a personal record.
  if ((p.moves === 2 && book.progress === 0) || (p.moves > 0 && book.elapsed < 0 && elapsed !== -1)) book.progress = -1
  if (p.job === 1 && book.progress > 0) book.streak = mailStretch
  return book
}

const speed = (g: Tide) => Math.round(g.speed * 3.6)
function inRelay(p: Port) {
  if (p.job !== 2 || p.below || p.room) return false
  if (p.courier.progress === 0 && p.moves < 2) return dist(p, sites[6]) <= radioRange
  if (p.courier.progress === 1 && p.moves === 2) return dist(p, sites[7]) <= radioRange
  return false
}
export function courierHint(g: Tide) {
  const p = g.p,
    c = p.courier
  const ready = c.progress === 1 || (p.job === 0 && p.moves === 1 && speed(g) <= clinicLimit)
  const phase = c.progress < 0 ? 'missed' : c.progress === 2 ? 'done' : ready ? 'ready' : 'pending'
  return { phase, step: p.moves, meters: Math.floor(c.streak), pulse: inRelay(p) } as const
}

export function relayPulse(g: Tide) {
  if (g.p.job < 0) return
  g.p.courier.cooldown = g.cooldown
  if (inRelay(g.p)) g.p.courier.progress++
}

// Only a collision on the clinic leg damages the cells. A warning from
// an earlier leg can still be on screen while the camera turns.
export function parcelImpact(p: Port) {
  if (p.job === 0 && p.moves === 1) p.courier.progress = -1
}

function onRoad(g: Tide, dt: number, gas: number, launched: boolean) {
  const p = g.p,
    c = p.courier
  if (c.elapsed >= 0) c.elapsed += dt
  c.cooldown = g.cooldown
  c.stamina = g.stamina
  c.exhaustion = g.exhaustion
  c.impact = g.impact
  if (p.job !== 1 || p.moves !== 1 || c.progress !== 0) return
  if (p.ride && g.sprint && !g.impact && gas > 0.1 && g.speed > 0.4) {
    c.streak = launched ? mailStretch : Math.min(mailStretch, c.streak + g.speed * dt)
    if (c.streak >= mailStretch) c.progress = 1
  } else c.streak = 0
}

function finish(g: Tide, win: boolean) {
  const p = g.p,
    job = p.job,
    c = p.courier
  const cell = win && !(p.packages & (1 << job))
  const star = win && c.progress === 2
  const first = star && !(c.stars & (1 << job))
  const elapsed = Math.round(c.elapsed * 100) / 100
  const best = win && elapsed > 0 && (!c.best[job] || elapsed < c.best[job])
  if (best) c.best[job] = elapsed
  if (star) c.stars |= 1 << job
  if (win) {
    if (cell) p.reserve++
    p.packages |= 1 << job
    p.best = Math.max(p.best, Math.ceil(p.seconds))
    g.gain(130, 100)
  }
  g.abandon()
  g.lastDelivery = { job, status: win ? 'win' : 'timeout', elapsed, best, cell, star, first, until: p.clock + 6 }
  return { job, stage: g.lastDelivery.status, fx: win ? 'coin' : 'hit' } as const
}

export function carry(g: Tide, dt: number, gas: number, launched: boolean) {
  const p = g.p,
    job = p.job,
    c = p.courier
  onRoad(g, dt, gas, launched)
  p.seconds -= dt
  if (p.seconds <= 0) return finish(g, false)
  if (dist(p, sites[g.destination]) >= 4) return
  const move = ++p.moves
  const reason =
    move === 3 ? undefined : !p.ride ? 'foot' : g.impact ? 'impact' : speed(g) < rollingLimit ? 'slow' : undefined
  const boost = move < 3 && !reason
  g.lastHandoff = { job, move, boost, reason, until: p.clock + 1.5 }
  if (move === 3) return finish(g, true)
  if (move === 2) {
    if (job === 0) c.progress = c.progress === 0 && speed(g) <= clinicLimit ? 2 : -1
    if (job === 1) c.progress = c.progress === 1 && boost ? 2 : -1
    if (job === 2 && c.progress !== 1) c.progress = -1
  }
  if (boost) p.seconds += 3
  return { job, stage: move === 1 ? 'first' : 'second', fx: boost ? 'boost' : 'coin' } as const
}
