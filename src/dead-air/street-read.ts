import { A, B, U, D, L, R } from './engine'
import type { Fighter, Skill } from './street-fight'
import { inPost } from './street-pressure'

// Only reactions to information the opponent has already shown. Sampling
// before either fighter moves also makes switching controller order safe.
export function watch(f: Fighter) {
  return {
    combo: f.combo,
    guard: f.guard,
    strain: f.strain,
    high: f.z > 8,
    rush: f.swing?.move === 'dash',
    wind: !!f.swing && f.swing.tick < f.swing.wind,
    recovery: !!f.swing && f.swing.tick >= f.swing.wind + 6,
    rhythm: f.rhythm,
    habit: f.habit,
    repeats: f.repeats,
  }
}
export type Read = ReturnType<typeof watch>

export function remember(f: Fighter, what: string) {
  f.repeats = f.habit === what ? Math.min(7, f.repeats + 1) : 1
  f.habit = what
}

export function planDuel(f: Fighter, dx: number, read: Read) {
  const dist = Math.abs(dx)
  const forward = dx > 0 ? R : L
  const back = dx > 0 ? L : R
  if (f.punish) return dist < 115 ? A : forward
  if (f.z) return f.vz < -2 && dist < 112 ? A : forward
  if (f.retreat) {
    f.retreat--
    if (dist < 133 && f.retreat > 13 && f.x > 75 && f.x < 565) return back
    return D
  }
  if (dist > 197) return forward
  if (read.rush && f.broken && !f.lock && dist < 182 && read.wind) return U | forward
  // Repeated throws are an invitation to leave the floor. Jumping is
  // itself punishable by launching a knee as the opponent comes down.
  if (read.habit === 'throw' && dist < 105 && !f.feint) {
    f.feint = 90
    return U | forward
  }
  if (f.wait && dist < 135) return D
  if (!f.wait && !f.dash && !read.high && (read.guard || (dist > 133 && f.plan !== 1) || read.combo >= 2)) return B
  if (dist > 102) return forward
  if (!f.wait && !f.lock && read.wind && (read.combo >= 2 || read.repeats >= 2) && !read.rush) {
    f.retreat = 13
    return D
  }
  return A
}

export function punish(f: Fighter, dist: number, seen: Read): Skill | undefined {
  if (dist < 76 && ((seen.guard && seen.strain > 17) || (f.plan === 2 && f.attacks % 3 === 1))) return 'throw'
  if (dist < 103 && f.charge >= 24 && f.attacks % 2 === f.plan % 2) return 'elbow'
  if (dist < 103 && f.plan === 2 && f.attacks % 3 === 1) return 'sweep'
  if (dist < 98 && seen.high && f.attacks % 2 === 1) return 'uppercut'
  if (dist < 118 && (seen.rhythm >= 3 || seen.repeats >= 3) && !f.feint) {
    f.feint = 124
    if (seen.high) return 'uppercut'
    if (seen.recovery) return 'sweep'
    if (f.charge >= 24) return 'elbow'
  }
  if (dist < 112 && f.charge >= 100 && f.hp < f.max * 0.55) return 'super'
}

export function planStreet(f: Fighter, g: Fighter, field: Fighter[]) {
  const dx = g.x - f.x,
    dy = g.y - f.y
  const dist = Math.abs(dx),
    forward = dx > 0 ? R : L,
    back = dx > 0 ? L : R
  if (f.post) {
    if (f.hp === f.max && !inPost(f, g)) return 0
    f.post = undefined
  }
  if (f.flank) {
    // Commit to an outside run. A player can meet the runner en route,
    // draw a telegraphed attack or let them come around from behind.
    const intercepted = dist < 110 && Math.abs(dy) < 23
    if (f.hp < f.max || f.x < 80 || dx > 54 || intercepted) f.flank = undefined
    else {
      const step = f.flank - f.y
      return L | (Math.abs(step) > 3 ? (step > 0 ? D : U) : 0)
    }
  }
  if (f.retreat) {
    f.retreat--
    if (f.id === 3 && dist < 95) return back | (f.y < 280 ? D : U)
  }
  // Peel out rather than hide a second telegraph under a partner's.
  const covered =
    dist < 108 &&
    f.id !== 5 &&
    field.some(
      (h) =>
        h.ai &&
        h.hp &&
        h !== f &&
        h.swing &&
        h.swing.tick < h.swing.wind + 4 &&
        Math.abs(h.y - f.y) < 18 &&
        (g.x - h.x) * dx > 0 &&
        Math.abs(h.x - g.x) < dist + 6
    )
  if (covered) return (dist < 48 ? back : 0) | (f.y < 280 ? D : U)
  const flank = f.id === 3 && dist > 115 ? (f.index % 2 ? 31 : -31) : 0
  const step = (Math.abs(dy + flank) > 5 ? (dy + flank < 0 ? U : D) : 0) | (dist > 43 ? forward : 0)
  if (Math.abs(dy) > 20 || f.wait) return step
  if (f.id === 5 && f.fury && !f.dash && dist < 136) return B
  if ((f.id === 5 || f.id === 3) && !f.dash && dist > 65 && dist < 125) return B
  return dist < 63 ? A : step
}
