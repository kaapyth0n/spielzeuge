import { translations } from './voice-lines'
import { line, tracks, type Text } from './story'
import type { Race } from './races'

export const seawall: [Text, Text, Text] = [
  line(...translations('pit-seawall')),
  tracks.drive[1],
  line(...translations('brief-seawall')),
]

export const beamCue = line(...translations('pit-beam'))
export const lightOn = line(...translations('pit-spot'))
export const connected = line(...translations('pit-light'))
export function crossings(race: Race, seat?: number) {
  const pilots = race.cars.filter((p) => p.human && (race.relay || seat === undefined || seat === p.id))
  const tally = pilots.reduce((a, p) => a + (p.surfs || 0), 0)
  const reached = pilots.some(
    (p) => p.arrived !== undefined && p.s >= race.finish && (p.surfs || (race.relay && tally))
  )
  return { pilots, tally, reached }
}
