import { airRoute, signalBase } from './port-script'
import { neighbours } from './street-life'
import { people } from './street-voices'
import { launch } from './loft-plan'
import { listens } from './sleeve-locations'
import { arrived, berth } from './port-reunion'
import { gaps, pontoon } from './port-leap'
import { packs } from './quay-types'
import { line } from './story'
import { dist, sites, route, pt, type Point } from './port'
import { crossings } from './port-flow'
import type { Tide } from './tide'

export function optional(g: Tide) {
  const p = g.p
  if (
    g.visiting >= 0 &&
    !p.room &&
    !p.below &&
    p.escort < 0 &&
    p.job < 0 &&
    p.out < 0 &&
    !p.radio.on &&
    !g.battle.active &&
    !g.loft.active
  ) {
    const who = people[g.visiting]
    const q = neighbours(g)[g.visiting]
    return { x: q.x, z: q.z, name: who.name, skill: p.ride ? line('Слезь с байка', 'Steig ab', 'Dismount') : who.trade }
  }
  if (!p.course || p.below || p.room || p.out >= 0 || p.job >= 0 || g.battle.active) return
  if (p.course === 9 && arrived(p) && (p.escort < 0 || p.berth === 1))
    return {
      ...berth,
      skill:
        p.escort < 0
          ? line('Ищи красный зонт', 'Suche den roten Schirm', 'Look for a red umbrella')
          : line('Третье убежище', 'Dritte Zuflucht', 'Third refuge'),
    }
  if (p.escort >= 0) return
  if (p.course >= signalBase) return airRoute(p)
  const vent = launch[p.course - 22]
  if (vent)
    return {
      ...vent,
      name: line('Восходящий поток', 'Aufwind', 'Updraft'),
      skill: p.ride ? line('Слезь с байка', 'Steig ab', 'Dismount') : line('Взлёт · C', 'Abheben · C', 'Take off · C'),
    }
  if (p.course >= 10 && p.course < 10 + listens.length)
    return {
      ...listens[p.course - 10],
      skill: line('Ищи дрон с кассетой', 'Drohne mit Kassette suchen', 'Find the drone carrying a tape'),
    }
  const i = p.course - 1
  const book = i < 4 ? packs[i] : gaps[i - 4]
  if (!book) return
  const z = i < 4 ? book.z : 9.78 * (g.leap.origin || Math.sign(p.z) || 1)
  const skill = !pontoon(p)
    ? line('Подойди пешком', 'Zu Fuß hingehen', 'Approach on foot')
    : i < 4
    ? line('Вызов · J / K', 'Angreifen · J / K', 'Challenge · J / K')
    : line('Прыжок · C', 'Sprung · C', 'Jump · C')
  return { ...book, z, skill }
}
export const destination = (g: Tide) => optional(g) ?? sites[g.destination]
let path: Point[] = [],
  last = '',
  sample = pt(400, 400)
export function directions(g: Tide) {
  const goal = destination(g)
  const key =
    (g.visiting >= 0
      ? 'person' + g.visiting + ':' + Math.round(goal.x) + ':' + Math.round(goal.z)
      : goal.x + ':' + goal.z) +
    '/' +
    g.bridge +
    '/' +
    g.p.below +
    '/' +
    g.p.ride
  if (key !== last || dist(sample, g.p) > 1.3) {
    sample = pt(g.p.x, g.p.z)
    last = key
    path = route(g.p, goal, g.bridge, g.p.below, crossings)
  }
  return !g.p.ride && !g.p.below && g.destination >= 28 && goal === sites[g.destination]
    ? g.partner.guide(g, path)
    : path
}

// Follow the route around the water. The compass looks ahead and rounds
// corners, so counting all the 2 m right angles overestimates the walk.
// Average overlapping chords, clamping both ends to the actual positions.
export function routeDistance(g: Tide) {
  const p = g.p
  const goal = destination(g)
  const direct = dist(p, goal)
  if (direct <= (p.ride ? 7 : 4) || p.room || g.loft.active || g.leap.elevated) return direct
  const path = directions(g)
  const span = 6
  let d = 0
  for (let i = -span; i < path.length - 1; i++) {
    d += dist(i < 0 ? p : path[i], i + span >= path.length - 1 ? goal : path[i + span])
  }
  return d / span
}
