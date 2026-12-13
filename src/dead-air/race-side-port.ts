import { paint } from './race-photo'
import { rng, U } from './engine'
import { bitmap, disk, grad, halo, line, mod, panel, poly, type Ctx } from './race-art'
import { railY } from './race-branches'
import type { Driver, Race } from './races'

const stock = new Map<number, HTMLCanvasElement>()
const steel = '#140f30',
  rim = '#42224e'
const inks = ['#ff788d', '#6dfff9', '#ff944e']
const accent = ['#8af9ff', '#fd59c0', '#ffed95']
const width = 1260
function district(id: number) {
  if (stock.has(id)) return stock.get(id)!
  const layer = bitmap(width, 218, (c) => {
    const rnd = rng(710 + id * 173)
    const light = inks[id],
      aux = accent[id]
    function lattice(x: number, y: number, n: number) {
      panel(c, x, y, 10, n, steel)
      panel(c, x + 1, y, 1, n, rim)
      panel(c, x + 8, y, 1, n, light)
      for (let i = 0; i < n - 8; i += 10) {
        line(c, '#723758', 1, x + 1, y + i, x + 7, y + i + 5, x + 1, y + i + 10)
        panel(c, x, y + i + 2, 10, 1, steel)
      }
    }
    function vents(x: number, y: number, n: number) {
      for (let j = 0; j < n; j++) {
        panel(c, x + j * 4, y, 3, 7, rim)
        panel(c, x + j * 4, y + 1, 2, 5, j % 5 === 1 ? light : '#7a4269')
        panel(c, x + j * 4, y + 2, 3, 2, steel)
      }
    }
    function box(x: number, y: number, paint: string) {
      panel(c, x, y, 65, 21, steel)
      panel(c, x + 2, y + 2, 62, 18, paint)
      for (let i = 3; i < 61; i += 4) panel(c, x + i, y + 4, 2, 14, '#140c2a61')
      panel(c, x + 3, y + 1, 59, 1, light + 'bb')
      for (const dx of [3, 61]) panel(c, x + dx, y + 2, 1, 18, '#130d2d')
      panel(c, x + 8, y + 7, 15, 4, '#ecd2ac9f')
      for (let i = 0; i < 4; i++) panel(c, x + 9 + i * 3, y + 8, 1, 3, steel)
      panel(c, x + 50, y + 5, 7, 3, aux)
    }
    function beacon(x: number, y: number) {
      panel(c, x - 1, y, 2, 18, steel)
      halo(c, x, y, 13, light + 'de')
      panel(c, x - 1, y - 1, 3, 3, '#fffada')
    }
    function windowRow(x: number, y: number, n: number) {
      for (let i = 0; i < n; i++) {
        const sx = x + i * 7
        panel(c, sx, y, 5, 4, rnd() > 0.27 ? aux : '#45304d')
        panel(c, sx, y + 3, 5, 1, rim)
      }
    }
    function sign(x: number, y: number, n: string) {
      const w = 78
      panel(c, x - 4, y - 4, w + 8, 37, steel)
      panel(c, x - 3, y - 3, w + 6, 35, light)
      panel(c, x - 2, y - 2, w + 4, 33, steel)
      panel(c, x + 1, y + 1, w - 2, 27, '#392343')
      c.font = '900 25px monospace'
      c.fillStyle = aux
      c.fillText(n, x + 7, y + 24)
      for (let j = 0; j < 12; j++) panel(c, x, y + 2 * j, w, 1, '#130c233b')
      for (let i = 0; i < 6; i++) panel(c, x + w - 9, y + 3 + 4 * i, 5, 2, i === 4 ? aux : light)
      for (let i = 0; i < 2; i++) lattice(x + 6 + 56 * i, y + 33, 218 - y - 33)
    }
    if (id === 0) {
      // Salvage carrier. The waterline and cargo stacks move together.
      for (const base of [50, 769]) {
        const deck = 181
        for (let i = 0; i < 5; i++) {
          const rows = i === 0 || i === 4 ? 1 : 2 + Math.floor(rnd() * 2)
          for (let j = 0; j < rows; j++)
            box(base + 68 + i * 65, deck - (j + 1) * 20, ['#734162', '#2b4665', '#783346'][(i + j) % 3])
        }
        poly(c, steel, base, deck, base + 462, deck, base + 415, 217, base + 24, 217)
        panel(c, base + 4, deck + 1, 453, 2, light)
        panel(c, base + 13, deck + 8, 433, 5, rim)
        for (let j = 0; j < 33; j++) panel(c, base + 18 + j * 13, deck + 17, 4, 1, aux)
        panel(c, base + 8, 133, 56, 48, steel)
        panel(c, base + 20, 111, 31, 34, steel)
        panel(c, base + 16, 119, 38, 7, rim)
        windowRow(base + 19, 121, 5)
        windowRow(base + 11, 137, 7)
        vents(base + 11, 157, 12)
        for (let j = 0; j < 4; j++) panel(c, base + 11, 145 + j * 6, 49, 1, rim)
        lattice(base + 29, 83, 29)
        beacon(base + 34, 69)
        line(c, steel, 1, base + 6, 134, base + 31, 88, base + 113, 142)
      }
      sign(583, 116, '89.9')
    } else if (id === 1) {
      for (let i = 0; i < 4; i++) {
        const x = 88 + i * 312
        lattice(x - 38, 19, 199)
        lattice(x + 31, 19, 199)
        panel(c, x - 46, 23, 88, 9, steel)
        line(c, steel, 5, x - 34, 30, x + 35, 130, x + 35, 181, x - 33, 145)
        panel(c, x - 26, 74, 51, 124, '#162040')
        for (let j = 0; j < 6; j++) panel(c, x - 22 + 8 * j, 81, 4, 125, rim)
        beacon(x - 33, 6)
        beacon(x + 35, 6)
        const y = 96
        for (const [r, ink] of [
          [53, steel],
          [49, '#54406f'],
          [45, '#2d264d'],
          [42, light],
          [40, steel],
          [35, '#253362'],
        ] as const)
          disk(c, x, y, r, ink)
        for (let j = 0; j < 21; j++) {
          const a = (j * Math.PI * 2) / 21,
            dx = Math.sin(a),
            dy = Math.cos(a)
          line(c, '#0e1534', 5, x + dx * 28, y + dy * 28, x + dx * 6 - 7 * dy, y + dy * 6 + 7 * dx)
          line(c, aux, 1, x + dx * 37, y + dy * 37, x + dx * 40, y + dy * 40)
        }
        disk(c, x, y, 10, rim)
        disk(c, x, y, 6, aux)
        halo(c, x, y, 46, '#48f3ff51')
        panel(c, x + 42, 155, 242, 14, steel)
        panel(c, x + 45, 156, 232, 2, light)
        windowRow(x + 48, 161, 33)
        if (i !== 3) sign(x + 118, 113, i === 1 ? '∆ 07' : '03')
      }
    } else {
      for (let i = 0; i < 14; i++) {
        const x = 19 + i * 89,
          y = 110 - Math.floor(rnd() * 68)
        if (i % 3 === 0) {
          lattice(x, y + 9, 213 - y)
          line(c, steel, 4, x + 5, y + 12, x + 72, y + 43, x + 5, y + 59)
          beacon(x + 4, y - 6)
        } else {
          poly(c, steel, x - 9, 216, x - 3, y, x + 13, y, x + 21, 216)
          for (let j = 0; j < 10; j++) {
            const sx = x - 4 - j,
              sy = y + 13 * j
            panel(c, sx, sy, 19 + j, 3, j % 3 === 0 ? '#683046' : rim)
            panel(c, sx, sy, 2, 7, light)
          }
          line(c, light, 1, x - 5, y + 3, x + 14, y + 3)
          if (i % 3 === 1) {
            halo(c, x + 6, y, 54, '#ff802bd7')
            poly(c, '#ef5945', x, y, x - 9, y - 36, x + 6, y - 19, x + 12, y - 39, x + 17, y - 14, x + 11, y)
            poly(c, '#ffdc68', x + 2, y, x + 3, y - 18, x + 7, y - 10, x + 12, y - 22, x + 10, y)
          }
        }
        panel(c, x - 10, 148, 104, 10, steel)
        panel(c, x - 10, 148, 104, 1, light)
        vents(x - 4, 151, 15)
      }
      sign(535, 106, '07')
    }
    for (let j = 0; j < 31; j++) {
      const x = j * 42,
        h = Math.floor(6 + rnd() * 27)
      panel(c, x, 218 - h, 40, h, steel)
      panel(c, x + 2, 217 - h, 38, 1, light)
      if (h > 12) vents(x + 2, 220 - h, 9)
    }
  })
  stock.set(id, layer)
  return layer
}
export function sideCity(c: Ctx, race: Race, p: Driver, h: number, road: number, scale: number) {
  const progress = p.s / race.finish
  const a = Math.max(0, Math.min(1, (progress - 0.27) / 0.1)),
    b = Math.max(0, Math.min(1, (progress - 0.63) / 0.1))
  c.save()
  if (a > 0) {
    c.globalAlpha = a - b
    panel(c, 0, 0, 640, road, grad(c, 0, road, '#0b1134cf', '#292991a4', '#126ebc8a'))
  }
  if (b > 0) {
    c.globalAlpha = b
    panel(c, 0, 0, 640, road, grad(c, 0, road, '#220021a1', '#db301859', '#af1133ab'))
  }
  const phase = [1 - a, a - b, b]
  for (let i = 0; i < phase.length; i++) {
    if (phase[i] === 0) continue
    c.globalAlpha = phase[i]
    const height = scale * (i === 0 ? 153 : 167)
    for (let x = -mod(p.s * 0.92, width); x < 640; x += width)
      c.drawImage(district(i), Math.floor(x), road - height, width, height)
  }
  c.restore()
  const t = race.t
  // Survey lights sweeping through the rain. Keep them behind all race cues.
  if (a - b > 0) {
    c.save()
    c.globalAlpha = a - b
    const ratio = (167 * scale) / 218
    for (let offset = -mod(p.s * 0.92, width); offset < 640; offset += width) {
      for (let k = 0; k < 4; k++) {
        const x = offset + 88 + k * 312
        if (x < -48 || x > 688) continue
        c.save()
        c.translate(x, road - 122 * ratio)
        c.scale(1, ratio)
        for (let j = 0; j < 7; j++) {
          const a = j * ((Math.PI * 2) / 7) + t * (k % 2 ? -0.036 : 0.036)
          const dx = Math.cos(a),
            dy = Math.sin(a)
          line(c, '#7ffbfe52', 3.3, dx * 11, dy * 11, dx * 33 - dy * 7, dy * 33 + dx * 7)
          line(c, '#7ffbfe99', 0.95, dx * 11, dy * 11, dx * 33 - dy * 7, dy * 33 + dx * 7)
        }
        halo(c, 0, 0, 17 + 3 * Math.sin(t * 0.14), '#ffacd57b')
        c.restore()
      }
    }
    for (let j = 0; j < 34; j++) {
      const x = mod(61 * j - t * 6, 715) - 20,
        y = mod(37 * j + t * 4, h + 10)
      line(c, '#a1f4ff4e', 1, x, y, x - 13, y + 8)
    }
    const x = mod(390 - p.s * 0.87, 730) - 55
    const aim = 130 * Math.cos(t * 0.012)
    poly(c, '#affffa15', x, road - 10, x + aim - 85, 0, x + aim + 64, 0)
    c.restore()
  }
  if (b > 0) {
    for (let i = 0; i < 20; i++) {
      const x = mod(i * 157 - t * 2.35, 734) - 70
      const y = mod(i * 47 - t * 1.1, road)
      line(c, i % 2 ? '#ff8b5899' : '#ffe796a3', 1, x, y, x + 3, y + 3)
    }
  }
}
export function sideDeck(c: Ctx, race: Race, p: Driver, h: number, road: number, speed: number) {
  const moving = p.s * speed
  for (let x = -mod(moving, 188); x < 675; x += 188) {
    panel(c, x, road + 18, 185, h - road - 18, '#170f32')
    panel(c, x + 2, road + 17, 181, 1, '#ef5595')
    panel(c, x + 6, road + 20, 174, 3, '#421451')
    if (h > 192) {
      for (let j = 0; j < 5; j++) line(c, '#61204d', 2, x + 16 + j * 11, road + 42, x + 27 + j * 11, road + 27)
      panel(c, x + 84, road + 25, 31, 16, '#3b1a42')
      for (let j = 0; j < 4; j++) panel(c, x + 87 + j * 7, road + 28, 4, 10, '#130c28')
      for (let j = 0; j < 3; j++) panel(c, x + 125 + j * 13, road + 30, 9, 2, j === 2 ? '#ffdc96' : '#fb5a7a')
      panel(c, x + 2, road + 47, 182, 2, '#501b54')
      panel(c, x + 3, road + 46, 180, 1, '#a33765')
      panel(c, x, road + 56, 188, 12, '#100921')
      line(c, '#2e1a3e', 2, x, road + 53, x + 20, road + 26, x + 20, road + 23)
    }
  }
  const x = 127
  const accent = paint(p)
  halo(c, x, road + 2, 31, p.boost || p.burst ? accent + '8d' : accent + '40')
  if (h > 180) {
    for (let i = 0; i < 13; i++) {
      const f = mod(11 * i + race.t * 3, 27)
      panel(c, x - 49 + i * 6 - f, road + f * 0.42, 11 + (i % 6), 1, i % 3 ? accent + '86' : '#fff6a778')
    }
  }
}
export function cables(c: Ctx, race: Race, p: Driver, road: number, scale: number, speed: number) {
  for (const q of race.branches!) {
    const x = (s: number) => 127 + (s - p.s) * speed
    if (x(q.s) > 684 || x(q.end) < -61) continue
    const y = (s: number) => road - railY(q, s) * scale
    const selected = p.branch!.lane === q.id
    const ink = selected ? '#fff8c5' : '#ffd072'
    const path = []
    for (let s = q.s; s < q.end; s += 2) path.push(x(s), y(s))
    path.push(x(q.end), y(q.end))
    for (let s = q.s + 22; s < q.end - 15; s += 55) {
      const k = x(s),
        height = y(s)
      line(c, '#160d31b8', 5, k, height, k + 11, road)
      line(c, '#bf5d5999', 1, k + 2, height, k + 13, road)
      panel(c, k - 4, height + 2, 9, 4, '#100d2b')
    }
    line(c, steel, 10, ...path)
    line(c, '#d7754c', 5, ...path)
    line(c, ink, 2, ...path)
    for (let s = q.s + mod(race.t * 0.32, 7); s < q.end; s += 7) panel(c, x(s) - 3, y(s) + 2, 6, 1, '#fff9c7')
    for (const m of q.marks) {
      const px = x(m.s),
        py = y(m.s) - 24 * scale
      if (px < -40 || px > 682) continue
      const claimed = !!m.claim
      const color = claimed ? '#ac96af' : ink
      const enter = m.s === q.s
      c.save()
      c.translate(px, py)
      c.scale(Math.max(0.86, scale * 0.86), Math.max(0.86, scale * 0.86))
      halo(c, 0, 0, 23, claimed ? '#7883ab8b' : '#ffb63190')
      poly(c, color, -12, -6, -6, -12, 6, -12, 12, -6, 12, 6, 6, 12, -6, 12, -12, 6)
      poly(c, steel, -10, -5, -5, -10, 5, -10, 10, -5, 10, 5, 5, 10, -5, 10, -10, 5)
      c.rotate(enter ? 0 : m.key === U ? -Math.PI / 2 : Math.PI / 2)
      line(c, color, 2.4, -7, 0, 6, 0)
      line(c, color, 2.4, 0, -6, 6, 0, 0, 6)
      c.restore()
    }
  }
}
