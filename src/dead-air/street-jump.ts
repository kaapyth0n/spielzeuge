import { trimDeck, below, beacon } from './street-jump-city'
import { RoofRadio } from './street-jump-radio'
import { callSpot } from './night-calls'
import { terminal, closing } from './street-jump-terminal'
import { connections, carriage, landing, help, airlift, wake } from './street-jump-wire'
import { jumpGuide } from './street-jump-guide'
import {
  aim,
  catches,
  closed,
  danger,
  direction,
  fly,
  levelDash,
  lip,
  offset,
  phase,
  phaseLength,
  steer,
  travelPhase,
} from './street-jump-air'
import { mark, stations, boarding, ride, raise, recover, spring, type Ride } from './street-jump-relay'
import {
  calling,
  returned,
  dock,
  podium,
  winch,
  tally,
  closingTicks,
  lostTicks,
  waitForCrew,
  type Arrival,
} from './street-jump-end'
import { athletes, gear, settle, footfall, lane, spaceCrew, readouts } from './street-jump-cast'
import { refinery, wash } from './street-detail'
import { Express, shoreline, railTime } from './street-sky'
import { cables, handle, relay, swing, paintCable, type Line } from './street-cable'
import { A, B, D, R, U, type Setup, type Game, type Lang } from './engine'
import { trim } from './street-sprites'
import {
  blue,
  box,
  cassette,
  clamp,
  dark,
  girder,
  gold,
  meter,
  painter,
  path,
  rose,
  text,
  water,
  white,
  words,
  type Ctx,
} from './street-art'

type Deck = 'roof' | 'lift' | 'skiff' | 'rail' | 'shutter' | 'spikes' | 'return'
export interface Ledge {
  x: number
  y: number
  w: number
  base: number
  anchor: number
  drift: number
  breaker?: number
  deck: Deck
  index: number
  waterway: boolean
}

export interface Runner {
  gear: ReturnType<typeof gear>
  arrival?: Arrival
  groundedTower: boolean
  zip?: Ride
  board: number
  lines: number
  catches: number
  reserved: number
  distress: number
  saved: number
  hoist: number
  line?: Line
  links: number
  assists: number
  lock: number
  rocket: number
  flow: number
  id: number
  index: number
  x: number
  y: number
  vx: number
  vy: number
  face: number
  held: number
  grace: number
  queue: number
  jumps: number
  charge: number
  refill: number
  dash: number
  ledge: Ledge | null
  checkpoint: Ledge
  assisted: number
  rescue: number
  regroup: boolean
  changed: number
  draft: number
  pace: number
  flash: number
  tapes: number
  fall: number
  stun: number
  records: number
  chain: number
  streak: number
  bonus: number
}

interface Spark {
  owner: number
  x: number
  y: number
  vx: number
  vy: number
  age: number
  col: string
}

interface Tape {
  x: number
  y: number
  record: number
  claimed: number
}

// Distance from previous roof, width, height, deck type. The three broad
// canals need an air dash. Optional express rails span the service lifts.
const route: [number, number, number, Deck?][] = [
  [0, 248, 281],
  [56, 155, 238],
  [75, 182, 261],
  [66, 164, 263, 'lift'],
  [78, 260, 275, 'shutter'],
  [83, 218, 234, 'spikes'],
  [218, 204, 232],
  [120, 155, 255, 'lift'],
  [105, 188, 221, 'spikes'],
  [94, 120, 249, 'skiff'],
  [83, 162, 270],
  [112, 256, 239, 'shutter'],
  [84, 142, 192],
  [161, 184, 240],
  [232, 230, 215],
  [97, 117, 254, 'skiff'],
  [112, 192, 239, 'spikes'],
  [141, 140, 208, 'lift'],
  [138, 160, 258],
  [100, 168, 255, 'lift'],
  [116, 142, 264, 'skiff'],
  [125, 262, 249, 'shutter'],
  [144, 200, 219, 'spikes'],
  [182, 186, 257],
  [248, 239, 223],
  [160, 279, 238],
]

export interface RoofState {
  readonly runners: readonly Runner[]
  readonly goal: number
  readonly scroll: number
  readonly time: number
  readonly finale: number
  readonly arrivals: number
}
export interface RoofPreview {
  readonly confirmed: RoofState
  readonly predicted: RoofState
  game: Game
  sync(waitForReturn?: boolean): void
  present(camera: number, priorY?: number): void
  readonly closing: boolean
}

export type RoofCue = (kind: 'jump' | 'boost', time: number, left: number, predicted: boolean) => void
const previews = new WeakMap<Game, (cue?: RoofCue) => RoofPreview>()
export const roofPreview = (game: Game, cue?: RoofCue) => previews.get(game)?.(cue)

function artwork(hero: number, count: number) {
  const art = painter('jump', hero, count)
  const reduced = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return { art, reduced, cast: athletes(art, reduced), city: shoreline() }
}

export function jump(setup: Setup): Game {
  const layers = artwork(setup.hero, setup.count)
  const live = course(setup, layers)
  if (setup.view !== undefined && setup.tide !== false && setup.count > 1 && live.read().runners[setup.view])
    previews.set(live.game, (cue) => {
      const silent = course({ ...setup, fx() {}, speak: undefined }, layers)
      live.listen(cue)
      silent.listen(cue)
      return {
        game: silent.game,
        ...silent.follow(live.read),
        get confirmed() {
          return live.read()
        },
        get predicted() {
          return silent.read()
        },
        get closing() {
          return silent.closing || live.closing
        },
      }
    })
  return live.game
}

// Share decoded artwork only. Each course owns its controls, bodies, mutable
// collision surfaces, particles, lights and camera clock.
function course(setup: Setup, { art, reduced, cast, city }: ReturnType<typeof artwork>) {
  const { count, hero, fx, power } = setup
  const tide = setup.tide !== false
  const sharedRun = tide && count > 1
  const train = new Express()
  const hooks = cables()
  let end = 0
  const ledges: Ledge[] = route.map(([gap, w, y, deck = 'roof'], index) => {
    const x = end + gap
    end = x + w
    return { x, w, y, base: y, anchor: x, drift: 0, deck, index, waterway: (route[index + 1]?.[0] ?? 0) > 200 }
  })
  const tower = ledges[ledges.length - 1]
  const approach = ledges[ledges.length - 2]
  const goal = tower.x + 147
  const start = ledges[0]
  const startX = 87
  const runners: Runner[] = Array.from({ length: count }, (_, index) => ({
    gear: gear(),
    groundedTower: false,
    board: 0,
    lines: 0,
    catches: 0,
    reserved: 0,
    distress: 0,
    saved: 0,
    hoist: 0,
    links: 0,
    assists: 0,
    lock: 0,
    rocket: 0,
    flow: 0,
    index,
    id: (hero + index) % 3,
    x: startX,
    y: start.y,
    vx: 0,
    vy: 0,
    face: 1,
    held: 0,
    grace: 6,
    queue: 0,
    jumps: 2,
    charge: 0,
    refill: 0,
    dash: 0,
    ledge: start,
    checkpoint: start,
    assisted: 0,
    rescue: 0,
    regroup: false,
    changed: 0,
    draft: 0,
    pace: 0,
    flash: 0,
    tapes: 0,
    fall: 0,
    stun: 0,
    records: 0,
    chain: 0,
    streak: 0,
    bonus: 0,
  }))
  spaceCrew(runners)
  const tapes: Tape[] = ledges.slice(1).map((p, i) => {
    const prev = ledges[i]
    return {
      x: (prev.x + prev.w + p.x) / 2,
      y: Math.min(prev.base, p.base) - (prev.waterway ? 97 : 72),
      claimed: 0,
      record: 0,
    }
  })
  // Each upper route connects two normal landings. The fast conveyor
  // only matters while grounded. Dropping through lets you brake or recover.
  const relays = [3, 10, 19]
  relays.forEach((base, i) => {
    const x = ledges[base].x - (i === 1 ? 136 : 28)
    const w = [212, 292, 248][i]
    const y = 138 - 6 * i
    ledges.push({ x, w, y, base: y, anchor: x, drift: 0, deck: 'rail', index: ledges.length, waterway: false })
    tapes.push({ x: x + w * 0.6, y: y - 25, record: i + 1, claimed: 0 })
  })
  const lines = stations(ledges)
  let lastThud = -10
  let arrivals = 0,
    first = 0,
    finale = 0,
    hold = 0
  let time = 0,
    scroll = 0
  let sparks: Spark[] = []
  let limit = 60 * (85 + power * 2)
  const radio = new RoofRadio(setup.speak)
  let confirmed: (() => ReturnType<typeof read>) | undefined
  let waitForReturn = false
  let corrected: Runner | undefined
  const game: Game = { tick, draw }
  game.loadingArt = () => cast.loading() || art.loading()
  if (setup.entrance) game.lead = () => ({ x: runners[0].x - scroll, y: runners[0].y - 31 })
  game.roof = radio
  Object.defineProperties(game, {
    shutter: { get: () => !confirmed && !!arrivals && finale >= 149 && finale <= 180 },
    photoTime: { get: () => (!confirmed && first) || undefined },
  })

  function burst(p: Runner, col: string, y = p.y) {
    for (let i = 0; i < 10; i++) {
      sparks.push({
        owner: p.index,
        x: p.x,
        y,
        vx: (((i * 37) % 11) - 5) * 0.8,
        vy: -2 - ((i * 17) % 5),
        age: 0,
        col: i % 2 ? col : white,
      })
    }
  }

  function rescue(p: Runner, regroup = false) {
    p.groundedTower = false
    p.gear.trail.length = 0
    p.gear.trick = p.board = p.reserved = p.distress = p.hoist = 0
    p.zip = undefined
    p.regroup = regroup
    p.draft = p.pace = 0
    if (!regroup) {
      p.fall++
      p.streak = p.chain = 0
      p.refill = 0
    }
    p.rescue = regroup ? 15 : 35
    p.line = undefined
    p.flow = p.lock = p.rocket = 0
    p.ledge = null
    p.vx = p.vy = p.dash = p.queue = p.stun = 0
    burst(p, blue, Math.min(p.y, 313))
    fx(regroup ? 'rush' : p.y > 327 ? 'splash' : 'hit')
  }

  function respawn(p: Runner) {
    // Solo always rewinds to the last earned roof. A partner can also
    // use a roof somebody reached, but never borrow the final landing.
    let ledge = p.checkpoint
    const safeLeft = scroll + (sharedRun ? 80 : 18)
    if (count > 1 && ledge.x + 34 < safeLeft - 4) {
      for (const q of runners) if (q.checkpoint.anchor > ledge.anchor) ledge = q.checkpoint
    }
    if (ledge === tower) ledge = approach
    const friends = runners.filter((q) => q !== p && !q.rescue)
    let spawn = ledge.x + 34
    p.face = 1
    if (!friends.length) scroll = Math.min(scroll, Math.max(0, ledge.x - 110))
    if (spawn < safeLeft && friends.length) {
      // A chain of consecutive swings can carry the lead partner over
      // several platforms without touching down. Rescue at their taut
      // cable, or wait for the next solid landing. Don't spawn in space.
      const spot = friends.find((q) => q.line && q.x > scroll + 35)
      if (!spot) {
        if (ledge.x + ledge.w - 28 < safeLeft) {
          p.rescue = 3
          return
        }
        spawn = safeLeft
      } else {
        spawn = spot.line!.hook.x
        p.ledge = null
        p.y = spot.line!.hook.y + 119
        p.vx = 3
        p.vy = -4
        p.rocket = 12
        p.grace = 0
        p.jumps = 1
        p.distress = 44
      }
    }
    if (!p.distress) {
      p.ledge = p.checkpoint = ledge
      p.y = ledge.y
      p.jumps = 2
      p.grace = 6
    }
    if (count > 1) p.assisted += Math.max(0, spawn - p.x)
    p.x = spawn
    p.charge = p.regroup ? Math.max(0, p.charge - 15) : 0
    p.regroup = false
    p.flash = 45
    burst(p, trim[p.id])
  }

  // A parked controller must not collect carried distance, tapes or
  // assisted finishes while somebody else is playing.
  function parked(p: Runner) {
    return sharedRun && p.rescue === 1 && ((p.regroup && !p.changed) || time - p.changed > 180)
  }

  let pilotCue: RoofCue | undefined
  function listen(cue?: RoofCue) {
    pilotCue = cue
  }
  function movement(p: Runner, kind: 'jump' | 'boost') {
    if (pilotCue && p.index === setup.view) pilotCue(kind, time, kind === 'jump' ? p.jumps : 0, !!confirmed)
    else fx(kind)
  }

  function atMast(p: Runner) {
    return !p.arrival && !p.rescue && p.groundedTower && p.ledge === tower && p.vy === 0 && p.x >= goal
  }

  function advance(p: Runner, input: number, extra = false) {
    if (confirmed && atMast(p)) return
    const edge = input & ~p.held
    if (input !== p.held) p.changed = time
    p.held = input
    if (p.arrival) {
      podium(p, time)
      return
    }
    if (p.rescue) {
      // The new ledge or cable depends on where a friend actually landed.
      // Leave the rescue sign up until the relay settles that choice.
      if (parked(p) || (waitForReturn && p.index === setup.view && p.rescue === 1)) return
      if (!--p.rescue) respawn(p)
      return
    }
    const col = trim[p.id]
    const axis = direction(input)
    if (p.flash) p.flash--
    if (p.stun) p.stun--
    if (p.charge) p.charge--
    if (p.queue) p.queue--
    if (p.chain && !--p.chain) p.streak = 0
    if (p.hoist) p.hoist--
    if (p.distress) p.distress--
    if (p.board) p.board--
    if (p.reserved) {
      spring(p, axis, edge, fx)
      return
    }
    if (p.ledge?.deck === 'rail' && edge & B && !(input & D)) {
      const d = p.x - p.ledge.x
      if (d >= p.ledge.w * 0.6 - 54 && d <= p.ledge.w * 0.6 + 10) p.board = 13
    }
    if (!(input & D)) boarding(p, lines, edge, fx)
    if (p.zip) {
      const cut = ledges[[4, 11, 21][p.zip.track.id - 1]]
      const d = cut.x + cut.w * 0.5 - p.x
      if (d < 112 && d > 0 && !cut.breaker) {
        cut.breaker = 143
        fx('snap')
      }
      ride(p, edge, fx)
      // Trolley stops are reached above actual walkable floors. Keep
      // the fall arrest and the shared camera together during a long
      // traverse instead of pinning both to the departure rail.
      const safety = ledges.find((l) => l.deck !== 'rail' && p.x >= l.x + 34 && p.x < l.x + l.w - 2)
      if (safety) p.checkpoint = safety
      return
    }
    const attached = handle(p, hooks, input, edge, fx, tide)
    // Up normally doubles as jump. When A is still held in midair it
    // reaches for the cable without spending the second jump.
    const reaching = tide && !p.ledge && input & A
    if (!attached && (edge & A || (edge & U && !reaching))) p.queue = tide ? Math.max(8, p.dash + 1) : 8
    if (p.ledge) {
      if (!extra) p.x += p.ledge.drift
      p.y = p.ledge.y
      p.grace = 6
      if (p.ledge.deck === 'rail' && input & D) {
        p.ledge = null
        p.y += 3
        p.vy = 4
        p.grace = 0
        p.jumps = 1
      }
    } else if (p.grace && !--p.grace) p.jumps = Math.min(p.jumps, 1)
    if (!p.stun && !p.dash && !attached) {
      if (axis) p.face = axis
      if (!axis && p.ledge && Math.abs(p.vx) > 1 && (p.vx > 0 ? p.ledge.x + p.ledge.w - p.x : p.x - p.ledge.x) < 10) {
        p.vx = 0
        p.gear.skid = 7
      } else steer(p, axis, power, p.ledge?.deck === 'rail')
      // Jump wins a tie on takeoff, including the grace period just
      // beyond the edge. In flight the jump follows the dash.
      const boost = !!(edge & B) && !p.charge && !p.board
      const jumping = !!(p.queue && p.jumps) && (!tide || !boost || !!p.ledge || p.grace > 0)
      if (jumping) {
        p.queue = 0
        p.y -= 1
        p.vy = -8.6
        p.jumps--
        p.grace = 0
        p.ledge = null
        burst(p, col)
        movement(p, 'jump')
      }
      if (boost && (!tide || !jumping)) {
        if (tide && p.queue && p.jumps) p.queue = 12
        p.charge = 61
        p.dash = 11
        movement(p, 'boost')
      }
    }
    const prior = p.y
    const dashing = p.dash > 0
    if (attached) swing(p, axis)
    else fly(p, tide)
    p.x = clamp(p.x, 21, goal + 92)
    if (p.y < 93) {
      p.y = 93
      p.vy = Math.max(0, p.vy)
    }
    const was = p.ledge
    p.ledge = null
    // A boot that's only a frame past a roof lip can roll onto the
    // parapet. Never pull someone through a floor from underneath.
    if (!was && !attached && !dashing && p.vy > 1 && p.vx > 0) {
      const edge = ledges.find((l) => l.deck !== 'rail' && lip(p.x, l.x, prior, p.y, l.y))
      if (edge) {
        p.rocket = 0
        p.y = edge.y
        p.ledge = p.checkpoint = edge
        if (edge === tower) p.groundedTower = true
        p.jumps = 2
        p.vy = 0
        p.distress = 40
        settle(p, 10)
        fx('whistle')
      }
    }
    for (const l of ledges) {
      if (p.x < l.x - 5 || p.x > l.x + l.w + 5) continue
      if (l.deck === 'rail' && input & D) continue
      if (catches(p.vy, prior, p.y, l.y, l.deck === 'lift')) {
        if (!was && p.vy > 2) {
          settle(p, p.vy)
          if (p.vy > 6) {
            burst(p, col)
            if (time - lastThud > 8) {
              lastThud = time
              fx('snap')
            }
          }
        }
        p.y = l.y
        p.vy = 0
        p.jumps = 2
        p.ledge = p.checkpoint = l
        if (l === tower) p.groundedTower = true
        p.line = undefined
        p.rocket = 0
      }
      // The dash through the first spikes would still be recharging
      // when the player reaches the first airborne B sign.
      // Each runner can take the charge once, restored on a fresh attempt.
      if (
        tide &&
        l.waterway &&
        l.deck === 'spikes' &&
        !p.refill &&
        dashing &&
        p.face === 1 &&
        p.ledge === l &&
        Math.abs(p.x - l.x - l.w / 2) < 5
      ) {
        p.refill = time
        p.charge = 0
        burst(p, gold, p.y - 5)
        fx('dynamo')
      }
      if (!p.flash && !dashing && danger(l, p.x, p.y, time)) {
        p.vx = -3
        p.vy = -5
        p.y = l.y - 1
        p.ledge = null
        p.flash = l.deck === 'shutter' ? 32 : 64
        p.stun = 13
        p.line = undefined
        p.rocket = 0
        p.streak = p.chain = 0
        p.fall++
        burst(p, rose)
        fx('hit')
      }
    }
    if (!p.ledge && !p.stun && !p.line && p.vy >= 0)
      for (const line of lines) {
        const b = line.bridge
        if (line.opened < 48 || p.x < b.x - 5 || p.x > b.x + b.w + 5 || prior > b.y || p.y < b.y) continue
        settle(p, p.vy)
        recover(p, line, fx)
        burst(p, gold)
        break
      }
    for (const tape of tapes) {
      if (tape.claimed & (1 << p.index)) continue
      if (Math.abs(tape.x - p.x) < 20 && Math.abs(tape.y - (p.y - 23)) < 28) {
        p.tapes++
        p.streak = Math.min(5, p.streak + 1)
        p.chain = 180
        p.bonus += 40 * (p.streak - 1)
        if (tape.record) {
          p.bonus += 600
          p.records |= 1 << (tape.record - 1)
          if (!tape.claimed) {
            lines[tape.record - 1].active = true
            train.brake()
            radio.tune(time, tape.record)
            limit += 180
          }
        }
        tape.claimed |= 1 << p.index
        burst(p, gold, p.y - 22)
        p.charge = 0
        fx('coin')
      }
    }
    if (p.y > 327) rescue(p)
    else if (sharedRun) {
      if (scroll > 0 && p.x < scroll + 13) rescue(p, true)
    } else if (p.x < scroll - 28) rescue(p)
  }

  // A tailwind gives the trailing player a few extra steps without
  // stretching jumps past the signs. Leave all timed release windows
  // alone, and count the extra distance as assisted in the results.
  function canDraft(p: Runner) {
    return (
      !p.rescue &&
      !p.stun &&
      !p.arrival &&
      !p.reserved &&
      !p.line &&
      !p.zip &&
      !p.dash &&
      !p.rocket &&
      p.ledge?.deck !== 'rail' &&
      p.x < goal - 130
    )
  }

  function tick(keys: number[]) {
    if (game.result || (confirmed && finale)) return
    time++
    if (time === 1) radio.tune(time)
    for (const s of sparks) {
      s.age++
      s.x += s.vx
      s.y += s.vy
      s.vy += 0.48
    }
    sparks = sparks.filter((s) => s.age < 14)
    // An integer triangle wave keeps elevator positions identical on all clients.
    for (const l of ledges) {
      if (l.breaker) l.breaker--
      if (l.deck === 'lift') l.y = l.base + offset(l, time, setup.seed)
      if (l.deck === 'skiff') {
        const x = l.anchor + offset(l, time, setup.seed)
        l.drift = x - l.x
        l.x = x
      }
    }
    if (finale) {
      finale++
      if (finale === (arrivals ? 44 : 3)) setup.speak?.(arrivals ? 'roof-check' : 'roof-lost')
      if (arrivals) {
        if (!reduced) {
          const u = clamp((finale - 4) / 91, 0, 1)
          scroll = goal - 508 + Math.round(u * u * (3 - 2 * u) * 103)
        }
        for (const p of runners)
          if (p.arrival) {
            const x = p.x
            podium(p, time)
            footfall(p, p.x - x)
          }
        spaceCrew(runners)
        if (finale === 19) fx('snap')
        if (finale === 36) fx('dynamo')
        if (finale === 56 || finale === 82 || finale === 111) fx('coin')
        if (finale === 138) fx('crowd')
      } else if (finale === 4) fx('whistle')
      if (finale >= (arrivals ? closingTicks : lostTicks)) game.result = tally(runners, startX, goal)
      return
    }
    const front = sharedRun ? Math.max(...runners.map((p) => (p.rescue ? 0 : p.x))) : 0
    for (const p of runners) {
      const was = p.x
      const input = keys[p.index] || 0
      const trailing = sharedRun && direction(input) > 0 && canDraft(p)
      p.draft = trailing ? clamp((front - p.x - 90) / 140, 0, 1) * 0.45 : 0
      p.pace += p.draft
      advance(p, input)
      if (p.pace >= 1) {
        p.pace--
        if (canDraft(p)) {
          const from = p.x
          advance(p, input, true)
          p.assisted += Math.max(0, p.x - from)
        }
      }
      footfall(p, p.x - was - (p.ledge?.drift ?? 0))
    }
    relay(runners, hooks, fx)
    const lead = Math.max(...runners.map((p) => p.x))
    train.tick(time, goal, lead)
    if (train.overtake === 46 && train.ahead) fx('snap')
    // Track the actual swing, not its launching roof. Two consecutive
    // gold releases can cross more than a full viewport before landing.
    const active = runners.filter((p) => !p.rescue)
    const focus = active.length
      ? Math.max(...active.map((p) => p.x))
      : Math.max(...runners.map((p) => p.checkpoint.x + 129))
    // Give the pack another 128 px of room but always leave at least
    // 273 px ahead of the leader to read even the widest canal.
    let target = Math.round(focus) - 239
    if (sharedRun) {
      for (const p of active)
        if (p.vx > 0 || p.line || p.zip || p.held & R) target = Math.min(target, Math.round(p.x) - 64)
      target = Math.max(target, Math.round(focus) - 367)
    }
    target = clamp(target, 0, goal - 508)
    const back = !active.length ? 31 : focus < scroll + 178 ? 9 : 0
    scroll = clamp(target, scroll - back, scroll + 11)
    raise(lines, lead, fx)
    for (const p of runners) {
      if (!atMast(p)) continue
      // A predicted finish can still be missed on the wire. Let the runner
      // wait at the mast until the official arrival, without a rank or winch.
      if (confirmed) {
        p.vx = p.dash = p.rocket = p.distress = p.gear.released = 0
        continue
      }
      if (!first) first = time
      dock(p, time, goal, count, ++arrivals, limit, !train.finish)
      burst(p, gold, p.y - 31)
      fx('clang')
    }
    if (arrivals && arrivals < count) {
      const operator = runners.find((p) => calling(p, keys[p.index] || 0, time))
      if (operator) {
        hold = 20
        for (const p of runners) winch(p, operator, fx)
      } else if (hold) hold--
    }
    spaceCrew(runners)
    if (arrivals === count || (arrivals ? time - first >= waitForCrew : time >= limit)) finale = 1
  }

  function drawStage(c: Ctx, l: Ledge, bands: number) {
    const x = l.x - scroll,
      y = l.y
    const col = l.deck === 'rail' || l.deck === 'lift' ? gold : l === tower ? rose : blue
    if (l.deck === 'lift') {
      for (const post of [x + 14, x + l.w - 20]) {
        box(c, dark, post - 2, l.base - 33, 9, 180)
        box(c, '#a24e50', post, l.base - 30, 5, 180)
        box(c, gold, post + 1, l.base - 30, 1, 180)
        box(c, white, post - 2, l.base - 34, 9, 3)
      }
    } else if (l.deck === 'rail') {
      for (const cable of [x + 12, x + l.w - 12]) {
        box(c, dark, cable - 3, 0, 6, y)
        box(c, '#a44a56', cable + 1, 0, 1, y)
        box(c, gold, cable - 4, y - 9, 8, 8)
      }
      girder(c, x, y, l.w, gold, 21)
      for (let j = (time * 2) % 25; j < l.w - 9; j += 25)
        path(c, gold, x + j, y + 6, x + j + 8, y + 12, x + j, y + 18, x + j + 3, y + 12)
      return
    } else if (l.deck === 'skiff') {
      const center = l.anchor + l.w / 2 - scroll
      box(c, dark, center - 90, y + 26, 180, 6)
      box(c, blue, center - 90, y + 27, 180, 1)
      path(c, dark, x, y + 13, x + l.w, y + 13, x + l.w - 22, y + 36, x + 22, y + 36)
      path(c, blue, x + 9, y + 21, x + l.w - 9, y + 21, x + l.w - 18, y + 28, x + 17, y + 28)
    } else {
      box(c, '#16132e', x + 14, y + 16, l.w - 28, 145)
      box(c, '#30214d', x + 16, y + 25, l.w - 32, 3)
      if (!below(c, l, x, reduced ? 0 : time, bands)) refinery(c, x, y, l.w, l.index, reduced ? 0 : time)
    }
    girder(c, x, y, l.w, col, 20)
    trimDeck(c, l, x, reduced ? 0 : time, travelPhase(l, time, setup.seed), l === tower ? goal - scroll : undefined)
    if (l.deck === 'shutter') {
      const t = phase(time, l.index),
        active = !l.breaker && t < closed
      const bypass = runners.some((p) => p.zip && p.zip.track.end > l.x && p.zip.track.rail.x < l.x)
      const life = l.breaker
        ? l.breaker / 143
        : active
        ? (closed - t) / closed
        : (phaseLength - t) / (phaseLength - closed)
      const tint = active ? rose : blue
      const cx = x + l.w / 2
      box(c, dark, cx - 16, y - 4, 32, 7)
      box(c, tint, cx - 14, y - 3, 28, 2)
      if (active) {
        box(c, rose + '40', cx - 11, 78, 22, y - 81)
        for (let i = 0; i < 2; i++) {
          for (let h = 78; h < y - 8; h += 13) {
            const x1 = cx + (i * 2 - 1) * (4 + ((h + time) % 6))
            path(c, rose, x1, h, cx - 2, h + 8, cx + 2, h + 15, x1 - 2, h + 10)
          }
        }
        box(c, white, cx - 1, 78, 2, y - 81)
      } else {
        for (let h = 80; h < y - 8; h += 18) box(c, blue + '88', cx, h, 1, 6)
      }
      const cy = bypass ? y - 24 : 67
      box(c, dark, cx - 22, cy - 10, 44, 24)
      text(c, active ? 'B' : '→', cx, cy, tint, 16)
      box(c, tint, cx - 21, cy + 10, life * 42, 3)
    }
    if (l.deck === 'spikes') {
      const center = x + l.w / 2
      if (tide && l.waterway) {
        const pilot = runners[setup.view ?? 0] || runners[0]
        if (!pilot.refill || time - pilot.refill < 26) {
          const hue = pilot.refill ? gold : pilot.charge ? rose : blue
          box(c, dark, center - 15, y - 56, 30, 20)
          box(c, hue, center - 15, y - 38, 30, 2)
          text(c, pilot.refill ? 'B✓' : 'B', center, y - 46, hue, 14)
        }
      }
      box(c, dark, center - 21, y - 8, 42, 10)
      for (let i = -1; i <= 1; i++) {
        const a = center + i * 12
        path(c, rose, a - 6, y - 4, a, y - 22, a + 6, y - 4)
        path(c, white, a - 3, y - 11, a, y - 22, a + 2, y - 11)
      }
      box(c, rose, center - 20, y - 5, 40, 4)
      for (let i = 0; i < 6; i++)
        box(c, rose, center + ((i * 29 + time) % 39) - 19, y - 5 - ((i * 13 + time) % 29), 2, 2)
    }
    if (l === start || l.waterway) {
      const px = x + l.w - 38
      box(c, dark, px - 2, y - 57, 5, 57)
      box(c, dark, px - 21, y - 65, 44, 23)
      box(c, col, px - 19, y - 63, 39, 2)
      box(c, col, px - 19, y - 46, 39, 1)
      if (l.waterway) {
        const pilot = runners[setup.view ?? 0] || runners[0]
        if (
          pilot.line &&
          Math.abs(pilot.line.hook.x - l.x - l.w) < 172 &&
          (setup.view !== undefined || count === 1 || runners.every((p) => p.line || p.rescue))
        ) {
          text(c, '↑', px, y - 54, gold, 15)
          return
        }
        text(c, 'A', px, y - 54, white, 15)
        for (const [j, key] of ['B', 'A'].entries()) {
          const cx = x + l.w + 38 + j * 128
          const cy = y - 85
          const near = pilot.checkpoint === l && !pilot.ledge && !pilot.line && !pilot.rescue
          const peak = !pilot.dash && !pilot.charge && levelDash(pilot.vy) && pilot.x <= l.x + l.w + 88
          const second = !pilot.dash && pilot.jumps && pilot.x > l.x + l.w + 115 && pilot.vy > 0
          const lit = (count === 1 || setup.view !== undefined) && near && (j ? second : peak)
          if (lit) path(c, gold, cx - 18, cy, cx, cy - 18, cx + 18, cy, cx, cy + 18)
          path(c, dark, cx - 15, cy, cx, cy - 15, cx + 15, cy, cx, cy + 15)
          text(c, key, cx, cy, lit ? gold : blue, 15)
        }
        return
      }
      text(c, 'A', px - 10, y - 54, white, 15)
      for (let i = 0; i < 2; i++) {
        const u = px + i * 9
        path(
          c,
          (time % 48) / 16 >= i ? white : col,
          u,
          y - 60,
          u + 5,
          y - 60,
          u + 10,
          y - 54,
          u + 5,
          y - 48,
          u,
          y - 48,
          u + 5,
          y - 54
        )
      }
    }
  }

  function guide(lang: Lang, state = read()) {
    const shared = count > 1 && setup.view === undefined
    const operator = shared && arrivals ? runners.find((p) => p.arrival) : undefined
    const player =
      corrected || operator || (shared && runners.find((p) => !parked(p))) || runners[setup.view ?? 0] || runners[0]
    if (confirmed && atMast(player)) return ''
    if (parked(player)) return words(lang, 'A · ВЕРНУТЬСЯ К КОМАНДЕ', 'A · ZURÜCK ZUR CREW', 'A · REJOIN THE CREW')
    // React to the current move immediately. The nine-cable bonus and the
    // train clock, like the score panel, belong to the confirmed run.
    const links = state.runners[player.index].links
    const pilot = player.links === links ? player : { ...player, links }
    const hint = jumpGuide(
      lang,
      pilot,
      ledges,
      lines,
      hooks,
      count,
      state.arrivals,
      state.time,
      state.first,
      state.train,
      tide
    )
    return shared ? 'P' + (player.index + 1) + ' · ' + hint : hint
  }

  function draw(c: Ctx, lang: Lang) {
    c.save()
    const frame = confirmed?.() ?? read()
    const finale = frame.finale
    const age = frame.arrivals ? finale : 0
    const bands = returned(frame.runners)
    c.save()
    if (age && !reduced) {
      const u = clamp((age - 5) / 92, 0, 1)
      const scale = 1 + 0.168 * u * u * (3 - u * 2)
      c.translate(320, 173)
      c.scale(scale, scale)
      c.translate(-320, -173)
    }
    art.skyline(c, time, scroll)
    city.rear(c, time, scroll, train, age, reduced)
    terminal(c, goal - scroll, time, age, bands, reduced)
    connections(c, lines, scroll, time, runners, reduced)
    for (const l of ledges) if (l.x + l.w >= scroll && l.x <= scroll + 640) drawStage(c, l, bands)
    if (!age || age < 32) {
      c.save()
      if (age) c.globalAlpha = clamp(1 - age / 32, 0, 1)
      paintCable(c, scroll, time, runners, hooks, reduced)
      airlift(c, scroll, runners, time, hold, reduced)
      for (const tape of tapes) {
        if (tape.claimed === (1 << count) - 1 || tape.x < scroll - 20 || tape.x > scroll + 660) continue
        const x = tape.x - scroll,
          y = tape.y + (reduced ? 0 : Math.round(Math.sin(time * 0.09) * 3))
        beacon(c, x, y, tape.record ? lines[tape.record - 1].rail.y : 0, reduced ? 0 : time)
        if (tape.record) {
          path(c, dark, x - 27, y, x, y - 22, x + 27, y, x, y + 22)
          path(c, white, x - 25, y, x, y - 20, x + 25, y, x, y + 20)
          path(c, rose, x - 21, y, x, y - 17, x + 21, y, x, y + 17)
          text(c, mark(tape.record) + ' / 0' + tape.record, x, y - 26, white, 11)
        }
        cassette(c, x, y)
      }
      c.restore()
    }
    for (const p of runners) {
      const col = trim[p.id]
      if (age && !p.arrival) continue
      if (p.rescue) {
        const icon = parked(p) ? ' · A' : p.regroup ? ' »' : ' ↺'
        text(c, 'P' + (p.index + 1) + icon, clamp(p.x - scroll, 45, 598), 282 - p.index * 19, col, 16)
        continue
      }
      // Space out matching silhouettes without altering their collision positions.
      const x = p.x - scroll + lane(p, runners)
      const y = p.y
      if (
        !age &&
        !setup.entrance &&
        (setup.view === undefined || p.index === setup.view) &&
        !p.arrival &&
        !hold &&
        !hooks.some((h) => h.lift && !(h.lit & (1 << p.index)) && Math.abs(h.x - p.x) < 220)
      ) {
        const target = aim(corrected ?? p, ledges, lines, time, goal, setup.seed, power, tide)
        // A moving deck or a live gate may change phase as the wind
        // changes. Only mark a stable surface while drafting.
        if (target && (!p.draft || (target.kind === 'deck' && ['roof', 'rail', 'spikes'].includes(target.deck.deck))))
          landing(c, p, target, scroll)
      }
      const answer =
        p.arrival && time > p.arrival.at + 14 && Math.abs(p.vx) < 0.18
          ? age
            ? clamp(Math.floor(1 + (age - 11 - p.arrival.place * 3) / 5), 1, 42)
            : hold
            ? 8
            : 0
          : undefined
      cast.paint(c, p, x, y, scroll, time, answer)
      carriage(c, p, p.x - x, time, reduced)
      if (!reduced && p.gear.sink) wake(c, x, y, p.gear.sink, p.gear.press, col)
      if (age) continue
      if (p.distress) help(c, x, y, time, reduced)
    }
    if (!age && !setup.entrance) readouts(c, runners, scroll, frame.runners, setup.view)
    if (finale && !arrivals) {
      const u = clamp(finale / 84, 0, 1)
      const tide = 330 - u * u * (3 - 2 * u) * 124
      c.save()
      c.translate(0, tide - 323)
      box(c, '#271547', 0, 321, 640, 180)
      for (let i = 0; i < 70; i++) {
        const a = (i * 67 + time) % 628
        box(c, i % 3 ? '#5c3273' : '#295586', a, 333 + ((i * 29) % 120), 7 + (i % 24), 1)
      }
    }
    water(c, time, scroll)
    wash(c, time, scroll)
    if (finale && !arrivals) c.restore()
    for (const s of sparks) if (!confirmed || s.owner === setup.view) box(c, s.col, s.x - scroll, s.y, 2, 2)
    if (confirmed) for (const s of frame.sparks) if (s.owner !== setup.view) box(c, s.col, s.x - scroll, s.y, 2, 2)
    if (!reduced && scroll > 1940 && scroll < 4830) {
      c.save()
      c.globalAlpha = clamp(Math.min((scroll - 1940) / 280, (4830 - scroll) / 230), 0, 1)
      art.rain(c, time, scroll)
      c.restore()
    }
    c.restore()
    if (finale) {
      radio.close()
      closing(c, finale, arrivals, count, lang)
      c.restore()
      return
    }
    if (!setup.entrance) hud(c, lang, frame, runners[setup.view ?? 0]?.charge)
    c.restore()
  }

  function hud(c: Ctx, lang: Lang, frame: ReturnType<typeof read>, charge: number) {
    const { runners, hooks, time, limit, train, arrivals, first, radio: station } = frame
    for (const p of runners) {
      const x = [10, 448, 10][p.index],
        y = p.index === 2 ? 47 : 10,
        col = trim[p.id]
      path(c, '#09061ae3', x - 3, y - 3, x + 192, y - 3, x + 180, y + 32, x - 3, y + 32)
      art.portrait(c, p.id, x, y)
      text(c, 'P' + (p.index + 1), x + 35, y + 7, col, 13, 'left')
      cassette(c, x + 76, y + 7)
      text(c, String(p.tapes).padStart(2, '0'), x + 92, y + 7, gold, 13, 'left')
      const percent = Math.min(99, Math.floor((p.x * 100) / goal))
      text(c, p.arrival ? '✓' : percent + '%', x + 171, y + 7, p.arrival ? blue : white, 13, 'right')
      meter(c, x + 36, y + 17, 137, p.arrival ? 1 : p.x / goal, col, 5)
      const cooldown = p.index === setup.view ? charge : p.charge
      text(c, 'B', x + 40, y + 26, cooldown ? '#cf87a3' : white, 10)
      meter(c, x + 47, y + 25, 126, 1 - cooldown / 61, cooldown ? '#ac628e' : white, 3)
      if (p.streak > 1) text(c, '×' + p.streak, x + 131, y + 7, blue, 11)
      for (let j = 0; j < 3; j++) box(c, p.records & (1 << j) ? gold : '#583148', x + j * 11, y + 30, 9, 3)
    }
    const h = runners[setup.view ?? 0] || runners[0]
    const lit = 1 << h.index
    path(c, '#06051ad9', 223, 4, 417, 4, 405, 41, 235, 41)
    text(c, words(lang, 'ВЫШКА', 'FUNKTURM', 'TOWER'), 276, 16, gold, 12)
    for (const eye of hooks) {
      const x = 244 + eye.id * 9
      const color = eye.lit & lit ? gold : h.line?.hook === eye ? blue : '#624569'
      path(c, color, x, 26, x + 4, 30, x, 34, x - 4, 30)
    }

    text(
      c,
      String(Math.ceil(((arrivals ? first + waitForCrew : limit) - time) / 60)),
      366,
      24,
      limit - time < 600 ? rose : white,
      19
    )
    const note = guide(lang, frame)
    const small =
      typeof window !== 'undefined' && window.innerWidth <= 600 && window.innerWidth <= window.innerHeight &&
      c.canvas?.id === 'game'
    if (!small) box(c, '#0b081ddb', 0, 330, 640, 24)
    railTime(c, train, time, h.x, goal, small ? trim[h.id] : undefined)
    radio.draw(c, time, lang, note, small, station)
    if (!small) text(c, note, 320, 342, white, Math.min(13, 994 / note.length))
  }

  callSpot(game, (i) => {
    const p = runners[i]
    return {
      x: p.x - scroll,
      y: p.y,
      mark: p.arrival ? 'lift' : p.rescue ? 'assist' : p.line || p.zip ? 'wire' : p.y < 185 ? 'roof' : 'deck',
    }
  })

  function read() {
    return {
      runners,
      ledges,
      hooks,
      lines,
      tapes,
      train,
      sparks,
      time,
      goal,
      scroll,
      limit,
      lastThud,
      arrivals,
      first,
      finale,
      hold,
      radio,
    }
  }

  // The source never points at the preview. Map every standing surface once.
  // A return spring has the same index as the spike bank it belongs to.
  function follow(source: () => ReturnType<typeof read>) {
    confirmed = source
    const initial = source()
    const platforms = new Map(initial.ledges.map((p, i) => [p, ledges[i]]))
    initial.lines.forEach((l, i) => platforms.set(l.bridge, lines[i].bridge))
    function copyStation(l: (typeof lines)[number], from: (typeof lines)[number]) {
      l.active = from.active
      l.caught = from.caught
      l.opened = from.opened
      l.pulse = from.pulse
      l.bridge.y = from.bridge.y
    }
    function sync(holdRescue = false) {
      waitForReturn = holdRescue
      corrected = undefined
      const s = source()
      ;({ time, scroll, limit, lastThud, arrivals, first, finale, hold } = s)
      game.result = undefined
      Object.assign(train, s.train)
      copyRows(sparks, s.sparks)
      copyRows(hooks, s.hooks)
      for (let i = 0; i < tapes.length; i++) tapes[i].claimed = s.tapes[i].claimed
      for (let i = 0; i < ledges.length; i++) {
        const { x, y, drift, breaker } = s.ledges[i]
        const p = ledges[i]
        p.x = x
        p.y = y
        p.drift = drift
        p.breaker = breaker
      }
      for (let i = 0; i < lines.length; i++) copyStation(lines[i], s.lines[i])
      for (const p of s.runners) copyRunner(p)
    }

    function copyRunner(p: Runner) {
      const target = runners[p.index]
      const g = target.gear,
        trail = g.trail
      Object.assign(target, p)
      target.gear = Object.assign(g, p.gear)
      target.gear.trail = trail
      copyRows(trail, p.gear.trail)
      target.checkpoint = platforms.get(p.checkpoint)!
      target.ledge = p.ledge && platforms.get(p.ledge)!
      target.line = p.line && { ...p.line, hook: hooks[p.line.hook.id] }
      target.zip = p.zip && { ...p.zip, track: lines[p.zip.track.id - 1] }
      target.arrival = p.arrival && { ...p.arrival }
      return target
    }

    // Only this controller can predict its own next input. Show friends at
    // confirmed positions, keeping boots on the decks as the lifts advance.
    // These edits are for drawing only. sync() starts each new simulation.
    function present(camera: number, priorY?: number) {
      scroll = camera
      const s = source()
      const pilot = runners[setup.view!]
      // A late cable release or lift can change the airborne path by a
      // hundred pixels at once. Ease just the drawing, keeping the real
      // trajectory for the landing target and the next move. A touchdown
      // always plants the boots on the deck on that exact frame.
      if (priorY !== undefined && !pilot.rescue && !pilot.ledge && !pilot.zip && !pilot.arrival) {
        const y = clamp(pilot.y, priorY - 32, priorY + 32)
        if (pilot.y !== y) {
          corrected = { ...pilot }
          for (const dot of pilot.gear.trail) dot.y += y - pilot.y
          pilot.y = y
        }
      }
      const seat = 1 << pilot.index
      hold = s.hold
      Object.assign(train, s.train)
      for (const p of s.runners) {
        if (p.index === pilot.index) continue
        const q = copyRunner(p)
        if (!p.ledge || !q.ledge) continue
        const dx = q.ledge.x - p.ledge.x,
          dy = q.ledge.y - p.ledge.y
        if (dx || dy) {
          q.x += dx
          q.y += dy
          for (const mark of q.gear.trail) {
            mark.x += dx
            mark.y += dy
          }
        }
      }
      for (let i = 0; i < tapes.length; i++) tapes[i].claimed = s.tapes[i].claimed | (tapes[i].claimed & seat)
      for (let i = 0; i < lines.length; i++)
        if (!s.lines[i].active && !(pilot.records & (1 << i))) copyStation(lines[i], s.lines[i])
      for (const hook of hooks) {
        const from = s.hooks[hook.id]
        if (!(hook.lit & seat) || from.lit & seat) Object.assign(hook, from)
        else hook.lit = from.lit | seat
      }
    }

    return { sync, present }
  }

  return {
    game,
    read,
    follow,
    listen,
    get closing() {
      return !!finale
    },
  }
}

function copyRows<T extends object>(to: T[], from: T[]) {
  for (let i = 0; i < from.length; i++) to[i] = Object.assign(to[i] ?? {}, from[i])
  to.length = from.length
}
