import { dist } from './port'
import { locals, roofEquipment, roofs } from './loft-plan'

// Ground coordinates always remain a valid checkpoint for the older port.
// A suspended flight resumes at its last roof or launch pad, never in midair.
export function readLoft(value?: unknown) {
  const q = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const id = (n: unknown, count: number) =>
    typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < count ? n : -1
  const bits = (key: string, count: number) => Math.max(0, id(q[key], 1 << count))
  const quests = bits('quests', locals.length)
  const from = id(q.mail, locals.length)
  const mail = from >= 0 && !(quests & (1 << from)) ? from : -1
  const state = {
    rings: bits('rings', 12),
    visits: bits('visits', 12),
    quests,
    beacons: bits('beacons', 4) & ((quests << 1) | (quests >>> 3)),
    clean: bits('clean', 4) & quests,
    mail,
    sealed: mail >= 0 && q.sealed === true,
    deck: -1,
    x: 0,
    z: 0,
  }
  const r = roofs[id(q.deck, roofs.length)]
  const x = q.x,
    z = q.z
  if (
    r &&
    typeof x === 'number' &&
    typeof z === 'number' &&
    Math.abs(x - r.x) <= r.a &&
    Math.abs(z - r.z) <= r.b &&
    !roofEquipment(r, x, z) &&
    !locals.some((o) => o.roof === r.id && dist(o, { x, z }) < 0.6)
  ) {
    state.deck = r.id
    state.x = x
    state.z = z
  }
  if (state.deck < 0) state.sealed = false
  return state
}
