import { railScene, canalScene, skiff, bossRig, firstLight } from './shoot-detail'
import { escortBehind, escortFront, radioHud, emergency, escortOrder, squadTags } from './shoot-support-art'
import { Escort } from './shoot-escort'
import { Aftermath, retry, transmission, type Cut } from './shoot-fall'
import { A, B, U, D, L, R, rng, type Game, type Mode, type Setup } from './engine'
import { atlas, trim } from './street-sprites'
import { blue, gold, path, text, words, white } from './street-art'

type Point = { x: number; y: number }
type Drone = Point & {
  marks: number[]
  volley: number[]
  hp: number
  age: number
  type: number
  hit: number
  base: number
  aim: number
  wind: number
}
type Ray = Point & { dx: number; dy: number; owner: number; grazed?: number; charged?: boolean }
type Gate = Point & { passed: number; high: boolean; center: number }
type Relay = Point & { boss: boolean; ttl: number }
type Pulse = { lane: number; delay: number }
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi))
const near = (p: Point, q: Point, x: number, y: number) => Math.abs(p.x - q.x) < x && Math.abs(p.y - q.y) < y
const ink = '#100e29',
  hot = '#ff4667',
  light = '#ffedb4'
const focusTime = 32
const backdrops = new Map<string, HTMLImageElement>()
function background(name: string) {
  if (typeof Image === 'undefined') return null
  if (!backdrops.has(name)) {
    const i = new Image()
    i.src = '/dead-air/art/' + name + '.webp'
    backdrops.set(name, i)
  }
  return backdrops.get(name)!
}
export function shoot(mode: Mode, setup: Setup): Game {
  const { count, power, fx, seed, hero } = setup
  const vertical = mode === 'fly',
    rand = rng(seed),
    sparks = rng(seed ^ 899),
    pose = atlas(vertical ? [] : Array.from({ length: count }, (_, i) => (hero + i) % 3))
  const bg = background(vertical ? 'canal' : 'rail')
  const life = (vertical ? 7 : 8) + Math.ceil(power / 2)
  const segment = Math.round((vertical ? 27 : 24) * (1 + 0.61 * (count - 1)))
  const maxBoss = 3 * segment
  const crew = Array.from({ length: count }, (_, i) => ({
    x: vertical ? 320 + 65 * (i - (count - 1) / 2) : 95 + i * 54,
    y: vertical ? 282 : 258,
    dy: 0,
    prev: 0,
    hp: life,
    cd: 0,
    shield: 0,
    score: 0,
    charge: 100,
    focus: 0,
    burst: 0,
    spread: 0,
    duck: false,
    graze: 0,
    combo: 0,
    beat: 0,
    link: 0,
  }))
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  let wreck: Drone | undefined
  let aftermath: Aftermath | undefined
  const bursts = crew.map(() => 0)
  let ticks = 0,
    shake = 0,
    kills = 0
  const drones: Drone[] = [],
    rays: Ray[] = [],
    parts: (Ray & { time: number })[] = []
  const pods: (Point & { heal: boolean })[] = [],
    gates: Gate[] = []
  let relay: Relay | undefined
  const echoes: Relay[] = []
  let phase = 0,
    cycle = 0
  const pulses: Pulse[] = []
  const bossTime = 1920
  function shower(p: Point, owner: number, n: number) {
    for (let i = 0; i < n; i++)
      parts.push({ x: p.x, y: p.y, dx: sparks() * 8 - 4, dy: sparks() * 8 - 4, owner, time: 8 + sparks() * 18 })
  }
  const escort = new Escort(vertical, crew, life, fx, shower)
  let cause: Cut = 'ray'
  function hurt(p: (typeof crew)[number], reason: Cut = 'ray') {
    if (p.shield > 0 || p.hp <= 0 || p.burst > 0) return
    p.shield = 74
    p.combo = p.beat = 0
    p.hp--
    if (!p.hp) cause = reason
    escort.hurt(crew.indexOf(p))
    shake = 8
    fx('hit')
    shower(p, -1, 22)
  }
  // A short entry shield keeps drones on-screen long enough to read their path.
  function shield(d: Drone) {
    return d.type === 3 ? !!relay?.boss : d.age < (d.type === 2 ? 48 : 25)
  }
  // Resolve a frame as a whole. A shared last hit (including three
  // simultaneous pulses) credits each pilot without favouring a slot.
  function hit(d: Drone, volley: number[], strength = 1) {
    const total = volley.reduce((sum, n) => sum + n, 0)
    if (!total || d.hp <= 0) return
    if (shield(d) && (strength === 1 || d.type === 3)) {
      d.hit = 2
      return
    }
    const remaining = d.type === 3 && phase < 2 ? maxBoss - (phase + 1) * segment : 0
    const damage = Math.min(total * strength, d.hp - remaining)
    for (const [i, n] of volley.entries()) {
      if (!n) continue
      const value = (damage * n) / total
      d.marks[i] += value
      escort.team[i].damage += value
      shower(d, i, 4)
    }
    d.hp -= damage
    d.hit = 4
    if (d.type === 3 && phase < 2 && d.hp <= maxBoss - (phase + 1) * segment) {
      phase++
      d.hp = maxBoss - phase * segment
      signal(true, phase)
      escort.phase(phase)
      cycle = 0
      pulses.length = 0
    }
    if (d.hp <= 0) {
      kills++
      shake = 6
      if (d.type === 3) wreck = d
      else {
        fx('boom')
        shower(d, -1, 18)
      }
      // A finisher cannot take credit for the whole fight. Split the base
      // value by actual damage; each contributor builds their own streak.
      const total = d.marks.reduce((a, v) => a + v, 0)
      d.marks.forEach((value, j) => {
        if (value <= 0) return
        const p = crew[j]
        p.combo = Math.min(8, p.combo + 1)
        p.beat = 150
        p.score += Math.round(((d.type === 3 ? 2500 : 120 + 30 * p.combo) * value) / total)
        if (value < total) escort.team[j].assist++
      })
      if (kills % 4 === 0) pods.push({ x: d.x, y: d.y, heal: kills % 8 === 0 })
    }
  }
  function settle() {
    const won = !!wreck
    const receipt = {
      won,
      highlights: escort.highlights(),
      scores: crew.map((p) => p.score + (won ? p.hp * 100 : 0)),
      transmission: won
        ? transmission(escort)
        : retry(
            cause,
            vertical,
            crew.some((p) => p.hp > 0),
            !!relay?.boss
          ),
    }
    aftermath = new Aftermath(wreck ?? crew[0], receipt, reduced)
    shake = 0
    if (won) fx('rupture')
  }
  function spawn(type: number, x: number, y: number) {
    drones.push({
      marks: crew.map(() => 0),
      volley: crew.map(() => 0),
      x,
      y,
      hp: type === 3 ? maxBoss : type === 1 ? 4 : 2,
      age: 0,
      type,
      hit: 0,
      base: vertical ? x : y,
      aim: 0,
      wind: 0,
    })
  }
  // Optional relays teach the same interception used against each layer
  // of the Jammer. One pilot can run the relay while others hold a line.
  function signal(boss: boolean, n: number) {
    const x = vertical ? [220, 425, 312][n] : [349, 123, 378][n]
    const y = vertical ? [205, 235, 173][n] : [251, 175, 216][n]
    relay = { x: x + Math.round(rand() * 44 - 22), y, boss, ttl: boss ? Infinity : 245 }
    echoes.length = 0
    // Each live team member has a target. Contacts persist even when a
    // partner goes down; one pilot can still finish the circuit alone.
    if (boss) {
      const team = crew.filter((p) => p.hp > 0).length
      if (team > 1)
        echoes.push({
          x: vertical ? [421, 211, 445][n] : [121, 392, 115][n],
          y: vertical ? [264, 201, 253][n] : [175, 248, 255][n],
          boss: true,
          ttl: Infinity,
        })
      if (team > 2)
        echoes.push({
          x: vertical ? [322, 313, 196][n] : [241, 254, 232][n],
          y: vertical ? [284, 298, 286][n] : [256, 237, 164][n],
          boss: true,
          ttl: Infinity,
        })
    }
    fx('select')
  }
  function link() {
    if (!relay) return
    const pending: Relay[] = []
    for (const node of [relay, ...echoes]) {
      const nearby = crew.filter((p) => p.hp > 0 && near(p, node, 24, 27))
      if (nearby.length) {
        for (const p of nearby) {
          escort.team[crew.indexOf(p)].link++
          p.score += Math.floor((node.boss ? 450 : 320) / nearby.length)
          p.link = 55
          p.charge = Math.min(100, p.charge + 35)
          p.shield = Math.max(p.shield, 36)
          p.spread = Math.max(p.spread, node.boss ? 24 : 155)
          if (!node.boss) p.hp = Math.min(life, p.hp + 1)
        }
        shower(node, crew.indexOf(nearby[0]), 22)
        fx('coin')
      } else if (--node.ttl > 0) pending.push(node)
    }
    relay = pending.shift()
    echoes.length = 0
    echoes.push(...pending)
  }
  function target() {
    const alive = crew.filter((p) => p.hp > 0)
    return alive[Math.floor(rand() * alive.length)]
  }
  function fan(d: Drone, angle: number, n: number, gap: number, speed: number) {
    for (let i = -n; i <= n; i++) {
      const a = angle + i * gap
      rays.push({ x: d.x, y: d.y, dx: speed * Math.cos(a), dy: speed * Math.sin(a), owner: -1 })
    }
  }
  function pattern(d: Drone) {
    // A skimmer fires once from a shallow arc. Sentries stop before
    // splitting their salvo. A diver locks a path, then accelerates.
    if (d.type === 2) {
      if (d.age === 19) {
        const p = target()
        d.aim = vertical ? p?.x ?? 320 : p?.y ?? 258
      }
      const speed = d.age > 62 ? 4.65 : 1.55
      if (vertical) {
        d.y += speed
        if (d.age >= 19 && d.age < 53) d.x += clamp(d.aim - d.x, -5, 5)
      } else {
        d.x -= speed * 1.52
        if (d.age >= 19 && d.age < 53) d.y += clamp(d.aim - d.y, -3, 3)
      }
      d.wind = d.age >= 32 && d.age <= 62 ? 63 - d.age : 0
      return
    }
    const sentry = d.type === 1
    const speed = sentry ? (d.age < 68 ? 1.32 : d.age < 128 ? 0.12 : 2.4) : 2.03
    if (vertical) {
      d.y += speed
      d.x = d.base + Math.sin(d.age * 0.047) * (sentry ? 12 : 35)
    } else {
      d.x -= speed * 1.68
      d.y = Math.min(259, d.base + Math.sin(d.age * 0.063) * (sentry ? 15 : 31))
    }
    if (d.age === (sentry ? 61 : 27) || (sentry && d.age === 136)) {
      const p = target()
      if (p) {
        d.aim = Math.atan2(p.y - d.y, p.x - d.x)
        d.wind = sentry ? 28 : 20
      }
    }
    if (d.wind && !--d.wind) fan(d, d.aim, sentry ? 1 : 0, 0.28, sentry ? 2.45 : 2.95)
  }
  function jammer(d: Drone) {
    cycle++
    if (vertical) {
      d.y = Math.min(93, d.y + 1.6)
      d.x = 320 + (101 + phase * 6) * Math.sin(d.age * (0.017 + phase * 0.004))
    } else {
      d.x = Math.max(534, d.x - 2)
      d.y = 204 + (39 + phase * 6) * Math.sin((0.022 + phase * 0.003) * d.age)
    }
    escort.sweep(phase, cycle, (p) => hurt(p, 'sweep'))
    const beat = cycle % 208
    if (vertical && ((phase > 0 && beat === 68) || (count > 1 && beat === 142))) {
      // The arms on the aerial rig launch interceptors on alternate banks.
      // Their searchlight uses the same wind-up as an earlier canal diver.
      const side = d.x < 320 ? 1 : -1
      spawn(2, clamp(d.x + side * 100, 156, 484), d.y + 15)
    }
    if (vertical && phase > 0 && beat === 112) {
      const x = d.x < 320 ? 405 : 235
      gates.push({ x, center: x, y: -22, passed: 0, high: false })
    }
    if (beat === 59 || (phase > 0 && beat === 174) || (phase === 2 && beat === 8)) {
      const p = target()
      if (p) {
        const angle = Math.atan2(p.y - d.y, p.x - d.x)
        fan(d, angle, phase === 2 ? 3 : 2, phase === 2 ? 0.23 : 0.31, 2.52)
      }
    }
    if (beat === 88) {
      const p = target()
      if (!p) return
      const lane = vertical ? p.x : phase === 1 || p.y < 220 ? 224 : 262
      pulses.push({ lane, delay: 58 })
      // In formation the aerial array can lock an extra lane for each
      // pilot. Merge overlapping guards and keep at least half the canal free.
      if (vertical) {
        for (const q of crew) {
          if (q.hp > 0 && pulses.every((w) => Math.abs(w.lane - q.x) > 36)) pulses.push({ lane: q.x, delay: 58 })
        }
        if (phase === 2 && pulses.length === 1) pulses.push({ lane: lane > 320 ? 215 : 425, delay: 58 })
      }
      fx('select')
    }
    // A late second warning forces another sidestep or a quick low slide.
    if (!vertical && phase === 2 && beat === 143) pulses.push({ lane: 224, delay: 59 })
    for (let j = pulses.length - 1; j >= 0; j--) {
      const wave = pulses[j]
      if (--wave.delay === 0) {
        fx('boom')
        shake = 5
      }
      if (wave.delay <= 0) {
        for (const p of crew) {
          const inside = vertical ? Math.abs(p.x - wave.lane) < 26 : wave.lane === 224 ? !p.duck : p.y > 218
          if (inside) hurt(p, vertical ? 'lane' : wave.lane === 224 ? 'high' : 'low')
        }
      }
      if (wave.delay < -11) pulses.splice(j, 1)
    }
  }

  function tick(keys: number[]) {
    if (game.result) return
    if (aftermath) {
      game.result = aftermath.next(fx, vertical)
      return
    }
    ticks++
    escort.start(ticks)
    if (shake) shake--
    if (ticks < bossTime - 140) {
      if (ticks % 570 === 250) signal(false, Math.floor(ticks / 570))
      if (vertical && ticks % 244 === 142) {
        const x = 246 + rand() * 148
        gates.push({ x, center: x, y: -22, passed: 0, high: false })
      }
      if (!vertical && ticks % 201 === 92) {
        const high = [1, 3, 4, 6].includes(Math.floor(ticks / 201))
        gates.push({ x: 680, y: high ? 224 : 263, passed: 0, high, center: 0 })
      }
      if (ticks % Math.max(32, 65 - 6 * count - Math.floor(ticks / 160)) === 0) {
        const type = Math.floor(rand() * 3)
        if (vertical) {
          const x = 187 + rand() * 265
          spawn(type, x, -16)
          if (count > 1 && ticks > 520 && Math.floor(ticks / 120) % 4 === count - 2) spawn(2, x > 320 ? 190 : 450, -34)
        } else spawn(type, 660, type === 2 ? 259 : 190 + rand() * 66)
      }
    }
    if (ticks === bossTime) {
      spawn(3, vertical ? 320 : 700, vertical ? -50 : 236)
      signal(true, 0)
      escort.phase(0)
    }
    bursts.fill(0)
    crew.forEach((p, i) => {
      if (p.hp <= 0) return
      const k = keys[i]
      p.cd--
      p.shield--
      p.burst--
      p.spread--
      if (p.graze) p.graze--
      if (p.link) p.link--
      if (p.beat && !--p.beat) p.combo = 0
      const dx = Number(!!(k & R)) - Number(!!(k & L))
      p.x = clamp(p.x + dx * (vertical ? (k & A ? 3.2 : 4.2) : 3.6), vertical ? 155 : 24, vertical ? 485 : 459)
      if (vertical) {
        p.y = clamp(p.y + 3.4 * (Number(!!(k & D)) - Number(!!(k & U))), 62, 327)
        p.charge = Math.min(100, p.charge + 0.19)
        if (k & B && !(p.prev & B) && p.charge >= 100) {
          p.charge = 0
          p.burst = 40
          bursts[i] = 1
        }
      } else {
        escort.move(i, k)
        if (!(k & A) && p.focus < focusTime) {
          p.focus++
          if (p.focus === focusTime) fx('select')
        }
      }
      p.prev = k
      if (k & A && p.cd <= 0) {
        p.cd = 9 - Math.floor(power / 2)
        const focused = p.focus === focusTime
        p.focus = 0
        if (focused) fx('boost')
        // The beam tracks the closest viable target within a forward cone.
        let slope = 0,
          dist = 700
        for (const d of drones) {
          const forward = vertical ? p.y - d.y : d.x - p.x
          const cross = vertical ? d.x - p.x : d.y - p.y + (p.duck ? -3 : 10)
          if (d.hp > 0 && forward > 0 && forward < dist && Math.abs(cross) < (vertical ? 38 : 65)) {
            slope = clamp(cross / forward, -0.85, 0.85)
            dist = forward
          }
        }
        for (const h of escort.hunters) {
          const forward = p.y - h.y
          if (forward > 0 && forward < dist && Math.abs(h.x - p.x) < 45) {
            slope = clamp((h.x - p.x) / forward, -0.85, 0.85)
            dist = forward
          }
        }
        for (const a of p.spread > 0 ? [-0.16, 0, 0.16] : [0]) {
          const charged = focused && a === 0
          const speed = charged ? 12 : 9
          rays.push({
            charged,
            x: p.x,
            y: p.y + (vertical ? 0 : p.duck ? 3 : -10),
            dx: vertical ? (slope + a) * speed : speed,
            dy: vertical ? -speed : (slope + a) * speed,
            owner: i,
          })
        }
        if (i === 0 || ticks % 4 === 0) fx('shot')
      }
    })
    if (bursts.some(Boolean)) {
      fx('boost')
      shake = 5
      for (const d of drones) hit(d, bursts, d.type === 3 ? 4 : 6)
      escort.burst(bursts)
      for (let j = rays.length - 1; j >= 0; j--) if (rays[j].owner < 0) rays.splice(j, 1)
      if (wreck) return settle()
    }
    link()
    escort.moveEscort(keys, gates)
    for (let j = gates.length - 1; j >= 0; j--) {
      const g = gates[j]
      if (vertical) {
        g.y += 2.05
        g.x = g.center + 34 * Math.sin(g.y * 0.017)
      } else g.x -= 3.3
      crew.forEach((p, i) => {
        if (g.passed & (1 << i) || p.hp <= 0) return
        if (vertical ? Math.abs(p.y - g.y) < 10 : Math.abs(p.x - g.x) < 13) {
          const safe = vertical
            ? Math.abs(p.x - g.x) < 56
            : g.high
            ? p.duck || escort.onDeck(i) || (escort.overpass(g.x) && Math.abs(p.y - (escort.car?.y ?? 0)) < 16)
            : p.y < 214
          if (!safe) hurt(p, vertical ? 'wall' : g.high ? 'high' : 'low')
          else {
            p.score += 80 + p.combo * 10
            p.charge = Math.min(100, p.charge + 15)
            fx('coin')
          }
          g.passed |= 1 << i
        }
      })
      if (g.x < -20 || g.y > 390) gates.splice(j, 1)
    }
    for (let j = drones.length - 1; j >= 0; j--) {
      const d = drones[j],
        boss = d.type === 3
      if (d.hp <= 0 || d.y > 400 || d.x < -40) {
        drones.splice(j, 1)
        continue
      }
      d.age++
      d.hit--

      if (boss) jammer(d)
      else pattern(d)
      for (const p of crew) if (near(d, p, boss ? 47 : 20, boss ? 35 : 20)) hurt(p, 'hull')
    }
    for (const r of rays) {
      r.x += r.dx
      r.y += r.dy
    }
    // A half-second of silence (also while helping someone) banks a single
    // counterpulse. Check the two fronts after motion, before hit detection.
    if (!vertical && rays.some((r) => r.charged)) {
      for (let j = rays.length - 1; j >= 0; j--) {
        const r = rays[j]
        if (r.owner >= 0) continue
        const shot = rays.find((p) => p.charged && near(p, r, 18, 16))
        if (shot) {
          shower(r, shot.owner, 6)
          rays.splice(j, 1)
        }
      }
    }
    for (let j = rays.length - 1; j >= 0; j--) {
      const r = rays[j]
      let gone = r.y < 0 || r.y > 360 || r.x < 0 || r.x > 640
      if (r.owner < 0) {
        for (const [i, p] of crew.entries()) {
          if (p.hp <= 0) continue
          const center = p.duck ? { x: p.x, y: p.y + 13 } : p
          if (near(center, r, vertical ? 8 : 11, vertical || p.duck ? 9 : 19)) {
            hurt(p)
            gone = true
            break
          }
          // A close pass only counts as the ray moves away. Each player
          // can graze a given ray once, with no farming during a shield.
          const dx = center.x - r.x,
            dy = center.y - r.y
          if (
            !((r.grazed || 0) & (1 << i)) &&
            p.shield <= 0 &&
            p.burst <= 0 &&
            dx * r.dx + dy * r.dy < 0 &&
            dx * dx + dy * dy < 900
          ) {
            r.grazed = (r.grazed || 0) | (1 << i)
            p.graze = 29
            p.charge = Math.min(100, p.charge + 16)
            p.score += 60
            if (!vertical) p.spread = Math.max(57, p.spread)
          }
        }
      } else if (escort.intercept(r, r.owner)) gone = true
      else
        for (const d of drones) {
          if (d.hp > 0 && near(r, d, d.type === 3 ? 45 : 16, d.type === 3 ? 34 : 14)) {
            d.volley[r.owner] += r.charged ? 4 : 1
            gone = true
            break
          }
        }
      if (gone) rays.splice(j, 1)
    }
    for (const d of drones) {
      hit(d, d.volley)
      d.volley.fill(0)
    }
    escort.resolveHunters()
    if (wreck) return settle()
    for (let j = parts.length - 1; j >= 0; j--) {
      const r = parts[j]
      r.x += r.dx
      r.y += r.dy
      r.dy += 0.1
      if (--r.time < 0) parts.splice(j, 1)
    }
    for (let j = pods.length - 1; j >= 0; j--) {
      const q = pods[j]
      if (vertical) q.y += 1.3
      else {
        q.x -= 2
        q.y = Math.min(q.y + 1.5, 258)
      }
      const p = crew
        .filter((p) => p.hp > 0 && near(p, q, 24, 28))
        .sort((a, b) => (q.heal ? a.hp - b.hp : a.spread - b.spread))[0]
      if (p) {
        if (q.heal) p.hp = Math.min(life, p.hp + (vertical ? 1 : 2))
        else p.spread = 255
        p.score += 260
        fx('coin')
      }
      if (p || q.x < 0 || q.y > 360) pods.splice(j, 1)
    }
    if (ticks > 5040 || crew.every((p) => p.hp <= 0)) settle()
  }
  const game: Game = {
    tick,
    get shutter() {
      if (!aftermath) return false
      return aftermath.sealed.won ? aftermath.age >= 43 && aftermath.age < 59 : aftermath.age < 13
    },
    draw(c, lang) {
      c.save()
      c.imageSmoothingEnabled = false
      const box = (color: string, x: number, y: number, w: number, h: number) => {
        c.fillStyle = color
        c.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h))
      }
      function label(str: string, x: number, y: number, color: string, size = 12) {
        c.textBaseline = 'alphabetic'
        c.font = 'bold ' + size + 'px "IBM Plex Mono",monospace'
        c.fillStyle = color
        c.textAlign = 'center'
        c.fillText(str, x, y)
      }
      box(ink, 0, 0, 640, 360)
      const visualTick = ticks + (aftermath ? Math.max(0, aftermath.age - 6) : 0)
      if (aftermath?.sealed.won) {
        c.save()
        aftermath.camera(c, vertical)
      }
      if (shake && !reduced) c.translate(Math.sin(ticks * 6) * shake * 0.5, Math.cos(ticks * 3) * shake * 0.45)
      if (bg?.naturalWidth) {
        if (vertical) {
          const y = Math.floor(visualTick * 1.7) % 1140
          c.drawImage(bg, 0, y - 1140, 640, 1140)
          c.drawImage(bg, 0, y, 640, 1140)
        } else {
          // Only the near masts loop. A distant skyline takes the full
          // crossing to travel one eighth of the frame, with one sun.
          const x = -Math.min(96, Math.floor(visualTick * 0.019))
          c.drawImage(bg, x, -12, 736, 414)
        }
      }
      if (!bg?.naturalWidth) firstLight(c, vertical, visualTick)
      if (vertical) canalScene(c, visualTick)
      else
        railScene(
          c,
          visualTick,
          aftermath?.sealed.won ? Math.min(escort.saved.length, Math.floor(aftermath.age / 29)) : 0
        )
      if (aftermath?.sealed.won) {
        aftermath.draw(c, escort, hero, pose, visualTick, (pos, display) => {
          if (wreck) drawJammer({ ...wreck, ...pos, hit: 0 }, display)
        })
        c.restore()
        aftermath.radio(c, lang)
        c.restore()
        return
      }
      escortBehind(c, escort, lang)
      // The arrow points into the live gap. Using the same center as the
      // collision test keeps the moving shutters legible at the last second.
      for (const g of gates) {
        if (vertical) {
          for (const [x, w] of [
            [137, g.x - 197],
            [g.x + 60, 441 - g.x],
          ]) {
            box('#100523', x, g.y - 9, w, 18)
            box(hot, x, g.y - 4, w, 8)
            box(light, x, g.y - 1, w, 2)
          }
          for (const s of [-1, 1]) {
            const u = g.x + 60 * s
            box(ink, u - 4, g.y - 12, 9, 24)
            box(blue, u - 1, g.y - 9, 3, 18)
            path(c, blue, u - 9 * s, g.y - 6, u - 16 * s, g.y, u - 9 * s, g.y + 6)
          }
          text(c, '▼', g.x, g.y, blue, 15)
        } else if (g.high) {
          c.save()
          if (escort.car && escort.overpass(g.x)) {
            const roof = escort.car.y + 25
            c.beginPath()
            c.rect(0, 0, 640, roof - 68)
            c.rect(0, roof + 6, 640, 260 - roof)
            c.clip()
          }
          box(ink, g.x - 12, 0, 24, 246)
          box('#3c2047', g.x - 10, 32, 20, 211)
          for (let j = 40; j < 247; j += 21) {
            path(c, hot, g.x - 9, j, g.x - 9, j - 7, g.x, j, g.x + 9, j - 7, g.x + 9, j, g.x, j + 7)
          }
          box(ink, g.x - 16, 223, 32, 25)
          box(hot, g.x - 15, 244, 30, 3)
          text(c, '↓', g.x, 234, light, 19)
          c.restore()
        } else {
          box(ink, g.x - 14, 240, 28, 43)
          box(hot, g.x - 9, 244, 18, 38)
          for (let k = 0; k < 4; k++) box(ink, g.x - 9, 248 + k * 9, 18, 3)
          text(c, 'B ↑', g.x, 228, light, 14)
        }
      }
      escortFront(c, escort, lang)
      for (const wave of pulses) {
        const { lane, delay } = wave
        const high = lane === 224
        const tint = delay <= 0 ? '#ff306bcc' : delay < 18 ? '#f822534f' : '#ff35682d'
        const progress = clamp(1 - delay / 58, 0, 1)
        if (vertical) {
          box(tint, lane - 26, 32, 52, 328)
          box(hot, lane - 26, 32, 2, 328)
          box(hot, lane + 24, 32, 2, 328)
          box(delay <= 0 ? light : hot, lane - 3, 32, 6, 328 * progress)
          text(c, '↔', lane, 238, light, 23)
        } else {
          const top = high ? 74 : 232,
            bottom = high ? 246 : 282
          box(tint, 0, top, 640, bottom - top)
          box(hot, 0, high ? bottom : top, 640, 2)
          box(delay <= 0 ? light : hot, 640 * (1 - progress), lane - 3, 640 * progress, 6)
          for (let j = 62; j < 632; j += 156) text(c, high ? '↓' : 'B ↑', j, lane - 14, light, 14)
        }
      }
      for (const d of drones)
        if (d.wind > 0) {
          const a = d.type === 2 ? (vertical ? Math.PI / 2 : Math.PI) : d.aim
          c.strokeStyle = d.type === 2 ? '#ff2961a8' : '#ffbd4980'
          c.lineWidth = d.type === 2 ? 3 : 1
          c.setLineDash([6, 8])
          c.lineDashOffset = -ticks * 0.8
          c.beginPath()
          c.moveTo(d.x, d.y)
          c.lineTo(d.x + Math.cos(a) * 680, d.y + Math.sin(a) * 680)
          c.stroke()
          c.setLineDash([])
          text(c, '!', d.x, d.y - 24, d.wind < 9 ? light : hot, 17)
        }
      // The Jammer is a pair of articulated broadcast arrays surrounding
      // a moving transmitter. The exposed eye is the center of its hitbox.
      function drawJammer(d: Drone, display?: Parameters<typeof bossRig>[8]) {
        const accent = [hot, '#d474ff', '#ffd368'][phase]
        const steel = '#544a79',
          edge = '#8e81b2'
        const armed = cycle % 208 >= 36 && cycle % 208 <= 59
        const flare = d.hit > 0 && !shield(d)
        const pulse = Math.round(3 * Math.sin(d.age * 0.25))
        const wing = Math.round(7 * Math.sin(d.age * 0.065))
        bossRig(c, d, vertical, d.age, phase, accent, cycle % 208, shield(d), display)
        c.save()
        c.translate(Math.round(d.x), Math.round(d.y))
        for (const m of [-1, 1]) {
          c.save()
          c.scale(m, 1)
          display?.wing(c, m)
          // Hinges, individual vanes and insulated feed lines.
          path(c, ink, 8, -21, 28, -33, 56, -17 + wing, 65, 8 + wing, 19, 15, 12, 35)
          path(c, steel, 16, -18, 28, -30, 49, -17 + wing, 53, 4 + wing, 17, 5)
          path(c, '#2d224e', 22, -9, 41, -12 + wing, 58, 4 + wing, 20, 10)
          for (let j = 0; j < 4; j++) {
            const x = 24 + j * 6,
              y = -29 + j * 3 + Math.round((wing * j) / 3)
            path(c, ink, x, y, x + 6, y - 2, x + 10, y + 9, x + 5, y + 11)
            path(c, edge, x + 2, y, x + 6, y, x + 7, y + 6, x + 5, y + 7)
          }
          c.translate(0, wing)
          for (let j = 0; j <= phase; j++) {
            const t = 42 + j * 8,
              h = -28 - j * 5
            path(c, ink, t, -2, t + 1, h - 8, t + 8, h, t + 9, -2)
            box(steel, t + 3, h, 3, 14)
            box(accent, t + 2, h - 4, 2, 6)
          }
          path(c, ink, 38, -13, 62, -21, 84, -10, 82, 16, 67, 30, 44, 21)
          path(c, steel, 45, -11, 61, -18, 80, -7, 79, 12, 67, 25, 48, 18)
          path(c, edge, 43, -9, 59, -18, 78, -9, 68, -7, 57, -12)
          for (let j = 0; j < 3; j++) {
            const x = 47 + j * 6
            box(ink, x, -8, 4, 19)
            box(accent, x, -6, 2, 11)
          }
          // Turbine and passenger-side running lights.
          box(ink, 64, -8, 24, 28)
          box(steel, 66, -5, 19, 21)
          box(ink, 69, -4, 12, 22)
          box(edge, 65, -6, 19, 3)
          box(accent, 70, 0, 9, 13)
          box(light, 71, 3, 5, 8)
          box(ink, 66, 15, 20, 9)
          box(edge, 66, 16, 19, 2)
          if (!display) {
            path(c, accent + 'aa', 69, 22, 82, 22, 78, 33, 74, 45 + pulse, 72, 29)
            path(c, light, 71, 22, 79, 22, 75, 35 + pulse)
          }
          box(ink, 42, 18, 14, 9)
          box(gold, 44, 20, 10, 3)
          c.restore()
        }
        if (display && !display.core) {
          c.restore()
          return
        }
        // Recessed core with a three-step signal meter.
        path(c, ink, -29, -14, -16, -30, 16, -30, 29, -14, 29, 13, 16, 29, -16, 29, -29, 13)
        path(c, flare ? light : steel, -26, -13, -15, -26, 15, -26, 26, -13, 26, 10, 13, 25, -13, 25, -26, 10)
        box(edge, -14, -25, 28, 4)
        box(ink, -23, -13, 46, 26)
        box('#391437', -21, -11, 42, 22)
        box(armed ? light : accent, -17, -8, 34, 16)
        box(ink, -12, -6, 24, 12)
        const eye = Math.round(5 * Math.sin(d.age * 0.047))
        box(accent, eye - 5, -5, 11, 10)
        box('#fff', eye - 3, -3, 6, 6)
        for (let i = 0; i < 7; i++) {
          const h = 3 + Math.round(4 * Math.abs(Math.sin(cycle * 0.1 + i)))
          box(ink, -13 + i * 4, 15, 3, 7)
          box(armed ? light : accent, -13 + i * 4, 22 - h, 2, h)
        }
        if (shield(d)) {
          c.beginPath()
          c.ellipse(0, 0, 99, 51, 0, 0, 2 * Math.PI)
          c.fillStyle = '#23dfec20'
          c.fill()
          c.strokeStyle = d.hit > 0 ? '#fff' : blue
          c.lineWidth = 2
          c.setLineDash([12, 5])
          c.lineDashOffset = -ticks
          c.stroke()
        }
        c.restore()
      }
      for (const d of drones) {
        if (d.type === 3) {
          drawJammer(d)
          continue
        }
        c.save()
        c.translate(Math.round(d.x), Math.round(d.y))
        const hue = d.hit > 0 ? '#fff' : d.type === 2 ? '#b884ff' : d.type === 1 ? '#ffb44c' : '#e46365'
        if (d.type === 2) {
          c.save()
          if (vertical) c.rotate(-Math.PI / 2)
          path(c, ink, -24, 0, 9, -14, 22, -18, 11, 0, 22, 18, 9, 14)
          path(c, hue, -20, 0, 10, -10, 17, -14, 6, 0, 17, 14, 10, 10)
          box(ink, -11, -4, 18, 8)
          box(light, -9, -2, 7, 4)
          for (const j of [-7, 6]) box(hot, 15, j, d.age > 62 ? 19 : 7, 2)
          c.restore()
        } else {
          for (const m of [-1, 1]) {
            c.save()
            c.scale(m, 1)
            box(ink, 7, -6, 12, 12)
            box('#4f3a64', 9, -4, 8, 7)
            box(hue, 12, -8, 4, 9)
            box(ink, 10, -10, 11, 3)
            box('#f5ab90', 12, -10, 8, 1)
            box('#ff5a47', 11, 5, 4, 4 + Math.sin(ticks) * 2)
            box(light, 12, 5, 2, 3)
            if (d.type === 1) {
              box(ink, 8, -14, 14, 28)
              box(hue, 9, -12, 10, 24)
              for (let k = 0; k < 4; k++) box('#432341', 10, -9 + k * 5, 9, 3)
              box(light, 17, -8, 2, 14)
            }
            c.restore()
          }
          box(ink, -10, -9, 20, 19)
          box(ink, -7, -12, 14, 24)
          box(hue, -8, -7, 16, 11)
          box('#ffca94', -5, -9, 10, 3)
          box('#382746', -7, -3, 14, 8)
          box('#ff1953', -5, -2, 10, 4)
          box(light, -3, -1, 6, 2)
          box('#a16887', -5, 6, 10, 2)
        }
        if (shield(d)) {
          c.strokeStyle = d.hit > 0 ? '#fff' : '#ffe19a'
          c.lineWidth = 2
          c.beginPath()
          c.arc(0, 0, 22, vertical ? 0.5 : 2, vertical ? 2.65 : 4.3)
          c.stroke()
        }
        c.restore()
      }
      for (const node of relay ? [relay, ...echoes] : []) {
        const { x, y } = node
        const ring = 24 + 3 * Math.sin(ticks * 0.12)
        const core = drones.find((d) => d.type === 3)
        if (core) {
          c.strokeStyle = '#52fff499'
          c.lineWidth = 2
          c.setLineDash([6, 7])
          c.lineDashOffset = -ticks * 0.7
          c.beginPath()
          c.moveTo(core.x, core.y)
          c.lineTo(x, y)
          c.stroke()
          c.setLineDash([])
        }
        path(c, '#062439bf', x - ring, y, x, y - ring, x + ring, y, x, y + ring)
        c.strokeStyle = blue
        c.lineWidth = 2
        c.beginPath()
        c.arc(x, y, ring, -Math.PI / 2, Math.PI * (2 * Math.min(1, node.ttl / 245) - 0.5))
        c.stroke()
        for (let i = 0; i < 5; i++) {
          const h = 4 + Math.round(7 * Math.abs(Math.sin(ticks * 0.09 + i * 1.6)))
          box(i === 2 ? '#ffffff' : blue, x - 11 + i * 5, y - h, 3, h * 2)
        }
        text(c, words(lang, 'МАЯК', 'BAKE', 'BEACON'), x, y - 34, blue, 11)
      }
      for (const p of pods) {
        box(ink, p.x - 10, p.y - 10, 20, 20)
        box(p.heal ? '#5affaa' : '#ffe582', p.x - 8, p.y - 8, 16, 16)
        label(p.heal ? '+' : '×3', p.x, p.y + 4, ink, 12)
      }
      for (const r of rays) {
        if (r.owner < 0) continue
        const tint = trim[r.owner]
        if (r.charged) {
          const { x, y } = r
          path(c, tint + '91', x - 39, y, x - 9, y - 9, x + 13, y, x - 9, y + 9)
          box(gold, x - 15, y - 4, 25, 9)
          box(white, x - 12, y - 2, 24, 5)
          box(tint, x - 2, y - 14, 4, 29)
          box(white, x - 1, y - 9, 2, 19)
        } else {
          box(tint, r.x - 3, r.y - 3, vertical ? 6 : 15, vertical ? 15 : 6)
          box('#fff', r.x - 1, r.y - 1, vertical ? 2 : 11, vertical ? 11 : 2)
        }
      }
      crew.forEach((p, i) => {
        if (p.hp <= 0) return
        const color = trim[i]
        if (p.shield > 0 && ticks % 6 < 3) c.globalAlpha = 0.5
        const x = Math.round(p.x),
          y = Math.round(p.y)
        if (vertical) {
          skiff(c, p, (hero + i) % 3, color, ticks)
        } else {
          const stance = p.duck ? 'duck' : !escort.onDeck(i) && y < 257 ? (p.dy < 0 ? 'aimRise' : 'aimFall') : 'aim'
          c.drawImage(pose((i + hero) % 3, stance, ticks), x - 53, y - 47, 118, 78)
          const handX = x + (p.duck ? 19 : 16),
            handY = y + (p.duck ? 3 : stance === 'aimFall' ? -8 : -12)
          box(ink, handX - 1, handY - 5, 24, 9)
          box(color, handX + 1, handY - 3, 19, 3)
          box('#a683ac', handX + 7, handY + 1, 10, 2)
          if (p.focus >= 7) {
            const r = 2 + Math.floor(p.focus / 7)
            box(p.focus === focusTime ? gold : color, handX + 24 - r, handY - r, 2 * r, 2 * r)
            box(white, handX + 23, handY - 2, 4, 4)
            if (p.focus === focusTime) text(c, 'A ×4', handX + 25, handY - 14, gold, 11)
          }
          if (p.cd > 5) path(c, light, handX + 23, handY - 4, handX + 38, handY - 1, handX + 23, handY + 3)
        }
        c.globalAlpha = 1
        if (p.shield > 0) {
          c.strokeStyle = color + 'c9'
          c.lineWidth = 2
          c.beginPath()
          c.ellipse(
            x,
            y,
            vertical ? 29 : 26,
            vertical ? 31 : 34,
            0,
            -Math.PI / 2,
            Math.PI * (2 * Math.min(1, p.shield / 74) - 0.5)
          )
          c.stroke()
        }
      })
      if (aftermath) aftermath.down(c, escort, hero, pose, visualTick)
      else squadTags(c, escort, lang)
      for (const r of rays) {
        if (r.owner < 0) {
          const { x, y, dx, dy } = r
          path(c, hot + 'b9', x - 4, y, x - dx * 5, y - dy * 5, x + 4, y, x, y + 5)
          box(ink, x - 5, y - 7, 11, 15)
          box(ink, x - 7, y - 5, 15, 11)
          box(hot, x - 4, y - 6, 9, 13)
          box(hot, x - 6, y - 4, 13, 9)
          box(light, x - 3, y - 3, 7, 7)
          box('#fff', x - 2, y - 2, 3, 3)
        }
      }
      for (const p of parts) box(p.owner < 0 ? (p.time < 8 ? hot : light) : trim[p.owner], p.x, p.y, 3, 3)
      const boss = drones.find((d) => d.type === 3)
      if (boss) {
        box(ink, 198, 36, 244, 10)
        box(shield(boss) ? blue : hot, 200, 38, 240 * clamp(boss.hp / maxBoss, 0, 1), 6)
        for (let i = 1; i < 3; i++) box(ink, 198 + 80 * i, 37, 4, 8)
      }
      box('#0e0828db', 0, 0, 640, 32)
      crew.forEach((p, i) => {
        const x = [12, 166, 455][i]
        label('P' + (i + 1), x + 9, 20, trim[i])
        for (let j = 0; j < life; j++) box(j < p.hp ? trim[i] : '#553956', x + 24 + j * 7, 10, 5, 10)
        label(String(p.score).padStart(5, '0'), x + 116, 20, '#fff')
        if (vertical) box(p.charge === 100 ? blue : light, x + 24, 23, (life * 7 * p.charge) / 100, 3)
        else if (p.spread > 0) box(gold, x + 24, 23, life * 7 * Math.min(1, p.spread / 255), 3)
        if (!vertical && p.focus)
          box(p.focus === focusTime ? gold : blue, x + 24, 27, (life * 7 * p.focus) / focusTime, 2)
        if (p.combo > 1) text(c, '×' + p.combo, x + 9, 27, gold, 9)
      })
      if (ticks < bossTime) {
        box('#372647', 313, 7, 110, 4)
        box(hot, 313, 7, (110 * ticks) / bossTime, 4)
        text(c, '◆', 426, 9, light, 10)
      } else {
        label(String(Math.ceil((5040 - ticks) / 60)), 369, 22, light, 16)
      }
      radioHud(c, escort, lang, !!boss)
      if (ticks > bossTime - 130 && ticks < bossTime) {
        box(ink, 160, 135, 320, 45)
        label({ ru: '⚠ ГЛУШИТЕЛЬ', de: '⚠ STÖRSENDER', en: '⚠ THE JAMMER' }[lang], 320, 166, hot, 22)
      }
      const active = pulses[0]
      const next = gates.find((g) => crew.some((p, i) => p.hp && !(g.passed & (1 << i))))
      const imminent =
        !vertical &&
        next &&
        crew.some(
          (p, i) => p.hp && !(next.passed & (1 << i)) && !escort.onDeck(i) && next.x - p.x < 136 && next.x - p.x > 0
        )
      const mission = emergency(escort, lang) || (imminent ? '' : escortOrder(escort, lang))
      const hint = active
        ? vertical
          ? words(lang, 'УЙДИ С ПОЛОСЫ', 'SPUR WECHSELN', 'LEAVE THE RED LANE')
          : active.lane === 224
          ? words(lang, '↓ ПРИГНИСЬ', '↓ DUCKEN', '↓ DUCK')
          : words(lang, 'B ПРЫЖОК', 'B SPRINGEN', 'B JUMP')
        : mission
        ? mission
        : echoes.length
        ? words(
            lang,
            'РАЗДЕЛИТЕСЬ · СОБЕРИТЕ ВСЕ МАЯКИ',
            'AUFTEILEN · ALLE BAKEN BERÜHREN',
            'SPLIT UP · TOUCH EVERY BEACON'
          )
        : relay?.boss
        ? words(
            lang,
            'КОСНИСЬ МАЯКА · СНЯТЬ ЩИТ',
            'BAKE BERÜHREN · SCHILD BRECHEN',
            'TOUCH THE BEACON · BREAK THE SHIELD'
          )
        : next && !vertical && !crew.every((p, i) => !p.hp || escort.onDeck(i))
        ? next.high
          ? words(lang, '↓ ПОД БАРЬЕР', '↓ UNTER DER SPERRE DURCH', '↓ DUCK UNDER THE BARRIER')
          : words(lang, 'B ПЕРЕПРЫГНИ БАРЬЕР', 'B ÜBER DIE SPERRE SPRINGEN', 'B JUMP THE BARRIER')
        : relay
        ? words(lang, 'МАЯК · РЕМОНТ И УСИЛЕНИЕ', 'BAKE · REPARATUR UND BONUS', 'BEACON · REPAIR AND BOOST')
        : boss
        ? words(lang, 'ЩИТ СНЯТ · A БЕЙ ПО ЯДРУ', 'SCHILD AUS · A AUF DEN KERN', 'SHIELD DOWN · A HIT THE CORE')
        : vertical
        ? words(lang, 'ПРОЛЕТАЙ ВПРИТИРКУ · ЗАРЯД B', 'KNAPP AUSWEICHEN · B AUFLADEN', 'DODGE CLOSE · RECHARGE B')
        : ticks % 340 < 208
        ? words(
            lang,
            'ОТПУСТИ A НА ПОЛСЕКУНДЫ · УДАР ×4 ГАСИТ ОГОНЬ',
            'A KURZ LOSLASSEN · ×4 FÄNGT SCHÜSSE AB',
            'RELEASE A FOR HALF A SECOND · ×4 CANCELS SHOTS'
          )
        : words(lang, 'УВОРАЧИВАЙСЯ ВПРИТИРКУ · ЗАЛП ×3', 'KNAPP AUSWEICHEN · SALVE ×3', 'DODGE CLOSE · ×3 SPREAD')
      box('#0e0828df', 0, 338, 640, 22)
      text(
        c,
        hint,
        320,
        350,
        active || (escort.warning && !escort.warning.cancelled) ? gold : mission ? white : relay ? blue : light,
        14
      )
      aftermath?.radio(c, lang)
      c.restore()
    },
  }
  return game
}
