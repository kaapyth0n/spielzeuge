import { describe, expect, it } from 'vitest'
import type { Runner } from './street-jump'
import { frames, footfall, gear, lane, moves, readouts, settle, spaceCrew } from './street-jump-cast'

// Only the presentation state participates. In a network game even a
// perfect overlap must leave position, velocity and collision order alone.
function runner(index: number) {
  return {
    index,
    x: 80,
    y: 220,
    face: 1,
    vx: 2.9,
    vy: 0,
    jumps: 2,
    ledge: { deck: 'roof' },
    gear: gear(),
  } as Runner
}
function sample(p: Runner, travel = 0) {
  footfall(p, travel)
  return frames[p.gear.trail[0].frame]
}

describe('high tide animation', () => {
  it('supports the landing on the same foot as the next running step', () => {
    const p = runner(0)
    settle(p, 9)
    for (let tick = 0; tick < moves.touch; tick++) {
      expect(sample(p, 68 / moves.sprint)).toEqual({ name: 'touch', at: tick })
    }
    expect(sample(p, 68 / moves.sprint)).toEqual({ name: 'sprint', at: 23 })
    // A runner who stops on the moving skiff should not keep striding.
    p.vx = 0
    const at = p.gear.stride
    for (let n = 0; n < 8; n++) sample(p, 0)
    expect(p.gear.stride).toEqual(at)
  })

  it('keeps the second jump facing forward until interrupted', () => {
    const p = runner(0)
    p.ledge = null
    p.vy = -8.18
    p.jumps = 1
    expect(sample(p).name).toBe('vault')
    p.jumps = 0
    expect(sample(p)).toEqual({ name: 'roll', at: 0 })
    p.face = -1
    p.vy += 0.42
    expect(sample(p)).toEqual({ name: 'roll', at: 1 })
    expect(p.gear.trail[0].dir).toBe(1)
    p.dash = 10
    expect(sample(p).name).toBe('dive')
    p.dash = 0
    p.stun = 13
    expect(sample(p).name).toBe('recoil')
    expect(p.gear.roll).toBe(0)
  })

  it('limits the lens correction through a three-way pass, including the trails', () => {
    const team = [runner(0), runner(1), runner(2)]
    const offsets = () => team.map((p) => lane(p, team))
    spaceCrew(team)
    expect(offsets()).toEqual([-22, 0, 22])
    for (let dx = -12; dx < 40; dx++) {
      const before = offsets()
      for (const p of team) {
        p.x = 80 + (1 - p.index) * dx
        sample(p, 1)
      }
      spaceCrew(team)
      for (const [i, shift] of offsets().entries()) {
        expect(Math.abs(shift - before[i])).toBeLessThanOrEqual(2.401)
        expect(team[i].gear.trail[0].offset).toBe(shift)
        expect(team[i].x).toBe(80 + (1 - i) * dx)
      }
    }
    expect(offsets()).toEqual([0, 0, 0])
  })

  it('leaves faces and the radio strip clear when all three release at the top', () => {
    const team = [runner(0), runner(1), runner(2)]
    for (const p of team) {
      p.x = 239
      p.y = 93
      p.ledge = null
      p.gear.trick = 48
      p.gear.gain = 860
    }
    spaceCrew(team)
    const labels: { value: string; x: number; y: number }[] = []
    const c = {
      fillRect() {},
      strokeText() {},
      fillText(value: string, x: number, y: number) {
        labels.push({ value, x, y })
      },
    } as unknown as CanvasRenderingContext2D
    readouts(c, team, 0)
    expect(labels.map((m) => m.value)).toEqual(['P1', 'P2', 'P3', '+860', '+860', '+860'])
    for (const item of labels.slice(3)) {
      expect(item.y).toBeLessThan(295)
      for (const p of team) {
        const dx = Math.abs(item.x - p.x - lane(p, team))
        expect(dx > 50 || Math.abs(item.y - (p.y - 31)) > 43).toBe(true)
      }
    }
    // A shared cable and a vertical pass beside the three-player HUD.
    for (const [x, y] of [
      [
        [222, 238, 239],
        [227, 227, 157],
      ],
      [
        [177, 239, 175],
        [106, 222, 157],
      ],
    ]) {
      labels.length = 0
      for (const [i, p] of team.entries()) {
        p.gear.trick = 0
        p.gear.offset = 0
        p.x = x[i]
        p.y = y[i]
      }
      readouts(c, team, 0)
      expect(labels.map((m) => m.value)).toEqual(['P1', 'P2', 'P3'])
      for (const item of labels)
        for (const p of team) {
          const dx = Math.abs(item.x - p.x)
          expect(dx >= 38 || Math.abs(item.y - (p.y - 31)) >= 44).toBe(true)
        }
    }
  })
})
