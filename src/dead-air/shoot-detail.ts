import { L, R, A } from './engine'
import { box, path, blue, gold, white, dark, type Ctx } from './street-art'
import type { Pilot, Pos } from './shoot-escort'

const plum = '#39274c',
  steel = '#706791',
  shine = '#c0b9dc',
  panel = '#252044'
const sand = '#ffab76',
  danger = '#ff315d'
const mirror = [-1, 1]
function line(c: Ctx, col: string, width: number, x: number, y: number, u: number, v: number) {
  c.beginPath()
  c.moveTo(Math.round(x), Math.round(y))
  c.lineTo(Math.round(u), Math.round(v))
  c.strokeStyle = col
  c.lineWidth = width
  c.stroke()
}
function oval(c: Ctx, col: string, x: number, y: number, rx: number, ry: number) {
  c.fillStyle = col
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  c.fill()
}
function wheel(c: Ctx, x: number, y: number, t: number, r: number, col: string, turbine = false) {
  c.save()
  c.translate(x, y)
  oval(c, dark, 0, 0, r, r)
  oval(c, col, 0, 0, r - 2, r - 2)
  oval(c, panel, 0, 0, r - 4, r - 4)
  const n = turbine ? 10 : 4
  c.rotate(((t % 120) * Math.PI * 2) / (turbine ? 69 : 60))
  for (let i = 0; i < n; i++) {
    c.rotate((Math.PI * 2) / n)
    if (turbine) {
      path(c, steel, 4, -3, r - 4, -3, r - 6, 5, 5, 0)
      box(c, shine, 7, -2, 6, 1)
    } else box(c, col, 1, -1, r - 4, 2)
  }
  c.restore()
  box(c, dark, x - 3, y - 3, 7, 7)
  box(c, col, x - 2, y - 2, 5, 5)
  box(c, white, x - 1, y - 1, 2, 2)
}
function windowBay(c: Ctx, x: number, k: number, t: number, lit: boolean, wave = false) {
  const u = x + 10
  // Different silhouettes and sleeping passengers seen through uneven glass.
  box(c, dark, x, 13, 35, 23)
  box(c, lit ? '#b2526a' : '#2e5e79', x + 2, 15, 31, 18)
  box(c, wave ? '#ffdc85' : lit ? '#f9a876' : '#6dc8cf', x + 2, 16, 31, 11)
  box(c, lit ? '#ffe9a8' : '#a9eeff', x + 5, 16, 24, 1)
  for (let j = 0; j < 2; j++) {
    const q = (j + k) % 4
    if (q === 3) continue
    const px = u + j * 13,
      py = 22 + 2 * q + Math.floor(Math.sin(t * 0.031 + k) * 1.2)
    const coat = q === 0 ? '#512141' : '#1f1936'
    box(c, coat, px - 2, py - 2, 5, 6)
    box(c, coat, px - 3, py, 7, 3)
    path(c, coat, px - 6, py + 5, px - 2, py + 3, px + 2, py + 3, px + 5, py + 6, px + 6, 33, px - 6, 33)
    if (q === 1) box(c, coat, px - 4, py + 1, 3, 7)
    if (wave && j === 1) {
      const palm = px + 3 + Math.sin(k * 7 + t * 0.24) * 3.8
      line(c, coat, 2, px + 2, py + 5, px + 4, py + 0.5)
      line(c, coat, 2, px + 4, py + 0.5, palm, py - 4)
      box(c, coat, palm - 1, py - 6, 3, 3)
    } else if (q === 2) {
      line(c, coat, 2, px + 3, py + 6, px + 5, py - 4)
      box(c, coat, px + 4, py - 6, 2, 3)
    }
  }
  box(c, panel, x + 14, 15, 2, 19)
  path(c, '#f8f6ee45', x + 21, 15, x + 28, 15, x + 18, 33, x + 12, 33)
  box(c, steel, x, 36, 35, 1)
}
function carriage(c: Ctx, x: number, k: number, t: number, lit = false) {
  c.save()
  c.translate(x, 283)
  const hue = ['#843955', '#345378', '#763e65'][k]
  const edge = ['#df7994', '#8bb7cf', '#dc91ca'][k]
  const signal = k === 1 ? blue : sand
  box(c, panel, -6, 25, 24, 6)
  box(c, steel, -7, 26, 21, 2)
  box(c, dark, -2, 3, 7, 39)
  for (let i = 0; i < 8; i++) box(c, plum, -1, 7 + i * 4, 5, 2)
  for (const u of [18, 210]) {
    wheel(c, u, 49, -t, 10, steel)
    wheel(c, u + 20, 49, -t, 10, steel)
    box(c, dark, u - 2, 45, 24, 7)
    box(c, '#6e577a', u, 46, 21, 3)
    box(c, dark, u + 3, 46, 3, 3)
    box(c, dark, u + 15, 46, 3, 3)
  }
  path(c, dark, 2, 1, 242, 1, 247, 6, 247, 40, 233, 46, 13, 46, 2, 41)
  path(c, hue, 5, 2, 240, 2, 243, 8, 243, 37, 235, 41, 12, 41, 5, 37)
  box(c, edge, 5, 3, 236, 4)
  for (let j = 0; j < 6; j++) {
    box(c, plum, 10 + j * 39, 8, 36, 3)
    box(c, edge, 10 + j * 39, 8, 8, 1)
  }
  for (const u of [12, 210]) {
    box(c, dark, u, 13, 25, 30)
    for (const s of [0, 1]) {
      const v = u + 2 + s * 11
      box(c, steel, v, 15, 10, 24)
      box(c, panel, v, 17, 8, 11)
      box(c, signal, v + 2, 18, 4, 8)
      for (let j = 0; j < 3; j++) box(c, plum, v + 2, 30 + j * 3, 6, 1)
    }
    box(c, signal, u + 6, 12, 13, 2)
  }
  if (k === 2 && !lit) {
    box(c, plum, 42, 12, 161, 29)
    for (let i = 0; i < 5; i++) {
      const u = 43 + i * 32
      box(c, dark, u, 16, 28, 21)
      box(c, '#685681', u, 17, 26, 18)
      for (let j = 0; j < 5; j++) box(c, panel, u + 2 + j * 5, 18, 3, 16)
      box(c, shine, u + 1, 18, 24, 1)
      box(c, '#d898a4', u + 16, 27, 6, 4)
    }
    for (const a of [67, 161]) {
      path(c, dark, a, 10, a + 6, 10, a + 22, 40, a + 15, 40)
      line(c, sand, 2, a + 3, 11, a + 18, 39)
    }
  } else {
    for (let i = 0; i < 4; i++) windowBay(c, 42 + 42 * i, k * 2 + i, t, k === 0 || lit, lit)
  }
  box(c, dark, 9, 38, 227, 3)
  for (let j = 0; j < 11; j++) box(c, j === 0 || j === 10 ? signal : edge, 12 + 20 * j, 39, 14, 1)
  for (let j = 0; j < 4; j++) {
    const u = 60 + j * 31
    box(c, dark, u, 45, 29, 8)
    box(c, plum, u + 1, 46, 27, 4)
    box(c, steel, u + 2, 46, 10, 1)
  }
  box(c, signal, 4, 23, 4, 9)
  box(c, '#ff496b', 239, 23, 4, 9)
  c.restore()
}
function support(c: Ctx, x: number, t: number, k: number) {
  c.save()
  c.translate(x, 0)
  box(c, '#241739', 0, 113, 8, 169)
  box(c, '#864264', 2, 119, 1, 162)
  for (let j = 0; j < 7; j++) {
    const u = 122 + j * 23
    line(c, '#29163b', 3, 6, u, 17, u + 20)
    line(c, '#29163b', 2, 17, u, 6, u + 20)
  }
  box(c, '#281538', 16, 113, 4, 169)
  box(c, '#291839', -26, 129, 77, 5)
  line(c, '#251637', 3, -20, 134, 3, 163)
  line(c, '#251637', 3, 47, 134, 18, 163)
  box(c, dark, 2, 102, 13, 19)
  box(c, k === 2 ? danger : '#de8d5f', 4, 105, 9, 6)
  box(c, t % 48 < 24 ? white : '#9c435d', 5, 115, 7, 3)
  for (const a of [-20, 40]) {
    box(c, '#2c193f', a, 121, 7, 13)
    for (let i = 0; i < 3; i++) box(c, '#844562', a, 122 + 3 * i, 7, 1)
  }
  c.restore()
}

export function railScene(c: Ctx, t: number, lit = 0) {
  const k = Math.min(3, Math.floor(t / 570))
  if (k) box(c, ['', '#070e2f26', '#22064649', '#41091a42'][k], 0, 0, 640, 283)
  const mast = 556 - ((t * 1.65) % 643)
  for (let x = mast - 643; x < 710; x += 643) {
    if (x + 643 > 0) {
      c.strokeStyle = '#271339ac'
      c.lineWidth = 1
      for (const h of [124, 135]) {
        c.beginPath()
        c.moveTo(x - 16, h)
        c.quadraticCurveTo(x + 299, h + 33, x + 627, h)
        c.stroke()
      }
    }
    if (x > -51) support(c, x, t, k)
  }
  // Foreground catenary flashes past above the space used for jumping.
  if (k === 1 || k === 3) {
    for (let x = -((t * 4) % 324); x < 640; x += 324) {
      box(c, dark, x, 32, 325, 7)
      for (let j = 0; j < 8; j++) {
        line(c, '#231538', 3, x + j * 41, 38, x + j * 41 + 19, 58)
        line(c, '#231538', 3, x + j * 41 + 20, 58, x + j * 41 + 41, 38)
      }
      box(c, dark, x, 57, 325, 5)
      box(c, plum, x + 80, 62, 70, 6)
      box(c, sand, x + 88, 64, 54, 3)
      path(c, '#ffc59f1b', x + 88, 67, x + 142, 67, x + 168, 122, x + 63, 122)
    }
  }
  for (let j = 0; j < 24; j++) {
    const x = ((1128 + j * 281 - ((t * 2) % 1128)) % 1128) - 80
    const y = 246 + ((j * 19) % 34)
    box(c, '#ffd3a681', x, y, 9 + (j % 8), 1)
  }
  if (k >= 2) {
    for (let j = 0; j < 49; j++) {
      const x = ((801 + j * 59 - ((t * (3 + (j % 3))) % 801)) % 801) - 31
      const y = 41 + ((j * 37 + t * (2 + (j % 2))) % 238)
      line(c, k === 2 ? '#b3edff43' : '#f1ab9752', 1, x, y, x - 9, y + 6)
    }
  }
  box(c, '#130d28', 0, 283, 640, 70)
  const dx = (t * 2) % 750
  for (let i = 0; i < 6; i++) carriage(c, i * 250 - dx, i % 3, t, i % 3 < lit)
  box(c, dark, 0, 281, 640, 3)
  box(c, '#ffb180', 0, 282, 640, 2)
  for (let x = -((t * 2) % 29); x < 640; x += 29) box(c, panel, x, 282, 3, 2)
}

export function canalScene(c: Ctx, t: number) {
  const k = Math.min(3, Math.floor(t / 570))
  const hue = [blue, '#ffcf76', '#ff88ed', '#ff6765'][k]
  // Foam runs faster than the water. Marker buoys share the scrolling bank.
  for (let j = 0; j < 58; j++) {
    const y = (j * 29 + Math.floor(t * (1.9 + (j % 4) * 0.26))) % 360
    const x = 161 + ((j * 193) % 315) + Math.sin((j + t) * 0.067) * 4
    box(c, j % 4 ? hue + '25' : '#ffffff41', x, y, 2 + (j % 5), 1)
  }
  for (const side of mirror) {
    c.save()
    c.translate(320 + 181 * side, 0)
    c.scale(side, 1)
    box(c, '#110e2ed9', -4, 0, 13, 360)
    for (let y = ((t * 2) % 160) - 160; y < 360; y += 160) {
      for (let j = 0; j < 4; j++) {
        box(c, hue, 0, y + j * 40, 2, 29)
        box(c, steel, 7, y + j * 40, 1, 31)
      }
      box(c, dark, -9, y + 42, 28, 49)
      box(c, steel, -6, y + 44, 23, 44)
      for (let j = 0; j < 4; j++) {
        box(c, panel, -5, y + 47 + j * 10, 20, 7)
        box(c, shine, -3, y + 49 + j * 10, 5, 1)
      }
      box(c, hue, -8, y + 53, 3, 24)
      box(c, white, -7, y + 59, 1, 12)
      path(c, hue + '28', -9, y + 53, -59, y + 43, -49, y + 78, -9, y + 77)
    }
    if (k) {
      const offset = (t * 2 + side * 90 + 420) % 420
      for (const y of [offset - 420, offset]) {
        if (y < -74 || y > 416) continue
        path(c, '#120c28', 14, y - 34, 126, y - 50, 145, y + 36, 23, y + 27)
        path(c, '#403560', 18, y - 29, 103, y - 42, 112, y + 28, 29, y + 21)
        box(c, steel, 42, y - 23, 65, 41)
        box(c, panel, 44, y - 21, 61, 37)
        for (let i = 0; i < 6; i++) box(c, i % 2 ? hue : steel, 64 + i * 6, y - 18, 3, 31)
        wheel(c, 42, y + 1, t, 24, hue, true)
        for (let i = 0; i < 3; i++) box(c, hue, 78 + i * 16, y + 25, 8, 3)
      }
    }
    c.restore()
  }
  if (k === 2) {
    for (let j = 0; j < 29; j++) {
      const y = (j * 41 + t * 3) % 362
      line(c, '#a8c8ed50', 1, 5 + j * 22, y, 8 + j * 22, y + 9)
    }
  }
}

function nacelle(c: Ctx, t: number, color: string, x: number, y: number, booster: boolean) {
  const n = booster ? 23 : 10
  const trail = Math.round(Math.abs(Math.cos(t * 0.43 + x)) * 7) + n
  path(c, color + '4b', x - 6, y + 9, x + 5, y + 9, x + 2, y + 15 + trail, x, y + 19 + trail, x - 3, y + 14 + trail)
  path(
    c,
    color,
    x - 3,
    y + 10,
    x + 3,
    y + 10,
    x + 2,
    y + 13 + trail * 0.8,
    x,
    y + 14 + trail,
    x - 2,
    y + 14 + trail * 0.7
  )
  box(c, white, x - 1, y + 10, 2, 5 + trail * 0.55)
  box(c, dark, x - 5, y - 7, 10, 21)
  box(c, steel, x - 4, y - 8, 8, 18)
  box(c, shine, x - 3, y - 6, 5, 9)
  box(c, white, x - 3, y - 7, 2, 7)
  box(c, panel, x - 4, y + 2, 8, 6)
  for (let j = 0; j < 2; j++) box(c, color, x - 3, y + 3 + 2 * j, 6, 1)
  box(c, shine, x - 3, y + 10, 6, 2)
  box(c, white, x - 2, y + 13, 5, 1)
}
// The three airframes have separate wings, intake spacing and exhausts.
// Only the bright canopy in the middle counts for a bullet contact.
export function skiff(c: Ctx, p: Pilot, hero: number, color: string, t: number) {
  const x = Math.round(p.x),
    y = Math.round(p.y)
  const roll = (p.prev & R ? 1 : 0) - (p.prev & L ? 1 : 0)
  const boosts = p.burst > 0
  c.save()
  c.translate(x, y)
  oval(c, '#03031ea8', 3, 10, 23, 13)
  for (const s of mirror) {
    c.save()
    c.scale(s, 1)
    const n = s * roll
    c.scale(n > 0 ? 0.89 : 1, 1)
    c.translate(0, n)
    if (hero === 0) {
      path(c, dark, 2, -13, 17, 1, 27, -4, 28, 13, 11, 11, 1, 16)
      path(c, steel, 3, -8, 17, 4, 25, -1, 25, 10, 6, 8)
      path(c, shine, 7, -5, 17, 4, 25, -1, 24, 3, 17, 6)
      path(c, color, 10, -1, 18, 6, 24, 3, 24, 7, 14, 8)
      box(c, dark, 22, -4, 4, 9)
      box(c, color, 23, -3, 2, 6)
    } else if (hero === 1) {
      path(c, dark, 1, -11, 11, -11, 16, -7, 23, -7, 27, 8, 23, 15, 1, 13)
      path(c, steel, 2, -9, 10, -9, 15, -5, 21, -5, 24, 7, 21, 12, 3, 9)
      box(c, panel, 16, -3, 6, 12)
      for (let j = 0; j < 3; j++) box(c, color, 17, -2 + j * 4, 4, 2)
      box(c, shine, 16, -6, 6, 2)
      box(c, gold, 21, 7, 4, 3)
    } else {
      path(c, dark, 1, -14, 11, -4, 19, -8, 23, -18, 26, -15, 23, 4, 14, 15, 0, 10)
      path(c, steel, 3, -8, 11, -1, 21, -7, 23, -11, 21, 3, 15, 11, 0, 8)
      path(c, shine, 10, 0, 20, -7, 17, 0, 12, 3)
      path(c, color, 13, 1, 19, -3, 21, -8, 20, 1, 14, 10)
      box(c, color, 22, -14, 2, 8)
      box(c, white, 22, -16, 2, 3)
    }
    const u = [12, 10, 11][hero]
    nacelle(c, t, color, u, 2, boosts)
    if (p.spread > 0) {
      box(c, dark, 17, -11, 5, 12)
      box(c, gold, 18, -10, 3, 8)
      box(c, white, 18, -12, 2, 4)
    }
    c.restore()
  }
  const nose = hero === 1 ? 18 : hero === 2 ? 25 : 22
  path(c, dark, -9, 9, -7, -9, -3, -nose, 2, -nose, 7, -9, 9, 9, 5, 18, -5, 18)
  path(c, shine, -7, 6, -5, -9, -1, -nose + 2, 3, -14, 6, -7, 6, 9, 2, 14, -4, 14)
  path(c, steel, 2, -14, 6, -7, 6, 9, 2, 14, 1, 2)
  path(c, white, -6, -5, -2, -nose + 4, 0, -13, -2, -7)
  path(c, panel, -6, 5, -4, -7, 0, -12, 5, -6, 6, 5, 3, 9, -4, 9)
  path(c, color, -4, 4, -3, -5, 0, -9, 3, -5, 4, 4, 0, 7)
  box(c, white, -2, -5, 2, 7)
  box(c, '#254463', -2, 4, 5, 1)
  box(c, dark, -4, 10, 8, 5)
  box(c, color, -3, 11, 6, 2)
  box(c, color, -1, 16, 2, 5 + Math.sin(t * 0.45) * 2)
  if (p.prev & A && p.cd > 6) {
    path(c, color + 'ac', -6, -nose + 3, 0, -nose - 13, 6, -nose + 3)
    box(c, white, -1, -nose - 6, 3, 8)
  }
  c.restore()
  if (boosts) {
    c.strokeStyle = color
    c.lineWidth = 3
    c.beginPath()
    c.arc(x, y, 16 + (40 - p.burst) * 10, 0, 7)
    c.stroke()
  }
}

export function bossRig(
  c: Ctx,
  d: Pos,
  vertical: boolean,
  t: number,
  phase: number,
  accent: string,
  beat: number,
  shield: boolean,
  disassembly?: { core: boolean; wing: (c: Ctx, side: number) => void }
) {
  c.save()
  c.translate(Math.round(d.x), Math.round(d.y))
  const armed = beat >= 17 && beat < 77
  const lift = Math.round(Math.sin(t * 0.07) * 5)
  // Retracting outriggers follow the phase and the next pressure wave.
  if (vertical) {
    for (const s of mirror) {
      c.save()
      c.scale(s, 1)
      disassembly?.wing(c, s)
      const u = 89 + 6 * phase + lift,
        v = -16 + lift
      path(c, dark, 8, -20, 19, -48, 42, -55, u + 3, v - 8, u + 12, 8, 35, 12)
      path(c, steel, 10, -18, 21, -44, 39, -50, u, v - 6, u + 9, -2, 43, 9)
      path(c, panel, 15, -15, 26, -39, 36, -44, u, v, u + 4, 0, 43, 6)
      for (let j = 0; j < 6; j++) {
        const x = 26 + j * 7
        box(c, accent, x, -39 + 2 * j, 3, 10 + j)
        box(c, white, x, -39 + 2 * j, 3, 2)
      }
      wheel(c, u, v, t * s, 22, armed ? accent : shine, true)
      box(c, dark, u - 3, v + 23, 7, 24)
      box(c, accent, u - 1, v + 24, 3, 20)
      box(c, armed ? white : steel, u - 4, v + 41, 9, 6)
      path(c, accent + '8c', u - 7, v + 47, u + 8, v + 47, u + 4, v + 53, u, v + 58 + lift)
      c.restore()
    }
    if (disassembly && !disassembly.core) {
      c.restore()
      return
    }
    box(c, dark, -8, -57, 16, 37)
    for (let j = 0; j < 3; j++) box(c, accent, -5, -51 + j * 7, 10, 4)
  } else {
    const h = lift + 1
    // A counterweighted undercarriage rides behind the core.
    if (!disassembly || disassembly.core) {
      path(c, dark, -46, 8, 41, 8, 65, 38 + h, 36, 49 + h, -40, 49 + h, -61, 32 + h)
      path(c, steel, -42, 10, 38, 12, 57, 35 + h, 32, 46 + h, -38, 46 + h, -56, 31 + h)
    }
    for (const s of mirror) {
      c.save()
      c.scale(s, 1)
      if (!disassembly || disassembly.core) wheel(c, 25, 37 + h, s * t, 18, accent, true)
      disassembly?.wing(c, s)
      path(c, dark, 31, -13, 24, -33, 38, -55 - lift, 53, -44 - lift, 52, -15)
      path(c, steel, 34, -13, 29, -32, 39, -51 - lift, 48, -42 - lift, 49, -14)
      for (let j = 0; j < 3; j++) box(c, accent, 35, -39 + j * 6, 10, 2)
      c.restore()
    }
    if (disassembly && !disassembly.core) {
      c.restore()
      return
    }
    box(c, dark, -3, -57, 7, 36)
    box(c, shine, -1, -55, 2, 27)
    for (let j = 0; j < 3; j++) {
      const x = 15 - 3 * j
      box(c, armed ? accent : dark, -x, -39 - j * 7, 2 * x, 3)
    }
    box(c, white, -2, -58, 4, 5)
    path(c, dark, -110, 7, -84, -16, -46, -6, -56, 9, -88, 15)
    for (let j = 0; j < 4; j++) box(c, accent, -99 + j * 4, -1 - j * 2, 3, 9 + j * 2)
    box(c, armed ? white : accent, -108, 6, 13, 2)
    if (beat > 37 && beat < 60) oval(c, '#ffddac84', -103, 5, 4 + (beat - 38) * 0.33, 4 + (beat - 38) * 0.33)
    if (!disassembly)
      for (let j = 0; j < 7; j++) {
        const l = (t * 3 + j * 13) % 86
        box(c, accent + '87', 75 + l, j * 4 - 7, 8, 2)
      }
  }
  if (shield) {
    for (let j = 0; j < 6; j++) {
      const a = t * 0.033 + (j * Math.PI) / 3
      const x = Math.cos(a) * 102,
        y = Math.sin(a) * 53
      path(c, blue, x - 4, y, x, y - 4, x + 4, y, x, y + 4)
    }
  }
  c.restore()
}

// Paint the first preview immediately, even while the panorama is decoding.
export function firstLight(c: Ctx, vertical: boolean, t: number) {
  if (vertical) {
    box(c, '#071132', 0, 0, 640, 360)
    for (const x of [0, 508]) {
      box(c, panel, x, 0, 132, 360)
      for (let y = ((t * 2) % 92) - 92; y < 360; y += 92) {
        box(c, plum, x + 5, y, 122, 89)
        box(c, steel, x + 8, y + 1, 101, 2)
        for (let i = 0; i < 6; i++) box(c, i === 1 ? '#ca6fcd' : dark, x + 10 + i * 19, y + 8, 15, 37)
        wheel(c, x + 63, y + 52, t, 32, steel, true)
      }
    }
    return
  }
  const sky = c.createLinearGradient(0, 0, 0, 282)
  sky.addColorStop(0, '#451451')
  sky.addColorStop(0.57, '#f32967')
  sky.addColorStop(1, '#ff815e')
  c.fillStyle = sky
  c.fillRect(0, 0, 640, 282)
  oval(c, '#ffbf68', 123, 112, 68, 68)
  for (let i = 0; i < 8; i++) box(c, '#ef2868', 50, 104 + 9 * i, 145, 1 + Math.floor(i * 0.55))
  for (let j = 0; j < 2; j++) {
    const dx = Math.round((t * (j + 1) * 0.27) % 704)
    for (let i = 0; i < 22; i++) {
      const x = ((i * 32 + 704 - dx) % 704) - 32,
        y = 235 - ((i * 47 + j * 21) % (j ? 76 : 106))
      box(c, j ? '#25193c' : '#9a2c5e', x, y, 30, 260 - y)
      box(c, panel, x + 10, y - 9, 11, 11)
      for (let k = 0; k < 4; k++) box(c, (i + k) % 3 === 0 ? sand : '#713259', x + 3, y + 5 + k * 6, 20, 2)
    }
  }
  box(c, panel, 0, 254, 640, 28)
  for (let i = 0; i < 87; i++) box(c, i % 3 ? '#ac4882' : sand, (i * 59) % 640, 254 + ((t + i * 7) % 28), 21, 1)
}
