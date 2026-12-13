import { A, B, D, L, R, rng, type Game, type Mode, type Setup } from './engine'
import { drawHud, panel } from './race-art'
import { drawDrive } from './race-drive'
import { drawCanal } from './race-canal'
import { drawDocks } from './race-dock'

export interface Driver {
  id: number
  human: boolean
  s: number
  x: number
  vx: number
  v: number
  boost: boolean
  charge: number
  hit: number
  flash: number
  jump: number
  duck: boolean
  key: number
  pace: number
  place: number
}

export interface Gate {
  s: number
  x: number
  type: 'pad' | 'block' | 'drone'
}
export interface Race {
  gates: Gate[]
  cars: Driver[]
  t: number
  finish: number
  course: (s: number) => number
}

export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))
export const jumpHeight = (p: Driver) => 4 * (p.jump / 49) * (1 - p.jump / 49)

// Station s is travel time at cruising speed in ticks. x is cross-track displacement
// in road half-widths. Both the signs and the collision tests use these coordinates.
export function races(mode: Mode, setup: Setup): Game {
  const { count, seed, power, level, fx } = setup
  const side = mode === 'side'
  const drive = mode === 'drive'
  const rand = rng(seed)
  const finish = (side ? 3130 : drive ? 3500 : 3290) + level * 24
  const phase = rand() * 6
  const course = drive
    ? (s: number) => 4 * Math.sin(s / 102) + 1.6 * Math.sin(s / 54 + phase) + 6 * Math.sin(s / 224)
    : (s: number) => 0.6 * Math.sin(s / 69 + phase) + 0.34 * Math.sin(s / 40) + 0.11 * Math.sin(s / 14)
  const gates: Gate[] = []
  const lanes = [-0.64, 0, 0.64]
  for (let s = 126, n = 0; s < finish - 55; n++) {
    if (side) {
      // A low drone can be slipped under. The same jump that clears a roadblock
      // also catches the floating charge cells just beyond it.
      const drone = n > 0 && rand() < 0.39
      gates.push({ s, x: 0, type: drone ? 'drone' : 'block' })
      if (!drone) gates.push({ s: s + 6, x: 0, type: 'pad' })
      s += 110 + rand() * 59 - level * 2
    } else {
      const bad = n === 0 ? 1 : Math.floor(rand() * 3)
      const good = (bad + (rand() < 0.5 ? 1 : 2)) % 3
      gates.push({ s, x: lanes[bad], type: 'block' })
      if (n > 2 && rand() < 0.18 + level * 0.02) {
        gates.push({ s, x: lanes[3 - good - bad], type: 'block' })
      }
      gates.push({ s, x: lanes[good], type: 'pad' })
      s += 117 + rand() * 45 - level * 2
    }
  }

  const pace = side ? [1.095, 1.01, 0.93] : [1.097, 1.022, 0.983]
  const recharge = (side ? 0.072 : 0.048) + 0.006 * power
  const cars = Array.from(
    { length: count + 3 },
    (_, id): Driver => ({
      id,
      human: id < count,
      s: id < count ? 0 : [23, 12, -13][id - count],
      x: [0, -0.62, 0.62][id < count ? id : (id - count + 1) % 3],
      vx: 0,
      v: 0.42,
      boost: false,
      charge: 72,
      hit: 0,
      flash: 0,
      jump: 0,
      duck: false,
      key: 0,
      pace: id < count ? 1 + power * 0.009 : pace[id - count] + 0.003 * level,
      place: 1,
    })
  )
  const race: Race = { gates, cars, t: 0, finish, course }

  function incident(p: Driver) {
    if (p.hit > 0) return
    p.hit = 39
    p.v *= (side ? 0.46 : 0.4) + (p.human ? 0.023 * power : 0)
    p.charge = Math.max(0, p.charge - 9)
    p.boost = false
    if (p.human) fx('hit')
  }

  function step(p: Driver, input: number) {
    if (p.hit > 0) p.hit--
    if (p.flash > 0) p.flash--
    if (p.jump > 0) p.jump--
    const { s, human } = p
    if (!human) {
      const next = gates.find((g) => g.s >= s && g.type !== 'pad')
      if (side) {
        input = next && next.s < s + 23 ? (next.type === 'drone' ? D : B) : 0
      } else {
        const target = next ? gates.find((g) => g.s === next.s && g.type === 'pad')!.x : 0
        input = p.x < target - 0.05 ? R : p.x > target + 0.05 ? L : 0
      }
    }

    const brake = human && !side && !!(input & B)
    const boost = human && !brake && !!(input & A) && p.hit < 22 && (p.boost ? p.charge > 0 : p.charge >= 16)
    if (boost && !p.boost) fx('boost')
    p.boost = boost
    p.charge = clamp(p.charge + (boost ? -0.52 : brake ? 0.21 : recharge), 0, 100)
    const cruise = p.pace + (!human ? 0.035 * Math.sin(race.t / 69 + p.id * 3) : 0)
    const aim = brake ? 0.56 : cruise + (boost ? 0.36 : 0)
    p.v += (aim - p.v) * (brake ? 0.105 : boost ? 0.068 : p.hit > 20 ? 0.009 : 0.028)

    if (side) {
      if (!p.jump && input & B && !(p.key & B)) {
        p.jump = 49
        if (human) fx('jump')
      }
      p.duck = !p.jump && !!(input & D)
    } else {
      const steering = (input & R ? 1 : 0) - (input & L ? 1 : 0)
      const bend = drive ? (course(s + 6) + course(s - 6) - 2 * course(s)) / 36 : 0
      const drift = drive ? -bend * 6 * p.v ** 2 : -(course(s + p.v) - course(s)) * 0.55
      p.vx += ((brake ? 0.034 : drive ? 0.026 : 0.03) * steering - p.vx) * (brake ? 0.45 : 0.24)
      p.x += p.vx + drift
      const shoulder = drive ? 0.81 : 0.84
      if (Math.abs(p.x) > shoulder) {
        p.x = Math.sign(p.x) * shoulder
        p.vx *= -0.5
        p.v *= 0.982
      }
    }
    p.key = input
    p.s += p.v

    for (const gate of gates) {
      if (s >= gate.s || p.s < gate.s) continue
      if (gate.type === 'pad') {
        if (side ? jumpHeight(p) < 0.54 : Math.abs(gate.x - p.x) > 0.28) continue
        p.flash = 26
        p.charge = Math.min(100, p.charge + 29)
        p.v = Math.max(p.v, 1.24)
        if (human) fx('coin')
      } else if (side ? (gate.type === 'drone' ? !p.duck : jumpHeight(p) < 0.38) : Math.abs(gate.x - p.x) < 0.265) {
        incident(p)
      }
    }
  }

  function rank() {
    for (const p of cars) p.place = 1 + cars.filter((o) => o.s > p.s).length
  }
  rank()

  const game: Game = {
    tick(keys) {
      if (game.result) return
      race.t++
      for (const p of cars) step(p, keys[p.id] ?? 0)
      rank()
      const team = cars.slice(0, count)
      if (team.some((p) => p.s >= finish) || race.t >= 90 * 60) {
        game.result = {
          won: team.some((p) => p.s >= finish && p.place <= 3),
          scores: team.map(
            (p) => Math.round(p.s * 3) + Math.max(0, 4 - p.place) * 100 + Math.max(0, finish + 360 - race.t)
          ),
        }
      }
    },
    draw(c, lang) {
      const views = setup.view === undefined ? cars.slice(0, count) : [cars[setup.view]]
      for (const [index, p] of views.entries()) {
        const x = side ? 0 : Math.floor((640 * index) / views.length)
        const y = side ? Math.floor((360 * index) / views.length) : 0
        const w = side ? 640 : Math.floor((640 * (index + 1)) / views.length) - x
        const h = side ? Math.floor((360 * (index + 1)) / views.length) - y : 360
        c.save()
        c.translate(x, y)
        c.beginPath()
        c.rect(0, 0, w, h)
        c.clip()
        c.save()
        if (p.hit > 23) {
          const shake = (p.hit - 23) * 0.24
          c.translate(Math.cos(p.hit * 2) * shake, Math.sin(p.hit * 3) * shake)
        }
        if (side) drawDocks(c, race, p, h)
        else if (drive) drawDrive(c, race, p, w)
        else drawCanal(c, race, p, w)
        c.restore()
        drawHud(c, lang, race, p, w, h, count, drive ? 244 : side ? 178 : 135)
        if (index > 0) panel(c, 0, 0, side ? 640 : 2, side ? 2 : 360, '#050316')
        c.restore()
      }
    },
  }
  return game
}
