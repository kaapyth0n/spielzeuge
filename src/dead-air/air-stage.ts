import type { Mode } from './engine'
import { box, path, type Ctx } from './street-art'
import { line, oval, phase, plate, glow, shade, smooth } from './shoot-art-light'
import { artist, type Direction } from './air-face'

type Mood = Direction['mood']
import { lamps } from './night-lights'
const light = (mood: Mood) => lamps(mood === 'race' || mood === 'rescue' ? 'drive' : 'jump')
const ink = '#0b0921',
  sky = '#81edfc',
  amber = '#ffba57',
  rose = '#ff4388'
export const tone = (mode: Mode): Mood =>
  mode === 'duel' || mode === 'brawl'
    ? 'fight'
    : mode === 'surge'
    ? 'rescue'
    : mode === 'run' || mode === 'jump' || mode === 'fly'
    ? 'flight'
    : 'race'
const dimmer = {
  fight: ['#311442', '#ab2461', '#ff5949', '#ffb345'],
  rescue: ['#142149', '#216584', '#48d4c7', '#c5fdd0'],
  race: ['#241543', '#7e2a8d', '#fc506d', '#ffa266'],
  flight: ['#11184f', '#3a45b5', '#a755c6', '#ffe8d9'],
}

function windowView(c: Ctx, mood: Mood) {
  const haze = dimmer[mood]
  shade(c, 0, 0, 384, 100, ...haze)
  box(c, ink, 0, 100, 384, 36)
  for (let i = 0; i < 150; i++) {
    const x = (i * 163.7) % 384,
      y = (i * 19.7) % 38
    box(c, i % 3 === 0 ? '#fffbd689' : '#bfa5ff80', x, y, i % 5 === 1 ? 2 : 1, 1)
  }
  for (let x = 0; x < 384; x += 128) {
    const sun = x + (mood === 'flight' || mood === 'fight' ? 17 : 108)
    glow(c, sun, 44, 55, 53, haze[3], 0.65)
    if (mood === 'rescue') {
      // The ferry's gantry cranes seen through a rain-streaked pane.
      const edge = x + 105
      path(c, '#182042', edge, 62, edge + 8, 15, edge + 10, 15, edge + 6, 63)
      line(c, ink, 2, edge - 12, 9, edge + 17, 21)
      line(c, ink, 1, edge + 15, 20, edge + 15, 49)
      box(c, rose, edge + 5, 13, 4, 2)
    } else if (mood === 'fight') {
      // Crossed searchlights behind the ring.
      path(c, '#ffb78466', x + 2, 57, x + 5, 55, x + 35, 5, x + 26, 5)
      path(c, '#ffdcac77', x + 122, 70, x + 124, 68, x + 109, 3, x + 99, 3)
      line(c, '#ffd7abb0', 1, x + 121, 67, x + 106, 5)
      line(c, '#ffd7abc9', 1, x + 4, 55, x + 31, 5)
    } else {
      oval(c, haze[3], sun, 40, 19, 19)
      if (mood === 'flight') oval(c, haze[1], sun + 6, 36, 17, 17)
      else for (let i = 0; i < 6; i++) box(c, haze[1], sun - 20, 40 + i * 4, 42, 1 + (i > 3 ? 1 : 0))
    }
  }
  for (let i = 0; i < 63; i++) {
    const x = i * 6,
      y = 58 + Math.sin(i * 7.9) * 14 + Math.cos(i * 13.9) * 5
    const w = i % 3 === 0 ? 8 : 6
    box(c, i % 3 === 0 ? '#452166' : '#482770', x, y, w, 42)
    box(c, haze[2], x + w - 1, y, 1, 18)
    for (let j = 0; j < 7; j++) box(c, i % 5 === 1 ? sky : haze[3], x + 1, y + 2 + j * 4, 2, 1)
  }
  for (let i = 0; i < 18; i++) {
    const x = i * 21.6 + Math.sin(i * 42) * 9 - 7
    const y = 54 + Math.cos(i * 16.43) * 21
    box(c, '#211334', x, y, 18, 102 - y)
    box(c, '#150e2e', x + 2, y - 3, 10, 8)
    box(c, '#251346', x + 2, y - 15, 1, 18)
    box(c, '#faf0dc', x + 2, y - 15, 1, 1)
    for (let j = 0; j < 15; j++) {
      const s = (j % 3) * 3
      box(c, (i + j) % 3 === 1 ? rose : '#9b6ab8', x + 1 + s, y + 3 + Math.floor(j / 3) * 4, 2, 2)
    }
    box(c, i % 2 ? rose : sky, x + 13, y + 1, 2, 24)
    box(c, '#ffffff', x + 13, y + 1, 1, 14)
  }
  for (const x of [0, 128, 256, 384]) {
    path(c, ink, x - 6, 0, x + 6, 0, x + 4, 108, x - 5, 108)
    box(c, '#502449', x - 4, 2, 2, 104)
    box(c, '#445789', x + 3, 0, 1, 104)
    box(c, rose, x - 5, 5, 1, 42)
    box(c, sky, x + 5, 23, 1, 41)
    path(c, ink, x, 17, x + 5, 12, x + 16, 4, x + 18, 0, x + 26, 0, x + 5, 24, x + 4, 55)
    path(c, ink, x - 21, 0, x - 3, 22, x - 2, 36, x - 14, 13, x - 25, 0)
    for (let i = 0; i < 5; i++) {
      box(c, '#6d4783', x - 3, 12 + i * 7, 6, 2)
      box(c, '#1b1842', x - 3, 13 + i * 7, 6, 1)
    }
    line(c, rose, 1, x - 21, 6, x - 6, 26)
    line(c, sky, 1, x + 20, 7, x + 5, 25)
  }
  // Support for the travelling station strip.
  box(c, ink, 0, 0, 384, 5)
  for (let i = 0; i < 12; i++) {
    box(c, i % 3 ? rose : sky, 5 + 32 * i, 2, 25, 2)
    box(c, '#fffffc', 6 + 32 * i, 2, 17, 1)
  }
}
function faders(c: Ctx, mood: Mood) {
  const metal = '#463360'
  for (let i = 0; i < 3; i++) {
    const x = 128 * i,
      col = light(mood)[i]
    path(c, '#311836', x, 118, x + 19, 114, x + 102, 114, x + 128, 118, x + 128, 136, x, 136)
    box(c, '#100d27', x, 118, 128, 18)
    box(c, metal, x + 2, 119, 124, 16)
    box(c, '#161333', x + 3, 121, 122, 13)
    box(c, '#0a0a22', x + 2, 124, 124, 10)
    box(c, '#605680', x + 6, 117, 114, 1)

    // Recessed knobs with a reflection and turned, darkened side.
    for (const knob of [x + 9, x + 21, x + 116]) {
      oval(c, ink, knob, 128, 6, 7)
      oval(c, '#6c6392', knob, 126, 5, 5)
      oval(c, '#231940', knob + 1, 127, 4, 4)
      line(c, knob > x + 50 ? col : '#f7f3ff', 1, knob, 126, knob + 2, 123)
    }
    for (let j = 0; j < 5; j++) {
      box(c, '#433459', x + 83 + j * 5, 122, 2, 12)
      const f = 123 + ((i * 3 + j * 5) % 9)
      box(c, j === 0 ? rose : '#c9b9cf', x + 82 + j * 5, f, 4, 3)
      box(c, '#fffcec', x + 82 + j * 5, f, 4, 1)
    }
    box(c, ink, x + 29, 120, 51, 14)
    box(c, '#413258', x + 30, 121, 49, 1)
    box(c, ink, x + 126, 117, 2, 20)
  }
}
function meter(c: Ctx, x: number, t: number, channel: number, power: number, pulse: number, mood: Mood) {
  const col = light(mood)[channel]
  if (power > 0) {
    box(c, col, x + 5, 117, 119, 1)
    box(c, '#fff6bb', x + 7 + phase(t * 30, 92), 117, 21, 1)
  }
  const beat = mood === 'race' ? 2.22 : mood === 'fight' ? 2.45 : mood === 'flight' ? 1.85 : 1.55
  const f = t * beat * Math.PI + channel * 0.7
  for (let j = 0; j < 16; j++) {
    const bar = Math.min(
      5,
      Math.round((1.9 + Math.cos(f + j * 0.54) * 1.25 + Math.sin(f * 0.9 - j * 0.42) * 0.95 + pulse * 3) * power)
    )
    const left = x + 31 + j * 3
    box(c, '#241643', left, 123, 2, 10)
    for (let h = 0; h < bar; h++) box(c, h === 4 ? rose : h === 3 ? amber : col, left, 131 - 2 * h, 2, 1)
    if (bar) box(c, '#ffffff', left, 132 - 2 * bar, 2, 1)
  }
  glow(c, x + 53, 128, 34, 11, col, 0.25 * power)
}
const backdrop: Partial<Record<Mood, HTMLCanvasElement>> = {}
const faderPlate: Partial<Record<Mood, HTMLCanvasElement>> = {}

export interface Seats {
  mode: Mode
  hero: number
  count: number
}
function seat(c: Ctx, i: number, id: number, t: number, active: boolean, pulse: number, reduced: boolean, mood: Mood) {
  const col = light(mood)[i]
  const x = i * 128
  c.save()
  c.beginPath()
  c.rect(x, 0, 128, 119)
  c.clip()
  c.translate(x, 0)
  if (active) {
    // Air traffic stays behind the performers. The little beacons are
    // tethered to one direction, so the three windows read as one studio.
    const u = Math.round(phase(t * 79 - x, 464)) - 20
    box(c, sky, u, 38, 10, 1)
    box(c, '#fffbbc', u + 8, 37, 2, 2)
    line(c, '#da9bd2', 1, u - 21, 38, u, 38)
    const led = Math.round(phase(t * 11 + i * 23, 50))
    box(c, col, 2, 12 + led, 2, 4)
    box(c, '#fcfff9', 2, 14 + led, 2, 2)
    if (mood === 'race') {
      const v = Math.round(phase(t * 130 + x, 266)) - 46
      box(c, '#131032', 0, 72, 128, 5)
      box(c, '#6d588d', 0, 74, 128, 1)
      path(c, '#180f26', v, 71, v + 3, 67, v + 8, 67, v + 13, 62, v + 23, 62, v + 27, 66, v + 34, 67, v + 36, 72)
      box(c, sky, v + 13, 64, 7, 2)
      box(c, rose, v + 1, 68, 6, 2)
      line(c, '#ff728d9e', 1, v - 23, 69, v, 69)
      box(c, '#ffea8f', v + 31, 68, 4, 1)
    }
  }
  if (mood === 'rescue') {
    for (let j = 0; j < 25; j++) {
      const x = phase(j * 43 - t * 37, 142)
      const y = phase(j * 31 + t * 120, 100)
      line(c, '#d9edfb59', 1, x, y, x - 2, y + 7)
    }
  }
  if (active) {
    glow(c, 65, 41, 98, 108, col, 0.45 + pulse * 0.36)
    glow(c, 8, 2, 45, 24, col, 0.35)
  }
  c.translate(0, 6)
  artist(c, { id, time: t, active, pulse, mood, reduced })
  if (!active) {
    box(c, '#15133e5d', 0, -6, 128, 125)
    for (let j = 0; j < 61; j++) box(c, '#20113354', 0, 2 * j - 6, 128, 1)
  } else {
    const side = Math.round(23 + Math.sin(t * 1.14 + i) * 17)
    glow(c, 6, side, 18, 33, col, 0.32)
    glow(c, 121, 42, 19, 64, '#ff5774', 0.36)
  }
  c.restore()
}
export function studio(c: Ctx, state: Seats, t: number, age: number, changed: number, reduced: boolean) {
  const mood = tone(state.mode)
  const bg = (backdrop[mood] ??= plate(384, 136, (k) => windowView(k, mood)))
  const consolePlate = (faderPlate[mood] ??= plate(384, 136, (k) => faders(k, mood)))
  c.imageSmoothingEnabled = false
  c.drawImage(bg, 0, 0)
  const pulse = reduced ? 0 : smooth(age * 4) * (1 - smooth(age - 0.68))
  for (let i = 0; i < 3; i++) {
    const id = (state.hero + i) % 3
    if (i < state.count) seat(c, i, id, t, true, changed & (1 << i) ? pulse : 0, reduced, mood)
    else {
      // Off-air portraits are a frozen broadcast, with their own phosphor wash.
      seat(c, i, id, 0, false, 0, true, mood)
    }
  }
  c.drawImage(consolePlate, 0, 0)
  for (let i = 0; i < 3; i++) {
    const h = phase(t + ((state.hero + i) % 3) * 4.8, 14)
    const talk = smooth((h - 7.45) * 9) * (1 - smooth((h - 8.59) * 8))
    meter(c, i * 128, t, i, i < state.count ? 1 : 0, Math.max(changed & (1 << i) ? pulse : 0, 0.51 * talk), mood)
  }
}
