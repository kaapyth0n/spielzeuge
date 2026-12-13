import { A, B, U, D, L, R, rng, type Setup, type Game, type Lang } from './engine'
import { trim, type Pose } from './street-sprites'
import {
  banner,
  blue,
  box,
  cassette,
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
type Call = 'parry' | 'counter' | 'break' | 'link' | 'phase' | 'shield' | 'bait'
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
interface Fighter {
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
  let tape: { x: number; y: number } | null = null
  let sparks: Spark[] = []
  const roundTime = duel ? 45 : 100
  const game: Game = { tick, draw }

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
    if (f.swing || f.stun) return 0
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

  function update(f: Fighter, keys: number) {
    f.vx *= 0.8
    f.x += f.vx
    if (!f.hp) {
      f.death++
      return
    }
    const g = nearest(f)
    if (f.ai) keys = g ? brain(f, g) : 0
    const down = keys & ~f.previous
    f.previous = keys
    f.run = false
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
      fx('boom')
    }
    const dx = Number(!!(keys & R)) - Number(!!(keys & L))
    const dy = Number(!!(keys & D)) - Number(!!(keys & U))
    // Let a well-timed response cancel a committed combo, even when the
    // attacker closes in from behind. A miss still costs the full dash.
    const incoming = !duel && !f.ai && down & B && !f.dash ? threat(f) : undefined
    if (incoming) {
      f.dir = incoming.x > f.x ? 1 : -1
      f.tapB = 0
      f.safe = 19
      begin(f, 'dash', true)
    }
    const linked = !f.ai && f.tapA && f.swing && linkWindow(f.swing)
    if (linked || (duel && !f.ai && f.swing && f.swing.tick >= f.swing.wind + activeTime(f.swing) && down & (D | U)))
      f.swing = undefined
    if (!f.swing) {
      if (g && (duel || f.ai || Math.abs(g.x - f.x) < 65 || !dx)) f.dir = g.x >= f.x ? 1 : -1
      else if (dx) f.dir = dx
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
    const dash = s.move === 'dash',
      kick = s.move === 'kick'
    const active = s.tick - s.wind
    if (active < 0 || active >= activeTime(s)) return
    for (const g of field) {
      if (!g.hp || g === f || s.hit.has(g) || g.safe || (!duel && f.ai === g.ai)) continue
      const dx = (g.x - f.x) * f.dir
      if (dx < -(dash ? 24 : 12) * unit || dx > (kick ? 71 : 64) * unit || Math.abs(f.y - g.y) > 24) continue
      if (f.z - g.z > 56 || g.z - f.z > (dash ? 63 : 78)) continue
      s.hit.add(g)
      const facing = (f.x - g.x) * g.dir >= -6
      const guard = g.guard && facing && !dash
      if (guard && g.parry) {
        g.punish = 40
        g.parry = g.dash = 0
        f.swing = undefined
        f.stun = 34
        call(g, 'parry')
        burst(g.x, g.y - 64, blue, 21)
        fx('coin')
        stop = 5
        return
      }
      const windup = g.swing && g.swing.tick < g.swing.wind + activeTime(g.swing)
      const armor = g.ai && windup && !s.counter && (duel || (g.id >= 4 && !dash))
      const broken = dash && g.guard
      let damage = strikePower[s.move] + (s.linked ? 9 : 0) + (s.counter ? 28 : 0)
      if (f.ai) damage = duel ? (dash ? 33 : kick ? 29 : 21) : f.id === 5 ? (f.fury ? 42 : 36) : f.id === 4 ? 28 : 19
      else damage += power
      if (broken) {
        g.broken++
        damage += 15
      }
      if (guard) damage = 1
      if (armor) damage = 3
      if (!g.ai && guard) g.dash = Math.max(0, g.dash - 12)
      if (s.counter) call(f, 'counter')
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
        f.chain = 74
      }
      f.score += damage * 10 + (!g.hp ? 250 : 0) + (s.counter ? 175 : s.linked ? 60 : 0)
      const impact = g.x - f.dir * 10 * unit
      burst(impact, g.y - g.z - 49 * unit, guard || armor ? blue : !g.hp ? rose : gold, !g.hp ? 32 : 13)
      fx(!g.hp ? 'boom' : 'hit')
      shake = !g.hp || s.counter ? 7 : 4
      stop = !g.hp || s.counter ? 5 : guard || armor ? 1 : 2
    }
  }

  function separate() {
    for (let i = 0; i < field.length; i++) {
      const f = field[i]
      if (!f.hp) continue
      for (const g of field.slice(i + 1)) {
        if (!g.hp || Math.abs(f.z - g.z) > 51) continue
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
    victor = undefined
    timer = 0
    round++
    team.forEach((f, i) => {
      const start = fighter(f.id, i, f.max, [141, 499, 320][i], 319, f.ai)
      Object.assign(f, start, { swing: undefined, call: undefined, rounds: f.rounds, score: f.score })
    })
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
    if (transition > 0) {
      transition--
      for (const f of field) if (!f.hp) update(f, 0)
      if (tape) {
        if (transition === 43) {
          burst(320, 149, gold, 24)
          fx('coin')
        }
        if (!transition) finish(true)
      } else if (duel) {
        if (!transition) {
          if (victor && victor.rounds >= 2) finish(!victor.ai)
          else reset()
        }
      } else {
        for (const f of team) {
          f.run = true
          f.dir = 1
          f.x += clamp(145 - 34 * f.index - f.x, -5, 5)
        }
        offset += ((wave + 1) * 640 - offset) / (transition + 1)
        if (!transition) {
          wave++
          spawn()
        }
      }
      return
    }
    // A brief beat between duel rounds. The main engine supplies the first count-in.
    timer++
    if (duel && round > 1 && timer < 53) return
    for (const f of field) update(f, (keys[f.index] || 0) | (buffer[f.index] || 0))
    buffer.fill(0)
    separate()
    if (!duel) {
      scroll()
      hazards()
    }
    // Rotate first contact to avoid consistently favouring a particular controller.
    for (let i = 0; i < field.length; i++) strike(field[(i + elapsed) % field.length])
    const alive = team.filter((f) => f.hp > 0)
    const expired = timer >= roundTime * 60
    if (duel) {
      if (alive.length <= 1 || expired) {
        const ranking = [...team].sort((a, b) => b.hp - a.hp || b.score - a.score)
        if (ranking[0].hp === ranking[1].hp && ranking[0].score === ranking[1].score) {
          // A tied timeout shouldn't award a round by controller order.
          finish(false)
          return
        }
        victor = ranking[0]
        victor.rounds++
        transition = 82
      }
    } else if (!alive.length || expired) finish(false)
    else if (field.every((f) => !f.ai || !f.hp)) {
      if (wave === 2) {
        const last = field.find((f) => f.ai && f.death === 0)!
        tape = { x: last.x, y: last.y - 44 }
        transition = 78
        alarm = 0
        repair = null
        for (const f of alive) {
          f.swing = undefined
          f.run = false
          f.safe = f.stun = 0
        }
      } else {
        transition = 112
        alarm = 0
        repair = null
        for (const f of team) {
          f.hp = Math.min(f.max, Math.max(f.hp, 30) + 29)
          f.swing = undefined
          f.stun = 0
          f.death = 0
          f.safe = 0
          f.vx = 0
        }
        fx('coin')
      }
    }
  }

  function label(f: Fighter, lang: Lang) {
    return f.ai ? words(lang, 'БОТ', 'CPU', 'CPU') : 'P' + (f.index + 1)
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
      case 'bait':
        return words(lang, 'ЛОВУШКА +300', 'FALLE +300', 'TRAP +300')
    }
  }

  function drawTells(c: Ctx) {
    for (const f of field) {
      const s = f.swing
      if (!f.hp || !s || s.tick >= s.wind || (!f.ai && (!duel || s.wind < windowTicks))) continue
      const danger = duel && s.move === 'dash'
      const col = danger ? rose : counterWindow(s) ? gold : blue
      const width = reach(s) * unit,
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

  function drawTellLabel(c: Ctx, f: Fighter, lang: Lang) {
    if (!f.hp) return
    const s = f.swing
    const top = f.y - f.z - 94 * unit * (f.id === 5 ? 1.23 : 1)
    const windup = s && s.tick < s.wind && (f.ai || (duel && s.wind >= windowTicks))
    const y = Math.max(69, top - (duel || !f.ai ? 24 : 20))
    if (windup) {
      const red = duel && s.move === 'dash'
      const col = red ? rose : counterWindow(s) ? gold : blue
      const symbol = !f.ai ? '!' : red ? '↑' : counterWindow(s) ? (duel ? '↓' : 'B') : '!'
      const x = clamp(f.x, 23, 617)
      path(c, dark, x - 21, y + 10, x - 15, y - 12, x + 21, y - 12, x + 15, y + 10)
      box(c, col, x - 20, y + 9, 37, 3)
      box(c, white, x - 20, y + 9, (37 * s.tick) / s.wind, 3)
      text(c, symbol, x, y, col, 19)
    } else if (f.call && !f.z && f.call.life > 0) {
      const msg = feedback(f.call.kind, lang)
      const w = 5 + msg.length * 3.8
      const x = clamp(f.x, w, 640 - w)
      const col = f.call.kind === 'phase' ? rose : f.call.kind === 'shield' ? blue : gold
      text(c, msg, x, y - (37 - f.call.life) / 5, col, 12)
    } else if (f.hits > 1 && !f.ai) text(c, '×' + f.hits, f.x, y, gold, 17)
    if (!f.ai && s && linkWindow(s)) {
      box(c, dark, f.x - 22, f.y + 6, 44, 13)
      text(c, '› A ‹', f.x, f.y + 13, blue, 12)
    }
  }

  function guide(lang: Lang) {
    if (duel) {
      if (team.some((f) => !f.ai && f.punish))
        return words(lang, 'A · НАНЕСИ ОТВЕТНЫЙ УДАР', 'A · JETZT KONTERN', 'A · STRIKE BACK NOW')
      if (team.some((f) => f.ai && f.swing?.move === 'dash' && f.swing.tick <= f.swing.wind))
        return words(lang, '↑ · ПЕРЕПРЫГНИ РЫВОК', '↑ · ÜBER DEN ANSTURM SPRINGEN', '↑ · JUMP THE RUSH')
      return words(
        lang,
        '↓ НА ЖЁЛТЫЙ · ↑ НА КРАСНЫЙ · B ПРОБИВАЕТ БЛОК',
        '↓ BEI GELB · ↑ BEI ROT · B BRICHT DEN BLOCK',
        '↓ ON YELLOW · ↑ ON RED · B BREAKS GUARD'
      )
    }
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

  function drawFighter(c: Ctx, f: Fighter, lang: Lang) {
    if (f.death > 19) return
    const col = trim[f.id]
    const size = unit * (f.id === 5 ? 1.23 : 1)
    const y = f.y - f.z
    const top = y - 94 * size
    c.fillStyle = '#070318a8'
    c.beginPath()
    c.ellipse(f.x, f.y + 1, 36 * size, 5 * size, 0, 0, 2 * Math.PI)
    c.fill()
    box(c, col + '99', f.x - 19 * size, f.y + 1, 38 * size, 2)
    if (!f.hp) {
      c.save()
      c.globalAlpha = clamp(1.3 - f.death / 17, 0, 1)
      c.translate(f.x, y)
      c.rotate(-f.dir * Math.min(1.5, f.death * 0.1))
      art.sprite(c, f.id, 'hurt', elapsed, 0, 0, size, f.dir)
      c.restore()
      return
    }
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
    if (f.guard) {
      c.strokeStyle = f.parry ? gold : blue
      c.lineWidth = f.parry ? 5 : 2
      c.beginPath()
      c.arc(f.x, y - 61, 66, f.dir === 1 ? -0.82 : Math.PI - 0.82, f.dir === 1 ? 0.82 : Math.PI + 0.82)
      c.stroke()
    }
    if (!duel && f.ai) {
      meter(c, f.x - 23, top - 5, 46, f.hp / f.max, col, 4)
    } else {
      text(c, label(f, lang), f.x, top - 5, col, 12)
      path(c, col, f.x - 4, top + 2, f.x + 4, top + 2, f.x, top + 6)
    }
  }

  function draw(c: Ctx, lang: Lang) {
    c.save()
    box(c, dark, 0, 0, 640, 360)
    if (shake) c.translate((elapsed % 2 ? 1 : -1) * Math.round(shake * 0.7), (elapsed % 3) - 1)
    art.skyline(c, elapsed, offset, wave)
    if (!duel) drawHazards(c)
    if (!transition) drawTells(c)
    for (const f of [...field].sort((a, b) => a.y - b.y || a.z - b.z)) drawFighter(c, f, lang)
    for (const p of sparks) {
      path(c, p.col, p.x, p.y - 2, p.x + p.vx * 2, p.y + p.vy * 2, p.x, p.y + 2, p.x - p.vx, p.y - p.vy)
    }
    art.rain(c, elapsed, offset)
    if (!transition) for (const f of field) drawTellLabel(c, f, lang)
    c.restore()

    c.save()
    c.imageSmoothingEnabled = false
    for (const f of team) {
      const x = [10, 448, 10][f.index],
        y = f.index === 2 ? 54 : 10,
        col = trim[f.id]
      path(c, '#09061ae3', x - 3, y - 3, x + 192, y - 3, x + 180, y + 34, x - 3, y + 34)
      art.portrait(c, f.id, x, y)
      text(c, label(f, lang), x + 36, y + 6, col, 12, 'left')
      if (duel) {
        for (let i = 0; i < 2; i++) {
          const a = x + 168 - 14 * i
          path(c, i < f.rounds ? gold : '#694872', a, y + 1, a + 5, y + 6, a, y + 11, a - 5, y + 6)
        }
      } else text(c, String(f.score).padStart(6, '0'), x + 173, y + 6, white, 12, 'right')
      meter(c, x + 36, y + 14, 139, f.hp / f.max, f.hp < f.max * 0.25 ? rose : col)
      meter(c, x + 36, y + 24, 139, 1 - f.dash / cool, f.dash ? '#8168a2' : white, 4)
    }
    const stage = duel
      ? words(lang, 'РАУНД', 'RUNDE', 'ROUND') + ' ' + round
      : words(lang, 'ВОЛНА', 'WELLE', 'WAVE') + ' ' + (wave + 1) + '/3'
    text(c, stage, 320, 38, gold, 14)
    text(
      c,
      String(Math.max(0, roundTime - Math.floor(timer / 60))),
      320,
      59,
      timer > 60 * (roundTime - 10) ? rose : white,
      21
    )
    if (!transition) {
      box(c, '#0b081ddb', 0, 343, 640, 17)
      text(c, guide(lang), 320, 352, alarm ? gold : white, 12)
    }
    if (tape) {
      const t = clamp((78 - transition) / 35, 0, 1)
      c.save()
      c.translate(tape.x + (320 - tape.x) * t, tape.y + (149 - tape.y) * t - 45 * Math.sin(t * Math.PI))
      c.scale(1 + 1.4 * t, 1 + 1.4 * t)
      cassette(c, 0, 0)
      c.restore()
      if (t >= 1) banner(c, words(lang, 'КАССЕТА ВАША', 'KASSETTE GEBORGEN', 'TAPE RECOVERED'), 104, gold)
    } else if (duel && victor) {
      const name = label(victor, lang)
      banner(c, words(lang, 'ПОБЕДА ' + name, name + ' GEWINNT', name + ' WINS'), 128, trim[victor.id])
    } else if (duel && round > 1 && timer < 53) banner(c, stage, 134, gold)
    else if (!duel && transition > 0) banner(c, words(lang, 'ДАЛЬШЕ', 'WEITER', 'GO') + '  ➜', 114, blue)
    else if (!duel && wave === 2 && elapsed % 70 < 64) {
      const boss = field.find((f) => f.id === 5 && f.hp > 0)
      if (boss) {
        text(c, words(lang, 'СМОТРИТЕЛЬ', 'WÄCHTER', 'WARDEN'), 533, 61, trim[5], 12)
        meter(c, 457, 72, 152, boss.hp / boss.max, trim[5], 6)
      }
    }
    c.restore()
  }

  return game
}

function lift(t: number) {
  return [5, 8, 11, 15, 20][t]
}
