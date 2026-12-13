import { waterfront, tapeFlight } from './relay-race-pixels'
import { disk, grad, halo, line, mod, panel, poly, type Ctx } from './race-art'
import { gateX, type Driver, type Race } from './races'
import { quays, towpath, underwater } from './race-top-harbour'
import { wake, craft, streams } from './race-top-craft'

export function drawCanal(c: Ctx, race: Race, p: Driver, w: number) {
  const half = Math.min(140, w * 0.39)
  const scale = half / 115
  const speed = 2.38
  const top = 263
  const yAt = (s: number) => top - (s - p.s) * speed
  const origin = race.course(p.s)
  const xAt = (s: number) => w / 2 + half * (race.course(s) - origin) * 0.55
  const water = grad(c, 0, 360, '#283d8c', '#074174', '#051b4f', '#102158')
  const move = p.s * speed
  const view = { at: xAt, screen: yAt, half, cam: move, speed }
  c.imageSmoothingEnabled = false
  quays(c, race, p, w, move)
  // Banks curve in the same frame of reference as the craft and pickups.
  const path = (d: number) => {
    const pts: number[] = []
    for (let j = -5; j < 27; j++) {
      const y = j * 16 + mod(move, 16)
      const s = p.s + (top - y) / speed
      pts.push(xAt(s) + d * half, y)
    }
    return pts
  }
  const bank = path(1)
  const other: number[] = []
  for (let i = bank.length - 2; i >= 0; i -= 2) other.push(bank[i] - 2 * half, bank[i + 1])
  poly(c, water, ...bank, ...other)
  underwater(c, race, p, view)

  // Foamy chevrons move with the lateral flow, so its sign is readable
  // before the bow enters it. Counter-steer or brake to hold a straight line.
  for (let j = -1; j < 10; j++) {
    const y = j * 44 + mod(move, 44)
    const s = p.s + (top - y) / speed
    const flow = race.current(s)
    if (Math.abs(flow) < 0.0026) continue
    const dir = Math.sign(flow)
    for (let i = 0; i < 6; i++) {
      const x = xAt(s) + dir * half * ((i + mod(race.t * 0.021, 1)) * 0.29 - 0.83)
      line(c, Math.abs(flow) > 0.006 ? '#58ffde99' : '#87d9ff4f', 2, x - dir * 5, y - 4, x, y, x - dir * 5, y + 4)
    }
  }
  for (let i = 0; i < 128; i++) {
    const y = mod(move * 1.14 + i * 97, 396) - 20
    const s = p.s + (top - y) / speed
    const x = xAt(s) + half * (mod(i * 257, 179) / 90 - 1)
    panel(c, x, y, 1 + (i % 2), 2 + (i % 15), i % 3 ? '#58e8ff23' : '#030f3950')
    if (i % 3 === 0) {
      const span = 6 + Math.sin(race.t * 0.064 + i) * 4
      line(c, '#73beff65', 1, x - span, y, x + 1, y + 1, x + span, y - 1)
      panel(c, x - 5, y + 4, 6, 1, '#ea9eff4e')
    }
  }
  for (const d of [-1, 1]) {
    const pts = d === 1 ? bank : other
    line(c, '#0b0c25', 20, ...pts)
    line(c, '#474983', 14, ...pts)
    line(c, '#1b193a', 8, ...pts)
    line(c, '#f72f91', 2, ...pts)
    const shine = path(0.9 * d)
    line(c, '#5cf9ff32', 11, ...shine)
    line(c, '#1a9bc9', 2, ...shine)
    for (let i = 0; i < pts.length; i += 8) {
      const x = pts[i],
        y = pts[i + 1]
      panel(c, x - 7, y - 11, 14, 21, '#130d31')
      panel(c, x - 5, y - 8, 10, 16, '#476896')
      panel(c, x - 3, y - 5, 6, 10, '#fe57b7')
      halo(c, x, y, 22, '#fa359464')
    }
  }
  towpath(c, race, p, view, w)
  if (race.relay) waterfront(c, race, p, half, xAt, yAt)
  if (race.finish - p.s < 117) {
    const size = half / 8
    for (let i = 0; i < 16; i++) {
      panel(c, xAt(race.finish) - half + i * size, yAt(race.finish), size, size, i % 2 ? '#fff4df' : '#141432')
      panel(c, xAt(race.finish) - half + i * size, yAt(race.finish) + size, size, size, i % 2 ? '#141432' : '#fff4df')
    }
  }
  streams(c, race, p, half, xAt, yAt)
  for (const o of race.cars) if (!race.relay?.crew[o.id]?.docked) wake(c, o, race.t, xAt, yAt, half)
  for (const g of race.gates) {
    const y = yAt(g.s)
    if (y < -55 || y > 410) continue
    c.save()
    const gatePos = gateX(g, race.t)
    if (g.phase !== undefined) {
      const center = xAt(g.s) + half * g.x
      line(c, '#ffb179ad', 2, center - half * 0.31, y, center + half * 0.31, y)
      const dir = Math.sign(gateX(g, race.t + 1) - gatePos)
      const x = center + half * 0.335 * dir
      line(c, '#ffcc7c', 2, x - dir * 6, y - 5, x, y, x - dir * 6, y + 5)
    }
    c.translate(xAt(g.s) + half * gatePos, y)
    c.scale(scale, scale)
    if (g.type === 'pad') {
      halo(c, 0, 0, 46, '#27ffe37a')
      for (let j = 0; j < 3; j++) {
        const k = j * 12 - 11
        line(c, '#083a73', 10, -18, k + 5, 0, k - 4, 18, k + 5)
        line(c, '#67ffed', 6, -18, k + 5, 0, k - 4, 18, k + 5)
      }
    } else {
      for (const d of [-1, 1]) {
        const spread = 6 + Math.sin(d * 3 + race.t * 0.16) * 4
        line(c, '#a4eff995', 1, d * 11, -11, d * 27, -spread - 5, d * 33, -1)
        line(c, '#a4eff9a4', 1, d * 6, 12, d * 22, spread + 9, d * 33, 6)
      }
      panel(c, -26, -13, 52, 27, '#080829')
      panel(c, -21, -14, 42, 3, '#9b668c')
      panel(c, -21, 11, 42, 2, '#763363')
      panel(c, -23, -8, 46, 16, g.phase === undefined ? '#ec2255' : '#e25932')
      for (let j = -20; j < 21; j += 9) line(c, '#ffefac', 4, j, 6, j + 5, -6)
      for (const d of [-1, 1]) {
        panel(c, d * 23 - 4, -12, 8, 24, '#150d33')
        panel(c, d * 23 - 2, -10, 4, 20, '#a7517d')
        disk(c, d * 23, 0, 7, '#390b36')
        disk(c, d * 23, 0, 4, '#ff344d')
        if (race.t % 22 < 12) halo(c, d * 23, 0, 18, '#ff8134')
      }
    }
    c.restore()
  }
  for (const o of [...race.cars.filter((o) => o !== p), p]) {
    const y = yAt(o.s)
    if (y < -130 || y > 420 || race.relay?.crew[o.id]?.docked) continue
    c.save()
    c.translate(xAt(o.s) + half * o.x, y)
    c.rotate(o.vx * 9 + Math.sin(o.s / 7) * 0.02 + o.branch!.roll * 0.16)
    c.scale(scale, scale)
    if (o !== p && Math.abs(y - top) < 52 && Math.abs(o.x - p.x) < 0.28) c.globalAlpha = 0.4
    craft(c, o, race.t)
    c.restore()
  }

  if (race.relay) {
    const at = (s: number, x: number) => ({ x: xAt(s) + half * x, y: yAt(s), k: Math.min(1.1, scale) })
    tapeFlight(c, race, (o) => ({ ...at(o.s, o.x), y: yAt(o.s) + 14 * scale }), at)
  }
}
