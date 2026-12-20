import { describe, expect, it } from 'vitest'
import { fresh, Tide } from './tide'
import { clue, listen, probe, traced } from './port-probe-scan'
import { fieldObjects } from './port-probe-state'
import { calls, eventFor } from './port-stories'
import {
  actIndex,
  airRoute,
  departureLead,
  followLead,
  investigation,
  invite,
  lastLine,
  leads,
  onAir,
  signalBase,
  studioStep,
} from './port-script'

const night = () => new Tide(fresh(), { hero: 1, gear: [], relations: Array(6).fill(0), cash: 0, xp: 0 }, () => {})

describe('Route 07', () => {
  it('keeps evacuation and the tape independent on the first night', () => {
    const g = night()
    expect(calls.every((call) => 'speaker' in call.line)).toBe(true)
    for (const saved of [0, 1, 2, 4]) {
      g.p.saved = saved
      expect(onAir(g.p)).toBe(false)
      expect(investigation(g.p)?.site).toBe(7)
    }
    for (const saved of [3, 5, 6, 7]) {
      g.p.saved = saved
      expect(onAir(g.p)).toBe(true)
    }
  })

  it('shows metres from the first bearing, flags a parallel walk and accepts a cross-fix', () => {
    const g = night()
    const { p } = g
    const target = fieldObjects[0]
    Object.assign(p.radio, { on: true, freq: 892, muted: true })
    function aim(x: number, z: number) {
      Object.assign(p, { x: target.x + x, z: target.z + z, bearing: Math.atan2(-x, z) })
      p.radio.lock = 1
      return probe(g)
    }
    expect(aim(45, 0).ready).toBe(true)
    expect(listen(g)).toBe(true)
    expect(aim(45, 0).move).toBe(12)
    expect(aim(45, 7).move).toBe(5)
    expect(aim(45, 7).ready).toBe(false)
    expect(listen(g)).toBe(false)
    expect(aim(25, 0).move).toBe(0)
    expect(listen(g)).toBe(false)
    expect(p.radio.marks).toHaveLength(1)
    expect(aim(45, 12).ready).toBe(true)
    expect(listen(g)).toBe(true)
    expect(traced(p.radio)).toBe(true)
    expect(probe(g).move).toBeUndefined()
  })

  it('accepts a reading by the phone even just inside the local radius', () => {
    const g = night()
    const { p } = g
    const target = fieldObjects[0]
    Object.assign(p.radio, { on: true, freq: 892, lock: 1, muted: true })
    Object.assign(p, { x: target.x + 9, z: target.z, bearing: -Math.PI / 2 })
    expect(listen(g)).toBe(true)
    expect(traced(p.radio)).toBe(false)
    p.x -= 2
    p.radio.lock = 1
    expect(listen(g)).toBe(true)
    expect(traced(p.radio)).toBe(true)
  })

  it('keeps the broadcast desk in focus until air time, even with a known tape or phone', () => {
    const g = night()
    const p = Object.assign(g.p, { target: 7, room: 7, saved: 3 })
    expect(studioStep(g)?.target).toBe('mixer')
    p.radio.clues |= clue.tape
    expect(studioStep(g)?.target).toBe('mixer')
    p.room = 0
    expect(departureLead(g, 7)).toBeUndefined()
    p.room = 7
    p.course = signalBase
    expect(studioStep(g)?.target).toBe('door')
    p.course = 0
    p.radio.bus = 1
    expect(studioStep(g)?.target).toBe('mixer')
    p.ending = 0
    expect(studioStep(g)).toBeUndefined()
  })
  it.each([0, 1])('defers unrelated directions on the walk to the handset (rescued groups: %i)', (saved) => {
    const g = night()
    const p = Object.assign(g.p, { x: -22, z: 18, saved, entered: 1, target: 7, course: signalBase })
    p.radio.clues |= clue.tape
    expect(eventFor(g)).toBeUndefined()
    p.course = 0
    expect(eventFor(g)?.id).toBe(saved ? 29 : 19)
    p.course = signalBase
    p.radio.bus = 1
    expect(eventFor(g)?.id).toBe(saved ? 29 : 19)
  })
  it('keeps manual destinations, radio leads and visits when leaving the studio', () => {
    const g = night()
    const p = g.p
    p.target = p.room = 7
    expect(studioStep(g)?.target).toBe('tape')
    expect(departureLead(g, 7)).toBeUndefined()
    p.radio.clues |= clue.tape
    expect(lastLine(p)).toBe('reel-flip')
    expect(studioStep(g)?.target).toBe('door')
    expect(departureLead(g, 7)?.signal).toBe(0)
    p.target = 0
    expect(departureLead(g, 7)).toBeUndefined()
    p.target = 7
    for (const course of [1, 9, 22, signalBase + 1]) {
      p.course = course
      expect(departureLead(g, 7)).toBeUndefined()
    }
    p.course = 0
    g.visiting = 3
    expect(departureLead(g, 7)).toBeUndefined()
    g.visiting = -1
    p.radio.bus = 1
    expect(departureLead(g, 7)).toBeUndefined()
    expect(studioStep(g)).toBeUndefined()
  })
  it('offers all shelters and keeps the signal off the map until the tape is heard', () => {
    const g = night(),
      p = g.p
    expect(actIndex(p)).toBe(0)
    expect(
      leads(g)
        .map((l) => l.site)
        .sort()
    ).toEqual([0, 1, 2, 7])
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
