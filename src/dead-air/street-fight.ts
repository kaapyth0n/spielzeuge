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
interface Swing {
  move: Move
  tick: number
  wind: number
  length: number
  hit: Set<Fighter>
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
  }
}

const strikePower = { jab: 12, cross: 17, kick: 25, dash: 23 }
const cool = 105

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
      const a = dice() * Math.PI * 2,
        speed = (2 + dice() * 7) * unit
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 1,
        col: i % 3 === 0 ? white : col,
        ttl: 7 + Math.floor(dice() * 8),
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
    if (f.swing || f.stun) return 0
    if (duel) {
      if (f.retreat > 0) {
        f.retreat--
        return f.retreat > 14 ? (dx > 0 ? L : R) : D
      }
      if (!f.wait && dist < 158 && dist > 80 && f.dash === 0 && dice() < 0.035) return B | forward
      if (dist > 101) {
        if (!f.wait && dist < 194 && dice() < 0.012) return forward | U
        return forward
      }
      if (f.wait > 0) return f.wait % 10 < 7 ? D : 0
      if (g.swing && g.swing.tick < g.swing.wind && dice() < 0.54) {
        f.retreat = 8
        return D
      }
      return A
    }
    if (f.retreat > 0) {
      f.retreat--
      if (dist < 95 && f.id !== 5) return dx > 0 ? L : R
    }
    const step = (Math.abs(dy) > 5 ? (dy < 0 ? U : D) : 0) | (dist > 43 ? forward : 0)
    if (Math.abs(dy) > 19 || f.wait > 0) return step
    if (f.id === 5 && f.dash === 0 && dist > 58 && dist < 119) return B
    return dist < 63 ? A : step
  }

  function begin(f: Fighter, move: Move) {
    const dash = move === 'dash'
    if (dash) {
      f.dash = cool - (f.ai ? 20 : 0)
      fx('boost')
    }
    const wind =
      f.ai && !duel ? (f.id === 5 ? 18 : f.id === 4 ? 15 : 11) : dash ? 5 : move === 'kick' ? 9 : f.ai ? 4 : 5
    f.swing = { move, tick: 0, wind, length: wind + (dash ? 24 : move === 'kick' ? 21 : 15), hit: new Set() }
    if (f.ai) {
      f.wait = duel ? 5 + Math.floor(dice() * 9) : 45 + Math.floor(dice() * 32)
      f.retreat = duel ? (move === 'kick' || dice() < 0.16 ? 25 : 0) : 16
    }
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
    const dx = Number(!!(keys & R)) - Number(!!(keys & L))
    const dy = Number(!!(keys & D)) - Number(!!(keys & U))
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
          return
        }
      }
      if (keys & B && !f.dash) {
        if (dx && !duel) f.dir = dx
        begin(f, 'dash')
      } else if (keys & A) {
        const move: Move = f.combo % 3 === 2 ? 'kick' : f.combo % 3 === 1 ? 'cross' : 'jab'
        begin(f, move)
        f.combo++
        f.keep = 52
      }
    }
    let pace = duel ? (f.ai ? 2.16 + level * 0.06 : 3.34) : f.ai ? 1.06 + wave * 0.11 + level * 0.022 : 2.41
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
    if (active < 0 || active >= (dash ? 13 : 6)) return
    for (const g of field) {
      if (!g.hp || g === f || s.hit.has(g) || g.safe || (!duel && f.ai === g.ai)) continue
      const dx = (g.x - f.x) * f.dir
      if (dx < -(dash ? 24 : 12) * unit || dx > (kick ? 71 : 64) * unit || Math.abs(f.y - g.y) > 24) continue
      if (f.z - g.z > 56 || g.z - f.z > (dash ? 63 : 78)) continue
      s.hit.add(g)
      const guard = g.guard && !dash
      const armor = !duel && g.id >= 4 && g.swing && !dash && (!kick || g.id === 5)
      let damage = strikePower[s.move]
      if (f.ai && !duel) damage = Math.round(damage * (f.id === 5 ? 1.08 : 0.88))
      if (!f.ai) damage += power
      if (guard) damage = 2
      g.hp = Math.max(0, g.hp - damage)
      g.vx = f.dir * (guard ? 1.2 : !g.hp ? 8 : kick || dash ? 5.8 : 1.55) * unit
      if (!guard && !armor) {
        g.swing = undefined
        g.stun = dash || kick ? 17 : 11
        g.safe = duel ? (g.ai ? 17 : 8) : !g.ai ? 29 : 9
        if (duel && g.ai) g.wait = 3 + Math.floor(dice() * 4)
        f.hits++
        f.chain = 68
      }
      f.score += damage * 10 + (!g.hp ? 250 : 0)
      const impact = g.x - f.dir * 10 * unit
      burst(impact, g.y - g.z - 49 * unit, guard ? blue : !g.hp ? rose : gold, !g.hp ? 32 : 13)
      fx(!g.hp ? 'boom' : 'hit')
      shake = !g.hp ? 7 : 4
      stop = !g.hp ? 4 : guard ? 1 : 2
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
      lane = active[index].y
      alarm = 76
      fx('select')
    }
    if (alarm && !--alarm) {
      shake = 5
      fx('boom')
      for (const f of active) {
        if (Math.abs(f.y - lane) > 16 || pose(f) === 'dash') continue
        f.hp = Math.max(0, f.hp - 22)
        f.swing = undefined
        f.stun = 12
        f.safe = 25
        burst(f.x, f.y - 26, rose, 22)
      }
    }
    if (waveTime === 173) repair = { x: 420, y: lane < 277 ? 314 : 249 }
    if (repair) {
      for (const f of active) {
        if (!f.hp || Math.abs(repair.x - f.x) > 28 || Math.abs(repair.y - f.y) > 19) continue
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
      Object.assign(f, start, { swing: undefined, rounds: f.rounds, score: f.score })
    })
  }

  function tick(keys: number[]) {
    if (done) return
    if (stop > 0) {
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
    for (const f of field) update(f, keys[f.index] || 0)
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
    if (stance === 'dash') {
      for (let j = 3; j >= 1; j--) {
        c.save()
        c.globalAlpha = 0.42 - j * 0.08
        art.sprite(c, f.id, stance, elapsed, f.x - f.dir * 17 * size * j, y, size, f.dir)
        c.restore()
        box(c, col, f.x - f.dir * 77 * size, y - (17 + 7 * j) * size, 55 * size * f.dir, 2)
      }
    }
    c.save()
    if (f.safe > 0 && f.safe % 5 < 2) c.globalAlpha = 0.68
    art.sprite(c, f.id, stance, elapsed + f.index * 7, f.x, y, size, f.dir, !f.z)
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
      c.strokeStyle = blue
      c.lineWidth = 2
      c.beginPath()
      c.arc(f.x, y - 61, 66, f.dir === 1 ? -0.82 : Math.PI - 0.82, f.dir === 1 ? 0.82 : Math.PI + 0.82)
      c.stroke()
    }
    if (!duel && f.ai) {
      meter(c, f.x - 23, top - 5, 46, f.hp / f.max, col, 4)
      if (s && s.tick < s.wind) text(c, '!', f.x, top - 17, gold, 19)
    } else {
      if (f.hits > 1) text(c, '×' + f.hits, f.x, top - 21, gold, 17)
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
    for (const f of [...field].sort((a, b) => a.y - b.y || a.z - b.z)) drawFighter(c, f, lang)
    for (const p of sparks) {
      path(c, p.col, p.x, p.y - 2, p.x + p.vx * 2, p.y + p.vy * 2, p.x, p.y + 2, p.x - p.vx, p.y - p.vy)
    }
    art.rain(c, elapsed, offset)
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
