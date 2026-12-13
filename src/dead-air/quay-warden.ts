import { clamp, dist, type Point } from './port'
import type { Tide } from './tide'
import { release, type QuayBoss, type QuayPod, type QuayThreat } from './quay-types'
import type { Cue } from './quay-squad'

type Impact = (point: Point, power: number, kind: 'wave' | 'slam') => void
type Wave = { reach: number; struck: boolean; key: number }

const center = { x: -22, z: 8 }
const maxHp = 760
const rest = (): QuayBoss => ({
  x: -22,
  z: 14,
  side: -1,
  hp: 1,
  phase: 'idle',
  progress: 0,
  vulnerable: false,
  flash: 0,
})

// The machine's phase clock also drives its skeletal animation. Only the rings
// that have left the hand have an independent lifetime.
export class Warden {
  action = rest()
  pods: QuayPod[] = ([-1, 1] as const).map((side) => ({
    x: -22 + 4 * side,
    z: 11,
    side,
    hp: 48,
    maxHp: 48,
    active: false,
    flash: 0,
    open: false,
  }))
  private doors = [0, 0]
  private rings: Wave[] = []
  private duration = 1
  private followUp = false
  private chain = false
  private rage = false
  private nextRing = -5
  private emit: Cue
  constructor(emit: Cue) {
    this.emit = emit
  }
  reset(start = false) {
    Object.assign(this.action, rest())
    this.rings.length = 0
    this.nextRing = -5
    this.rage = this.chain = this.followUp = false
    this.doors.fill(0)
    for (const pod of this.pods) Object.assign(pod, { hp: pod.maxHp, active: start, flash: 0, open: false })
    if (start) this.phase('wake', 1.18)
  }
  release() {
    Object.assign(this.action, { phase: 'down', hp: 0, progress: 0, vulnerable: false })
    this.rings.length = 0
    for (const pod of this.pods) pod.open = pod.active = false
  }
  idle(won: boolean, dt: number) {
    const a = this.action
    if (!won) return
    a.flash = Math.max(0, a.flash - dt * 4.8)
    if (a.phase === 'down') a.progress = Math.min(1, a.progress + dt / release.clear)
    if (a.phase !== 'down' || a.progress >= 1) {
      Object.assign(a, { hp: 0, phase: 'rest', progress: 1, flash: 0, vulnerable: false })
    }
    // An intact shunt sinks with the breaker. A broken one never reappears,
    // including the first frame after reloading the city.
    for (const pod of this.pods) {
      pod.flash = Math.max(0, pod.flash - dt * 4.8)
      if (a.progress * release.clear > release.blast) pod.hp = 0
    }
  }
  private phase(phase: QuayBoss['phase'], seconds: number) {
    this.action.phase = phase
    this.action.progress = 0
    this.action.vulnerable = phase === 'recover' && !this.followUp
    this.duration = seconds
  }
  private aim(p: Point) {
    const a = this.action
    a.x = clamp(p.x, -33, -11)
    a.z = clamp(p.z, 10, 18)
    a.side = a.x < -25 ? -1 : a.x > -19 ? 1 : a.side === 1 ? -1 : 1
  }
  private target(p: Point, fast = false) {
    this.aim(p)
    this.chain = fast
    this.followUp = false
    this.phase('tell', fast ? 0.61 : this.action.hp < 0.5 ? 0.8 : 1)
  }
  private open(i: number, seconds: number) {
    const pod = this.pods[i]
    if (pod.hp > 0) {
      this.doors[i] = Math.max(this.doors[i], seconds)
      pod.open = true
    }
  }
  pulse(p: Point, radius: number) {
    this.pods.forEach((pod, i) => {
      if (dist(pod, p) < radius) this.open(i, 4.35)
    })
  }
  hit(key: number, damage: number, heavy: boolean) {
    const a = this.action
    if (a.hp <= 0) return false
    if (key === -2 && a.vulnerable) {
      // A grounded fist conducts poorly while both of its shunts are intact.
      const shunts = this.pods.filter((p) => p.hp > 0).length
      const value = Math.round(damage * (1.15 - (heavy ? 0.1 : 0.22) * shunts))
      a.flash = 1
      a.hp = Math.max(0, Math.round(a.hp * maxHp) - value) / maxHp
      this.emit('hit', key, a, value)
      return true
    }
    const i = -3 - key,
      pod = this.pods[i]
    if (!pod || !pod.open || pod.hp <= 0) return false
    pod.hp = Math.max(0, pod.hp - damage)
    pod.flash = 1
    this.emit('hit', key, pod, damage)
    if (pod.hp === 0) {
      pod.open = false
      a.hp = Math.max(0, Math.round(a.hp * maxHp) - Math.round(maxHp * 0.165)) / maxHp
      a.flash = 1
      this.emit('break', key, pod, Math.round(maxHp * 0.165))
      // Bait a discharge by the pod or force its hatch with a pulse.
      this.aim(pod)
      this.phase('stun', 2.45)
      this.rings.length = 0
    }
    return true
  }
  private wave() {
    this.rings.push({ reach: 0, struck: false, key: this.nextRing-- })
    this.emit('wave', -2, center)
  }
  private change(g: Tide, hurt: Impact) {
    const a = this.action
    switch (a.phase) {
      case 'wake':
      case 'stun':
      case 'wave':
        this.target(g.kit.lure ?? g.p)
        break
      case 'tell':
        this.phase('slam', this.chain ? 0.29 : 0.38)
        break
      case 'slam': {
        this.emit('slam', -2, a)
        if (dist(g.p, a) < this.size) hurt(a, 32, 'slam')
        this.pods.forEach((pod, i) => {
          if (dist(pod, a) < this.size + 0.55) this.open(i, 3.8)
        })
        this.followUp = this.rage && !this.chain
        if (this.followUp) {
          // A short recovery still lets the player recognize the second tell.
          this.phase('recover', 0.72)
        } else this.phase('recover', this.chain ? 2.96 : 2.55)
        break
      }
      case 'recover':
        if (this.followUp) {
          this.target(g.kit.lure ?? g.p, true)
        } else {
          this.phase('wave', this.rage ? 2.72 : 2.08)
        }
        break
    }
  }
  private get size() {
    return this.chain ? 2.15 : 2.62
  }
  step(g: Tide, dt: number, threats: QuayThreat[], hurt: Impact) {
    const a = this.action
    if (a.hp > 0 && a.hp <= 0.5 && !this.rage) {
      this.rage = true
      this.emit('rage', -2, a)
    }
    a.flash = Math.max(0, a.flash - dt * 4.8)
    this.pods.forEach((pod, i) => {
      pod.flash = Math.max(0, pod.flash - dt * 4.8)
      this.doors[i] = Math.max(0, this.doors[i] - dt)
      pod.open = this.doors[i] > 0 && pod.hp > 0
    })
    const prev = a.progress
    a.progress = Math.min(1, prev + dt / this.duration)
    if (a.phase === 'wave') {
      if (prev < 0.5 && a.progress >= 0.5) this.wave()
      if (this.rage && prev < 0.888 && a.progress >= 0.888) this.wave()
    }
    if (a.progress >= 1) this.change(g, hurt)
    a.vulnerable =
      (a.phase === 'recover' && !this.followUp && a.progress < 0.8) ||
      (a.phase === 'stun' && a.progress >= 0.18 && a.progress < 0.84)
    if (a.phase === 'tell' || a.phase === 'slam') {
      const eta = (1 - a.progress) * this.duration + (a.phase === 'tell' ? (this.chain ? 0.29 : 0.38) : 0)
      threats.push({
        key: -2,
        kind: 'slam',
        x: a.x,
        z: a.z,
        yaw: 0,
        arc: 2 * Math.PI,
        reach: this.size,
        radius: this.size,
        progress: a.phase === 'tell' ? a.progress * 0.7 : 0.7 + 0.3 * a.progress,
        eta,
        live: a.phase === 'slam',
      })
    }
    const waveAt = a.progress < 0.5 ? 0.5 : this.rage ? 0.888 : 0
    if (a.phase === 'wave' && a.progress < waveAt) {
      threats.push({
        key: this.nextRing,
        kind: 'wave',
        ...center,
        yaw: 0,
        arc: Math.PI * 2,
        reach: 0,
        radius: 0.52,
        eta: (waveAt - a.progress) * this.duration + dist(g.p, center) / 7.6,
        progress: waveAt === 0.5 ? a.progress * 2 : (a.progress - 0.5) / 0.388,
        live: false,
      })
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i]
      ring.reach += dt * 7.6
      const delta = dist(g.p, center) - ring.reach
      if (!ring.struck && Math.abs(delta) < 0.52) {
        ring.struck = true
        if (g.leap.y < 0.46) hurt(center, 19, 'wave')
      }
      if (ring.reach > 21) {
        this.rings.splice(i, 1)
        continue
      }
      threats.push({
        key: ring.key,
        kind: 'wave',
        ...center,
        yaw: 0,
        arc: Math.PI * 2,
        reach: ring.reach,
        radius: 0.52,
        eta: delta / 7.6,
        progress: ring.reach / 21,
        live: true,
      })
    }
  }
}
