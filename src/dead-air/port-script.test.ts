import { describe, expect, it } from 'vitest'
import { fresh, Tide } from './tide'
import { clue } from './port-probe-scan'
import { actIndex, airRoute, followLead, investigation, invite, lastLine, leads, onAir } from './port-script'

const night = () => new Tide(fresh(), { hero: 1, gear: [], relations: Array(6).fill(0), cash: 0, xp: 0 }, () => {})

describe('Route 07', () => {
  it('starts on the two calls and keeps the signal off the map until the tape is heard', () => {
    const g = night(),
      p = g.p
    expect(actIndex(p)).toBe(0)
    expect(
      leads(g)
        .map((l) => l.site)
        .sort()
    ).toEqual([0, 7])
    expect(lastLine(p)).toBe('cue-glass')
    p.radio.clues |= clue.tape
    expect(actIndex(p)).toBe(1)
    const phone = investigation(p)!
    expect(phone.signal).toBe(0)
    p.escort = 0
    expect(followLead(g, phone)).toBe(false)
    expect(airRoute(p)).toBeUndefined()
    p.escort = -1
    expect(followLead(g, phone)).toBe(true)
    expect(airRoute(p)?.name.en).toBe('West warehouse')
    expect(p.radio.marks).toHaveLength(0)
    p.radio.bus = 1
    expect(airRoute(p)).toBeUndefined()
    expect(investigation(p)?.site).toBe(9)
    p.radio.clues |= clue.ticket
    expect(investigation(p)?.signal).toBe(1)
    p.radio.relay = 2
    expect(investigation(p)?.signal).toBe(2)
  })
  it('accepts a cabinet-first detour and does not invent a reply from Vera', () => {
    const p = night().p
    p.radio.relay = 1
    expect(investigation(p)?.signal).toBe(0)
    expect(actIndex(p)).toBe(2)
    expect(invite(p)).toBe(false)
    p.radio.bus = 2
    expect(investigation(p)?.signal).toBe(2)
    expect(lastLine(p)).not.toBe('cue-line')
  })
  it('opens the studio after any two groups and keeps the last one on the route', () => {
    const g = night()
    for (const mask of [1, 2, 4, 3, 5, 6]) {
      g.p.saved = mask
      const pair = [3, 5, 6].includes(mask)
      expect(onAir(g.p)).toBe(pair)
      expect(actIndex(g.p)).toBe(pair ? 2 : 1)
      expect(leads(g).filter((l) => l.site !== undefined && l.site < 3).length).toBe(pair ? 1 : 2)
    }
  })
  for (const order of ['CVE', 'CEV', 'ECV', 'EVC', 'VCE', 'VEC']) {
    it('resolves the crossing, Vera and the broadcast in order ' + order, () => {
      const g = night(),
        p = g.p
      p.saved = 5
      p.radio.bus = p.radio.relay = 1
      for (const event of order) {
        expect(invite(p)).toBe(false)
        if (event === 'C') p.saved = 7
        if (event === 'V') p.radio.vera = 1
        if (event === 'E') p.ending = 1
        expect(actIndex(p)).toBe(invite(p) ? 4 : 3)
      }
      expect(invite(p)).toBe(true)
      expect(g.goal()).toBe(3)
      expect(lastLine(p)).toBe('cue-last')
      p.windowSeat = 1
      expect(actIndex(p)).toBe(5)
      expect(lastLine(p)).toBe('seat-far')
      p.berth = 2
      expect(invite(p)).toBe(true)
      p.windowSeat = 2
      expect(invite(p)).toBe(false)
      expect(lastLine(p)).toBe('seat-near')
    })
  }
})
