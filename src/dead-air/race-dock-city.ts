import type { DockRun } from './dock-run'
import { rng } from './engine'
import { bitmap, disk, grad, halo, line, mod, panel, poly, type Ctx } from './race-art'
import { harbour, pumps, depot, bridge, airship, rotor, sluices, transmitter } from './race-dock-city-works'

// The route runs west to east. Look back into the dying sun, under the
// pumping station and finally into the light of the Route 07 dispatch tower.
// All three cameras sample the same landscape, even in a relay.
const palettes = [
  {
    sky: ['#241145', '#8d235f', '#fe4567', '#ff9b65', '#ffca79'],
    sea: ['#b34862', '#642052', '#291742'],
    skyline: ['#ba3658', '#802653', '#451945'],
    light: '#ff9883',
    glow: '#ffda99',
    neon: '#fe498b',
  },
  {
    sky: ['#0a0b2b', '#222067', '#3861a8', '#348db2', '#40d1cc'],
    sea: ['#36659d', '#253e7d', '#191739'],
    skyline: ['#3e65a0', '#2b417f', '#241b52'],
    light: '#63d4de',
    glow: '#afe8ff',
    neon: '#ff65e1',
  },
  {
    sky: ['#160c32', '#341254', '#782092', '#cc287c', '#ff8862'],
    sea: ['#903062', '#581951', '#211039'],
    skyline: ['#9e3181', '#5a2164', '#291344'],
    light: '#ff497c',
    glow: '#ffc990',
    neon: '#74eaf9',
  },
]
const h = 220,
  tide = 161,
  radioX = -21
const masts = [
  [-782, 18],
  [-282, 18],
  [-175, 45],
  [217, 31],
  [316, 34],
  [809, 34],
]
type Colors = (typeof palettes)[number]

function star(c: Ctx, x: number, y: number, n: number, ink: string) {
  halo(c, x, y, n * 2.4, ink + '47')
  panel(c, x - n, y, n * 2 + 1, 1, ink + '77')
  panel(c, x, y - n, 1, n * 2 + 1, ink + '99')
  panel(c, x, y, 1, 1, '#fffbea')
}

function sunset(c: Ctx, x: number) {
  const y = 92,
    r = 72
  halo(c, x, y, 218, '#fd235398')
  halo(c, x, y, 139, '#ffb933c7')
  const sun = grad(c, y - r, y + r, '#fffee2', '#ffed95', '#ffad59', '#fc3456')
  for (let i = -r; i < r; i++) {
    const w = Math.round(Math.sqrt(r * r - i * i))
    if (i > -6 && (i + 6) % 10 < 1 + (i + 6) / 13) continue
    panel(c, x - w, y + i, w * 2, 1, sun)
  }
}

function sky(c: Ctx, id: number, p: Colors) {
  const w = c.canvas.width
  const rand = rng(343 + id * 211)
  panel(c, 0, 0, w, tide, grad(c, 0, tide, ...p.sky))
  panel(c, 0, tide, w, h - tide, grad(c, tide, h, ...p.sea))
  if (id === 0) sunset(c, w / 2 + 33)
  else if (id === 1) {
    // Aurora over the lock, seen through the spray.
    for (let i = 0; i < 3; i++) {
      const g = grad(c, 0, 155, '#39abf000', '#64ebff42', '#29c7b743', '#5ad9f000')
      for (let x = 0; x < w; x++) {
        const y = 70 + Math.sin(x / 193 + i * 0.43) * 34 + Math.sin(x / 99 + i * 0.5) * 44 + i * 10
        c.globalAlpha = 0.24 + rand() * 0.32
        panel(c, x, y - 68, 1, 68, g)
        panel(c, x, y - 16, 1, 16, '#48ffea1a')
      }
    }
    c.globalAlpha = 1
  } else {
    // A blue crescent appears above dispatch just as the mast comes into view.
    const x = w / 2 - 174
    halo(c, x, 53, 99, '#a1caff67')
    disk(c, x, 53, 26, '#d1e1f5')
    disk(c, x + 7, 48, 25, grad(c, 20, 78, '#332264', '#6447a1'))
    halo(c, x - 13, 69, 44, '#e9cef75f')
  }
  for (let i = 0; i < (id === 2 ? 348 : 184); i++) {
    const x = rand() * w,
      y = rand() * rand() * (id ? 110 : 62)
    if (!id && Math.hypot(x - w / 2 - 33, y - 92) < 74) continue
    if (id === 2 && Math.hypot(x - w / 2 + 174, y - 53) < 28) continue
    if (i % 13 === 0) star(c, x, y, 1 + Math.floor(rand() * 3), p.glow)
    else panel(c, x, y, 1, 1, i % 5 ? p.glow + '79' : '#eae7ed')
  }
  // Flat, torn layers of cirrus.
  for (let i = 0; i < 58; i++) {
    const x = rand() * w,
      y = Math.floor(rand() * 99) + 32
    const len = rand() * 87 + 12
    for (let j = 0; j < 5; j++) {
      const b = x + Math.round(rand() * len),
        k = y + j * 2
      panel(c, b, k, rand() * 73 + 3, 1 + (j % 2), (j === 3 ? p.glow : p.sky[0]) + (j === 3 ? '57' : '2a'))
    }
  }
  if (id === 1) {
    for (let i = 0; i < 35; i++) {
      const x = rand() * w,
        y = rand() * 37 - 23
      for (let k = 0; k < 5; k++) disk(c, x + k * 29, y + rand() * 7, 14 + rand() * 21, '#090a2b24')
    }
  }
  if (!id || id === 2) {
    for (let i = 0; i < 4; i++) {
      const x = rand() * w,
        y = rand() * 53 + 9
      line(c, p.glow + '66', 0.9, x, y, x + 78, y - 18)
      star(c, x, y, 2, p.glow)
    }
    if (id === 0) {
      halo(c, w / 2 + 30, tide + 3, 74, '#ffd67eaa')
      for (let i = 0; i < 240; i++) {
        const x = w / 2 + 20 + (rand() - 0.5) * 72,
          y = tide + rand() ** 2 * 59
        panel(c, x, y, 4 + rand() * 14, 1, i % 4 ? p.glow + '50' : p.light)
      }
    }
  }
}

function highRise(
  c: Ctx,
  rand: () => number,
  p: Colors,
  x: number,
  y: number,
  w: number,
  shell: string,
  near: boolean
) {
  const rim = rand() > 0.5
  panel(c, x, y, w, tide - y, shell)
  panel(c, x, y, w, 1, p.light + '9c')
  panel(c, x, y + 1, w * 0.27, tide - y - 1, '#100a332b')
  const sign = rand()
  if (sign > 0.75) {
    panel(c, x + w * 0.42, y - 9, w * 0.21, 9, shell)
    panel(c, x + w * 0.49, y - 18, 1, 18, shell)
    panel(c, x + w * 0.49, y - 19, 1, 2, p.glow)
  } else {
    panel(c, x + 1, y - rand() * 6, w * 0.56, 7, shell)
  }
  if (!near) return
  const light = sign > 0.4 ? p.glow : p.neon
  if (w > 12 && rim) {
    panel(c, x + 2, y + 5, 2, Math.min(24, tide - y), light + '9c')
    panel(c, x + 3, y + 6, 1, Math.min(21, tide - y), light)
  }
  if (sign < 0.25) {
    for (let i = y + 4; i < tide - 3; i += 6) panel(c, x, i, w - 1, 1, p.light + '66')
  } else {
    for (let i = y + 5; i < tide; i += 4)
      for (let j = x + 4; j < x + w - 2; j += 4) {
        const v = rand()
        if (v < 0.52) continue
        panel(c, j, i, 2, 1, v < 0.58 ? light : p.light + '90')
      }
  }
  panel(c, x + w - 2, y + 2, 2, tide - y - 1, '#100b303d')
  if (rim) {
    panel(c, x + w - 1, y + 1, 1, Math.max(2, tide - y - 12), p.light + '7d')
    halo(c, x + 2, y + 4, 13, light + '54')
  }
}

function skyline(c: Ctx, id: number, p: Colors) {
  const w = c.canvas.width,
    rand = rng(330 + id * 678)
  const maxHeights = [
    [64, 47, 30],
    [93, 61, 32],
    [62, 50, 36],
  ][id]
  for (let layer = 0; layer < 3; layer++) {
    for (let x = 0; x < w; ) {
      const size = 3 + Math.round(rand() * (9 + layer * 8))
      const delta = Math.abs(x - w / 2 - (id ? 0 : 59))
      const space = id === 1 ? 0.65 : Math.min(1, Math.max(0, (delta - 59) / 210))
      const offset = (1 + Math.sin(x / 53 + layer)) * 0.15 + space * 0.58
      const y = tide - Math.floor(7 + (Math.pow(rand(), 2) + offset) * maxHeights[layer] * (0.44 + 0.52 * space))
      highRise(c, rand, p, x, y, size, p.skyline[layer], layer > 0)
      x += size + Math.round(rand() * 4) - 2
    }
  }
  // Wrecked towers lean over the water.
  for (const x of [135, 380, w - 535, w - 290]) {
    c.save()
    c.beginPath()
    c.rect(0, 0, w, tide)
    c.clip()
    c.translate(x, tide)
    c.rotate(-0.22)
    c.translate(0, -tide)
    highRise(c, rand, p, 0, tide - 75, 30, p.skyline[2], true)
    highRise(c, rand, p, 6, tide - 84, 19, p.skyline[2], true)
    c.restore()
  }
  panel(c, 0, tide - 6, w, 6, p.skyline[2])
  for (let j = 0; j < 330; j++) {
    const x = Math.floor(rand() * w)
    panel(c, x, tide - 2, 3, 1, j % 4 ? p.glow + 'b7' : p.neon)
    if (j % 7 === 0) halo(c, x, tide - 2, 10, p.neon + '99')
  }
  if (id === 2) transmitter(c, c.canvas.width / 2 + radioX)
  ripple(c, tide, p, rand)
}

// Each painted layer carries its own reflection. The camera can then pan
// through the harbour with one blit per layer, even in three-player mode.
function ripple(c: Ctx, y: number, p: Colors, rand: () => number) {
  const w = c.canvas.width
  const copy = bitmap(w, h - y, (b) => b.drawImage(c.canvas, 0, 2 * y - h, w, h - y, 0, 0, w, h - y))
  c.save()
  c.translate(0, h)
  c.scale(1, -1)
  c.globalAlpha = 0.73
  for (let i = 0; i < h - y; i++) {
    const wave = Math.floor((rand() - 0.5) * (h - y - i) * 0.22)
    c.drawImage(copy, 0, i, w, 1, wave, i, w, 1)
  }
  c.restore()
  panel(c, 0, y, w, h - y, grad(c, y, h, p.sea[2] + '00', p.sea[2] + 'ac'))
  for (let i = 0; i < 1070; i++) {
    const sx = rand() * w,
      sy = y + rand() ** 1.35 * (h - y)
    panel(c, sx, sy, rand() * 13 + 2, 1, i % 6 ? p.sea[i % 3] + '80' : p.light + '58')
  }
}

const works = [harbour, pumps, depot]
const layers = [
  (id: number) => bitmap(2280, h, (c) => sky(c, id, palettes[id])),
  (id: number) => bitmap(1856, h, (c) => skyline(c, id, palettes[id])),
  (id: number) =>
    bitmap(2400, h, (c) => {
      c.save()
      c.translate(c.canvas.width / 2, 0)
      works[id](c)
      c.restore()
      ripple(c, 186, palettes[id], rng(808 + id))
    }),
  (id: number) => bitmap(320, h, (c) => bridge(c, id)),
]
const stock: HTMLCanvasElement[][] = [[], [], []]
let propeller: HTMLCanvasElement, zeppelin: HTMLCanvasElement

// Prepare the next district in small parts during the approach. Drawing can
// always start immediately, including when the camera cuts to a relay rider.
function enter(id: number, warm = false) {
  const images = stock[id]
  while (images.length < layers.length) {
    images.push(layers[images.length](id))
    if (warm) break
  }
  return images
}
function searchlight(c: Ctx, townX: number, time: number) {
  const x = Math.round(townX * 1.34 + Math.sin(time * 0.003) * 37)
  const y = Math.round(48 + Math.sin(time * 0.017) * 4)
  const u = x - 34,
    v = y + 24
  const target = u - 70 + Math.sin(time * 0.012) * 101
  poly(
    c,
    grad(c, v, tide, '#c9fff988', '#97f8fc49', '#43e1ef08'),
    u - 3,
    v,
    u + 3,
    v,
    target + 37,
    tide,
    target - 37,
    tide
  )
  c.drawImage((zeppelin ??= bitmap(158, 60, airship)), x - 79, y - 30)
}
// Answer the station ident with a burst from the visible masts. A saved
// signal keeps its pilot light on next time without replaying the burst.
function signal(c: Ctx, x: number, y: number, id: number, time: number, dock?: DockRun) {
  if (!dock || !((dock.lights | dock.saved) & (1 << id)) || Math.abs(x) > 340) return
  const age = dock.last === id ? time - dock.pulse : -1
  const live = age >= 0 && age < 72
  c.save()
  c.globalAlpha = live ? 1 : 0.8
  halo(c, x, y, live ? 19 + 12 * Math.sin((Math.PI * age) / 72) : 14, '#34fffadd')
  panel(c, x - 2, y - 2, 5, 4, '#66ffee')
  panel(c, x - 1, y - 1, 3, 2, '#ffffff')
  if (live) {
    for (let i = 0; i < 2; i++) {
      const phase = (age - i * 17) / 55
      if (phase < 0 || phase > 1) continue
      c.beginPath()
      c.strokeStyle = '#82ffeb'
      c.lineWidth = 2
      c.globalAlpha = (1 - phase) * Math.max(0, 1 - Math.abs(x) / 275)
      c.arc(x, y, 7 + 52 * phase, 0, 2 * Math.PI)
      c.stroke()
    }
  }
  c.restore()
}
function chapter(c: Ctx, id: number, station: number, time: number, short: boolean, aspect: number, dock?: DockRun) {
  const [far, city, works] = enter(id)
  const travel = Math.max(-940, Math.min(720, (station - id - 0.5) * 1060))
  const skyX = Math.round(-travel * 0.1)
  const townX = Math.round(-travel * (id === 2 ? 0.34 : 0.39))
  const worksX = Math.round(-travel * 0.92)
  const p = palettes[id]
  // The sun and crescent stay round in two- and three-way split screen.
  c.drawImage(far, (skyX - far.width / 2) * aspect, 0, far.width * aspect, h)
  if (id === 1) searchlight(c, townX, time)
  c.drawImage(city, townX - city.width / 2, 0)
  for (let i = 0; i < 18; i++) {
    const x = mod(137 * i + townX - 15 * Math.sin(i + time * 0.017), 1300) - 650
    const y = 163 + (i % 5) * 5
    panel(c, x, y, 6 + (i % 6), 1, p.glow + '70')
  }
  if (id === 0) {
    for (let i = 0; i < 9; i++) {
      const x = mod(397 + time * 0.075, 970) - 485 + 13 * i + skyX
      const y = 55 + Math.sin(i * 6.54) * 18 + ((i * 3) % 8)
      const flap = Math.sin(time * 0.17 + i * 1.1) * 2
      line(c, '#511d3b', 1, x - 5, y + flap, x, y + 2, x + 4, y + flap)
    }
  }
  if (id === 2) {
    const x = townX + radioX
    for (let j = 0; j < 3; j++) {
      const phase = mod(time * 0.008 + j / 3, 1)
      c.beginPath()
      c.arc(x, 7, 8 + phase * 36, 0.09, 3.05)
      c.strokeStyle = 'rgba(255,146,199,' + (1 - phase) * 0.32 + ')'
      c.stroke()
    }
    halo(c, x, 7, 17 + Math.sin(time * 0.13) * 7, '#ff3896a5')
    signal(c, x, 7, id, time, dock)
  }
  c.drawImage(works, worksX - works.width / 2, 0)
  if (id === 0) for (const [x, y] of masts) signal(c, worksX + x, y, id, time, dock)
  if (id === 1) {
    for (const anchor of sluices) {
      const x = anchor + worksX
      if (Math.abs(x) > 750) continue
      signal(c, x + (anchor < 0 ? 41 : -41), 45, id, time, dock)
      if (!short)
        for (let j = 0; j < 8; j++) {
          const y = 137 + mod(j * 13 + time * (1 + (j % 3) * 0.41), 42)
          panel(c, x - 21 + ((j * 13) % 41), y, 2, 6, j % 2 ? '#84fff93a' : '#39ddff77')
        }
      halo(c, x, 182, 40, '#8df6f464')
      c.save()
      c.translate(x, 92)
      c.rotate(time * 0.024 + anchor)
      c.drawImage((propeller ??= bitmap(68, 68, rotor)), -34, -34)
      c.restore()
    }
    for (let j = 0; j < (short ? 14 : 34); j++) {
      const x = mod(131 * j - time * 4, short ? 1250 : 660) - (short ? 620 : 326)
      const y = mod(41 * j + time * 3.9, 226) - 6
      line(c, '#88f6ff3f', 1, x, y, x - 6, y + 5)
    }
  }
  for (let i = 0; i < 23; i++) {
    const x = mod(231 * i + worksX - 12 * Math.sin(i + time * 0.03), 1300) - 650
    const y = 188 + mod(i * 37, 25)
    panel(c, x, y, 6 + (i % 9), 1, p.light + '77')
  }
  // Reserve the rail and rider silhouettes for the brightest, sharpest colours.
  panel(c, -720, 100, 1440, 120, grad(c, 100, 220, '#0b0d2a00', '#11103131', '#100e2c52'))
}

// The viaduct hides a moving wipe. Use the very same cut on the road and
// below the deck so the reflected lights follow it all the way across.
export function districts(c: Ctx, progress: number, screen: number, draw: (id: number, zoom: number) => void) {
  const station = progress * 3
  const zoom = screen === 360 ? 1 : screen === 180 ? 0.56 : 0.46
  const boundary = station < 1.5 ? 1 : 2
  const gate = Math.round(127 + (boundary - station) * 3700 * zoom)
  if (gate > 643) draw(boundary - 1, zoom)
  else if (gate < -3) draw(boundary, zoom)
  else {
    c.save()
    c.beginPath()
    c.rect(-4, -4, gate + 4, 368)
    c.clip()
    draw(boundary - 1, zoom)
    c.restore()
    c.save()
    c.beginPath()
    c.rect(gate, -4, 644 - gate, 368)
    c.clip()
    draw(boundary, zoom)
    c.restore()
  }
  return { boundary, gate, zoom }
}
export function crossing(
  c: Ctx,
  progress: number,
  time: number,
  screen: number,
  road: number,
  scale: number,
  dock?: DockRun
) {
  const height = road - Math.round(scale * 53)
  const sy = screen === 360 ? 1 : (height + 6) / h
  const y = height - h * sy
  const { boundary, gate, zoom } = districts(c, progress, screen, (id, z) => {
    c.save()
    c.translate(320, y)
    c.scale(z, sy)
    chapter(c, id, progress * 3, time, screen < 360, sy / z, dock)
    c.restore()
  })
  if (Math.abs(gate - 320) < 324 + 160 * zoom) {
    c.drawImage(enter(boundary)[3], gate - 160 * zoom, y, 320 * zoom, h * sy)
  } else if (gate > 640 && gate < 942) enter(boundary, true)
}
