import { dist, lineOfSight, type Point } from './port'
import { advance, inArc, pose, slide, stun, unit, type Unit, type Cue, type Squad } from './quay-squad'
import type { QuayInput, QuayMove, QuayThreat } from './quay-types'
import type { Tide } from './tide'
import type { Warden } from './quay-warden'

type Strike = { move: QuayMove; wind: number; end: number; damage: number; reach: number; arc: number; lunge: number }
type Blow = Strike & { heavy: boolean; force: boolean; landed: boolean; spent: boolean; chain: number }
type Target = Point & { key: number }
const light: Strike[] = [
  { move: 'jab', wind: 0.128, end: 0.36, damage: 14, reach: 1.9, arc: 1.96, lunge: 0.32 },
  { move: 'cross', wind: 0.16, end: 0.398, damage: 19, reach: 2.05, arc: 2.35, lunge: 0.47 },
  { move: 'kick', wind: 0.22, end: 0.63, damage: 29, reach: 2.39, arc: 2.91, lunge: 0.54 },
]
const strong: Strike = { move: 'heavy', wind: 0.284, end: 0.74, damage: 31, reach: 2.21, arc: 2.47, lunge: 0.54 }
const airborne: Strike = { move: 'kick', wind: 0.175, end: 0.583, damage: 25, reach: 2.45, arc: 2.9, lunge: 0.65 }
const scales = [1, 0.89, 1.08]
const might = [1, 1.16, 0.94]
const facing = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z)
export class Player {
  unit = unit(-1, -1, 0, 0)
  speed = 1
  combo = 0
  charge = 0
  target = -1
  private swing: Blow | null = null
  private link = 0
  private queue = 0
  private command: 'J' | 'K' | 'L' | null = null
  private nextDodge = 0
  private nextParry = 0
  private nextJab = 0
  private riposte = 0
  private guarding = false
  private airStrike = false
  private squad: Squad
  private warden: Warden
  private emit: Cue
  constructor(squad: Squad, warden: Warden, emit: Cue) {
    this.squad = squad
    this.warden = warden
    this.emit = emit
  }
  reset() {
    this.speed = 1
    this.combo =
      this.charge =
      this.link =
      this.queue =
      this.riposte =
      this.nextDodge =
      this.nextParry =
      this.nextJab =
        0
    this.target = -1
    this.swing = this.command = null
    this.guarding = this.airStrike = false
    Object.assign(this.unit, unit(-1, -1, 0, 0))
  }
  follow(g: Tide, idle: boolean) {
    const h = this.unit
    h.x = g.p.x
    h.z = g.p.z
    if (idle) h.yaw = g.p.yaw
    h.model = g.crew.hero
    h.speed = g.speed
    h.hp = g.p.integrity
  }
  press(i: QuayInput, last: QuayInput) {
    const cmd = i.guard && !last.guard ? 'L' : i.heavy && !last.heavy ? 'K' : i.attack && !last.attack ? 'J' : null
    if (cmd) {
      this.command = cmd
      this.queue = cmd === 'L' ? 0.146 : 0.192
    }
  }
  hurt(g: Tide, source: Point, damage: number, kind: QuayThreat['kind']) {
    const h = this.unit
    if (h.dodge > 0 || h.resist > 0 || h.hp <= 0 || g.kit.evade > 0) return
    const front = inArc(h, h.yaw, source, 3.8)
    const guardable = kind === 'rush' || kind === 'jab' || kind === 'heavy'
    if (guardable && h.perfect > 0 && this.guarding) {
      this.squad.parry(source as Unit)
      this.emit('parry', (source as Unit).key, h)
      h.perfect = 0
      this.guarding = false
      this.riposte = 1.22
      h.resist = 0.37
      h.guard = 1
      g.stamina = Math.min(100, g.stamina + 22)
      h.yaw = facing(h, source)
      pose(h, 'parry', 0.21)
      return
    }
    // A precise parry above keeps the mirror for the next contact. The
    // automatic catch does not award the manual parry's free counter.
    if (kind !== 'wave' && g.kit.reflect(g)) {
      if (guardable || kind === 'sweep') this.squad.parry(source as Unit)
      h.resist = 0.19
      this.emit('block', h.key, h)
      return
    }
    const blocked = this.guarding && front && guardable
    const heavy = kind === 'heavy' || kind === 'slam'
    if (blocked) {
      const drain = heavy ? 33 : 15
      h.guard = Math.max(0, h.guard - (heavy ? 0.79 : 0.37))
      h.recover = 1.3
      if (h.guard > 0 && g.stamina >= drain) {
        g.stamina -= drain
        h.resist = 0.19
        this.emit('block', h.key, h)
        return
      }
      this.emit('break', h.key, h)
      g.stamina = Math.max(0, g.stamina - drain)
    }
    const amount = Math.max(3, damage - Number(h.model === 1) * 2 - g.crew.gear[2])
    h.hp = g.p.integrity = Math.max(0, g.p.integrity - amount)
    g.damage = 5
    g.flash = 0.32
    h.flash = 1
    h.resist = 0.63
    g.grace = Math.max(0.65, g.grace)
    this.emit('hurt', h.key, h, amount)
    this.guarding = false
    this.swing = null
    this.combo = this.charge = this.queue = this.riposte = h.perfect = 0
    const n = facing(source, h)
    h.vx = Math.sin(n) * (heavy ? 13 : 6.3)
    h.vz = Math.cos(n) * (heavy ? 13 : 6.3)
    stun(h, blocked ? 'stun' : 'hurt', blocked ? 0.59 : heavy ? 0.36 : 0.223)
    this.speed = 0
  }
  private acquire(i: QuayInput) {
    const h = this.unit
    let best = Infinity,
      aim: Target | undefined
    const test = (enemy: Point, key: number) => {
      const d = dist(enemy, h)
      if (d > 11 || !lineOfSight(h, enemy)) return
      // Movement input biases the nearest opponent. With neutral input the
      // player keeps their previous target until a closer one approaches.
      const forward = ((enemy.x - h.x) * i.x + (enemy.z - h.z) * i.z) / Math.max(0.01, d)
      const score = d - 1.42 * forward - (key === this.target ? 0.32 : 0) - (key === -2 ? 0.41 : 0)
      if (score >= best) return
      best = score
      aim = { x: enemy.x, z: enemy.z, key }
    }
    for (const a of this.squad.team) if (a.hp > 0) test(a, a.key)
    if (this.warden.action.vulnerable) test(this.warden.action, -2)
    this.warden.pods.forEach((pod, j) => {
      if (pod.open) test(pod, -3 - j)
    })
    this.target = aim?.key ?? -1
    if (aim) h.yaw = facing(h, aim)
    else if (Math.hypot(i.x, i.z) > 0.05) h.yaw = Math.atan2(i.x, i.z)
    return aim
  }
  private strike(g: Tide, i: QuayInput, heavy: boolean, charged: boolean, repeated = false) {
    const h = this.unit,
      air = g.leap.air
    const chain = !repeated && this.link > 0 && this.combo < 3 && !air ? this.combo + 1 : 1
    const assisted = this.riposte > 0
    const cost = assisted ? 0 : heavy ? (charged ? 23 : 16) : air ? 11 : chain === 1 ? 9 : 6
    if (g.stamina < cost || (air && this.airStrike)) return
    const target = this.acquire(i)
    g.stamina -= cost
    const s: Blow = {
      ...(air ? airborne : heavy ? strong : light[chain - 1]),
      heavy,
      force: assisted || charged,
      chain,
      landed: false,
      spent: false,
    }
    if (air) {
      this.airStrike = true
      if (heavy) {
        s.move = 'heavy'
        s.arc = 2 * Math.PI
        s.damage = 32
        s.reach = 2.15
        s.wind = Math.max(
          0.11,
          Math.min(0.5, (g.leap.vy + Math.sqrt(Math.max(0, g.leap.vy ** 2 + 42.6 * g.leap.y))) / 21.3)
        )
        s.end = s.wind + 0.32
      }
    } else if (charged) {
      s.wind = 0.195
      s.damage = 56
      s.reach = 2.73
      s.lunge = 1.11
      s.arc = 3.55
    } else if (chain === 3) {
      // Three distinct finishers: advancing kick, compact smash, circular cut.
      if (h.model === 0) {
        s.lunge = 1.12
        s.reach = 2.56
      }
      if (h.model === 1) {
        s.move = 'heavy'
        s.damage += 6
        s.heavy = true
      }
      if (h.model === 2) {
        s.move = 'sweep'
        s.arc = 2 * Math.PI
        s.reach = 2.87
      }
      if (heavy) {
        s.arc = h.model === 2 ? 2 * Math.PI : 4.19
        s.damage += 11
        s.force = true
      }
    }
    if (!air) {
      s.wind /= scales[h.model]
      s.end /= scales[h.model]
    }
    if (assisted) {
      s.damage += 20
      s.wind *= 0.61
      s.lunge += 0.64
    }
    s.damage = Math.round(s.damage * might[h.model] * (1 + 0.045 * g.crew.gear[0]))
    if (target) s.lunge = Math.min(s.lunge, Math.max(0, dist(h, target) - (target.key === -2 ? 1.57 : 1.04)))
    this.swing = s
    h.side = chain === 2 ? 1 : -1
    this.guarding = false
    this.queue = h.perfect = this.charge = this.riposte = 0
    pose(h, s.move, s.end, s.wind / s.end)
    this.nextJab = s.end + 0.22
  }
  private contact(g: Tide, s: Blow) {
    const h = this.unit
    const close = (enemy: Point, extra: number) =>
      dist(enemy, h) <= s.reach + extra && inArc(h, h.yaw, enemy, s.arc) && lineOfSight(enemy, h)
    s.spent = true
    const candidates = this.squad.team
      .filter((a) => a.hp > 0 && close(a, 0))
      .sort((a, b) => Number(b.key === this.target) - Number(a.key === this.target) || dist(a, h) - dist(b, h))
    // First hits focus on one opponent. Wide finishers and charged attacks
    // cleave, with the strongest impact going to the marked target.
    const count = s.chain === 3 || s.force || s.arc > 5 ? candidates.length : 1
    for (let i = 0; i < Math.min(candidates.length, count); i++) {
      const damage = i === 0 ? s.damage : Math.round(s.damage * 0.58)
      if (this.squad.hit(candidates[i], h, damage, s.heavy, s.force)) s.landed = true
    }
    const a = this.warden.action
    if (a.vulnerable && close(a, 0.91)) s.landed = this.warden.hit(-2, s.damage, s.heavy || s.force)
    if (!s.landed)
      this.warden.pods.forEach((pod, i) => {
        if (pod.open && close(pod, 0.42) && this.warden.hit(-3 - i, s.damage, s.heavy || s.force)) s.landed = true
      })
    this.combo = s.landed ? s.chain : 0
    this.link = s.landed ? s.end - s.wind + 0.42 : 0
    if (this.combo >= 3) {
      this.emit('combo', h.key, h, this.combo)
      g.stamina = Math.min(100, g.stamina + 7)
    }
  }
  private guard(g: Tide, i: QuayInput) {
    const h = this.unit
    if (Math.hypot(i.x, i.z) > 0.24) {
      const cost = h.model === 2 ? 15 : 19
      if (g.stamina < cost || this.nextDodge > 0) return
      h.dodge = 0.283
      this.nextDodge = h.model === 2 ? 0.52 : 0.64
      g.stamina -= cost
      g.grace = Math.max(g.grace, h.dodge)
      pose(h, 'dodge', 0.402)
      h.yaw = Math.atan2(i.x, i.z)
      this.emit('dodge', h.key, h)
      this.guarding = false
    } else {
      if (!this.nextParry) {
        h.perfect = 0.207
        this.nextParry = 0.55
      }
      this.guarding = true
      pose(h, 'guard', 0.31)
    }
    this.queue = this.charge = 0
    this.swing = null
  }
  separate(g: Tide, dt: number) {
    const h = this.unit
    if (h.dodge > 0) return
    // Resolve overlap progressively, including when a hatch rises under a
    // jumping player. Slide checks the same curbs and cars as city movement.
    const repel = (q: Point, r: number) => {
      const d = dist(q, h)
      if (d >= r) return
      const angle = d < 0.02 ? 0 : facing(q, h)
      const n = Math.min(r - d, 7.8 * dt)
      slide(g, h, Math.sin(angle) * n, Math.cos(angle) * n)
    }
    if (g.leap.y < 1.12) for (const pod of this.warden.pods) if (pod.hp > 0) repel(pod, 0.92)
    const a = this.warden.action
    if ((a.phase === 'recover' && a.progress < 0.8) || (a.phase === 'stun' && a.progress > 0.12 && a.progress < 0.9))
      repel(a, 1.43)
  }
  step(g: Tide, dt: number, i: QuayInput) {
    const h = this.unit
    advance(g, h, dt)
    this.nextParry = Math.max(0, this.nextParry - dt)
    this.nextDodge = Math.max(0, this.nextDodge - dt)
    this.nextJab = Math.max(0, this.nextJab - dt)
    this.riposte = Math.max(0, this.riposte - dt)
    h.perfect = Math.max(0, h.perfect - dt)
    if (!g.leap.air) this.airStrike = false
    if (!h.recover) h.guard = Math.min(1, h.guard + dt * 0.54)
    this.link = Math.max(0, this.link - dt)
    if (this.link === 0) this.combo = 0
    this.queue = Math.max(0, this.queue - dt)
    if (this.queue === 0) this.command = null
    this.speed = 1
    if (h.wound > 0) {
      this.speed = 0
      return
    }
    if (h.move === 'parry' && h.progress < 0.72) {
      this.speed = 0
      return
    }
    if (h.move === 'dodge' && h.progress < 1) {
      this.speed = 0
      const length = h.model === 2 ? 3.48 : 3.24
      const ds = ((length * dt) / 0.402) * (1.72 - 1.44 * h.progress)
      slide(g, h, Math.sin(h.yaw) * ds, Math.cos(h.yaw) * ds)
      return
    }
    if (this.swing) {
      const s = this.swing
      this.speed = g.leap.air ? 0.92 : 0.22
      if (h.timer - dt < s.wind) {
        const dx = ((Math.min(h.timer, s.wind) - Math.max(0, h.timer - dt)) / s.wind) * s.lunge
        slide(g, h, Math.sin(h.yaw) * dx, Math.cos(h.yaw) * dx)
      }
      if (h.timer >= s.wind && !s.spent) this.contact(g, s)
      const cancel =
        s.landed &&
        this.queue > 0 &&
        h.timer >= s.wind + (s.heavy ? 0.21 : 0.105) &&
        (this.command === 'L' || s.chain < 3)
      if (h.timer < s.end && !cancel) return
      this.swing = null
    }
    this.acquire(i)
    if (this.command === 'L' && this.queue > 0 && !g.leap.air) {
      this.guard(g, i)
      if (h.dodge > 0) {
        this.speed = 0
        return
      }
    }
    if (this.charge > 0) {
      this.speed = 0.42
      if (!i.heavy || this.charge >= 1) {
        const charged = this.charge >= 0.74
        this.charge = 0
        this.strike(g, i, true, charged)
      } else {
        this.charge = Math.min(1, this.charge + dt / 0.84)
        if (this.charge >= 0.74 && this.charge - dt / 0.84 < 0.74) this.emit('charge', h.key, h)
      }
      return
    }
    if (this.guarding && ((!i.guard && h.perfect === 0) || g.leap.air)) this.guarding = false
    if (this.guarding) {
      this.speed = 0.48
      return
    }
    if (this.queue > 0 && this.command === 'K') {
      if (i.heavy && !g.leap.air && g.stamina >= 23 && this.link <= 0 && this.riposte <= 0) {
        this.charge = 0.001
        this.queue = 0
        pose(h, 'charge', 0.84)
        this.speed = 0.42
      } else this.strike(g, i, true, false)
    } else if ((this.queue > 0 && this.command === 'J') || (i.attack && !this.nextJab)) {
      this.strike(g, i, false, false, this.queue <= 0)
    }
    if (this.swing) {
      this.speed = g.leap.air ? 0.92 : 0.22
      return
    }
    const move = g.speed > 0.45 ? 'walk' : 'ready'
    if (h.move !== move || h.progress >= 1) pose(h, move, 0.88)
  }
}
