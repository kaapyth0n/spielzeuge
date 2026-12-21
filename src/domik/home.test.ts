import { describe, expect, it } from 'vitest'
import { combine, putDown, touch } from './actions.ts'
import {
  buy,
  flowers,
  fresh,
  gifts,
  heldByMila,
  location,
  loose,
  outfits,
  prices,
  restore,
  rooms,
  turn,
  type Home,
} from './home.ts'
import { layout } from './layout.ts'

const spread = { w: 1200, h: 630, portrait: false }
const portrait = { w: 640, h: 1120, portrait: true }
const read = (home: Home) => restore(JSON.parse(JSON.stringify(home)))

describe('Мила и Персик', () => {
  it('lets the kitten grow by care in any order, never by repeating one gesture', () => {
    let s = fresh()
    for (let n = 1; n <= 4; n++) {
      for (let k = 0; k < 8; k++) touch(s, 'cat')
      expect(s.hearts).toEqual(['pet'])
      combine(s, 'girl', 'cat')
      expect(s.places.cat?.dock).toBe('arms')
      turn(s, 'kitchen')
      expect(s.places.cat?.dock).toBe('arms')
      combine(s, 'fish', 'bowl')
      turn(s, 'room')
      combine(s, 'bed', 'cat')
      expect(s.hearts).toHaveLength(3)
      expect(s.places.cat?.dock).toBe('bed')
      s = read(s)
      const reward = combine(s, 'yarn', 'cat')
      expect(reward?.coins).toBe(n === 4 ? 4 : 5)
      expect(s.stage).toBe(Math.min(3, n))
      expect(s.hearts).toEqual([])
    }
    expect(s.coins).toBe(19)
  })

  it('keeps prizes usable, prevents overdrafts and duplicates, and has three renewable jobs', () => {
    const s = fresh()
    expect(buy(s, 'bow')).toBe(false)
    expect(combine(s, 'mop', 'leaves')).toBeUndefined()
    combine(s, 'broom', 'leaves')
    combine(s, 'broom', 'leaves')
    expect(s.coins).toBe(3)
    expect(buy(s, 'bow')).toBe(true)
    expect(s.bow).toBe(true)
    expect(buy(s, 'bow')).toBe(false)
    expect(s.coins).toBe(0)
    expect(touch(s, 'broom').select).toBe('broom')
    expect(touch(s, 'broom', true).coins).toBe(3)
    expect(combine(s, 'tracks', 'mop')?.coins).toBe(3)
    turn(s, 'kitchen')
    expect(combine(s, 'waffle', 'berry')?.coins).toBe(4)
    expect(combine(s, 'berry', 'waffle')).toBeUndefined()
    expect(combine(s, 'cat', 'waffle')?.line).toBe('catfood')
    expect(s.topped).toBe(true)
    combine(s, 'waffle', 'girl')
    expect(s.topped).toBe(false)
    turn(s, 'garden')
    for (let b = 0; b < 6; b++) {
      for (const f of flowers) {
        expect(combine(s, 'can', f)?.line).toBe('bloom')
        expect(s.bloomed).toContain(f)
        combine(s, f, 'basket')
      }
      expect(s.bloomed).toEqual([])
      expect(s.picked).toEqual([])
      expect(s.coins).toBe(10 + 8 * (b + 1))
    }
    for (const gift of gifts.slice(1)) {
      const was = s.coins
      expect(buy(s, gift)).toBe(true)
      expect(buy(s, gift)).toBe(false)
      expect(s.coins).toBe(was - prices[gift])
    }
    expect(read(s).gifts).toEqual(gifts)
  })

  it('can change back, hug, sleep together and wake up', () => {
    const s = fresh()
    turn(s, 'closet')
    for (const id of outfits) {
      expect(combine(s, id, 'girl')?.line).toBe(id)
      expect(s.outfit).toBe(id)
    }
    turn(s, 'room')
    combine(s, 'cat', 'girl')
    touch(s, 'bed')
    expect(s.places.cat?.dock).toBe('bed')
    expect(s.places.girl?.dock).toBe('bed')
    expect(s.hearts).toContain('nap')
    touch(s, 'cat')
    touch(s, 'girl')
    expect(s.places).toEqual({})
  })

  it('moves each small prop to another page and keeps it after reload and rotation', () => {
    for (const id of loose) {
      const s = fresh()
      s.gifts = [...gifts]
      turn(s, location(s, id))
      const target = s.room === 'room' ? 'kitchen' : 'room'
      turn(s, target, id)
      for (const dims of [portrait, spread]) {
        const carried = layout(read(s), dims).filter((p) => p.id === id)
        expect(carried, id).toHaveLength(1)
      }
      putDown(s, id, 0.6, 0.81)
      turn(s, 'closet')
      turn(s, target)
      expect(
        layout(read(s), portrait).filter((p) => p.id === id),
        id
      ).toHaveLength(1)
    }
  })

  it('carries one toy through a page turn and releases it on the next page', () => {
    const s = fresh()
    combine(s, 'bunny', 'girl')
    turn(s, 'garden')
    expect(heldByMila(read(s))).toBe('bunny')
    combine(s, 'can', 'girl')
    expect(heldByMila(s)).toBe('can')
    expect(s.places.bunny?.room).toBe('garden')
    putDown(s, 'can', 0.26, 0.77)
    expect(heldByMila(s)).toBeUndefined()
    expect(read(s).places.can).toEqual({ x: 0.26, y: 0.77, room: 'garden' })
  })

  it('has a unique, bounded drawing for each piece even in a full late game', () => {
    for (const dims of [spread, portrait, { w: 1200, h: 566, portrait: false }, { w: 640, h: 720, portrait: true }]) {
      for (const room of rooms) {
        const s = fresh()
        s.room = room
        s.stage = 3
        s.gifts = [...gifts]
        s.bloomed = [...flowers]
        const props = layout(s, dims)
        expect(new Set(props.map((p) => p.id)).size).toBe(props.length)
        for (const p of props) {
          if (p.decoration) continue
          expect(p.x - p.w / 2, p.id).toBeGreaterThanOrEqual(-1)
          expect(p.x + p.w / 2, p.id).toBeLessThanOrEqual(dims.w + 1)
          expect(p.y - p.h, p.id).toBeGreaterThanOrEqual(-15)
          expect(p.y, p.id).toBeLessThanOrEqual(dims.h)
          expect(p.art[2]).not.toMatch(/NaN|undefined/)
        }
      }
    }
  })

  it('recovers partial or corrupt saves and does not invent purchases', () => {
    expect(restore(null)).toEqual(fresh())
    expect(
      restore({
        places: { girl: { room: 'kitchen' }, cat: { room: 'room', dock: 'tower' } },
        hearts: 45,
        level: 90,
        room: 'other',
        bow: true,
        coins: -20,
        gifts: ['toString', 0],
        hair: NaN,
      })
    ).toEqual(fresh())
    const restored = restore({
      stage: 500,
      gifts: ['ball', 'ball'],
      places: { ball: { room: 'garden', x: 10, y: -1 } },
      outfit: 'dino',
      hearts: ['pet', 'pet', 'test'],
      levels: { music: 1000 },
    })
    expect(restored).toMatchObject({
      stage: 3,
      gifts: ['ball'],
      hearts: ['pet'],
      outfit: 'dino',
      places: { ball: { x: 0.96, y: 0.52 } },
      levels: { music: 100 },
    })
  })
})
