import { dist, lineOfSight, turn, type Point } from './port'
import type { Tide } from './tide'
import { packs, type QuayInput, type QuayEvent, type QuayThreat } from './quay-types'
import { advance, Squad } from './quay-squad'
import { Player } from './quay-player'
import { Warden } from './quay-warden'
export * from './quay-types'

const neutral: QuayInput = { x: 0, z: 0, attack: false, heavy: false, jump: false, guard: false, pulse: false }
export class Quay {
  active = false
  elapsed = 0
  pack = -1
  near = -1
  provoked = 0
  threats: QuayThreat[] = []
  private last = neutral
  private cooldown = 0
  private lost = 0
  private on: (e: QuayEvent) => void
  private emit = (kind: QuayEvent['kind'], key: number, p: Point, amount = 0) => {
    this.on({ kind, pack: this.pack, key, x: p.x, z: p.z, amount })
  }
  private squad = new Squad(this.emit)
  private warden = new Warden(this.emit)
  private player = new Player(this.squad, this.warden, this.emit)
  hero = this.player.unit
  enemies = this.squad.enemies
  boss = this.warden.action
  pods = this.warden.pods
  get target() {
    return this.player.target
  }
  get combo() {
    return this.player.combo
  }
  get charge() {
    return this.player.charge
  }
  get speed() {
    return this.player.speed
  }
  constructor(on: (e: QuayEvent) => void = () => {}) {
    this.on = on
  }
  reset() {
    this.pack = this.near = -1
    this.elapsed = 0
    this.active = false
    this.provoked = this.lost = 0
    this.threats.length = 0
    this.player.reset()
    this.squad.reset()
    this.warden.reset()
    this.cooldown = 1.35
  }
  private end(g: Tide, kind: 'win' | 'fail' | 'flee') {
    const pack = this.pack
    if (!this.active) return
    if (kind === 'win') {
      if (g.p.victory & (1 << pack)) {
        this.reset()
        return
      }
      g.p.victory |= 1 << pack
    }
    const last = kind === 'win' && pack === 3 ? { ...this.boss } : null
    this.emit(kind, -1, g.p)
    if (kind === 'win' && pack !== 3) {
      // Keep downed poses for the last frames of the knockout animation.
      this.pack = this.near = -1
      this.elapsed = 0
      this.active = false
      this.provoked = this.lost = 0
      this.threats.length = 0
      this.player.reset()
      this.cooldown = 0.82
    } else {
      this.reset()
      if (last) Object.assign(this.boss, last, { phase: 'down', hp: 0, progress: 0, vulnerable: false })
    }
  }
  private idle(g: Tide, dt: number) {
    this.warden.idle(!!(g.p.victory & 8), dt)
    for (const a of this.enemies) {
      if (a.move === 'down') {
        advance(g, a, dt)
        if (a.timer > 1.92) a.move = 'idle'
      }
    }
  }
  private approach(g: Tide, dt: number, i: QuayInput) {
    this.near = -1
    let range = 5.6
    for (const a of this.enemies) {
      if (!a.hp || g.p.victory & (1 << a.pack)) continue
      const d = dist(g.p, a)
      const watching = d < 7 && lineOfSight(g.p, a)
      const facing = watching ? Math.atan2(g.p.x - a.x, g.p.z - a.z) : a.z > 0 ? Math.PI : 0
      a.yaw = turn(a.yaw, facing, 1 - Math.exp(-dt * 3.2))
      if (d < range && watching) {
        range = d
        this.near = a.pack
      }
    }
    if (g.p.victory === 7 && dist(g.p, packs[3]) < 7) this.near = 3
    if (this.near < 0 || this.cooldown > 0 || g.p.radio.on || range > 1.4 || g.leap.air) this.provoked = 0
    else this.provoked = Math.min(1, this.provoked + dt / 1.8)
    if (this.near < 0 || this.cooldown > 0) return
    if (this.provoked < 1 && !((i.attack && !this.last.attack) || (i.heavy && !this.last.heavy))) return
    this.active = true
    this.elapsed = 0
    this.pack = this.near
    this.squad.reset(this.pack)
    this.warden.reset(this.pack === 3)
    this.emit('start', -1, g.p)
    this.provoked = 0
  }
  step(g: Tide, dt: number, i: QuayInput) {
    if (!Number.isFinite(dt) || dt <= 0) return
    const p = g.p
    this.player.follow(g, !this.active)
    this.cooldown = Math.max(0, this.cooldown - dt)
    if (!this.active) this.idle(g, dt)
    if (p.train >= 0 || p.out >= 0 || p.job >= 0 || p.escort >= 0 || p.ride || p.below || p.room || p.integrity <= 0) {
      if (this.active) this.end(g, 'flee')
      this.near = -1
      this.provoked = 0
      this.last = i
      return
    }
    if (!this.active) this.approach(g, dt, i)
    if (!this.active) {
      this.last = i
      return
    }
    const boss = this.pack === 3
    const center = packs[this.pack]
    this.lost = lineOfSight(p, center) ? 0 : this.lost + dt
    if (p.victory & (1 << this.pack) || dist(p, center) > (boss ? 14 : 12) || this.lost > 1.36) {
      this.end(g, 'flee')
      this.last = i
      return
    }
    this.elapsed += dt
    this.player.press(i, this.last)
    this.last = i
    if (i.pulse) {
      if (boss) this.warden.pulse(p, g.radius)
      else this.squad.pulse(p, g.radius)
      this.emit('pulse', -1, p)
    }
    // Time-slice movement and contacts, sample button edges just once per
    // rendered frame. The city owns the rest of the physics and its clock.
    const count = Math.max(1, Math.ceil(dt * 90)),
      delta = dt / count
    const hurt = (source: Point, d: number, kind: QuayThreat['kind']) => this.player.hurt(g, source, d, kind)
    for (let n = 0; n < count && this.active; n++) {
      this.threats.length = 0
      this.player.step(g, delta, i)
      if (boss) {
        this.warden.step(g, delta, this.threats, hurt)
        this.player.separate(g, delta)
      } else this.squad.step(g, this.hero, delta, this.threats, hurt)
      p.x = this.hero.x
      p.z = this.hero.z
      p.yaw = this.hero.yaw
      if (p.integrity <= 0) this.end(g, 'fail')
      else if (boss ? this.boss.hp <= 0 : this.squad.team.every((a) => a.hp <= 0)) this.end(g, 'win')
    }
  }
}
