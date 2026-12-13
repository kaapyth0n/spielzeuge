import { A, B, U, L, R, type Setup, type Game, type Lang } from './engine'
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

interface Ledge {
  x: number
  y: number
  w: number
  base: number
  lift: number
  trap: number
  index: number
}

interface Runner {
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
}

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  col: string
}

// Horizontal gap, platform width, height from top, lift travel and hazard offset.
// A single leap spans about 116 pixels on level ground. Larger gaps have a
// cassette above the apex as a cue to double jump or dash.
const route = [
  [0, 248, 281],
  [60, 155, 241],
  [69, 169, 196],
  [74, 213, 263, 0, 124],
  [89, 138, 209],
  [75, 155, 166],
  [90, 176, 242, 25],
  [70, 222, 279, 0, 112],
  [100, 153, 232],
  [86, 126, 185],
  [110, 220, 218, 0, 108],
  [94, 133, 244, 36],
  [90, 174, 186],
  [132, 172, 251],
  [85, 240, 278, 0, 130],
  [93, 138, 222, 26],
  [103, 194, 163, 0, 100],
  [106, 151, 226],
  [85, 155, 242, 38],
  [126, 120, 199],
  [100, 233, 271, 0, 120],
  [105, 133, 208],
  [88, 139, 193, 35],
  [119, 209, 230, 0, 106],
  [145, 128, 176],
  [105, 210, 270, 0, 110],
  [92, 139, 229, 40],
  [130, 157, 187],
  [138, 279, 238],
]

export function jump(setup: Setup): Game {
  const { count, hero, fx, power } = setup
  const art = painter('jump', hero, count)
  let end = 0
  const ledges: Ledge[] = route.map(([gap, w, y, lift = 0, trap = 0], index) => {
    const x = end + gap
    end = x + w
    return { x, w, y, base: y, lift, trap, index }
  })
  const tower = ledges[ledges.length - 1]
  const goal = tower.x + 147
  const start = ledges[0]
  const startX = 87
  const runners: Runner[] = Array.from({ length: count }, (_, index) => ({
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
  }))
  const tapes = ledges.slice(1).map((p, i) => {
    const prev = ledges[i]
    return { x: (prev.x + prev.w + p.x) / 2, y: Math.min(prev.base, p.base) - 48, claimed: 0 }
  })
  let time = 0,
    scroll = 0
  let sparks: Spark[] = []
  const limit = 60 * (85 + power * 2)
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
    p.rescue = 35
    p.ledge = null
    p.vx = p.vy = p.dash = p.queue = p.stun = 0
    burst(p, blue, Math.min(p.y, 313))
    fx('hit')
  }

  function respawn(p: Runner) {
    // If a co-player has pulled the camera forward, warp to the first safe
    // platform on screen. Waiting at the back cannot trigger a finish.
    let ledge = p.checkpoint
    if (count === 1) scroll = Math.min(scroll, Math.max(0, ledge.x - 110))
    else if (ledge.x + 34 < scroll + 12) {
      ledge = ledges.find((l) => l.x + 34 >= scroll + 12) ?? tower
      p.assisted += Math.max(0, ledge.x + 34 - p.x)
    }
    p.ledge = p.checkpoint = ledge
    p.x = ledge.x + 34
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
    if (edge & (U | A)) p.queue = 8
    if (p.ledge) {
      p.y = p.ledge.y
      p.grace = 6
    } else if (p.grace && !--p.grace) p.jumps = Math.min(p.jumps, 1)
    if (!p.stun && !p.dash) {
      if (axis) p.face = axis
      const speed = (2.91 + power * 0.035) * axis
      p.vx += clamp(speed - p.vx, -0.69, 0.69)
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
    if (p.dash) {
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
      if (p.vy >= 0 && prior <= l.y + (l.lift ? 1.2 : 0) && p.y >= l.y) {
        if (!was && p.vy > 5) burst(p, col)
        p.y = l.y
        p.vy = 0
        p.jumps = 2
        p.ledge = p.checkpoint = l
      }
      if (l.trap && !p.flash && !p.dash && Math.abs(p.x - l.x - l.trap) < 21 && p.y > l.y - 22 && p.y < l.y + 4) {
        p.vx = -3
        p.vy = -5
        p.y = l.y - 1
        p.ledge = null
        p.flash = 64
        p.stun = 13
        p.fall++
        burst(p, rose)
        fx('hit')
      }
    }
    for (const tape of tapes) {
      if (tape.claimed & (1 << p.index)) continue
      if (Math.abs(tape.x - p.x) < 20 && Math.abs(tape.y - (p.y - 23)) < 28) {
        p.tapes++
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
      if (!l.lift) continue
      const phase = (time + l.index * 53) % 180
      l.y = l.base + Math.round((Math.abs(90 - phase) / 45 - 1) * l.lift)
    }
    for (const p of runners) advance(p, keys[p.index] || 0)
    const lead = Math.max(...runners.map((p) => p.x))
    // Keep at least one reached checkpoint visible. A rescue cannot skip a
    // difficult gap for the leader or score free distance for an idle guest.
    const lastSafe = Math.max(...runners.map((p) => p.checkpoint.x)) + 22
    scroll = Math.min(lastSafe, clamp(Math.round(lead - 239), scroll, Math.min(goal - 508, scroll + 9)))
    const won = runners.some((p) => p.x >= goal && p.ledge === tower)
    if (won || time >= limit) {
      game.result = {
        won,
        scores: runners.map(
          (p) =>
            Math.max(0, Math.floor(p.x - startX - p.assisted) + p.tapes * 80 - p.fall * 45) +
            (p.x >= goal && p.ledge === tower ? 3000 + Math.ceil((limit - time) / 6) : 0)
        ),
      }
    }
  }

  function drawStage(c: Ctx, l: Ledge) {
    const x = l.x - scroll,
      y = l.y
    const col = l.lift ? gold : l === tower ? rose : blue
    if (l.lift) {
      for (const post of [x + 14, x + l.w - 20]) {
        box(c, dark, post - 2, l.base - l.lift - 7, 9, 180)
        box(c, '#a24e50', post, l.base - l.lift - 4, 5, 180)
        box(c, gold, post + 1, l.base - l.lift - 4, 1, 180)
        box(c, white, post - 2, l.base - l.lift - 8, 9, 3)
      }
    } else {
      box(c, '#16132e', x + 14, y + 16, l.w - 28, 145)
      box(c, '#30214d', x + 16, y + 25, l.w - 32, 3)
      for (let j = 25; j < l.w - 47; j += 32) {
        box(c, '#342352', x + j, y + 35, 25, 118)
        box(c, '#0a0a23', x + j + 3, y + 38, 21, 111)
        for (let k = 0; k < 8; k++)
          box(c, (j + k + l.index) % 4 === 0 ? '#693169' : '#27254a', x + j + 4, y + 41 + k * 11, 18, 4)
      }
    }
    girder(c, x, y, l.w, col, 20)
    if (l.trap) {
      const center = x + l.trap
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
    if (l === start || l.index % 5 === 0) {
      const px = x + l.w - 38
      box(c, dark, px - 2, y - 57, 5, 57)
      box(c, dark, px - 21, y - 65, 44, 23)
      box(c, col, px - 19, y - 63, 39, 2)
      box(c, col, px - 19, y - 46, 39, 1)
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

  function draw(c: Ctx, lang: Lang) {
    c.save()
    art.skyline(c, time, scroll)
    if (goal - scroll < 692) drawTower(c)
    for (const l of ledges) if (l.x + l.w >= scroll && l.x <= scroll + 640) drawStage(c, l)
    for (const tape of tapes) {
      if (tape.claimed === (1 << count) - 1 || tape.x < scroll - 20 || tape.x > scroll + 660) continue
      cassette(c, tape.x - scroll, tape.y + Math.round(Math.sin(time * 0.09) * 3))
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
      art.sprite(c, p.id, pose, time, x, y, 0.59, p.face)
      c.restore()
      y = Math.max(42, y - 60)
      if (count > 1) text(c, 'P' + (p.index + 1), x, y, col, 11)
      for (let j = 0; j < 2; j++) box(c, j < p.jumps ? col : dark, x - 7 + j * 8, y + 7, 6, 2)
    }
    water(c, time)
    for (const s of sparks) box(c, s.col, s.x - scroll, s.y, 2, 2)
    art.rain(c, time, scroll)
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
    }
    text(c, words(lang, 'ВЫШКА', 'FUNKTURM', 'TOWER'), 320, 37, gold, 13)
    text(c, String(Math.ceil((limit - time) / 60)), 320, 56, limit - time < 600 ? rose : white, 19)
    c.restore()
  }

  return game
}
