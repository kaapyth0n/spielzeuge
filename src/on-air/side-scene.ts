import { pace, playing, readKeys } from './controls'
import { picture } from './faces'
import { beats, beatPx, beatTicks, checkpoints, kickPx, Side, speed, type Item, type SideEvent } from './side'
import { SideBike, tread } from './side-bike'
import { away, choose, fade, hint, pauser, reduced, root, say, silence, stage, tr, wait } from './shell'
import { Quit, silenced, type RideResult } from './ride-scene'
import { RideHud } from './ride-hud'
import type { Ride } from './ride'
import { songs, sound, type Fx } from './sound'
import { Sprite } from './sprites'
import { ui } from './text'
import type { LineId } from './voice-lines'

// Draws the level under the bridge. World units are pixels of a 720 px high
// picture; the road is at 548.
const road = 548
const sprites = { gang: 'side-gang', deck: 'deck', boom: 'fx-boom' }

type Bit = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; color: string }
type Boom = { x: number; y: number; age: number; size: number }

export async function sideScene(options: { level: 0 | 1 | 2; longSolo?: boolean; onLevel?: (l: 0 | 1 | 2) => void }): Promise<RideResult> {
  let check = 0
  const total = { perfects: 0, hurts: 0, seconds: 0 }
  for (;;) {
    const s = await attempt(options, check)
    total.perfects += s.perfects
    total.hurts += s.hurts
    total.seconds += (s.t - checkpoints[check] * beatTicks) / 60
    if (s.result === 'won') return { won: true, ...total }
    check = s.check
    if (s.result !== 'lost') continue
    await silenced(options)
  }
}

async function attempt(options: { level: 0 | 1 | 2; longSolo?: boolean }, check: number) {
  const s = new Side(options.level, check, 100, options.longSolo)
  void fade(1, 0.25)
  const canvas = document.createElement('canvas')
  const g = canvas.getContext('2d')!
  const back = await picture('bg-under')
  const art = {
    gang: new Sprite(sprites.gang),
    deck: new Sprite(sprites.deck),
    boom: new Sprite(sprites.boom),
  }
  const bike = new SideBike()
  await Promise.all([bike, ...Object.values(art)].map((a) => a.ready))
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
  let shake = 0,
    tilt = 0,
    time = 0,
    raf = 0,
    before = 0,
    seen = s.x,
    fall = 0,
    ramps = 0,
    debt = 0,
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
  function react(events: SideEvent[]) {
    for (const e of events) {
      const fx: Partial<Record<SideEvent['type'], Fx>> = {
        jump: 'dodge', land: 'land', kick: 'strike', kill: 'kill', perfect: 'perfect', hurt: 'hurt', splash: 'smash', note: 'note',
        full: 'full', solo: 'solo', soloEnd: 'soloEnd', down: 'down', ramp: 'jump', boost: 'perfect', smash: 'smash', check: 'back',
      } // prettier-ignore
      if (fx[e.type]) sound.hit(fx[e.type]!)
      if (e.type === 'say' && !lineBusy) {
        lineBusy = true
        void say(e.id as LineId, e.id !== 'l2-01').then(() => (lineBusy = false))
      }
      if (e.type === 'kill') {
        booms.push({ x: e.x + 20, y: e.y + 40, age: 0, size: 1 })
        spray(e.x, e.y + 50, 22, '#ffb040', 12)
        shake = 0.7
      } else if (e.type === 'smash') {
        spray(e.x, e.y + 30, 16, '#ff8a50', 10)
        shake = Math.max(shake, 0.4)
      } else if (e.type === 'hurt') {
        shake = 1
        flat.flash(0)
      } else if (e.type === 'splash') {
        for (let i = 0; i < 34; i++)
          bits.push({ x: e.x + Math.random() * 80 - 40, y: -120, vx: Math.random() * 10 - 2, vy: 8 + Math.random() * 15, age: 0, life: 50, size: 3 + Math.random() * 5, color: '#a9d8ff' })
      } else if (e.type === 'land') {
        spray(e.x - 30, 4, 7, '#d9c9ff', 5)
        bike.land(Math.min(4.5, 1 - fall * 0.2))
      } else if (e.type === 'boost') {
        ramps++
        hint('')
        spray(e.x - 40, e.y + 10, 20, '#7df9ff', 9)
      }
      else if (e.type === 'perfect') {
        flat.pop({ x: 0.36, y: 0.27 }, tr(ui.perfect), '#7df9ff')
        spray(e.x + 60, e.y + 50, 18, '#7df9ff', 9)
      } else if (e.type === 'solo') flat.blink(reduced ? 0 : 0.35)
      if (e.type === 'full') hint(tr(ui.soloHint), 5)
      if (e.type === 'solo') hint('')
    }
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
    else if (o.kind === 'ramp') {
      art.deck.draw(g, 2, x + 20, y + 4, 0.4)
      const ahead = (o.x - s.x) / speed
      if (o.gone || ahead < -2) return
      // Arrows run up the ramp to the notes. They turn blue when B counts.
      const now = ahead < 11
      if (!ramps && ahead < beatTicks * 3 && !s.solo) hint(tr(ui.rampHint), 2.5)
      g.strokeStyle = now ? '#6ff8ff' : '#ffd23f'
      g.lineWidth = now ? 9 : 6
      g.lineJoin = g.lineCap = 'round'
      for (let i = 0; i < 3; i++) {
        const up = (time * 1.6 + i / 3) % 1
        g.globalAlpha = Math.sin(up * Math.PI) * (now ? 1 : 0.75)
        g.beginPath()
        g.moveTo(x + 16 + up * 70, y - 62 - up * 96)
        g.lineTo(x + 46 + up * 70, y - 76 - up * 96)
        g.lineTo(x + 38 + up * 70, y - 44 - up * 96)
        g.stroke()
      }
      g.globalAlpha = 1
    }
    else if (o.kind === 'mine') {
      art.gang.draw(g, 5, x, y + 4, 0.3)
      lamp(x, y - 26, 46, 'rgba(255,40,60,.95)', sound.phase() < 0.4 ? 1 : 0.3)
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
      ring(x - 10, y - 60, (far / beatPx) * 0.5, far < kickPx && far > 0)
    } else if (o.kind === 'drone') {
      const far = o.x - s.x
      art.gang.draw(g, 4, x, y - 26 + Math.sin(time * 4 + o.x) * 6, 0.44, { by: 'centre' })
      lamp(x - 60, y - 24, 46, 'rgba(90,230,255,.9)', 0.7)
      ring(x, y - 26, (far / beatPx) * 0.5, far < kickPx && far > 0)
    }
  }
  // The same closing ring as on the highway, here for the kick.
  function ring(x: number, y: number, left: number, hot: boolean) {
    if (left > 1 || left < 0) return
    const color = hot ? '#6ff8ff' : '#ffd23f'
    g.strokeStyle = color
    g.lineWidth = hot ? 8 : 4
    g.beginPath()
    g.arc(x, y, 40, 0, 7)
    g.stroke()
    g.lineWidth = 6
    g.beginPath()
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + left * 1.4,
        r = 40 * (1 + 2.3 * left)
      g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
      g.arc(x, y, r, a, a + 1.05)
    }
    g.stroke()
  }

  function draw(dt: number) {
    const k = canvas.height / 720
    const W = canvas.width / k
    const home = Math.min(300, W * 0.2)
    camera = s.x - home
    const kick = reduced ? 0 : shake * 12
    g.setTransform(k, 0, 0, k, (Math.random() - 0.5) * kick * k, (Math.random() - 0.5) * kick * k)
    const pulse = (1 - sound.phase()) ** 2
    // Far layer: painted bridge, mirrored so that its ends meet.
    const bw = (720 * back.width) / back.height
    const off = camera * 0.16
    for (let i = Math.floor(off / bw); i * bw - off < W; i++) {
      g.save()
      if (i % 2) {
        g.translate(i * bw - off + bw, 0)
        g.scale(-1, 1)
      } else g.translate(i * bw - off, 0)
      g.drawImage(back, 0, 0, bw + 1, 720)
      g.restore()
    }
    lamp(W * 0.74, 210, 300 + 60 * pulse, 'rgba(255,60,190,.5)', 0.28 + 0.34 * pulse)
    // Pillars of the highway pass much closer. Their lamps blink on the beat.
    for (let i = Math.floor((camera * 0.55 - 300) / 760); ; i++) {
      const x = i * 760 - camera * 0.55
      if (x > W + 200) break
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
    // Solo rides on sound: a glowing track closes every gap.
    if (s.solo) {
      g.globalCompositeOperation = 'lighter'
      g.lineWidth = 7
      for (let n = 0; n < 3; n++) {
        g.strokeStyle = ['#ff3fb0', '#ffb648', '#58f0ff'][n]
        g.globalAlpha = 0.8
        g.beginPath()
        for (let x = 0; x < W; x += 12) {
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
    if (s.deckAt(s.x)) {
      g.beginPath()
      g.ellipse(x, road + 6, 74 - Math.min(40, s.y * 0.2), 7, 0, 0, 7)
      g.fill()
    }
    const frame = s.hit > 8 ? 5 : s.kick > 2 ? 4 : s.ground ? (s.solo ? 1 : 0) : s.vy > 1.5 ? 2 : s.vy < -4 ? 3 : 0
    // Where the drawn lamps are when the bike goes up, comes down or rolls.
    const [hx, hy, tx, ty, dip] = frame === 2 ? [89, 132, -30, 66, -70] : frame === 3 ? [26, 55, -96, 115, 90] : [86, 58, -88, 60, 0]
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
    if (!(s.safe && s.hurts && s.safe % 8 < 3)) {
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
    playing(true)
    if (answer !== 'go') leave = answer as 'again' | 'menu'
  }
  // What the instruments show has the same shape as on the highway.
  const gauge = { heroes: [Object.assign(Object.create(null), { id: 0, down: 0 })], boss: undefined, leg: { goal: 'chase', length: beats }, lead: 0 } as unknown as Ride

  sound.hush(0.2)
  // Without the song, or before it has loaded, the level starts anyway.
  await Promise.race([sound.play('under', undefined, 0.2), wait(3)])
  // A stream needs a moment. The first verse begins with the first bar.
  for (let i = 0; i < 30 && sound.song === 'under' && !sound.running; i++) await wait(0.05)
  await wait(0.05)
  void fade(0, 0.4)
  if (!check) hint(tr(ui.jumpHint), 6)
  playing(true)
  const onKey = (e: KeyboardEvent) => e.code === 'Escape' && void pause()
  window.addEventListener('keydown', onKey)
  const stay = away(() => void pause())
  pauser(() => void pause())
  const audio = songs.under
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
      // Stay with the song: a tick more or less now and then is invisible.
      const drift = sound.song === 'under' && sound.running ? ((sound.phase() - s.phase + 1.5) % 1) - 0.5 : 0
      debt += Math.max(-0.08, Math.min(0.08, drift)) * dt * 60 * 1.2
      while (debt >= 1) {
        debt--
        const [keys] = readKeys(1)
        // Start on a gamepad opens the pause menu from in there.
        if (paused) return
        fall = s.vy
        s.tick(keys)
        react(s.drain())
      }
      shake *= 0.03 ** dt
      sound.loudness(s.volume, !!s.solo)
      sound.motor(s.ground ? 0.8 : 1.15, !!s.solo)
      document.querySelector('#touch .solo')?.classList.toggle('ready', s.drive >= 100)
      draw(dt)
      Object.assign(gauge.heroes[0], { volume: s.volume, drive: s.drive, solo: s.solo, gas: 100, choke: 0, s: s.t, down: 0 })
      ;(gauge as { lead: number }).lead = s.beat
      flat.draw(gauge, [[]], dt)
      if (s.result) done()
    }
    raf = requestAnimationFrame(loop)
    Object.assign(window, { side: s, sideAudio: audio })
  })
  over = true
  hint('')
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
  Object.assign(window, { side: undefined, sideAudio: undefined })
  root.classList.remove('riding')
  if (leave === 'menu') throw new Quit()
  return s
}
