import { describe, expect, it, vi } from 'vitest'
import { afterChoice, collectAndReturn, echoSites, pinEcho, setAfterglow } from './cab-aftermath'
import { drops } from './cab-lines'
import { circulation } from './port-flow'
import { destination, directions, routeDistance } from './port-path'
import { patrolSight } from './port-patrol'
import { changeRoom, furniture } from './port-indoors'
import { radioChoose } from './port-probe-dialog'
import { listen, radioNear, radioToggle, traced, tune } from './port-probe-scan'
import { departureLead, followLead, signalBase } from './port-script'
import { dist, pt, route, sites } from './port'
import { fresh, readPort, Tide, type DriverInput } from './tide'

// Follow the on-screen arrow with one stick correction every sixth of a
// second. Cars react to the walker, but the walker never steers around cars.
function walk(p = fresh(), phase = 0) {
  const g = new Tide(p, { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
  const flow = circulation()
  const dt = 1 / 60
  let time = 0
  while (time < phase) flow.advance((time += dt), dt, [p], false)
  flow.reset(p, false)
  g.trafficFree = (x, z) => flow.free(x, z, p, false)
  const rest = { x: 0, z: 0, sprint: false }
  function tick(input: DriverInput) {
    g.tick(dt, input)
    flow.advance((time += dt), dt, [p], false)
    if (g.battle.active) throw Error('Walking the guide should not start a fight')
  }
  function follow(id: number | (() => boolean)) {
    const goal = destination(g)
    const predicted = routeDistance(g)
    let distance = 0,
      input = rest
    for (let n = 0; n < 60 * 55; n++) {
      if (typeof id === 'number' ? dist(p, goal) < 2.75 && g.nearest() === id : id()) {
        // Include the remaining metres to the centre of the marker.
        expect(Math.abs(distance + dist(p, goal) - predicted)).toBeLessThan(3 + 0.07 * distance)
        return
      }
      if (n % 10 === 0) {
        const q = directions(g).find((v) => dist(v, p) > 4) ?? goal
        const angle = Math.atan2(q.x - p.x, p.z - q.z) - p.bearing
        input = g.range >= 7 ? rest : { x: Math.sin(angle), z: -Math.cos(angle), sprint: false }
        const drone = g.patrol.threat
        if (drone && !g.cooldown && drone.alert > 0.62 && dist(p, drone) < g.radius - 0.7 && patrolSight(p, drone))
          g.pulse()
      }
      const prev = pt(p.x, p.z)
      tick(input)
      distance += dist(prev, p)
    }
    throw Error(`Compass stuck at ${p.x}, ${p.z} on the way to ${id}`)
  }
  function returnToBus() {
    follow(3)
    for (let n = 0; n < 180 && dist(g.tail, sites[3]) > 9; n++) tick(rest)
    const id = p.escort
    g.deposit(3)
    expect(p.saved).toBe(1 << id)
  }
  return { g, follow, returnToBus, tick }
}

describe('Port compass', () => {
  it.each([0, 1, 2])('follows cab lead %i to the actual echo and walks back with the recording', (row) => {
    const site = drops[row]
    const { x, z } = sites[site]
    const p = { ...fresh(), x, z, target: site, taxi: 1 << row, dispatch: 1 << (4 * row) }
    const { g, follow } = walk(p)
    const echo = echoSites[row]
    expect(g.visible(echo)).toBe(false)
    expect(pinEcho(g, site)).toBe(true)
    expect(g.visible(echo)).toBe(true)
    expect(p.found).toBe(0)
    expect(setAfterglow(g, site, 1)).toBe(false)
    follow(echo)
    expect(p.found).toBe(0)
    expect(collectAndReturn(g, echo)).toBe(row)
    expect(p.found).toBe(1 << echo)
    expect(setAfterglow(g, site, 1)).toBe(false)
    expect(p.target).toBe(site)
    follow(site)
    expect(setAfterglow(g, site, 2)).toBe(true)
    expect(afterChoice(g.p, row)).toBe(2)
    expect([p.saved, p.reserve, g.crew.xp, g.crew.cash]).toEqual([0, 0, 60, 40])
  })

  it.each([
    { x: 6.99, z: 50.13, saved: 0, choice: 'play', phase: 3 },
    { x: 10, z: 46.88, saved: 1, choice: 'flip', phase: 15 },
  ])('leads from the studio to a real bearing after $choice and a reload', ({ x, z, saved, choice, phase }) => {
    const p = { ...fresh(), x, z, saved, target: 7, clock: phase }
    const studio = walk(p)
    expect(changeRoom(studio.g, 7)).toBe(true)
    for (let i = 0; i < 84; i++) studio.tick({ x: 0.94, z: -0.33, sprint: false })
    expect(furniture(studio.g)?.id).toBe('tape')
    radioChoose(studio.g, 'tape', choice)
    expect(changeRoom(studio.g, 0)).toBe(true)
    expect(followLead(studio.g, departureLead(studio.g, 7)!)).toBe(true)
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(p) })
    try {
      const { g, tick, follow } = walk(readPort(), phase)
      expect(g.p.course).toBe(signalBase)
      expect(g.p.saved).toBe(saved)
      expect(g.p.radio.on).toBe(false)
      const rest = { x: 0, z: 0, sprint: false }
      follow(() => dist(g.p, destination(g)) < 1.35)
      radioToggle(g)
      tune(g, 892 - g.p.radio.freq)
      for (let i = 0; i < 60; i++) tick(rest)
      expect(listen(g)).toBe(false)
      expect(g.p.radio.marks).toHaveLength(0)
      expect(radioNear(g)).toBeUndefined()
      g.p.bearing += Math.PI / 3
      for (let i = 0; i < 60; i++) tick(rest)
      expect(listen(g)).toBe(true)
      expect(traced(g.p.radio)).toBe(true)
      expect(g.p.radio.marks).toHaveLength(1)
      radioToggle(g)
      follow(() => radioNear(g) === 'callbox')
    } finally {
      vi.unstubAllGlobals()
    }
  })
  it.each([0, 1, 5, 9, 15, 31])('crosses from the bus to the studio after reloading at phase %i', (phase) => {
    for (const [x, z] of [
      [9.89, 40],
      [10, 40.09],
      [11, 40.5],
      [12.5, 40.5],
      [13, 39],
      [15, 40.5],
    ]) {
      const p = { ...fresh(), x, z, clock: 28.8, target: 7, saved: 1 }
      const g = new Tide(p, { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
      const flow = circulation()
      let time = 0
      while (time < phase) flow.advance((time += 0.05), 0.05, [pt(0, 58)], false)
      flow.reset(p, false)
      g.trafficFree = (x, z) => flow.free(x, z, p, false)
      // Replay the phone's 25 ms frames, including the brief pause before
      // touching the stick and the two physics steps per rendered frame.
      const frame = 1 / 40
      for (let i = 0; i < 32; i++) flow.advance((time += frame), frame, [p], false)
      let input = { x: 0, z: 0, sprint: false }
      for (let i = 0; i < 12 / frame && g.nearest() !== 7; i++) {
        if (i % 10 === 0) {
          const q = directions(g).find((q) => dist(p, q) > 4) ?? destination(g)
          const scale = 0.84 / dist(p, q)
          input = { x: (q.x - p.x) * scale, z: (q.z - p.z) * scale, sprint: false }
        }
        g.tick(1 / 60, input)
        g.tick(frame - 1 / 60, input)
        flow.advance((time += frame), frame, [p], false)
      }
      expect(g.nearest(), `Walking from ${x},${z} stopped at ${p.x},${p.z}`).toBe(7)
    }
  })
  it('keeps the group moving after reloading at the Works kerb', () => {
    const q = pt(-28.25, 48.87)
    const save = { ...fresh(), ...q, clock: 8.55, escort: 0, van: [q], target: 3 }
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(save) })
    try {
      const session = walk(readPort())
      expect(session.g.p.escort).toBe(0)
      session.returnToBus()
    } finally {
      vi.unstubAllGlobals()
    }
  })
  it.each([
    [0, 0],
    [1, 3],
    [2, 0],
    [2, 9],
  ])('guides shelter %i at traffic phase %i to the bus', (id, phase) => {
    const p = { ...fresh(), target: id, clock: phase }
    const session = walk(p, phase)
    session.follow(id)
    session.g.escort(id)
    session.returnToBus()
  })
  it('recalculates the walking distance when the drawbridge opens or the rider dismounts', () => {
    const p = { ...fresh(), target: 12 }
    const { g } = walk(p)
    const closed = directions(g)
    expect(closed.some((q) => q.z === 0 && Math.abs(q.x) > 39)).toBe(true)
    expect(routeDistance(g)).toBeGreaterThan(120)
    p.ride = true
    expect(directions(g)).toEqual(route(p, sites[12], false))
    p.ride = false
    expect(directions(g)).toEqual(closed)
    g.switch(5)
    expect(directions(g).some((q) => q.z === 0 && Math.abs(q.x) < 4)).toBe(true)
    expect(routeDistance(g)).toBeLessThan(80)
    g.switch(5)
    expect(directions(g)).toEqual(closed)
  })
})
