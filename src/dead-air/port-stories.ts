import { script, type Part } from './voice-lines'
import { dist, sites } from './port'
import { signalBase } from './port-script'
import { bit, hour, night, rescued, type Tide } from './tide'

type Call = { id: number; person: number; line: Part }

const vega = 0,
  ruslan = 1,
  kira = 2,
  sol = 3,
  grom = 4,
  nika = 5

// IDs are stable across saves. The diary and live channel share one localized catalogue.
export const calls: Call[] = [
  { id: 0, person: ruslan, line: script['fm-call-0'] },
  { id: 1, person: kira, line: script['fm-call-1'] },
  { id: 2, person: grom, line: script['fm-call-2'] },
  { id: 3, person: nika, line: script['fm-call-3'] },
  { id: 4, person: ruslan, line: script['dock-call'] },
  { id: 5, person: kira, line: script['fm-call-5'] },
  { id: 6, person: sol, line: script['fm-call-6'] },
  { id: 7, person: nika, line: script['fm-call-7'] },
  { id: 8, person: ruslan, line: script['fm-call-8'] },
  { id: 9, person: grom, line: script['fm-call-9'] },
  { id: 10, person: ruslan, line: script['fm-call-10'] },
  { id: 11, person: vega, line: script['fm-call-11'] },
  { id: 12, person: kira, line: script['meet-kira-incoming'] },
  { id: 13, person: ruslan, line: script['meet-ruslan-incoming'] },
  { id: 14, person: grom, line: script['meet-grom-incoming'] },
  { id: 15, person: sol, line: script['fm-call-15'] },
  { id: 16, person: sol, line: script['meet-sol-incoming'] },
  { id: 17, person: sol, line: script['fm-call-17'] },
  { id: 18, person: grom, line: script['fm-call-18'] },
  { id: 19, person: nika, line: script['meet-nika-incoming'] },
  { id: 20, person: sol, line: script['fm-call-20'] },
  { id: 21, person: nika, line: script['fm-call-21'] },
  { id: 22, person: kira, line: script['fm-call-22'] },
  { id: 23, person: vega, line: script['fm-call-23'] },
  { id: 24, person: vega, line: script['meet-vega-incoming'] },
  { id: 25, person: grom, line: script['fm-call-25'] },
  { id: 26, person: nika, line: script['fm-call-26'] },
  { id: 27, person: nika, line: script['fm-call-27'] },
  { id: 28, person: nika, line: script['cue-count'] },
  { id: 29, person: sol, line: script['fm-call-29'] },
  { id: 30, person: nika, line: script.knock },
]
const friendly: Record<number, Call> = {
  17: { id: 17, person: sol, line: script['fm-friendly-17'] },
  22: { id: 22, person: kira, line: script['fm-friendly-22'] },
  23: { id: 23, person: vega, line: script['fm-friendly-23'] },
}
export function callFrom(g: Tide, id: number) {
  const cue = calls[id]
  if (!friendly[id]) return cue
  const recorded = bit(g.p.inbox | g.p.heard, id)
  const romantic = recorded ? bit(g.p.romanticCalls, id) : g.crew.sleeve?.scenes[cue.person]?.heart === 2
  return romantic ? cue : friendly[id]
}

// Preserve the actual reading. Later changes to a relationship belong
// to the next conversation, never to an already delivered message.
export function receiveCall(g: Tide, cue: Call) {
  const p = g.p
  if (bit(p.inbox | p.heard, cue.id)) return
  if (friendly[cue.id] && cue === calls[cue.id]) p.romanticCalls |= 1 << cue.id
  p.inbox |= 1 << cue.id
  p.lastCall = cue.id
}

export function eventFor(game: Tide): Call | undefined {
  const { p, crew } = game
  const fresh = (id: number) => !bit(p.heard | p.inbox, id)
  const near = (id: number, radius = 12) => dist(p, sites[id]) < radius
  const close = (id: number) => crew.hero !== id && crew.relations[id] === 3 && crew.sleeve?.scenes[id]?.trust !== 1
  const missing = (id: number) => !bit(p.found, id) && near(id, 15)
  if (game.flash > 0 || p.integrity < 20) return

  if (p.below) {
    if (p.train >= 0) return

    if (fresh(0) && !p.trainUsed && !p.drained && (near(19) || near(20))) return callFrom(game, 0)

    if (fresh(1) && p.trainUsed) return callFrom(game, 1)

    if (fresh(2) && p.drained) return callFrom(game, 2)

    if (fresh(3) && bit(p.found, 27)) return callFrom(game, 3)

    if (fresh(4) && near(26, 18) && !game.circuit && !p.drained && !p.trainUsed) return callFrom(game, 4)

    if (fresh(5) && game.swell > 0.6 && !game.inWater && !p.drained) return callFrom(game, 5)

    if (fresh(6) && game.circuit >= 2 && !p.drained && !p.trainUsed && near(26, 24)) return callFrom(game, 6)
    return
  }

  if (
    fresh(30) &&
    !p.saved &&
    p.ending < 0 &&
    !(p.entered & 1) &&
    p.out < 0 &&
    p.escort < 0 &&
    p.job < 0 &&
    !p.radio.bus &&
    !p.radio.relay &&
    !p.ride
  )
    return callFrom(game, 30)
  if (fresh(28) && rescued(p) >= 25 && p.ending < 0 && p.saved !== 7) return callFrom(game, 28)
  const toStudio = p.saved === 1 && p.target === 7 && !(p.entered & 1) && !(p.landing & 3)
  // The warehouse route crosses the blind alley's trigger. Leave its echo
  // and Sol's clinic invitation unread until the player leaves this lead.
  const toPhone = p.course === signalBase && !p.radio.bus
  if (fresh(29) && p.saved && !toStudio && !toPhone && rescued(p) < 25 && !game.active(4)) return callFrom(game, 29)

  if (fresh(7) && p.ending === 0) return callFrom(game, 7)

  if (fresh(8) && p.ending === 1) return callFrom(game, 8)

  if (fresh(9) && p.ending === 2) return callFrom(game, 9)

  if (fresh(10) && p.escort >= 0 && game.waiting && game.range > 4) return callFrom(game, 10)

  if (fresh(11) && p.jams > 0 && game.cooldown > 0 && !game.guards.some((g) => g.pursuit)) return callFrom(game, 11)

  // Dispatch owns the channel during a run. Kira can still tell the
  // soup story as the rider passes the diner on a later visit.
  if (p.job < 0 && fresh(12) && p.packages && p.escort < 0 && near(9, 17)) return callFrom(game, 12)
  if (p.job >= 0) {
    if (fresh(12) && p.seconds > 10 && p.moves > 0) return callFrom(game, 12)
    return
  }

  // Give the shelter voices the full channel. Straggler, contact and
  // delivery reports above are still useful while escorting the group.
  if (p.escort >= 0) return
  if (fresh(13) && bit(p.saved, 0) && near(0)) return callFrom(game, 13)

  if (fresh(14) && near(1, 16) && !bit(p.saved, 1) && p.escort !== 1) return callFrom(game, 14)

  if (fresh(15) && near(2, 16) && !bit(p.saved, 2) && p.escort !== 2) return callFrom(game, 15)

  if (fresh(16) && !game.active(4) && near(4)) return callFrom(game, 16)

  if (fresh(17) && close(sol) && near(4, 20) && game.active(4) && night(p) > 0.5) return callFrom(game, 17)

  if (fresh(18) && !game.bridge && (near(5) || near(12))) return callFrom(game, 18)

  if (fresh(19) && !toPhone && missing(14) && !p.ride) return callFrom(game, 19)

  if (fresh(20) && missing(15)) return callFrom(game, 20)

  if (fresh(21) && missing(16)) return callFrom(game, 21)

  if (fresh(22) && close(kira) && p.packages && near(9, 18)) return callFrom(game, 22)

  if (fresh(23) && close(vega) && !p.ride && game.speed < 0.4 && hour(p) >= 18 && hour(p) < 20)
    return callFrom(game, 23)

  if (fresh(24) && p.ride && game.speed > 15) return callFrom(game, 24)

  if (fresh(25) && near(13, 16)) return callFrom(game, 25)

  if (fresh(26) && night(p) > 0.87 && p.ending < 0) return callFrom(game, 26)

  if (fresh(27) && p.clock > 10 && near(7, 18) && p.ending < 0) return callFrom(game, 27)
}
