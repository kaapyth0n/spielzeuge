import { finishSheet } from './ring-sheet'
import { ease, followThrough, knockDown, settle, type Ending, type Fall } from './ring-impact'
import { finishShot, finalCall, inkImpact, spriteFall, response } from './ring-finale'
import { corner, label } from './ring-panel'
import { Dojo } from './street-gym'
import { booth } from './ring-view'
import {
  approach,
  arc,
  collision,
  danger,
  mark as charge,
  moves,
  names,
  rising,
  rush,
  stepSkill,
  windUp,
} from './street-skill'
import { A, B, U, D, L, R, rng, type Setup, type Game, type Lang } from './engine'
import { trim, type Pose } from './street-sprites'
import {
  banner,
  blue,
  box,
  clamp,
  dark,
  gold,
  meter,
  painter,
  path,
  rose,
  text,
  white,
  words,
  type Ctx,
} from './street-art'

type Move = 'jab' | 'cross' | 'kick' | 'dash'
type Call =
  | 'parry'
  | 'counter'
  | 'break'
  | 'link'
  | 'phase'
  | 'shield'
  | 'bait'
  | 'team'
  | 'juggle'
  | 'toss'
  | 'crush'
  | 'save'
  | 'read'
interface Swing {
  move: Move
  tick: number
  wind: number
  length: number
  hit: Set<Fighter>
  counter: boolean
  linked: boolean
  landed: boolean
}
export type Skill = 'uppercut' | 'sweep' | 'elbow' | 'throw' | 'super' | 'roll' | 'air'
export interface Fighter {
  skill?: Skill
  fall?: Fall
  breach?: { tick: number; x: number; y: number; dir: number }
  juggle: number
  grabbed?: { by: Fighter; age: number }
  charge: number
  strain: number
  echo: number
  linkBy: number
  helper: number
  assist: number
  stand: number
  saved: boolean
  airHits: number
  touched: boolean
  knocked: number
  feint: number
  peak: number
  counters: number
  technique: number
  rhythm: number
  index: number
  id: number
  ai: boolean
  hp: number
  max: number
  x: number
  y: number
  z: number
  vz: number
  dir: number
  vx: number
  run: boolean
  guard: boolean
  swing?: Swing
  stun: number
  safe: number
  wait: number
  retreat: number
  dash: number
  hits: number
  chain: number
  combo: number
  keep: number
  death: number
  rounds: number
  score: number
  previous: number
  tapA: number
  tapB: number
  parry: number
  lock: number
  punish: number
  attacks: number
  broken: number
  fury: boolean
  call?: { kind: Call; life: number }
}
interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  ttl: number
  col: string
}

function fighter(id: number, index: number, hp: number, x: number, y: number, ai: boolean): Fighter {
  return {
    index,
    fall: undefined,
    breach: undefined,
    id,
    hp,
    max: hp,
    x,
    y,
    ai,
    z: 0,
    vz: 0,
    dir: x > 320 ? -1 : 1,
    vx: 0,
    run: false,
    guard: false,
    juggle: 0,
    charge: 24,
    strain: 0,
    echo: 0,
    linkBy: -1,
    helper: -1,
    assist: 0,
    stand: 0,
    saved: false,
    airHits: 0,
    touched: false,
    knocked: 0,
    feint: 0,
    peak: 0,
    counters: 0,
    technique: 0,
    rhythm: 0,
    stun: 0,
    safe: 0,
    wait: 0,
    retreat: 0,
    dash: 0,
    hits: 0,
    chain: 0,
    combo: 0,
    keep: 0,
    death: 0,
    rounds: 0,
    score: 0,
    previous: 0,
    tapA: 0,
    tapB: 0,
    parry: 0,
    lock: 0,
    punish: 0,
    attacks: 0,
    broken: 0,
    fury: false,
  }
}

const strikePower = { jab: 12, cross: 17, kick: 25, dash: 23 }
const cool = 90
const windowTicks = 15
const activeTime = (s: Swing) => (s.move === 'dash' ? 13 : 6)
const reach = (s: Swing) => (s.move === 'dash' ? 141 : s.move === 'kick' ? 71 : 64)
const counterWindow = (s: Swing) => s.wind - s.tick <= windowTicks && s.tick < s.wind
const linkWindow = (s: Swing) => s.move !== 'dash' && s.landed && s.tick >= s.wind + 5 && s.tick < s.length

function call(f: Fighter, kind: Call) {
  f.call = { kind, life: 37 }
}

function pose(f: Fighter): Pose {
  if (f.stun || !f.hp) return 'hurt'
  if (f.guard) return 'guard'
  if (f.swing) {
    const s = f.swing
    if (s.tick < s.wind) return 'wind'
    if (s.tick < s.wind + (s.move === 'dash' ? 13 : 8)) return s.move
  }
  if (f.z > 0) return f.vz > 0 ? 'rise' : 'fall'
  return f.run ? 'run' : 'idle'
}

export function fight(duel: boolean, setup: Setup): Game {
  const { count, hero, fx, power, level } = setup
  const dice = rng(setup.seed)
  const glitter = rng(setup.seed ^ 899)
  const art = painter(duel ? 'duel' : 'brawl', hero, Math.max(2, count))
  const unit = duel ? 1.65 : 1
  const team = Array.from({ length: duel ? Math.max(count, 2) : count }, (_, i) => {
    const hp = duel ? (i >= count ? 228 + level * 4 : 231 + power * 9) : 164 + power * 10
    return fighter(
      (hero + i) % 3,
      i,
      hp,
      duel ? [141, 499, 320][i] : 124 - i * 34,
      duel ? 319 : 269 + (i % 2 ? 40 : -i * 14),
      i >= count
    )
  })
  let field = [...team]
  let wave = 0,
    round = 1,
    elapsed = 0,
    timer = 0,
    transition = 0,
    offset = 0
  let victor: Fighter | undefined,
    done = false
  let shake = 0,
    stop = 0
  let waveTime = 0,
    alarm = 0,
    lane = 0
  let mark: Fighter | undefined
  let repair: { x: number; y: number } | null = null
  let ending: Ending | undefined
  const motion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')
  // Keep the last block's bodies if the camera can still see that pavement.
  let behind: Fighter[] = []
  let sparks: Spark[] = []
  const roundTime = duel ? 45 : 100
  const game: Game = { tick, draw }
  // The host can keep a single photograph without delaying the result.
  // Never capture the first round, a mere wave transition, or a stale pose.
  Object.defineProperty(game, 'shutter', {
    get() {
      if (!ending || done || ending.kind === 'advance' || (duel && victor && victor.rounds < 2)) return false
      const age = ending.length - transition
      if (ending.timed || !ending.target?.fall) return age >= 28 && age <= 42
      if (ending.target.fall.kind === 'throw') return age >= 11 && age <= 20
      const flight = ending.target.fall.duration
      const open = Math.min(9, Math.floor(flight * 0.33))
      return age >= open && age <= Math.min(flight - 1, open + 10)
    },
  })
  const screen = booth(duel)
  const sheet = finishSheet()
  game.dispose = screen.dispose
  const dojo = setup.practice && duel && count === 1 ? new Dojo(field, () => fx('coin')) : undefined
  if (dojo) game.dojo = dojo

  function spawn() {
    waveTime = alarm = 0
    repair = null
    field = [...team]
    const n = [2, 3, 3][wave] + count - 1
    for (let i = 0; i < n; i++) {
      const id = wave === 2 && i === 0 ? 5 : 3 + ((wave + i) % 2)
      const hp = (id === 5 ? 231 + 38 * (count - 1) : id === 4 ? 104 : 80) + level * 2
      const x = i === 2 && wave > 0 ? 32 : 404 + (i % 3) * 84 + (i > 2 ? 72 : 0)
      const f = fighter(id, field.length, hp, x, 236 + ((i * 37) % 86), true)
      f.wait = 20 + i * 10
      field.push(f)
    }
  }
  if (!duel) spawn()

  function burst(x: number, y: number, col: string, n: number) {
    for (let i = 0; i < n; i++) {
      const a = glitter() * Math.PI * 2,
        speed = (2 + glitter() * 7) * unit
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 1,
        col: i % 3 === 0 ? white : col,
        ttl: 7 + Math.floor(glitter() * 8),
      })
    }
  }

  function nearest(f: Fighter) {
    let target: Fighter | undefined,
      distance = Infinity
    for (const g of field) {
      if (g === f || !g.hp || (!duel && g.ai === f.ai)) continue
      const d = Math.abs(g.x - f.x) + Math.abs(g.y - f.y) * 1.6
      if (d < distance) {
        distance = d
        target = g
      }
    }
    return target
  }

  function brain(f: Fighter, g: Fighter) {
    const dx = g.x - f.x,
      dy = g.y - f.y
    const dist = Math.abs(dx)
    const forward = dx > 0 ? R : L
    const back = dx > 0 ? L : R
    if (f.swing || f.stun || f.grabbed) return 0
    if (duel) {
      // Read the opponent's last exchanges. Retreat out of the follow-up,
      // cover the approach, or commit to a punish that can itself be parried.
      if (f.punish) return dist < 112 ? A : forward
      if (f.z) return f.vz < -3 && dist < 110 ? A : forward
      if (g.swing?.move === 'dash' && g.swing.tick >= 7 && g.swing.tick <= 12 && dist < 220 && f.broken)
        return U | forward
      if (f.retreat) {
        f.retreat--
        if (dist < 133 && f.retreat > 14 && f.x > 75 && f.x < 565) return back
        return D
      }
      if (dist > 195) return forward
      if (f.wait && dist < 128) return D
      if (!f.wait && !f.dash && !g.z && (g.guard || dist > 132 || g.combo >= 2)) return B
      if (dist > 101) {
        if (g.swing && g.combo >= 2 && !f.wait && dist < 123) {
          f.retreat = 16
          return D
        }
        return forward
      }
      if (g.swing && g.swing.tick < g.swing.wind && g.swing.move !== 'dash' && !f.wait && dice() < 0.42) {
        f.retreat = 14
        return D
      }
      return A
    }
    // Runners angle in from a flank. Shield carriers cover the front while
    // advancing, then expose themselves as they recover from a missed kick.
    if (f.retreat) {
      f.retreat--
      if (f.id === 3 && dist < 95) return back | (f.y < 280 ? D : U)
    }
    const flank = f.id === 3 && dist > 115 ? (f.index % 2 ? 31 : -31) : 0
    const step = (Math.abs(dy + flank) > 5 ? (dy + flank < 0 ? U : D) : 0) | (dist > 43 ? forward : 0)
    if (Math.abs(dy) > 20 || f.wait) return step
    if ((f.id === 5 || f.id === 3) && !f.dash && dist > 65 && dist < 125) return B
    return dist < 63 ? A : step
  }

  function begin(f: Fighter, move: Move, counter = false, linked = false) {
    f.skill = undefined
    const dash = move === 'dash'
    if (dash) {
      f.dash = counter ? 24 : f.fury ? 58 : cool
      fx('boost')
    }
    // Telegraph the committed attack *before* impact. Timing varies by
    // archetype and action, never by the rendering client's frame rate.
    const wind = counter
      ? 1
      : f.z
      ? 7
      : !f.ai
      ? dash
        ? duel
          ? 19
          : 6
        : move === 'kick'
        ? 10
        : 6
      : duel
      ? dash
        ? 32
        : move === 'kick'
        ? 29
        : 22
      : f.id === 5
      ? f.fury
        ? 23
        : 38
      : f.id === 4
      ? 32
      : dash
      ? 28
      : 20
    const recovery = f.ai ? (dash ? 35 : f.id === 4 ? 37 : 26) : dash ? 27 : move === 'kick' ? 25 : 16
    f.swing = { move, tick: 0, wind, length: wind + recovery, hit: new Set(), counter, linked, landed: false }
    f.attacks++
    if (f.ai) {
      f.wait = wind + recovery + Math.floor(dice() * 11) + (duel ? 7 : f.fury ? 1 : 14)
      f.retreat = duel ? (dice() < 0.4 ? 30 : 0) : f.id === 3 ? 19 : 0
      fx('select')
    }
  }

  function threat(f: Fighter) {
    return field.find(
      (g) =>
        g.ai &&
        g.hp &&
        g.swing &&
        counterWindow(g.swing) &&
        Math.abs(g.y - f.y) <= 24 &&
        (f.x - g.x) * g.dir >= -12 &&
        Math.abs(f.x - g.x) <= reach(g.swing)
    )
  }

  function drop(f: Fighter, by?: Fighter) {
    knockDown(f, by, unit, offset, field)
    fx(f.fall?.kind === 'throw' ? 'hit' : 'knockout')
  }

  function fallen(f: Fighter) {
    const hit = settle(f, offset)
    if (f.id === 5 && f.fall?.kind === 'throw' && f.death === f.fall.duration + 2) fx('rupture')
    if (!hit) return
    const toss = f.fall?.kind === 'throw'
    const boss = f.id === 5
    shake = Math.max(shake, boss || toss ? 5 : 3)
    burst(f.x, f.y - 4, blue, boss ? 15 : 8)
    if (toss) fx('knockout')
    else if (boss) fx('rupture')
    else if (ending) fx('heavy')
    if (!ending && (duel || boss)) fx('crowd')
  }

  function update(f: Fighter, keys: number) {
    if (!f.hp) return fallen(f)
    f.vx *= 0.8
    f.x += f.vx
    if (f.grabbed && arc(f, unit)) return
    if (!f.swing) f.skill = undefined
    const g = nearest(f)
    if (f.ai) keys = dojo ? dojo.bot() : g ? brain(f, g) : 0
    const down = keys & ~f.previous
    f.previous = keys
    f.run = false
    if (!f.guard && f.strain > 0) f.strain = Math.max(0, f.strain - 0.67)
    if (f.juggle) f.juggle--
    if (f.echo) f.echo--
    if (f.feint) f.feint--
    f.guard = false
    if (f.safe) f.safe--
    if (f.wait) f.wait--
    if (f.dash) f.dash--
    if (f.parry) f.parry--
    if (f.lock) f.lock--
    if (f.punish) f.punish--
    if (f.call && !--f.call.life) f.call = undefined
    if (f.tapA) f.tapA--
    if (f.tapB) f.tapB--
    if (down & A) f.tapA = 7
    if (down & B) f.tapB = 7
    if (f.keep && !--f.keep) f.combo = 0
    if (f.chain && !--f.chain) f.hits = 0
    if (f.z > 0 || f.vz > 0) {
      f.z = Math.max(0, f.z + f.vz)
      f.vz = f.z ? f.vz - 0.65 : 0
      if (!f.z) f.airHits = f.juggle = 0
    }
    const sent = collision(f, field, duel, unit)
    if (sent) {
      burst(sent.x, sent.y - 41, gold, 15)
      fx('hit')
      shake = 6
    }
    if (f.stun) {
      f.stun--
      return
    }
    if (f.id === 5 && !f.fury && f.hp <= f.max / 2) {
      f.fury = true
      f.wait = f.dash = 0
      call(f, 'phase')
      burst(f.x, f.y - 42, rose, 24)
      f.breach = { tick: elapsed, x: f.x + offset, y: f.y, dir: f.dir }
      fx('rupture')
    }
    const dx = Number(!!(keys & R)) - Number(!!(keys & L))
    const dy = Number(!!(keys & D)) - Number(!!(keys & U))
    // Let a well-timed response cancel a committed combo, even when the
    // attacker closes in from behind. A miss still costs the full dash.
    const helper =
      !duel && !f.ai && !!(keys & B) && !dx && !dy && !f.swing && !f.z
        ? team.find(
            (other) =>
              other !== f &&
              !other.hp &&
              !other.saved &&
              other.death > (other.fall?.duration ?? 14) &&
              Math.abs(f.x - other.x) < 58 &&
              Math.abs(f.y - other.y) < 30
          )
        : undefined
    if (helper) {
      f.tapB = 0
      f.guard = true
      helper.helper = f.index
      f.touched = true
      return
    }
    const incoming = !duel && !f.ai && down & B && !f.dash ? threat(f) : undefined
    if (incoming) {
      f.dir = incoming.x > f.x ? 1 : -1
      f.tapB = 0
      f.safe = 19
      begin(f, 'dash', true)
    }
    // A thumb arriving up to four frames late can complete a chord before
    // the first hit becomes active. Do not cancel a counter, or an aerial.
    const committed = f.swing
    if (committed && !f.ai && !committed.counter && !f.z && !f.skill && committed.tick <= 4) {
      const convert = down & (A | B) && (keys & (A | B)) === (A | B) && f.charge >= 24
      const tilt = down & (U | D) && keys & A && committed.move !== 'dash'
      if (convert || tilt) {
        if (committed.move === 'dash') f.dash = 0
        if (tilt) f.tapA = 0
        const follow = convert ? (f.charge >= 100 ? 'super' : 'elbow') : down & U ? 'uppercut' : 'sweep'
        windUp(f, follow, committed.linked)
        fx('rush')
        return
      }
    }
    const linked = (!f.skill || f.skill === 'uppercut') && !f.ai && f.tapA && f.swing && linkWindow(f.swing)
    if (
      linked ||
      (duel && !f.ai && !f.skill && f.swing && f.swing.tick >= f.swing.wind + activeTime(f.swing) && down & (D | U))
    )
      f.swing = undefined
    if (!f.swing) {
      if (g && (duel || f.ai || Math.abs(g.x - f.x) < 65 || !dx)) f.dir = g.x >= f.x ? 1 : -1
      else if (dx) f.dir = dx
      if (!f.ai && down & A && keys & U && f.vz >= 8.56 && f.z > 0 && f.z < 54) f.z = f.vz = 0
      let selected = approach(f, g, duel, keys, down)
      if (!dojo && g && f.ai && !f.z && !f.wait && duel && !f.punish) {
        const dist = Math.abs(g.x - f.x)
        // The CPU remembers repeated passivity and whiffs. It can only
        // change plan after its current animation has actually recovered.
        if (g.guard && g.strain > 17 && dist < 75) selected = 'throw'
        else if (dist < 119 && g.rhythm >= 3 && !f.feint) {
          f.feint = 170
          if (g.z) selected = 'uppercut'
          else if (g.swing && g.swing.tick > g.swing.wind) selected = 'sweep'
          else if (f.charge >= 24) selected = 'elbow'
          if (selected) call(f, 'read')
        } else if (dist < 107 && f.charge >= 100 && f.hp < f.max * 0.55) selected = 'super'
      }
      if (selected) {
        windUp(f, selected, !!linked)
        if (selected === 'super' || selected === 'roll') fx('boost')
        if (selected === 'uppercut' || selected === 'air' || selected === 'sweep') fx('rush')
        return
      }
      if (duel && f.z === 0) {
        if (down & U) {
          f.vz = 11.2
          f.z = 1
          fx('jump')
        } else if (keys & D) {
          f.guard = true
          if (!f.lock && (f.ai ? g && g.combo >= 2 : down & D)) {
            f.parry = windowTicks
            f.lock = 30
          }
          return
        }
      }
      if (f.tapB && !f.dash) {
        if (dx && !duel) f.dir = dx
        f.tapB = 0
        begin(f, 'dash')
      } else if (keys & A || f.tapA) {
        const finisher = f.punish > 0 || f.z > 0
        const move: Move =
          finisher || f.id === 4 || f.id === 5 || (f.ai ? f.attacks : f.combo) % 3 === 2
            ? 'kick'
            : f.combo % 3 === 1
            ? 'cross'
            : 'jab'
        begin(f, move, !!f.punish, !!linked)
        f.tapA = f.punish = 0
        f.combo++
        f.keep = 57
      } else if (f.id === 4 && !f.wait) f.guard = true
    }
    let pace = duel
      ? f.ai
        ? 2.45 + level * 0.06
        : 3.34
      : f.ai
      ? (f.id === 3 || f.fury ? 1.65 : 1.14) + wave * 0.11 + level * 0.022
      : 2.65
    const s = f.swing
    if (s && f.skill) {
      stepSkill(f, unit)
      return
    }
    if (s) {
      s.tick++
      if (s.move === 'dash') {
        if (s.tick >= s.wind && s.tick < s.wind + 12) f.x += f.dir * 6.4 * unit
        pace = 0
      } else {
        if (s.tick <= s.wind && !f.ai && g && Math.abs(g.x - f.x) > 40 * unit) f.x += f.dir * 1.25 * unit
        pace *= f.z ? 0.95 : 0.41
      }
      if (s.tick >= s.length) f.swing = undefined
    }
    if (dx || (!duel && dy)) {
      f.run = true
      f.x += dx * pace * (dy && !duel ? 0.74 : 1)
      if (!duel) f.y = clamp(f.y + dy * pace * (dx ? 0.61 : 0.82), 235, 328)
    }
  }

  function strike(f: Fighter) {
    const s = f.swing
    if (!s || !f.hp) return
    const special = f.skill
    const dash = s.move === 'dash',
      kick = s.move === 'kick'
    const active = s.tick - s.wind
    if (special ? !rush(f) : active < 0 || active >= activeTime(s)) return
    for (const g of field) {
      if (!g.hp || g === f || s.hit.has(g) || g.safe || g.grabbed || (!duel && f.ai === g.ai)) continue
      const dx = (g.x - f.x) * f.dir
      const reachX = special ? moves[special].reach : kick ? 71 : 64
      if (dx < -(dash ? 24 : 12) * unit || dx > reachX * unit || Math.abs(f.y - g.y) > 24) continue
      const high = special === 'uppercut' || g.juggle > 0
      if (
        f.z - g.z > (special === 'air' ? 67 : 56) ||
        g.z - f.z > (special === 'throw' || special === 'sweep' ? 15 : dash ? 63 : high ? 111 : 78)
      )
        continue
      s.hit.add(g)
      const facing = (f.x - g.x) * g.dir >= -6
      const pierce = special === 'throw' || special === 'elbow' || dash
      const crush = g.guard && facing && !pierce && g.strain >= 66
      const guard = g.guard && facing && !pierce && !crush
      if (guard && g.parry) {
        g.punish = 40
        g.strain = 0
        charge(g, 27)
        g.parry = g.dash = 0
        f.swing = undefined
        f.stun = 34
        call(g, 'parry')
        burst(g.x, g.y - 46 * unit, blue, 21)
        fx('clang')
        stop = 5
        return
      }
      const windup = g.swing && g.swing.tick < g.swing.wind + activeTime(g.swing)
      const armor =
        g.ai && windup && !s.counter && special !== 'super' && special !== 'throw' && (duel || (g.id >= 4 && !pierce))
      const broken = (pierce || crush) && g.guard
      let damage = strikePower[s.move] + (s.linked ? 9 : 0) + (s.counter ? 28 : 0)
      if (f.ai) damage = duel ? (dash ? 33 : kick ? 29 : 21) : f.id === 5 ? (f.fury ? 42 : 36) : f.id === 4 ? 28 : 19
      else damage += power
      if (special) damage = moves[special].damage + (s.linked ? 9 : 0) + (f.ai ? 0 : power)
      if (g.juggle > 0) {
        damage = Math.round(damage * (g.airHits > 0 ? 0.68 : 1.12))
        if (g.airHits >= 2) damage = Math.min(10, damage)
      }
      if (f.ai && special === 'super') damage = 15
      if (f.ai && special === 'throw') damage = 27
      if (broken) {
        g.broken++
        damage += 15
      }
      if (guard) {
        damage = 1
        g.strain = Math.min(100, g.strain + (kick ? 36 : 24))
        charge(g, 6)
      } else if (broken) g.strain = 0
      if (armor) damage = 3
      if (!g.ai && guard) g.dash = Math.max(0, g.dash - 12)
      if (crush) call(f, 'crush')
      else if (s.counter) call(f, 'counter')
      else if (broken) call(f, 'break')
      else if (guard || armor) call(g, 'shield')
      else if (s.linked) call(f, 'link')
      g.hp = Math.max(0, g.hp - damage)
      g.vx = f.dir * (guard || armor ? 0.3 : !g.hp ? 8 : kick || dash ? 5.8 : 1.55) * unit
      if (!guard && !armor) {
        s.landed = true
        g.swing = undefined
        g.stun = s.counter || broken ? 27 : dash || kick ? 17 : 10
        g.safe = duel ? 11 : !g.ai ? 27 : 8
        g.hits = g.combo = g.punish = 0
        if (duel && g.ai) {
          g.wait = 0
          g.retreat = 16
        }
        f.hits++
        f.peak = Math.max(f.peak, f.hits)
        if (s.counter) f.counters++
        f.chain = 74
        if (special !== 'super') charge(f, s.counter ? 21 : s.linked ? 22 : 14)
        charge(g, 6)
        f.rhythm = special || s.counter || s.linked ? 0 : Math.min(5, f.rhythm + 1)
        if (g.juggle) {
          g.airHits++
          if (g.airHits < 3) {
            g.vz = 4.1
            g.juggle = g.stun = 17
          }
          call(f, 'juggle')
          f.score += 90
        }
        if (!duel && !f.ai && g.echo && g.linkBy !== f.index) {
          const ally = team[g.linkBy]
          if (ally && ally.hp) {
            charge(f, 10)
            charge(ally, 17)
            f.score += 75
            ally.score += 75
            f.assist++
            ally.assist++
            call(f, 'team')
            burst(g.x, g.y - g.z - 25, blue, 16)
          }
        }
        g.echo = 65
        g.linkBy = f.index
        if (special === 'uppercut' && g.hp && !g.airHits) {
          rising(g, unit)
          g.vx = f.dir * 1.16
          burst(g.x, g.y - 66 * unit, gold, 18)
        }
        if (special === 'throw' && g.hp) {
          g.grabbed = { by: f, age: 0 }
          g.vx = g.vz = 0
          g.safe = 17
          call(f, 'toss')
          stop = 4
        }
        if (special === 'super' && active < 20) {
          g.stun = 13
          g.safe = 7
          g.vx = f.dir * 1.38 * unit
        }
        if (special === 'sweep' && g.hp) {
          g.stun = 22
          g.vx = f.dir * 4.12 * unit
          g.vz = 2.3
          g.z = 1
        }
        if (g.juggle || g.grabbed) g.skill = undefined
      }
      f.score += damage * 10 + (!g.hp ? 250 : 0) + (s.counter ? 175 : s.linked ? 60 : 0)
      const impact = g.x - f.dir * 10 * unit
      const height = special === 'uppercut' ? 74 : special === 'sweep' ? 13 : special === 'throw' ? 42 : 63
      burst(impact, g.y - g.z - height * unit, guard || armor ? blue : !g.hp ? rose : gold, !g.hp ? 32 : 13)
      if (!g.hp) drop(g, f)
      else fx(guard || armor ? 'clang' : s.counter || broken || special === 'super' || kick ? 'heavy' : 'hit')
      shake = Math.max(shake, !g.hp || s.counter ? 7 : 4)
      stop = Math.max(stop, !g.hp || s.counter ? 5 : guard || armor ? 1 : special === 'super' ? 4 : 2)
      if (special === 'throw') break
    }
  }

  function separate() {
    for (let i = 0; i < field.length; i++) {
      const f = field[i]
      if (!f.hp) continue
      for (const g of field.slice(i + 1)) {
        if (!g.hp || g.grabbed || f.grabbed || Math.abs(f.z - g.z) > 51) continue
        const dy = Math.abs(f.y - g.y)
        if (dy > 16) continue
        const gap = (duel ? 52 : 30) - Math.abs(f.x - g.x)
        if (gap > 0) {
          const push = Math.min(gap / 2, 4) * (g.x >= f.x ? 1 : -1)
          f.x -= push
          g.x += push
          if (!duel && f.ai === g.ai) {
            const dir = f.y <= g.y ? 1 : -1
            g.y = clamp(g.y + dir, 235, 328)
            f.y = clamp(f.y - dir, 235, 328)
          }
        }
      }
      f.x = clamp(f.x, 31 * unit, 640 - 31 * unit)
    }
  }

  function scroll() {
    // Follow the squad through each block but never push a live player off screen.
    const active = team.filter((f) => f.hp > 0)
    if (!active.length) return
    const front = Math.max(...active.map((f) => f.x))
    const back = Math.min(...active.map((f) => f.x))
    const center = (front + back) * 0.5
    const change = clamp(center - 293, -2.5, 2.5)
    const next = clamp(offset + clamp(change, front - 609, back - 31), wave * 640, wave * 640 + 300)
    const shift = next - offset
    for (const f of field) f.x -= shift
    for (const f of behind) f.x -= shift
    for (const p of sparks) p.x -= shift
    if (repair) repair.x -= shift
    offset = next
  }

  function hazards() {
    // The warning locks onto a lane, not a character. A sidestep or a
    // well-timed dash beats the pulse. Only the last two blocks have alarms.
    waveTime++
    if (!wave) return
    const active = team.filter((f) => f.hp > 0)
    if (!active.length) return
    const period = wave === 1 ? 242 : 198
    if (waveTime % period === 89) {
      const index = Math.floor(waveTime / period) % active.length
      mark = active[index]
      lane = mark.y
      alarm = 76
      fx('select')
    }
    if (alarm && !--alarm) {
      shake = 5
      fx('boom')
      for (const f of field) {
        if (!f.hp || Math.abs(f.y - lane) > 16 || pose(f) === 'dash') continue
        if (f.ai && mark?.hp && Math.abs(mark.y - lane) > 16) {
          mark.score += 300
          call(mark, 'bait')
        }
        f.hp = Math.max(0, f.hp - (f.ai ? 24 : 22))
        f.swing = undefined
        f.stun = 12
        f.safe = 25
        burst(f.x, f.y - 26, rose, 22)
        if (!f.hp) drop(f)
      }
    }
    if (waveTime === 173) repair = { x: active[0].x > 320 ? 175 : 465, y: lane < 277 ? 314 : 249 }
    if (repair) {
      for (const f of active) {
        if (!f.hp || f.hp === f.max || Math.abs(repair.x - f.x) > 28 || Math.abs(repair.y - f.y) > 19) continue
        f.hp = Math.min(f.max, f.hp + 27)
        f.score += 100
        burst(f.x, f.y - 27, blue, 18)
        repair = null
        fx('coin')
        break
      }
    }
  }

  function drawHazards(c: Ctx) {
    if (alarm > 0) {
      const flash = alarm < 18 && alarm % 6 < 3
      box(c, flash ? '#ff4382bc' : '#ff004047', 0, lane - 16, 640, 32)
      box(c, flash ? white : rose, 0, lane - 16, 640, 2)
      box(c, flash ? white : rose, 0, lane + 14, 640, 2)
      box(c, white, 0, lane - 16, 640 * (1 - alarm / 76), 2)
      for (let i = 0; i < 9; i++) {
        const x = i * 76 + 16,
          y = lane
        path(c, dark, x - 11, y + 10, x, y - 10, x + 11, y + 10)
        text(c, '!', x, y + 3, gold, 14)
      }
    }
    if (repair) {
      const { x, y } = repair
      const top = y - 23 + Math.round(Math.sin(elapsed * 0.1) * 3)
      box(c, blue + '77', x - 11, y, 22, 2)
      box(c, dark, x - 13, top, 26, 23)
      box(c, blue, x - 11, top + 2, 22, 19)
      box(c, dark, x - 9, top + 4, 18, 15)
      box(c, white, x - 6, top + 10, 12, 4)
      box(c, white, x - 2, top + 6, 4, 12)
    }
  }

  function finish(won: boolean) {
    done = true
    game.result = {
      won,
      highlights: team.slice(0, count).map((f) => {
        const clue = (lang: Lang) => {
          const peak = words(lang, 'Серия', 'Kombo', 'Combo') + ' ×' + f.peak
          if (!duel && count > 1) return peak + ' · ' + words(lang, 'Помощь', 'Hilfen', 'Assists') + ' ' + f.assist
          return peak + ' · ' + words(lang, 'Контрудары', 'Konter', 'Counters') + ' ' + f.counters
        }
        return { ru: clue('ru'), de: clue('de'), en: clue('en') }
      }),
      scores: team
        .slice(0, count)
        .map((f) =>
          duel
            ? Math.floor(f.score * 0.45) + f.rounds * 3500 + (won && f === victor ? 5500 : 0)
            : f.score + (won ? 1000 : 0)
        ),
    }
  }

  function reset() {
    victor = ending = undefined
    timer = 0
    round++
    team.forEach((f, i) => {
      const start = fighter(f.id, i, f.max, [141, 499, 320][i], 319, f.ai)
      Object.assign(f, start, {
        skill: undefined,
        grabbed: undefined,
        swing: undefined,
        call: undefined,
        rounds: f.rounds,
        score: f.score,
        peak: f.peak,
        counters: f.counters,
        technique: f.technique,
      })
    })
  }

  function end(kind: Ending['kind'], winner?: Fighter, timed = false) {
    const victims = field.filter((f) => !f.hp && !f.death)
    const target = kind === 'down' ? victims.find((f) => !f.ai) : victims.find((f) => f.id === 5) ?? victims[0]
    victor =
      winner ??
      (kind === 'tape' || kind === 'down'
        ? field.find((f) => f.hp && f.index === target?.fall?.by) ??
          field.find((f) => f.hp && f.ai === (kind === 'down'))
        : undefined)
    transition = { round: 82, advance: 112, tape: 94, down: 80, timeout: 68, draw: 68 }[kind]
    ending = { kind, target, timed, offset, length: transition }
    alarm = 0
    repair = null
  }

  function advance(scene: Ending, age: number) {
    // Let the last opponent land before the squad advances to the next
    // block. Ease the scroll into motion under their first step.
    const delay = 41
    if (age < delay) {
      for (const f of team) {
        if (f.hp) followThrough(f, unit)
        else if (f.death > (f.fall?.duration ?? 14)) f.stand = Math.max(f.stand, Math.round(39 * ease(13, delay, age)))
      }
      return
    }
    if (age === delay) {
      fx('coin')
      for (const f of team) {
        f.hp = Math.min(f.max, Math.max(f.hp, 30) + 29)
        f.skill = f.grabbed = f.fall = f.swing = undefined
        f.stand = f.juggle = f.vz = f.z = f.stun = f.death = f.safe = f.vx = 0
        f.touched = f.guard = false
      }
    }
    const distance = (wave + 1) * 640 - scene.offset
    const shift = scene.offset + ease(delay, scene.length, age) * distance - offset
    offset += shift
    for (const f of field) {
      if (f.ai) f.x -= shift
      else {
        const to = 145 - 34 * f.index
        const progress = (age - delay) / (scene.length - delay)
        const change = (to - f.x) / Math.max(1, transition + 1)
        f.dir = 1
        f.run = progress < 0.96
        f.x += change
      }
    }
    for (const f of behind) f.x -= shift
    if (!transition) {
      behind = field.filter((f) => f.ai && f.x > -80)
      wave++
      ending = undefined
      spawn()
    }
  }

  function curtain(scene: Ending) {
    transition--
    const age = scene.length - transition
    buffer.fill(0)
    for (const f of field) if (!f.hp) fallen(f)
    if (scene.kind === 'advance') return advance(scene, age)
    for (const f of field) if (f.hp) followThrough(f, unit)
    if (age === (scene.target?.fall?.duration ?? 9) + 4) fx('crowd')
    if (scene.kind === 'tape' && age === 51) fx('coin')
    if (transition) return
    if (scene.kind === 'round' && victor) {
      if (victor.rounds >= 2) finish(!victor.ai)
      else reset()
    } else finish(scene.kind === 'tape')
  }

  const buffer = team.map(() => 0)
  function tick(keys: number[]) {
    if (done) return
    if (stop > 0) {
      // Preserve short taps, including on mobile, across impact freezes.
      for (const f of team) buffer[f.index] |= (keys[f.index] || 0) & ~f.previous
      stop--
      return
    }
    if (shake) shake--
    elapsed++
    for (const p of sparks) {
      p.x += p.vx
      p.y += p.vy
      p.vy += 0.46
      p.vx *= 0.92
      p.ttl--
    }
    sparks = sparks.filter((p) => p.ttl > 0)
    if (ending) return curtain(ending)
    // A brief beat between duel rounds. The main engine supplies the first count-in.
    if (dojo) dojo.before(field)
    else timer++
    if (duel && round > 1 && timer < 53) return
    for (const f of team) {
      f.touched = false
      f.helper = -1
    }
    for (const f of field) update(f, (keys[f.index] || 0) | (buffer[f.index] || 0))
    for (const f of team) {
      if (f.hp || f.saved) continue
      const ally = team[f.helper]
      if (ally && ally.touched && ally.hp) {
        if (++f.stand >= 39) {
          f.hp = Math.floor(f.max * 0.38)
          f.saved = true
          f.stand = f.stun = f.death = f.knocked = f.juggle = f.z = f.vz = 0
          f.safe = 70
          f.grabbed = f.swing = f.fall = undefined
          ally.assist++
          ally.score += 300
          charge(ally, 30)
          call(f, 'save')
          burst(f.x, f.y - 49, blue, 28)
          fx('coin')
        }
      } else f.stand = Math.max(0, f.stand - 2)
    }
    buffer.fill(0)
    separate()
    if (!duel) {
      scroll()
      hazards()
    }
    // Rotate first contact to avoid consistently favouring a particular controller.
    for (let i = 0; i < field.length; i++) strike(field[(i + elapsed) % field.length])
    if (dojo) {
      dojo.after(field)
      return
    }
    const alive = team.filter((f) => f.hp > 0)
    const expired = timer >= roundTime * 60
    if (duel) {
      if (alive.length <= 1 || expired) {
        const ranking = [...team].sort((a, b) => b.hp - a.hp || b.score - a.score)
        if (ranking[0].hp === ranking[1].hp && ranking[0].score === ranking[1].score) {
          // A tied timeout shouldn't award a round by controller order.
          return end('draw', undefined, true)
        }
        ranking[0].rounds++
        end('round', ranking[0], expired && alive.length > 1)
      }
    } else if (!alive.length) end('down')
    else if (expired) end('timeout', undefined, true)
    else if (field.every((f) => !f.ai || !f.hp)) end(wave === 2 ? 'tape' : 'advance')
  }

  function feedback(kind: Call, lang: Lang) {
    switch (kind) {
      case 'parry':
        return words(lang, 'ПАРИРОВАНО · A', 'PARIERT · A', 'PARRY · A')
      case 'counter':
        return words(lang, 'КОНТРУДАР', 'KONTER', 'COUNTER')
      case 'break':
        return words(lang, 'ПРОБОЙ', 'DURCHBRUCH', 'BREAK')
      case 'link':
        return words(lang, 'В РИТМ', 'IM TAKT', 'ON BEAT')
      case 'phase':
        return words(lang, 'ЯРОСТЬ', 'WUT', 'FRENZY')
      case 'shield':
        return words(lang, 'ЗАЩИТА', 'SCHUTZ', 'ARMOR')
      case 'team':
        return words(lang, 'СВЯЗКА', 'TEAMTREFFER', 'TEAM HIT')
      case 'juggle':
        return words(lang, 'В ВОЗДУХЕ', 'LUFTKOMBO', 'AIR LINK')
      case 'toss':
        return names(lang).throw
      case 'crush':
        return words(lang, 'СЛОМ', 'GEBROCHEN', 'GUARD CRUSH')
      case 'save':
        return words(lang, 'СНОВА В СТРОЮ', 'ZURÜCK', 'REVIVED')
      case 'read':
        return words(lang, 'ЧИТАЮ ТЕБЯ', 'DURCHSCHAUT', 'READ YOU')
      case 'bait':
        return words(lang, 'ЛОВУШКА +300', 'FALLE +300', 'TRAP +300')
    }
  }

  function drawTells(c: Ctx) {
    for (const f of field) {
      const s = f.swing
      if (!f.hp || !s || s.tick >= s.wind || (!f.ai && (!duel || s.wind < windowTicks))) continue
      const red = duel && danger(f)
      const col = red ? rose : counterWindow(s) ? gold : blue
      const width = (f.skill ? moves[f.skill].reach : reach(s)) * unit,
        y = f.y + 5
      c.save()
      c.translate(f.x, y)
      c.scale(f.dir, 1)
      if (!duel) {
        box(c, col + '24', -9, -29, width + 9, 48)
        for (const h of [-29, 19]) box(c, col + 'aa', -9, h, width + 9, 1)
      }
      box(c, dark, 0, 0, width, 6)
      box(c, col, 0, 1, (width * s.tick) / s.wind, 3)
      path(c, col, width - 8, -5, width + 3, 3, width - 8, 11)
      for (let x = 20; x < width - 18; x += 16) box(c, white, x, 0, 1, 5)
      c.restore()
    }
  }

  // Heads, the timer and both corners occupy the lane before feedback is
  // placed. Prioritise attack tells, then squad calls, then optional counters.
  function drawFeedback(c: Ctx, lang: Lang) {
    const parked = [[320, 0, 320, 49]]
    if (count === 3) parked.push([140, 67, 140, 27])
    if (!duel && wave === 2) parked.push([534, 66, 87, 16])
    const live = field.filter((f) => f.hp > 0)
    const top = (f: Fighter) => f.y - f.z - 94 * unit * (f.id === 5 ? 1.23 : 1)
    for (const f of live) parked.push([f.x, top(f) + 3, duel ? 15 : 23, 13])
    const order = (f: Fighter) =>
      f.swing && f.swing.tick < f.swing.wind && (f.ai || (duel && f.swing.wind >= windowTicks)) ? 0 : f.call ? 1 : 2
    const seen = new Map<Call, number>()
    for (const f of live.sort((a, b) => order(a) - order(b))) {
      const s = f.swing
      const upper = top(f) - (duel || !f.ai ? 27 : 23)
      const place = (w: number, h: number, lift = 0) => {
        for (let i = 0; i < 6; i++)
          for (const n of [0, -1, 1]) {
            const x = clamp(f.x + n * (w + 10), w, 640 - w),
              y = Math.max(54 + h, upper - 4 - lift) - (h * 2 + 3) * i
            if (y < 51 + h || parked.some(([u, v, a, b]) => Math.abs(u - x) < a + w + 3 && Math.abs(v - y) < h + b + 2))
              continue
            parked.push([x, y, w, h])
            return [x, y]
          }
      }
      if (order(f) === 0 && s) {
        const red = duel && danger(f)
        const col = red ? rose : counterWindow(s) ? gold : blue
        const symbol = !f.ai ? '!' : red ? '↑' : counterWindow(s) ? (duel ? '↓' : 'B') : '!'
        const [x, y] = place(20, 12) ?? [clamp(f.x, 22, 618), Math.max(63, upper)]
        path(c, dark, x - 20, y + 10, x - 14, y - 12, x + 20, y - 12, x + 14, y + 10)
        box(c, col, x - 19, y + 9, 36, 3)
        box(c, white, x - 19, y + 9, (36 * s.tick) / s.wind, 3)
        text(c, symbol, x, y, col, 19)
      } else if (f.call && !f.z && f.call.life > 0) {
        const { kind, life } = f.call
        if (Math.abs((seen.get(kind) ?? -650) - f.x) > 102) {
          const msg = feedback(kind, lang)
          const w = 4 + msg.length * 3.82
          const at = place(w, 7, (37 - life) / 5)
          if (at) {
            seen.set(kind, f.x)
            text(c, msg, at[0], at[1], kind === 'phase' ? rose : kind === 'shield' ? blue : gold, 12)
          }
        }
      } else if (!f.ai) {
        const skill = f.skill && f.swing?.landed && f.swing.tick - f.swing.wind < 16 ? names(lang)[f.skill] : ''
        const msg = skill || (f.hits > 1 ? '×' + f.hits : '')
        if (msg) {
          const at = place(4 + msg.length * (skill ? 4 : 5), 9)
          if (at) text(c, msg, at[0], at[1], skill ? blue : gold, skill ? 13 : 17)
        }
      }
      if (!f.ai && s && linkWindow(s) && (!f.skill || f.skill === 'uppercut')) {
        box(c, dark, f.x - 22, f.y + 6, 44, 13)
        text(c, '› A ‹', f.x, f.y + 13, blue, 12)
      }
    }
  }

  function guide(lang: Lang) {
    if (!alarm && team.some((f) => f.hp && !f.ai && f.charge >= 100) && elapsed % 260 < 118)
      return words(
        lang,
        'A + B · ПОЛНЫЙ ЗАРЯД · СЕРИЯ ИЗ ТРЁХ УДАРОВ',
        'A + B · VOLLE ENERGIE · DREIFACHSCHLAG',
        'A + B · FULL CHARGE · TRIPLE STRIKE'
      )
    if (duel) {
      if (team.some((f) => !f.ai && f.punish))
        return words(lang, 'A · НАНЕСИ ОТВЕТНЫЙ УДАР', 'A · JETZT KONTERN', 'A · STRIKE BACK NOW')
      if (team.some((f) => f.ai && danger(f) && f.swing && f.swing.tick <= f.swing.wind))
        return words(lang, '↑ · ПЕРЕПРЫГНИ АТАКУ', '↑ · ANGRIFF ÜBERSPRINGEN', '↑ · JUMP THE ATTACK')
      return words(
        lang,
        '↓ НА ЖЁЛТЫЙ · ↑ НА КРАСНЫЙ · B ПРОБИВАЕТ БЛОК',
        '↓ BEI GELB · ↑ BEI ROT · B BRICHT DEN BLOCK',
        '↓ ON YELLOW · ↑ ON RED · B BREAKS GUARD'
      )
    }
    if (count > 1 && team.some((f) => !f.hp && !f.saved))
      return words(
        lang,
        'УДЕРЖИВАЙ B РЯДОМ С ПАВШИМ ДРУГОМ',
        'B NEBEN GEFALLENEM PARTNER HALTEN',
        'HOLD B BY A DOWNED ALLY'
      )
    if (alarm)
      return words(
        lang,
        'УЙДИ С ПОЛОСЫ · ЗАМАНИ НА НЕЁ ВРАГОВ',
        'WEICH AUS UND LOCKE GEGNER INS ROT',
        'DODGE THE PULSE · LURE ENEMIES ONTO RED'
      )
    if (wave === 2)
      return words(
        lang,
        'B НА ЖЁЛТЫЙ · КОНТРАТАКА ПРОБИВАЕТ БРОНЮ',
        'B BEI GELB · KONTER DURCHBRICHT DIE RÜSTUNG',
        'B ON YELLOW · COUNTERS PIERCE ARMOR'
      )
    return words(
      lang,
      'B НА ЖЁЛТЫЙ · A В РИТМ УСИЛИВАЕТ СЕРИЮ',
      'B BEI GELB · A IM TAKT VERSTÄRKT DIE KOMBO',
      'B ON YELLOW · TAP A ON BEAT FOR EXTRA DAMAGE'
    )
  }

  function drawFighter(c: Ctx, f: Fighter, lang: Lang, stage3: boolean) {
    if (!f.hp) {
      if (!stage3) {
        c.fillStyle = '#070318a8'
        c.beginPath()
        c.ellipse(f.x, f.y + 1, unit * (38 + 15 * ease(3, 14, f.death)), unit * 6, 0, 0, 2 * Math.PI)
        c.fill()
        if (!sheet.draw(c, f, unit, transition)) spriteFall(c, art, f, unit)
      }
      if (!duel && !f.ai && !f.saved && count > 1 && !ending && f.death > (f.fall?.duration ?? 14)) {
        text(c, '♥ B', f.x, f.y - 38, blue, 14)
        meter(c, f.x - 25, f.y - 30, 50, f.stand / 39, blue, 6)
      }
      return
    }
    const col = trim[f.id]
    const size = unit * (f.id === 5 ? 1.23 : 1)
    const y = f.y - f.z
    const top = y - 94 * size
    if (!stage3) {
      c.fillStyle = '#070318a8'
      c.beginPath()
      c.ellipse(f.x, f.y + 1, 36 * size, 5 * size, 0, 0, 2 * Math.PI)
      c.fill()
      box(c, col + '99', f.x - 19 * size, f.y + 1, 38 * size, 2)
      const stance = pose(f)
      const s = f.swing
      const frame = s && s.move === stance ? s.tick - s.wind : elapsed + f.index * 7
      if (stance === 'dash') {
        for (let j = 3; j >= 1; j--) {
          c.save()
          c.globalAlpha = 0.42 - j * 0.08
          art.sprite(c, f.id, stance, Math.max(0, frame - j), f.x - f.dir * 17 * size * j, y, size, f.dir)
          c.restore()
          box(c, col, f.x - f.dir * 77 * size, y - (17 + 7 * j) * size, 55 * size * f.dir, 2)
        }
      }
      c.save()
      if (f.safe > 0 && f.safe % 5 < 2) c.globalAlpha = 0.68
      const win = !!victor && !f.stun && !f.z && (f === victor || (!duel && !f.ai && !victor.ai))
      if (!(win || s) || !sheet.draw(c, f, unit, transition))
        art.sprite(c, f.id, stance, frame, f.x, y, size, f.dir, !f.z)
      c.restore()
      if (s && s.tick >= s.wind && s.tick < s.wind + 5) {
        const ext = lift(s.tick - s.wind)
        c.save()
        c.translate(f.x, y)
        c.scale(f.dir * size, size)
        path(c, col, 26, -32 - ext, 48, -42 - ext, 63, -46 - ext, 57, -41 - ext)
        path(c, white, 47, -46 - ext, 63, -47 - ext, 74, -51 - ext, 65, -46 - ext)
        c.restore()
      }
    }
    if (ending) return
    if (f.guard) {
      c.strokeStyle = f.parry ? gold : blue
      c.lineWidth = f.parry ? 5 : 2
      c.beginPath()
      c.arc(f.x, y - 44 * size, 39 * size, f.dir === 1 ? -0.82 : Math.PI - 0.82, f.dir === 1 ? 0.82 : Math.PI + 0.82)
      c.stroke()
    }
    if (!duel && f.ai) {
      meter(c, f.x - 23, top - 5, 46, f.hp / f.max, col, 4)
    } else {
      if (!duel || count === 3) text(c, label(f, lang), f.x, top - 5, col, 12)
      path(c, col, f.x - 4, top + 2, f.x + 4, top + 2, f.x, top + 6)
    }
  }

  function draw(c: Ctx, lang: Lang) {
    c.save()
    box(c, dark, 0, 0, 640, 360)
    const reduced = !!motion && motion.matches
    const visible = behind.length ? [...behind, ...field] : field
    const audience = response(field, ending, transition)
    const age = ending ? ending.length - transition : 0
    const shot = ending ? finishShot(c, ending, victor, transition, reduced) : undefined
    if (shake && !reduced) c.translate((elapsed % 2 ? 1 : -1) * Math.round(shake * 0.7), (elapsed % 3) - 1)
    const stage3 = screen.draw(c, {
      field: visible,
      elapsed,
      offset,
      wave,
      round,
      transition,
      victor,
      alarm,
      lane,
      shake,
      stop,
      audience,
      reduced,
      focus: shot?.focus,
    })
    if (!stage3) {
      if (elapsed > 2 || ending) sheet.load()
      art.skyline(c, reduced ? 0 : elapsed, offset, wave, reduced ? 0 : audience)
    }
    if (!duel) drawHazards(c)
    if (!ending) drawTells(c)
    for (const f of [...visible].sort((a, b) => a.y - b.y || a.z - b.z || Number(!!a.hp) - Number(!!b.hp)))
      drawFighter(c, f, lang, stage3)
    for (const f of field) inkImpact(c, f, elapsed, offset, unit, reduced)
    for (const p of sparks) {
      path(c, p.col, p.x, p.y - 2, p.x + p.vx * 2, p.y + p.vy * 2, p.x, p.y + 2, p.x - p.vx, p.y - p.vy)
    }
    if (!duel && !reduced) art.rain(c, elapsed, offset)
    if (!ending) drawFeedback(c, lang)
    c.restore()

    c.save()
    c.imageSmoothingEnabled = false
    const stage = dojo
      ? dojo.lesson(lang)
      : duel
      ? words(lang, 'РАУНД', 'RUNDE', 'ROUND') + ' ' + round
      : words(lang, 'ВОЛНА', 'WELLE', 'WAVE') + ' ' + (wave + (ending?.kind === 'advance' ? 2 : 1)) + '/3'
    c.save()
    if (ending) {
      const fade = 1 - ease(1, 8, age)
      c.globalAlpha = ending.kind === 'advance' ? Math.max(fade, ease(86, 106, age)) : fade
    }
    corner(c, team, duel, art, lang, stage, Math.max(0, roundTime - Math.floor(timer / 60)), dojo)
    c.restore()
    if (!ending && !dojo) {
      box(c, '#0b081ddb', 0, 343, 640, 17)
      const note = guide(lang)
      text(c, note, 320, 352, alarm ? gold : white, Math.min(12, 996 / note.length))
    }
    if (ending && shot) finalCall(c, ending, victor, transition, lang, stage, reduced, shot)
    else if (duel && round > 1 && timer < 53) banner(c, stage, 134, gold)
    else if (!duel && wave === 2) {
      const boss = field.find((f) => f.id === 5 && f.hp > 0)
      if (!boss && field.some((f) => f.id === 5 && f.death < 103)) {
        box(c, '#190e28dc', 441, 53, 185, 20)
        text(c, words(lang, 'СМОТРИТЕЛЬ ПОВЕРЖЕН', 'WÄCHTER BESIEGT', 'WARDEN DOWN'), 533, 63, gold, 12)
      }
      if (boss) {
        const name = words(lang, 'СМОТРИТЕЛЬ', 'WÄCHTER', 'WARDEN')
        const title = boss.fury ? name + ' · ' + feedback('phase', lang) : name
        const hue = boss.fury ? rose : trim[5]
        path(c, '#190e28dc', 446, 52, 625, 52, 618, 82, 439, 82)
        text(c, title, 532, 62, boss.fury ? white : hue, 12)
        meter(c, 453, 72, 158, boss.hp / boss.max, hue, 6)
        box(c, white, 531, 71, 2, 8)
      }
    }
    // Carry a broadcast blackout across the change of corners. The reset
    // occurs behind the closed shutter and never under a visible fighter.
    if (duel && !dojo) {
      const closing = ending && victor?.rounds === 1 ? 1 - ease(0, 10, transition) : 0
      const opening = round > 1 ? 1 - ease(0, 10, timer) : 0
      if (closing || opening) {
        c.globalAlpha = Math.max(closing, opening)
        box(c, dark, 0, 0, 640, 360)
        const next = round + (closing ? 1 : 0)
        banner(c, words(lang, 'РАУНД', 'RUNDE', 'ROUND') + ' ' + next, 134, gold)
      }
    }
    c.restore()
  }

  return game
}

function lift(t: number) {
  return [5, 8, 11, 15, 20][t]
}
