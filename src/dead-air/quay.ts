import { clamp, dist, lineOfSight, turn, type Point } from './port'
import type { Tide } from './tide'
import { packs, release, type Outcome, type QuayInput, type QuayEvent, type QuayThreat } from './quay-types'
import { advance, pose, Squad } from './quay-squad'
import { Player } from './quay-player'
import { Aftermath } from './quay-aftermath'
import { Warden } from './quay-warden'
export * from './quay-types'

const neutral: QuayInput = { x: 0, z: 0, attack: false, heavy: false, jump: false, guard: false, pulse: false }
export class Quay {
  active = false
  outcome?: Outcome
  street = new Aftermath()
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
  restoreDredger() {
    this.warden.idle(true, 0)
  }
  reset() {
    this.outcome = undefined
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
    if (kind === 'flee') {
      this.emit('flee', -1, g.p)
      this.reset()
      return
    }
    // Commit once, before the next checkpoint. Keep the actual arm,
    // shattered pods, strikes and fallen fighters for the follow-through.
    this.outcome = {
      kind,
      pack,
      elapsed: 0,
      bearing: g.p.bearing,
      recovered: false,
      duration: kind === 'fail' ? release.wake : pack === 3 ? release.clear : release.street,
    }
    this.active = false
    this.near = -1
    this.provoked = this.lost = 0
    this.threats.length = 0
    this.player.speed = 0
    g.sprint = false
    g.vx = g.vz = g.speed = 0
    for (const pod of this.pods) pod.open = pod.active = false
    if (kind === 'fail') pose(this.hero, 'down', 0.91)
    else if (pack === 3) this.warden.release()
    else this.street.drop(g, this.squad.team)
    this.emit(kind, -1, g.p)
  }
  aftermath(g: Tide, dt: number) {
    const finish = this.outcome
    if (!finish) return
    const age = finish.elapsed
    const time = (finish.elapsed = Math.min(finish.duration, age + dt))
    const crossed = (at: number) => age < at && time >= at
    const failed = finish.kind === 'fail'
    const machine = finish.pack === 3
    if (!finish.recovered) {
      const flow = dt * (time < 0.115 ? 0.12 : time < 0.34 ? 0.56 : 1)
      const h = this.hero
      advance(g, h, flow)
      g.p.x = h.x
      g.p.z = h.z
      if (!failed && h.progress >= 1 && h.move !== 'ready') pose(h, 'ready', 1)
      if (!failed && machine) {
        this.warden.idle(true, dt)
        const u = clamp((time - 0.12) / 0.88, 0, 1)
        g.p.bearing = turn(finish.bearing, Math.atan2(-22 - h.x, h.z), u * u * (3 - 2 * u))
        const yaw = Math.atan2(-22 - h.x, -h.z)
        if (time > 0.34) g.p.yaw = h.yaw = turn(h.yaw, yaw, 1 - Math.exp(-dt * 4.3))
        if (crossed(release.crack)) this.emit('rupture', -2, this.boss)
        if (crossed(release.blast)) this.emit('reactor', -2, { x: -22, z: 2 })
        if (crossed(release.water)) this.emit('splash', -2, { x: -22, z: 5 })
      } else if (machine) {
        // Finish the blow without advancing into another attack.
        this.boss.progress = Math.min(1, this.boss.progress + dt / 2.55)
        this.boss.flash = Math.max(0, this.boss.flash - dt * 4.8)
        this.boss.vulnerable = false
      } else {
        if (!failed && crossed(release.clatter)) this.emit('clatter', -1, this.street.signal(finish.pack, g.p.clock))
        for (const a of this.squad.team) {
          advance(g, a, flow)
          if (a.hp && a.progress >= 1 && a.move !== 'ready') pose(a, 'ready', 1)
        }
      }
      if (failed && crossed(release.rescue)) {
        this.emit('rescued', -1, g.p)
        finish.recovered = true
        this.squad.reset()
        this.warden.reset()
        this.player.reset()
        this.player.follow(g, true)
      }
    }
    if (time < finish.duration) return
    if (!failed && !machine) this.street.disperse(this.squad.team)
    this.emit('settled', -1, g.p, Number(failed))
    this.player.reset()
    this.player.follow(g, true)
    this.cooldown = failed ? 1.35 : 0.35
    this.outcome = undefined
    this.pack = -1
    this.elapsed = 0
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
  private passingMarket({ p }: Tide) {
    return this.near === 0 && p.target === 0 && !p.saved && !p.course
  }
  invitesChallenge(g: Tide) {
    if (this.near < 0 || g.p.radio.on) return false
    if (!this.passingMarket(g)) return true
    // The first walk to Lada cuts through the two fighters. Offer touch
    // controls when the player stops to look at the pair or either one.
    if (g.speed >= 0.35 || g.leap.air) return false
    const { x, z, bearing } = g.p
    const dx = Math.sin(bearing),
      dz = -Math.cos(bearing)
    const facing = (q: Point) => (q.x - x) * dx + (q.z - z) * dz > 0.75 * dist(g.p, q)
    return facing(packs[0]) || this.enemies.some((a) => a.pack === 0 && facing(a))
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
    if (this.near < 0 || this.cooldown > 0 || g.p.radio.on || range > 1.4 || g.leap.air || this.passingMarket(g))
      this.provoked = 0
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
    if (this.outcome) return this.aftermath(g, dt)
    this.street.step(g, dt)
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
