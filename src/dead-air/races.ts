import { DockRun } from './dock-run'
import { dockFault } from './dock-coach'
import { breakwaterCourse, breakwaterGates, rideSurf, brine } from './race-breakwater'
import type { Arc } from './race-vault'
import { cornerExit } from './race-corner'
import { driveTyres } from './race-tyres'
import { countPasses } from './race-contact'
import { lockOn, type Hunt } from './race-cup'
import { Splice } from './race-splice'
import { lineUp, Stripe } from './race-flag'
import { scoreboard, racingCall } from './race-photo'
import { sprint, type SportRival } from './race-sport'
import { RivalField } from './race-sport-driver'
import { relayRaster } from './relay-race-hud'
import { Relay } from './relay-race'
import { roadWorks, driverPlan, launchLane, guideFork, paintTrade } from './race-switch'
import { A, B, D, L, R, U, rng, type Game, type Mode, type Setup } from './engine'
import { drawHud, panel } from './race-art'
import { drawDrive } from './race-drive'
import { drawCanal } from './race-canal'
import { readCanal } from './canal-guide'
import { drawDocks } from './race-dock'
import {
  branches,
  branchStart,
  branchFinish,
  branchOpponent,
  bypass,
  carve,
  land,
  onWire,
  trick,
  type Branch,
  type Rider,
} from './race-branches'

export interface Driver {
  arc?: Arc
  water?: number
  towing?: number
  surfs?: number
  surfUntil?: number
  swell?: number
  field?: { tick: number; s: number; x: number; impact?: number }
  apron?: number
  channel?: number
  curb?: number
  touch?: { tick: number; x: number; z: number; force: number }
  vault?: number
  rack?: number
  heading?: number
  slide?: number
  roll?: number
  slip?: number
  rail?: number
  pressure?: number
  dnfStation?: number
  settle?: number
  sideSlip?: number
  banked?: number
  impulse?: number
  exitUntil?: number
  arrived?: number
  rival?: SportRival
  kick: number
  kickGrace: number
  kickUntil: number
  branch?: Rider
  flight: number
  pitch: number
  jumpLine: number
  contact: number
  scrape: number
  swing: number
  passes: number
  trailing?: number
  rings: number
  cooling: number
  hotChannel: boolean
  ventUntil: number
  vents: number
  chassis: number
  call?: { type: 'ring' | 'miss' | 'jump' | 'ice' | 'duel' | 'contact' | 'tow'; until: number }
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
  landedAt?: number
  lastRail?: number
  duck: boolean
  key: number
  pace: number
  place: number
  heat: number
  lock: number
  burst: number
  drift: number
  flip: number
  stunt: boolean
  draft: boolean
  chain: number
  best: number
  clean: number
  event: 'charge' | 'stunt' | 'skid' | 'close' | 'draft' | 'crash' | 'burn'
}

export interface Gate {
  s: number
  x: number
  type: 'pad' | 'block' | 'drone'
  phase?: number
}
export interface Race {
  dock?: DockRun
  breakwater?: boolean
  hunt?: Hunt
  closing?: number
  deadline?: number
  league?: boolean
  relay?: Relay
  branches?: Branch[]
  gates: Gate[]
  cars: Driver[]
  t: number
  finish: number
  course: (s: number) => number
  mode: Mode
  current: (s: number) => number
}

export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))
export const jumpHeight = (p: Driver) => 4 * (p.jump / 49) * (1 - p.jump / 49)
export const gateX = (g: Gate, t: number) => (g.phase === undefined ? g.x : g.x + 0.19 * Math.sin(t * 0.035 + g.phase))
export const bendAt = (race: Race, s: number) => (race.course(s + 6) + race.course(s - 6) - 2 * race.course(s)) / 36
export const nextGate = (race: Race, s: number) => race.gates.find((g) => g.s > s && g.type !== 'pad')

// Station is measured in ticks at cruising speed. All racers share the same
// spatial course, including the fixed eddies and the moving pontoons.
function circuit(mode: Mode, level: number, rand: () => number, relay = false, breakwater = false) {
  const side = mode === 'side',
    drive = mode === 'drive'
  const finish = (side ? 3130 : drive ? 3500 : 3290) + level * 24 + (relay ? 1440 : 0)
  if (breakwater) return { finish, course: breakwaterCourse, current: () => 0, gates: breakwaterGates(finish) }
  const phase = rand() * 6
  const course = drive
    ? (s: number) => 4 * Math.sin(s / 102) + 1.85 * Math.sin(s / 54 + phase) + 6 * Math.sin(s / 224)
    : (s: number) => 0.6 * Math.sin(s / 69 + phase) + 0.34 * Math.sin(s / 40) + 0.11 * Math.sin(s / 14)
  const current = (s: number) => {
    if (mode !== 'top' || s < 360) return 0
    const strength = Math.min(1, (s - 360) / 800)
    return strength * Math.sin(phase + s / 63) * (0.0055 + 0.005 * Math.cos(s / 31))
  }
  const gates: Gate[] = []
  const lanes = [-0.64, 0, 0.64]
  let last = 1
  let moves = 0
  for (let s = 135, n = 0; s < finish - 81; n++) {
    const stage = Math.floor((3 * s) / finish)
    if (side) {
      const drone = n > 0 && (moves > 1 || rand() < 0.38)
      moves = drone ? 0 : moves + 1
      const pair = n > 3 && rand() < 0.27 + stage * 0.08
      const put = (pos: number, high: boolean) => {
        gates.push({ s: pos, x: 0, type: high ? 'drone' : 'block' })
        if (!high) gates.push({ s: pos + 5, x: 0, type: 'pad' })
      }
      put(s, drone)
      // A double barrier needs a single long jump. The two other patterns
      // demand a rapid change of posture instead of a fixed jump rhythm.
      if (pair) {
        const double = !drone && rand() < 0.46
        s += double ? 20 : 52 + rand() * 12
        put(s, double ? false : !drone)
      }
      s += 111 + rand() * 55 - stage * 12 - level * 1.6
    } else {
      // No consecutive charge lanes repeat. Even the shortest chicane leaves
      // enough room to cross both lanes with nitro engaged.
      const good = (last + 1 + Math.floor(rand() * 2)) % 3
      const bad = n === 0 || (good !== 1 && n % 3 !== 1) ? 1 : (good + 1 + Math.floor(rand() * 2)) % 3
      const tight = n > 2 && rand() < 0.28 + stage * 0.17 + level * 0.01
      const moving = !drive && n > 1 && rand() < 0.46 + stage * 0.15
      const swing = moving ? rand() * Math.PI * 2 : undefined
      gates.push({ s, x: lanes[bad], type: 'block', phase: swing })
      if (tight) gates.push({ s, x: lanes[3 - good - bad], type: 'block', phase: swing })
      gates.push({ s, x: lanes[good], type: 'pad' })
      last = good
      s += (drive ? 122 : 119) + rand() * 46 - stage * 16 - level * 1.1
    }
  }
  return { finish, course, current, gates }
}

// A race keeps no per-view state. Local split-screen and a remote player's
// camera consume exactly the same ticks and resolve all contacts together.
export function races(mode: Mode, setup: Setup): Game & { race: Race } {
  const { count, seed, power, level, fx } = setup
  const side = mode === 'side',
    drive = mode === 'drive'
  const rand = rng(seed)
  const relay = !!setup.team && count >= 2 && count <= 3 && (side || drive || mode === 'top')
  const breakwater = drive && setup.breakwater === true
  const track = circuit(mode, level, rand, relay, breakwater)
  const { gates, course } = track
  const grid = (Math.imul(seed, 0x9e3779b1) >>> 16) % 3
  const slot = (id: number) => (id - count + grid) % 3
  const cars = Array.from(
    { length: count + 3 },
    (_, id): Driver => ({
      id,
      kick: 0,
      kickGrace: 0,
      kickUntil: 0,
      flight: 0,
      pitch: 0,
      jumpLine: 0,
      contact: 0,
      scrape: 0,
      swing: 0,
      passes: 0,
      rings: 0,
      cooling: 0,
      hotChannel: false,
      ventUntil: 0,
      vents: 0,
      chassis: id >= count ? 3 + id - count : count === 1 && setup.hero >= 0 && setup.hero < 3 ? setup.hero : id,
      human: id < count,
      s: id < count ? 0 : relay ? [23, 12, -13][id - count] : [9.5, 5.8, -8][slot(id)],
      x: [0, -0.62, 0.62][id < count ? id : ((relay ? id - count : slot(id)) + 1) % 3],
      vx: 0,
      v: drive ? 0 : 0.42,
      boost: false,
      charge: 72,
      hit: 0,
      flash: 0,
      jump: 0,
      duck: false,
      key: 0,
      pace: id < count ? 1 + power * 0.005 : 1,
      place: 1,
      heat: 0,
      lock: 0,
      burst: 0,
      drift: 0,
      settle: 0,
      sideSlip: 0,
      banked: 0,
      impulse: 0,
      exitUntil: 0,
      pressure: 0,
      flip: 0,
      stunt: false,
      draft: false,
      chain: 0,
      best: 0,
      clean: 0,
      event: 'charge',
    })
  )
  const race: Race = { ...track, mode, cars, t: 0, league: !!setup.league && !relay }
  if (side && count === 1 && !setup.league && setup.view === undefined && setup.dockLights !== undefined)
    race.dock = new DockRun(setup.dockLights)
  if (breakwater) {
    race.breakwater = true
    for (const p of cars) Object.assign(p, { water: 0, towing: 0, surfs: 0, surfUntil: 0, swell: -1 })
  }
  if (!relay && setup.league && count === 1 && setup.pick !== undefined && setup.pick >= 0 && setup.pick < 3)
    race.hunt = { pick: setup.pick, ticks: 0, read: false, flashed: -1 }
  if (relay) race.relay = new Relay(count, seed)
  if (drive) roadWorks(race)
  else branches(race)
  const rivals = new RivalField(race, seed)

  function incident(p: Driver, glance = 0, obstacle?: 'block' | 'drone' | 'trick') {
    if (p.hit > 0 || race.relay?.incident(race, p, fx)) return
    if (obstacle) dockFault(p, obstacle)
    p.hit = 42 - Math.round(glance * 21)
    p.kick = p.kickGrace = 0
    if (p.kickUntil > race.t) p.kickUntil = race.t
    p.v *= (side ? 0.36 : 0.37) + (p.human ? 0.021 * power : 0) + glance * 0.32
    p.charge = Math.max(0, p.charge - (12 - 6 * glance))
    p.boost = p.stunt = false
    p.burst = p.drift = p.chain = p.flip = 0
    p.exitUntil = 0
    if (p.branch) p.branch.mix = 0
    p.event = 'crash'
    p.flash = 31
    if (p.human) fx(glance > 0.6 ? 'snap' : 'hit')
  }
  function bonus(p: Driver, event: Driver['event'], charge: number, burst = 0) {
    p.charge = Math.min(100, p.charge + charge)
    p.heat = Math.max(0, p.heat - (drive && event === 'skid' ? 6 : 12))
    p.flash = 28
    p.event = event
    p.burst = Math.max(p.burst, burst)
    if (p.human) fx(drive && event === 'skid' ? 'slipstream' : 'coin')
  }
  function advance(p: Driver) {
    p.chain++
    p.clean++
    p.best = Math.max(p.chain, p.best)
    bonus(p, 'charge', 19 + Math.min(10, p.chain * 2), p.chain % 3 === 0 ? 24 : 0)
    p.v = Math.max(p.v, 1.14)
  }

  // On relay nights the train and tape set the pace. The street crew
  // keeps to its original lines instead of fighting the delivery team.
  function opponent(p: Driver) {
    if (!race.relay) return rivals.buttons[p.id]
    const rank = p.id - count
    let mask = 0
    const next = nextGate(race, p.s)
    if (next) {
      const gap = next.s - p.s
      if (side) {
        if (next.type === 'drone' && gap < 21) mask = D
        if (next.type === 'block' && gap < 19 + rank * 3) mask = B
      } else if (gap < 86 - rank * (drive ? 5 : 9)) {
        const target = gates.find((g) => g.s === next.s && g.type === 'pad')!.x
        const dx = target - p.x - 3 * p.vx
        if (Math.abs(dx) > 0.038) mask = dx > 0 ? R : L
      }
    }
    const turn = (race.t + rank * 79) % (201 + rank * 42)
    if (turn < 55 - rank * (drive ? 4 : 11) && p.heat < 86) mask |= A
    return drive ? driverPlan(race, p, rank, mask) : branchOpponent(race, p, rank, mask, next)
  }
  function ride(p: Driver, input: number) {
    if (onWire(race, p, input)) return
    const down = !!(input & D)
    if (p.jump) {
      p.jump = Math.max(0, p.jump - (down ? 3 : 1))
      if (!p.jump) p.landedAt = race.t
      if (p.flip) p.flip--
      trick(race, p, input & (race.relay?.crew[p.id]?.reply ? L | R : U | L | R))
      if (!p.jump && p.stunt) {
        if (p.flip) incident(p, 0, 'trick')
        else land(p, bonus, race.t)
        p.stunt = false
      }
    }
    if (!p.jump && !down && input & B && !(p.key & B)) {
      p.jump = 49
      if (p.human) fx('jump')
    }
    p.duck = !p.jump && down
  }
  function steer(p: Driver, input: number, brake: boolean) {
    const s = p.s
    const steering = Number(!!(input & R)) - Number(!!(input & L))
    const bend = drive ? bendAt(race, s) : 0
    if (drive) {
      guideFork(p)
      const net = p.arc && !p.rail && Math.abs(p.vx) > 0.007
      const distance = driveTyres(p, steering, bend, brake, !!(input & D), breakwater)
      if (net && p.rail) p.touch = { tick: race.t, x: Math.sign(p.x), z: -1.3, force: 0.16 }
      return distance
    }
    const drift = -(course(s + p.v) - course(s)) * 0.55 + race.current(s)
    const control = brake ? 0.035 : 0.03
    p.vx += (control * steering - p.vx) * (brake ? 0.44 : 0.235)
    p.x += p.vx + drift * (brake ? 0.24 : 1)
    carve(race, p, steering, brake, bonus)
    const shoulder = 0.84
    if (Math.abs(p.x) > shoulder) {
      p.x = Math.sign(p.x) * shoulder
      p.vx *= -0.5
      p.v *= 0.966
      p.drift = 0
    }
    return p.v
  }
  // Crossings count only when the rear axle, after physical contacts,
  // actually clears a gate. Keep the two existing air/boat rules in order.
  const approach: number[] = []
  function step(p: Driver, input: number) {
    if (p.arrived !== undefined) return stripe.coast(race, p)
    if (drive) {
      p.vault = p.flight
      if (p.scrape > 0) p.scrape--
      if (p.contact > 0) p.contact--
      p.swing *= 0.89
    }
    if (p.hit > 0) p.hit--
    if (p.flash > 0) p.flash--
    if (p.burst > 0) p.burst--
    // The safety cut-out must cool and the driver must lift the boost button.
    if (p.lock > 0) p.lock = Math.max(input & A ? 1 : 0, p.lock - 1)
    const { s, human } = p
    const brake = !side && !p.arc && !!(input & B)
    const lift = drive && !!(input & D)
    const boost =
      !p.arc && !brake && !lift && !p.lock && !!(input & A) && p.hit < 22 && (p.boost ? p.charge > 0 : p.charge >= 14)
    const ignition = boost && !p.boost
    p.boost = boost
    const recharge = (side ? 0.054 : 0.04) + (human ? 0.005 * power : 0)
    p.charge = clamp(p.charge + (boost ? -0.51 : brake ? 0.17 : recharge) + (p.draft ? 0.25 : 0), 0, 100)
    const warming = boost ? race.relay?.heat(p) ?? 1.12 : brake ? -1.57 : -0.98
    p.heat = clamp(p.heat + warming - (p.water ? 1.42 : 0), 0, 100)
    if (p.heat >= 100) {
      if (side) dockFault(p, 'heat')
      p.boost = false
      p.lock = 100
      if (p.kickUntil > race.t) p.kickUntil = race.t
      p.event = 'burn'
      p.flash = 46
      p.charge = Math.max(0, p.charge - 16)
      if (human) fx('boom')
    }
    const launch = !race.relay && sprint(race, p, input)
    if (ignition && human) fx(launch ? 'slipstream' : 'boost')
    // A clean exit is strong enough to save the nitro for a later pass.
    // Stacking both helps less. The ramp and the final sprint still win.
    const exit = (p.exitUntil ?? 0) > race.t && p.burst > 0
    const rush =
      p.kickUntil > race.t ? 0.56 : drive && p.burst > 69 ? 0.59 : exit ? (p.boost ? 0.35 : 0.52) : p.burst ? 0.26 : 0
    const aim = brake
      ? drive
        ? 0.72
        : 0.62
      : lift
      ? 0.86
      : p.pace + (p.boost ? 0.38 : 0) + (breakwater ? brine(p, race.t, rush) : rush) - (p.lock ? 0.16 : 0)
    const pull = race.relay?.crew[p.id]?.pull ?? 0
    if (p.arc) p.v *= 0.99948
    else {
      const change = (aim + pull - p.v) * (brake ? 0.093 : p.hit > 21 ? 0.008 : p.boost || p.burst ? 0.074 : 0.033)
      // First gear is traction-limited. Braking should never be a
      // faster way off the grid than automatic throttle.
      const launch = p.boost ? 0.026 : brake ? 0.011 : lift ? 0.015 : 0.019
      p.v += drive && p.v < 0.72 ? Math.min(change, launch) : change
    }
    if (side) ride(p, input)
    p.s += side ? p.v : steer(p, input, brake)
    p.key = input
    if (drive) {
      // Once on a ramp the vertical position has to be known before
      // resolving other cars. There are no obstacles inside this zone.
      if (p.jumpLine || p.cooling) launchLane(race, p, s, fx)
      else approach[p.id] = s
    } else crossing(p, s)
  }
  function crossing(p: Driver, s: number) {
    const hot = p.heat >= 60 || p.lock > 0
    for (const g of gates) {
      if (s >= g.s || p.s < g.s) continue
      if (!drive && bypass(race, p, g)) continue
      const miss = Math.abs(gateX(g, race.t) - p.x)
      if (g.type === 'pad') {
        if (side ? jumpHeight(p) >= 0.54 : miss <= 0.26) advance(p)
        else p.chain = 0
      } else if (side) {
        if (g.type === 'drone' ? !p.duck : jumpHeight(p) < 0.38) {
          incident(p, 0, g.type)
          if (g.type === 'drone') p.jump = 0
        } else if (g.type === 'drone') bonus(p, 'close', 10)
      } else if (miss < 0.264) {
        const glance = drive ? clamp((miss - 0.15) / 0.114, 0, 1) : 0
        incident(p, glance)
        if (drive) {
          p.field = { tick: race.t, s: g.s, x: g.x, impact: p.x }
          const normal = Math.sign(p.x - g.x)
          p.vx += normal * glance * 0.011
          p.swing = normal * 0.068 * glance
          p.touch = { tick: race.t, x: -normal, z: -3.35, force: 0.48 - 0.26 * glance }
        }
      } else if (miss < 0.36 && !p.hit) bonus(p, 'close', 8)
    }
    if (drive) launchLane(race, p, s, fx, hot)
  }
  function rank() {
    lineUp(cars)
  }
  rank()

  const stripe = new Stripe(cars, fx, setup.view)
  const splice =
    setup.splice && drive && count === 1 && setup.view === undefined && !setup.league && !setup.team
      ? new Splice(race, rivals)
      : undefined
  const game: Game & { race: Race } = {
    splice,
    get photoTime() {
      return race.relay ? race.relay.end?.stamp : stripe.photo
    },
    get shutter() {
      if (race.relay) {
        const end = race.relay.end
        return !!end?.closing && race.t - end.closing >= 42 && race.t - end.closing < 62
      }
      const at = stripe.photo
      if (at === undefined) return false
      return race.t - at >= 47 && race.t - at < 59
    },
    race,
    tick(keys) {
      if (game.result || splice?.winding) return
      race.t++
      stripe.capture(race)
      if (!race.relay) {
        if (stripe.frozen(race)) {
          for (const p of cars) stripe.coast(race, p)
          if (drive) paintTrade(race, fx)
          game.result = stripe.step(race)
          return
        }
      }
      for (const p of cars) {
        if (p.arrived !== undefined) continue
        const wake = cars.some(
          (o) =>
            o.arrived === undefined &&
            !race.relay?.crew[o.id]?.docked &&
            o.s - p.s > 4 &&
            o.s - p.s < 26 &&
            (side
              ? p.duck === o.duck && !p.jump && !o.jump && p.branch?.lane === o.branch?.lane
              : Math.abs(o.x - p.x) < 0.22)
        )
        if (wake && !p.draft && !p.flash) {
          p.event = 'draft'
          p.flash = 24
        }
        p.draft = wake
      }
      if (race.hunt && lockOn(race)) fx('taps')
      race.relay?.prepare(race, keys, fx)
      if (!drive) branchStart(race)
      if (!race.relay) rivals.plan(race)
      approach.length = 0
      for (const p of cars) step(p, p.human ? keys[p.id] ?? 0 : opponent(p))
      if (drive) {
        paintTrade(race, fx)
        let mounted = false
        for (const p of cars)
          if (approach[p.id] !== undefined) {
            crossing(p, approach[p.id])
            if (breakwater) rideSurf(race, p, approach[p.id], fx)
            if (p.jumpLine) mounted = true
          }
        // On the single tick of mounting a ramp, bank projects the new
        // suspension height sideways. Settle that displacement once.
        if (mounted) paintTrade(race, fx, true)
        for (const p of cars) {
          if (p.arrived !== undefined) continue
          const exit = cornerExit(p, bendAt(race, p.s))
          if (exit) {
            p.exitUntil = race.t + exit
            bonus(p, 'skid', 11, exit)
          }
        }
        countPasses(race)
      } else {
        branchFinish(race, bonus, advance)
        if (mode === 'top' && !race.relay) for (let i = 0; i < count; i++) readCanal(cars[i])
        race.dock?.step(race)
      }
      rank()
      if (race.relay) {
        // The tape and train decide the mission. Every chassis keeps
        // its own axle time and obeys the same contact solver thereafter.
        if (!race.relay.end?.closing)
          for (const p of cars)
            if (p.arrived === undefined && p.s >= race.finish) stripe.register(race.t, p, race.finish)
        game.result = race.relay.step(race, fx)
        return
      }
      game.result = stripe.step(race)
      splice?.record()
    },
    draw(c, lang, width = 640) {
      const views = setup.view === undefined ? cars.slice(0, count) : [cars[setup.view]]
      for (const [index, p] of views.entries()) {
        const x = side ? 0 : Math.floor((640 * index) / views.length)
        const y = side ? Math.floor((360 * index) / views.length) : 0
        const w = side ? width : Math.floor((640 * (index + 1)) / views.length) - x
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
        const camera = race.relay?.camera(race, p) ?? p
        if (side) drawDocks(c, race, camera, h, w, !!setup.entrance)
        else if (drive) drawDrive(c, race, camera, w)
        else drawCanal(c, race, camera, w, lang, !!setup.entrance)
        c.restore()
        if (setup.entrance) {
          c.restore()
          continue
        }
        const speed = drive ? 216 : side ? 178 : 135
        if (race.relay) relayRaster(c, race, p, lang, w, h, speed)
        else if (!scoreboard(c, race, p, lang, w, h)) {
          drawHud(c, lang, race, p, w, h, count, speed)
          racingCall(c, race, p, lang, w, h)
        }
        if (index > 0) panel(c, 0, 0, side ? 640 : 2, side ? 2 : 360, '#050316')
        c.restore()
      }
    },
  }
  if (setup.entrance) game.lead = () => side
    ? { x: 127, y: 249 - jumpHeight(cars[0]) * 94 }
    : { x: 320 + cars[0].x * 140, y: 263 }
  return game
}
