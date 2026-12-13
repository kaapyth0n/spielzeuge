import { clamp, dist, mix, open, pt, turn, route, type Point } from './port'

export type Paws = { x: number; z: number; sprint: boolean; jump: boolean }
type Mood = 'sniff' | 'run' | 'sit' | 'ask' | 'happy'
export const den = pt(3.12, 56.7)
export const scents = ['#ffdb72', '#50ffed', '#ff83b3']
export type TrailNote = 'found' | 'scent' | 'miss' | 'quiet' | 'leap' | 'alarm' | 'last' | 'home'
const mouse = (id: number, track: Point[], s: number) => ({
  id,
  track,
  s,
  ...track[0],
  found: false,
  pace: 1.28,
  alarm: 0,
  dx: 0,
  dz: 1,
  length: track.reduce((n, q, i) => n + dist(q, track[(i + 1) % track.length]), 0),
})
export type Mouse = ReturnType<typeof mouse>
function move(m: Mouse) {
  let s = m.s % m.length
  for (let i = 0; i < m.track.length; i++) {
    const a = m.track[i],
      b = m.track[(i + 1) % m.track.length],
      d = dist(a, b)
    if (s > d) {
      s -= d
      continue
    }
    m.x = mix(a.x, b.x, s / d)
    m.z = mix(a.z, b.z, s / d)
    m.dx = (b.x - a.x) / d
    m.dz = (b.z - a.z) / d
    return
  }
}
const loop = (x: number, z: number, w: number, h: number) => [pt(x, z), pt(x + w, z), pt(x + w, z + h), pt(x, z + h)]
export class GingerTrail {
  x = den.x
  z = den.z
  yaw = Math.PI
  y = 0
  vx = 0
  vz = 0
  speed = 0
  stride = 0
  elapsed = 0
  charge = 1
  crouch = 0
  sniff = 0
  air = 0
  cooldown = 0
  glow = 0
  count = 0
  combo = 0
  misses = 0
  last = -1
  mood: Mood = 'ask'
  result: '' | 'won' | 'lost' = ''
  log: TrailNote = 'home'
  life = 0
  jumped = false
  locked = false
  mice: Mouse[]
  limit: number
  hard: boolean
  on: (event: TrailNote, id: number) => void
  constructor(hard = false, seed = 0, emit: (event: TrailNote, id: number) => void = () => {}) {
    this.hard = hard
    this.on = emit
    this.limit = hard ? 30 : 89
    this.mice = [
      mouse(0, loop(-3, 48, 6, 6), 10 + (seed % 7)),
      mouse(1, loop(-35, 41, 20, 7), 27 + (seed % 15)),
      mouse(2, loop(12, 71, 22, 6), 39 + (seed % 11)),
    ]
    this.mice.forEach(move)
  }
  private waypoint: Point = pt(0, 0)
  private cacheUntil = -1
  private scentId = -1
  // Point to the next visible street corner if the mouse is around the block.
  get scent(): Point {
    const target = this.closest
    if (!target) return this
    if (target.id === this.scentId && this.elapsed < this.cacheUntil) return this.waypoint
    this.scentId = target.id
    this.cacheUntil = this.elapsed + 0.14
    const sight = (q: Point) => {
      const n = Math.ceil(dist(this, q) / 0.24)
      for (let i = 1; i <= n; i++)
        if (!open(mix(this.x, q.x, i / n), mix(this.z, q.z, i / n), false, 0.24)) return false
      return true
    }
    this.waypoint = target
    if (!sight(target)) {
      const steps = route(this, target, false)
      const via = steps
        .reverse()
        .find((q) => dist(q, this) > 0.48 && q.z > 37.7 && q.z < 81.1 && Math.abs(q.x) < 46.5 && sight(q))
      if (via) this.waypoint = via
    }
    return this.waypoint
  }
  get remaining() {
    return Math.max(0, this.limit - this.elapsed)
  }
  get closest() {
    let target: Mouse | undefined
    for (const m of this.mice) if (!m.found && (!target || dist(this, m) < dist(this, target))) target = m
    return target
  }
  private emit(note: TrailNote, id = -1) {
    if (note !== 'leap') {
      this.life = note === 'found' ? 2.9 : 1.36
      this.log = note
    }
    this.on(note, id)
  }
  private hop(input: Paws, m: Mouse | undefined) {
    if (this.cooldown > 0 || this.air > 0) return
    const directed = Math.hypot(input.x, input.z) > 0.15
    const aim = directed ? Math.atan2(input.x, input.z) : m ? Math.atan2(m.x - this.x, m.z - this.z) : this.yaw
    const angle = m ? Math.atan2(m.x - this.x, m.z - this.z) : aim
    const d = m ? dist(this, m) : Infinity
    this.locked = false
    if (m && d < 4.2 && (!directed || Math.cos(aim - angle) > 0.35 || d < 1.6)) {
      // Anticipate one short step. A frightened mouse or a sharp turn can
      // escape a late jump, so close quietly or lead it through a corner.
      const r = m.alarm > 0 ? 0.09 : 0.22
      this.yaw = Math.atan2(m.x + m.dx * m.pace * r - this.x, m.z + m.dz * m.pace * r - this.z)
    } else this.yaw = aim
    const takeoff = clamp(d < 4.2 ? d + 0.25 : 3.74, 1.3, 4) / 0.32
    this.vx = Math.sin(this.yaw) * takeoff
    this.vz = Math.cos(this.yaw) * takeoff
    this.air = 0.36
    this.cooldown = this.hard ? 1.38 : 1.04
    this.emit('leap')
  }
  tick(dt: number, input: Paws) {
    if (this.result || dt <= 0) return
    // A catch at the buzzer counts. Never simulate movement past the limit
    // or store a finishing time the profile would reject on reload.
    dt = Math.min(dt, this.remaining)
    this.elapsed += dt
    this.cooldown = Math.max(0, this.cooldown - dt)
    this.life = Math.max(0, this.life - dt)
    this.glow = Math.max(0, this.glow - dt)
    const before = this.charge
    const pushed = Math.min(1, Math.hypot(input.x, input.z))
    const sprint = input.sprint && pushed > 0.15 && this.charge > 0.04
    this.charge = clamp(this.charge + dt * (sprint ? -0.34 : 0.25), 0, 1)
    if (before <= 0.05 && input.sprint) this.charge = 0
    if (input.jump && !this.jumped) this.hop(input, this.closest)
    this.jumped = input.jump
    this.crouch = !this.air && pushed < 0.12 ? Math.min(1, this.crouch + dt) : 0
    this.sniff = Math.max(0, this.sniff - dt)
    if (this.crouch > 0.43 && this.sniff <= 0) {
      this.sniff = 3.25
      this.emit('scent')
    }
    const was = this.air
    if (was) {
      this.air = Math.max(0, was - dt)
      this.y = 0.8 * Math.sin((this.air / 0.36) * Math.PI)
    } else {
      const k = 1 - Math.exp(-dt * 17)
      const pace = (sprint ? 9.8 : 4.7) / Math.max(1, Math.hypot(input.x, input.z))
      this.vx = mix(this.vx, input.x * pace, k)
      this.vz = mix(this.vz, input.z * pace, k)
      if (pushed > 0.08) this.yaw = turn(this.yaw, Math.atan2(input.x, input.z), k)
    }
    const x = this.x,
      z = this.z
    const stay = (x: number, z: number) => Math.abs(x) < 46.5 && z > 37.7 && z < 81.1 && open(x, z, false, 0.2)
    if (stay(x + this.vx * dt, z)) this.x += this.vx * dt
    if (stay(this.x, z + this.vz * dt)) this.z += this.vz * dt
    this.speed = Math.hypot(this.x - x, this.z - z) / dt
    this.stride += this.speed * dt
    this.mood = this.glow > 0 ? 'happy' : this.speed > 0.18 ? 'run' : this.crouch > 0.43 ? 'sniff' : 'sit'
    for (const m of this.mice) {
      if (m.found) continue
      const d = dist(this, m)
      if (d < 5.7 && sprint && !was && m.alarm <= 0) {
        m.alarm = this.hard ? 2.36 : 1.65
        this.emit('alarm', m.id)
      }
      m.alarm = Math.max(0, m.alarm - dt)
      const speed = m.alarm ? 8.8 : this.hard ? 2.62 + m.id * 0.39 : 1.27 + m.id * 0.34
      m.pace = mix(m.pace, speed, 1 - Math.exp(-dt * 9))
      m.s += m.pace * dt
      move(m)
      if (was && this.air < 0.22 && !this.locked && dist(m, this) < (this.hard ? 0.86 : 1.09)) {
        this.locked = true
        m.found = true
        this.count++
        this.last = m.id
        this.combo++
        this.charge = 1
        this.glow = 0.82
        this.emit('found', m.id)
        if (this.count === 3) {
          this.result = 'won'
          return
        }
      }
    }
    if (was && !this.air && !this.locked) {
      this.misses++
      this.combo = 0
      this.emit('miss')
    }
    if (this.remaining <= 0) {
      this.result = 'lost'
      return
    }
    if (this.remaining <= 10 && this.remaining + dt > 10) this.emit('last')
  }
}
