import type { Port, Tide } from './tide'
import type { Sleeve } from './sleeve'

// Broadcasts are immutable takes. Offset i is the first of two hits on
// survivor i's loop. The other hit follows a distinctive interval.
// A silent channel is never encoded as an absent person's name.
export type Rehearsal = {
  mode: number
  groups: number
  cue: number
  offsets: number[]
}
export type Recording = Rehearsal & {
  lead: number
  landing: number
  vera: number
  berth: number
  sprig: boolean
  backing: number
  trust: boolean
  legacy: boolean
}
export type Airwaves = { tapes: Recording[]; draft: Rehearsal | null }
export const emptyAirwaves = (): Airwaves => ({ tapes: [], draft: null })
const int = (x: number, max: number) => Number.isInteger(x) && x >= 0 && x <= max
const validGroups = (mask: number) => [3, 5, 6, 7].includes(mask)
export const members = (r: Rehearsal) => [0, 1, 2].filter((i) => r.groups & (1 << i))
export const roll = (groups: number) => (groups & 1 ? 11 : 0) + (groups & 2 ? 14 : 0) + (groups & 4 ? 17 : 0)

export function canTransmit(p: Port, mode: number) {
  if (!int(mode, 2) || !validGroups(p.saved)) return false
  if (mode < 2) return p.ending === -1
  return p.ending !== 2 && p.saved === 7 && ((p.found >> 14) & 7) === 7
}
const interval = [1, 2, 3]
export const hits = (r: Rehearsal, i: number) =>
  i === 3 ? [r.cue, (r.cue + [4, 2, 6][r.mode]) & 7] : [r.offsets[i], (r.offsets[i] + interval[i]) & 7]
export function clash(r: Rehearsal) {
  let busy = 0,
    conflict = 0
  for (const i of [3, ...members(r)]) {
    for (const beat of hits(r, i)) {
      conflict |= busy & (1 << beat)
      busy |= 1 << beat
    }
  }
  return conflict
}

// Older checkpoints only knew the bus.
const routeLog = (p: Port) => ('landing' in p && typeof p.landing === 'number' && int(p.landing, 63) ? p.landing : 0)

export function prepare(p: Port, mode: number) {
  if (!canTransmit(p, mode)) return false
  const draft = p.airwaves.draft
  if (draft && draft.groups === p.saved && draft.mode === mode) return true
  const cue = (routeLog(p) + mode * 3 + p.saved + p.radio.vera + (p.berth ? 2 : 0)) & 7
  // The cut always starts on a collision. Bringing a third group in
  // adds their track without scrambling either of the first two.
  const offsets = [0, 1, 2].map((i) =>
    draft?.mode === mode && draft.groups & (1 << i) ? draft.offsets[i] : (cue + (i === 2 ? 2 : 0)) & 7
  )
  p.airwaves.draft = { mode, groups: p.saved, cue: draft?.mode === mode ? draft.cue : cue, offsets }
  return true
}

export function turnStrip(r: Rehearsal, track: number, dir: number) {
  if (!members(r).includes(track) || Math.abs(dir) !== 1) return
  r.offsets[track] = (r.offsets[track] + dir) & 7
}

// Find a nearest legal voicing, accounting for wraparound. Assist moves
// just one strip, never replaces a solved arrangement or commits a choice.
export function assist(r: Rehearsal): number {
  const people = members(r),
    work = { ...r, offsets: r.offsets.slice() }
  let cost = Infinity,
    answer = r.offsets
  function visit(step: number, distance: number) {
    if (distance >= cost) return
    if (step === people.length) {
      if (!clash(work)) {
        cost = distance
        answer = work.offsets.slice()
      }
      return
    }
    const i = people[step]
    for (let n = 0; n < 8; n++) {
      work.offsets[i] = n
      const d = Math.abs(n - r.offsets[i])
      visit(step + 1, distance + Math.min(d, 8 - d))
    }
  }
  visit(0, 0)
  const id = people.find((i) => r.offsets[i] !== answer[i])
  if (id === undefined) return -1
  r.offsets[id] = answer[id]
  return id
}

function sanitize(input: unknown): Rehearsal | null {
  if (!input || typeof input !== 'object') return null
  const r = input as Rehearsal
  if (
    !int(r.mode, 2) ||
    !validGroups(r.groups) ||
    (r.mode === 2 && r.groups !== 7) ||
    !int(r.cue, 7) ||
    !Array.isArray(r.offsets) ||
    r.offsets.length !== 3 ||
    !r.offsets.every((n) => int(n, 7))
  )
    return null
  return { mode: r.mode, groups: r.groups, cue: r.cue, offsets: r.offsets.slice() }
}
function readTape(value: unknown): Recording | undefined {
  const r = sanitize(value)
  if (!r || clash(r)) return
  const v = value as Recording
  if (!members(r).includes(v.lead)) return
  const vera = int(v.vera, 2) ? v.vera : 0
  return {
    ...r,
    lead: v.lead,
    landing: int(v.landing, 63) ? v.landing : 0,
    vera,
    berth: vera && int(v.berth, 2) ? v.berth : 0,
    sprig: v.sprig === true,
    backing: int(v.backing, 255) ? v.backing : 0,
    trust: v.trust === true,
    legacy: v.legacy === true,
  }
}

// A12 checkpoints have only the last on-air mode. Preserve that choice
// and offer its transcript without inventing witnesses or a second reward.
export function readAirwaves(value: unknown, p: Port): Airwaves {
  const out = emptyAirwaves()
  const input = (value && typeof value === 'object' ? value : {}) as Partial<Airwaves>
  if (int(p.ending, 2)) {
    const list = Array.isArray(input.tapes) ? input.tapes.slice(0, 2).map(readTape) : []
    const last = list.at(-1)
    if (last && last.mode === p.ending && (last.groups & p.saved) === last.groups) {
      const first = list[0]
      if (list.length === 2 && last.mode === 2 && first && first.mode < 2) out.tapes.push(first)
      out.tapes.push(last)
    } else {
      const groups = validGroups(p.saved) && p.ending !== 2 ? p.saved : 7
      const old: Rehearsal = { mode: p.ending, groups, cue: 0, offsets: [0, 0, 0] }
      for (let i = 0; i < 3 && clash(old); i++) assist(old)
      out.tapes.push({
        ...old,
        lead: members(old)[0],
        landing: 0,
        vera: 0,
        berth: 0,
        sprig: false,
        backing: 0,
        trust: false,
        legacy: true,
      })
    }
  }
  const draft = sanitize(input.draft)
  if (draft && canTransmit(p, draft.mode) && (p.saved & draft.groups) === draft.groups) out.draft = draft
  return out
}

export function transmit(g: Tide, lead: number, sleeve?: Sleeve) {
  const p = g.p,
    air = p.airwaves,
    r = air.draft
  if (!r || !canTransmit(p, r.mode) || r.groups !== p.saved || !members(r).includes(lead) || clash(r)) return false
  const scene = sleeve?.scenes[5]
  const trust = !!scene && scene.trust === 2 && !!scene.cut
  const backing =
    trust && scene?.mix === 1
      ? scene.pattern[2] || scene.pattern[0] || scene.pattern[1] || scene.pattern[3] || scene.pattern[4]
      : 0
  air.tapes.push({
    ...r,
    offsets: r.offsets.slice(),
    lead,
    landing: routeLog(p),
    vera: p.radio.vera,
    berth: p.berth,
    sprig: !!(p.keepsakes & 4),
    trust,
    backing,
    legacy: false,
  })
  air.draft = null
  p.ending = r.mode
  if (r.mode === 1) p.power &= ~64
  // The choir brings every repair team into the network. The radio desk
  // now remembers surface relays as if visited, without consuming cells.
  if (r.mode === 2 || lead === 0) p.wired |= 112
  if (p.out < 0 && p.escort < 0 && p.job < 0 && p.train < 0) p.target = g.goal()
  return true
}

export const repair = (p: Port, id: number) =>
  p.ending === 2 || (p.ending >= 0 && !!p.airwaves?.tapes.some((t) => !t.legacy && t.lead === id))
