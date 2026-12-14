import { clamp, type Race, type Driver } from './races'

// One listening position for a shared speaker pair. A close bunch can't
// switch the mix back and forth every tick. Online, the local camera wins.
export function listener(race: Race, slot?: number, previous?: Driver) {
  const { cars, relay } = race
  const mine = slot == null ? undefined : cars[slot]
  if (mine) return relay?.camera(race, mine) ?? mine
  if (relay) return cars[relay.owner]
  const lead = cars.reduce((a, b) => (b.human && b.s > a.s ? b : a), cars[0])
  return previous?.human && cars[previous.id] === previous && lead.s - previous.s <= 14 ? previous : lead
}

export function approach(race: Race, p: Driver, prior?: Driver) {
  const side = race.mode === 'side'
  let target: Driver | undefined
  let best = 0
  let gain = 0,
    pan = 0,
    doppler = 1
  for (const q of race.cars) {
    if (q === p || (race.relay?.crew[q.id]?.docked && q.arrived === undefined)) continue
    const along = q.s - p.s
    if (Math.abs(along) > 32) continue
    const across = side ? 3 * (q.id - p.id) : (q.x - p.x) * 8
    const up = side
      ? Number((q.branch?.lane ?? -1) >= 0) - Number((p.branch?.lane ?? -1) >= 0)
      : (q.flight - p.flight) * 0.3
    const d = Math.hypot(along, across, up * 6, 2.4)
    const closing = ((p.v - q.v) * along) / d
    const level = Math.max(0, 1 - d / 32) ** 2 * Math.min(1, 0.52 + Math.abs(closing) + 0.22 * Number(q.human))
    const priority = level * (prior === q ? 1.35 : 1)
    if (priority > best) {
      best = priority
      gain = level
      pan = clamp(side ? along * 0.081 : across * 0.16, -0.81, 0.81)
      doppler = clamp(1 + 0.36 * closing, 0.76, 1.22)
      target = q
    }
  }
  return { target, gain, pan, doppler }
}
