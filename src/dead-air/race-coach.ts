import type { Driver, Gate } from './races'
import { A, B, D, L, R, type Lang } from './engine'
import { script } from './voice-lines'
import { turnCue } from './race-corner'
import { approachNeedle } from './race-sport-guide'

export type Note = {
  time: number
  slot: number
  type:
    | 'undertow'
    | 'takeoff'
    | 'jumpSpeed'
    | 'gate'
    | 'lock'
    | 'follow'
    | 'rail'
    | 'ring'
    | 'start'
    | 'sprint'
    | 'release'
    | 'exit'
  x: number
  aim: number
  station?: number
}

// Watch the same tape that the player sees, including their edits. Prefer
// specific, replayable trouble to a score-based guess at what happened.
export function raceNote(tape: Driver[][], slot: number, step: number, breakwater = false, gates: Gate[] = []) {
  let chosen: Note | undefined,
    released = -1,
    rank = 0
  const offer = (type: Note['type'], time: number, weight: number, p: Driver, aim = p.x, station?: number) => {
    if (rank >= weight) return
    rank = weight
    chosen = { time, slot, type, x: p.x, aim, station }
  }
  for (let i = 1; i < tape.length; i++) {
    const p = tape[i][slot]
    const last = tape[i - 1][slot]
    const tick = i * step
    if (p.arrived !== undefined || p.dnfStation !== undefined) break
    // Look at the actual release, then wait for the catch window to close.
    // New contact or heat advice has priority over a missed opportunity.
    if (p.settle && !last.settle) released = tick
    if ((p.exitUntil ?? 0) > (last.exitUntil ?? 0)) offer('exit', tick, 16, p)
    else if (released >= 0 && last.settle && !p.settle && !p.scrape && !p.hit && !p.rail && !p.jumpLine && !p.cooling) {
      offer('release', released, 29, last)
    }
    if (breakwater && (p.water ?? 0) > 0.79 && (last.water ?? 0) > 0.79) {
      const debt = Math.min(20, Math.max(0, 1.3 - p.v) * 36)
      offer('undertow', tick, 43 + debt, p, 0)
    }
    if (p.field && p.field.tick !== last.field?.tick) {
      // Some gates block two lanes. The other open side of a single
      // barrier isn't necessarily safe, so use the actual marked pad.
      const pad = gates.find((g) => g.s === p.field!.s && g.type === 'pad')
      const fallback = p.field.x ? 0 : (p.field.impact ?? p.x) >= 0 ? 0.64 : -0.64
      offer('gate', p.field.tick, 50 + (last.v - p.v) * 40, p, pad?.x ?? fallback, p.field.s)
    }
    if (p.lock > last.lock && p.lock > 80) offer('lock', tick, 56 + (p.key & A ? 4 : 0), p)
    if (p.rail && !last.rail) offer('rail', tick, 14 + Math.max(0, last.v - p.v) * 90, p)
    if (p.call?.type === 'miss' && p.call.until !== last.call?.until) {
      if (breakwater) {
        const shot = p.arc ?? last.arc
        const lip = shot ? Math.max(0, Math.floor(shot.time / step)) : i
        const jump = tape[lip][slot]
        const side = jump.jumpLine || last.jumpLine || Math.sign(jump.x)
        const aim = -side * 0.32
        if (!p.jumpLine || p.flight < 1.6) offer('jumpSpeed', lip * step, 47, jump)
        else offer('takeoff', lip * step, 47, p, aim)
      } else offer('ring', tick, 41, p, -p.jumpLine * 0.32)
    }
    if (
      p.touch &&
      p.touch.tick !== last.touch?.tick &&
      p.touch.z < -3 &&
      p.touch.x === 0 &&
      p.field?.tick !== p.touch.tick
    )
      offer('follow', p.touch.tick, 31 + Math.min(15, 35 * p.touch.force), p)
    if (p.kick === 10 && !p.kickUntil && p.charge >= 14 && !p.lock && !p.hit && p.heat < 93)
      offer('sprint', tick, 19, p)
    if (tick > 400 && p.clean === 0 && p.charge > 90 && !p.boost) offer('start', tick, 12, p)
  }
  return chosen
}

const lines = {
  release: 'vega-catch',
  exit: 'vega-exit',
  jumpSpeed: 'vega-jump',
  lock: 'vega-heat',
  rail: 'vega-rail',
  follow: 'vega-follow',
  sprint: 'vega-sprint',
  start: 'vega-start',
} as const
export function tip(note: Note, lang: Lang) {
  const right = note.aim > note.x
  if (note.type === 'undertow') return script[right ? 'vega-water-right' : 'vega-water-left'][lang]
  if (note.type === 'takeoff' || note.type === 'ring') return script[right ? 'vega-jump-right' : 'vega-jump-left'][lang]
  if (note.type === 'gate') return script[right ? 'vega-gate-right' : 'vega-gate-left'][lang]
  return script[lines[note.type]][lang]
}

// Input lamps on Vega's slow-motion replay. Never consult live keys or
// paint the training overlay on a player's ordinary film or photo.
export function showPedals(
  c: CanvasRenderingContext2D,
  p: Driver,
  lang: Lang,
  offset: number,
  note: Note,
  gates: Gate[]
) {
  const focus = Math.abs(offset) < 12
  const gold = '#ffce7a',
    ice = '#64f9ef',
    ivory = '#fff9ef',
    ink = '#10091e'
  const cue = turnCue(p, lang)
  c.save()
  c.fillStyle = '#10091ee8'
  c.fillRect(13, 14, 231, 38)
  c.fillStyle = focus ? gold : ice
  c.fillRect(13, 14, 3, 38)
  c.font = '600 19px "IBM Plex Mono",monospace'
  c.textAlign = 'left'
  c.textBaseline = 'middle'
  c.fillText(String(Math.round(p.v * 216)), 23, 34)
  c.font = '600 11px "IBM Plex Mono",monospace'
  c.fillText(lang === 'ru' ? 'км/ч' : 'km/h', 61, 35)
  c.textAlign = 'center'
  c.font = 'bold 18px system-ui'
  for (const [i, key] of [L, R, D, B, A].entries()) {
    const x = 92 + i * 30
    const down = !!(p.key & key)
    c.fillStyle = down ? (key === B ? gold : ice) : '#332945'
    c.fillRect(x, 20, 26, 26)
    c.fillStyle = down ? ink : '#c9c4da'
    c.fillText(['←', '→', '↓', 'B', 'A'][i], x + 13, 34)
  }
  if (cue) {
    c.fillStyle = ink
    c.fillRect(13, 54, 155, 24)
    c.fillStyle = ivory
    c.font = '14px "Russo One",sans-serif'
    c.fillText(cue, 90, 67, 146)
  }
  if (note.station !== undefined) {
    // Hold the impact marker on the missed gate during the freeze frame.
    // Otherwise the live navigator would already point at the next gate.
    c.translate(418, 15)
    c.scale(1.56, 1.56)
    c.fillStyle = ink + 'e8'
    c.fillRect(0, 0, 134, 33)
    c.font = 'bold 9px system-ui'
    const px = (x: number) => 67 + 61 * x
    for (const x of [-0.64, 0, 0.64]) {
      c.fillStyle = '#393051'
      c.fillRect(px(x) - 17, 4, 34, 12)
    }
    for (const g of gates) {
      if (g.s !== note.station) continue
      const mid = px(g.x)
      if (g.type === 'block') {
        c.fillStyle = '#fa3f72'
        c.fillRect(mid - 17, 6, 34, 8)
        c.fillStyle = ivory
        for (let j = -1; j <= 1; j++) c.fillText('/', mid + j * 9, 10)
      } else {
        c.strokeStyle = ice
        c.lineWidth = 2
        c.beginPath()
        c.moveTo(mid - 11, 13)
        c.lineTo(mid, 7)
        c.lineTo(mid + 11, 13)
        c.stroke()
      }
    }
    const held = offset >= 0 && p.field?.s === note.station
    approachNeedle(c, held ? { x: p.field!.impact ?? note.x, vx: 0 } : p, px, 18)
  }
  c.restore()
}
