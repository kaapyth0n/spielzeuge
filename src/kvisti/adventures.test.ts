import { afterEach, describe, expect, it, vi } from 'vitest'
import { egg, load, newGame, pet, save } from './game.ts'
import { jobs, takeJob, reachGoal, finishJob, previewFusion, combine, exchange, initialRoom } from './adventures.ts'
import { pairsGame, sundaeGame } from './arcade.ts'
import { hasWings, canFly, species } from './pets.ts'
import { cloudPark, platforms } from './clouds.ts'
import { island } from './islands.ts'
import { packetizer } from './online-radio.ts'
import { mixDefaults, preferences, keepMix } from './music.ts'

afterEach(() => vi.unstubAllGlobals())

function local(data: object) {
  let json = JSON.stringify(data)
  vi.stubGlobal('localStorage', {
    getItem: () => json,
    setItem: (_: string, s: string) => {
      json = s
    },
  })
}
describe('Push-to-talk and private microphone test', () => {
  it.each([16000, 32000, 44100, 48000, 96000])(
    'keeps 50 ms packet times across arbitrary capture boundaries at %i Hz',
    (rate) => {
      const frames: Int16Array[] = []
      const write = packetizer(rate, (packet) => frames.push(new Int16Array(packet)))
      for (let i = 0; i < rate;) {
        const size = Math.min(i % 2 ? 127 : 2047, rate - i)
        write(new Float32Array(size).fill(0.25))
        i += size
      }
      expect(frames).toHaveLength(20)
      expect(frames.every((frame) => frame.length === 800 && frame.every((v) => v === 8192))).toBe(true)
      write(new Float32Array(rate / 20).fill(-1.51))
      expect(frames.at(-1)?.[0]).toBe(-32767)
      expect(frames[0][0]).toBe(8192)
    },
  )
})
describe('New and returning players', () => {
  it('migrates homes and keeps per-slot validations independent', () => {
    local({
      pets: [{ kind: 3, stage: 2, wear: 1 }],
      room: [-1, 3, 200, 1, null, 9],
      orders: [0, 1, 3, 4],
      wall: 999,
      records: [7, -1],
      cloudWins: [5, 4, null, 2],
    })
    const game = load()
    expect(game.room).toEqual([initialRoom[0], 3, initialRoom[2], 1, initialRoom[4], 9])
    expect(game.wall).toBe(0)
    expect(game.orders).toEqual([0, 1, 3, 0])
    expect(game.records).toEqual([7, 0, 0, 0])
    expect(game.cloudWins).toEqual([5, 4, 0, 2])
    expect(game.eggNumber).toBe(1)
    game.wall = 5
    save(game)
    expect(load()).toEqual(game)
  })
  it('keeps mute, radio, music and voice levels independent even at zero', () => {
    local({ levels: { voice: 0, radio: 120, effects: -2, music: 61 }, pick: 'bad' })
    const mix = preferences()
    expect(mix).toEqual({ levels: { ...mixDefaults, voice: 0, music: 61 }, pick: 'auto' })
    mix.pick = 'skies'
    mix.levels.radio = 0
    keepMix(mix)
    expect(preferences()).toEqual(mix)
    vi.stubGlobal('localStorage', undefined)
    expect(preferences().levels).toEqual(mixDefaults)
    expect(() => keepMix(mix)).not.toThrow()
  })
  it('requires an offer, a matching goal and a return visit for each unique reward', () => {
    const g = newGame()
    for (const [i, j] of jobs.entries()) {
      expect(reachGoal(g, j.goal)).toBe(false)
      expect(takeJob(g, i)).toBe(true)
      expect(takeJob(g, i)).toBe(false)
      expect(finishJob(g, i)).toBe(false)
      expect(reachGoal(g, j.goal)).toBe(true)
      expect(reachGoal(g, j.goal)).toBe(false)
      expect(finishJob(g, i)).toBe(true)
      expect(finishJob(g, i)).toBe(false)
      expect(pet(g)).toMatchObject({ kind: j.reward, stage: 1, progress: 2 })
    }
    expect(new Set(g.pets.map((p) => p.kind)).size).toBe(jobs.length)
  })
})
describe('Magic machine and safe exchanges', () => {
  it('consumes exactly the selected three only after confirmation', () => {
    const g = newGame()
    for (const n of [0, 1, 7, 0, 2]) egg(g, n)
    const [a, b, phoenix, twin, d] = g.pets
    const picks = [a, b, d]
    const before = structuredClone(g)
    expect(previewFusion(g, [a, b])).toBeUndefined()
    expect(previewFusion(g, [a, a, b])).toBeUndefined()
    expect(previewFusion(g, [a, b, phoenix])).toBeUndefined()
    const result = previewFusion(g, picks)!
    expect(previewFusion(g, [b, d, a])).toEqual(result)
    expect(result.stage).toBe(2)
    expect(combine(g, picks, result.kind + 1)).toBe(false)
    expect(g).toEqual(before)
    expect(combine(g, picks, result.kind)).toBe(true)
    expect(pet(g)).toEqual(result)
    expect(g.pets).toHaveLength(3)
    expect(g.pets[0]).toBe(phoenix)
    expect(g.pets[1]).toBe(twin)
    expect(combine(g, picks, result.kind)).toBe(false)
    egg(g)
    expect(g.pets.at(-1)?.kind).toBe(5)
  })
  it('always offers a new species, even if three machine pets are used', () => {
    const g = newGame()
    for (const n of [13, 14, 12]) egg(g, n)
    const result = previewFusion(g, g.pets)!
    expect(species[result.kind]).toEqual('fairycat')
    expect(canFly(result)).toBe(true)
    for (const [kind, name] of species.entries()) {
      expect(canFly({ kind, stage: 1 })).toBe(false)
      expect(canFly({ kind, stage: 2 })).toBe(hasWings(kind))
      expect(hasWings(kind)).toBe(['owl', 'dragon', 'phoenix', 'fairycat', 'manta', 'pegasus'].includes(name))
    }
  })
  it('cancels exchanges on stale data or a duplicate slot and preserves identical twins', () => {
    const g = newGame()
    for (const n of [0, 1, 1, 7]) egg(g, n)
    const [a, b, twin, phoenix] = g.pets
    const offer = structuredClone([a, twin])
    const other = [{ kind: 8, stage: 2, wear: 1, progress: 3 }]
    expect(exchange(g, [a, twin], offer, [])).toBe(false)
    expect(exchange(g, [a, twin], offer, [phoenix])).toBe(false)
    expect(exchange(g, [a, twin], offer, Array(4).fill(other[0]))).toBe(false)
    expect(exchange(g, [a, a], [a, a], other)).toBe(false)
    expect(exchange(g, [a, phoenix], [a, phoenix], other)).toBe(false)
    expect(exchange(g, offer, offer, other)).toBe(false)
    twin.progress = 2
    expect(exchange(g, [a, twin], offer, other)).toBe(false)
    twin.progress = 0
    expect(exchange(g, [a, twin], offer, other)).toBe(true)
    expect(g.pets).toEqual([b, phoenix, ...other])
    expect(g.pets[0]).toBe(b)
    expect(pet(g)).toEqual(other[0])
    expect(pet(g)).not.toBe(other[0])
  })
})
describe('Islands, clouds and games', () => {
  it('starts on motion, never counts the same shell twice and pauses after a win or timeout', () => {
    const map = island(5)
    expect(map.blocked(0, 12)).toBe(false)
    expect(map.blocked(-6, -6)).toBe(true)
    expect(map.blocked(18, 9)).toBe(true)
    expect(map.update(1, 0, 0, 12, 0, false).time).toBe(0)
    expect(map.update(0.1, 0, 5, 6, 0, true).count).toBe(0)
    for (const [i, [x, z]] of [
      [0, 6],
      [9, 2],
      [5, -9],
      [-6, -8],
      [-11, 1],
    ].entries()) {
      expect(map.blocked(x, z)).toBe(false)
      for (let j = 0; j < 2; j++) expect(map.update(0.1, x, 0, z, 0, true).count).toBe(i + 1)
    }
    const done = map.update(0.1, 0, 0, 0, 0, false)
    expect(done.finished).toBe(true)
    expect(map.update(3, 0, 0, 0, 0, true).time).toBe(done.time)
    map.dispose()
    const grove = island(6)
    expect(grove.update(80, 0, 0, 12, 0, false).time).toBe(0)
    expect(grove.update(43, 0, 0, 12, 0, true).finished).toBe(true)
    grove.dispose()
  })
  it.each([5, 6] as const)('leads a walker or rider around obstacles on island %i', (area) => {
    // Follow the arrow at different turn rates and firefly phases. There
    // are no hard-coded waypoints or corrective turns in the test player.
    for (const delay of [0, 1.3, 11.22])
      for (const interval of [8, 16, 32])
        for (const speed of [5.5, 9]) {
          const map = island(area)
          const radius = speed === 9 ? 0.75 : 0.39
          let x = 0,
            z = 12
          const yaw = 1.8
          let result = map.update(delay, x, 0, z, yaw, false)
          for (let n = 0; !result.finished && n < 43 * 60; n += interval) {
            const heading = result.direction - yaw
            const dx = (speed * Math.sin(heading)) / 60,
              dz = (-speed * Math.cos(heading)) / 60
            for (let i = 0; i < interval && !result.finished; i++) {
              if (!map.blocked(x + dx, z, radius)) x += dx
              if (!map.blocked(x, z + dz, radius)) z += dz
              result = map.update(1 / 60, x, 0, z, yaw, true)
            }
          }
          map.dispose()
          expect(result.count, [delay, interval, speed].join('/')).toBe(5)
        }
  })
  it('advances difficulty, carries the rider, melts unstable tiles and restores them on reset', () => {
    expect([0, 1, 2, 3].map((i) => platforms(i).length - 1)).toEqual([6, 9, 12, 16])
    const course = cloudPark(3)
    const before = course.tiles[1].x
    const shift = course.update(0.25, 1)
    expect(shift).not.toEqual(0)
    expect(course.tiles[1].x).toBeCloseTo(before + shift)
    course.update(2, 2)
    expect(course.tiles[2].life).toBe(0)
    expect(course.tiles[3].safe).toBe(true)
    course.reset()
    expect(course.tiles[2].life).toBe(1)
    expect(course.tiles[1].x).toBe(before)
  })
  it('guards mismatched cards, locks matches and counts only full turns', () => {
    const g = pairsGame()
    const kinds = new Set(g.deck)
    expect(kinds.size).toBe(6)
    expect(g.flip(0)).toBe('first')
    expect(g.flip(0)).toBeUndefined()
    expect(g.flip(g.deck.findIndex((n) => n !== g.deck[0]))).toBe('miss')
    expect(g.flip(2)).toBeUndefined()
    g.open.length = 0
    for (const kind of kinds) {
      const i = g.deck.indexOf(kind)
      expect(g.flip(i)).toBe('first')
      expect(g.flip(g.deck.lastIndexOf(kind))).toBe(g.found.size === 12 ? 'win' : 'pair')
      expect(g.flip(i)).toBeUndefined()
    }
    expect(g.turns).toBe(7)
  })
  it('fills three progressively taller cones in order and pays out once', () => {
    const g = sundaeGame()
    for (const [n, order] of g.orders.entries()) {
      expect(order).toHaveLength(n + 2)
      expect(g.scoop((order[0] + 1) % 5)).toBe('miss')
      g.advance()
      expect(g.n).toBe(n)
      for (const [i, k] of order.entries())
        expect(g.scoop(k)).toBe(i < order.length - 1 ? 'added' : n === 2 ? 'win' : 'served')
      expect(g.scoop(order[0])).toBeUndefined()
      g.advance()
    }
    expect(g.mistakes).toBe(3)
  })
})
