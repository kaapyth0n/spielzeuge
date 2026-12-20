import { blocks, clamp, dist, mix, open, turn, type Point } from './port'
import { launch, locals, radius, rings, roofEquipment, roofs, windAt, type Roof } from './loft-plan'
import { line } from './story'
import { script } from './voice-lines'
import type { Tide, DriverInput } from './tide'

// The wing uses the same horizontal axes, turning convention and world clock
// as walking. Ground play never consults these raised collision surfaces.
const inside = (r: Roof, x: number, z: number) => Math.abs(x - r.x) < r.a && Math.abs(z - r.z) < r.b
const surfaces = blocks.map((b, i) => {
  const r = roofs.find((q) => q.block === i)
  return { x: b.x, z: b.z, a: b.w * 0.5, b: b.d * 0.5, y: r?.y ?? b.h + 2.35, roof: r }
})
const dxz = (x: number, z: number) => Math.hypot(x, z)
const compatible = (g: Tide) => {
  const p = g.p
  return !(
    p.room ||
    p.ride ||
    p.below ||
    p.radio.on ||
    g.battle.active ||
    p.out >= 0 ||
    p.escort >= 0 ||
    p.train >= 0 ||
    p.job >= 0
  )
}
export const nearUpdraft = (g: Tide, d = 2.1) =>
  compatible(g) && !g.loft.active && g.leap.canRide ? launch.find((q) => dist(q, g.p) <= d) : undefined
export const residentAt = (g: Tide) => locals.find((n) => n.roof === g.loft.roof && dist(n, g.p) < 2.1)

function roofClear(r: Roof, x: number, z: number) {
  return !roofEquipment(r, x, z) && !locals.some((q) => q.roof === r.id && dxz(x - q.x, z - q.z) < 0.68)
}
function landable(r: Roof, x: number, z: number) {
  if (roofClear(r, x, z)) return { x, z }
  // Resolve a landing on a resident or the equipment cabinet on its nearest
  // free edge. A walking player must actually walk around both obstacles.
  for (let d = 0.16; d < 3.6; d += 0.16)
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8,
        u = x + Math.sin(a) * d,
        v = z + Math.cos(a) * d
      if (inside(r, u, v) && roofClear(r, u, v)) return { x: u, z: v }
    }
  return { x: r.x, z: r.z }
}
export class Loft {
  active = false
  selected = -1
  roof = -1
  lift = -1
  gliding = false
  bank = 0
  pitch = 0
  flare = 0
  diving = false
  boost = 0
  used = false
  private pressed = false
  private from = 0
  private progress = 0
  private reset = 0
  private last = -1
  private touched = 0
  push = 0
  private grace = 0
  private safe: Point = { x: 0, z: 58 }

  restore(g: Tide) {
    const { p, leap } = g,
      r = roofs[p.loft.deck]
    if (!r || !compatible(g)) {
      p.loft.deck = -1
      return
    }
    this.safe = { x: p.x, z: p.z }
    leap.anchor(p.x, p.z)
    this.active = true
    p.x = p.loft.x
    p.z = p.loft.z
    this.roof = r.id
    leap.y = r.y
  }
  private anchor(g: Tide) {
    const q = g.p.loft
    q.deck = this.roof
    q.x = g.p.x
    q.z = g.p.z
  }
  private enter(g: Tide, id: number) {
    const { p, leap: l } = g
    if (!this.active) {
      this.safe = { x: p.x, z: p.z }
      l.anchor(p.x, p.z)
      this.used = false
      this.touched = 0
      this.last = -1
      g.scan = g.impact = g.lean = g.overdrive = 0
    }
    const repeat = this.active && this.last === id
    this.active = true
    this.roof = -1
    if (p.course >= 22) p.course = 0
    this.lift = id
    this.from = l.y
    this.progress = this.bank = this.pitch = this.push = this.boost = 0
    this.gliding = this.diving = false
    l.air = true
    l.flight = 0
    l.started = p.clock
    l.vy = 8
    g.cameraFree = 0
    // Drifting back into one column is common with a neutral stick. Keep
    // the lift and on-screen guidance without restarting the same voice.
    if (!repeat) g.inform({
      message: script['fm-wind'],
      fx: 'boost',
    })
  }
  private ride(g: Tide, dt: number) {
    const { p, leap: l } = g,
      a = launch[this.lift]
    const height = a.y - this.from
    const span = 0.52 + height / 17
    this.progress = Math.min(1, this.progress + dt / span)
    const t = this.progress
    const k = 1 - Math.exp(-dt * 9)
    p.x = mix(p.x, a.x, k)
    p.z = mix(p.z, a.z, k)
    g.vx = g.vz = g.speed = 0
    g.sprint = false
    if (!g.cameraFree) p.bearing = turn(p.bearing, a.angle, k)
    p.yaw = turn(p.yaw, Math.PI - a.angle, k)
    l.y = this.from + height * (t + t * t - t * t * t)
    l.vy = (height / span) * (1 + 2 * t - 3 * t * t)
    if (t >= 1) {
      this.last = this.lift
      this.lift = -1
      this.reset = 2.1
      this.gliding = true
      l.vy = -1.85
      g.vx = Math.sin(a.angle) * 9.4
      g.vz = -Math.cos(a.angle) * 9.4
      g.stamina = Math.min(g.stamina + 24, 100)
    }
  }
  pulse(g: Tide) {
    if (!this.gliding || this.used || !g.p.loft.quests || this.lift >= 0) return
    this.used = true
    this.push = 1.06
    this.flare = 0.65
    g.inform({
      message: line('Почтовый парус поймал ветер.', 'Postsegel fängt Wind.', 'The mail sail caught a gust.'),
      fx: 'sling',
    })
  }
  private flyOff(g: Tide, jump: boolean) {
    const { leap: l, p } = g
    this.used = false
    this.roof = -1
    this.gliding = true
    this.grace = 0.24
    l.air = true
    l.flight = 0
    l.started = p.clock
    l.vy = jump ? 6.25 : 1.75
    l.landing = 0
    if (g.speed < 0.5) {
      g.vx = Math.sin(p.bearing) * 7.2
      g.vz = -Math.cos(p.bearing) * 7.2
    }
  }
  private walk(g: Tide, dt: number, input: DriverInput, dx: number, dz: number, edge: boolean) {
    const { p } = g,
      r = roofs[this.roof]
    g.sprint = input.sprint && dxz(dx, dz) > 0.1 && g.stamina > 4
    g.stamina = clamp(g.stamina + (g.sprint ? -11 : 13) * dt, 0, 100)
    const speed = g.sprint ? 6.85 : 4.15,
      k = 1 - Math.exp(-dt * 15)
    g.vx = mix(g.vx, dx * speed, k)
    g.vz = mix(g.vz, dz * speed, k)
    if (edge) {
      this.flyOff(g, true)
      // Take-off direction comes from the live stick, even if the body is
      // still facing a courier after the dialogue.
      const length = dxz(dx, dz)
      if (length > 0.1) {
        g.vx = (dx * 9.5) / length
        g.vz = (dz * 9.5) / length
      }
      return
    }
    const x = p.x + g.vx * dt,
      z = p.z + g.vz * dt
    if (roofClear(r, x, p.z)) p.x = x
    else g.vx = 0
    if (roofClear(r, p.x, z)) p.z = z
    else g.vz = 0
    g.speed = dxz(g.vx, g.vz)
    g.walk += g.speed * dt
    if (g.speed > 0.2) p.yaw = turn(p.yaw, Math.atan2(g.vx, g.vz), k)
    if (!inside(r, p.x, p.z)) this.flyOff(g, false)
    else this.anchor(g)
  }
  private touchdown(g: Tide, r: Roof) {
    const { p, leap: l } = g
    this.roof = r.id
    this.touched = 0
    if (this.selected === r.id) this.selected = -1
    Object.assign(p, landable(r, p.x, p.z))
    this.anchor(g)
    l.y = r.y
    l.vy = 0
    l.air = false
    l.landing = 0.18
    this.gliding = this.diving = false
    this.push = this.bank = this.pitch = this.boost = 0
    g.vx *= 0.17
    g.vz *= 0.17
    g.speed = dxz(g.vx, g.vz)
    if (!(p.loft.visits & (1 << r.id))) {
      p.loft.visits |= 1 << r.id
      g.gain(25, 15)
      g.inform({ message: r.name, fx: 'coin' })
    }
  }
  private street(g: Tide) {
    const { p, leap: l } = g
    const clear = (q: Point) => open(q.x, q.z, g.bridge) && (!g.trafficFree || g.trafficFree(q.x, q.z))
    const wet = Math.abs(p.z) < 7.88 && !open(p.x, p.z, g.bridge)
    let safe = clear(p)
    for (let d = 0.14; !safe && !wet && d < 3.2; d += 0.14)
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8
        const q = { x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d }
        if (clear(q)) {
          Object.assign(p, q)
          safe = true
          break
        }
      }
    if (!safe) {
      Object.assign(p, this.safe)
      g.inform({
        message: line(
          'Трос вернул тебя к потоку.',
          'Das Seil bringt dich zum Aufwind zurück.',
          'The line pulled you back to the updraft.'
        ),
        fx: 'snap',
      })
    } else if (l.vy < -9) {
      g.stamina = Math.max(0, g.stamina - 26)
      g.impact = 0.22
      g.inform({
        message: line(
          'Жёсткая посадка. Открой крыло пораньше.',
          'Harte Landung. Öffne den Schirm früher.',
          'Hard landing. Open the wing earlier.'
        ),
        fx: 'hit',
      })
    }
    if (p.loft.sealed) {
      p.loft.sealed = false
      g.inform({
        message: line(
          'Письмо цело. Премия за полёт потеряна.',
          'Brief sicher. Flugbonus verloren.',
          'Letter safe. Air bonus lost.'
        ),
        fx: 'select',
      })
    }
    p.loft.deck = -1
    this.selected = -1
    this.active = this.gliding = this.diving = false
    this.roof = this.lift = -1
    this.bank = this.pitch = this.push = this.boost = this.flare = 0
    l.anchor(p.x, p.z, this.pressed)
    l.landing = 0.16
    g.grace = Math.max(1.2, g.grace)
    g.vx = g.vz = g.speed = 0
  }
  private ring(g: Tide, x: number, z: number, y: number) {
    const { p, leap: l } = g
    for (const a of rings) {
      if (dist(p, a) > radius + 1) continue
      const flag = 1 << a.id
      if (this.touched & flag) continue
      const sn = Math.sin(a.angle),
        cs = Math.cos(a.angle)
      const before = (x - a.x) * sn - (z - a.z) * cs,
        after = (p.x - a.x) * sn - (p.z - a.z) * cs
      if (before < 0 === after < 0 || Math.abs(before - after) < 1e-6) continue
      const t = before / (before - after)
      const lateral = (mix(x, p.x, t) - a.x) * cs + (mix(z, p.z, t) - a.z) * sn
      if (dxz(lateral, mix(y, l.y, t) + 0.92 - a.y) > radius) continue
      this.touched |= flag
      this.flare = 0.72
      if (a.id >= 4) this.push = 0.96
      this.boost = 0.75
      g.stamina = Math.min(100, g.stamina + 22)
      if (!(p.loft.rings & flag)) {
        p.loft.rings |= flag
        g.gain(36, 28)
        if (p.loft.rings === 4095) {
          p.reserve++
          g.inform({
            message: line(
              'Сеть ветра замкнута! +1 батарея',
              'Windnetz komplett! +1 Zelle',
              'All wind rings linked! +1 cell'
            ),
            fx: 'coin',
          })
        } else g.inform({ message: line('Кольцо · +28 ₡', 'Ring · +28 ₡', 'Ring · +28 ₡'), fx: 'sling' })
      }
    }
  }
  private free(x: number, z: number, y: number) {
    if (Math.abs(x) > 92.6 || Math.abs(z) > 83.6) return false
    for (const r of surfaces) {
      if (Math.abs(x - r.x) > r.a + 0.33 || Math.abs(z - r.z) > r.b + 0.33) continue
      if (y + 0.04 < r.y) return false
      if (r.roof && inside(r.roof, x, z) && y < r.y + (r.roof.id === 10 ? 13 : 2.58) && roofEquipment(r.roof, x, z))
        return false
    }
    return true
  }
  private air(g: Tide, dt: number, input: DriverInput, dx: number, dz: number, edge: boolean) {
    const { p, leap: l } = g
    if (edge && this.grace <= 0) {
      this.gliding = !this.gliding
      if (!this.gliding) this.push = 0
      this.grace = 0.16
    }
    const { x, z } = p,
      y = l.y
    const wind = windAt(g)
    const stick = dxz(dx, dz)
    this.diving = this.gliding && input.sprint && stick > 0.1 && g.stamina > 3
    g.sprint = this.diving
    g.stamina = clamp(g.stamina + (this.diving ? -16 : 6) * dt, 0, 100)
    const speed = this.gliding ? (this.diving ? 19.9 : 12.9) + (this.boost ? 2.45 : 0) : 7
    const k = 1 - Math.exp(-dt * (this.gliding ? 6.25 : 3.85))
    const weight = this.gliding ? 1 : 0.24
    g.vx = mix(g.vx, dx * speed + wind.x * weight, k)
    g.vz = mix(g.vz, dz * speed + wind.z * weight, k)
    const sink = this.diving ? 6.45 : 2.78 + (1 - stick) * 1.58
    const vy = this.push ? 5.9 : -sink
    l.vy = this.gliding
      ? l.vy > vy + 0.05 && !this.push
        ? Math.max(vy, l.vy - dt * 14)
        : mix(l.vy, vy, 1 - Math.exp(-dt * 8))
      : Math.max(-19, l.vy - 21 * dt)
    l.y += l.vy * dt
    const u = p.x + dt * g.vx,
      v = p.z + dt * g.vz
    if (this.free(u, p.z, y)) p.x = u
    else g.vx = 0
    if (this.free(p.x, v, y)) p.z = v
    else g.vz = 0
    g.speed = dxz(g.vx, g.vz)
    const desired = g.speed > 0.74 ? Math.atan2(g.vx, g.vz) : p.yaw
    const delta = turn(p.yaw, desired, 1) - p.yaw
    this.bank = mix(this.bank, clamp(-delta * 0.85, -0.68, 0.68), k)
    this.pitch = mix(this.pitch, clamp(-l.vy / 17, -0.37, 0.57), k)
    p.yaw = turn(p.yaw, desired, k)
    if (this.gliding) this.ring(g, x, z, y)
    // A folded wing must be able to leave a beacon even with a neutral stick.
    for (const a of launch)
      if (
        this.gliding &&
        (a.id !== this.last || this.reset === 0) &&
        l.y < a.y - 3 &&
        dist(a, p) < (p.loft.beacons & (1 << a.id) ? 5.45 : 2.72)
      ) {
        this.enter(g, a.id)
        return
      }
    for (const r of surfaces) {
      if (Math.abs(p.x - r.x) > r.a + 0.32 || Math.abs(p.z - r.z) > r.b + 0.32) continue
      if (
        r.roof &&
        inside(r.roof, p.x, p.z) &&
        roofEquipment(r.roof, p.x, p.z) &&
        l.y < r.y + (r.roof.id === 10 ? 13 : 2.58)
      ) {
        p.x = r.x - r.a + 2.72
        g.vx = 2.3
      }
      if (l.vy > 0 || l.y > r.y + 0.018 || y < r.y - 0.05) continue
      if (r.roof) {
        p.x = clamp(p.x, r.x - r.a + 0.46, r.x + r.a - 0.46)
        p.z = clamp(p.z, r.z - r.b + 0.46, r.z + r.b - 0.46)
        this.touchdown(g, r.roof)
      } else {
        // A convex canopy sheds the wing rather than supporting walking.
        // Even a neutral stick slides off the nearest edge.
        l.y = r.y
        l.vy = 0
        this.gliding = true
        if (stick < 0.1) {
          if (r.a - Math.abs(p.x - r.x) < r.b - Math.abs(p.z - r.z)) g.vx = 3.8 * (Math.sign(p.x - r.x) || 1)
          else g.vz = 3.8 * (Math.sign(p.z - r.z) || 1)
        }
      }
      return
    }
    if (l.y <= 0) this.street(g)
  }
  tick(g: Tide, dt: number, input: DriverInput) {
    const { p, leap: l } = g
    const edge = !!input.jump && !this.pressed
    this.pressed = !!input.jump
    if (!this.active) {
      if (!edge) return false
      const a = nearUpdraft(g)
      if (!a) return false
      this.enter(g, a.id)
    }
    this.flare = Math.max(0, this.flare - dt)
    this.grace = Math.max(0, this.grace - dt)
    this.reset = Math.max(0, this.reset - dt)
    this.push = Math.max(0, this.push - dt)
    this.boost = Math.max(0, this.boost - dt)
    g.impact = Math.max(0, g.impact - dt)
    l.landing = Math.max(0, l.landing - dt)
    l.flight = l.air ? l.flight + dt : 0
    const c = Math.cos(p.bearing),
      s = Math.sin(p.bearing),
      length = Math.max(1, dxz(input.x, input.z))
    const dx = (input.x * c - input.z * s) / length,
      dz = (input.x * s + input.z * c) / length
    if (this.lift >= 0) this.ride(g, dt)
    else if (this.roof >= 0) this.walk(g, dt, input, dx, dz, edge)
    else this.air(g, dt, input, dx, dz, edge)
    return true
  }
}
