import { drawn, Face, type Drawn } from './faces'
import type { Hero, Ride } from './ride'
import type { Mark } from './ride-view'
import { hud, keys, reduced, speaker, tr } from './shell'
import { sound } from './sound'
import { names, ui } from './text'

// The flat layer over the road. The music is the health bar: twenty segments
// of a level meter that move with the beat while there is still a song.
type Pop = { x: number; y: number; text: string; color: string; age: number }
const wide = `'Avenir Next Condensed','Roboto Condensed','Arial Narrow','Helvetica Neue',Arial,sans-serif`

export class RideHud {
  private readonly canvas = document.createElement('canvas')
  private readonly g = this.canvas.getContext('2d')!
  private readonly faces = new Map<Drawn, Face>()
  private readonly pops: Pop[] = []
  private readonly shown: { volume: number; drive: number; flash: number }[]
  private portrait = 0
  private last?: Drawn
  private white = 0
  private big?: { text: string; under?: string; age: number }
  constructor(players: number) {
    this.shown = Array.from({ length: players }, () => ({ volume: 100, drive: 0, flash: 0 }))
    hud.append(this.canvas)
  }
  resize(w: number, h: number) {
    this.canvas.width = w
    this.canvas.height = h
  }
  pop(mark: { x: number; y: number }, text: string, color: string) {
    // A new word replaces the one still hanging in the same place.
    const same = this.pops.findIndex((p) => Math.abs(p.x - mark.x) < 0.05 && Math.abs(p.y - mark.y) < 0.08)
    if (same >= 0) this.pops.splice(same, 1)
    this.pops.push({ ...mark, text, color, age: 0 })
  }
  flash(hero: number) {
    if (this.shown[hero]) this.shown[hero].flash = 1
  }
  // Two words over the whole picture. They stay until the ride is gone.
  title(text: string, under?: string, after = 0) {
    this.big = { text, under, age: -after }
  }
  blink(power = 1) {
    this.white = power
  }

  draw(ride: Ride, marks: Mark[][], dt: number, options: { bare?: boolean } = {}) {
    const { g } = this
    const { width: W, height: H } = this.canvas
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, W, H)
    const n = ride.heroes.length
    for (const h of ride.heroes) {
      g.save()
      g.translate((W * h.id) / n, 0)
      g.beginPath()
      g.rect(0, 0, W / n, H)
      g.clip()
      this.rings(marks[h.id] ?? [], W / n, H, h.id)
      if (!options.bare) this.meters(h, W / n, H, dt)
      if (n > 1 && h.down) this.wait(h, W / n, H)
      g.restore()
      if (h.id) {
        g.fillStyle = '#05020d'
        g.fillRect((W * h.id) / n - H * 0.003, 0, H * 0.006, H)
      }
    }
    if (!options.bare) this.goal(ride, W, H)
    this.talk(W, H, dt)
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const p = this.pops[i]
      p.age += dt
      if (p.age > 0.9) {
        this.pops.splice(i, 1)
        continue
      }
      const k = Math.min(1, p.age * 9)
      g.save()
      g.translate(p.x * W, p.y * H - p.age * H * 0.05)
      g.transform(1, 0, -0.16, 1, 0, 0)
      g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k)
      g.globalAlpha = Math.min(1, (0.9 - p.age) * 4)
      this.words(p.text, 0, 0, H * 0.058, p.color, 'center')
      g.restore()
    }
    if (this.big) this.sign(this.big, W, H, dt)
    if (this.white > 0.01) {
      this.white *= 0.03 ** dt
      g.fillStyle = `rgba(230,250,255,${Math.min(1, this.white)})`
      g.fillRect(0, 0, W, H)
    }
  }

  // The end of a duel in chrome, like on the arcade machines: it falls onto the
  // picture, moves up to make room, and then the line below slides in.
  private sign(b: { text: string; under?: string; age: number }, W: number, H: number, dt: number) {
    b.age += dt
    if (b.age < 0) return
    const { g } = this
    const k = Math.min(1, b.age / 0.13)
    // Big at first, then it makes room for the one who kneels.
    const u = Math.max(0, Math.min(1, (b.age - 1) / 0.5))
    const room = b.under ? (reduced ? 1 : u * u * (3 - 2 * u)) : 0
    const size = (1 - 0.36 * room) * Math.min(H * (b.under ? 0.3 : 0.15), (W * (b.under ? 0.5 : 0.8)) / Math.max(2, b.text.length * 0.55))
    const jolt = reduced ? 0 : Math.max(0, 1 - Math.abs(b.age - 0.2) / 0.16) * H * 0.012
    g.save()
    g.translate(W / 2 + (Math.random() - 0.5) * jolt, H * (b.under ? 0.29 - 0.075 * room : 0.3) + (Math.random() - 0.5) * jolt)
    g.transform(1, 0, -0.16, 1, 0, 0)
    if (!reduced) g.scale(3 - 2 * k, 3 - 2 * k)
    g.globalAlpha = k * (b.under ? 1 : Math.max(0, Math.min(1, (2.2 - b.age) * 3)))
    g.font = `900 ${size}px ${wide}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    // Sky above, sunset below, and a hard line where they meet.
    const sky = g.createLinearGradient(0, -size * 0.38, 0, size * 0.38)
    for (const [at, color] of [[0, '#2c7bff'], [0.34, '#aef4ff'], [0.49, '#ffffff'], [0.5, '#5a1a8c'], [0.62, '#ff3fae'], [1, '#ffd36b']] as const) sky.addColorStop(at, color)
    g.lineWidth = size * 0.17
    g.strokeStyle = 'rgba(9,3,24,.92)'
    g.strokeText(b.text, 0, size * 0.03)
    g.lineWidth = size * 0.06
    g.strokeStyle = '#ff5cd6'
    g.strokeText(b.text, 0, 0)
    g.fillStyle = sky
    g.fillText(b.text, 0, 0)
    if (b.under) {
      const u = Math.max(0, Math.min(1, (b.age - 1.35) / 0.22))
      g.globalAlpha = u
      this.words(b.under, (1 - u) * (reduced ? 0 : -W * 0.12), size * 0.68, H * 0.056, '#aef4ff', 'center')
    }
    g.restore()
  }

  private words(text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'left', weight = 900) {
    const { g } = this
    g.font = `${weight} ${size}px ${wide}`
    g.textAlign = align
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    g.lineWidth = size * 0.2
    g.strokeStyle = 'rgba(9,3,24,.9)'
    g.strokeText(text, x, y)
    g.fillStyle = color
    g.fillText(text, x, y)
  }

  // The ring closes on the target. When both circles meet and turn cyan,
  // this is the moment to dodge.
  private rings(marks: Mark[], w: number, h: number, id: number) {
    const { g } = this
    for (const m of marks) {
      const x = m.x * w,
        y = m.y * h
      const r = h * 0.056 * m.size
      const out = r * (1 + 2.3 * m.left)
      const color = m.key ? (m.hot ? '#ffffff' : '#ff6ad0') : m.hot ? '#6ff8ff' : '#ffd23f'
      g.lineWidth = h * 0.0055
      g.strokeStyle = 'rgba(9,3,24,.55)'
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.stroke()
      g.globalAlpha = 0.95
      g.strokeStyle = color
      g.lineWidth = h * (m.hot ? 0.012 : 0.005)
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.stroke()
      g.lineWidth = h * 0.008
      g.beginPath()
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + m.left * 1.4
        g.moveTo(x + Math.cos(a) * out, y + Math.sin(a) * out)
        g.arc(x, y, out, a, a + 1.05)
      }
      g.stroke()
      if (m.hot || m.key) this.words(keys(m.key ? '{A}' : '{B}', id, this.shown.length), x, y, r * 1.05, '#fff', 'center')
      g.globalAlpha = 1
    }
  }

  private meters(h: Hero, w: number, H: number, dt: number) {
    const { g } = this
    const s = this.shown[h.id]
    s.volume += (h.volume - s.volume) * (1 - 0.002 ** dt)
    s.drive += (h.drive - s.drive) * (1 - 0.0005 ** dt)
    s.flash = Math.max(0, s.flash - dt * 2.2)
    const wide = Math.min(H * 0.5, w * 0.62)
    const x = Math.max(H * 0.035, w * 0.024),
      high = window.matchMedia('(pointer: coarse)').matches,
      y = H * (high ? 0.16 : 0.945)
    const beat = reduced ? 0 : (1 - sound.phase()) ** 2
    const bars = 20,
      step = wide / bars,
      tall = H * 0.048
    const low = h.volume < 35
    g.save()
    g.translate(x + (s.flash ? (Math.random() - 0.5) * H * 0.02 * s.flash : 0), y)
    g.transform(1, 0, -0.22, 1, 0, 0)
    g.fillStyle = 'rgba(11,4,28,.66)'
    g.fillRect(-H * 0.013, -tall * 1.2, wide + H * 0.026, tall * 1.42 + H * 0.022)
    for (let i = 0; i < bars; i++) {
      const lit = s.volume / 5 > i + 0.3
      // The bars dance as long as there is something to dance to.
      const dance = 0.52 + 0.24 * Math.sin(i * 1.7 + ride0(h) * 0.11) + 0.24 * beat
      const height = tall * (lit ? Math.min(1, dance + (low ? 0 : 0.12)) : 0.14)
      g.fillStyle = !lit ? 'rgba(190,220,255,.28)' : low ? '#dff8ff' : i < 12 ? '#50f0ff' : i < 17 ? '#ffc043' : '#ff48ac'
      g.fillRect(i * step, -height, step * 0.72, height)
    }
    g.fillStyle = 'rgba(255,255,255,.2)'
    g.fillRect(0, H * 0.007, wide, H * 0.006)
    g.fillStyle = h.choke ? '#ff5040' : '#fff3c9'
    g.fillRect(0, H * 0.007, (wide * h.gas) / 100, H * 0.006)
    // Drive.
    const top = -tall * 1.2 - H * 0.026
    g.fillStyle = 'rgba(11,4,28,.66)'
    g.fillRect(-H * 0.013, top - H * 0.004, wide + H * 0.026, H * 0.026)
    const full = h.drive >= 100 || h.solo > 0
    g.fillStyle = full ? (Math.sin(ride0(h) * 0.35) > 0 ? '#fff' : '#ff48ac') : '#ff48ac'
    g.fillRect(0, top, (wide * s.drive) / 100, H * 0.018)
    g.restore()
    this.words(tr(ui.volume), x + H * 0.004, y - tall * 1.2 - H * 0.052, H * 0.021, low ? '#dff8ff' : '#ffffff', 'left', 800)
    if (h.solo > 0) this.words(tr(ui.soloNow), x + wide, y - tall * 1.2 - H * 0.055, H * 0.044, '#ff6ad0', 'right')
    else if (full) {
      const k = 1 + 0.08 * beat
      this.words(keys(tr(ui.soloHint), h.id, this.shown.length), x + wide, y - tall * 1.2 - H * 0.056, H * 0.042 * k, '#fff', 'right')
    } else this.words(tr(ui.drive), x + wide, y - tall * 1.2 - H * 0.052, H * 0.021, '#ff86cb', 'right', 800)
    if (this.shown.length > 1)
      // On a small screen the radio needs the same place.
      if (!high || !speaker()) this.words(tr(names[(['vega', 'ruslan', 'kira'] as const)[h.id]]), w / 2, H * (high ? 0.205 : 0.1), H * 0.03, ['#ff6a5c', '#a9d48c', '#ffbf3f'][h.id], 'center')
  }
  private wait(h: Hero, w: number, H: number) {
    const { g } = this
    g.fillStyle = 'rgba(214,240,250,.42)'
    g.fillRect(0, 0, w, H)
    // At the end of the count a friend has to do something first.
    this.words(h.down > 1 ? String(Math.ceil(h.down / 60)) : '…', w / 2, H * 0.45, H * 0.17, '#fff', 'center')
  }

  private goal(ride: Ride, W: number, H: number) {
    const { g } = this
    const boss = ride.boss
    // On glass the meters are at the top as well, so on an iPad the bar moves
    // aside, but never under the two buttons in the corner.
    const beside = this.shown.length === 1 && window.matchMedia('(pointer: coarse)').matches
    const long = Math.min(H * 0.62, W * 0.42)
    const meters = Math.max(H * 0.035, W * 0.024) + Math.min(H * 0.5, W * 0.62) + H * 0.04
    const x = beside ? Math.max((W - long) / 2, meters) : (W - long) / 2,
      w = beside ? Math.min(long, W - (130 * W) / innerWidth - x) : long,
      y = H * 0.032
    if (boss) {
      const parts = boss.kind === 'kai' ? 3 : 4
      this.words(tr(names[boss.kind as 'kai' | 'iskra']), x + w / 2, y + H * 0.004, H * 0.028, names[boss.kind as 'kai'].color, 'center')
      g.save()
      g.translate(x, y + H * 0.024)
      g.transform(1, 0, -0.3, 1, 0, 0)
      for (let i = 0; i < parts; i++) {
        const each = boss.max / parts
        const fill = Math.max(0, Math.min(1, (boss.hp - (parts - 1 - i) * each) / each))
        g.fillStyle = 'rgba(11,4,28,.75)'
        g.fillRect((w / parts) * i, 0, w / parts - H * 0.008, H * 0.015)
        g.fillStyle = names[boss.kind as 'kai'].color
        g.fillRect((w / parts) * i, 0, (w / parts - H * 0.008) * fill, H * 0.015)
      }
      g.restore()
    } else if (ride.leg.goal === 'chase') {
      const k = Math.min(1, ride.lead / ride.leg.length)
      g.fillStyle = 'rgba(11,4,28,.6)'
      g.fillRect(x, y, w, H * 0.007)
      g.fillStyle = '#ffb648'
      g.fillRect(x, y, w * k, H * 0.007)
      g.fillStyle = '#fff'
      g.fillRect(x + w * k - H * 0.003, y - H * 0.007, H * 0.006, H * 0.021)
    }
  }

  // Whoever is on the radio appears in the corner, lips and all.
  private talk(W: number, H: number, dt: number) {
    const { g } = this
    const who = speaker()
    const face = who && drawn(who) ? who : undefined
    if (face) this.last = face
    this.portrait += ((face ? 1 : 0) - this.portrait) * (1 - 0.0004 ** dt)
    if (!this.last || this.portrait < 0.02) return
    let f = this.faces.get(this.last)
    if (!f) this.faces.set(this.last, (f = new Face(this.last)))
    f.update(dt, face ? sound.mouth() : 0)
    const size = H * 0.25
    const x = W - size * 1.06 * this.portrait - W * 0.012,
      y = H * 0.12
    g.save()
    g.translate(x, y)
    g.beginPath()
    g.moveTo(size * 0.1, 0)
    g.lineTo(size, 0)
    g.lineTo(size * 0.9, size)
    g.lineTo(0, size)
    g.closePath()
    g.fillStyle = '#1c0b40'
    g.fill()
    g.save()
    g.clip()
    f.draw(g, size * 0.5, size * 1.34, size * 1.36, { light: 'rgba(80,220,255,.3)', flip: true })
    g.fillStyle = 'rgba(120,240,255,.07)'
    for (let i = 0; i < size; i += H * 0.008) g.fillRect(0, i, size, H * 0.003)
    g.restore()
    g.lineWidth = H * 0.0045
    g.strokeStyle = names[this.last].color
    g.stroke()
    g.restore()
  }
  dispose() {
    this.canvas.remove()
  }
}
const ride0 = (h: Hero) => h.s * 1.1
