import { BPM, beatTicks, Brawl, guards, room, SHIFT, TELL, windows, type BrawlEvent, type Foe, type Mark } from './brawl'
import { cueGlass, pace, playing, readKeys } from './controls'
import { picture } from './faces'
import { hands, remember } from './hands'
import { pulse } from './pulse'
import type { Ride } from './ride'
import { Quit, silenced } from './ride-scene'
import { RideHud } from './ride-hud'
import { A, B, L, R } from './road/types'
import { bestRoom, keepRoom } from './save'
import { away, choose, fade, hint, keys as named, pauser, reduced, root, stage, tr, wait } from './shell'
import { songs, sound } from './sound'
import { Sprite } from './sprites'
import { ui } from './text'

// Draws the fight in the cloakroom, see brawl.ts for its rules. World units are
// pixels of a picture 720 high; the picture is as wide as the room.
const font = `'Avenir Next Condensed','Roboto Condensed','Arial Narrow','Helvetica Neue',Arial,sans-serif`
const orange = '#ffb648',
  cyan = '#58f0ff',
  pink = '#ff5ac8'
// Beats in the song before it begins again.
const ROUND = songs.brawl.tape * 4
// A new try starts right before one of these places, where the song is full.
const DOORS = [12, 44, 76, 140, 172]
const floor = (z: number) => 632 + z * 42
const near = (z: number) => 1 + z * 0.06
// The camera stands close, so the fighters are large even on a phone.
const ZOOM = 1.24

type Bit = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; color: string; turn?: number }
type Wave = { x: number; y: number; age: number; color: string; exact: boolean; flat?: boolean; size?: number }
type Word = { x: number; y: number; text: string; age: number; life: number; size: number; color: string }

// What comes after a try. The menu is a Quit, as everywhere.
type Next = '' | 'again' | 'harder' | 'menu'

export interface BrawlOptions {
  level: 0 | 1 | 2
  onLevel?: (l: 0 | 1 | 2) => void
}

// The room, as often as she likes, until the player wants the menu.
export async function brawlRoom(options: BrawlOptions): Promise<never> {
  let past: Brawl | undefined
  const told = new Set<string>()
  try {
    for (;;) {
      const { fight, next } = await attempt(options, told, past)
      past = undefined
      if (fight.result === 'lost') {
        await silenced(options, tr(ui.silentBrawl))
        // She goes on where she fell, not at the door.
        past = fight
      } else if (next === 'harder') {
        options.level = Math.min(2, options.level + 1) as 0 | 1 | 2
        options.onLevel?.(options.level)
      }
    }
  } finally {
    sound.forget('brawl')
  }
}

async function attempt(options: BrawlOptions, told: Set<string>, past?: Brawl): Promise<{ fight: Brawl; next: Next }> {
  const wave = past?.wave ?? 0
  const s = new Brawl({ level: options.level, shift: hands(), past, wave, beat: wave ? DOORS[wave] : 0 })
  void fade(1, 0.25)
  void sound.prepare('brawl')
  const canvas = document.createElement('canvas')
  const g = canvas.getContext('2d')!
  const art = {
    vega: new Sprite('brawl-vega'),
    moves: new Sprite('brawl-moves'),
    guard: new Sprite('brawl-guard'),
    falls: new Sprite('brawl-falls'),
    coats: new Sprite('brawl-coats'),
  }
  const [back] = await Promise.all([picture('bg-cloakroom'), ...Object.values(art).map((a) => a.ready)])
  stage.append(canvas)
  root.classList.add('riding', 'fight')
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
  const waves: Wave[] = []
  const texts: Word[] = []
  // The bass line she has played: one entry per beat of this try.
  const line = new Map<number, Mark>()
  // Where every figure was a moment ago, for the smear behind a leap.
  const trail: { x: number; y: number; draw: (x: number, y: number) => void; age: number }[] = []
  // When a figure was last hit, for the jolt.
  const jolt = new Map<number, number>()
  let banner = { small: '', big: '', age: 99 }
  let shake = 0,
    punch = 0,
    thump = 0,
    time = 0,
    raf = 0,
    before = 0,
    debt = 0,
    winding = false,
    wound = 0,
    paused = false,
    leave = '' as '' | 'menu' | 'again',
    over = false,
    camera = NaN,
    cheer = -1,
    strays = 0
  const pan = (x: number) => Math.max(-0.7, Math.min(0.7, (x - s.hero.x) / 520))
  const spray = (x: number, y: number, n: number, color: string, power: number) => {
    for (let i = 0; i < (reduced ? n / 3 : n); i++) {
      const a = Math.random() * 6.28
      const v = (0.3 + Math.random() * 0.7) * power
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + power * 0.4, age: 0, life: 14 + Math.random() * 18, size: 2 + Math.random() * 4, color })
    }
  }
  const slipper = (x: number, y: number, dir: number) =>
    bits.push({ x, y, vx: dir * (3 + Math.random() * 6), vy: 9 + Math.random() * 6, age: 0, life: 62, size: 0.13, color: '', turn: Math.random() * 6 })
  const teach = (id: string, text: string, seconds = 6) => {
    if (told.has(id)) return
    told.add(id)
    hint(text, seconds)
  }
  // Somebody in the room is always worried about the noise.
  function hush(but?: Foe) {
    const calm = s.foes.filter((f) => f !== but && (f.mood === 'idle' || f.mood === 'come'))
    const f = calm[Math.floor(Math.random() * calm.length)]
    if (f) texts.push({ x: f.x, y: floor(f.z) - 292, text: tr(ui.brawlHush), age: 0, life: 1.1, size: 30, color: '#f3e6cf' })
  }

  function react(events: BrawlEvent[]) {
    for (const e of events) {
      const side = pan(e.x)
      const hand = { x: s.hero.x + s.hero.face * 74, y: floor(s.hero.z) - 165 }
      if (e.off !== undefined && Math.abs(e.off) < 13) measure(e.off + s.shift)
      if (e.type === 'swing' || e.type === 'air' || e.type === 'dodge' || e.type === 'chord') {
        const half = e.n === 0 && e.type === 'swing'
        const beat = Math.floor(s.beat + e.ahead + 0.01)
        sound.bass(e.ahead, half ? 0.5 : 1)
        if (!half) line.set(beat, s.marks.get(beat) ?? 'hit')
        thumps.push(s.beat + e.ahead)
      }
      if (e.type === 'swing') {
        const kind = e.n!
        sound.hit('swish', side, 0.8)
        sound.hit('thump', side, kind === 0 ? 0.6 : kind >= 4 ? 1.25 : 0.9, e.ahead)
        if (kind >= 3) sound.hit('punch', side, 0.8, e.ahead)
        const f = e.foe!
        if (kind) waves.push({ x: f.x, y: floor(f.z) - 150, age: 0, color: orange, exact: !!e.exact })
      } else if (e.type === 'air') {
        sound.hit('swish', 0, 1, e.ahead)
        waves.push({ ...hand, age: 0, color: orange, exact: false, size: 0.6 })
      } else if (e.type === 'land') {
        const dir = -e.foe!.face
        const at = { x: e.x + dir * -26, y: floor(e.z) - 172 + (e.n === 3 ? -34 : 0) }
        jolt.set(e.foe!.id, time)
        spray(at.x, at.y, e.n! >= 3 ? 20 : 11, e.exact ? '#ffffff' : '#ffd27a', e.n! >= 3 ? 11 : 7)
        if (Math.random() < 0.45 || e.n! >= 4) slipper(e.x, floor(e.z) - 60, dir)
        shake = Math.max(shake, e.n! >= 4 ? 0.7 : 0.28)
      } else if (e.type === 'throw') {
        sound.hit('punch', side, 1, 0)
        punch = 1
        teach('throw', tr(ui.brawlThrow), 5)
      } else if (e.type === 'fall') {
        sound.hit('tumble', side, 0.9, 0)
        spray(e.x, floor(e.z) - 6, 8, '#d9c1a0', 5)
        waves.push({ x: e.x, y: floor(e.z), age: 0, color: '#ffcf9a', exact: false, flat: true })
        shake = Math.max(shake, 0.4)
        if (Math.random() < 0.4) hush(e.foe)
      } else if (e.type === 'crash') {
        const prop = s.props.find((p) => p.x === e.x)
        sound.hit(prop?.kind === 'table' ? 'table' : 'rack', side, 1)
        if (prop?.kind === 'table') sound.hit('bell', side, 1, 'next')
        shake = 1
        for (let i = 0; i < 4; i++) slipper(e.x, floor(-1) - 130, i % 2 ? 1 : -1)
        hush(e.foe)
      } else if (e.type === 'bowl') {
        sound.hit('thump', side, 1)
        jolt.set(e.foe!.id, time)
        spray(e.x, floor(e.z) - 150, 14, '#ffd27a', 9)
        texts.push({ x: e.x, y: floor(e.z) - 300, text: `×${e.n! + 1}`, age: 0, life: 0.9, size: 44, color: '#ffd76a' })
      } else if (e.type === 'tell') {
        sound.hit('tell', side, TELL, 0)
        teach('dodge', tr(ui.brawlDodge), 5)
      } else if (e.type === 'dodge') {
        sound.hit('slap', side, Math.round(s.beat), e.ahead)
        sound.hit('dodge', side, 0.7)
        waves.push({ x: s.hero.x, y: floor(s.hero.z) - 150, age: 0, color: cyan, exact: !!e.exact })
        if (e.exact) sound.hit('perfect', side, 0.7, e.ahead)
      } else if (e.type === 'step') sound.hit('dodge', 0, 0.6)
      else if (e.type === 'blow') sound.hit('swish', side, 1.2)
      else if (e.type === 'hurt') {
        sound.hit('hurt', side)
        line.set(Math.round(s.beat), 'hurt')
        shake = 1
        flat.flash(0)
        spray(s.hero.x, floor(s.hero.z) - 150, 16, '#ff6a8a', 9)
      } else if (e.type === 'slip') {
        sound.hit('squeak', 0)
        strays++
        const x = (s.hero.x - camera) / (canvas.width / (canvas.height / 720) / ZOOM)
        flat.pop({ x, y: 0.32 }, tr((e.off ?? 0) < 0 ? ui.early : ui.late), '#d9cfee')
        if (strays === 3) teach('rhythm', tr(ui.brawlRhythm), 6)
      } else if (e.type === 'full') {
        sound.hit('full', 0, 1, 'next')
        teach('solo', tr(ui.soloHint), 5)
      } else if (e.type === 'solo') {
        sound.hit('solo', 0, 1, 'next')
        flat.blink(reduced ? 0 : 0.35)
        hint('')
      } else if (e.type === 'chord') {
        sound.hit('chord', 0, e.n!, e.ahead)
        waves.push({ x: s.hero.x, y: floor(s.hero.z), age: 0, color: pink, exact: false, flat: true, size: 5 })
        shake = Math.max(shake, 0.5)
      } else if (e.type === 'soloEnd') sound.hit('soloEnd', 0, 1, 'next')
      else if (e.type === 'wave') {
        // Somebody rings for the next ones, with one finger.
        sound.hit('bell', 0.3, 1, 0)
        banner = { small: `${e.n! + 1}/${ui.brawlWaves.length}`, big: tr(ui.brawlWaves[e.n!]), age: 0 }
        if (!e.n) teach('hit', tr(ui.brawlHit), 7)
        if (e.n === 1) teach('side', tr(ui.brawlSide), 6)
      } else if (e.type === 'clear') sound.hit('mark', 0, 1, 'next')
      else if (e.type === 'lost') sound.hit('down')
      else if (e.type === 'won') {
        sound.hit('clean', 0, 1, 'next')
        // Now the bass belongs to her.
        sound.bass(0, ROUND)
      }
    }
  }
  const glass = window.matchMedia('(pointer: coarse)')
  // Beats on which the bass sounds, for everything in the room that shakes.
  const thumps: number[] = []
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

  // --- the picture --------------------------------------------------------------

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
  function lamp(x: number, y: number, r: number, color: string, gain: number, flatness = 1) {
    g.save()
    g.globalCompositeOperation = 'lighter'
    g.translate(x, y)
    g.scale(1, flatness)
    const l = g.createRadialGradient(0, 0, 0, 0, 0, r)
    l.addColorStop(0, color)
    l.addColorStop(1, 'rgba(0,0,0,0)')
    g.globalAlpha = gain
    g.fillStyle = l
    g.fillRect(-r, -r, r * 2, r * 2)
    g.restore()
  }
  const shadow = (x: number, y: number, w: number, dark = 0.5) => {
    g.fillStyle = `rgba(4,2,16,${dark})`
    g.beginPath()
    g.ellipse(x, y + 2, w, w * 0.13, 0, 0, 7)
    g.fill()
  }
  // Letters grow on a phone, where everything is small.
  const big = () => Math.max(1, Math.min(1.5, 620 / innerHeight))

  function backdrop(W: number, beat: number) {
    g.drawImage(back, -camera, 0, room.width, 720)
    // The lamps nod to the drums, the neon and the loudspeaker to her bass.
    for (const x of [567, 945, 1324]) lamp(x - camera, 176, 210 + 30 * beat, 'rgba(255,170,70,.55)', 0.3 + 0.35 * beat)
    lamp(181 - camera, 112, 130, 'rgba(255,170,70,.6)', 0.3 + 0.3 * beat)
    lamp(2022 - camera, 120, 190, 'rgba(60,240,255,.5)', 0.3 + 0.3 * beat)
    g.save()
    g.globalCompositeOperation = 'lighter'
    g.globalAlpha = 0.1 + 0.62 * thump
    g.fillStyle = '#ff48d0'
    g.fillRect(272 - camera, 14, 1384, 26)
    g.restore()
    lamp(W / 2, 150, W * 0.62, 'rgba(255,60,200,.5)', 0.08 + 0.42 * thump, 0.4)
    // Under its cloth the loudspeaker works.
    const r = 34 + 12 * thump
    g.lineWidth = 3
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = thump * (0.9 - i * 0.28)
      g.strokeStyle = i ? pink : '#fff'
      g.beginPath()
      g.arc(1652 - camera, 110, r + i * 24 * (1.2 - thump), 0, 7)
      g.stroke()
    }
    g.globalAlpha = 1
  }

  function props(beat: number) {
    for (const p of s.props) {
      const x = p.x - camera
      const y = floor(-1) - 4
      const down = p.broken !== undefined
      // First everything flies, then it lies there in a heap.
      const u = down ? Math.min(1, (s.beat - p.broken!) / 1.2) : 0
      const up = down ? 1.12 - 0.56 * u * u : 1 - 0.012 * beat
      shadow(x, y, p.kind === 'table' ? 60 : 130, 0.45)
      if (p.kind === 'coats') art.coats.draw(g, down ? 1 : 0, x, y, 0.64, { up, turn: down ? 0 : Math.sin(s.beat * Math.PI) * 0.006 })
      else art.coats.draw(g, down ? 5 : 4, x, y, 0.42, { up })
    }
  }

  // Everybody stands on the beat: down with the drum, up between two of them.
  function guard(f: Foe, beat: number) {
    const x = f.x - camera,
      y = floor(f.z)
    const flip = f.face === 1
    const k = near(f.z)
    const hit = Math.max(0, 1 - (time - (jolt.get(f.id) ?? -9)) / 0.16)
    const dx = -f.face * 10 * hit
    const age = s.beat - f.since
    if (f.mood === 'gone') {
      // It is nap time after all.
      const u = Math.min(1, age / 4)
      const late = s.out - (order.get(f.id) ?? 0)
      if (late > 7) return
      g.globalAlpha = 1 - 0.3 * u
      const yy = y + (floor(-0.86) - y) * u
      shadow(x, yy, 120, 0.4)
      art.falls.draw(g, 1, x, yy, 0.62 - 0.06 * u, { flip })
      g.globalAlpha = 1
      if (late > 3 || age < 1) return
      for (let i = 0; i < 3; i++) {
        const v = (s.beat / 4 + i / 3 + f.id * 0.37) % 1
        g.globalAlpha = Math.sin(v * Math.PI) * 0.85
        words('z', x - f.face * -96 + Math.sin(v * 5 + f.id) * 9, yy - 46 - v * 74, 16 + v * 16, '#cfe4ff')
      }
      g.globalAlpha = 1
      return
    }
    if (f.mood === 'flung') {
      const u = Math.max(0, Math.min(1, age / Math.max(0.1, f.until - f.since)))
      const lift = Math.sin(u * Math.PI) * f.high
      const way = f.to > f.from ? 1 : -1
      shadow(x, y, 90 - lift * 0.2, 0.4)
      const draw = (px: number, py: number) => art.falls.draw(g, 0, px, py, 0.66 * k, { by: 'centre', flip: way < 0, turn: way * (f.thrown ? u * 5.2 : u * 0.5) })
      if (!reduced && f.thrown) trail.push({ x: f.x, y: y - 100 - lift, draw, age: 0 })
      return draw(x, y - 90 - lift)
    }
    if (f.mood === 'down') {
      shadow(x, y, 130)
      // On the last beat he already struggles up again.
      const u = Math.max(0, s.beat - f.until + 0.7)
      if (u > 0.35) return art.falls.draw(g, 2, x, y, 0.6 * k, { flip })
      return art.falls.draw(g, 1, x, y, 0.62 * k, { flip })
    }
    shadow(x, y, 76)
    const up = 1 - 0.024 * beat - 0.05 * hit
    if (f.mood === 'tell') {
      const left = (f.due ?? s.beat) - s.beat
      const strain = Math.max(0, 1 - left / TELL)
      const tremble = reduced ? 0 : Math.sin(time * 70) * 2.4 * strain
      lamp(x, y - 160, 150, 'rgba(80,235,255,.55)', 0.2 + 0.6 * strain)
      return art.guard.draw(g, 2, x + dx + tremble - f.face * 12 * strain, y, 0.68 * k, { flip, up: 1 - 0.05 * strain })
    }
    if (f.mood === 'blow') return art.guard.draw(g, age < 0.55 ? 3 : 1, x + dx + f.face * Math.max(0, 26 - age * 50), y, 0.68 * k, { flip })
    if (f.mood === 'dizzy') {
      art.guard.draw(g, 5, x + dx + Math.sin(s.beat * Math.PI) * 7, y, 0.7 * k, { flip, turn: Math.sin(s.beat * Math.PI) * 0.05 })
      for (let i = 0; i < 3; i++) {
        const a = time * 5 + (i * Math.PI * 2) / 3
        words('♪', x + Math.cos(a) * 52, y - 262 + Math.sin(a) * 13, 24, '#ffe27a')
      }
      return
    }
    // He reels, and before the next beat he has his fists up again.
    if (f.mood === 'hurt' && f.until - s.beat > 0.38) {
      const face = (f.id + Math.floor(f.since)) % 2
      return face ? art.guard.draw(g, 4, x + dx, y, 0.62 * k, { flip, up }) : art.falls.draw(g, 2, x + dx, y, 0.74 * k, { flip, up })
    }
    const walks = Math.abs(f.x - (last.get(f.id) ?? f.x)) > 0.9
    if (walks) return art.falls.draw(g, Math.floor(s.beat * 2) % 2 ? 4 : 3, x + dx, y, 0.62 * k, { flip })
    // Now and then one of them remembers the rules of the house.
    if ((Math.floor(s.beat / 2) + f.id * 3) % 11 === 0) return art.falls.draw(g, 5, x + dx, y, 0.62 * k, { flip, up })
    art.guard.draw(g, 0, x + dx, y, 0.68 * k, { flip, up })
  }

  function vega(beat: number) {
    const { hero } = s
    const x = hero.x - camera,
      y = floor(hero.z)
    const k = near(hero.z)
    const age = s.beat - hero.since
    const flip = hero.face === -1
    const look = { flip, up: 1 }
    let sheet = art.vega,
      frame = beat > 0.4 ? 1 : 0,
      scale = 0.56,
      lift = 0
    if (hero.act === 'run') [sheet, frame, lift] = [art.moves, Math.floor(time * 7.5) % 2 ? 1 : 2, Math.floor(time * 7.5) % 2 ? 12 : 0]
    else if (hero.act === 'hit') {
      const { dash } = hero
      const flying = dash && dash.end - s.beat > 0.07 && Math.abs(dash.to - dash.from) > 40
      if (flying) [sheet, frame, lift] = [art.moves, 1, 14]
      else frame = [age % 1 < 0.2 ? 3 : 2, 2, 3, 4, 5][hero.kind] ?? 2
    } else if (hero.act === 'dodge') [sheet, frame] = [art.moves, 0]
    else if (hero.act === 'hurt') [sheet, frame] = [art.moves, 3]
    else if (hero.act === 'slip') {
      ;[sheet, frame] = [art.moves, 3]
      Object.assign(look, { turn: hero.face * -0.16 * Math.sin(Math.min(1, age / 0.7) * Math.PI) })
    } else if (hero.act === 'chord' || hero.act === 'win') [sheet, frame] = [art.moves, 5]
    else if (hero.act === 'lost') [sheet, frame] = [art.moves, 4]
    if (hero.act !== 'hit') look.up = 1 - 0.022 * beat
    else if (!lift) {
      // The pose snaps in a little too large and settles.
      const pop = Math.max(0, 1 - Math.max(0, s.beat - Math.max(hero.since, hero.dash?.end ?? 0)) / 0.2)
      scale *= 1 + 0.05 * pop
    }
    shadow(x, y, 84 - lift)
    if (hero.solo >= 0) lamp(x, y - 140, 260, 'rgba(255,70,200,.75)', 0.5 + 0.4 * beat)
    const draw = (px: number, py: number) => sheet.draw(g, frame, px, py, scale * k, look)
    if (hero.dash && !reduced) trail.push({ x: hero.x, y: y - lift, draw, age: 0 })
    draw(x, y - lift)
  }

  // A ring closes until it is time to press. Its letter says which button.
  function ring(x: number, y: number, k: number, button: 'A' | 'B', color: string, gain: number, hot: boolean) {
    const r = 40
    g.globalAlpha = gain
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
    if (k > 0 && k < 1.7) {
      const out = r * (1 + 1.9 * k)
      g.globalAlpha = gain * Math.min(1, (1.7 - k) * 2.5)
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
    const b = 21 * big() * (hot ? 1.2 : 1)
    const top = y - r - b * 0.7
    g.globalAlpha = Math.min(1, gain * 1.3)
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
    g.fillText(named(`{${button}}`), x, top + b * 0.08)
    g.globalAlpha = 1
  }
  function rings(keys: number) {
    if (s.result) return cueGlass(0, 0)
    const at = s.beat - s.shift / beatTicks
    // The beat that waits for an answer: this one until its window has closed.
    let next = Math.round(at)
    if (s.marks.has(next) || (at - next) * beatTicks > windows.hit[s.level]) next++
    const left = next - at
    const hot = Math.abs(left) * beatTicks <= windows.hit[s.level]
    const solo = s.hero.solo >= next
    for (const f of s.foes) {
      if (f.mood !== 'tell' || f.due === undefined || s.marks.has(f.due) || solo) continue
      const k = f.due - at
      ring(f.x - camera, floor(f.z) - 150, k, 'B', cyan, Math.min(1, (TELL - k) * 3 + 0.4), hot && f.due === next)
    }
    const blow = !solo && s.striker(next)
    const dir = (keys & R ? 1 : 0) - (keys & L ? 1 : 0)
    if (solo) ring(s.hero.x - camera, floor(s.hero.z) - 150, left, 'A', pink, 1, hot)
    else if (!blow && s.fighting) {
      const f = s.prey(dir)
      if (f) ring(f.x - camera, floor(f.z) - 150, left, 'A', orange, 0.5 + 0.5 * Math.max(0, 1 - left * 1.4), hot)
    }
    cueGlass(blow ? B : A, s.fighting ? Math.max(0, 1 - Math.max(0, left) / 0.8) : 0)
  }

  // The bass line as she plays it: a lit block for every beat with a bass, an
  // empty place for every hole.
  function tape(W: number) {
    const step = 27
    // Beside the gauges, on glass between the stick and the buttons.
    const x0 = glass.matches ? W / 2 - 176 : Math.max(W / 2 - 176, 500)
    const cx = x0 + step * 9.4,
      y = 694
    words(tr(ui.bass), x0 - 10, y + 1, 21, thump > 0.3 ? '#fff' : orange, 'right')
    g.save()
    g.fillStyle = 'rgba(9,3,24,.72)'
    g.beginPath()
    g.roundRect(x0, y - 20, step * 13, 40, 8)
    g.fill()
    g.clip()
    const now = s.beat
    for (let b = Math.floor(now) - 10; b < now + 4; b++) {
      if (b < 0) continue
      const x = cx + (b - now) * step
      const mark = line.get(b)
      const lit = mark && mark !== 'hurt'
      const high = !mark ? 5 : mark === 'hurt' ? 7 : ['exact', 'close', 'chord'].includes(mark) ? 27 : 20
      g.fillStyle = !mark
        ? b > now && s.striker(b) ? cyan : 'rgba(210,190,255,.4)'
        : mark === 'hurt' ? '#ff4f6e' : mark === 'dodge' || mark === 'close' ? cyan : mark === 'chord' ? pink : orange // prettier-ignore
      if (lit) g.fillRect(x, y - high / 2, step - 4, high)
      else g.fillRect(x + 8, y - high / 2, 7, high)
    }
    g.fillStyle = '#fff'
    g.fillRect(cx - 1.5, y - 20, 3, 40)
    g.restore()
    if (s.flow > 3) words(`×${s.flow}`, x0 + step * 13 + 12, y + 1, 26 * (1 + 0.14 * thump), s.flow >= 16 ? '#ffd76a' : '#f6eeff', 'left')
  }

  const last = new Map<number, number>()
  const order = new Map<number, number>()
  function draw(dt: number, keys: number) {
    const k = canvas.height / 720
    const full = canvas.width / k
    // A throw pulls the camera in for a moment.
    punch *= 0.02 ** dt
    const zoom = ZOOM * (1 + (reduced ? 0 : 0.05 * punch))
    const W = full / zoom
    const beat = (1 - (s.beat - Math.floor(s.beat))) ** 2
    while (thumps.length && thumps[0] <= s.beat) {
      thumps.shift()
      thump = 1
    }
    if (s.result === 'won') thump = Math.max(thump, beat)
    thump *= 0.02 ** dt
    // She looks a little ahead, and nobody ever sees behind the walls.
    const goal = Math.max(0, Math.min(room.width - W, s.hero.x - W / 2 + s.hero.face * 50))
    const aim = W > room.width ? (room.width - W) / 2 : goal
    camera = Number.isNaN(camera) ? aim : camera + (aim - camera) * (1 - 0.012 ** dt)
    const kick = reduced ? 0 : shake * 10
    const z = k * zoom
    // The floor stays where it is, the ceiling goes.
    g.setTransform(z, 0, 0, z, (Math.random() - 0.5) * kick * k, canvas.height - 720 * z + ((Math.random() - 0.5) * kick + (reduced ? 0 : thump * 3)) * k)
    backdrop(W, beat)
    for (const f of s.foes) if (f.mood === 'gone' && !order.has(f.id)) order.set(f.id, s.out)
    for (const f of s.foes) if (f.mood === 'gone') guard(f, beat)
    props(beat)
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i]
      if (!w.flat) continue
      const u = (w.age += dt * 60) / 26
      if (u >= 1) {
        waves.splice(i, 1)
        continue
      }
      g.globalAlpha = (1 - u) * 0.9
      g.strokeStyle = w.color
      g.lineWidth = 7 * (1 - u) + 1
      g.beginPath()
      const r = (60 + 150 * u ** 0.6) * (w.size ?? 1)
      g.ellipse(w.x - camera, w.y, r, r * 0.16, 0, 0, 7)
      g.stroke()
    }
    g.globalAlpha = 1
    for (let i = trail.length - 1; i >= 0; i--) {
      const t = trail[i]
      t.age += dt
      if (t.age > 0.13) {
        trail.splice(i, 1)
        continue
      }
      g.globalAlpha = 0.2 * (1 - t.age / 0.13)
      t.draw(t.x - camera, t.y)
    }
    g.globalAlpha = 1
    const cast = [...s.foes.filter((f) => f.mood !== 'gone').map((f) => ({ z: f.z, draw: () => guard(f, beat) })), { z: s.hero.z + 0.05, draw: () => vega(beat) }]
    for (const c of cast.sort((a, b) => a.z - b.z)) c.draw()
    for (const f of s.foes) last.set(f.id, f.x)
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]
      b.age += dt * 60
      if (b.age > b.life) {
        bits.splice(i, 1)
        continue
      }
      b.vy -= 0.6 * dt * 60
      b.x += b.vx * dt * 60
      b.y -= b.vy * dt * 60
      g.globalAlpha = Math.min(1, (1 - b.age / b.life) * 2)
      if (b.turn !== undefined) art.coats.draw(g, 3, b.x - camera, b.y, b.size, { by: 'centre', turn: b.turn + b.age * 0.2 })
      else {
        g.fillStyle = b.color
        g.fillRect(b.x - camera, b.y, b.size, b.size)
      }
    }
    g.globalAlpha = 1
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i]
      if (w.flat) continue
      const u = (w.age += dt * 60) / 22
      if (u >= 1) {
        waves.splice(i, 1)
        continue
      }
      g.globalAlpha = 1 - u
      g.strokeStyle = w.color
      g.lineWidth = (w.exact ? 12 : 6) * (1 - u) + 1
      g.beginPath()
      g.arc(w.x - camera, w.y, (40 + 80 * u ** 0.6) * (w.size ?? 1), 0, 7)
      g.stroke()
      if (w.exact) words(tr(ui.exact), w.x - camera, w.y - 70 - 40 * u, 28 * big(), '#ffffff')
    }
    g.globalAlpha = 1
    for (let i = texts.length - 1; i >= 0; i--) {
      const t = texts[i]
      t.age += dt
      if (t.age > t.life) {
        texts.splice(i, 1)
        continue
      }
      g.globalAlpha = Math.min(1, (t.life - t.age) * 4)
      words(t.text, t.x - camera, t.y - 16 * t.age, t.size * Math.min(1, 0.6 + t.age * 5), t.color)
    }
    g.globalAlpha = 1
    // From here on it is glass before the lens, not the room.
    g.setTransform(k, 0, 0, k, 0, 0)
    // Without music the picture loses its colour.
    const quiet = Math.max(0, 1 - s.hero.volume / 55)
    if (quiet > 0.01) {
      g.globalCompositeOperation = 'saturation'
      g.fillStyle = `rgba(128,128,128,${quiet})`
      g.fillRect(-20, -20, full + 40, 760)
      g.globalCompositeOperation = 'source-over'
      g.fillStyle = `rgba(206,238,248,${quiet * 0.14})`
      g.fillRect(-20, -20, full + 40, 760)
    }
    // The rings keep their colours: they say which button.
    g.setTransform(z, 0, 0, z, 0, canvas.height - 720 * z)
    rings(keys)
    g.setTransform(k, 0, 0, k, 0, 0)
    if (!s.result) tape(full)
    banner.age += dt
    if (banner.age < 2.6) {
      const show = Math.min(1, banner.age * 5, (2.6 - banner.age) * 3)
      g.save()
      g.translate(full / 2 + (1 - Math.min(1, banner.age * 5)) * 160, 214)
      g.transform(1, 0, -0.14, 1, 0, 0)
      g.globalAlpha = show
      if (banner.small) words(banner.small, 0, -46, 28, '#cdeffd')
      words(banner.big, 0, 0, Math.min(58, (full * 1.5) / Math.max(12, banner.big.length)), '#ffffff')
      g.restore()
      g.globalAlpha = 1
    }
  }

  async function pause() {
    if (paused || over || leave || s.result) return
    paused = true
    playing(false)
    sound.suspend()
    const answer = await choose(
      [
        { label: tr(ui.carry), value: 'go' },
        { label: tr(ui.brawlAgain), value: 'again' },
        { label: tr(ui.menu), value: 'menu' },
      ],
      { kind: 'panel', title: tr(ui.paused), cancel: 'go', pad: true }
    )
    sound.resume()
    paused = false
    playing(true)
    if (answer !== 'go') leave = answer as 'again' | 'menu'
  }
  // The gauges come from the highway: guards on the floor instead of metres.
  const gauge = { heroes: [Object.assign(Object.create(null), { id: 0, down: 0 })], boss: undefined, leg: { goal: 'chase', length: guards }, lead: 0 } as unknown as Ride

  sound.hush(0.2)
  sound.under = 0.78
  // Without the song, or before it has loaded, the fight starts anyway.
  await Promise.race([sound.prepare('brawl'), wait(8)])
  const START = 0.35
  void sound.wind('brawl', s.beat % ROUND, START)
  debt = -START * 60
  void fade(0, 0.4)
  sound.air('bar')
  if (!wave) banner = { small: tr(ui.brawlEpisode), big: tr(ui.brawlRoom), age: 0 }
  // How many ticks more or less this picture needs to stay with the song.
  function follow(dt: number) {
    const heard = sound.song === 'brawl' && pace() === 1 && debt >= 0 ? sound.beat : undefined
    if (heard === undefined || winding) return 0
    // The song goes round and round, the fight only counts on.
    let drift = heard - (s.beat % ROUND)
    drift -= Math.round(drift / ROUND) * ROUND
    if (sound.leaping) drift -= Math.round(drift)
    if (Math.abs(drift) > 0.22 && time - wound > 2) {
      winding = true
      wound = time
      void sound.wind('brawl', (s.beat + (0.1 * BPM) / 60) % ROUND, 0.1).finally(() => (winding = false))
      return 0
    }
    return Math.max(-0.1, Math.min(0.1, drift * 1.6)) * dt * 60
  }
  playing(true)
  const onKey = (e: KeyboardEvent) => e.code === 'Escape' && void pause()
  window.addEventListener('keydown', onKey)
  const stay = away(() => void pause())
  pauser(() => void pause())
  await new Promise<void>((done) => {
    let keys = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.1, (now - (before || now)) / 1000)
      before = now
      if (paused) return
      if (!over && leave) return done()
      time += dt
      debt = Math.min(6 * pace(), debt + dt * 60 * pace())
      debt += follow(dt)
      while (debt >= 1) {
        debt--
        keys = over ? 0 : readKeys(1)[0]
        // Start on a gamepad opens the pause menu from in there.
        if (paused) return
        s.tick(keys)
        react(s.drain())
      }
      shake *= 0.03 ** dt
      sound.loudness(s.hero.volume, s.hero.solo >= 0)
      document.querySelector('#touch .solo')?.classList.toggle('ready', s.hero.drive >= 100)
      draw(dt, keys)
      Object.assign(gauge.heroes[0], { volume: s.hero.volume, drive: s.hero.drive, solo: s.hero.solo >= 0 ? 1 : 0, gas: 100, choke: 0, s: s.t, down: 0 })
      ;(gauge as { lead: number }).lead = s.out
      flat.draw(gauge, [[]], dt)
      if (s.result && cheer < 0) cheer = s.beat
      // A moment for the last throw, or for the last note.
      if (s.result && !over && s.beat > cheer + (s.result === 'won' ? 1 : 1.6)) done()
    }
    raf = requestAnimationFrame(loop)
    // For the browser tests: how far the song and the fight are apart, in beats.
    Object.assign(window, { brawl: s, drift: () => (((sound.beat ?? NaN) - s.beat + ROUND * 50.5) % ROUND) - ROUND / 2 })
  })
  over = true
  const { percent, rank } = s
  pulse('brawl', {
    room: 1, level: options.level, end: s.result ?? (leave === 'again' ? 'again' : 'quit'), at: Math.min(s.wave + 1, ui.brawlWaves.length),
    seconds: (s.t + (past?.t ?? 0)) / 60, hurts: s.hurts, percent, flow: s.best,
  }) // prettier-ignore
  hint('')
  remember(s.shift)
  cueGlass(0, 0)
  playing(false)
  pauser()
  window.removeEventListener('keydown', onKey)
  stay()
  let next: Next = leave
  if (s.result === 'won') {
    // She plays on while the player reads what it was worth.
    const old = bestRoom()
    keepRoom(percent)
    flat.title(tr(ui.ranks[rank]).toUpperCase(), tr(ui.brawlDone))
    await wait(3)
    flat.title('')
    const seconds = Math.round((s.t + (past?.t ?? 0)) / 60)
    next = (await choose(
      [
        { label: tr(ui.retry), value: 'again' },
        ...(options.level < 2 && rank ? [{ label: tr(ui.brawlHarder), note: tr(ui.levels[options.level + 1]), value: 'harder' }] : []),
        { label: tr(ui.menu), value: 'menu' },
      ],
      {
        kind: 'panel',
        title: `${tr(ui.brawlRoom)} · ${tr(ui.ranks[rank])}`,
        text:
          `${tr(ui.brawlBass)}: ${percent}\u00a0% · ${tr(ui.best)}: ${Math.max(old, percent)}\u00a0%\n` +
          `${tr(ui.brawlFlow)}: ${s.best} · ${tr(ui.hits)}: ${s.hurts} · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}\n${tr(ui.rankHints[rank])}`,
        cancel: 'menu',
      }
    )) as Next
  }
  sound.under = 0.5
  await fade(1, s.result === 'lost' ? 1 : 0.4, s.result === 'lost' ? '#cfe6ee' : '#05020d')
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', size)
  canvas.remove()
  flat.dispose()
  Object.assign(window, { brawl: undefined, drift: undefined })
  root.classList.remove('riding', 'fight')
  if (next === 'menu') throw new Quit()
  return { fight: s, next }
}
