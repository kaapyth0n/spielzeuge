import { describe, expect, it } from 'vitest'
import { sites } from './port'
import { changeRoom, roomStep, studioFrame } from './port-indoors'
import { fresh, Tide } from './tide'

function atStudio() {
  const p = { ...fresh(), x: sites[7].x, z: sites[7].z }
  return new Tide(p, { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
}

describe('studio entrance', () => {
  it('frames the room until the first step or turn and never redirects input', () => {
    const game = atStudio()
    expect(changeRoom(game, 7)).toBe(true)
    const p = game.p
    const saved = structuredClone(p)
    p.clock += 30
    expect(studioFrame(game)).toBe(1)
    expect({ ...p, clock: saved.clock }).toEqual(saved)
    roomStep(game, 1 / 60, { x: 1, z: 0, sprint: false })
    expect(p.rx).toBeGreaterThan(0)
    expect(p.rz).toBe(saved.rz)
    expect(studioFrame(game)).toBeLessThan(1)
    p.ra = 0.63
    const angle = studioFrame(game)
    expect(angle).toBeGreaterThan(0)
    expect(p.ra).toBe(0.63)
    p.ra = 0
    expect(studioFrame(game)).toBe(angle)
    p.ra = -1.1
    expect(studioFrame(game)).toBe(0)
  })

  it('keeps the broadcast desk centred on first arrival with two rescued groups', () => {
    const game = atStudio()
    game.p.saved = 3
    game.p.target = 7
    expect(changeRoom(game, 7)).toBe(true)
    expect(studioFrame(game)).toBe(0)
  })

  it('leaves old profiles, resumed sessions and later visits in normal follow mode', () => {
    const game = atStudio()
    expect(changeRoom(game, 7)).toBe(true)
    const restored = new Tide(structuredClone(game.p), game.crew, () => {})
    expect(studioFrame(restored)).toBe(0)
    expect(changeRoom(game, 0)).toBe(true)
    expect(changeRoom(game, 7)).toBe(true)
    expect(studioFrame(game)).toBe(0)
    const older = atStudio()
    older.p.radio.clues |= 4
    expect(changeRoom(older, 7)).toBe(true)
    expect(studioFrame(older)).toBe(0)
  })
})
