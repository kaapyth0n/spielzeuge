import { rng } from './engine'
import { bitmap, disk, grad, halo, line, mod, panel, playerColors, poly, type Ctx } from './race-art'
import { gateX, type Driver, type Race } from './races'

let roofs: HTMLCanvasElement
function district() {
  roofs ??= bitmap(768, 480, (c) => {
    const rnd = rng(991)
    panel(c, 0, 0, 768, 480, '#130a2a')
    for (let x = 0; x < 768; x += 96) {
      for (let y = 0; y < 480; y += 96) {
        const color = (x + y) % 192 ? '#ff468f' : '#1fddff'
        panel(c, x + 5, y + 3, 84, 89, '#171135')
        panel(c, x + 5, y + 3, 84, 82, '#344473')
        panel(c, x + 7, y + 4, 80, 80, '#232453')
        panel(c, x + 9, y + 8, 76, 72, '#181941')
        for (let j = 0; j < 5; j++) {
          panel(c, x + 11 + j * 7, y + 87, 5, 2, color)
          panel(c, x + 11 + j * 13, y + 66, 10, 4, '#323469')
          panel(c, x + 11 + j * 13, y + 71, 10, 2, '#4b4b8c')
        }
        panel(c, x + 5, y + 43, 2, 24, color)
        if (rnd() > 0.5) {
          disk(c, x + 35, y + 37, 24, '#343873')
          disk(c, x + 35, y + 37, 21, '#0f1030')
          for (let i = 0; i < 10; i++) {
            const a = (i * Math.PI) / 5
            line(c, '#282b58', 6, x + 35, y + 37, x + 35 + Math.cos(a) * 17, y + 37 + Math.sin(a) * 17)
          }
          disk(c, x + 35, y + 37, 7, '#454a7d')
          for (let i = 0; i < 4; i++) panel(c, x + 63, y + 17 + i * 10, 13, 6, '#2b305c')
        } else {
          panel(c, x + 15, y + 14, 63, 45, '#333260')
          for (let i = 0; i < 7; i++) panel(c, x + 19, y + 18 + i * 5, 55, 3, '#151035')
          if (rnd() > 0.5) {
            panel(c, x + 20, y + 20, 53, 30, color)
            panel(c, x + 21, y + 21, 51, 28, '#191735')
            for (let i = 0; i < 3; i++)
              line(c, color, 3, x + 28 + i * 14, y + 42, x + 34 + i * 14, y + 28, x + 40 + i * 14, y + 42)
            halo(c, x + 46, y + 35, 29, color + '42')
          }
        }
      }
    }
  })
  return roofs
}

function hydrofoil(c: Ctx, p: Driver, t: number) {
  const color = playerColors[p.id],
    dark = '#0c0929'
  const speed = p.boost || p.burst ? 66 : 31
  poly(c, grad(c, 12, 88, '#97faff95', '#82faff3b', '#82faff00'), -14, 13, 14, 13, 37, 88, -37, 88)
  for (let i = 0; i < 28; i++) {
    const x = (mod(i * 43, 83) - 42) * 0.45
    const y = mod(i * 43 + t * 5, 65)
    const dx = x * (1 + y * 0.026)
    line(c, i % 2 ? '#f5ffff80' : color + '77', 1, dx, 13 + y, dx + x / 5, 18 + y)
  }
  for (const d of [-1, 1]) {
    const len = speed + Math.sin(d + t * 2.4) * 5
    for (let j = 0; j < 11; j++) {
      const z = mod(15 * j + t * 4, 69)
      const x = d * (12 + z * 0.39 + 2 * Math.sin(j * 7))
      line(c, '#c8ffffae', 1, x, z + 4, x + d * 4, z + 9)
    }
    poly(c, color, d * 6, 9, d * 12, 9, d * 9, len + 11)
    poly(c, '#fcfff3', d * 7, 9, d * 11, 9, d * 9, len * 0.8)
    poly(c, dark, d * 4, -15, d * 12, -9, d * 17, 16, d * 8, 13, d * 4, 20)
    poly(c, color, d * 6, -10, d * 10, -8, d * 14, 10, d * 7, 6)
    panel(c, d * 11 - 3, 12, 6, 3, '#fff0d8')
  }
  poly(c, dark, 0, -26, 9, -6, 5, 18, -5, 18, -9, -6)
  poly(c, color, 0, -23, 8, -5, 4, 16, -4, 16, -8, -5)
  poly(c, '#fff8c6', 0, -22, 3, -7, -4, 9, -7, -5)
  poly(c, dark, 0, -14, 6, -3, 4, 8, -4, 8, -6, -3)
  poly(c, '#695baf', 0, -12, 4, -3, -2, 2, -4, -4)
  panel(c, -3, 11, 6, 2, dark)
  panel(c, -3, 14, 6, 2, dark)
  for (const d of [-1, 1]) {
    line(c, '#fce5cc', 1, d * 14, 7, d * 10, -8, d * 6, -11)
    line(c, dark, 1.7, d * 12, 2, d * 9, -4, d * 10, 8)
    panel(c, d * 7 - 1, 8, 2, 4, '#ec456d')
  }
  if (p.boost || p.burst) halo(c, 0, 22, 31, color + '93')
}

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
  const left = -Math.floor((768 - w) / 2 + origin * half * 0.55)
  c.imageSmoothingEnabled = false
  for (let y = mod(move, 480) - 480; y < 365; y += 480) c.drawImage(district(), left, Math.floor(y))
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
  if (race.finish - p.s < 117) {
    const size = half / 8
    for (let i = 0; i < 16; i++) {
      panel(c, xAt(race.finish) - half + i * size, yAt(race.finish), size, size, i % 2 ? '#fff4df' : '#141432')
      panel(c, xAt(race.finish) - half + i * size, yAt(race.finish) + size, size, size, i % 2 ? '#141432' : '#fff4df')
    }
  }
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
      panel(c, -26, -11, 52, 22, '#080829')
      panel(c, -23, -8, 46, 16, g.phase === undefined ? '#ec2255' : '#e25932')
      for (let j = -20; j < 21; j += 9) line(c, '#ffefac', 4, j, 6, j + 5, -6)
      for (const d of [-1, 1]) {
        disk(c, d * 23, 0, 7, '#390b36')
        disk(c, d * 23, 0, 4, '#ff344d')
        if (race.t % 22 < 12) halo(c, d * 23, 0, 18, '#ff8134')
      }
    }
    c.restore()
  }
  for (const o of [...race.cars.filter((o) => o !== p), p]) {
    const y = yAt(o.s)
    if (y < -130 || y > 420) continue
    c.save()
    c.translate(xAt(o.s) + half * o.x, y)
    c.rotate(o.vx * 9 + Math.sin(o.s / 7) * 0.02)
    c.scale(scale, scale)
    if (o !== p && Math.abs(y - top) < 52 && Math.abs(o.x - p.x) < 0.28) c.globalAlpha = 0.4
    hydrofoil(c, o, race.t)
    c.restore()
  }
}
