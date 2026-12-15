import type { Fighter } from './street-fight'
import { clamp } from './street-art'
import { crossing } from './street-skill'

// The route is decided on entry, before anyone moves. The first runner
// teaches a head-on rush. Later arrivals try to get around the group.
export function positionGang(f: Fighter, wave: number, slot: number, seed: number) {
  const dock = (seed >>> 5) & 1
  if (f.id === 5) {
    f.y = f.post = dock ? 238 : 325
  } else if (f.id === 3 && slot > 0 && f.x > 200) {
    const far = wave === 2 ? !dock : (seed >>> (3 * wave + slot)) & 1
    f.flank = far ? 238 : 325
  }
}

export function inPost(warden: Fighter, player: Fighter) {
  return Math.abs(warden.x - player.x) <= 122 && Math.abs(warden.y - player.y) <= 24
}

// Keep each fighter in the lane they chose. A teammate cannot shove a
// player back onto a live wire. Leave space for silhouettes at rest, but
// narrow the footprint at speed so a real change of lane lets you pass.
export function separateStreet(field: Fighter[]) {
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < field.length; i++) {
      const f = field[i]
      if (!f.hp || f.grabbed || crossing(f)) continue
      for (let j = i + 1; j < field.length; j++) {
        const g = field[j]
        if (!g.hp || g.grabbed || crossing(g) || Math.abs(f.z - g.z) > 51) continue
        const dy = Math.abs(f.y - g.y)
        const width =
          !f.run && !g.run
            ? Math.min(32, 1.55 * (57 - dy))
            : f.ai === g.ai
            ? Math.min(33, 1.4 * (48 - dy))
            : Math.min(30, 2.2 * (34 - dy))
        const gap = width - Math.abs(f.x - g.x)
        if (gap <= 0) continue
        const push = (f.x <= g.x ? 1 : -1) * Math.min(gap / 2, 2.1)
        if (!f.post) f.x = clamp(f.x - push * (g.post ? 2 : 1), 31, 609)
        if (!g.post) g.x = clamp(g.x + push * (f.post ? 2 : 1), 31, 609)
      }
    }
  }
  for (const f of field) if (f.hp) f.x = clamp(f.x, 31, 609)
}
