import * as T from 'three'
import type { Shift } from './surge-sim'
import type { Surge } from './surge-model'
import { ringRadius, safeRadius } from './surge-links'
import type { Point } from './port'

// Brass and enamel lamps floating on the emergency grid. Use the same
// instanced ray and pavement batches as the family trails. The square
// cage around each bulb is visible even on a bright or colourless screen.
export const glow = new T.Color('#ff852b')
const core = new T.Color('#fff5b0')
const peach = new T.Color('#ffd57e')
const blue = new T.Color('#64fcff')
const spark = new T.Color('#ebcaff')
const pi = Math.PI,
  tau = 2 * pi
type Draw = {
  halo: (x: number, y: number, z: number, r: number, c: T.Color, a: number, star?: boolean) => void
  beam: (
    x: number,
    y: number,
    z: number,
    r: number,
    u: number,
    v: number,
    w: number,
    m: number,
    c: T.Color,
    alpha: number
  ) => void
  disc: (p: Point, r: number, c: T.Color, a: number, mode: number, life?: number, yaw?: number, ratio?: number) => void
  burst: (p: Point, start: number, r: number, h: number, progress: number, c: T.Color) => void
  motes: (p: Point, y: number, r: number, h: number, n: number, c: T.Color, intensity: number, spin: number) => void
}
export function lanterns(draw: Draw, compact: boolean, reduced: boolean) {
  const { halo, beam, disc, burst, motes } = draw
  const block = (p: Point, y: number, size: number, tint: T.Color, alpha: number, t: number) => {
    const x = p.x,
      z = p.z
    const radius = 0.23 * size,
      h = 0.25 * size
    halo(x, y, z, 1.53 * size, tint, 0.43 * alpha)
    halo(x, y, z, 0.43 * size, core, 0.46 * alpha)
    beam(x, y - h, z, 0.24 * size, x, y + h, z, 2, core, 1.05 * alpha)
    for (let i = 0; i < 4; i++) {
      const a = (i * pi) / 2 + t,
        ax = x + radius * Math.sin(a),
        az = z + radius * Math.cos(a)
      const bx = x + radius * Math.cos(a),
        bz = z - radius * Math.sin(a)
      beam(ax, y - h, az, 0.059 * size, ax, y + h, az, 0, tint, 0.79 * alpha)
      for (const k of [-1, 1]) beam(ax, y + k * h, az, 0.075 * size, bx, y + k * h, bz, 0, tint, alpha)
    }
    beam(x, y + h, z, 0.048 * size, x, y + h * 1.6, z, 0, core, 0.77 * alpha)
    beam(x, y - h, z, 0.081 * size, x, y - h * 2.35, z, 2, tint, alpha)
  }
  return (s: Surge, t: number) => {
    const game = s as Partial<Shift>
    if (!game.net) return
    const tick = game.tick ?? 0
    const b = s.bus
    const u = reduced ? 0 : t
    for (const l of game.net.lamps) {
      const f = s.groups[l.family]
      const ready = f.leader >= 0
      const value = l.on ? 1 : ready ? 0.96 : 0.44
      const tint = l.on ? peach : glow
      if (!l.on && f.saved) continue
      if (!l.on) {
        const lead = s.runners[f.leader]
        block(f, 2.4 + 0.067 * Math.sin(u * 2 + l.id), 0.95, peach, 0.98, u * 0.65)
        if (lead && Math.hypot(lead.x - l.x, lead.z - l.z) < 16) {
          beam(lead.x, 0.11, lead.z, 0.105, l.x, 0.11, l.z, 3, tint, 0.72)
        }
      }
      const age = (tick - l.on) / 60
      if (l.on) {
        // The bulbs travel onto the trolley roof as the street comes up.
        const station = 1.05 * (l.id - 1)
        const roof = {
          x: b.x + station * Math.cos(b.yaw) - Math.sin(b.yaw) * 2.21,
          z: b.z - station * Math.sin(b.yaw) - Math.cos(b.yaw) * 2.21,
        }
        block(roof, 3.59, 0.78, peach, 0.82, b.yaw + 0.78)
        const cue = (game.departure ?? 0) - 12 - l.id * 18
        if (!reduced && cue >= 0 && cue < 18) {
          halo(roof.x, 3.63, roof.z, 1.17, peach, 0.54 * Math.sin((pi * cue) / 18))
        }
        disc(l, safeRadius, peach, 0.69, 2)
        if (age < 1.6) {
          const a = age / 1.6
          disc(l, 3.4 + 11.6 * (1 - (1 - a) ** 2), peach, 1 - a * a, 4)
          if (!reduced) burst(l, 1.9, 3.25, 4.6, a, peach)
        }
      }
      disc(l, ringRadius, tint, 0.87 * value, 2)
      disc(l, 1.8, tint, 0.32 * value, 6)
      const level = l.on ? 3.9 : ready ? 2.45 : 1.55
      block(l, level + 0.105 * Math.sin(u * 1.85 + l.id), 1.2, tint, value, u * 0.37 + l.id)
      beam(l.x, 0.1, l.z, 0.055, l.x, level - 0.29, l.z, 0, tint, 0.69 * value)
      halo(l.x, 0.16, l.z, 1.51, tint, 0.76 * value)
      if (ready || l.on) motes(l, 0.07, 1.9, level, 13, tint, 0.89, 0.92)
      for (let j = 0; j < 6; j++) {
        const angle = (j * tau) / 6
        const x = l.x + Math.sin(angle) * 3.11,
          z = l.z + Math.cos(angle) * 3.11
        const h = l.on ? 1.06 : ready ? 0.58 : 0.19
        beam(x, 0.071, z, 0.115, x, h, z, 0, tint, value * 0.92)
        halo(x, h, z, 0.48, tint, 0.78 * value)
      }
      if (l.on) {
        // Distant pools of light come up in order on the same road.
        const n = compact ? 5 : 9
        for (let i = 0; i < n; i++) {
          const offset = (i / (n - 1) - 0.5) * 24
          if (Math.abs(offset) < 2 || Math.abs(offset) > age * 14) continue
          for (const k of [-1, 1]) {
            const p = { x: l.id === 1 ? l.x + k * 2.72 : l.x + offset, z: l.id === 1 ? l.z + offset : l.z + k * 2.72 }
            if (Math.abs(p.z) < 8) continue
            disc(p, 1.8, glow, 0.54, 0)
            halo(p.x, 0.17, p.z, 0.8, peach, 0.94)
          }
        }
      }
    }
    for (const runner of s.runners) {
      const data = game.net.radios[runner.id]
      if (!data.last || tick - data.last >= 62) continue
      const v = (tick - data.last) / 62
      const source = runner.voted ? s.bus : runner
      const y = runner.voted ? 3.45 : 1.36
      const h = runner.voted ? 0 : 1.2
      const donor = data.receipt?.kind === 'sent' || data.receipt?.kind === 'rescued'
      const shade = donor ? spark : blue
      halo(source.x, y, source.z, 2.24, shade, 0.86 * (1 - v), true)
      if (!reduced) {
        const a = donor ? v : 1 - v
        beam(source.x, y, source.z, 0.086, source.x, y + h + 8 * a, source.z, 0, shade, 1 - v)
        burst(source, y, 1.89, 2, v, shade)
      }
    }
    if (!game.extracted) return
    const progress = (game.departure ?? 0) / 150
    if (reduced) return
    // Farewell lights peel away in pairs, clear of the coach windows.
    for (const side of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const fraction = progress * 1.32 - i * 0.097
        if (fraction < 0 || fraction >= 1) continue
        const dx = side * (1.15 + 1.95 * fraction),
          dz = 2.7 - i * 0.78 - fraction * 2.5
        const at = {
          x: b.x + dx * Math.cos(b.yaw) + dz * Math.sin(b.yaw),
          z: b.z - dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw),
        }
        const col = [peach, blue, spark][i % 3]
        const y = 1.2 + fraction * 4.5
        halo(at.x, y, at.z, 0.78, col, 0.51 * (1 - fraction), false)
        beam(at.x, y - 0.55, at.z, 0.147, at.x, y + 0.12, at.z, 2, col, 1 - fraction)
      }
  }
}
