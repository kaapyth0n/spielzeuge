import { glow, shade } from './shoot-art-light'
import { skyline } from './shoot-art-horizon'
export { skiff } from './shoot-art-skiff'
import { box, path, blue, white, dark, type Ctx } from './street-art'
import type { Pos } from './shoot-escort'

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
  // Brushed rail panels, reflected overhead strips and road grit.
  shade(c, 4, 4, 239, 37, '#ffb38028', '#2b103300', '#140b2e34')
  const glint = ((t * 1.1 + k * 87) % 399) - 72
  c.save()
  c.beginPath()
  c.rect(6, 5, 235, 32)
  c.clip()
  path(c, '#ffc2c336', glint, 2, glint + 25, 2, glint + 6, 38, glint - 19, 38)
  path(c, '#ffebc94d', glint + 30, 2, glint + 35, 2, glint + 15, 38, glint + 10, 38)
  c.restore()
  box(c, '#0e071c', 10, 41, 227, 3)
  for (let i = 0; i < 16; i++) {
    box(c, i % 6 ? steel : edge, 12 + 14 * i, 42, 8, 1)
    box(c, edge, 11 + 14 * i, 4, 2, 1)
  }
  glow(c, 5, 25, 9, 15, signal, 0.41)
  glow(c, 242, 25, 12, 16, '#ff3558', 0.52)
  box(c, white, 241, 24, 1, 4)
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
  box(c, '#7c3a62', 4, 95, 1, 13)
  box(c, '#aa4b6f', 6, 86, 1, 16)
  box(c, '#f08972', 6, 86, 2, 2)
  box(c, '#5e2a56', 3, 113, 9, 1)
  glow(c, 8, 106, 13, 16, k === 2 ? danger : '#ff763f', 0.6)
  for (let i = 0; i < 6; i++) box(c, i % 2 ? '#773049' : '#201337', 5, 139 + i * 4, 11, 3)
  line(c, '#472148', 1, 27, 131, 54, 94)
  line(c, '#472148', 1, 54, 94, 69, 101)
  box(c, '#1c1028', 43, 96, 21, 3)
  box(c, '#ffa874', 47, 98, 13, 2)
  for (const a of [-20, 40]) {
    box(c, '#2c193f', a, 121, 7, 13)
    for (let i = 0; i < 3; i++) box(c, '#844562', a, 122 + 3 * i, 7, 1)
  }
  c.restore()
}

export function railScene(c: Ctx, t: number, lit = 0, reduced = false) {
  const k = Math.min(3, Math.floor(t / 570))
  skyline(c, t, reduced)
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
  if ((k === 1 || k === 3) && !reduced) {
    for (let x = -((t * 4) % 324); x < 640; x += 324) {
      box(c, dark, x, 32, 325, 7)
      for (let j = 0; j < 8; j++) {
        line(c, '#231538', 3, x + j * 41, 38, x + j * 41 + 19, 58)
        line(c, '#231538', 3, x + j * 41 + 20, 58, x + j * 41 + 41, 38)
      }
      box(c, dark, x, 57, 325, 5)
      box(c, '#79406a', x + 9, 57, 244, 1)
      box(c, '#df6771', x + 19, 57, 37, 1)
      for (let j = 0; j < 4; j++) {
        const u = x + j * 82
        box(c, '#180e28', u, 45, 14, 19)
        box(c, '#73365d', u + 2, 49, 10, 2)
        box(c, '#472549', u + 4, 53, 6, 8)
      }
      glow(c, x + 114, 67, 53, 25, '#ffc784', 0.32)
      box(c, plum, x + 80, 62, 70, 6)
      box(c, sand, x + 88, 64, 54, 3)
      path(c, '#ffc59f1b', x + 88, 67, x + 142, 67, x + 168, 122, x + 63, 122)
    }
  }
  box(c, '#130d28', 0, 283, 640, 70)
  const dx = (t * 2) % 750
  for (let i = 0; i < 6; i++) carriage(c, i * 250 - dx, i % 3, t, i % 3 < lit)
  box(c, dark, 0, 281, 640, 3)
  box(c, '#ffb180', 0, 282, 640, 2)
  for (let x = -((t * 2) % 29); x < 640; x += 29) box(c, panel, x, 282, 3, 2)
}

export { canalScene } from './shoot-art-banks'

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
  const u = 261 - Math.min(96, Math.floor(t * 0.019))
  oval(c, '#ffbf68', u, 83, 81, 81)
  for (let i = 0; i < 8; i++) box(c, '#ef2868', u - 85, 95 + 9 * i, 171, 1 + Math.floor(i * 0.55))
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
