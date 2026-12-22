import { describe, expect, it } from 'vitest'
import atlas from './atlas.json'
import { seat } from './controls'
import { legs } from './levels'
import { Ride, SOLO } from './ride'
import { fresh, readSave } from './save'
import { beatPx, beats, Side } from './side'
import { takes } from './voice-lines'

const source = Object.entries(import.meta.glob<string>('./*.ts', { query: '?raw', import: 'default', eager: true }))
  .filter(([f]) => !f.endsWith('.test.ts') && f !== './voice-lines.ts')
  .map(([, text]) => text)
  .join('\n')
const files = new Set(Object.keys(import.meta.glob('/public/on-air/art/*.webp')).map((f) => f.split('/').pop()))

describe('save', () => {
  it('comes back the way it was written', () => {
    const save = { ...fresh(2), at: 'kai' as const, open: ['prologue' as const, 'kai' as const], tape: 'ram' as const, finished: false }
    expect(readSave(JSON.stringify(save))).toEqual(save)
  })
  it('survives damaged storage', () => {
    for (const bad of [null, '', '{', '[]', '7', '{"at":"moon"}']) expect(readSave(bad)).toBeUndefined()
    const odd = readSave('{"at":"under","open":"all","level":9,"tape":5,"answers":[1]}')
    expect(odd).toMatchObject({ at: 'under', open: ['prologue', 'under'], level: 1, tape: 'graze', answers: {} })
  })
})

describe('script', () => {
  it('plays every recorded line somewhere', () => {
    expect(takes.filter((t) => !source.includes(`'${t.id}'`)).map((t) => t.id)).toEqual([])
  })
  it('only asks for drawings that exist', () => {
    const names = [...source.matchAll(/art: '([\w-]+)'|(?:Sprite|picture)\('([\w-]+)'\)/g)].map((m) => m[1] ?? m[2])
    expect(names.length).toBeGreaterThan(20)
    expect([...new Set(names)].filter((n) => !files.has(n + '.webp'))).toEqual([])
    expect(Object.keys(atlas).filter((n) => !files.has(n + '.webp'))).toEqual([])
  })
})

describe('rules', () => {
  it('ends the music for a rider who does nothing', () => {
    const ride = new Ride(legs['kai-1'], { players: 1, level: 1, tapes: ['graze'] })
    while (!ride.result && ride.t < 6000) ride.tick([0])
    expect(ride.result).toBe('lost')
    const side = new Side(1)
    while (!side.result) side.tick(0)
    expect(side.result).toBe('lost')
  })
  it('keeps the prologue safe', () => {
    const ride = new Ride(legs['pro-1'], { players: 1, level: 2, tapes: ['graze'], gentle: true })
    while (!ride.result && ride.t < 12000) ride.tick([0])
    expect(ride.result).toBe('won')
  })
  it('starts again at the last checkpoint under the bridge', () => {
    const side = new Side(0, 1)
    expect(side.beat).toBeCloseTo(64)
    expect(side.beat).toBeLessThan(beats)
  })
  it('lands every ramp under the bridge on the road', () => {
    const ramps = new Side(1).items.filter((o) => o.kind === 'ramp')
    expect(ramps.length).toBeGreaterThan(3)
    for (const ramp of ramps) {
      const side = new Side(1)
      side.x = ramp.x - 60
      const seen: string[] = []
      while (side.x < ramp.x + beatPx * 1.95) {
        side.tick(0)
        seen.push(...side.drain().map((e) => e.type))
      }
      expect(seen, `ramp at beat ${Math.round(ramp.x / beatPx)}`).toContain('land')
      expect(seen).not.toContain('splash')
    }
  })
  it('does not carry three idle friends to the finish', () => {
    const ride = new Ride(legs['kai-1'], { players: 3, level: 1, tapes: [] })
    while (!ride.result && ride.t < 60 * 180) ride.tick([0, 0, 0])
    expect(ride.result).toBe('lost')
  })
  it('gives the same ride for the same keys', () => {
    const run = () => {
      const ride = new Ride(legs.kai, { players: 3, level: 1, tapes: ['graze', 'ram', 'graze'] })
      for (let i = 0; i < 1500; i++) ride.tick([i % 90 < 8 ? 32 : 0, i % 70 < 30 ? 16 : 1, i % 400 === 0 ? SOLO : 2])
      return JSON.stringify([ride.heroes, ride.foes])
    }
    expect(run()).toBe(run())
  })
})

describe('gamepads', () => {
  it('leave the keyboard to the first of three and keep their seats', () => {
    expect([seat(0, 3, 2), seat(1, 3, 2)]).toEqual([1, 2])
    // The second pad drops out for a moment and comes back.
    expect(seat(0, 3, 1)).toBe(1)
    expect([seat(0, 3, 2), seat(1, 3, 2)]).toEqual([1, 2])
    // A third pad arriving later takes the free seat.
    expect(seat(2, 3, 3)).toBe(0)
  })
  it('all steer the only rider', () => {
    expect([seat(0, 1, 2), seat(3, 1, 2)]).toEqual([0, 0])
  })
})
