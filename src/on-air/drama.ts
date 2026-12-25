import { pads } from './controls'
import { drawn, Face, loadFace, picture, type Drawn } from './faces'
import { choose, fade, lang, reduced, say, silence, skipper, speaker, stage, tr, wait } from './shell'
import { sound } from './sound'
import { airs } from './foley'
import { lines, type LineId, type Speaker } from './voice-lines'

// Drawn cinema. A scene is a list of steps: a shot with a slow camera, people
// who blink, breathe and speak, weather, light, and decisions.
type Weather = 'rain' | 'signal' | 'embers' | 'dust' | 'lights'
export type Who = { who: Drawn; mood?: number; x?: number; flip?: boolean; size?: number }
export type Step =
  | {
      art: string
      // Camera: centre of the picture and zoom, from and to.
      from?: [number, number, number]
      to?: [number, number, number]
      time?: number
      cast?: Who[]
      weather?: Weather
      light?: string
      cut?: boolean
    }
  | { say: LineId; mood?: number; others?: Partial<Record<Drawn, number>>; radio?: boolean }
  | { mood: Partial<Record<Drawn, number>> }
  | { wait: number }
  | { ask: { line: LineId; then: Step[] }[]; id: string }
  | { run: () => void | Promise<unknown> }

type Actor = { face: Face; x: number; flip: boolean; size: number; on: number; goal: number; lean: number }
const ease = (t: number) => t * t * (3 - 2 * t)

export class Drama {
  private readonly canvas = document.createElement('canvas')
  private readonly g = this.canvas.getContext('2d')!
  private img?: HTMLImageElement
  private last?: HTMLImageElement
  private lastView: [number, number, number] = [0.5, 0.5, 1]
  private mix = 1
  private from: [number, number, number] = [0.5, 0.5, 1.02]
  private to: [number, number, number] = [0.5, 0.5, 1.08]
  private clock = 0
  private length = 14
  private weather?: Weather
  private light = 'rgba(255,70,170,.22)'
  private readonly actors = new Map<Drawn, Actor>()
  private skipping = false
  private raf = 0
  private time = 0
  private before = 0
  // Kept for the caller: what was decided, by question.
  readonly answers: Record<string, number> = {}

  constructor() {
    this.canvas.className = 'drama'
    stage.append(this.canvas)
    this.size()
    window.addEventListener('resize', this.size)
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop)
      const dt = Math.min(0.1, (now - (this.before || now)) / 1000)
      this.before = now
      this.padNext()
      this.draw(dt)
    }
    this.raf = requestAnimationFrame(loop)
    this.canvas.addEventListener('pointerdown', this.next)
    window.addEventListener('keydown', this.keyNext)
  }
  private readonly size = () => {
    const k = Math.min(2, devicePixelRatio || 1)
    this.canvas.width = Math.round(innerWidth * k)
    this.canvas.height = Math.round(innerHeight * k)
  }
  private readonly next = () => sound.skip()
  // The gamepad does the same as the keys: A for the next line, Start to skip.
  private pad = 0xffff
  private readonly padNext = () => {
    let now = 0
    for (const p of pads()) now |= (p.buttons[0]?.pressed ? 1 : 0) | (p.buttons[9]?.pressed ? 2 : 0)
    // A button that has answered a question must be released first.
    if (document.querySelector('#menu.on')) return void (this.pad = 0xffff)
    const fresh = now & ~this.pad
    this.pad = now
    if (!fresh) return
    if (fresh & 2) this.leap()
    else sound.skip()
  }
  private leap() {
    document.querySelector<HTMLButtonElement>('#skip:not([hidden])')?.click()
  }
  private readonly keyNext = (e: KeyboardEvent) => {
    if (e.code === 'Escape' && !e.repeat && !document.querySelector('#menu.on')) return this.leap()
    if (e.repeat || !['Space', 'Enter', 'KeyZ', 'ArrowRight'].includes(e.code) || document.querySelector('#menu.on')) return
    e.preventDefault()
    sound.skip()
  }
  // The scene has left the stage. Pictures that arrive later change nothing.
  private gone = false
  close() {
    this.gone = true
    cancelAnimationFrame(this.raf)
    window.removeEventListener('resize', this.size)
    window.removeEventListener('keydown', this.keyNext)
    skipper()
    silence()
    this.canvas.remove()
  }

  // Loads everything first, so no face ever pops in.
  static async prepare(steps: Step[]) {
    const jobs: Promise<unknown>[] = []
    const visit = (list: Step[]) => {
      for (const s of list) {
        if ('art' in s) {
          jobs.push(picture(s.art))
          for (const c of s.cast ?? []) jobs.push(loadFace(c.who))
        } else if ('ask' in s) for (const o of s.ask) visit(o.then)
        else if ('say' in s) sound.ready(lang, s.say)
      }
    }
    visit(steps)
    await Promise.all(jobs.map((j) => j.catch(() => undefined)))
  }

  async play(steps: Step[], inner = false) {
    if (!inner) {
      this.skipping = false
      await Drama.prepare(steps)
      if (this.gone) return
      this.arm()
    }
    for (const s of steps) {
      if (this.gone) return
      if ('run' in s) {
        // May open a menu, and a menu is not something to skip.
        skipper()
        await s.run()
        this.arm()
      } else if ('art' in s) {
        sound.air(airs[s.art])
        await this.shot(s)
      } else if (!('say' in s) && 'mood' in s) {
        for (const [who, mood] of Object.entries(s.mood) as [Drawn, number][]) this.actors.get(who)?.face.feel(mood)
      } else if ('ask' in s) {
        this.skipping = false
        skipper()
        const pick = await choose(
          s.ask.map((o, i) => ({ label: lines.get(o.line)![lang], value: String(i) })),
          { kind: 'talk' }
        )
        this.answers[s.id] = Number(pick)
        this.arm()
        await this.play([{ say: s.ask[Number(pick)].line }, ...s.ask[Number(pick)].then], true)
      } else if (this.skipping) continue
      else if ('wait' in s) await wait(s.wait)
      else {
        const who = lines.get(s.say)!.speaker as Speaker
        if (drawn(who) && s.mood !== undefined) this.actors.get(who)?.face.feel(s.mood)
        for (const [o, mood] of Object.entries(s.others ?? {}) as [Drawn, number][]) this.actors.get(o)?.face.feel(mood)
        await say(s.say, s.radio)
      }
    }
    if (!inner && !this.gone) {
      skipper()
      silence()
    }
  }

  private arm() {
    skipper(() => {
      this.skipping = true
      sound.skip()
    })
  }

  private async shot(s: Extract<Step, { art: string }>) {
    const img = await picture(s.art).catch(() => undefined)
    if (img && img !== this.img) {
      this.last = this.img
      this.lastView = this.view()
      this.mix = s.cut || !this.last || this.skipping ? 1 : 0
      this.img = img
    }
    this.clock = 0
    this.length = s.time ?? 14
    this.from = s.from ?? [0.5, 0.5, 1.02]
    this.to = s.to ?? [0.5, 0.48, 1.09]
    this.weather = s.weather
    this.light = s.light ?? 'rgba(255,70,170,.22)'
    const now = new Set((s.cast ?? []).map((c) => c.who))
    for (const [who, a] of this.actors) if (!now.has(who)) a.goal = 0
    for (const [i, c] of (s.cast ?? []).entries()) {
      const x = c.x ?? ((s.cast!.length === 1 ? 0.5 : i ? 0.73 : 0.27) as number)
      let a = this.actors.get(c.who)
      if (!a) {
        a = { face: new Face(c.who), x: x + (x < 0.5 ? -0.09 : 0.09), flip: !!c.flip, size: c.size ?? 1, on: 0, goal: 1, lean: 0 }
        this.actors.set(c.who, a)
      }
      a.goal = 1
      a.flip = !!c.flip
      a.size = c.size ?? 1
      ;(a as Actor & { to?: number }).to = x
      if (c.mood !== undefined) a.face.feel(c.mood)
      if (s.cut) a.x = x
    }
    if (!this.skipping) await wait(s.cut ? 0.05 : 0.35)
  }

  private view(): [number, number, number] {
    const t = reduced ? 0.5 : ease(Math.min(1, this.clock / this.length))
    return [0, 1, 2].map((i) => this.from[i] + (this.to[i] - this.from[i]) * t) as [number, number, number]
  }
  private paint(img: HTMLImageElement, [cx, cy, zoom]: [number, number, number], alpha: number) {
    const { width: W, height: H } = this.canvas
    const k = Math.max(W / img.width, H / img.height) * zoom
    const w = W / k,
      h = H / k
    const x = Math.max(0, Math.min(img.width - w, cx * img.width - w / 2)),
      y = Math.max(0, Math.min(img.height - h, cy * img.height - h / 2))
    this.g.globalAlpha = alpha
    this.g.drawImage(img, x, y, w, h, 0, 0, W, H)
    this.g.globalAlpha = 1
  }

  private draw(dt: number) {
    const { g } = this
    const { width: W, height: H } = this.canvas
    this.clock += dt
    this.time += dt
    this.mix = Math.min(1, this.mix + dt * 1.8)
    g.fillStyle = '#05020d'
    g.fillRect(0, 0, W, H)
    if (this.last && this.mix < 1) this.paint(this.last, this.lastView, 1)
    if (this.img) this.paint(this.img, this.view(), ease(this.mix))
    if (this.weather === 'signal') this.rings()
    const who = speaker()
    const mouth = who ? sound.mouth() : 0
    const tall = Math.min(H * 0.9, W * (W < H ? 0.92 : 0.56))
    if (this.actors.size) {
      const shade = g.createLinearGradient(0, H * 0.4, 0, H)
      const seen = Math.max(...[...this.actors.values()].map((a) => a.on))
      shade.addColorStop(0, 'rgba(8,3,24,0)')
      shade.addColorStop(1, `rgba(8,3,24,${0.72 * seen})`)
      g.fillStyle = shade
      g.fillRect(0, 0, W, H)
    }
    const list = [...this.actors.entries()].sort(([a], [b]) => Number(a === who) - Number(b === who))
    for (const [name, a] of list) {
      const speaks = name === who
      const to = (a as Actor & { to?: number }).to ?? a.x
      a.x += (to - a.x) * (1 - 0.0015 ** dt)
      a.on += (a.goal - a.on) * (1 - 0.002 ** dt)
      a.lean += ((speaks ? 1 : 0) - a.lean) * (1 - 0.004 ** dt)
      if (!a.goal && a.on < 0.02) {
        this.actors.delete(name)
        continue
      }
      a.face.update(dt, speaks ? mouth : 0)
      const breath = reduced ? 0 : Math.sin(this.time * 1.5 + a.x * 9) * 0.0045
      const size = tall * a.size * (1 + breath + a.lean * 0.028)
      a.face.draw(g, a.x * W, H + size * 0.012, size, {
        flip: a.flip,
        alpha: a.on,
        dim: (this.actors.size > 1 && who ? 0.36 : 0.05) * (1 - a.lean),
        light: this.light,
      })
    }
    this.air(dt)
    const v = g.createRadialGradient(W / 2, H * 0.46, H * 0.35, W / 2, H * 0.5, Math.hypot(W, H) * 0.56)
    v.addColorStop(0, 'rgba(6,2,18,0)')
    v.addColorStop(1, 'rgba(6,2,18,.62)')
    g.fillStyle = v
    g.fillRect(0, 0, W, H)
  }
  private rings() {
    const { g } = this
    const { width: W, height: H } = this.canvas
    g.strokeStyle = '#d6f8ff'
    for (let i = 0; i < 5; i++) {
      const t = ((this.time * 0.16 + i / 5) % 1) * 1
      g.globalAlpha = 0.24 * Math.sin(t * Math.PI)
      g.lineWidth = H * 0.004
      g.beginPath()
      g.ellipse(W * 0.5, H * 0.16, W * t * 0.8, H * t * 0.32, 0, 0, 7)
      g.stroke()
    }
    g.globalAlpha = 1
  }
  private readonly motes = Array.from({ length: 110 }, () => [Math.random(), Math.random(), Math.random()])
  private air(dt: number) {
    const { g, motes } = this
    const { width: W, height: H } = this.canvas
    if (!this.weather || this.weather === 'signal') return
    if (this.weather === 'rain') {
      g.strokeStyle = '#a9c6ff'
      g.lineWidth = Math.max(1, H / 700)
      g.beginPath()
      for (const m of motes) {
        m[1] += dt * (1.5 + m[2] * 1.4)
        if (m[1] > 1.05) {
          m[1] = -0.1
          m[0] = Math.random()
        }
        const x = m[0] * W - m[1] * H * 0.09,
          y = m[1] * H
        g.moveTo(x, y)
        g.lineTo(x - H * 0.006, y + H * (0.03 + 0.05 * m[2]))
      }
      g.globalAlpha = 0.24
      g.stroke()
      g.globalAlpha = 1
      return
    }
    const warm = this.weather === 'embers'
    g.globalCompositeOperation = 'lighter'
    for (const [i, m] of motes.entries()) {
      if (!warm && i > 46) break
      m[1] -= dt * (warm ? 0.09 + m[2] * 0.13 : 0.008 + m[2] * 0.012)
      m[0] += Math.sin(this.time * (0.6 + m[2]) + i) * dt * (warm ? 0.03 : 0.008)
      if (m[1] < -0.02) m[1] = 1.02
      const r = H * (warm ? 0.0014 + m[2] * 0.0026 : 0.0012 + m[2] * 0.003)
      g.globalAlpha = (warm ? 0.8 : 0.2) * (0.5 + 0.5 * Math.sin(this.time * (2 + m[2] * 3) + i))
      g.fillStyle = warm ? (i % 3 ? '#ff8a2e' : '#ffd27a') : '#ffd9b0'
      g.beginPath()
      g.arc(m[0] * W, m[1] * H, r, 0, 7)
      g.fill()
    }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
  }
}

// One complete scene from black to black.
export async function scene(steps: Step[], open = true) {
  await fade(1, 0.3)
  const d = new Drama()
  await Drama.prepare(steps)
  const first = steps.findIndex((s) => 'art' in s)
  if (first >= 0) {
    await d.play(steps.slice(0, first + 1), true)
    if (open) void fade(0, 0.6)
  }
  await d.play(steps.slice(first + 1))
  await fade(1, 0.4)
  d.close()
  return d.answers
}
export { tr }
