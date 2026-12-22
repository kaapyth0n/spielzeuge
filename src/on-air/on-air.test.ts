import { describe, expect, it } from 'vitest'
import atlas from './atlas.json'
import { legs } from './levels'
import { Ride, SOLO } from './ride'
import { fresh, readSave } from './save'
import { beats, Side } from './side'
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
  it('gives the same ride for the same keys', () => {
    const run = () => {
      const ride = new Ride(legs.kai, { players: 3, level: 1, tapes: ['graze', 'ram', 'graze'] })
      for (let i = 0; i < 1500; i++) ride.tick([i % 90 < 8 ? 32 : 0, i % 70 < 30 ? 16 : 1, i % 400 === 0 ? SOLO : 2])
      return JSON.stringify([ride.heroes, ride.foes])
    }
    expect(run()).toBe(run())
  })
})
