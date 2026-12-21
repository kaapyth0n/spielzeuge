import { A, B, R, U, type Mode, type Setup, type Game } from './engine'
import { Feed } from './race-feed'
import { races } from './races'
import { streets } from './streets'
import { shoot } from './shoot'
import { surge } from './surge-game'
import { lang } from './ui'

export function make(mode: Mode, setup: Setup): Game {
  if (mode === 'surge') return surge(setup)
  if (mode === 'jump' || mode === 'brawl' || mode === 'duel') return streets(mode, setup)
  if (mode === 'fly' || mode === 'run') return shoot(mode, setup)
  return races(mode, setup)
}

// Director's marks in simulation ticks. The selected character, course and
// opponents are fixed by the same setup as the match. A long dub stretches
// the shot rather than driving into an obstacle or starting a second fight.
const length: Record<Mode, number> = {
  drive: 0,
  brawl: 79,
  duel: 76,
  side: 130,
  top: 91,
  jump: 65,
  run: 74,
  fly: 83,
  surge: 79,
}
function input(mode: Mode, tick: number) {
  switch (mode) {
    case 'jump':
      return R | (tick === 25 || tick === 51 ? A : 0)
    case 'side':
      return A | (tick === 92 ? B : tick > 127 ? U : 0)
    case 'surge':
      return tick < 25 ? 0 : U
    case 'duel':
    case 'brawl':
      return tick < 28 ? 0 : tick < 60 ? R : A
    case 'run':
      return tick < 25 ? 0 : A
    case 'fly':
      return (tick > 9 && tick < 30 ? U : 0) | (tick > 38 ? A : 0)
    default:
      return A
  }
}

const limit = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))

// Track the lead rider / runner in the level's native 640x360 coordinates.
// Draw the geometry and sprites at the final scale, without upsampling a still.
function frame(c: CanvasRenderingContext2D, g: Game, mode: Mode, p: number, w: number, h: number) {
  const ratio = w / h
  const portrait = limit((1.45 - ratio) / 0.96, 0, 1)
  const move = p * p * (3 - 2 * p)
  const tight = (1 - move) * (1 - portrait * 0.66)
  const lead = g.lead?.()
  let x = 320,
    y = 180,
    zoom = 1
  if (mode === 'side') {
    x = 128 + (10 + 87 * move) * (1 - portrait)
    y = (lead?.y ?? 249) - 14 * move
    zoom = 1.39 + tight * 1.22 - 0.43 * portrait
  } else if (mode === 'top' || mode === 'fly') {
    x = lead?.x ?? 320
    y = 262 - move * (mode === 'top' ? 35 : 57)
    zoom = 1.38 + tight * 1.36
  } else if (mode === 'jump') {
    x = (lead?.x ?? 120) + (21 + 40 * move) * (1 - portrait) + 10
    y = (lead?.y ?? 216) + 11 * move
    zoom = 1.45 + tight * 1.41
  } else if (mode === 'run') {
    x = 102 + (32 + 75 * move) * (1 - portrait)
    y = 241 - 31 * move
    zoom = 1.51 + tight * 1.51
  } else if (mode === 'duel' || mode === 'brawl') {
    // The WebGL ring moves the camera in 3D. Keep the two competitors
    // inside the portrait crop when it settles into the wide shot.
    if (c.canvas.dataset.layer !== 'webgl' && lead) {
      x = lead.x + (31 + move * 137) * (1 - portrait) + 13
      y = lead.y - 7 * move
      zoom = 1.08 + tight * (mode === 'brawl' ? 1.61 : 0.79)
    }
  }
  const scale = Math.max(w / 640, h / 360) * zoom
  const dx = limit(w / 2 - x * scale, w - 640 * scale, 0)
  const dy = limit(h * 0.46 - y * scale, h - 360 * scale, 0)
  c.setTransform(scale, 0, 0, scale, Math.round(dx), Math.round(dy))
}

// Isolated rehearsal. Never send inputs to the relay, advance the live
// countdown, award points, play a second voice or open a personal ghost.
export function entrance(mode: Mode, setup: Setup) {
  const canvas = document.createElement('canvas')
  canvas.id = 'entrance'
  const c = canvas.getContext('2d', { alpha: false })!
  const shot = { progress: 0 }
  const g = make(mode, { ...setup, entrance: shot, splice: false, fx: () => {}, speak: undefined })
  const feed = mode === 'drive' ? new Feed() : undefined
  let tick = 0
  if (mode !== 'drive' && mode !== 'surge' && mode !== 'brawl' && mode !== 'duel') canvas.dataset.layer = 'canvas'
  canvas.dataset.hero = String(setup.hero)
  canvas.dataset.course = setup.breakwater ? 'breakwater' : mode
  function draw(p: number, _time: number, width: number, height: number) {
    const density = Math.min(
      devicePixelRatio || 1,
      2,
      Math.sqrt(1420000 / (width * height)),
      1800 / Math.max(width, height)
    )
    const w = Math.max(1, Math.round(width * density)),
      h = Math.max(1, Math.round(height * density))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const target = Math.round(length[mode] * p)
    while (tick < target) g.tick([input(mode, tick++)])
    shot.progress = p
    const paint = () => {
      c.save()
      if (feed) {
        c.scale(h / 360, h / 360)
        feed.draw(c, g, lang, 120, undefined, false, { slot: 0, shot: 0, entrance: p })
      } else {
        if (mode !== 'surge') frame(c, g, mode, p, w, h)
        g.draw(c, lang)
      }
      c.restore()
    }
    // The ring chooses its surface on draw. Reframe the same tick before
    // presenting a new surface, including after WebGL context recovery.
    const wasGL = canvas.dataset.layer === 'webgl'
    paint()
    if ((mode === 'duel' || mode === 'brawl') && wasGL !== (canvas.dataset.layer === 'webgl')) paint()
    const layer = canvas.dataset.layer
    return layer !== 'loading' && (layer === 'webgl' || !g.loadingArt?.())
  }
  return {
    canvas,
    draw,
    dispose() {
      feed?.close()
      g.dispose?.()
    },
  }
}
