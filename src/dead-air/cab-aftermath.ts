import { clearView, dist } from './port'
import { cabMarks, canBoard, complete, drops } from './cab-lines'
import type { Port, Tide } from './tide'

// The medic remembers Blind Alley, Rita remembers Sea Station and
// the stevedore the Broken Beacon. These are the original three echoes.
export const echoSites = [14, 16, 15] as const
export function echoFound(p: Port, row: number) {
  if (!Number.isInteger(row) || row < 0 || row >= echoSites.length) return false
  return Number.isSafeInteger(p.found) && p.found >= 0 && !!(p.found & (1 << echoSites[row]))
}

export function afterChoice(p: Port, row: number): 0 | 1 | 2 {
  if (!echoFound(p, row) || !complete(p, row)) return 0
  const value = (p.afterglow >> (row * 2)) & 3
  return value === 1 || value === 2 ? value : 0
}

// Check the already validated taxi routes and recovered recordings.
// Never infer a visit from the automatic reveal on an ordinary walk.
export function readAfterglow(p: Port) {
  if (!Number.isInteger(p.afterglow) || p.afterglow < 0 || p.afterglow > 63) return 0
  let bits = 0
  for (let row = 0; row < echoSites.length; row++) bits |= afterChoice(p, row) << (row * 2)
  return bits
}

// You can approach just the person from the far side of the kiosk.
// Leave the ordinary entrance radius and its actions (including boarding)
// alone. Each resident stands 55 cm to one side of the mark.
export function residentNear(g: Tide) {
  if (!g.p.taxi || !canBoard(g)) return -1
  const row = cabMarks.findIndex(
    (mark, i) => complete(g.p, i) && dist(mark, g.p) < 2.25 && clearView(mark, g.p, false)
  )
  return row >= 0 && g.nearest() < 0 ? row : -1
}

export function aftermathAt(g: Tide, site: number) {
  const row = drops.indexOf(site)
  if (row < 0 || !complete(g.p, row) || !canBoard(g)) return -1
  return g.nearest() === site || residentNear(g) === row ? row : -1
}

export function canPinEcho(g: Tide, site: number) {
  const row = aftermathAt(g, site)
  return row >= 0 && !echoFound(g.p, row) && !g.p.course && g.visiting < 0
}

export function pinEcho(g: Tide, site: number) {
  if (!canPinEcho(g, site)) return false
  const target = echoSites[drops.indexOf(site)]
  g.p.known |= 1 << target
  g.p.target = target
  return true
}

// An optional way back. Taking a tape normally must still work for
// players who have another route pending, or have never hailed a cab.
export function returnRow(g: Tide, site: number) {
  const row = echoSites.findIndex((id) => id === site)
  if (row < 0 || !complete(g.p, row) || echoFound(g.p, row)) return -1
  return canBoard(g) && !g.p.course && g.visiting < 0 && g.nearest() === site ? row : -1
}

export function collectAndReturn(g: Tide, site: number) {
  const row = returnRow(g, site)
  if (row < 0) return -1
  g.discover(site)
  if (!echoFound(g.p, row)) return -1
  g.p.target = drops[row]
  return row
}

export function setAfterglow(g: Tide, site: number, choice: number) {
  const row = aftermathAt(g, site)
  if (row < 0 || !echoFound(g.p, row) || (choice !== 1 && choice !== 2)) return false
  const shift = row * 2
  g.p.afterglow = (g.p.afterglow & ~(3 << shift)) | (choice << shift)
  return true
}
