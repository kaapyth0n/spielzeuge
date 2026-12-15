import { PerspectiveCamera, Vector3 } from 'three'
import { describe, expect, it, vi } from 'vitest'
import { cameraRig } from './port-camera'
import { circulation } from './port-flow'
import { changeRoom } from './port-indoors'
import { destination, directions } from './port-path'
import { dist, open, pt, sites, type Point } from './port'
import { neighbours } from './street-life'
import { fresh, readPort, Tide, type DriverInput } from './tide'

const rest = { x: 0, z: 0, sprint: false }
const dt = 1 / 30
const hosts = [8, 0, 9, 2, 1, 7]

function walk(id: number, origin: Point, clock = 0) {
  const p = { ...fresh(), x: origin.x, z: origin.z, clock }
  const crew = { hero: (id + 1) % 3, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }
  const g = new Tide(p, crew, () => {})
  const flow = circulation()
  let time = 0
  while (time < clock) flow.advance((time += dt), dt, [p], false)
  flow.reset(p, false)
  g.trafficFree = (x, z) => flow.free(x, z, p, false)
  expect(g.stroll(id)).toBe(true)
  expect(g.range).toBeGreaterThan(0.9)

  let beside = 0,
    ahead = 0,
    travel = 0,
    longest = 0,
    blocked = 0
  function tick(input: DriverInput) {
    const tail = pt(g.tail.x, g.tail.z),
      prev = pt(p.x, p.z)
    g.tick(dt, input)
    flow.advance((time += dt), dt, [p, g.tail, ...neighbours(g)], false)
    if (!open(g.tail.x, g.tail.z, g.bridge)) throw new Error('Companion entered a building')
    // Test the actual passenger footprint against each visible vehicle.
    for (const c of flow.cars) {
      if (c.hidden) continue
      const x = g.tail.x - c.x,
        z = g.tail.z - c.z
      if (
        Math.abs(x * c.hx + z * c.hz) < (c.kind === 3 ? 1.27 : 2.17) + 0.36 &&
        Math.abs(x * c.hz - z * c.hx) < (c.kind === 3 ? 0.44 : 1.075) + 0.36
      )
        throw new Error('Companion walked into traffic')
    }
    if (Math.abs(g.partner.pace - dist(tail, g.tail) / dt) > 0.001)
      throw new Error('Animation lost contact with the ground')
    if (g.speed < 0.1) return
    const x = (p.x - prev.x) / dist(p, prev),
      z = (p.z - prev.z) / dist(p, prev)
    const dx = g.tail.x - p.x,
      dz = g.tail.z - p.z
    if (Math.abs(dx * z - dz * x) > 0.8 && Math.abs(dx * x + dz * z) < 1.6) beside++
    if (dx * x + dz * z > 0.65 && dist(p, sites[id + 28]) < 11) ahead++
    travel++
  }

  function follow(sprint = false) {
    const goal = destination(g)
    let input = rest
    for (let n = 0; n < 50 / dt; n++) {
      if (g.nearest() === id + 28 && dist(goal, p) < 2.75) break
      if (n % 5 === 0) {
        const q = directions(g).find((q) => dist(q, p) > 4) ?? goal
        const a = Math.atan2(q.x - p.x, p.z - q.z) - p.bearing
        input = { x: Math.sin(a), z: -Math.cos(a), sprint }
      }
      tick(input)
      blocked = g.speed < 0.1 ? blocked + dt : 0
      longest = Math.max(longest, blocked)
    }
    expect(g.nearest()).toBe(id + 28)
    expect(longest).toBeLessThan(1)
    return { beside: beside / travel, ahead: ahead * dt }
  }
  return { g, tick, follow }
}

describe('Walks with a companion', () => {
  it('keeps a car hidden until it has cleared a distant waiting pedestrian on reload', () => {
    const flow = circulation()
    const car = flow.cars[0]
    const walker = pt(car.x, car.z)
    const player = pt(car.x > 0 ? -83 : 83, 55)
    flow.reset(walker, false)
    flow.advance(dt, dt, [player, walker], false)
    expect(car.hidden).toBe(true)
    for (let i = 2; i < 120 && car.hidden; i++) flow.advance(i * dt, dt, [player, walker], false)
    expect(car.hidden).toBe(false)
    expect(dist(car, walker)).toBeGreaterThan(1.6)
  })

  it.each([0, 1, 2, 3, 4, 5])('walks beside contact %i until they show the last turn', (id) => {
    const { g, follow } = walk(id, sites[hosts[id]], id === 3 ? 9 : id === 2 ? 15 : 0)
    const passage = follow()
    expect(passage.beside).toBeGreaterThan(0.55)
    expect(passage.ahead).toBeGreaterThan(0.4)
    expect(g.canAnswer(id)).toBe(true)
  })

  it('rounds the flyover in a sprint without losing the other runner', () => {
    const { g, follow } = walk(4, fresh())
    follow(true)
    expect(g.range).toBeLessThan(3)
  })

  it.each([2, 4])('leaves a clear way out when contact %i waits at their door', (id) => {
    const { g, tick } = walk(id, sites[hosts[id]])
    g.ride()
    const q = directions(g).find((q) => dist(q, g.p) > 4)!
    const a = Math.atan2(q.x - g.p.x, g.p.z - q.z)
    let closest = g.range
    for (let i = 0; i < 18; i++) {
      tick({ x: Math.sin(a), z: -Math.cos(a), sprint: false })
      closest = Math.min(closest, g.range)
    }
    expect(closest).toBeGreaterThan(0.9)
  })

  it('keeps a hold across a reload, returns on foot and can be dismissed at the door', () => {
    const { g, follow } = walk(3, sites[2], 9)
    g.ride()
    const mark = { ...g.tail }
    follow()
    expect(g.tail).toEqual(mark)
    expect(g.canAnswer(3)).toBe(false)
    const data = JSON.stringify(g.battleCheckpoint())
    vi.stubGlobal('localStorage', { getItem: () => data })
    try {
      const resumed = new Tide(readPort(), g.crew, () => {})
      resumed.tick(dt, rest)
      expect(resumed.waiting).toBe(true)
      expect(resumed.tail).toEqual(mark)
      resumed.ride()
      for (let i = 0; i < 22 / dt && resumed.range > 3; i++) {
        const prev = { ...resumed.tail }
        resumed.tick(dt, rest)
        if (dist(prev, resumed.tail) > dt * 8) throw new Error('Companion jumped to the rendezvous')
      }
      expect(resumed.canAnswer(3)).toBe(true)
    } finally {
      vi.unstubAllGlobals()
    }
    const studio = walk(5, sites[7]).g
    expect(changeRoom(studio, 7)).toBe(false)
    studio.ride()
    studio.abandon()
    expect(studio.waiting).toBe(false)
    expect(studio.tail).toBeUndefined()
    expect(changeRoom(studio, 7)).toBe(true)
  })

  it('frames both faces on a portrait screen and yields to a manual orbit', () => {
    const { g, tick } = walk(5, fresh(), 60)
    const camera = new PerspectiveCamera(59, 390 / 844, 0.05, 214)
    const rig = cameraRig(camera, false)
    for (let i = 0; i < 36; i++) {
      tick({ x: 0, z: -1, sprint: false })
      rig(g, 0, dt)
    }
    camera.updateMatrixWorld()
    const eye = (q: Point) => new Vector3(q.x, 1.64, q.z).project(camera)
    const xs = [eye(g.p).x, eye(g.tail).x].sort((a, b) => a - b)
    expect(xs[0]).toBeLessThan(-0.1)
    expect(xs[0]).toBeGreaterThan(-0.72)
    expect(xs[1]).toBeGreaterThan(0.1)
    expect(xs[1]).toBeLessThan(0.72)
    g.p.bearing = Math.PI / 2
    g.cameraFree = 0.9
    for (let i = 0; i < 24; i++) {
      tick(rest)
      rig(g, 0.18, dt)
    }
    expect(g.p.bearing).toBe(Math.PI / 2)
    expect(camera.getWorldDirection(new Vector3()).x).toBeGreaterThan(0.94)
  })
})
