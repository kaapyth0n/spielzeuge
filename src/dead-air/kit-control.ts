import { type Socket, readKit, unpack } from './kit'
import { line } from './story'
import { dist, pt, mix, turn, lineOfSight, type Point } from './port'
import type { Tide, Guard } from './tide'

export const tether = 6,
  capacity = 3
export const driftMin = 0.22,
  driftMax = 0.83
const gainDistance = 24,
  linkDistance = 6
const timeMirror = 4.5
const timeLure = 5.5
type Fake = Point & { left: number; reward: boolean; visitors: number }

export class StreetKit {
  code = 0
  motion: Socket = 0
  pulse: Socket = 0
  buffer: Socket = 0
  charge = 0
  mirror = 0
  lure?: Fake
  phase = 0
  private phaseLength = 0
  evade = 0
  tow = false
  drift = 0
  launch = 0
  coast = false
  private turnSide = 0
  private settle = 0
  private delay = 0
  private skidCooldown = 0
  private under = false

  resetField() {
    this.mirror = this.phase = this.evade = 0
    this.lure = undefined
    this.tow = false
    this.releaseBike()
  }
  clear() {
    this.resetField()
    this.skidCooldown = this.delay = this.charge = 0
  }
  sync(g: Tide) {
    const code = readKit(g.crew.kit)
    if (code !== this.code) {
      this.clear()
      this.code = code
      const [m, p, b] = unpack(code)
      this.motion = m
      this.pulse = p
      this.buffer = b
    }
    if (this.under !== g.p.below || g.p.room) {
      this.resetField()
      this.under = g.p.below
    }
  }
  tick(g: Tide, dt: number) {
    this.sync(g)
    if (!this.code) return
    this.mirror = Math.max(0, this.mirror - dt)
    this.phase = Math.max(0, this.phase - dt)
    this.evade = Math.max(0, this.evade - dt)
    this.delay = Math.max(0, this.delay - dt)
    this.launch = Math.max(0, this.launch - dt)
    this.skidCooldown = Math.max(0, this.skidCooldown - dt)
    this.settle = Math.max(0, this.settle - dt)
    if (this.lure) {
      this.lure.visitors = 0
      if ((this.lure.left -= dt) <= 0) this.lure = undefined
    }
    if (!g.p.ride) this.releaseBike()
    this.tow = false
  }
  add(n: number) {
    if (this.buffer) this.charge = Math.min(capacity, this.charge + n)
  }
  get regen() {
    return this.buffer === 2 ? 0.5 : 1
  }
  get extraPeriod() {
    return this.buffer === 1 ? 2 : 0
  }
  ready(g: Tide) {
    return this.buffer !== 0 && this.charge >= capacity && g.cooldown > 0 && !this.delay && !g.p.room
  }
  // Returns true only for the repeat socket. The phase socket spends the
  // same bank, but it does not restart a scan or shorten its cooldown.
  second(g: Tide, night: number) {
    if (!this.ready(g)) return false
    this.charge = 0
    this.delay = 0.56
    if (this.buffer === 1) return true
    this.phase = this.phaseLength = night > 0.56 ? 4.5 : 2.5
    this.evade = 0.42
    g.inform({
      message:
        this.phase > 3
          ? line(
              'Ночная фаза. Четыре с половиной секунды.',
              'Nachtphase. Viereinhalb Sekunden.',
              'Night phase. Four and a half seconds.'
            )
          : line(
              'Фаза на две с половиной секунды.',
              'Phase für zweieinhalb Sekunden.',
              'Phase for two and a half seconds.'
            ),
      fx: 'rush',
    })
    return false
  }
  // A modified pulse still reveals nearby archives through the normal scan.
  // It trades the immediate radial stun for exactly one of these two fields.
  deploy(g: Tide) {
    this.delay = 0.56
    if (this.pulse === 1) {
      this.mirror = timeMirror
      g.inform({
        message: g.p.below
          ? line(
              'Экран держит волну. Держитесь вместе.',
              'Schild hält die Welle ab. Bleibt zusammen.',
              'Shield up against the surge. Stay together.'
            )
          : line('Зеркало поймает один удар.', 'Spiegel fängt einen Treffer ab.', 'Mirror will catch one hit.'),
        fx: 'boost',
      })
      return true
    }
    if (this.pulse === 2 && !g.p.below) {
      this.lure = { ...pt(g.p.x, g.p.z), left: timeLure, reward: false, visitors: 0 }
      g.inform({
        message: line('Приманка включена. Уходи с места.', 'Köder aktiv. Weg von hier.', 'Decoy active. Move away.'),
        fx: 'jump',
      })
      return true
    }
    return false
  }
  linked(g: Tide) {
    return !g.tail || g.range <= tether
  }
  protectedWater(g: Tide, group = false) {
    return (this.mirror > 0 || this.phase > 0) && (!group || this.linked(g))
  }
  get fieldFraction() {
    if (this.phase > 0) return this.phase / this.phaseLength
    if (this.mirror > 0) return this.mirror / timeMirror
    return (this.lure?.left ?? 0) / timeLure
  }
  get slideFraction() {
    if (this.launch > 0) return this.launch / 0.62
    if (this.drift < driftMin) return this.drift / driftMin
    return Math.min(this.settle / 0.34, (driftMax - this.drift) / (driftMax - driftMin))
  }
  reflect(g: Tide, group = false) {
    if (this.mirror <= 0 || (group && !this.linked(g))) return false
    this.mirror = 0
    this.add(1)
    g.inform({
      message: line(
        'Зеркало разбито. Удар отражён.',
        'Spiegel zerbrochen. Treffer abgewehrt.',
        'Mirror spent. Hit deflected.'
      ),
      fx: 'clang',
    })
    return true
  }
  // A lure never bends an attack already in flight. Near contact wins over
  // the fake so that staying on the beacon is deliberately unsafe.
  bait(g: Tide, enemy: Point, target: Point) {
    const b = this.lure
    if (!b || dist(enemy, target) < 2.8 || dist(enemy, b) > g.radius + 6 || !lineOfSight(enemy, b)) return
    return b
  }
  distract(g: Tide, d: Guard, target: Point, dt: number) {
    const b = this.bait(g, d, target)
    if (!b) return false
    // Radar shows actual diversions. A closer escort may expose the
    // decoy even when the player alone is out of recognition range.
    b.visitors |= 1 << d.id
    const range = dist(d, b)
    d.alert = d.pursuit = 0
    if (range > 1.1) {
      const k = Math.min(1, (dt * 6.8) / range)
      d.yaw = turn(d.yaw, Math.atan2(b.x - d.x, b.z - d.z), 1 - Math.exp(-dt * 9))
      d.x = mix(d.x, b.x, k)
      d.z = mix(d.z, b.z, k)
    } else if (!b.reward) {
      b.reward = true
      this.add(1)
    }
    return true
  }

  cost(g: Tide) {
    if (g.p.ride) return this.motion === 1 ? 39 : 31
    this.tow = this.motion === 2 && g.p.escort >= 0 && !!g.tail && !g.waiting && this.linked(g)
    return this.tow ? 34 : 20
  }
  travel(g: Tide, d: number) {
    if (!this.buffer || !g.sprint || d <= 0 || g.impact > 0) return
    // Distance travelled on the actual map, never raw throttle or a jump
    // between layers. Pulling a group charges four times as quickly.
    this.add(d / (this.tow ? linkDistance : gainDistance))
  }
  releaseBike() {
    this.drift = this.launch = this.settle = this.turnSide = 0
    this.coast = false
  }
  crash() {
    if (this.motion !== 1) return
    this.releaseBike()
    this.charge = 0
    this.skidCooldown = 0.9
  }
  // Unlike the powered corner exit, this is a coasting turn: the throttle
  // must be lifted, then reapplied to a straight bike before the bank fades.
  steer(g: Tide, dt: number, steer: number, throttle: number, forward: number, held: boolean) {
    if (this.motion !== 1) return
    const sign = Math.sign(steer)
    this.coast = false
    // Let a stick cross neutral (or the rider switch direction keys) on
    // the way out of the turn, without treating that as a cancelled slide.
    if (
      held &&
      !g.exhaustion &&
      !g.impact &&
      this.settle > 0 &&
      this.drift >= driftMin &&
      Math.hypot(steer, throttle) < 0.12
    ) {
      this.coast = true
      return
    }
    if (this.skidCooldown > 0 || g.impact > 0 || !g.sprint || throttle < -0.13) {
      this.drift = this.settle = 0
      return
    }
    if (Math.abs(steer) > 0.58 && throttle < 0.4 && forward > (this.drift > 0 ? 4.4 : 8)) {
      if (this.turnSide !== sign) this.drift = 0
      this.turnSide = sign
      this.drift += dt
      this.settle = 0.34
      this.coast = true
      if (this.drift > driftMax) {
        this.drift = 0
        this.coast = false
        this.skidCooldown = 0.64
      }
      return
    }
    if (!this.settle) this.drift = 0
    if (this.drift >= driftMin && throttle > 0.56 && Math.abs(steer) < 0.42 && forward > 3.9) {
      this.drift = 0
      this.launch = 0.62
      this.skidCooldown = 1.6
      this.add(2)
      g.stamina = Math.min(100, g.stamina + 18)
      g.inform({
        message: line(
          'Рекуперация! Выход на тяге.',
          'Energie zurück. Schub am Ausgang.',
          'Energy recovered. Boost out.'
        ),
        fx: 'rush',
      })
    }
  }
}
