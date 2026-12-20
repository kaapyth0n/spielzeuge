import { describe, expect, it } from 'vitest'
import { A, B, D, R, U } from './engine'
import { dockTip, railCue } from './dock-coach'
import { races } from './races'

const race = (seed = 42, count = 1, view?: number) =>
  races('side', { seed, count, view, level: 0, power: 0, hero: 0, fx() {} })

describe('Red Docks riding coach', () => {
  it('can finish real rails using only the visible directions, including at a slower input cadence', () => {
    let tested = 0
    for (let seed = 41; seed <= 65; seed++) {
      const game = race(seed)
      const r = game.race
      const p = r.cars[0]
      const rail = r.branches![0]
      if (!rail) continue
      p.s = rail.s - 74
      p.v = 1.1
      let key = 0
      const steps = new Set<number>()
      for (let tick = 0; tick < 420 && p.s < rail.end; tick++) {
        if (tick % 9 === 0) {
          const cue = railCue(r, p, 'en')?.text ?? ''
          key = cue.startsWith('JUMP')
            ? B
            : cue.includes('HOLD →')
              ? R
              : cue.includes('↑')
                ? U
                : cue.includes('↓')
                  ? D
                  : 0
          if (key) steps.add(key)
        }
        game.tick([key])
      }
      expect(steps, 'seed ' + seed).toEqual(new Set([B, R, U, D]))
      expect(p.branch!.clears, 'seed ' + seed).toBe(1)
      tested++
    }
    expect(tested).toBe(25)
  })

  it('does not cue a forward flip when the rider holds right at takeoff under nitro', () => {
    const game = race()
    const r = game.race
    const p = r.cars[0]
    const rail = r.branches![0]
    p.s = rail.s - 76
    p.v = 1.65
    p.burst = 60
    for (let tick = 0; tick < 90 && p.s < rail.s; tick++) {
      const launch = railCue(r, p, 'en')?.text.startsWith('JUMP')
      game.tick([A | (launch ? B | R : p.jump ? R : 0)])
      expect(p.stunt).toBe(false)
    }
    expect(p.branch!.lane).toBe(rail.id)
  })

  it('distinguishes missed entries from dropped arrow chains and rebinds the keyboard for a remote player', () => {
    const r = race(42, 3).race
    const p = r.cars[2]
    p.s = r.finish
    p.arrived = 3000
    p.place = 5
    expect(dockTip(r, p, 'ru', 2)).toContain('B (P)')
    expect(dockTip(r, p, 'en')).toContain('B (X)')
    expect(dockTip(r, p, 'de')).toContain('gelben Streifen')
    p.branch!.entered = 1
    expect(dockTip(r, p, 'en', 2)).toContain('↑ (I)')
    expect(dockTip(r, p, 'ru', 2)).toContain('↓ (K)')
    expect(dockTip(r, p, 'de', 2)).toContain('Pfeil')
    p.place = 3
    expect(dockTip(r, p, 'en')).toBe('')
  })

  it('counts impacts once per rider and gives the same answer across local and online views', () => {
    const games = [race(42, 2), race(42, 2, 1)]
    for (const g of games) {
      for (let t = 0; t < 3000 && !g.result; t++) g.tick([0, 0])
      const driver = g.race.cars[1]
      expect(dockTip(g.race, driver, 'ru')).toMatch(/Удары о (барьеры|дроны) · \d+\./)
      expect(dockTip(g.race, driver, 'en')).toMatch(/hits · [1-9]\d?\./)
      expect(dockTip(g.race, driver, 'de')).toContain('getroffen')
    }
    const [a, b] = games.map((g) => g.race)
    expect(a.cars).toEqual(b.cars)
    expect(dockTip(a, a.cars[1], 'en')).toEqual(dockTip(b, b.cars[1], 'en'))
  })
})
