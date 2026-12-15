import { B } from './engine'
import type { Fighter } from './street-fight'

type Swing = NonNullable<Fighter['swing']>
export const windowTicks = 15
export const reach = (s: Swing) => (s.move === 'dash' ? 141 : s.move === 'kick' ? 71 : 64)
export const counterWindow = (s: Swing) => s.wind - s.tick <= windowTicks && s.tick < s.wind

export function rescue(f: Fighter, team: Fighter[], x = f.x) {
  return team.find(
    (other) =>
      other !== f &&
      !other.hp &&
      !other.saved &&
      other.death > (other.fall?.duration ?? 14) &&
      Math.abs(x - other.x) < 58 &&
      Math.abs(f.y - other.y) < 30
  )
}

// An ordinary dash can be met with a counter. The Warden's return
// sweeps back across the lane. Leave its path or get behind him.
function threat(field: Fighter[], f: Fighter, x: number) {
  return field.find(
    (g) =>
      g.ai &&
      g.hp &&
      g.swing &&
      g.swing.volley !== 2 &&
      counterWindow(g.swing) &&
      Math.abs(g.y - f.y) <= 24 &&
      (x - g.x) * g.dir >= -12 &&
      Math.abs(g.x - x) <= reach(g.swing)
  )
}

export function intercept(field: Fighter[], team: Fighter[], f: Fighter, x = f.x) {
  const incoming = threat(field, f, x)
  if (incoming) return { attacker: incoming, ally: undefined }
  for (const ally of team) {
    if (!ally.hp || ally === f || Math.abs(ally.x - x) > 88) continue
    const attacker = threat(field, ally, ally.x)
    if (attacker && Math.abs(attacker.y - f.y) <= 24 && Math.abs(attacker.x - x) <= 130) return { attacker, ally }
  }
}

// A local couch shows the colours of everyone who can answer. Over the
// wire, only promise a button to this seat. Never mutate the simulation
// while drawing, even for the last frame of hit stop.
export function replies(field: Fighter[], team: Fighter[], slot?: number) {
  const result = new Map<Fighter, Fighter[]>()
  for (const f of team) {
    if (slot !== undefined && f.index !== slot) continue
    if (!f.hp || f.stun || f.grabbed || f.z || f.vz > 0 || f.dash > 1 || f.previous & B) continue
    const x = f.x + f.vx * 0.8
    if (!f.swing && rescue(f, team, x)) continue
    const response = intercept(field, team, f, x)
    if (!response || team.some((h) => h.swing?.counterFor === response.attacker.index)) continue
    const found = result.get(response.attacker)
    if (found) found.push(f)
    else result.set(response.attacker, [f])
  }
  return result
}
