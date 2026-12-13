import { dist, lineOfSight, open, turn, type Point } from './port'
import { packs, type QuayEvent, type QuayFighter, type QuayMove, type QuayThreat } from './quay-types'
import type { Tide } from './tide'

export type Cue = (kind: QuayEvent['kind'], key: number, point: Point, amount?: number) => void
type Strike = 'jab' | 'rush' | 'sweep' | 'heavy'
type Hit = (source: Unit, power: number, kind: Strike) => void
type Swing = { kind: Strike; wind: number; end: number; damage: number; reach: number; radius: number; arc: number }
type Locked = Swing & Point & { spent: boolean }
const attacks: Record<Strike, Swing> = {
  jab: { kind: 'jab', wind: 0.5, end: 1, damage: 14, reach: 2.16, radius: 0.1, arc: 1.88 },
  rush: { kind: 'rush', wind: 0.73, end: 1.71, damage: 19, reach: 5.12, radius: 0.82, arc: 0 },
  heavy: { kind: 'heavy', wind: 0.91, end: 1.85, damage: 27, reach: 2.72, radius: 0.1, arc: 2.46 },
  sweep: { kind: 'sweep', wind: 0.86, end: 1.78, damage: 21, reach: 3.26, radius: 0.1, arc: Math.PI * 2 },
}
const entries = [
  [3, 4],
  [3, 3, 5],
  [4, 5, 3, 4],
]
const facing = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z)
export function inArc(a: Point, yaw: number, b: Point, arc: number) {
  return Math.cos(facing(a, b) - yaw) >= Math.cos(arc * 0.5)
}
export type Unit = QuayFighter & {
  wound: number
  recover: number
  timer: number
  total: number
  cool: number
  vx: number
  vz: number
  count: number
  strike: Locked | null
  resist: number
  perfect: number
  order: number
  dodge: number
  pressure: number
}
export function unit(key: number, pack: number, model: number, order: number): Unit {
  const side = order % 2 === 0 ? -1 : 1
  const { x, z } = packs[pack] ?? { x: 0, z: 0 }
  const role = key < 0 ? 'hero' : model === 3 ? 'rush' : model === 4 ? 'wall' : 'echo'
  const maxHp = key < 0 ? 100 : [93, 139, 112][model - 3] + pack * 13
  return {
    x: x + side * (order < 2 ? 1.64 : 0.78),
    z: z + Math.sign(z) * (order < 2 ? 0.31 : -1.16),
    yaw: z > 0 ? Math.PI : 0,
    hp: maxHp,
    maxHp,
    role,
    key,
    pack,
    model,
    move: 'idle',
    progress: 0,
    impact: 0.52,
    side,
    flash: 0,
    guard: 1,
    speed: 0,
    wound: 0,
    recover: 0,
    timer: 0,
    total: 1,
    cool: 0.32 + order * 0.24,
    vx: 0,
    vz: 0,
    count: 0,
    strike: null,
    resist: 0,
    perfect: 0,
    order,
    dodge: 0,
    pressure: 0,
  }
}
export function pose(a: Unit, move: QuayMove, total: number, impact = 0.5) {
  a.move = move
  a.timer = 0
  a.total = total
  a.impact = impact
  a.progress = 0
}
export function stun(a: Unit, move: 'stun' | 'hurt' | 'down', seconds: number) {
  pose(a, move, seconds)
  a.wound = seconds
  a.strike = null
  a.cool = Math.max(a.cool, seconds + 0.12)
  a.speed = 0
}
export function slide(g: Tide, a: Unit, dx: number, dz: number) {
  const free = (x: number, z: number) =>
    (a.key < 0 ? g.leap.free(g, x, z) : open(x, z, g.bridge)) && (!g.trafficFree || g.trafficFree(x, z))
  if (dx && free(a.x + dx, a.z)) a.x += dx
  if (dz && free(a.x, a.z + dz)) a.z += dz
}
export function advance(g: Tide, a: Unit, dt: number) {
  a.timer += dt
  a.progress = Math.min(1, a.timer / a.total)
  a.flash = Math.max(0, a.flash - dt * 6.8)
  a.wound = Math.max(0, a.wound - dt)
  a.cool = Math.max(0, a.cool - dt)
  a.resist = Math.max(0, a.resist - dt)
  a.recover = Math.max(0, a.recover - dt)
  a.pressure = Math.max(0, a.pressure - dt * 0.72)
  a.dodge = Math.max(0, a.dodge - dt)
  if (Math.abs(a.vx) + Math.abs(a.vz) > 0.02) {
    const ease = Math.exp(-dt * 10)
    slide(g, a, a.vx * (1 - ease) * 0.1, a.vz * (1 - ease) * 0.1)
    a.vx *= ease
    a.vz *= ease
  }
}
function shove(a: Unit, yaw: number, f: number) {
  a.vx = Math.sin(yaw) * f
  a.vz = Math.cos(yaw) * f
}
export class Squad {
  enemies = entries.flatMap((models, i) => models.map((m, j) => unit(i * 4 + j, i, m, j)))
  team: Unit[] = []
  private reserve = 0
  private emit: Cue
  constructor(emit: Cue) {
    this.emit = emit
  }
  reset(pack = -1) {
    this.reserve = 0
    for (const a of this.enemies) {
      const yaw = a.yaw
      Object.assign(a, unit(a.key, a.pack, a.model, a.order))
      if (a.pack === pack) a.yaw = yaw
    }
    this.team = this.enemies.filter((a) => a.pack === pack)
  }
  pulse(p: Point, r: number) {
    for (const a of this.team) {
      if (a.hp <= 0 || dist(a, p) > r || !lineOfSight(a, p)) continue
      a.guard = 0
      a.recover = 2.4
      stun(a, 'stun', Math.max(a.wound, 1.34))
    }
  }
  parry(a: Unit) {
    a.guard = 0
    a.recover = 2.35
    stun(a, 'stun', 1.68)
  }
  hit(a: Unit, p: Point, damage: number, heavy: boolean, force: boolean) {
    const front = inArc(a, a.yaw, p, 2.77)
    const facingGuard = a.role === 'wall' && a.guard > 0 && !a.wound && front && (!a.strike || a.timer < a.strike.wind)
    const block = facingGuard && !force
    const armoured = a.strike && a.timer < a.strike.wind && (a.role !== 'rush' || a.resist > 0)
    // Mobile fighters disengage after repeated frontal hits. They are
    // vulnerable to flanks and to a follow-up after a parry or a pulse.
    if (!a.strike && a.role !== 'wall' && a.pressure >= 1.13 && front && !force && !a.wound && a.guard > 0) {
      this.emit('block', a.key, a)
      this.retreat(a)
      return false
    }
    if (block) {
      a.guard = Math.max(0, a.guard - (heavy ? 1 : 0.085))
      a.recover = 2
      if (a.guard > 0) {
        this.emit('block', a.key, a)
        return false
      }
    }
    const shatter = facingGuard && (force || a.guard === 0)
    if (shatter) {
      a.guard = 0
      a.recover = 2.4
      this.emit('break', a.key, a)
    }
    const value = Math.round(damage * (!front ? 1.24 : shatter ? 0.79 : 1))
    a.hp = Math.max(0, a.hp - value)
    a.pressure += heavy ? 1.84 : 1
    a.flash = 1
    this.emit('hit', a.key, a, value)
    if (a.hp === 0) {
      stun(a, 'down', 0.72)
      shove(a, facing(p, a), 11)
    } else if (shatter || force) {
      stun(a, 'stun', shatter ? 1.16 : 0.75)
      shove(a, facing(p, a), 5.4)
    } else if (a.move !== 'stun' || a.wound <= 0.12) {
      if (!armoured && !a.resist) {
        stun(a, 'hurt', heavy ? 0.37 : 0.16)
        a.resist = 1.55
        shove(a, facing(p, a), heavy ? 7.2 : 1.5)
      }
    }
    return true
  }
  private retreat(a: Unit) {
    a.pressure = 0
    a.dodge = 0.43
    a.cool = 0.41
    pose(a, 'dodge', 0.43)
    const side = a.order % 2 === 0 ? 1 : -1
    shove(a, a.yaw + side * (a.role === 'rush' ? 1.91 : 2.73), 24)
  }
  private start(a: Unit, kind: Strike) {
    const s = attacks[kind]
    a.strike = { ...s, x: a.x, z: a.z, spent: false }
    a.count++
    a.side = a.side === 1 ? -1 : 1
    a.speed = 0
    a.vx = a.vz = 0
    pose(a, kind === 'rush' ? 'dash' : kind, s.end, (s.wind + (kind === 'rush' ? 0.17 : 0)) / s.end)
    // A director meters the start of attacks. The other members still move,
    // creating encirclements without stacking synchronized hits on one frame.
    this.reserve = [1.05, 0.77, 0.58][a.pack]
  }
  private attack(g: Tide, a: Unit, h: Unit, dt: number, threats: QuayThreat[], hurt: Hit) {
    const s = a.strike!
    const rush = s.kind === 'rush'
    const t = a.timer - s.wind
    if (a.timer >= s.end) {
      a.strike = null
      a.cool = a.role === 'echo' ? 1.36 : a.role === 'wall' ? 0.71 : 0.58
      return
    }
    if (t >= 0 && rush && t - dt < 0.3) {
      const step = Math.min(0.3, t) - Math.max(0, t - dt)
      slide(g, a, Math.sin(a.yaw) * step * 13.9, Math.cos(a.yaw) * step * 13.9)
    }
    if (s.spent) return
    if (t >= 0) {
      if (rush) {
        const x = h.x - s.x,
          z = h.z - s.z
        const along = x * Math.sin(a.yaw) + z * Math.cos(a.yaw)
        const across = Math.abs(x * Math.cos(a.yaw) - z * Math.sin(a.yaw))
        if (along >= 0 && along <= s.reach && across < s.radius && dist(a, h) < 1.17 && lineOfSight(a, h)) {
          hurt(a, s.damage, s.kind)
          s.spent = true
        }
        if (t >= 0.3) s.spent = true
      } else {
        s.spent = true
        if (
          dist(a, h) < s.reach &&
          inArc(a, a.yaw, h, s.arc) &&
          lineOfSight(a, h) &&
          !(s.kind === 'sweep' && g.leap.y > 0.44)
        )
          hurt(a, s.damage, s.kind)
      }
    }
    if (!s.spent)
      threats.push({
        key: a.key,
        kind: s.kind,
        x: s.x,
        z: s.z,
        yaw: a.yaw,
        reach: s.reach,
        radius: s.radius,
        arc: s.arc,
        progress: Math.min(1, a.timer / s.wind),
        eta: Math.max(0, -t) + (rush ? Math.max(0, dist(a, h) - 1.17) / 13.9 : 0),
        live: t >= 0,
      })
  }
  private approach(g: Tide, a: Unit, h: Unit, dt: number) {
    const aim = g.kit.bait(g, a, h) ?? h
    const d = dist(a, aim),
      yaw = facing(a, aim),
      wall = a.role === 'wall',
      echo = a.role === 'echo'
    a.yaw = turn(a.yaw, yaw, 1 - Math.exp(-dt * 12))
    const gap = wall ? 2.45 : echo ? 2.98 : 2.04
    const rush = a.role === 'rush' && d > 2.42 && d < 4.96 && a.count % 3 !== 2
    if (!a.cool && !this.reserve && (d < gap || rush) && lineOfSight(a, aim)) {
      a.yaw = yaw
      this.start(a, wall ? 'heavy' : echo ? 'sweep' : rush ? 'rush' : 'jab')
      return
    }
    // Rushers circle out for another pass. Walls hold the shortest line.
    const side = a.order % 2 === 0 ? -1 : 1
    const reset =
      a.role === 'rush' &&
      ((a.cool > 0.13 && a.count > 0 && a.count % 3 !== 2) ||
        (a.order === 1 && a.count === 0 && d < 4 && this.reserve > 0))
    const stop = reset ? 4.28 : wall ? 1.92 : echo ? 2.84 : 1.48
    const stride = wall ? 2.04 : echo ? 2.75 : 3.84
    const strafe = d > 5 || wall ? 0 : side * (echo ? 1.13 : this.reserve > 0.1 ? 3.4 : 1.08)
    const advance = Math.max(-stride, Math.min(stride, (d - stop) * 3.9))
    const dx = Math.sin(yaw) * advance + Math.cos(yaw) * strafe
    const dz = Math.cos(yaw) * advance - Math.sin(yaw) * strafe
    const x = a.x,
      z = a.z
    slide(g, a, dx * dt, dz * dt)
    if (dist(a, { x, z }) < dt * 0.12 && d > gap) slide(g, a, side * dz * dt, -side * dx * dt)
    a.speed = dist(a, { x, z }) / dt
    const move = wall && a.guard > 0 && d < 3 ? 'guard' : a.speed < 0.26 ? 'ready' : a.speed > 2.92 ? 'run' : 'walk'
    if (a.move !== move || a.progress >= 1) pose(a, move, move === 'run' ? 0.43 : 0.76)
  }
  step(g: Tide, h: Unit, dt: number, threats: QuayThreat[], hurt: Hit) {
    this.reserve = Math.max(0, this.reserve - dt)
    for (const a of this.team) {
      advance(g, a, dt)
      if (!a.hp || a.wound || a.dodge > 0) continue
      if (!a.recover) a.guard = Math.min(1, a.guard + dt * 0.62)
      if (a.strike) this.attack(g, a, h, dt, threats, hurt)
      else this.approach(g, a, h, dt)
    }
    // Rooted telegraphs are never displaced by allies or the player.
    for (let i = 0; i < this.team.length; i++) {
      const a = this.team[i]
      if (a.hp <= 0) continue
      for (let j = i + 1; j <= this.team.length; j++) {
        const b = this.team[j] ?? h
        if (!b.hp || (b === h && (g.leap.y > 0.72 || h.dodge > 0))) continue
        const d = dist(a, b)
        if (d >= 0.87) continue
        const k = (0.87 - d) * 0.76,
          heading = facing(a, b),
          dx = Math.sin(heading) * k,
          dz = Math.cos(heading) * k
        if (!a.strike) slide(g, a, -dx, -dz)
        if (!b.strike && !(b === h && a.strike?.kind === 'rush' && a.timer >= a.strike.wind)) slide(g, b, dx, dz)
      }
    }
  }
}
