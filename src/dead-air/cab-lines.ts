import { translations, script } from './voice-lines'
import type { Mode } from './engine'
import type { Port, Tide } from './tide'
import { sites } from './port'
import { line, tracks } from './story'

export const stops = [3, 19, 13],
  drops = [4, 1, 2]
export const cabMarks = [
  { x: -27.97, z: -36.61 },
  { x: -75.34, z: -52.17 },
  { x: 76.33, z: -52.36 },
]
export const signs = ['07', 'M', '✦']
export const services = ['jump', 'run', 'fly'] as const
export function callBits(mode: Mode, mask: number) {
  const offset = services.findIndex((v) => v === mode)
  return offset < 0 ? 0 : (mask & 7) << (3 * offset)
}
export const liveLines = (n: number) => (n | (n >> 3) | (n >> 6)) & 7
export const tapeAt = (p: Port, i: number) => (p.dispatch >> i) & 0b1001001
export const complete = (p: Port, i: number) => !!(p.taxi & (1 << i))
export const lineAt = (p: Port, site: number) => {
  const row = stops.indexOf(site)
  if (row >= 0 && tapeAt(p, row)) return row
  const to = drops.indexOf(site)
  return to >= 0 && complete(p, to) ? to : -1
}
export const otherEnd = (i: number, at: number) => (stops[i] === at ? drops[i] : stops[i])
export function canBoard(g: Tide) {
  const p = g.p
  return (
    !p.below &&
    !p.room &&
    p.escort < 0 &&
    p.job < 0 &&
    p.out < 0 &&
    p.train < 0 &&
    !p.radio.on &&
    !g.battle.active &&
    !g.battle.outcome &&
    !g.patrol.threat &&
    !g.loft.active &&
    !g.leap.elevated &&
    !p.ride
  )
}
export function board(g: Tide, at: number) {
  const p = g.p,
    i = lineAt(p, at)
  if (i < 0 || !complete(p, i) || !canBoard(g) || g.nearest() !== at) return -1
  const goal = otherEnd(i, at)
  p.x = sites[goal].x
  p.z = sites[goal].z
  if (goal === drops[i]) {
    const mark = cabMarks[i]
    p.bearing = Math.atan2(mark.x - p.x, p.z - mark.z) - (i ? 0.36 : 0.19)
    p.yaw = Math.atan2(mark.x - p.x, mark.z - p.z)
  } else {
    p.bearing = p.z > 0 ? 0 : Math.PI
    p.yaw = p.z > 0 ? Math.PI : 0
  }
  g.vx = g.vz = g.speed = 0
  g.kit.clear()
  g.leap.reset()
  g.grace = 3
  if (p.target === at) p.target = goal
  return goal
}
export const frequency = line(...translations('city-taxi'))
export function receipt(mode: Mode, mask: number) {
  const n = callBits(mode, mask)
  const list = stops.flatMap((id, i) => (n & (73 << i) ? [sites[id].name] : []))
  if (!list.length) return
  return line(
    'Таксофон · ' + list.map((s) => s.ru).join(' / ') + ' · Метка в журнале порта (H)',
    'Telefon · ' + list.map((s) => s.de).join(' / ') + ' · Ziel im Hafenlog (H)',
    'Payphone · ' + list.map((s) => s.en).join(' / ') + ' · Pin in the port log (H)'
  )
}
export const exchange = [
  {
    caller: line(...translations('city-tamara')),
    question: script['cab-tamara-call'],
    clues: [script['roof-doors'], script['cab-tamara-drone'], script['cab-tamara-barge']],
    hint: script['cab-tamara-hint'],
    home: script['cab-tamara-home'],
  },
  {
    caller: line(...translations('city-raf')),
    question: script['cab-raf-call'],
    clues: [script['roof-stairs'], script['cab-raf-drone'], script['cab-raf-barge']],
    hint: script['cab-raf-hint'],
    home: script['cab-raf-home'],
  },
  {
    caller: line(...translations('city-yun')),
    question: script['cab-yun-call'],
    clues: [script['roof-rain'], script['cab-yun-drone'], script['cab-yun-barge']],
    hint: script['cab-yun-hint'],
    home: script['cab-yun-home'],
  },
]
export const fragment = (i: number, j: number) => ({ name: tracks[services[j]][0], detail: exchange[i].clues[j] })
// One clue is enough. Other approaches add the witnesses themselves,
// even after the fare has been reunited. No rewards on a repeated call.
export function dispatch(g: Tide, site: number, to: number) {
  const p = g.p,
    i = lineAt(p, site)
  if (
    i < 0 ||
    site !== stops[i] ||
    !tapeAt(p, i) ||
    g.nearest() !== site ||
    p.below ||
    complete(p, i) ||
    !drops.includes(to)
  )
    return -1
  if (to !== drops[i]) return 0
  p.taxi |= 1 << i
  g.gain(45, 35)
  return 1
}
