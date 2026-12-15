import { it, expect, describe } from 'vitest'
import { DockRun, readDock, districtAt } from './dock-run'
import { races } from './races'
import type { Setup } from './engine'

const entry: Setup = { count: 1, hero: 0, power: 0, level: 0, seed: 42973, dockLights: 0, fx() {} }
const course = (extra: Partial<Setup> = {}) => races('side', { ...entry, ...extra })
describe('A voice on the docks', () => {
  it('migrates saves without lighting windows or giving access to a missing tape', () => {
    for (const dockLights of [undefined, 0, -1, 1.5, 8, Infinity]) {
      expect(readDock({ dockLights, dockGold: true, dockCut: 1 })).toEqual(readDock())
    }
    expect(readDock({ dockLights: 6, dockGold: true, dockCut: 2 })).toEqual({ ...readDock(), dockLights: 6 })
    expect(readDock({ dockLights: 7, dockGold: true, dockCut: 3 })).toEqual({
      dockLights: 7,
      dockGold: true,
      dockCut: 0,
    })
    expect(readDock({ dockLights: 7, dockCut: 2 }).dockCut).toBe(2)
  })
  it('keeps observers out of rooms, the league, non-opted story races, other roads and crew play', () => {
    for (const extra of [
      { count: 3 },
      { count: 2, team: true },
      { view: 0 },
      { league: true, pick: 0 },
      { dockLights: undefined },
    ]) {
      expect(course(extra).race.dock).toBeUndefined()
    }
    for (const mode of ['top', 'drive'] as const) expect(races(mode, entry).race.dock).toBeUndefined()
  })
  it('recovers the middle transmission with no barriers and leaves every placing untouched', () => {
    // A recorded 200 ms input stream on a course with no pump station
    // barriers or rails. Crossing a low drone cleanly under power works.
    const buttons =
      'gggggg00w4ggg00wkggg0gggog00000ggogg00000wkg000ggwkggg0gggg8800gggg800gggg0080gggg0000ooggg00000ooggg0088gggg0088ggggg00088ggggg8800gggg0088ggw4ggg0wkggg00ggoog0000gwkg000gwkggg0gggogg000w4ggg00gwk00o8ggg00000000000'
    const g = course()
    const silent = course({ dockLights: undefined })
    const r = g.race,
      d = r.dock!,
      p = r.cars[0]
    expect(r.gates.some((m) => districtAt(r, m.s) === 1 && m.type === 'block')).toBe(false)
    const lit: number[][] = []
    for (const mask of buttons)
      for (let j = 0; j < 12 && !g.result; j++) {
        const key = parseInt(mask, 36)
        g.tick([key])
        silent.tick([key])
        if (r.t === d.pulse) lit.push([d.last, d.move])
      }
    expect(lit).toEqual([
      [0, 1],
      [1, 4],
      [2, 1],
    ])
    expect(g.result?.won).toBe(true)
    expect(silent.result).toEqual(g.result)
    expect(silent.race.cars).toEqual(r.cars)
    const tape = readDock()
    expect(d.finish(p, tape)).toEqual('dock-complete')
    expect(tape.dockLights).toBe(7)
    expect(tape.dockGold).toBe(false)
  })
  it('banks a fragment on any finish and keeps an interrupted run out of the save', () => {
    const p = course().race.cars[0],
      tape = readDock(),
      d = new DockRun(0)
    d.lights = 6
    expect(d.finish(p, tape)).toBe('dock-finish')
    expect(tape.dockLights).toBe(0)
    p.arrived = 3000
    p.place = 4
    expect(d.finish(p, tape)).toBe('dock-part')
    expect(tape.dockLights).toBe(6)
    const later = new DockRun(tape.dockLights)
    later.lights = 1
    later.moves = 7
    p.place = 1
    expect(later.finish(p, tape)).toBe('dock-complete')
    expect(tape.dockGold).toBe(false)
    later.lights = 7
    expect(later.finish(p, tape)).toBe('dock-again')
    expect(tape.dockGold).toBe(true)
  })
})
