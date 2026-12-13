import { blocks, clamp, obstacles, open, props } from './port'
import { parking } from './port-parking'
import { line } from './story'
import { plan, remember } from './street-work'
import type { Tide, Port } from './tide'

// The coordinates of the machinery and the collision surfaces are sampled
// from one clock, including after a dropped frame or a pause.
export const gaps = [
  { x: 22, z: 0, name: line('Рыбный рынок', 'Fischmarkt', 'Fish market') },
  { x: -65, z: 0, name: line('Старый паром', 'Alte Fähre', 'Old ferry') },
  { x: 65, z: 0, name: line('Ледокол', 'Eisbrecher', 'Icebreaker') },
]
export type Deck = {
  id: number
  lane: number
  x: number
  z: number
  y: number
  a: number
  b: number
  submerged: boolean
  warn: number
}
export function belayed(p: Pick<Port, 'fitted'> | undefined, lane: number) {
  const rig = p && plan(p.fitted, 3)
  return (rig === 2 && lane === 1) || (rig === 3 && lane === 2)
}
export function floatAt(id: number, t: number, p?: Pick<Port, 'fitted'>): Deck {
  const lane = Math.floor(id / 3),
    slot = (id % 3) - 1
  const centre = slot === 0,
    dir = slot === 1 ? -1 : 1
  const fixed = belayed(p, lane)
  const u = fixed
    ? 0
    : lane === 0
    ? 0.34 * Math.sin(t * 0.81 + slot * 2)
    : lane === 1
    ? (centre ? 2.36 : 1.04) * Math.sin(t * 1.14 + slot * 1.08)
    : 1.81 * Math.cos(t * 1.24 + slot * 1.7)
  const lift = Math.sin(t * 1.71 + id * 3) * 0.07
  const drop = !fixed && lane === 2 && centre ? clamp((Math.cos(t * 1.33) - 0.19) * 2.65, 0, 1) : 0
  return {
    id,
    lane,
    x: gaps[lane].x + u,
    z: slot * (3.92 + (lane ? 0.27 * Math.cos(t * 1.54 + dir) : 0)),
    y: 0.32 + (centre ? 0.44 : 0.04) + lift - drop * 2.7,
    a: [1.83, 1.53, 1.35][lane],
    b: lane === 2 ? 1.13 : 1.31,
    submerged: drop > 0.65,
    warn: !fixed && lane === 2 && centre ? clamp((Math.cos(t * 1.33 + 0.67) + 0.32) * 1.8, 0, 1) : 0,
  }
}
// Every point that a jumper can reach beside a pontoon must have water
// under it. The narrower radius for showing the hint is purely visual.
const channel = (x: number) => gaps.findIndex((q) => Math.abs(x - q.x) < 6.5)
export const buoy = (p: Port) => gaps.findIndex((g) => Math.abs(p.x - g.x) < 5.2 && Math.abs(p.z) < 13.7)
// A checkpoint made before both water tests agreed can actually be on
// the phantom floor. Only the two old strips need relocation. Leave valid
// ground, tunnels and all story or inventory values untouched.
export function recoverBank(p: Port) {
  if (p.below || Math.abs(p.z) >= 7.88) return
  const gap = gaps[channel(p.x)]
  if (!gap || Math.abs(p.x - gap.x) < 5.2) return
  const bridge = !!(p.power & 32)
  const z = p.z < 0 ? -8.33 : 8.33
  for (let i = 0; i <= 32; i++) {
    const x = p.x + ((gap.x - p.x) * i) / 32
    if (open(x, z, bridge)) {
      p.x = x
      p.z = z
      return
    }
  }
}

export const pontoon = (p: Port) => p.out < 0 && p.escort < 0 && p.job < 0 && !p.ride && !p.below && !p.room
const heights = obstacles.map((_, i) => {
  if (i < blocks.length) return 50
  if (i < blocks.length + props.length) {
    const kind = props[i - blocks.length].kind
    return kind === 'bench' ? 0.78 : kind === 'crate' ? 0.92 : 50
  }
  const car = parking[i - blocks.length - props.length - 1]
  return car ? [1.22, 1.31, 1.74, 1.04, 1.42][car.kind] : 50
})
export class Leap {
  y = 0
  vy = 0
  air = false
  landing = 0
  flight = 0
  kicked = false
  flare = 0
  deck = -1
  lane = -1
  origin = 0
  crossed = 0
  started = 0
  private safeX = 0
  private safeZ = 58
  private grace = 0
  private queued = 0
  private pressed = false
  private time = 0
  private oldSupport = 0
  get elevated() {
    return this.air || this.y !== 0 || this.deck >= 0
  }
  get canRide() {
    return !this.elevated && this.lane < 0
  }
  saved(p: Port) {
    return this.elevated || this.lane >= 0 ? { ...p, x: this.safeX, z: this.safeZ } : p
  }
  anchor(x: number, z: number, held = false) {
    this.reset()
    this.safeX = x
    this.safeZ = z
    this.pressed = held
  }
  reset() {
    this.y = this.vy = this.landing = this.flight = this.grace = this.queued = this.origin = this.crossed = 0
    this.air = this.pressed = this.kicked = false
    this.flare = 0
    this.deck = this.lane = -1
  }
  private fall(g: Tide) {
    const p = g.p
    this.reset()
    p.x = this.safeX
    p.z = this.safeZ
    g.vx = g.vz = g.speed = 0
    g.impact = 0.22
    g.grace = 2.2
    g.stamina = Math.max(0, g.stamina - 18)
    g.inform({
      message: line(
        'Спасательный трос вернул тебя на берег.',
        'Die Rettungsleine bringt dich ans Ufer.',
        'The safety line pulled you back to shore.'
      ),
      fx: 'boom',
    })
  }
  start(g: Tide, dt: number, jump: boolean) {
    const p = g.p
    this.time = p.clock
    if (p.ride || p.below || p.room) {
      this.reset()
      return
    }
    this.landing = Math.max(0, this.landing - dt)
    this.flare = Math.max(0, this.flare - dt)
    const kick =
      jump &&
      !this.pressed &&
      this.air &&
      !this.kicked &&
      this.flight > 0.15 &&
      this.y >= 0 &&
      g.stamina >= 18 &&
      Boolean(p.cleared & (1 << 10))
    if (kick) {
      this.kicked = true
      this.queued = this.grace = 0
      this.vy = 6.9
      this.flare = 0.34
      g.stamina -= 18
    }
    this.queued = !kick && jump && !this.pressed ? 0.154 : Math.max(0, this.queued - dt)
    this.pressed = jump
    if (this.deck >= 0) {
      const was = floatAt(this.deck, this.time - dt, p),
        now = floatAt(this.deck, this.time, p)
      p.x += now.x - was.x
      p.z += now.z - was.z
      this.y = now.y
      if (now.submerged) {
        this.fall(g)
        return
      }
    }
    if (!this.elevated && this.lane < 0) {
      this.safeX = p.x
      this.safeZ = p.z
    }
    this.oldSupport = this.y
    this.grace = Math.max(0, this.grace - dt)
    if (this.queued > 0 && (!this.air || this.grace > 0) && this.landing < 0.135) {
      this.air = true
      this.queued = this.grace = this.landing = 0
      this.flight = 0
      this.vy = 8.8
      this.deck = -1
      this.started = this.time
    }
    if (this.air) {
      this.flight += dt
      this.vy -= 21.3 * dt
      this.y += this.vy * dt
    }
  }
  // Walking tests keep the original collision radius. While jumping, only
  // objects lower than the feet may be passed. Companions cannot take this path.
  free(g: Tide, x: number, z: number) {
    const p = g.p
    if (!this.elevated || p.escort >= 0 || p.out >= 0) return open(x, z, g.bridge)
    if (Math.abs(x) > 92.62 || Math.abs(z) > 83.62) return false
    if (Math.abs(z) < 7.88 && !(Math.abs(Math.abs(x) - 44) < 4.02 || (g.bridge && Math.abs(x) < 4.02))) {
      if (!pontoon(p) || channel(x) < 0) return false
    }
    // Only the bank has a vertical face. During the last airborne tick on
    // a street, y can briefly be negative before end() resolves contact.
    // Treating that as a wall erased the full horizontal velocity on landing.
    if (this.lane >= 0 && this.y < -0.01 && Math.abs(z) >= 7.88) return false
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i]
      if (
        Math.abs(x - o.x) < o.a + 0.38 &&
        Math.abs(z - o.z) < o.b + 0.38 &&
        Math.max(this.oldSupport, this.y) + 0.04 < heights[i]
      )
        return false
    }
    return true
  }
  end(g: Tide) {
    const p = g.p
    if (p.below || p.room || p.ride || (!this.elevated && this.lane < 0)) return
    let solid = 0,
      id = -1
    const gap = this.lane >= 0 ? this.lane : channel(p.x)
    const water = gap >= 0 && Math.abs(p.z) < 7.88
    if (water) {
      if (this.lane < 0) {
        this.lane = gap
        this.origin = Math.sign(this.safeZ)
        this.crossed = 0
      }
      solid = -4
      for (let i = this.lane * 3; i < this.lane * 3 + 3; i++) {
        const q = floatAt(i, this.time, p)
        if (
          !q.submerged &&
          Math.abs(p.x - q.x) < q.a + 0.12 &&
          Math.abs(p.z - q.z) < q.b + 0.12 &&
          (this.deck === i || this.oldSupport >= q.y - 0.08)
        ) {
          solid = q.y
          id = i
          break
        }
      }
    } else if (p.out < 0 && p.escort < 0) {
      for (let i = blocks.length; i < obstacles.length; i++) {
        const o = obstacles[i]
        if (heights[i] < 10 && Math.abs(p.x - o.x) < o.a + 0.38 && Math.abs(p.z - o.z) < o.b + 0.38)
          solid = Math.max(solid, heights[i])
      }
    }
    if (water && this.y < -1.02) {
      this.fall(g)
      return
    }
    if (!this.air && this.y > solid + 0.12) {
      this.air = true
      this.flight = 0.46
      this.grace = 0.107
      this.deck = -1
    }
    if (!this.air || (this.vy <= 0 && this.y <= solid + 0.004)) {
      if (this.air) this.landing = 0.18
      this.y = solid
      this.vy = 0
      this.air = this.kicked = false
      this.deck = id
      this.grace = 0
      if (id >= 0) this.crossed |= 1 << id % 3
      if (!water && this.lane >= 0) {
        const lane = this.lane
        if (this.origin !== Math.sign(p.z) && this.crossed) {
          if (belayed(p, lane)) remember(p, 3)
          const full = this.crossed === 7
          if (full && !(p.ferries & (1 << lane))) {
            if (p.course === 5 + lane) p.course = 0
            p.ferries |= 1 << lane
            p.reserve++
            g.gain(140, 90)
            g.inform({
              message: line(
                'Все три генератора · +1 батарея, +90 ₡',
                'Alle drei Generatoren · +1 Zelle, +90 ₡',
                'All three generators · +1 cell, +90 ₡'
              ),
              fx: 'coin',
            })
          } else if (!full && !(p.ferries & (1 << lane))) {
            g.inform({
              message: line(
                'Коснись всех трёх платформ за одну переправу.',
                'Berühre alle drei Plattformen auf einer Überfahrt.',
                'Touch all three platforms in one crossing.'
              ),
              fx: 'select',
            })
          }
        }
        this.lane = -1
        this.origin = this.crossed = 0
      }
    }
  }
}
