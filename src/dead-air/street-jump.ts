import { refinery, wash } from './street-detail'
import { Express, shoreline, railTime, expressGuide } from './street-sky'
import { cables, handle, relay, swing, paintCable, results, total, cableGuide, type Line } from './street-cable'
import { A, B, D, U, L, R, type Setup, type Game, type Lang } from './engine'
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

type Deck = 'roof' | 'lift' | 'skiff' | 'rail' | 'shutter' | 'spikes'
interface Ledge {
  x: number
  y: number
  w: number
  base: number
  anchor: number
  drift: number
  deck: Deck
  index: number
  waterway: boolean
}

export interface Runner {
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
  dash: number
  ledge: Ledge | null
  checkpoint: Ledge
  assisted: number
  rescue: number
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
const phaseLength = 174
const closed = 112
const phase = (time: number, index: number) => (time + 37 * index) % phaseLength

export function jump(setup: Setup): Game {
  const { count, hero, fx, power } = setup
  const art = painter('jump', hero, count)
  const train = new Express()
  const city = shoreline()
  const hooks = cables()
  let end = 0
  const ledges: Ledge[] = route.map(([gap, w, y, deck = 'roof'], index) => {
    const x = end + gap
    end = x + w
    return { x, w, y, base: y, anchor: x, drift: 0, deck, index, waterway: (route[index + 1]?.[0] ?? 0) > 200 }
  })
  const tower = ledges[ledges.length - 1]
  const goal = tower.x + 147
  const start = ledges[0]
  const startX = 87
  const runners: Runner[] = Array.from({ length: count }, (_, index) => ({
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
    dash: 0,
    ledge: start,
    checkpoint: start,
    assisted: 0,
    rescue: 0,
    flash: 0,
    tapes: 0,
    fall: 0,
    stun: 0,
    records: 0,
    chain: 0,
    streak: 0,
    bonus: 0,
  }))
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
  let time = 0,
    scroll = 0
  let sparks: Spark[] = []
  let limit = 60 * (85 + power * 2)
  let transmission = 0,
    radioUntil = 0
  const game: Game = { tick, draw }

  function burst(p: Runner, col: string, y = p.y) {
    for (let i = 0; i < 10; i++) {
      sparks.push({
        x: p.x,
        y,
        vx: (((i * 37) % 11) - 5) * 0.8,
        vy: -2 - ((i * 17) % 5),
        age: 0,
        col: i % 2 ? col : white,
      })
    }
  }

  function rescue(p: Runner) {
    p.fall++
    p.streak = p.chain = 0
    p.rescue = 35
    p.line = undefined
    p.flow = p.lock = p.rocket = 0
    p.ledge = null
    p.vx = p.vy = p.dash = p.queue = p.stun = 0
    burst(p, blue, Math.min(p.y, 313))
    fx('hit')
  }

  function respawn(p: Runner) {
    // A catch-up rescue may only use a roof somebody actually reached.
    // A skiff can drift off the left edge, even when it is the leader's.
    let ledge = p.checkpoint
    if (count === 1) scroll = Math.min(scroll, Math.max(0, ledge.x - 110))
    else if (ledge.x + 34 < scroll + 12) {
      for (const q of runners) if (q.checkpoint.anchor > ledge.anchor) ledge = q.checkpoint
    }
    p.ledge = p.checkpoint = ledge
    const spawn = Math.max(ledge.x + 34, scroll + 18)
    if (count > 1) p.assisted += Math.max(0, spawn - p.x)
    p.x = spawn
    p.y = ledge.y
    p.face = 1
    p.jumps = 2
    p.grace = 6
    p.charge = 0
    p.flash = 45
    burst(p, trim[p.id])
  }

  function advance(p: Runner, input: number) {
    const edge = input & ~p.held
    p.held = input
    if (p.rescue) {
      if (!--p.rescue) respawn(p)
      return
    }
    const col = trim[p.id]
    const axis = Number(!!(input & R)) - Number(!!(input & L))
    if (p.flash) p.flash--
    if (p.stun) p.stun--
    if (p.charge) p.charge--
    if (p.queue) p.queue--
    if (p.chain && !--p.chain) p.streak = 0
    const attached = handle(p, hooks, input, edge, fx)
    if (!attached && edge & (U | A)) p.queue = 8
    if (p.ledge) {
      p.x += p.ledge.drift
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
      const speed = (p.ledge?.deck === 'rail' ? 5.3 : 2.91 + power * 0.035) * axis
      const control = p.rocket && axis * p.vx >= 0 ? 0.057 : 0.69
      p.vx += clamp(speed - p.vx, -control, control)
      if (p.queue && p.jumps) {
        p.queue = 0
        p.y -= 1
        p.vy = -8.6
        p.jumps--
        p.grace = 0
        p.ledge = null
        burst(p, col)
        fx('jump')
      }
      if (edge & B && !p.charge) {
        p.charge = 61
        p.dash = 11
        fx('boost')
      }
    }
    const prior = p.y
    const dashing = p.dash > 0
    if (attached) swing(p, axis)
    else if (p.dash) {
      p.dash--
      p.x += 7.6 * p.face
      p.vy = 0
    } else {
      p.x += p.vx
      p.vy = Math.min(11, p.vy + 0.42)
      p.y += p.vy
    }
    p.x = clamp(p.x, 21, goal + 92)
    if (p.y < 93) {
      p.y = 93
      p.vy = Math.max(0, p.vy)
    }
    const was = p.ledge
    p.ledge = null
    for (const l of ledges) {
      if (p.x < l.x - 5 || p.x > l.x + l.w + 5) continue
      if (l.deck === 'rail' && input & D) continue
      if (p.vy >= 0 && prior <= l.y + (l.deck === 'lift' ? 1.2 : 0) && p.y >= l.y) {
        if (!was && p.vy > 5) burst(p, col)
        p.y = l.y
        p.vy = 0
        p.jumps = 2
        p.ledge = p.checkpoint = l
        p.line = undefined
        p.rocket = 0
      }
      const dist = Math.abs(p.x - l.x - l.w / 2)
      const spikes = l.deck === 'spikes' && dist < 21 && p.y > l.y - 22
      const zap = l.deck === 'shutter' && dist < 9 && phase(time, l.index) < closed
      if ((spikes || zap) && !p.flash && !dashing && p.y < l.y + 4) {
        p.vx = -3
        p.vy = -5
        p.y = l.y - 1
        p.ledge = null
        p.flash = zap ? 32 : 64
        p.stun = 13
        p.line = undefined
        p.rocket = 0
        p.streak = p.chain = 0
        p.fall++
        burst(p, rose)
        fx('hit')
      }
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
            train.brake()
            transmission = tape.record
            radioUntil = time + 190
            limit += 180
          }
        }
        tape.claimed |= 1 << p.index
        burst(p, gold, p.y - 22)
        p.charge = 0
        fx('coin')
      }
    }
    if (p.y > 327 || p.x < scroll - 28) rescue(p)
  }

  function tick(keys: number[]) {
    if (game.result) return
    time++
    for (const s of sparks) {
      s.age++
      s.x += s.vx
      s.y += s.vy
      s.vy += 0.48
    }
    sparks = sparks.filter((s) => s.age < 14)
    // An integer triangle wave keeps elevator positions identical on all clients.
    for (const l of ledges) {
      const cycle = Math.abs(90 - ((time + l.index * 53 + (setup.seed >>> 0)) % 180)) / 45 - 1
      if (l.deck === 'lift') l.y = l.base + Math.round(cycle * 26)
      if (l.deck === 'skiff') {
        const x = l.anchor + Math.round(cycle * 33)
        l.drift = x - l.x
        l.x = x
      }
    }
    for (const p of runners) advance(p, keys[p.index] || 0)
    relay(runners, hooks, fx)
    const lead = Math.max(...runners.map((p) => p.x))
    // Keep at least one reached checkpoint visible. A rescue cannot skip a
    // difficult gap for the leader or score free distance for an idle guest.
    train.tick(time, goal, lead)
    if (train.overtake === 46 && train.ahead) fx('snap')
    const lastSafe = Math.max(...runners.map((p) => p.checkpoint.anchor)) + 22
    scroll = Math.min(lastSafe, clamp(Math.round(lead - 239), scroll, Math.min(goal - 508, scroll + 9)))
    const won = runners.some((p) => p.x >= goal && p.ledge === tower)
    if (won || time >= limit) {
      game.result = {
        won,
        highlights: runners.map((p) => {
          const h = results(p)
          const win = p.x >= goal && p.ledge === tower && !train.finish
          if (!win) return h
          return { ru: h.ru + ' · Обогнал 07 +1900', de: h.de + ' · Vor 07 +1900', en: h.en + ' · Beat 07 +1900' }
        }),
        scores: runners.map(
          (p) =>
            Math.max(0, Math.floor(p.x - startX - p.assisted) + p.tapes * 80 + p.bonus - p.fall * 45) +
            (p.x >= goal && p.ledge === tower ? 3000 + (train.finish ? 0 : 1900) + Math.ceil((limit - time) / 6) : 0)
        ),
      }
    }
  }

  function drawStage(c: Ctx, l: Ledge) {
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
      refinery(c, x, y, l.w, l.index, time)
    }
    girder(c, x, y, l.w, col, 20)
    if (l.deck === 'shutter') {
      const t = phase(time, l.index),
        active = t < closed
      const life = active ? (closed - t) / closed : (phaseLength - t) / (phaseLength - closed)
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
      box(c, dark, cx - 22, 57, 44, 24)
      text(c, active ? 'B' : '→', cx, 67, tint, 16)
      box(c, tint, cx - 21, 77, life * 42, 3)
    }
    if (l.deck === 'spikes') {
      const center = x + l.w / 2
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
        if (runners.some((p) => p.line && Math.abs(p.line.hook.x - x - scroll - l.w) < 172)) {
          text(c, '↑', px, y - 54, gold, 15)
          return
        }
        text(c, 'A', px, y - 54, white, 15)
        for (const [j, key] of ['B', 'A'].entries()) {
          const cx = x + l.w + 38 + j * 128
          const cy = y - 85
          path(c, dark, cx - 15, cy, cx, cy - 15, cx + 15, cy, cx, cy + 15)
          text(c, key, cx, cy, blue, 15)
        }
        return
      }
      for (let i = 0; i < 3; i++) {
        const u = px - 14 + i * 10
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

  function drawTower(c: Ctx) {
    const x = goal - scroll
    for (let i = 0; i < 7; i++) {
      const y = tower.y - i * 20
      path(c, dark, x - 20 + i * 2, y, x + 20 - i * 2, y, x - 17 + i * 2, y - 20, x + 17 - i * 2, y - 20)
      box(c, rose, x - 19 + i * 2, y - 1, 38 - i * 4, 2)
    }
    path(c, dark, x - 22, tower.y, x - 15, tower.y, x - 2, 86, x - 5, 86)
    path(c, dark, x + 22, tower.y, x + 15, tower.y, x + 2, 86, x + 5, 86)
    box(c, rose, x - 3, 73, 6, 25)
    box(c, white, x - 5, 73, 10, 5)
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = rose
      c.lineWidth = 2
      c.beginPath()
      const r = 10 + ((time * 0.5 + i * 14) % 42)
      c.arc(x, 78, r, -0.65, 0.65)
      c.moveTo(x - r * Math.cos(0.65), 78 + r * Math.sin(0.65))
      c.arc(x, 78, r, Math.PI - 0.65, Math.PI + 0.65)
      c.stroke()
    }
    box(c, dark, x - 38, 141, 76, 23)
    text(c, '89.9', x, 153, rose, 19)
  }

  function guide(lang: Lang) {
    const player = runners[setup.view ?? 0] || runners[0]
    if (player.line) return cableGuide(lang, player)
    if (player.flow)
      return player.links === total
        ? words(lang, 'ВСЕ ДЕВЯТЬ · БОНУС +2100', 'ALLE NEUN · BONUS +2100', 'ALL NINE · BONUS +2100')
        : words(lang, 'ПОПУТНЫЙ ВЕТЕР', 'RÜCKENWIND', 'TAILWIND') + '  ' + player.links + '/' + total + '    B ●'
    if (time < radioUntil) {
      const code = '07 / 0' + transmission + words(lang, '   +3 с   ', '   +3 s   ', '   +3 s   ')
      if (transmission === 1)
        return (
          code +
          words(
            lang,
            '«Семёрка, двери не закрывай. Я бегу!»',
            '„Sieben, Tür auflassen! Ich komme!“',
            '“Seven, hold the doors. I’m coming!”'
          )
        )
      if (transmission === 2)
        return (
          code +
          words(
            lang,
            '«В салоне вода. За мной, вниз, в метро!»',
            '„Wasser im Bus. Alle runter zur U-Bahn!“',
            '“Water on the bus. Follow me into the subway!”'
          )
        )
      return (
        code +
        words(
          lang,
          '«Тише! Я слышу, как наверху идёт дождь».',
          '„Ruhe! Da oben höre ich Regen.“',
          '“Quiet! I can hear rain up there.”'
        )
      )
    }
    if (hooks.some((h) => h.x > player.x + 5 && h.x - player.x < 231)) return cableGuide(lang, player)
    const front = player.x
    for (const l of ledges) {
      if (l.waterway && front > l.x - 75 && front < l.x + l.w + 220)
        return words(
          lang,
          'A У КРАЯ · B В ВЕРХНЕЙ ТОЧКЕ · A ЕЩЁ РАЗ',
          'A AN DER KANTE · B AM HÖCHSTEN PUNKT · NOCHMAL A',
          'A AT THE EDGE · B AT THE PEAK · TAP A AGAIN'
        )
      if (l.deck === 'shutter' && front > l.x - 111 && front < l.x + l.w / 2)
        return words(
          lang,
          'B СКВОЗЬ РАЗРЯД ИЛИ ДОЖДИСЬ ГОЛУБОГО',
          'MIT B HINDURCH ODER AUF BLAU WARTEN',
          'DASH THROUGH WITH B OR WAIT FOR BLUE'
        )
      if (l.deck === 'rail' && front > l.x - 245 && front < l.x + l.w)
        return words(
          lang,
          'A A НАВЕРХ ЗА ЗАПИСЬЮ · ↓ СПУСТИТЬСЯ',
          'A A ZUM BAND NACH OBEN · ↓ FALLEN LASSEN',
          'A A TO REACH THE RECORDING · ↓ DROP THROUGH'
        )
    }
    if (time % 374 < 120 || train.overtake || time < 208) return expressGuide(train, time, lang)
    return words(
      lang,
      'КАССЕТЫ ЗАРЯЖАЮТ B · СЕРИЯ ДАЁТ БОЛЬШЕ ОЧКОВ',
      'KASSETTEN LADEN B AUF · SERIEN GEBEN MEHR PUNKTE',
      'TAPES REFILL B · CHAIN THEM FOR EXTRA POINTS'
    )
  }

  function draw(c: Ctx, lang: Lang) {
    c.save()
    art.skyline(c, time, scroll)
    city.rear(c, time, scroll, train)
    if (goal - scroll < 692) drawTower(c)
    for (const l of ledges) if (l.x + l.w >= scroll && l.x <= scroll + 640) drawStage(c, l)
    paintCable(c, scroll, time, runners, hooks)
    for (const tape of tapes) {
      if (tape.claimed === (1 << count) - 1 || tape.x < scroll - 20 || tape.x > scroll + 660) continue
      const x = tape.x - scroll,
        y = tape.y + Math.round(Math.sin(time * 0.09) * 3)
      if (tape.record) {
        path(c, gold, x - 25, y, x, y - 20, x + 25, y, x, y + 20)
        path(c, rose, x - 21, y, x, y - 17, x + 21, y, x, y + 17)
        text(c, '07 / 0' + tape.record, x, y - 26, white, 11)
      }
      cassette(c, x, y)
    }
    for (const p of runners) {
      const col = trim[p.id]
      if (p.rescue) {
        text(c, 'P' + (p.index + 1) + ' ↺', clamp(p.x - scroll, 45, 598), 282, col, 16)
        continue
      }
      // Space out matching silhouettes without altering their collision positions.
      const close = runners.filter((q) => !q.rescue && Math.abs(p.x - q.x) < 22 && Math.abs(p.y - q.y) < 33)
      const x = p.x - scroll + 17 * (close.indexOf(p) - (close.length - 1) / 2)
      let y = p.y
      if (p.ledge) box(c, col, x - 13, y - 1, 26, 2)
      if (p.rocket) {
        for (let i = 0; i < 8; i++) {
          const length = (time * 6 + i * 11) % 72
          box(c, i % 2 ? col : gold, x - length * p.face, y - 3 - i * 5, Math.min(24, length) * p.face, 1)
        }
      }
      if (p.dash) {
        for (let j = 3; j > 0; j--) {
          c.save()
          c.globalAlpha = 0.42 - j * 0.08
          art.sprite(c, p.id, 'dash', time, x - 15 * j * p.face, y, 0.59, p.face)
          c.restore()
          box(c, col, x - 64 * p.face, y - 9 - 5 * j, 44 * p.face, 1)
        }
      }
      c.save()
      if (p.flash && p.flash % 8 < 3) c.globalAlpha = 0.45
      const pose = p.stun
        ? 'hurt'
        : p.dash
        ? 'dash'
        : !p.ledge
        ? p.vy < 0
          ? 'rise'
          : 'fall'
        : Math.abs(p.vx) > 0
        ? 'run'
        : 'idle'
      c.shadowColor = col
      c.shadowBlur = 3.5
      if (p.line) {
        c.translate(x, y - 29)
        c.rotate(Math.atan2(p.line.hook.x - p.x, p.y - 29 - p.line.hook.y) * 0.65)
        art.sprite(c, p.id, 'rise', time, 0, 29, 0.649, p.face)
      } else art.sprite(c, p.id, pose, time, x, y, 0.649, p.face)
      c.restore()
      y = Math.max(42, y - 69)
      if (count > 1) text(c, 'P' + (p.index + 1), x, y, col, 11)
      for (let j = 0; j < 2; j++) box(c, j < p.jumps ? col : dark, x - 7 + j * 8, y + 7, 6, 2)
    }
    water(c, time, scroll)
    wash(c, time, scroll)
    for (const s of sparks) box(c, s.col, s.x - scroll, s.y, 2, 2)
    if (scroll > 1940 && scroll < 4830) art.rain(c, time, scroll)
    for (const p of runners) {
      const x = [10, 448, 10][p.index],
        y = p.index === 2 ? 47 : 10,
        col = trim[p.id]
      path(c, '#09061ae3', x - 3, y - 3, x + 192, y - 3, x + 180, y + 32, x - 3, y + 32)
      art.portrait(c, p.id, x, y)
      text(c, 'P' + (p.index + 1), x + 35, y + 7, col, 13, 'left')
      cassette(c, x + 76, y + 7)
      text(c, String(p.tapes).padStart(2, '0'), x + 92, y + 7, gold, 13, 'left')
      text(c, Math.min(100, Math.floor((p.x * 100) / goal)) + '%', x + 171, y + 7, white, 13, 'right')
      meter(c, x + 36, y + 17, 137, p.x / goal, col, 5)
      meter(c, x + 36, y + 25, 137, 1 - p.charge / 61, p.charge ? '#6e4668' : white, 3)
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

    text(c, String(Math.ceil((limit - time) / 60)), 366, 24, limit - time < 600 ? rose : white, 19)
    box(c, '#0b081ddb', 0, 330, 640, 24)
    railTime(c, train, time, h.x, goal)
    const note = guide(lang)
    text(c, note, 320, 342, time < radioUntil ? gold : white, Math.min(13, 994 / note.length))
    c.restore()
  }

  return game
}
