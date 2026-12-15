import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  afterChoice,
  aftermathAt,
  canPinEcho,
  collectAndReturn,
  echoFound,
  echoSites,
  pinEcho,
  residentNear,
  returnRow,
  setAfterglow,
} from './cab-aftermath'
import { board, cabMarks, drops, stops } from './cab-lines'
import { clearView, open, pt, sites } from './port'
import { fresh, readPort, Tide, type Port } from './tide'

const game = (row: number, patch: Partial<Port> = {}) => {
  const { x, z } = sites[drops[row]]
  const p = { ...fresh(), x, z, dispatch: 511, taxi: 7, ...patch }
  const crew = { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }
  return new Tide(p, crew, () => {})
}
const restore = (save: unknown) => {
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(save) })
  return readPort()
}
afterEach(() => vi.unstubAllGlobals())

describe('People at the far end of a night cab ride', () => {
  const all = (1 << 14) | (1 << 15) | (1 << 16)
  it.each([0, 1, 2])('faces the person on arrival, keeps an unrelated marker and leaves a way home (%i)', (row) => {
    const { x, z } = sites[stops[row]]
    const g = game(row, { x, z, target: 8 })
    const { p } = g
    const site = drops[row]
    expect(aftermathAt(g, site)).toBe(-1)
    expect(board(g, stops[row])).toBe(site)
    expect(aftermathAt(g, site)).toBe(row)
    expect(aftermathAt(g, stops[row])).toBe(-1)
    expect(p.target).toBe(8)
    const mark = cabMarks[row]
    expect(p.yaw).toBeCloseTo(Math.atan2(mark.x - p.x, mark.z - p.z))
    expect(Math.cos(p.bearing - Math.atan2(mark.x - p.x, p.z - mark.z))).toBeGreaterThan(0.9)
    expect(board(g, site)).toBe(stops[row])
    expect(p.target).toBe(8)
    expect(pt(p.x, p.z)).toEqual(pt(x, z))
    expect(setAfterglow(g, site, 1)).toBe(false)
  })
  it.each([0, 1, 2])('can reach resident %i from the side, without extending fast travel', (row) => {
    const site = drops[row]
    const mark = cabMarks[row]
    const g = game(row)
    expect(residentNear(g)).toBe(-1)
    const seen = new Set<number>()
    for (let j = 0; j < 32; j++) {
      const angle = (j * Math.PI) / 16
      const x = mark.x + (row ? -0.55 : 0.55) + Math.sin(angle) * 1.32
      const z = mark.z + Math.cos(angle) * 1.32
      if (!open(x, z, false) || !clearView(mark, { x, z }, false)) continue
      Object.assign(g.p, { x, z })
      seen.add(g.nearest())
      expect(aftermathAt(g, site)).toBe(row)
      if (g.nearest() === site) continue
      expect(residentNear(g)).toBe(row)
      expect(board(g, site)).toBe(-1)
      expect(pinEcho(g, site)).toBe(true)
      g.p.found |= 1 << echoSites[row]
      expect(setAfterglow(g, site, 1)).toBe(true)
      g.p.found = 0
    }
    expect(seen).toEqual(new Set([-1, site]))
  })
  it.each([0, 1, 2])('makes the visit optional and keeps earlier recordings usable (%i)', (row) => {
    const site = drops[row]
    const p = restore({ ...game(row).p, found: all, known: all, target: 10, afterglow: undefined })
    const g = game(row, p)
    const before = { ...g.p }
    expect(afterChoice(g.p, row)).toBe(0)
    expect(canPinEcho(g, site)).toBe(false)
    expect(pinEcho(g, site)).toBe(false)
    for (const choice of [0, 3, -1, 1.5, NaN]) expect(setAfterglow(g, site, choice)).toBe(false)
    for (const choice of [1, 1, 2, 1]) {
      expect(setAfterglow(g, site, choice)).toBe(true)
      expect(afterChoice(restore(g.p), row)).toBe(choice)
      expect(g.p).toEqual({ ...before, afterglow: choice << (row * 2) })
      expect(g.crew.cash + g.crew.xp).toBe(0)
    }
  })
  it('keeps only real pairs of fares and memories through reload, including sparse routes', () => {
    const save = { ...game(1).p, saved: 7, landing: 21, found: all, afterglow: 25 }
    expect(restore(save).afterglow).toBe(25)
    expect(restore({ ...save, dispatch: 8 | 256 }).afterglow).toBe(17)
    expect(restore({ ...save, taxi: 2 }).afterglow).toBe(8)
    expect(restore({ ...save, found: 1 << 15 }).afterglow).toBe(16)
    expect(restore({ ...save, afterglow: 29 }).afterglow).toBe(17)
    for (const invalid of [undefined, -2, 1.5, 67, '25', [1, 2]]) {
      const p = restore({ ...save, afterglow: invalid })
      expect([p.saved, p.landing, p.taxi, p.afterglow]).toEqual([7, 21, 7, 0])
    }
  })
  it('never confuses an active phone, a nearby shelter or an unfinished task with a visit', () => {
    const site = drops[1]
    for (const patch of [
      { taxi: 5 },
      { ride: true },
      { out: 3 },
      { escort: 0 },
      { job: 0 },
      { train: 1 },
      { below: true },
      { room: 1 as const },
      { radio: { ...fresh().radio, on: true } },
      { ...pt(sites[2].x, sites[2].z) },
    ]) {
      const g = game(1, patch)
      const before = { ...g.p }
      expect(aftermathAt(g, site)).toBe(-1)
      expect(pinEcho(g, site)).toBe(false)
      g.p.found = all
      expect(setAfterglow(g, site, 1)).toBe(false)
      expect(g.p).toEqual({ ...before, found: all })
    }
    const g = game(1, { course: 3, target: 2 })
    expect(pinEcho(g, site)).toBe(false)
    g.p.course = 0
    g.visiting = 1
    expect(pinEcho(g, site)).toBe(false)
    expect(g.p.target).toBe(2)
    expect(g.p.known).toBe(0)
  })
  it.each([0, 1, 2])('collects echo %i once and marks the resident only on request', (row) => {
    const echo = echoSites[row]
    const { x, z } = sites[echo]
    const start = { x, z, target: 8, taxi: 1 << row }
    const g = game(row, start)
    const discover = vi.spyOn(g, 'discover')
    expect(returnRow(g, echo)).toBe(row)
    expect(collectAndReturn(g, echo)).toBe(row)
    expect(restore(g.p).target).toBe(drops[row])
    expect(g.p.found).toBe(1 << echo)
    expect(g.p.afterglow).toBe(0)
    expect(returnRow(g, echo)).toBe(-1)
    expect(collectAndReturn(g, echo)).toBe(-1)
    expect(discover).toHaveBeenCalledOnce()
    expect([g.crew.xp, g.crew.cash]).toEqual([60, 40])
    const keep = game(row, start)
    keep.discover(echo)
    expect(keep.p.target).toBe(8)
    expect(keep.p.found).toBe(g.p.found)
  })
  it('rejects stale, wrong and busy return actions without touching a route or a tape', () => {
    const echo = 16
    const { x, z } = sites[echo]
    for (const patch of [
      { taxi: 5 },
      { course: 3 },
      { escort: 1 },
      { ride: true },
      { out: 3 },
      { job: 1 },
      { radio: { ...fresh().radio, on: true } },
      { x: sites[14].x, z: sites[14].z },
    ]) {
      const g = game(1, { x, z, target: 8, ...patch })
      expect(returnRow(g, echo)).toBe(-1)
      expect(collectAndReturn(g, echo)).toBe(-1)
      expect([g.p.target, g.p.known, g.p.found, g.crew.xp]).toEqual([8, 0, 0, 0])
    }
    const g = game(1, { x, z, target: 8 })
    g.visiting = 0
    expect(collectAndReturn(g, echo)).toBe(-1)
    g.visiting = -1
    for (const id of [-1, 1, 17, 27, NaN]) expect(collectAndReturn(g, id)).toBe(-1)
    expect([g.p.target, g.p.known, g.p.found, g.crew.xp]).toEqual([8, 0, 0, 0])
  })
  it('can take the echo before answering the lamp and leaves a new marker intact', () => {
    const g = game(2, { x: 91, z: -14, target: 15, rangeLights: 1 })
    expect(g.nearest()).toBe(15)
    g.discover(15)
    g.p.target = 7
    g.pulse()
    expect([g.p.rangeLights, g.p.target, g.p.found]).toEqual([2, 7, 1 << 15])
    expect([g.crew.xp, g.crew.cash]).toEqual([150, 100])
  })
  it('keeps the dock lead when the lamp answers outside pickup range and preserves both rewards', () => {
    const g = game(2, { rangeLights: 1 })
    const site = drops[2]
    const beacon = echoSites[2]
    expect(pinEcho(g, site)).toBe(true)
    Object.assign(g.p, pt(83, -14))
    expect(g.nearest()).toBe(-1)
    g.pulse()
    expect([g.p.rangeLights, g.p.target, g.p.found]).toEqual([2, beacon, 0])
    expect([g.crew.xp, g.crew.cash]).toEqual([90, 60])
    const p = restore(g.p)
    expect(p.target).toBe(beacon)
    Object.assign(g.p, pt(91, -14))
    expect(g.nearest()).toBe(beacon)
    g.discover(beacon)
    g.discover(beacon)
    expect(g.p.target).toBe(g.goal())
    expect(echoFound(g.p, 2)).toBe(true)
    expect([g.crew.xp, g.crew.cash]).toEqual([150, 100])
    const earlier = game(2, { taxi: 3, x: 83, z: -14, rangeLights: 1, target: 15 })
    earlier.pulse()
    expect(earlier.p.target).toBe(earlier.goal())
    expect(earlier.p.rangeLights).toBe(2)
  })
})
