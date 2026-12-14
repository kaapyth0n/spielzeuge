import { describe, expect, it, vi } from 'vitest'
import { dist, open, pt, sites } from './port'
import { StreetHost } from './port-host'
import { passengers } from './port-passengers'
import { berth } from './port-reunion'
import { fresh, Tide } from './tide'

vi.mock('./port-signals', () => ({ strikeSign: vi.fn(), thirdKnock: 1.5 }))

describe('street host footwork', () => {
  it('keeps the authored entrance usable and separated even when resuming on it', () => {
    for (const home of [...sites.filter((s) => s.actor !== undefined), berth]) {
      const mark = pt(home.x, home.z)
      const host = new StreetHost(home)
      const p = { ...fresh(), ...mark }
      const game = { p, vx: 0, vz: 0, bridge: true }
      host.update(game, 1 / 60, [])
      const side = { ...host.spot }
      expect(dist(side, p)).toBeGreaterThan(1)
      expect(open(side.x, side.z, true)).toBe(true)
      p.bearing += Math.PI
      p.yaw += Math.PI / 2
      host.update(game, 1 / 60, [])
      expect(host.spot).toEqual(side)
      expect(pt(p.x, p.z)).toEqual(mark)
      expect(pt(home.x, home.z)).toEqual(mark)
    }
  })
  it('steps out of an approaching runner’s line, then walks back at street speed', () => {
    const home = sites[7]
    for (const pace of [4.65, 7.2])
      for (const dt of [1 / 60, 0.1]) {
        const host = new StreetHost(home)
        const p = { ...fresh(), x: home.x - 5, z: home.z + 0.08 }
        const game = { p, vx: pace, vz: 0, bridge: false }
        let minGap = 10,
          maxStep = 0
        while (p.x < home.x + 5) {
          const previous = host.spot
          host.update(game, dt, [])
          minGap = Math.min(minGap, dist(p, host.spot))
          maxStep = Math.max(maxStep, dist(previous, host.spot))
          p.x += pace * dt
        }
        expect(minGap).toBeGreaterThan(0.88)
        expect(maxStep).toBeLessThan(3.2 * dt)
        for (let n = 0; n < 1.5 / dt; n++) host.update(game, dt, [])
        expect(host.spot).toBe(home)
      }
  })
  it('respects a bystander and a blocked side when choosing a safe place', () => {
    const home = sites[7],
      host = new StreetHost(home)
    const p = { ...fresh(), x: home.x, z: home.z }
    const guest = pt(p.x + 1.3, p.z)
    const clear = (x: number) => x >= home.x
    host.update({ p, vx: 0, vz: 0, bridge: false, trafficFree: clear }, 1 / 60, [guest])
    expect(clear(host.spot.x)).toBe(true)
    expect(dist(host.spot, guest)).toBeGreaterThan(0.85)
    expect(dist(host.spot, p)).toBeGreaterThan(1)
  })
  it('keeps the three passengers clear of the leader from the first stride at the Works', () => {
    const p = { ...fresh(), clock: 9.2, x: sites[0].x - 0.14, z: sites[0].z + 0.16 }
    const game = new Tide(p, { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
    const trio = passengers(game).members.filter((m) => m.group === 0)
    game.escort(0)
    let closest = Infinity
    for (let i = 0; i < 90; i++) {
      game.tick(1 / 60, { x: 0, z: i < 18 ? 0 : -1, sprint: false })
      passengers(game)
      for (const member of trio) {
        closest = Math.min(closest, dist(member, p))
        for (const other of trio) if (other !== member) closest = Math.min(closest, dist(member, other))
      }
    }
    expect(trio).toHaveLength(3)
    expect(closest).toBeGreaterThan(0.8)
  })
})
