// The crossing and the call are independent. Derive dramatic beats from
// committed facts so a detour, an old save or changing heroes cannot erase one.
import { translations } from './voice-lines'
import { line, type Text } from './story'
import type { Port, Tide } from './tide'
import { sites, dist, counts } from './port'
import { labels, studioLive } from './port-indoors'
import { fieldObjects, switchLine } from './port-probe-state'
import { clue, traced } from './port-probe-scan'
import type { TakeId } from './voice-lines'

const chapters = [
  line(...translations('chapter-knock')),
  line(...translations('chapter-beat')),
  line(...translations('chapter-return')),
  line(...translations('chapter-other')),
  line(...translations('chapter-seat')),
  line(...translations('chapter-credits')),
]
export const onAir = (p: Port) => !!(p.saved & (p.saved - 1))
export const readyForSeat = (p: Port) => p.saved === 7 && p.ending >= 0 && !!p.radio.vera
export const invite = (p: Port) => readyForSeat(p) && (!p.windowSeat || (!!p.berth && p.windowSeat === 1))
export function actIndex(p: Port) {
  if (invite(p)) return 4
  if (p.windowSeat) return 5
  if (p.saved === 7 || p.radio.vera || p.ending >= 0) return 3
  if (onAir(p) || p.radio.bus || p.radio.relay) return 2
  return p.saved || p.radio.clues & clue.tape ? 1 : 0
}
export const actTitle = (p: Port) => chapters[actIndex(p)]
export const actNumber = (p: Port) => ['I', 'II', 'III', 'IV', 'V', '✦'][actIndex(p)]
export const heroVoice: TakeId[] = ['why-vega', 'why-ruslan', 'why-kira']

// Find a stretch of public pavement by the source. Never feed an unearned
// bearing into the receiver. The last few metres are the player's to solve.
export const signalBase = 26
const approaches = [
  // On the pavement and just outside automatic alignment. Looking
  // towards the handset and taking one real bearing identifies it.
  { x: -50.9, z: 18.5, name: line(...translations('lead-store')) },
  { x: 38, z: -14, name: line(...translations('lead-shore')) },
  { x: 47, z: 14, name: line(...translations('lead-rail')) },
]
const bands = ['89,2', '91,3', '88,8 + 91,0']
const frequency = (n: number) => line(bands[n], bands[n], bands[n].replaceAll(',', '.'))
export function airRoute(p: Port) {
  const n = p.course - signalBase
  if (!approaches[n] || [p.radio.bus, p.radio.relay, p.radio.vera][n]) return
  if (traced(p.radio, n) || p.radio.seen & (1 << n))
    return {
      ...fieldObjects[n],
      z: fieldObjects[n].z + Math.cos(fieldObjects[n].yaw) * 1.6,
      skill: traced(p.radio, n) ? line(...translations('task-device')) : frequency(n),
    }
  const f = frequency(n)
  const range = dist(p, approaches[n])
  const listenHere = n === 0 && range < 1.35
  const skill =
    listenHere && p.ride
      ? line(...translations('map-dismount'))
      : n === 0 && !listenHere
        ? line(...translations('task-phone'))
        : range < 12
          ? line('Включи FM · ' + f.ru, 'FM einschalten · ' + f.de, 'Turn on FM · ' + f.en)
          : f
  return { ...approaches[n], skill, listenHere }
}

export type Lead = { label: Text; next: Text; site?: number; signal?: number; course?: number }
const shelterNames = [
  line(...translations('task-works')),
  line(...translations('task-cinema')),
  line(...translations('task-dock')),
]
const shelterActions = [
  line(...translations('lead-lada')),
  line(...translations('lead-maya')),
  line(...translations('lead-egor')),
]
const receivers = [
  line(...translations('lead-phone')),
  line(...translations('lead-cabinet')),
  line(...translations('lead-buoy')),
]
export function investigation(p: Port): Lead | undefined {
  const r = p.radio
  if (r.vera) return
  const n =
    !r.bus && !r.relay && r.focus === 1 && (r.clues & clue.ticket || traced(r, 1)) ? 1 : !r.bus ? 0 : !r.relay ? 1 : 2
  if (n === 0 && !(r.clues & (clue.tape | clue.callbox | clue.contact)) && !traced(r, 0) && !r.relay)
    return {
      site: 7,
      label: line(...translations('task-studio')),
      next: line(...translations('lead-tape')),
    }
  if (n === 1 && !(r.clues & (clue.ticket | clue.cabinet)) && !traced(r, 1))
    return {
      site: 9,
      label: line(...translations('task-salt')),
      next: line(...translations('lead-bill')),
    }
  return { signal: n, label: fieldObjects[n].name, next: receivers[n] }
}
// Entering a room en route to a different destination must not replace
// a waypoint, an active street investigation or a visit to a neighbour.
export function departureLead(g: Tide, room: number) {
  const { p } = g
  if (p.target !== room || p.course || g.visiting >= 0) return
  if (room === 7 && !studioLive(g) && !p.radio.bus && p.radio.clues & clue.tape) return investigation(p)
  if (room === 9 && !p.radio.relay && p.radio.clues & clue.ticket) return investigation(p)
}
export function studioStep(g: Tide) {
  const { p } = g
  if (p.room !== 7) return
  if (studioLive(g)) return { target: 'mixer', tip: line(...translations('task-desk')) }
  if (p.radio.bus || p.radio.vera) return
  if (!(p.radio.clues & clue.tape)) return { target: 'tape', tip: labels.tape }
  const phone = departureLead(g, 7)?.signal === 0 || (p.course === signalBase && g.visiting < 0)
  if (!phone) return { target: 'door', tip: line(...translations('task-outside')) }
  const known = traced(p.radio, 0) || p.radio.seen & 1
  const tip = known ? line(...translations('task-call')) : line(...translations('task-warehouse'))
  return { target: 'door', tip }
}
export function leads(g: Tide): Lead[] {
  const p = g.p
  const out: Lead[] = []
  if (invite(p))
    out.push({
      site: 3,
      label: sites[3].name,
      next: line(...translations('lead-knock')),
    })
  const signal = investigation(p)
  if (signal) out.push(signal)
  if (onAir(p) && p.ending < 0)
    out.push({
      site: 7,
      label: line(...translations('task-broadcast')),
      next: line(...translations('lead-studio')),
    })
  for (const i of [0, 1, 2])
    if (!(p.saved & (1 << i))) {
      const name = shelterNames[i],
        suffix = ' · ' + counts[i]
      out.push({ site: i, label: line(name.ru + suffix, name.de + suffix, name.en + suffix), next: shelterActions[i] })
    }
  if (p.radio.vera && !p.berth) {
    const i = [0, 1, 2, 3].find((k) => !(p.victory & (1 << k)))
    out.push(
      i === undefined
        ? {
            course: 9,
            label: line(...translations('task-vera')),
            next: line(...translations('lead-barge')),
          }
        : {
            course: i + 1,
            label: line(...translations('task-save')),
            next: line(...translations('lead-free')),
          }
    )
  }
  if (p.windowSeat && p.ending !== 2)
    out.push({
      site: ((p.found >> 14) & 7) === 7 ? 7 : 13,
      label: line(...translations('task-voices')),
      next: line(...translations('lead-choir')),
    })
  const priority = (a: Lead) =>
    a.course === p.course || (a.signal !== undefined && p.course === signalBase + a.signal)
      ? 0
      : a.site === p.target && (a.site !== 7 || !onAir(p) || a !== signal)
      ? 1
      : a === signal
      ? 2
      : 3
  return out.sort((a, b) => priority(a) - priority(b))
}
export function canRoute(g: Tide) {
  const p = g.p
  return !(
    p.room ||
    p.below ||
    p.job >= 0 ||
    p.out >= 0 ||
    p.train >= 0 ||
    p.escort >= 0 ||
    g.battle.active ||
    g.loft.active ||
    g.leap.elevated
  )
}
export function followLead(g: Tide, lead: Lead) {
  if (!canRoute(g)) return false
  const p = g.p
  g.visiting = -1
  p.course = lead.course ?? 0
  p.radio.on = false
  if (lead.signal !== undefined) {
    switchLine(p.radio, lead.signal)
    p.course = signalBase + lead.signal
  } else if (lead.site !== undefined) p.target = lead.site
  return true
}
export function lastLine(p: Port): TakeId {
  if (invite(p)) return 'cue-last'
  if (p.windowSeat) return p.windowSeat === 2 ? 'seat-near' : 'seat-far'
  if (p.escort === 0 && !p.radio.vera) return 'cue-lada'
  if (p.radio.vera || p.radio.clues & clue.reply) return 'cue-line'
  if (p.ending < 0 && onAir(p) && p.saved !== 7) return 'cue-count'
  if (p.radio.bus || p.radio.clues & clue.contact) return 'cue-phone'
  if (p.radio.clues & clue.tape) return 'reel-flip'
  if (p.saved === 1 && !(p.landing & 3) && p.target === 7 && investigation(p)?.site === 7) return 'nika-answer'
  if (p.saved & 1) return 'cue-lada'
  return 'cue-glass'
}
