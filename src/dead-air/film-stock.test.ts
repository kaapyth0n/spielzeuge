import { describe, expect, it } from 'vitest'
import { eventScene, harbourTitle, portScene } from './cut-list'
import { filmPair, filmPrint, firstLightPlate, interceptClip } from './film-stock'
import { chapters, modes } from './story'

const prints = Object.keys(import.meta.glob('/public/dead-air/film/*.webp', { query: '?url' }))
const heroes = [0, 1, 2]

describe('Between stations', () => {
  it('keeps the two starts separate with no archived screenshots for any match entrance', () => {
    expect(prints.length).toBeGreaterThan(0)
    for (const mode of modes) expect(prints.some((name) => name.endsWith('/' + mode + '-in.webp'))).toBe(false)
    const debut = (coast: boolean) => eventScene('drive', 'in', 'local', 1, undefined, coast).premiere
    expect(debut(true)).not.toBe(debut(false))
  })

  it('ships both orientations of every ending, route, delivery and location, with no orphaned plates', () => {
    const referenced = new Set<string>()
    const add = (frame: Parameters<typeof filmPair>[0]) => {
      for (const url of Object.values(filmPair(frame))) {
        expect(url).toMatch(/\.webp\?roll=[a-f0-9]{12}$/)
        referenced.add('/public' + url.split('?')[0])
      }
    }
    for (const actor of heroes) {
      for (const mode of modes)
        for (const phase of ['win', 'loss'] as const) {
          add(eventScene(mode, phase, 'local', actor))
          add(eventScene(mode, phase, 'story', actor))
        }
      add({ ...portScene('wing', harbourTitle), actor })
      add({ ...portScene('delivery', harbourTitle), parcel: actor })
    }
    for (const place of [
      'studio',
      'diner',
      'garage',
      'cinema',
      'metro',
      'dispatch',
      'date',
      'return',
      'bridge',
      'safe',
      'broadcast',
      'finale',
    ] as const)
      add(portScene(place, harbourTitle))
    for (const phase of ['in', 'win'] as const) add({ shot: 'seat', phase })
    expect([...referenced].sort()).toEqual(prints.sort())
  })

  it('keeps the object from each tape in the next chapter and the rider in a race', () => {
    const keys = [
      'brawl-win-2',
      'side-proof',
      'jump-proof',
      'top-proof',
      'duel-win',
      'run-win',
      'drive-proof',
      'fly-proof',
    ]
    for (const [i, { mode }] of chapters.entries()) {
      const ending = filmPair(eventScene(mode, 'win', 'story', 2))
      expect(ending.wide).toContain('/' + keys[i] + '.webp?')
      expect(ending.wide).toBe(filmPrint(mode, 'win', 2, true))
    }
    for (const mode of ['drive', 'side', 'fly', 'top'] as const) {
      const urls = heroes.map((actor) => filmPair(eventScene(mode, 'win', 'local', actor)).wide)
      expect(new Set(urls).size).toBe(3)
    }
  })

  it('updates both forms of a radio clip or prologue shot together', () => {
    for (const [a, b] of [
      [firstLightPlate(6), firstLightPlate(6, true)],
      [interceptClip('air', 'mp4'), interceptClip('air', 'webp')],
    ]) {
      expect(a).toMatch(/\?roll=[a-f0-9]{12}$/)
      expect(a.split('?')[1]).toBe(b.split('?')[1])
    }
  })
})
