import { cueGlass, pace, playing, readKeys } from './controls'
import { airs } from './foley'
import { pulse } from './pulse'
import { picture } from './faces'
import { A, B, D, U } from './road/types'
import { BPM, beatPx, beatTicks, GAP, RAIL, reach, SHIFT, Side, speed, starts, finish, type Cue, type Item, type SideEvent } from './side'
import { RAIL_POSE, SideBike, SLIDE_POSE, tread } from './side-bike'
import { away, choose, fade, hint, keys as named, pauser, reduced, root, say, silence, stage, tr, wait } from './shell'
import { Quit, silenced, type RideResult } from './ride-scene'
import { RideHud } from './ride-hud'
import type { Ride } from './ride'
import { sound, type Fx, type Pluck } from './sound'
import { Sprite } from './sprites'
import { ui } from './text'
import type { LineId } from './voice-lines'

// Draws the runner under the bridge. World units are pixels of a 720 px high
// picture; the road is at 548.
const road = 548
const sprites = { gang: 'side-gang', deck: 'deck', more: 'side-bits', boom: 'fx-boom' }
// The picture behind every stage.
export const places = ['bg-under', 'bg-under', 'bg-pipes', 'bg-storm', 'bg-tower']
// The colour of a button is the colour of its ring, on the glass as well.
const colors: Record<number, string> = { [A]: '#ffb648', [B]: '#58f0ff', [D]: '#9dff5a' }
const letters: Record<number, string> = { [A]: '{A}', [B]: '{B}', [D]: '{D}' }
// The notes above a ramp, in the key of the song.
const climb = [69, 73, 76, 79, 81, 85]
const font = `'Avenir Next Condensed','Roboto Condensed','Arial Narrow','Helvetica Neue',Arial,sans-serif`

type Bit = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; color: string }
type Boom = { x: number; y: number; age: number; size: number }
// A ring that was answered: it bursts, or falls into the water.
type Wave = { x: number; y: number; age: number; color: string; good: boolean; exact: boolean }

// How late the hands, the headphones and the screen of this player usually are,
// in ticks. Measured while playing, kept on the device.
const HANDS = 'on-air.hands'
function hands() {
  try {
    return Number(localStorage.getItem(HANDS)) || 0
  } catch {
    return 0
  }
}
function remember(shift: number) {
  try {
    localStorage.setItem(HANDS, shift.toFixed(2))
  } catch {
    // Private mode: measured again next time.
  }
}

export interface SideOptions {
  level: 0 | 1 | 2
  longSolo?: boolean
  onLevel?: (l: 0 | 1 | 2) => void
  // The first stage, and the last one of a short ride.
  from?: number
  until?: number
  onStage?: (stage: number) => void
  onScore?: (stage: number, percent: number) => void
}
export type SideScore = ReturnType<Side['score']>

export async function sideScene(options: SideOptions): Promise<RideResult & { scores: SideScore[] }> {
  let mark = starts[options.from ?? 0]
  let past: Side | undefined
  const total = { perfects: 0, hurts: 0, seconds: 0 }
  // Radio lines and hints that were already given, also before a defeat.
  const told = new Set<string>()
  try {
    for (;;) {
      const { side, again } = await attempt(options, mark, told, past)
      total.perfects += side.exacts
      total.hurts += side.slips
      total.seconds += side.clock / 60
      if (side.result === 'won') return { won: true, ...total, scores: starts.slice(0, -1).map((_, i) => side.score(i)) }
      past = side
      mark = again ? starts[side.stage] : side.mark
      if (again) side.tries[side.stage] = 0
      if (side.result === 'lost') await silenced(options, tr(ui.silentSide))
    }
  } finally {
    sound.forget('under')
  }
}

async function attempt(options: SideOptions, mark: number, told: Set<string>, past?: Side) {
  const s = new Side(options.level, { mark, until: options.until, longSolo: options.longSolo, past, shift: hands() })
  void fade(1, 0.25)
  void sound.prepare('under')
  const canvas = document.createElement('canvas')
  const g = canvas.getContext('2d')!
  const names = [...new Set(places)]
  // The far pictures of later stages may come later.
  const backs = new Map<string, HTMLImageElement>()
  const fetched = names.map((name) => picture(name).then((img) => backs.set(name, img)))
  const art = {
    gang: new Sprite(sprites.gang),
    deck: new Sprite(sprites.deck),
    more: new Sprite(sprites.more),
    boom: new Sprite(sprites.boom),
  }
  const bike = new SideBike()
  await Promise.all([fetched[names.indexOf(places[s.stage])], ...[bike, ...Object.values(art)].map((a) => a.ready)])
  for (const f of fetched) f.catch(() => undefined)
  stage.append(canvas)
  root.classList.add('riding')
  const flat = new RideHud(1)
  const size = () => {
    const k = Math.min(2, devicePixelRatio || 1)
    canvas.width = Math.round(innerWidth * k)
    canvas.height = Math.round(innerHeight * k)
    flat.resize(canvas.width, canvas.height)
  }
  size()
  window.addEventListener('resize', size)

  const bits: Bit[] = []
  const booms: Boom[] = []
  const waves: Wave[] = []
  let banner = { small: '', big: '', gold: false, age: 99 }
  let shake = 0,
    tilt = 0,
    time = 0,
    raf = 0,
    before = 0,
    seen = s.x,
    fall = 0,
    debt = 0,
    winding = false,
    wound = 0,
    paused = false,
    leave = '' as '' | 'menu' | 'again',
    lineBusy = false,
    over = false,
    camera = 0
  const spray = (x: number, y: number, n: number, color: string, power: number, up = 1) => {
    for (let i = 0; i < (reduced ? n / 3 : n); i++) {
      const a = Math.random() * 6.28
      const v = Math.random() * power
      bits.push({ x, y, vx: Math.cos(a) * v + 3, vy: Math.sin(a) * v + up * power * 0.6, age: 0, life: 20 + Math.random() * 26, size: 2 + Math.random() * 4, color })
    }
  }
  // A new stage says its name, and what the last one was worth.
  function announce(n: number, done?: number) {
    const last = done === undefined ? undefined : s.score(done)
    const clean = !!last && last.percent === 100
    if (last) {
      options.onScore?.(done!, last.percent)
      pulse('stage', { n: done! + 1, level: options.level, percent: last.percent, slips: last.slips })
    }
    if (clean) sound.hit('clean')
    const worth = last ? `${clean ? tr(ui.clean) + ' ' : ''}♪ ${last.got}/${last.of}` : ''
    if (n < places.length && (options.until ?? n) >= n) banner = { small: worth, big: `${n + 1}. ${tr(ui.stages[n])}`, gold: clean, age: 0 }
    else banner = { small: tr(ui.stages[done!]), big: worth, gold: clean, age: 0 }
  }
  const teach = (n: number) => {
    if (told.has('hint' + n)) return
    told.add('hint' + n)
    hint(tr(ui.stageHints[n]), 6)
  }
  function radio(id: LineId) {
    if (lineBusy || told.has(id)) return
    told.add(id)
    lineBusy = true
    void say(id, id !== 'l2-01' && id !== 'l2-07').then(() => (lineBusy = false))
  }
  function react(events: SideEvent[]) {
    for (const e of events) {
      const fx: Partial<Record<SideEvent['type'], Fx>> = {
        hurt: 'hurt', splash: 'splash', stray: 'stray', full: 'full', solo: 'solo', soloEnd: 'soloEnd',
        down: 'down', ramp: 'jump', smash: 'smash', kill: 'kill', land: 'land', check: 'mark',
      } // prettier-ignore
      // Whatever goes wrong is heard at once. Everything else waits for its
      // place in the song, which is at most a sixteenth away.
      const free = !!s.solo || !!s.glow
      const when = ['hurt', 'splash', 'stray', 'down'].includes(e.type) || (e.type === 'smash' && !free) ? undefined : ['check', 'land'].includes(e.type) ? 0 : 'next'
      // The landing after a jump and the blow of a kick were ordered with the press.
      const ordered = (e.type === 'land' && Math.abs(s.beat - landing) < 0.4) || (e.type === 'kill' && !free)
      if (fx[e.type] && !ordered) sound.hit(fx[e.type]!, 0, e.type === 'land' ? 0.6 : 1, when)
      if (e.type === 'say') radio(e.id as LineId)
      else if (e.type === 'hit') {
        const c = e.cue!
        const ahead = c.beat - s.beat
        const pluck = plucks.get(c)
        if (pluck) pluck.open(!!e.exact)
        else sound.tune(c.note, c.move, e.exact, ahead)
        if (c.move === 'kick') for (const name of ['punch', 'kill'] as const) sound.hit(name, 0, 1, ahead)
        if (c.move === 'jump' || c.move === 'gap' || c.move === 'off') {
          landing = c.beat + 1
          sound.hit('land', 0, 0.6, ahead + 1)
        }
        // The string of the rail begins between two beats and ends on one.
        if (c.move === 'rail') sound.hold(c.note, ahead + 0.5)
        if (c.move === 'off') sound.hold(undefined, ahead)
        if (c.move === 'rail' || c.move === 'off') ringing = c.move === 'rail'
        measure(c.off)
        waves.push({ ...spot(c), age: 0, color: colors[c.button], good: true, exact: !!e.exact })
      } else if (e.type === 'sweep') {
        sound.tune(e.cue!.note, 'solo', false, 'next')
        waves.push({ ...spot(e.cue!), age: 0, color: '#ff5ac8', good: true, exact: false })
      } else if (e.type === 'stray') {
        if (e.cue) {
          if (e.cue.state === 'missed') plucks.get(e.cue)?.close()
          waves.push({ ...spot(e.cue), age: 0, color: '#8a7fa8', good: false, exact: false })
        }
        if (e.n) {
          measure(e.n)
          flat.pop({ x: 0.36, y: 0.3 }, tr(e.n < 0 ? ui.early : ui.late), '#d9cfee')
        }
      } else if (e.type === 'note') {
        sound.tune(climb[e.n!] + 12, 'jump', false, (e.x - s.x) / beatPx)
        spray(e.x, e.y, 6, '#8ffcff', 5)
      } else if (e.type === 'kill') {
        booms.push({ x: e.x + 20, y: e.y + 40, age: 0, size: 1 })
        spray(e.x, e.y + 50, 22, '#ffb040', 12)
        shake = 0.6
      } else if (e.type === 'smash') {
        spray(e.x, e.y + 30, 16, '#ff8a50', 10)
        shake = Math.max(shake, 0.4)
      } else if (e.type === 'hurt') {
        shake = 1
        flat.flash(0)
      } else if (e.type === 'splash') {
        for (let i = 0; i < 34; i++)
          bits.push({ x: e.x + Math.random() * 80 - 40, y: -120, vx: Math.random() * 10 - 2, vy: 8 + Math.random() * 15, age: 0, life: 50, size: 3 + Math.random() * 5, color: '#a9d8ff' })
      } else if (e.type === 'rewind') {
        // The picture runs back, the beat goes on. When she is back, the song
        // jumps to the same place without losing its step.
        sound.rewind(e.at! - s.songBeat)
        sound.leap(e.at!, e.n!)
        for (const [c, p] of plucks) if (c.beat > s.beat - 0.5) p.close()
        plucks.clear()
        landing = -9
        if (told.has('l2-07')) {
          if (!told.has('onBeat')) hint(tr(ui.onBeat), 5)
          told.add('onBeat')
        }
        radio('l2-07')
      } else if (e.type === 'land') {
        spray(e.x - 30, 4, 7, '#d9c9ff', 5)
        bike.land(Math.min(4.5, 1 - fall * 0.2))
      } else if (e.type === 'leap') sound.leap(e.at!, e.n!)
      else if (e.type === 'boost') spray(e.x - 40, e.y + 10, 20, '#7df9ff', 9)
      else if (e.type === 'solo') {
        flat.blink(reduced ? 0 : 0.35)
        for (const [c, p] of plucks) if (c.beat > s.beat) p.close()
      }
      else if (e.type === 'done') announce(e.n! + 1, e.n)
      else if (e.type === 'stage') {
        options.onStage?.(e.n!)
        sound.air(airs[places[e.n!]])
        teach(e.n!)
      }
      if (e.type === 'full') hint(tr(ui.soloHint), 5)
      if (e.type === 'solo') hint('')
    }
    // The string sounds only as long as she is on the rail.
    if (ringing && !s.holding) {
      sound.hold()
      ringing = false
    }
  }
  let ringing = false
  // The beat on which the wheels touch the road after a jump.
  let landing = -9
  // The notes of the next cues, written down shortly before their beats.
  const plucks = new Map<Cue, Pluck>()
  function write() {
    for (const c of plucks.keys()) if (c.beat < s.beat - 2) plucks.delete(c)
    if (s.back || s.solo) return
    for (const c of s.cues) {
      const ahead = c.beat - s.beat
      if (ahead > 0.62) break
      if (ahead < 0 || c.state !== 'ahead' || plucks.has(c)) continue
      const pluck = sound.pluck(c.note, c.move, ahead)
      if (pluck) plucks.set(c, pluck)
    }
  }
  // Whoever is always a little late hears or sees the game a little late. The
  // windows follow the middle of the last presses.
  const offs: number[] = []
  function measure(off: number) {
    offs.push(off)
    if (offs.length > 25) offs.shift()
    if (offs.length < 12) return
    const middle = [...offs].sort((a, b) => a - b)[offs.length >> 1]
    s.shift += Math.max(-0.25, Math.min(0.25, Math.max(-SHIFT, Math.min(SHIFT, middle)) - s.shift))
  }
  const glass = window.matchMedia('(pointer: coarse)')
  // There the gauges are at the top, so the picture follows her high flights.
  let rise = 0
  // Where the ring of a cue is drawn, in the world.
  function spot(c: Cue) {
    const o = c.item
    if (c.move === 'gap') return { x: c.x + ((GAP[0] + GAP[1]) / 2) * speed, y: 34 }
    if (c.move === 'ramp') return { x: c.x + 24, y: 66 }
    if (c.move === 'rail') return { x: c.x + (RAIL.on + 3) * speed, y: RAIL.high + 24 }
    if (c.move === 'off') return { x: c.x + 4 * speed, y: RAIL.high + 42 }
    if (!o) return { x: c.x, y: 50 }
    if (c.move === 'slide') return { x: o.x, y: o.y + 26 }
    if (c.move === 'kick') return { x: s.place(o), y: o.y + (o.kind === 'biker' ? 62 : 28) }
    return { x: o.x, y: o.kind === 'mine' ? 32 : 46 }
  }

  function wood(o: { from: number; to: number; steel: boolean; loose: boolean; touched: number }, cam: number) {
    const drop = o.loose && o.touched > 26 ? ((o.touched - 26) / 6) ** 2 * 3 : 0
    const wobble = o.loose && o.touched && !drop ? Math.sin(time * 60) * 2 : 0
    const frame = o.steel ? 1 : 0
    const [w] = art.deck.size(frame)
    const k = 0.62
    const step = w * k - 14
    g.save()
    g.beginPath()
    g.rect(o.from - cam, road - 30, o.to - o.from, 220)
    g.clip()
    for (let x = o.from; x < o.to; x += step) {
      if (x - cam > 1700 || x - cam < -500) continue
      art.deck.draw(g, frame, x - cam + (w * k) / 2 - 7, road + 92 + drop + wobble, k, { by: 'foot' })
    }
    g.fillStyle = o.loose ? '#ff9b3d' : '#8d6bff'
    g.globalAlpha = 0.8
    g.fillRect(o.from - cam, road + 1 + drop + wobble, o.to - o.from, 3)
    g.restore()
  }
  function lamp(x: number, y: number, r: number, color: string, gain: number) {
    g.globalCompositeOperation = 'lighter'
    const l = g.createRadialGradient(x, y, 0, x, y, r)
    l.addColorStop(0, color)
    l.addColorStop(1, 'rgba(0,0,0,0)')
    g.globalAlpha = gain
    g.fillStyle = l
    g.fillRect(x - r, y - r, r * 2, r * 2)
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
  }

  function thing(o: Item, cam: number) {
    const x = s.place(o) - cam
    if (x < -260 || x > 1700) return
    const y = road - o.y
    if (!o.live) {
      if (o.kind === 'biker' && o.gone < 40) art.gang.draw(g, 3, x + o.gone * 5, y + 8 - Math.sin(o.gone / 13) * 90, 0.5, { turn: o.gone * 0.05 })
      if (o.kind === 'eye' && o.gone < 30) art.more.draw(g, 4, x + o.gone * 7, y - 30 + o.gone * 3, 0.4, { by: 'centre', turn: o.gone * 0.14 })
      if (o.kind === 'drone' && o.gone < 30) art.gang.draw(g, 4, x + o.gone * 7, y - 30 + o.gone * 3, 0.44, { by: 'centre', turn: o.gone * 0.14 })
      return
    }
    if (o.kind === 'note') {
      const lift = Math.sin(time * 5 + o.x) * 5
      lamp(x, y + lift, 34, 'rgba(90,255,235,.6)', 0.6)
      g.fillStyle = '#d8fff8'
      g.save()
      g.translate(x, y + lift)
      g.rotate(-0.25)
      g.beginPath()
      g.ellipse(-5, 9, 8, 6, 0, 0, 7)
      g.fill()
      g.fillRect(1, -16, 3.4, 25)
      g.beginPath()
      g.moveTo(1, -18)
      g.quadraticCurveTo(12, -12, 14, -2)
      g.lineTo(4, -8)
      g.fill()
      g.restore()
      return
    }
    if (o.kind === 'barrel') art.deck.draw(g, 4, x, y + 6, 0.27)
    else if (o.kind === 'cars') art.deck.draw(g, 5, x, y + 6, 0.36)
    else if (o.kind === 'fence') art.more.draw(g, 3, x, y + 6, 0.42)
    else if (o.kind === 'ramp') {
      art.deck.draw(g, 2, x + 20, y + 4, 0.4)
      const ahead = (o.x - s.x) / speed
      if (o.gone || ahead < -2) return
      // Arrows run up the ramp to the notes.
      g.strokeStyle = colors[B]
      g.lineWidth = 6
      g.lineJoin = g.lineCap = 'round'
      for (let i = 0; i < 3; i++) {
        const up = (time * 1.6 + i / 3) % 1
        g.globalAlpha = Math.sin(up * Math.PI) * 0.75
        g.beginPath()
        g.moveTo(x + 66 + up * 70, y - 92 - up * 96)
        g.lineTo(x + 96 + up * 70, y - 106 - up * 96)
        g.lineTo(x + 88 + up * 70, y - 74 - up * 96)
        g.stroke()
      }
      g.globalAlpha = 1
    }
    else if (o.kind === 'mine') {
      art.gang.draw(g, 5, x, y + 4, 0.3)
      lamp(x, y - 26, 46, 'rgba(255,40,60,.95)', s.songBeat % 1 < 0.4 ? 1 : 0.3)
    } else if (o.kind === 'pipe') {
      g.strokeStyle = '#5b3b4a'
      g.lineWidth = 6
      for (const d of [-44, 44]) {
        g.beginPath()
        g.moveTo(x + d, y - 100)
        g.lineTo(x + d, -20)
        g.stroke()
      }
      art.deck.draw(g, 3, x, y + 4, 0.34, { turn: Math.sin(time * 1.4 + o.x) * 0.025 })
    } else if (o.kind === 'hook') {
      const turn = Math.sin(time * 1.7 + o.x) * 0.04
      // The drawn chains go on up to the crane.
      for (const [color, dash] of [['#4a2238', []], ['#b25a72', [9, 6]]] as const) {
        g.strokeStyle = color
        g.lineWidth = 7
        g.setLineDash([...dash])
        for (const d of [-22, 32]) {
          g.beginPath()
          g.moveTo(x + d + turn * 200, y - 196)
          g.lineTo(x + d + turn * (y + 24), -20)
          g.stroke()
        }
      }
      g.setLineDash([])
      art.more.draw(g, 2, x, y + 4, 0.52, { turn })
    } else if (o.kind === 'biker') {
      const far = o.x - s.x
      const swing = far < beatPx * 0.35 ? 2 : far < beatPx * 1.5 ? 1 : 0
      const jolt = reduced ? 0 : Math.sin(time * 27 + o.x) * 0.9
      art.gang.draw(g, swing, x, y + 6 + jolt, 0.5)
      g.save()
      g.translate(x, y + 6 + jolt)
      g.scale(0.5, 0.5)
      tread(g, -127, -60, 57, time * -21, -0.5, 4.9)
      tread(g, 132, -60, 57, time * -21, 0.35, 2.6)
      g.restore()
      lamp(x - 84, y - 62, 70, 'rgba(255,220,140,.8)', 0.7)
    } else if (o.kind === 'drone') {
      art.gang.draw(g, 4, x, y - 26 + Math.sin(time * 4 + o.x) * 6, 0.44, { by: 'centre' })
      lamp(x - 60, y - 24, 46, 'rgba(90,230,255,.9)', 0.7)
    } else if (o.kind === 'eye') {
      art.more.draw(g, 4, x, y - 26 + Math.sin(time * 4 + o.x) * 6, 0.4, { by: 'centre' })
      lamp(x - 40, y - 20, 46, 'rgba(90,230,255,.9)', 0.7)
    }
  }
  // An old elevated track over the water. She rides on its upper edge.
  function girder(c: Cue, cam: number) {
    const from = c.x + RAIL.on * speed - cam,
      to = c.mate!.x + (RAIL.off + 3) * speed - cam
    if (to < -100 || from > 1700) return
    const top = road - RAIL.high + 6
    const k = 0.62
    const [w, h] = art.more.size(0)
    g.fillStyle = '#1a1030'
    for (let x = from + 46; x < to - 20; x += w * k) g.fillRect(x, top + h * k - 6, 22, 200)
    g.save()
    g.beginPath()
    g.rect(from, top - 20, to - from, 260)
    g.clip()
    for (let x = from; x < to; x += w * k - 2) art.more.draw(g, 0, x + 206.4 * k, top + h * k, k)
    g.restore()
    const on = s.rail === c
    g.globalCompositeOperation = 'lighter'
    g.globalAlpha = on ? 0.95 : 0.55
    g.fillStyle = colors[B]
    g.fillRect(from, top - 2, to - from, on ? 5 : 3)
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
    // The post at the end shows where to let go.
    if (to > 1700) return
    g.fillStyle = '#1a1030'
    g.fillRect(to + 2, road + 40, 20, 180)
    g.fillRect(to + 60, road + 40, 20, 180)
    art.more.draw(g, 5, to + 30, road + 46, 0.4)
  }
  // The tape starts again here after a slip.
  function post(m: number, cam: number) {
    const x = m * beatPx - cam
    if (x < -120 || x > 1700) return
    const lit = s.mark >= m
    g.globalAlpha = lit ? 1 : 0.8
    art.more.draw(g, 1, x, road + 6, 0.5)
    g.globalAlpha = 1
    if (lit) lamp(x, road - 146, 110, 'rgba(80,240,255,.8)', 0.55 + 0.35 * (1 - (s.songBeat % 1)))
  }
  const words = (text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'center') => {
    g.font = `900 ${size}px ${font}`
    g.textAlign = align
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    g.lineWidth = size * 0.22
    g.strokeStyle = 'rgba(9,3,24,.9)'
    g.strokeText(text, x, y)
    g.fillStyle = color
    g.fillText(text, x, y)
  }
  // The ring closes until it is time to press. The letter says which button.
  // On a phone everything is small, so the letters grow.
  const big = () => Math.max(1, Math.min(1.5, 620 / innerHeight))
  function rings(cam: number) {
    const next = s.ahead
    const [early, late] = reach[s.level]
    for (const c of s.cues) {
      if (c.state !== 'ahead') continue
      const left = s.left(c) + s.shift
      if (left < -late || s.solo) continue
      const k = left / beatTicks
      if (k > 2.6) break
      const p = spot(c)
      const x = p.x - cam,
        y = road - p.y
      const color = colors[c.button]
      const hot = left <= early && c === next
      const r = 38
      const seen = Math.min(1, (2.6 - k) * 2)
      g.globalAlpha = seen * (c === next ? 1 : 0.6)
      g.strokeStyle = 'rgba(9,3,24,.6)'
      g.lineWidth = 9
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.stroke()
      g.strokeStyle = hot ? '#fff' : color
      g.lineWidth = hot ? 7 : 4
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.stroke()
      if (k > 0 && k < 1.6) {
        const out = r * (1 + 1.9 * k)
        g.globalAlpha *= Math.min(1, (1.6 - k) * 2.5)
        g.strokeStyle = color
        g.lineWidth = 6
        g.beginPath()
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + k * 1.4
          g.moveTo(x + Math.cos(a) * out, y + Math.sin(a) * out)
          g.arc(x, y, out, a, a + 1.05)
        }
        g.stroke()
      }
      // The badge with the letter sits on top of the ring.
      const b = 21 * big() * (hot ? 1.2 : 1)
      const top = y - r - b * 0.7
      g.globalAlpha = seen
      g.fillStyle = color
      g.beginPath()
      g.arc(x, top, b, 0, 7)
      g.fill()
      g.lineWidth = 3
      g.strokeStyle = 'rgba(9,3,24,.85)'
      g.stroke()
      g.font = `900 ${b * 1.35}px ${font}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = '#13062b'
      const name = named(letters[c.button])
      if (c.move !== 'off') g.fillText(name, x, top + b * 0.08)
      else {
        // Let go: an open hand would be too small, so an arrow away from the button.
        g.lineWidth = b * 0.2
        g.lineCap = g.lineJoin = 'round'
        g.strokeStyle = '#13062b'
        g.beginPath()
        g.moveTo(x, top + b * 0.55)
        g.lineTo(x, top - b * 0.5)
        g.moveTo(x - b * 0.42, top - b * 0.08)
        g.lineTo(x, top - b * 0.52)
        g.lineTo(x + b * 0.42, top - b * 0.08)
        g.stroke()
      }
      g.globalAlpha = 1
    }
    if (s.solo || s.back) return cueGlass(0, 0)
    // While she is on the rail the button glows until it is time to let go.
    const due = next && next.move !== 'off' ? s.left(next) : 99
    if (s.rail && s.rail.mate!.state === 'ahead' && due > beatTicks * 0.8) cueGlass(B, 1)
    else cueGlass(next?.button ?? 0, Math.max(0, Math.min(1, 1.15 - Math.max(0, due) / (beatTicks * 0.8))))
  }

  function backdrop(n: number, W: number) {
    const back = backs.get(places[n]) ?? backs.get('bg-under')
    if (!back) return void g.fillRect(0, 0, W, 720)
    // This one was painted with a dark frame at both ends.
    const [cut, wide] = places[n] === 'bg-under' ? [118, 1934] : [0, back.width]
    const bw = (720 * wide) / back.height
    // The tower is far away. She comes closer during the whole last stage.
    const tower = places[n] === 'bg-tower' && bw > W
    const u = Math.max(0, Math.min(1, (s.beat - starts[n] + 2) / (finish - starts[n] + 2)))
    // Painted once, mirrored so that its ends meet.
    const off = tower ? (bw - W) * u : Math.max(0, camera) * 0.16
    for (let i = Math.floor(off / bw); i * bw - off < W; i++) {
      g.save()
      if (i % 2) {
        g.translate(i * bw - off + bw, 0)
        g.scale(-1, 1)
      } else g.translate(i * bw - off, 0)
      g.drawImage(back, cut, 0, wide, back.height, 0, 0, bw + 1, 720)
      g.restore()
    }
    if (places[n] !== 'bg-storm' || reduced) return
    g.strokeStyle = 'rgba(190,205,255,.28)'
    g.lineWidth = 2
    g.beginPath()
    for (let i = 0; i < 60; i++) {
      const x = W - ((time * (700 + (i % 5) * 160) + i * 211) % (W + 120)),
        y = (time * (1300 + (i % 7) * 90) + i * 137) % 640
      g.moveTo(x, y)
      g.lineTo(x - 13, y + 34)
    }
    g.stroke()
  }

  function draw(dt: number) {
    const k = canvas.height / 720
    const W = canvas.width / k
    // On the glass she keeps clear of the button for the slide.
    const home = glass.matches ? Math.min(330, W * 0.23) : Math.min(300, W * 0.2)
    camera = s.x - home
    const kick = reduced ? 0 : shake * 12
    g.setTransform(k, 0, 0, k, (Math.random() - 0.5) * kick * k, (Math.random() - 0.5) * kick * k)
    const pulse = (1 - (s.songBeat % 1)) ** 2
    // Far layer. One stage fades into the next while she rides.
    const here = s.beat
    const at = Math.min(places.length - 1, Math.max(0, starts.findLastIndex((b) => here >= b - 1.5)))
    const mix = Math.min(1, (here - starts[at] + 1.5) / 3)
    if (at && mix < 1 && places[at] !== places[at - 1]) backdrop(at - 1, W)
    g.globalAlpha = at && places[at] !== places[at - 1] ? mix : 1
    backdrop(at, W)
    g.globalAlpha = 1
    lamp(W * 0.74, 210, 300 + 60 * pulse, 'rgba(255,60,190,.5)', 0.28 + 0.34 * pulse)
    // Pillars of the highway pass much closer. Their lamps blink on the beat.
    for (let i = Math.floor((camera * 0.55 - 300) / 760); ; i++) {
      const x = i * 760 - camera * 0.55
      if (x > W + 200) break
      // The highway ends where the shaky bridge begins.
      if ((i * 760) / 0.55 > starts[3] * beatPx) break
      const p = g.createLinearGradient(x, 0, x + 128, 0)
      p.addColorStop(0, '#1b1038')
      p.addColorStop(0.24, '#4a2f6d')
      p.addColorStop(0.42, '#2b1a4e')
      p.addColorStop(1, '#0f0822')
      g.fillStyle = p
      g.fillRect(x, -20, 128, 760)
      g.fillStyle = '#120a28'
      g.fillRect(x - 34, -20, 196, 74)
      g.fillStyle = i % 2 ? '#ff4fae' : '#4ff0ff'
      g.globalAlpha = 0.35 + 0.65 * pulse
      g.fillRect(x + 20, 118, 8, 190)
      g.globalAlpha = 1
      lamp(x + 24, 212, 150, i % 2 ? 'rgba(255,70,170,.5)' : 'rgba(70,230,255,.5)', 0.24 + 0.5 * pulse)
    }
    rise += ((glass.matches ? Math.max(0, Math.min(330, s.y) - 150) * 0.6 : 0) - rise) * (1 - 0.002 ** dt)
    g.translate(0, rise)
    // Black water with streaks of the city in it.
    const water = g.createLinearGradient(0, 590, 0, 720)
    water.addColorStop(0, 'rgba(30,14,70,.72)')
    water.addColorStop(1, '#070316')
    g.fillStyle = water
    g.fillRect(-20, 590, W + 40, 150)
    g.globalAlpha = 0.34
    for (let i = 0; i < 26; i++) {
      const x = ((i * 197 - camera * (0.7 + (i % 4) * 0.12)) % (W + 240)) + (((i * 197 - camera * (0.7 + (i % 4) * 0.12)) % (W + 240)) < -120 ? W + 240 : 0)
      g.fillStyle = i % 3 ? '#8d5bff' : '#4fe8ff'
      g.fillRect(x, 606 + ((i * 37) % 100), 60 + (i % 5) * 22, 2)
    }
    g.globalAlpha = 1
    for (const d of s.decks) if (d.to > camera - 100 && d.from < camera + W + 100) wood(d, camera)
    for (const c of s.cues) if (c.move === 'rail') girder(c, camera)
    for (const m of s.marks) post(m, camera)
    // Solo rides on sound: a glowing track closes every gap. A short piece of it
    // leads from where the tape starts again to the mark.
    if (s.solo || s.glow) {
      const end = s.solo ? W : Math.min(W, home + s.glow * speed)
      g.globalCompositeOperation = 'lighter'
      g.lineWidth = 7
      for (let n = 0; n < 3; n++) {
        g.strokeStyle = ['#ff3fb0', '#ffb648', '#58f0ff'][n]
        g.globalAlpha = 0.8
        g.beginPath()
        for (let x = 0; x < end; x += 12) {
          const y = road + 8 + n * 5 + Math.sin((x + camera) * 0.021 + n + time * 7) * (5 + 9 * pulse)
          if (x) g.lineTo(x, y)
          else g.moveTo(x, y)
        }
        g.stroke()
      }
      g.globalAlpha = 1
      g.globalCompositeOperation = 'source-over'
    }
    // The faster she goes, the more the air is drawn out into lines.
    const rush = reduced ? 0 : s.pace - 1
    if (rush > 0.02) {
      g.fillStyle = '#d8f6ff'
      for (let i = 0; i < 22; i++) {
        const long = 120 + ((i * 71) % 5) * 60
        const lx = W - ((time * (1900 + ((i * 53) % 7) * 220) + i * 347) % (W + long * 2))
        g.globalAlpha = Math.min(1, rush) * (0.1 + 0.05 * (i % 4))
        g.fillRect(lx, 40 + ((i * 97) % 490), long * (0.5 + rush), 1 + (i % 3))
      }
      g.globalAlpha = 1
    }
    for (const o of s.items) thing(o, camera)

    const x = home,
      y = road - s.y
    g.fillStyle = 'rgba(4,2,16,.5)'
    if (s.deckAt(s.x) && !s.rail) {
      g.beginPath()
      g.ellipse(x, road + 6, 74 - Math.min(40, s.y * 0.2), 7, 0, 0, 7)
      g.fill()
    }
    const low = s.slide > 0 && s.ground
    const frame = s.hit > 8 && !s.solo ? 5 : low ? SLIDE_POSE : s.kick > 2 ? 4 : s.rail ? RAIL_POSE : s.ground ? (s.solo ? 1 : 0) : s.vy > 1.5 ? 2 : s.vy < -4 ? 3 : 0
    // Where the drawn lamps are when the bike goes up, comes down or rolls.
    const [hx, hy, tx, ty, dip] = frame === 2 ? [89, 132, -30, 66, -70] : frame === 3 ? [26, 55, -96, 115, 90] : low ? [70, 44, -84, 46, 20] : [86, 58, -88, 60, 0]
    g.save()
    g.globalCompositeOperation = 'lighter'
    const beam = g.createLinearGradient(x + hx, 0, x + hx + 346, 0)
    beam.addColorStop(0, 'rgba(255,226,160,.42)')
    beam.addColorStop(1, 'rgba(255,226,160,0)')
    g.fillStyle = beam
    g.beginPath()
    g.moveTo(x + hx - 2, y - hy)
    g.lineTo(x + hx + 346, y - hy - 60 + dip)
    g.lineTo(x + hx + 346, y - hy + 64 + dip)
    g.fill()
    g.restore()
    lamp(x + hx, y - hy, 46, 'rgba(255,240,200,.9)', 0.8)
    lamp(x + tx, y - ty, 60, 'rgba(255,50,50,.9)', 0.8)
    if (s.solo) lamp(x, y - 60, 240, 'rgba(255,70,200,.75)', 0.6 + 0.3 * pulse)
    tilt += ((s.ground ? 0 : -s.vy * 0.006) - tilt) * 0.24
    const ticks = Math.max(0.01, dt * 60)
    const way = s.x - seen
    seen = s.x
    bike.move(ticks, way / ticks / speed, way / 0.5, s.ground ? 0 : s.vy, reduced)
    if ((low || s.rail) && !reduced && !s.back) {
      const from = low ? s.x - 60 : s.x + (Math.random() < 0.5 ? -58 : 58)
      spray(from, s.y + 2, 3, Math.random() < 0.5 ? '#ffd76a' : '#ff9a3d', 7, 0.7)
    }
    if (!(s.safe && s.safe % 8 < 3)) {
      if (s.solo) {
        g.globalAlpha = 0.3
        for (let i = 1; i < 4; i++) bike.draw(g, frame, x - i * 26 * s.pace, y + 8, 0.5, { turn: tilt })
        g.globalAlpha = 1
      }
      bike.draw(g, frame, x, y + 8, 0.5, { turn: tilt, fire: !!s.solo })
    }
    for (let i = booms.length - 1; i >= 0; i--) {
      const b = booms[i]
      b.age += dt * 60
      const f = Math.floor(b.age / 5)
      if (f > 7) {
        booms.splice(i, 1)
        continue
      }
      lamp(b.x - camera, road - b.y, 190, 'rgba(255,150,50,.9)', Math.max(0, 1 - b.age / 24))
      art.boom.draw(g, f, b.x - camera, road - b.y, 0.95, { by: 'centre' })
    }
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]
      b.age += dt * 60
      if (b.age > b.life) {
        bits.splice(i, 1)
        continue
      }
      b.vy -= 0.7 * dt * 60
      b.x += b.vx * dt * 60
      b.y += b.vy * dt * 60
      g.globalAlpha = 1 - b.age / b.life
      g.fillStyle = b.color
      g.fillRect(b.x - camera, road - b.y, b.size, b.size)
    }
    g.globalAlpha = 1
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i]
      w.age += dt * 60
      const u = w.age / (w.good ? 22 : 30)
      if (u >= 1) {
        waves.splice(i, 1)
        continue
      }
      g.globalAlpha = 1 - u
      g.strokeStyle = w.color
      g.lineWidth = (w.exact ? 11 : 6) * (1 - u) + 1
      g.beginPath()
      if (w.good) g.arc(w.x - camera, road - w.y, 38 + 70 * u ** 0.6, 0, 7)
      else g.arc(w.x - camera, road - w.y + 90 * u * u, 38 * (1 - 0.3 * u), 0.4, 5.6)
      g.stroke()
      // A note flies up from every ring that was hit.
      if (w.good) words('♪', w.x - camera + 26 * Math.sin(u * 5), road - w.y - 60 - 110 * u, 40, w.color)
      if (w.exact) words(tr(ui.exact), w.x - camera, road - w.y + 8, 30 * big(), '#ffffff')
    }
    g.globalAlpha = 1
    rings(camera)
    if (s.combo > 3 && !s.back) {
      const beat = reduced ? 0 : pulse * 0.12
      words(`×${s.combo}`, Math.max(46, home - 128), road - 176 - Math.max(0, s.y * 0.3), 34 * (1 + beat), s.combo > 15 ? '#ffd76a' : '#f6eeff')
    }
    g.translate(0, -rise)
    // Railings and cables slide by right in front of the lens, below the road
    // and above the heads: nothing may ever hide the bike or what it meets.
    g.fillStyle = 'rgba(5,2,14,.92)'
    for (let i = Math.floor((camera * 1.7 - 700) / 1400); ; i++) {
      const fx = i * 1400 - camera * 1.7
      if (fx > W + 100) break
      g.beginPath()
      g.moveTo(fx, 740)
      g.lineTo(fx + 60, 692)
      g.lineTo(fx + 520, 684)
      g.lineTo(fx + 590, 740)
      g.fill()
      for (let p = 0; p < 6; p++) g.fillRect(fx + 90 + p * 80, 662, 7, 40)
      g.fillRect(fx + 84, 660, 420, 5)
    }
    g.strokeStyle = 'rgba(5,2,14,.92)'
    g.lineWidth = 7
    g.beginPath()
    for (let i = Math.floor((camera * 1.5 - 900) / 900); ; i++) {
      const fx = i * 900 - camera * 1.5
      if (fx > W + 100) break
      g.moveTo(fx, -10)
      g.quadraticCurveTo(fx + 450, 66 + (i % 3) * 14, fx + 900, -10)
    }
    g.stroke()
    // Without music the picture loses its colour.
    const quiet = Math.max(0, 1 - s.volume / 55)
    if (quiet > 0.01) {
      g.globalCompositeOperation = 'saturation'
      g.fillStyle = `rgba(128,128,128,${quiet})`
      g.fillRect(-20, -20, W + 40, 760)
      g.globalCompositeOperation = 'source-over'
      g.fillStyle = `rgba(206,238,248,${quiet * 0.14})`
      g.fillRect(-20, -20, W + 40, 760)
    }
    banner.age += dt
    if (banner.age < 3.2) {
      const show = Math.min(1, banner.age * 5, (3.2 - banner.age) * 3)
      g.save()
      g.translate(W / 2 + (1 - Math.min(1, banner.age * 5)) * 160, glass.matches ? 300 : 214)
      g.transform(1, 0, -0.14, 1, 0, 0)
      g.globalAlpha = show
      if (banner.small) words(banner.small, 0, -50, 30, banner.gold ? '#ffd76a' : '#cdeffd')
      words(banner.big, 0, 0, 62, '#ffffff')
      g.restore()
      g.globalAlpha = 1
    }
    if (s.back) rewinding(W)
  }
  // The picture of a tape that runs back: torn lines and two arrows.
  function rewinding(W: number) {
    const u = 1 - s.back / s.way
    const power = Math.min(1, u * 8, (1 - u) * 6)
    g.fillStyle = `rgba(24,60,120,${0.3 * power})`
    g.fillRect(-20, -20, W + 40, 760)
    const k = canvas.height / 720
    if (!reduced)
      for (let i = 0; i < 7; i++) {
        const y = (i * 131 + time * 1900 * (1 + (i % 3) * 0.4)) % 720,
          h = 10 + ((i * 17) % 30)
        const shift = Math.sin(time * 60 + i * 2) * 46 * power
        g.drawImage(canvas, 0, y * k, canvas.width, h * k, shift, y, W, h)
        g.fillStyle = `rgba(235,245,255,${0.34 * power})`
        g.fillRect(-20, y, W + 40, 2 + (i % 3))
      }
    g.globalAlpha = power
    g.fillStyle = '#eaf6ff'
    for (let i = 0; i < 2; i++) {
      const x = W / 2 - 56 + i * 58
      g.beginPath()
      g.moveTo(x + 50, 236)
      g.lineTo(x, 270)
      g.lineTo(x + 50, 304)
      g.fill()
    }
    g.globalAlpha = 1
  }

  async function pause() {
    if (paused || over || leave || s.result) return
    paused = true
    playing(false)
    sound.suspend()
    const answer = await choose(
      [
        { label: tr(ui.carry), value: 'go' },
        { label: tr(ui.again), value: 'again' },
        { label: tr(ui.menu), value: 'menu' },
      ],
      { kind: 'panel', title: tr(ui.paused), cancel: 'go', pad: true }
    )
    sound.resume()
    paused = false
    playing(true, true)
    if (answer !== 'go') leave = answer as 'again' | 'menu'
  }
  // What the instruments show has the same shape as on the highway.
  const from = options.until === undefined ? 0 : starts[options.from ?? 0]
  const until = options.until === undefined ? finish : starts[options.until + 1]
  const gauge = { heroes: [Object.assign(Object.create(null), { id: 0, down: 0 })], boss: undefined, leg: { goal: 'chase', length: until - from }, lead: 0 } as unknown as Ride

  sound.hush(0.2)
  // The radio talks on top of the beat, not instead of it.
  sound.under = 0.78
  // Without the song, or before it has loaded, the level starts anyway.
  await Promise.race([sound.prepare('under'), wait(6)])
  // The song starts a moment before the bike, to the ear both start together.
  const START = 0.35
  void sound.wind('under', s.songBeat, START)
  debt = -START * 60
  void fade(0, 0.4)
  sound.air(airs[places[s.stage]])
  announce(s.stage)
  options.onStage?.(s.stage)
  teach(s.stage)
  // How many ticks more or less this picture needs to stay with the song.
  function follow(dt: number) {
    const heard = sound.song === 'under' && pace() === 1 && debt >= 0 ? sound.beat : undefined
    if (heard === undefined || winding) return 0
    let drift = heard - s.songBeat
    // Before a jump the song is somewhere else, but on the same beat.
    if (sound.leaping || s.songBeat < 0) drift -= Math.round(drift)
    // After a hiccup of the browser the song comes back to her, not she to it.
    // On a device that is always too slow it must not stutter all the time.
    if (Math.abs(drift) > 0.22 && time - wound > 2) {
      winding = true
      wound = time
      void sound.wind('under', s.songBeat + (0.1 * BPM) / 60, 0.1).finally(() => (winding = false))
      return 0
    }
    return Math.max(-0.1, Math.min(0.1, drift * 1.6)) * dt * 60
  }
  playing(true, true)
  const onKey = (e: KeyboardEvent) => e.code === 'Escape' && void pause()
  window.addEventListener('keydown', onKey)
  const stay = away(() => void pause())
  pauser(() => void pause())
  await new Promise<void>((done) => {
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.1, (now - (before || now)) / 1000)
      before = now
      if (paused) return
      // Whoever leaves has left: nothing more can be won or lost.
      if (!over && leave) return done()
      time += dt
      if (over) return draw(dt)
      debt = Math.min(6 * pace(), debt + dt * 60 * pace())
      debt += follow(dt)
      while (debt >= 1) {
        debt--
        const [keys] = readKeys(1)
        // Start on a gamepad opens the pause menu from in there.
        if (paused) return
        fall = s.vy
        // Up jumps as well, whoever looks for it there.
        s.tick(keys & U ? keys | B : keys)
        react(s.drain())
      }
      write()
      shake *= 0.03 ** dt
      sound.loudness(s.volume, !!s.solo, !!s.back)
      sound.motor(s.ground ? 0.8 : 1.15, !!s.solo)
      document.querySelector('#touch .solo')?.classList.toggle('ready', s.drive >= 100)
      draw(dt)
      Object.assign(gauge.heroes[0], { volume: s.volume, drive: s.drive, solo: s.solo, gas: 100, choke: 0, s: s.clock, down: 0 })
      ;(gauge as { lead: number }).lead = Math.max(0, s.beat - from)
      flat.draw(gauge, [[]], dt)
      if (s.result) done()
    }
    raf = requestAnimationFrame(loop)
    // For the browser tests: how far the song and the ride are apart, in beats.
    Object.assign(window, { side: s, drift: () => (sound.beat ?? NaN) - s.songBeat })
  })
  over = true
  pulse('ride', {
    leg: 'under', level: options.level, players: 1, end: s.result ?? (leave === 'again' ? 'again' : 'quit'), at: s.stage + 1,
    seconds: s.clock / 60, hurts: s.slips, perfects: s.exacts,
  }) // prettier-ignore
  hint('')
  sound.hold()
  sound.under = 0.5
  remember(s.shift)
  cueGlass(0, 0)
  playing(false)
  pauser()
  window.removeEventListener('keydown', onKey)
  stay()
  sound.motor(0, false, false)
  silence()
  await fade(1, s.result === 'lost' ? 1.2 : 0.6, s.result === 'lost' ? '#cfe6ee' : '#05020d')
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', size)
  canvas.remove()
  flat.dispose()
  Object.assign(window, { side: undefined, drift: undefined })
  root.classList.remove('riding')
  if (leave === 'menu') throw new Quit()
  return { side: s, again: leave === 'again' }
}
