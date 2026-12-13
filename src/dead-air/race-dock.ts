import { paint } from './race-photo'
import { raceBike, serviceRoad } from './race-sport-riders'
import { express, tapeFlight } from './relay-race-pixels'
import { bitmap, disk, grad, halo, line, mod, panel, poly, sunset, type Ctx } from './race-art'
import { cables, sideCity, sideDeck } from './race-side-port'
import { railY } from './race-branches'
import { jumpHeight, type Driver, type Race } from './races'

let cranes: HTMLCanvasElement
function dockyard() {
  cranes ??= bitmap(840, 220, (c) => {
    const steel = '#301031',
      pink = '#df4663'
    // Flooded gantry cranes and a derelict suspension span.
    for (const x of [70, 260, 727]) {
      const y = x === 260 ? 76 : 37
      poly(c, steel, x - 11, 220, x + 5, y, x + 18, y, x + 33, 220)
      panel(c, x + 12, y - 22, 3, 26, steel)
      panel(c, x - 85, y, 144, 8, steel)
      panel(c, x - 84, y, 141, 1, pink)
      panel(c, x + 31, y - 8, 21, 17, steel)
      panel(c, x - 21, y + 6, 18, 12, steel)
      panel(c, x - 18, y + 8, 8, 3, '#ffbe6e')
      for (const j of [-85, -35, 44]) line(c, steel, 2, x + j, y, x + 14, y - 22)
      line(c, steel, 1, x - 66, y, x - 66, y + 54, x - 70, y + 60, x - 61, y + 60, x - 66, y + 54)
      panel(c, x + 12, y - 22, 2, 2, '#fff3a7')
      for (let j = 0; j < 9; j++) panel(c, x + 5, y + 17 + j * 10, 4, 4, '#c2354e')
    }
    for (let x = 340; x < 640; x += 174) {
      panel(c, x, 18, 12, 202, steel)
      panel(c, x + 8, 17, 1, 202, pink)
      panel(c, x + 4, 9, 2, 12, steel)
      panel(c, x + 4, 8, 2, 2, '#ffb172')
      for (let j = 0; j < 8; j++) {
        const d = j % 2 ? 1 : -1
        line(c, steel, 1, x + 7, 28 + j * 9, x + 7 + d * (72 - j * 7), 122)
      }
    }
    panel(c, 0, 120, 840, 11, steel)
    panel(c, 0, 121, 840, 1, pink)
    for (let x = 0; x < 840; x += 42) {
      panel(c, x, 116, 5, 6, steel)
      panel(c, x, 118, 2, 2, '#fb9b6b')
      if (x % 3 === 0) panel(c, x, 131, 7, 89, steel)
    }
  })
  return cranes
}

// Side-on sprite assembled in a local coordinate system, tyres rotate independently.
function bike(c: Ctx, p: Driver, t: number) {
  const accent = paint(p),
    dark = '#090725'
  if (p.rival) return raceBike(c, p, t, accent)
  const light = '#ffefc3',
    shade = '#423361'
  const trim = p.chassis % 3
  const b = p.branch!
  const f = p.duck ? 10 : b.lane >= 0 ? -b.lean * 4 : 0
  if (b.warning) {
    for (let i = 0; i < 2; i++) {
      const x = -52 - i * 6 + Math.sin(t * 0.2) * 1.7
      line(c, dark, 3, x - 3, -31, x, -25, x - 3, -19)
      line(c, b.guard ? '#64fff0' : '#ff7676', 1.8, x - 3, -31, x, -25, x - 3, -19)
    }
  }
  if (p.draft) {
    for (let i = 0; i < 5; i++) {
      const n = mod(53 * i - t * 4, 68)
      line(c, b.draft > 10 ? '#ffffaaba' : accent + '79', 0.8, n + 22, -8 - 5 * i, n + 35, -10 - 5 * i)
    }
  }
  if (p.boost || p.burst) {
    for (let i = 0; i < 6; i++) {
      const length = 20 + mod(i * 35 + t * 9, 76)
      panel(c, -31 - length, -22 + i * 2, length, 2, accent + 'c0')
    }
  }
  for (const x of [-30, 30]) {
    disk(c, x, -12, 13, dark)
    disk(c, x, -12, 10, accent)
    disk(c, x, -12, 8, shade)
    disk(c, x, -12, 6.2, dark)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + p.s * 0.21
      line(c, accent, 1, x, -12, x + Math.cos(a) * 7, -12 + Math.sin(a) * 7)
    }
    disk(c, x, -12, 3, light)
  }
  line(c, dark, 6, -33, -13, -2, -15, 17, -30, 31, -13)
  line(c, '#bd93c5', 2, -33, -13, -2, -15, 17, -30, 31, -13)
  poly(c, dark, -44, -30, -15, -29, -10, -26, 18, -32, 29, -25, 16, -6, -13, -6)
  poly(c, accent, 10, -28, 25, -33, 39, -22, 28, -21, 16, -9, -9, -9, -5, -15)
  poly(c, shade, 0, -16, 20, -23, 16, -13, -3, -9)
  poly(c, accent, -40, -29, -18, -28, -10, -24, -23, -22)
  panel(c, -41, -28, 7, 4, '#ff3150')
  halo(c, -38, -26, 9, '#ff3752')
  poly(c, '#fff5a2', 30, -25, 36, -25, 39, -22, 32, -22)
  poly(c, '#fff29722', 37, -25, 117, -25, 118, 0, 37, -22)
  halo(c, 37, -23, 12, '#ffe380')
  // Ceramic radiator vanes, rear suspension, disk brakes and a smoked screen.
  poly(c, '#714570', 17, -33, 25, -39, 38, -26, 29, -28)
  line(c, '#fcd7b5', 1, 21, -36, 25, -39, 36, -28)
  for (const x of [-30, 30]) {
    disk(c, x, -12, 4, '#aea3ba')
    disk(c, x, -12, 2.1, dark)
    line(c, shade, 2, x, -12, x + (x < 0 ? 16 : -10), -23)
    line(c, light, 1, x, -13, x + (x < 0 ? 15 : -10), -24)
    line(c, accent, 2, x - 9, -22, x, -26, x + 8, -23)
  }
  for (let i = 0; i < 4; i++) line(c, shade, 1.3, 9 + 3 * i, -17, 13 + 3 * i, -23)
  poly(c, light, -42, -23, -17, -22, -9, -18, -28, -18)
  poly(c, dark, -43, -21, -21, -21, -16, -19, -43, -18)
  if (p.lock) {
    for (let i = 0; i < 10; i++) {
      const n = mod(t * 1.6 + i * 7, 67)
      disk(c, -42 - n, -21 - n * 0.4, 2 + n * 0.095, '#d7cdd336')
    }
  }
  // A forked front fairing, a rear power pack or a vented endurance shell.
  if (trim === 0) {
    poly(c, shade, -45, -34, -23, -30, -16, -26, -33, -28)
    line(c, accent, 1.3, -45, -34, -26, -31, -20, -28)
    line(c, light, 0.8, 17, -26, 24, -29, 33, -26)
    poly(c, accent, 31, -24, 44, -20, 38, -18, 27, -20)
    line(c, light, 1.2, 37, -21, 44, -20)
  } else if (trim === 1) {
    poly(c, dark, -48, -36, -21, -36, -14, -22, -48, -19)
    poly(c, '#804069', -45, -34, -24, -34, -20, -26, -45, -25)
    line(c, accent, 2, -44, -33, -26, -33, -22, -28)
    for (let i = 0; i < 4; i++) panel(c, -41 + 4 * i, -31, 2, 4, light)
    poly(c, accent, 19, -28, 36, -26, 43, -17, 40, -9, 36, -17, 23, -23)
    panel(c, -48, -24, 5, 4, '#ff3153')
  } else {
    poly(c, accent, -45, -26, -25, -31, -15, -24, -43, -21)
    poly(c, '#faead5', -42, -26, -28, -29, -23, -27, -38, -24)
    poly(c, shade, 17, -33, 24, -41, 42, -25, 38, -20, 33, -26)
    line(c, accent, 1.4, 22, -36, 25, -40, 40, -26)
    line(c, '#fffdf9', 1, 27, -34, 33, -28)
  }
  for (const x of [-30, 30]) {
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6 + p.s * 0.21
      line(
        c,
        '#60516c',
        0.85,
        x + Math.cos(a) * 11.5,
        -12 + Math.sin(a) * 11.5,
        x + Math.cos(a + 0.12) * 11.5,
        -12 + Math.sin(a + 0.12) * 11.5
      )
    }
    line(c, '#e5e6f4', 0.9, x - 7, -19, x - 2, -22, x + 5, -20)
    disk(c, x, -12, 1, accent)
  }
  line(c, light, 1.1, -13, -7, 14, -7, 17, -11)
  for (let i = 0; i < 6; i++) panel(c, 2 + i * 2, -10, 1, 2, i % 2 ? light : shade)
  panel(c, -19, -22, 5, 2, '#efe8f4')
  // Rider
  poly(c, dark, -18, -25, -8, -39 + f / 2, 5 + f, -44 + f, 13 + f, -35 + f, -6, -22, 5, -18, -9, -10, -15, -11, -7, -17)
  line(c, '#db507f', 3, -15, -30, -4, -38 + f / 2, 5 + f, -41 + f)
  line(c, dark, 5, 3 + f, -38 + f, 11, -30, 20, -32)
  line(c, '#8e79b9', 1.8, 4 + f, -39 + f, 11, -31, 20, -33)
  disk(c, 10 + f, -45 + f, 8.6, dark)
  poly(c, accent, 4 + f, -49 + f, 9 + f, -53 + f, 14 + f, -52 + f, 18 + f, -47 + f)
  panel(c, 11 + f, -46 + f, 8, 3, light)
  panel(c, 14 + f, -44 + f, 5, 2, accent)
  // Shoulder armour and the articulated knee remain visible under the tuck.
  const coat = p.id % 2 ? '#864770' : '#3e437b'
  poly(c, coat, -18, -26, -9, -37 + f * 0.42, 4 + f, -42 + f, 5 + f, -37 + f, -5, -25)
  line(c, light, 1.6, -14, -32 + f * 0.23, -8, -36 + f * 0.48, 4 + f, -40 + f)
  line(c, shade, 5, -12, -27, 1, -22, -9, -14)
  line(c, accent, 1.5, -11, -27, 1, -22, -8, -14)
  panel(c, -10, -15, 9, 3, '#201936')
  disk(c, 1, -22, 3, coat)
  disk(c, 1, -22, 1.4, light)
  disk(c, 4 + f, -38 + f, 3.2, dark)
  disk(c, 4 + f, -38 + f, 2.1, accent)
  poly(c, '#61578d', 2 + f, -47 + f, 6 + f, -48 + f, 10 + f, -43 + f, 6 + f, -40 + f)
  line(c, light, 1, 7 + f, -52 + f, 13 + f, -50 + f, 16 + f, -47 + f)
  line(c, accent, 1.3, 5 + f, -42 + f, 15 + f, -40 + f)
  line(
    c,
    '#fe3a68',
    3,
    6 + f,
    -40 + f,
    -11,
    -42 + f,
    -21,
    -40 + Math.sin(t * 0.4) * 3 + f,
    -42,
    -44 + Math.cos(t * 0.33) * 3 + f
  )
  const hx = 10 + f,
    hy = -45 + f
  // Different silhouettes are also readable at the two and three player zoom.
  if (trim === 2) {
    line(c, '#ff73bc', 2.4, hx - 6, hy - 2, hx - 13, hy - 6, hx - 23, hy + Math.sin(t * 0.38) * 3 - 4)
    poly(c, dark, hx - 8, hy - 3, hx - 9, hy - 12, hx - 1, hy - 6, hx + 4, hy - 12, hx + 7, hy - 2)
    line(c, accent, 1, hx - 8, hy - 5, hx - 8, hy - 10, hx - 3, hy - 6)
  } else if (trim === 1) {
    poly(c, '#8e556d', hx - 9, hy - 6, hx - 1, hy - 10, hx + 6, hy - 7, hx + 9, hy - 3, hx - 6, hy - 3)
    panel(c, hx - 1, hy - 9, 7, 2, light)
    panel(c, hx - 8, hy - 1, 5, 5, '#43395b')
  } else {
    line(c, light, 1, hx - 8, hy - 2, hx - 5, hy - 7, hx + 1, hy - 8, hx + 7, hy - 4)
    line(c, accent, 1, hx - 6, hy - 6, hx - 10, hy - 9)
  }
  line(c, '#080826', 3, hx - 2, hy - 2, hx + 8, hy - 1)
  line(c, accent, 1.8, hx, hy - 2, hx + 8, hy - 1)
  line(c, '#ffffe4', 0.9, hx + 3, hy - 2, hx + 8, hy - 1)
  disk(c, hx - 5, hy, 2.4, '#c7c1d9')
  disk(c, hx - 5, hy, 1.4, shade)
  line(c, '#2d224a', 2.8, -1 + f * 0.42, -37 + f, 7 + f * 0.38, -31 + f * 0.34, 18, -32)
  line(c, '#d7c6de', 1.1, 4 + f * 0.45, -35 + f * 0.6, 10 + f * 0.32, -32 + f * 0.32, 18, -33)
  poly(c, shade, -9, -18, -4, -14, -7, -11, -4, -10, -14, -10)
  line(c, light, 1.1, -14, -10, -6, -10)
  if (p.hit > 22) {
    for (let i = 0; i < 8; i++) {
      const x = 33 - mod(i * 59 + t * 13, 118)
      line(c, '#ffbe43', 2, x, -4 - i * 4, x + 8, -i * 4)
    }
  }
}

function bikePose(c: Ctx, p: Driver, race: Race, wireScale: number) {
  const b = p.branch!,
    t = race.t
  const q = b.lane >= 0 ? race.branches![b.lane] : undefined
  const lift = q ? railY(q, p.s) * wireScale : jumpHeight(p) * 66
  let slope = 0
  if (q) {
    slope = Math.atan2((railY(q, p.s - 1) - railY(q, p.s + 1)) * wireScale, 8.5) * 0.81
    for (let i = 0; i < 14; i++) {
      const x = mod(i * 43 + t * 3.1, 57)
      line(
        c,
        i % 3 ? '#fff5b4' : '#ffb541',
        1.2,
        -28 - x,
        -lift - x * 0.42 * Math.sin(i),
        -36 - x,
        -lift - x * 0.45 * Math.sin(i)
      )
    }
  }
  c.translate(0, -lift - 24)
  const angle = p.flip ? (b.trick === 1 ? 1 : -1) * Math.PI * 2 * (1 - p.flip / b.duration) : 0
  if (p.flip) {
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.strokeStyle = i === 1 ? '#fff5b9' : paint(p) + '9c'
      c.lineWidth = 1 + i * 0.7
      c.arc(0, 0, 42 + i * 3, angle + i * 2, angle + i * 2 + 1.6)
      c.stroke()
    }
  }
  c.rotate(angle + slope + (p.jump ? (24 - p.jump) * 0.009 : q ? -b.lean * 0.12 : Math.sin(p.s * 0.32) * 0.009))
  if (p.flip && b.trick === -1) c.scale(0.73 + 0.27 * Math.cos(angle * 2), 1)
  c.translate(0, 24)
  bike(c, p, t)
}

function drone(c: Ctx, t: number) {
  const dark = '#150b2a'
  const y = Math.round(Math.sin(t * 0.23) * 2)
  panel(c, -14, -61 + y, 28, 18, dark)
  for (const d of [-1, 1]) {
    const x = d * 17 - 7
    panel(c, x, -66 + y, 14, 14, dark)
    panel(c, x + 2, -53 + y, 10, 2, '#ffc553')
    panel(c, x - 2, -65 + y, 18, 2, '#ff6f56')
    panel(c, x + 4, -50 + y, 6, 8, '#ff996a62')
  }
  panel(c, -7, -55 + y, 14, 4, '#ff3157')
  halo(c, 0, -53 + y, 22, '#ff6941')
  for (let i = 0; i < 2; i++) {
    const q = -37 + 8 * i
    line(c, '#3c1538', 6, -8, q, 0, q + 5, 8, q)
    line(c, '#ffee99', 3, -8, q, 0, q + 5, 8, q)
  }
}

function block(c: Ctx, t: number) {
  panel(c, -13, -23, 26, 23, '#160b2c')
  panel(c, -10, -19, 20, 17, '#e32a42')
  for (const y of [-17, -9]) {
    line(c, '#fff4bd', 3, -8, y + 5, 0, y, 8, y + 5)
  }
  panel(c, -5, -26, 10, 4, '#ff932e')
  if (t % 23 < 14) halo(c, 0, -24, 21, '#ff6133')
}

export function drawDocks(c: Ctx, race: Race, p: Driver, h: number) {
  const scale = h === 360 ? 1.42 : h === 180 ? 1 : 0.72
  const road = h - (h === 360 ? 66 : h === 180 ? 33 : 23)
  const speed = h === 360 ? 4.25 : 4.67
  const wireScale = h === 360 ? 1 : h === 180 ? 0.87 : 0.71
  c.imageSmoothingEnabled = false
  c.drawImage(sunset(true), -315 + Math.floor(Math.sin(p.s / 993) * 85), 0, 1120, road * 1.92)
  const horizon = road * 0.816
  for (let i = 0; i < 5; i++) {
    const x = mod(761 + i * 15 - race.t * 0.37 - p.s * 0.09, 740) - 25
    const y = horizon * 0.28 + i * 3
    line(c, '#401039', 1, x - 4, y - Math.sin(i + race.t / 9) * 3, x, y, x + 4, y - Math.sin(i + race.t / 9) * 3)
  }
  for (let x = -mod(p.s * 0.45, 840); x < 640; x += 840) {
    c.drawImage(dockyard(), Math.floor(x), road - scale * 165, 840, scale * 165)
  }
  // The missing bus on route seven periodically crosses the distant causeway.
  const bus = Math.floor(mod(570 - race.t * 0.61 - p.s * 0.45, 1070)) - 110
  const bridge = Math.floor(road - scale * 75)
  panel(c, bus, bridge - 15, 58, 14, '#301131')
  panel(c, bus, bridge - 16, 58, 2, '#ec4461')
  panel(c, bus + 1, bridge - 5, 57, 2, '#d8365b')
  for (let i = 0; i < 6; i++) panel(c, bus + 2 + i * 8, bridge - 12, 6, 6, i % 3 ? '#ffc06a' : '#892342')
  panel(c, bus + 50, bridge - 12, 5, 1, '#ffefab')
  line(c, '#ffefab', 1, bus + 55, bridge - 12, bus + 51, bridge - 6)
  halo(c, bus, bridge - 4, 9, '#ffe284')
  sideCity(c, race, p, h, road, scale)
  serviceRoad(c, road, scale, p.s * speed)
  if (race.relay) express(c, race, p, road, scale)
  panel(c, -5, road, 650, h - road + 5, grad(c, road, h, '#6d1748', '#1d0f36', '#0a0624'))
  for (let x = -mod(p.s * 1.52, 220); x < 651; x += 220) {
    panel(c, x, road - 16, 5, 19, '#1e0a2c')
    panel(c, x, road - 16, 5, 3, '#ffeb98')
    panel(c, x, road - 6, 220, 4, '#260d31')
    panel(c, x, road - 5, 220, 1, '#e6396a')
  }
  for (let x = -mod(p.s * speed, 120); x < 652; x += 120) {
    panel(c, x, road - 1, 118, 2, '#ff6191')
    panel(c, x, road + 6, 64, 3, '#ffd9a3')
    line(c, '#110729', 1, x, road + 1, x - 35, h)
    for (let i = 0; i < 9; i++) panel(c, x + i * 13, road + 14, 7, 2, '#ff228c')
  }

  sideDeck(c, race, p, h, road, speed)
  cables(c, race, p, road, scale * wireScale, speed)
  const px = 127
  const end = px + (race.finish - p.s) * speed
  if (end < 683) {
    panel(c, end, 0, 36, road, '#150c34')
    for (let j = 0; j < road; j += 12) {
      panel(c, end + (j % 24 ? 12 : 0), j, 12, 12, '#fff4cd')
    }
  }
  const depth = (o: Driver) => {
    if (o === p) return 0
    const base = scale * (o.rival ? [41, 25, 46][o.rival.index] : 11 + o.id * 8)
    const lane = o.branch!.lane
    if (lane >= 0) return base * Math.max(0, 1 - (race.branches![lane].end - o.s) / 27)
    return base * (1 - jumpHeight(o) * 0.79)
  }
  const visitors = race.cars.filter((o) => o !== p && Math.abs(o.s - p.s) < 161 && !race.relay?.crew[o.id]?.docked)
  for (const o of visitors.sort((a, b) => depth(b) - depth(a))) {
    c.save()
    const close = Math.max(0, 1 - Math.abs(o.s - p.s) / 29)
    const chasing = o.rival?.target === p.id && (o.rival.action === 'attack' || o.rival.action === 'guard')
    c.globalAlpha = chasing ? 0.99 : o.rival ? 0.96 - close * 0.08 : 0.88 - close * 0.28
    const lift = depth(o)
    c.translate(px + (o.s - p.s) * speed, road - lift)
    c.scale(scale * 0.79, scale * 0.79)
    if (!o.jump && o.branch!.lane < 0) {
      c.fillStyle = '#080720a8'
      c.beginPath()
      c.ellipse(0, 1, 44, 4, 0, 0, Math.PI * 2)
      c.fill()
      panel(c, -39, 1, 78, 2, '#1a0e37')
      panel(c, -21, 2, 42, 1, paint(o))
    }
    bikePose(c, o, race, wireScale / 0.79)
    c.restore()
  }
  for (const g of race.gates) {
    const x = px + (g.s - p.s) * speed
    if (x < -40 || x > 680) continue
    c.save()
    c.translate(x, road)
    c.scale(scale, scale)
    if (p.branch!.lane >= 0 && g.s < race.branches![p.branch!.lane].end) c.globalAlpha = 0.28
    if (g.type === 'drone') drone(c, race.t)
    else if (g.type === 'block') block(c, race.t)
    else if ((p.s < g.s || !p.flash) && !race.branches!.some((q) => q.s === g.s)) {
      halo(c, 0, -82, 24, '#55ffeb')
      poly(c, '#14a9bf', -11, -82, 0, -94, 11, -82, 0, -70)
      for (const dx of [-5, 1]) line(c, '#cbffff', 2, dx, -87, dx + 5, -82, dx, -77)
    }
    c.restore()
  }
  c.save()
  c.translate(px, road)
  c.scale(scale, scale)
  panel(c, -40, 0, 80, 3, '#0f0629')
  bikePose(c, p, race, wireScale)
  c.restore()
  if (race.relay)
    tapeFlight(
      c,
      race,
      (o) => {
        const factor = o === p ? scale : scale * 0.79
        const lane = o.branch!.lane
        const lift =
          lane >= 0
            ? railY(race.branches![lane], o.s) * scale * wireScale + depth(o)
            : jumpHeight(o) * 66 * factor + depth(o)
        return {
          x: px + (o.s - p.s) * speed - 34 * factor,
          y: road - lift - 23 * factor,
          k: Math.min(1.05, factor * 0.96),
        }
      },
      (s) => ({ x: px + (s - p.s) * speed, y: road - 43 * scale, k: Math.min(1.18, scale) })
    )
}
