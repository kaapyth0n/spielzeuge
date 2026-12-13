import { A, B, U, D, L, R, rng, type Game, type Mode, type Setup } from './engine'
import { atlas, trim } from './street-sprites'

type Point = { x: number; y: number }
type Drone = Point & { hp: number; age: number; type: number; hit: number; base: number }
type Ray = Point & { dx: number; dy: number; owner: number }
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi))
const near = (p: Point, q: Point, x: number, y: number) => Math.abs(p.x - q.x) < x && Math.abs(p.y - q.y) < y
const ink = '#100e29',
  hot = '#ff4667',
  light = '#ffedb4'
const backdrops = new Map<string, HTMLImageElement>()
function background(name: string) {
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
    pose = atlas()
  const bg = background(vertical ? 'canal' : 'rail')
  const life = 7 + Math.ceil(power / 2),
    maxBoss = (vertical ? 57 : 47) * (0.7 + 0.3 * count) + 5 * (count - 1)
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
    burst: 0,
    spread: 0,
  }))
  let ticks = 0,
    shake = 0,
    kills = 0
  const drones: Drone[] = [],
    rays: Ray[] = [],
    parts: (Ray & { time: number })[] = []
  const pods: (Point & { heal: boolean })[] = [],
    gates: (Point & { passed: number })[] = []
  const bossTime = 1920
  function shower(p: Point, owner: number, n: number) {
    for (let i = 0; i < n; i++)
      parts.push({ x: p.x, y: p.y, dx: rand() * 8 - 4, dy: rand() * 8 - 4, owner, time: 8 + rand() * 18 })
  }
  function hurt(p: (typeof crew)[number]) {
    if (p.shield > 0 || p.hp <= 0 || p.burst > 0) return
    p.shield = 85
    p.hp--
    shake = 8
    fx('hit')
    shower(p, -1, 22)
  }
  // A short entry shield keeps drones on-screen long enough to read their path.
  function shield(d: Drone) {
    return d.type !== 3 && d.age < 30
  }
  function hit(d: Drone, i: number, amount: number) {
    if (shield(d) && amount === 1) {
      d.hit = 2
      return
    }
    d.hp -= amount
    d.hit = 4
    shower(d, i, 4)
    if (d.hp <= 0) {
      kills++
      shake = 6
      fx('boom')
      shower(d, -1, d.type === 3 ? 60 : 18)
      crew[i].score += d.type === 3 ? 2500 : 150
      if (kills % 4 === 0) pods.push({ x: d.x, y: d.y, heal: kills % 8 === 0 })
      if (d.type === 3) end(true)
    }
  }
  function end(won: boolean) {
    game.result = { won, scores: crew.map((p) => p.score + (won ? p.hp * 100 : 0)) }
  }
  function spawn(type: number, x: number, y: number) {
    drones.push({ x, y, hp: type === 3 ? maxBoss : type === 1 ? 4 : 2, age: 0, type, hit: 0, base: vertical ? x : y })
  }
  function tick(keys: number[]) {
    if (game.result) return
    ticks++
    if (shake) shake--
    if (ticks < bossTime - 140) {
      if (vertical && ticks % 282 === 142) gates.push({ x: 235 + rand() * 170, y: -22, passed: 0 })
      if (!vertical && ticks % 230 === 92) gates.push({ x: 680, y: 263, passed: 0 })
      if (ticks % Math.max(32, 64 - 6 * count - Math.floor(ticks / 160)) === 0) {
        const type = Math.floor(rand() * 3)
        if (vertical) spawn(type, 187 + rand() * 265, -16)
        else spawn(type, 660, type === 2 ? 259 : 190 + rand() * 66)
      }
    }
    if (ticks === bossTime) spawn(3, vertical ? 320 : 700, vertical ? -50 : 236)
    crew.forEach((p, i) => {
      if (p.hp <= 0) return
      const k = keys[i]
      p.cd--
      p.shield--
      p.burst--
      p.spread--
      const dx = Number(!!(k & R)) - Number(!!(k & L))
      p.x = clamp(p.x + dx * 3.6, vertical ? 155 : 24, vertical ? 485 : 476)
      if (vertical) {
        p.y = clamp(p.y + 3.4 * (Number(!!(k & D)) - Number(!!(k & U))), 62, 327)
        p.charge = Math.min(100, p.charge + 0.32)
        if (k & B && p.charge >= 100) {
          p.charge = 0
          p.burst = 40
          fx('boost')
          shake = 5
          for (const d of drones) if (d.hp > 0) hit(d, i, 6)
          for (let j = rays.length - 1; j >= 0; j--) if (rays[j].owner < 0) rays.splice(j, 1)
        }
      } else {
        if (k & (B | U) && !(p.prev & (B | U)) && p.y === 258) {
          p.dy = -8.9
          fx('jump')
        }
        p.dy += 0.36
        p.y = Math.min(258, p.y + p.dy)
        if (p.y === 258) p.dy = 0
      }
      p.prev = k
      if (k & A && p.cd <= 0) {
        p.cd = 9 - Math.floor(power / 2)
        // The beam tracks the closest viable target within a forward cone.
        let slope = 0,
          dist = 700
        for (const d of drones) {
          const forward = vertical ? p.y - d.y : d.x - p.x
          const cross = vertical ? d.x - p.x : d.y - p.y
          if (d.hp > 0 && forward > 0 && forward < dist && Math.abs(cross) < (vertical ? 44 : 86)) {
            slope = clamp(cross / forward, -0.85, 0.85)
            dist = forward
          }
        }
        for (const a of p.spread > 0 ? [-0.16, 0, 0.16] : [0]) {
          rays.push({
            x: p.x,
            y: p.y,
            dx: vertical ? (slope + a) * 9 : 9,
            dy: vertical ? -9 : (slope + a) * 9,
            owner: i,
          })
        }
        if (i === 0 || ticks % 4 === 0) fx('shot')
      }
    })
    for (let j = gates.length - 1; j >= 0; j--) {
      const g = gates[j]
      if (vertical) g.y += 2.05
      else g.x -= 3.3
      crew.forEach((p, i) => {
        if (g.passed & (1 << i) || p.hp <= 0) return
        if (vertical ? Math.abs(p.y - g.y) < 10 : Math.abs(p.x - g.x) < 13) {
          const safe = vertical ? Math.abs(p.x - g.x) < 71 : p.y < 214
          if (!safe) hurt(p)
          else {
            p.score += 80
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
      if (boss) {
        if (vertical) {
          d.y = Math.min(84, d.y + 1.6)
          d.x = 320 + 117 * Math.sin(d.age * 0.024)
        } else {
          d.x = Math.max(537, d.x - 2)
          d.y = 199 + 56 * Math.sin(0.028 * d.age)
        }
      } else {
        const speed = d.type === 1 ? 1.13 : d.type === 0 ? 2.12 : 2.55
        if (vertical) {
          d.y += speed
          d.x = d.base + Math.sin(d.age * 0.056) * (d.type === 2 ? 54 : 24)
        } else {
          d.x -= speed * 1.36
          d.y = d.base + (d.type === 2 ? 0 : Math.sin(d.age * 0.063) * 34)
        }
      }
      if (d.age % (boss ? 48 : 114) === (boss ? 0 : 52)) {
        const alive = crew.filter((p) => p.hp > 0),
          p = alive[Math.floor(rand() * alive.length)]
        if (p) {
          const angle = Math.atan2(p.y - d.y, p.x - d.x)
          for (let a = boss ? -2 : 0; a <= (boss ? 2 : 0); a++)
            rays.push({
              x: d.x,
              y: d.y,
              dx: 2.64 * Math.cos(angle + a * 0.32),
              dy: 2.64 * Math.sin(angle + a * 0.32),
              owner: -1,
            })
        }
      }
      for (const p of crew) if (near(d, p, boss ? 47 : 20, boss ? 35 : 20)) hurt(p)
    }
    for (let j = rays.length - 1; j >= 0; j--) {
      const r = rays[j]
      r.x += r.dx
      r.y += r.dy
      let gone = r.y < 0 || r.y > 360 || r.x < 0 || r.x > 640
      if (r.owner < 0) {
        for (const p of crew)
          if (p.hp > 0 && near(p, r, vertical ? 8 : 11, vertical ? 9 : 19)) {
            hurt(p)
            gone = true
            break
          }
      } else
        for (const d of drones) {
          if (d.hp > 0 && near(r, d, d.type === 3 ? 45 : 16, d.type === 3 ? 34 : 14)) {
            hit(d, r.owner, 1)
            gone = true
            break
          }
        }
      if (gone) rays.splice(j, 1)
    }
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
      const p = crew.find((p) => p.hp > 0 && near(p, q, 24, 28))
      if (p) {
        if (q.heal) p.hp = Math.min(life, p.hp + 3)
        else p.spread = 390
        p.score += 260
        fx('coin')
      }
      if (p || q.x < 0 || q.y > 360) pods.splice(j, 1)
    }
    if (!game.result && (ticks > 5040 || crew.every((p) => p.hp <= 0))) end(false)
  }
  const game: Game = {
    tick,
    draw(c, lang) {
      c.save()
      c.imageSmoothingEnabled = false
      const box = (color: string, x: number, y: number, w: number, h: number) => {
        c.fillStyle = color
        c.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h))
      }
      function label(str: string, x: number, y: number, color: string, size = 12) {
        c.font = 'bold ' + size + 'px "IBM Plex Mono",monospace'
        c.fillStyle = color
        c.textAlign = 'center'
        c.fillText(str, x, y)
      }
      box(ink, 0, 0, 640, 360)
      if (shake) c.translate(Math.sin(ticks * 6) * shake * 0.5, Math.cos(ticks * 3) * shake * 0.45)
      if (bg.naturalWidth) {
        if (vertical) {
          const y = Math.floor(ticks * 1.7) % 1140
          c.drawImage(bg, 0, y - 1140, 640, 1140)
          c.drawImage(bg, 0, y, 640, 1140)
        } else {
          const x = -Math.floor(ticks * 0.34) % 1280
          c.drawImage(bg, x, 0, 640, 360)
          c.save()
          c.translate(x + 1280, 0)
          c.scale(-1, 1)
          c.drawImage(bg, 0, 0, 640, 360)
          c.restore()
          if (x < -640) c.drawImage(bg, x + 1280, 0, 640, 360)
        }
      }
      if (vertical) {
        for (const x of [138, 500]) {
          box('#100b30ba', x - 11, 0, 23, 360)
          for (let y = ((ticks * 2) % 47) - 48; y < 360; y += 47) box('#4ff9ef', x, y, 2, 31)
        }
      } else {
        box('#230f31', 0, 283, 640, 77)
        for (let x = -((ticks * 3) % 110); x < 640; x += 110) {
          box('#50254a', x, 282, 109, 16)
          box('#ff9873', x, 283, 108, 3)
          box('#804266', x + 2, 289, 90, 3)
          box('#100e24', x, 298, 107, 48)
          box('#ff4776', x + 6, 310, 25, 4)
          for (let i = 0; i < 4; i++) box('#38345e', x + 55 + i * 10, 305, 6, 26)
        }
        box('#7772a5', 0, 342, 640, 2)
        box('#100d29', 0, 347, 640, 12)
        for (let j = 0; j < 20; j++) {
          const x = ((1128 + j * 281 - ((ticks * 2) % 1128)) % 1128) - 80
          const y = 246 + ((j * 19) % 34)
          box('#ffd3a681', x, y, 9 + (j % 8), 1)
        }
        for (let x = 590 - ((ticks * 2) % 680); x < 640; x += 680) {
          box(ink, x, 128, 9, 154)
          box(ink, x - 22, 140, 51, 5)
          box(hot, x, 125, 9, 6)
        }
      }
      for (const g of gates) {
        if (vertical) {
          for (const [x, w] of [
            [137, g.x - 212],
            [g.x + 75, 426 - g.x],
          ]) {
            box('#100523', x, g.y - 9, w, 18)
            box(hot, x, g.y - 4, w, 8)
            box(light, x, g.y - 1, w, 2)
          }
          label('▼', g.x, g.y + 5, trim[0], 17)
        } else {
          box(ink, g.x - 14, 240, 28, 43)
          box(hot, g.x - 9, 244, 18, 38)
          for (let k = 0; k < 4; k++) box(ink, g.x - 9, 248 + k * 9, 18, 3)
          label('▲', g.x, 231, light, 17)
        }
      }
      for (const d of drones) {
        const large = d.type === 3
        c.save()
        c.translate(Math.round(d.x), Math.round(d.y))
        if (large) c.scale(2.8, 2.8)
        const hue = d.hit > 0 ? '#fff' : d.type === 2 ? '#9775dd' : '#e46365'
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
          if (large) {
            const wing = Math.floor(Math.sin(d.age * 0.077) * 4)
            box(ink, 12, -5, 18, 8)
            box('#6f4a91', 17, -3, 11, 3)
            box(ink, 22, -9 + wing, 7, 23)
            box('#ac6295', 24, -7 + wing, 4, 19)
            box(hot, 24, 7 + wing, 4, 5)
            box(light, 25, 11 + wing, 2, 2)
            for (let k = 0; k < 4; k++) {
              box(ink, 15 + k * 3, -12 + wing + k * 2, 4, 10)
              box('#ff986b', 16 + k * 3, -11 + wing + k * 2, 2, 4)
            }
            box(ink, 4, -13, 4, 8)
            box(hot, 5, -12, 1, 6)
            box(ink, 5, 6, 5, 8)
            box(hue, 6, 7, 2, 6)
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
        if (shield(d)) {
          c.strokeStyle = d.hit > 0 ? '#fff' : '#ffe19a'
          c.lineWidth = 2
          c.beginPath()
          c.arc(0, 0, 22, vertical ? 0.5 : 2, vertical ? 2.65 : 4.3)
          c.stroke()
        }
        if (large) {
          for (let i = 0; i < 5; i++) box(d.age % 48 > 35 ? '#fff' : hot, -6 + i * 3, 10, 2, 3)
        }
        c.restore()
        if (large) {
          box(ink, 198, 39, 244, 9)
          box(hot, 200, 41, (240 * d.hp) / maxBoss, 5)
        }
      }
      for (const p of pods) {
        box(ink, p.x - 10, p.y - 10, 20, 20)
        box(p.heal ? '#5affaa' : '#ffe582', p.x - 8, p.y - 8, 16, 16)
        label(p.heal ? '+' : '×3', p.x, p.y + 4, ink, 12)
      }
      crew.forEach((p, i) => {
        if (p.hp <= 0) return
        const color = trim[i]
        if (p.shield > 0 && ticks % 6 < 3) c.globalAlpha = 0.5
        const x = Math.round(p.x),
          y = Math.round(p.y)
        if (vertical) {
          for (let n = 0; n < 10; n++) {
            box(ink, x - n * 2 - 1, y + n * 3 - 18, n * 4 + 3, 5)
            box(n < 6 ? '#ebdfed' : color, x - n * 2, y + n * 3 - 17, n * 4 + 1, 3)
          }
          for (const s of [-1, 1]) {
            box(ink, x + 10 * s - 4, y - 5, 8, 22)
            box('#ad9cc1', x + 10 * s - 3, y - 3, 6, 13)
            box(color, x + 10 * s - 2, y + 12, 4, 12 + (ticks % 6))
            box('#fff', x + 10 * s - 1, y + 12, 2, 8)
          }
          box('#2c1e49', x - 4, y - 10, 9, 19)
          box(color, x - 2, y - 8, 5, 11)
          box('#fff', x - 1, y - 7, 2, 6)
          if (p.burst > 0) {
            c.strokeStyle = color
            c.lineWidth = 3
            c.beginPath()
            c.arc(x, y, 16 + (40 - p.burst) * 10, 0, 7)
            c.stroke()
          }
        } else {
          c.drawImage(
            pose((i + hero) % 3, y < 257 ? (p.dy < 0 ? 'rise' : 'fall') : 'run', ticks),
            x - 44,
            y - 35,
            98,
            65
          )
          box(ink, x + 6, y - 6, 29, 11)
          box(color, x + 8, y - 4, 23, 3)
          box('#a683ac', x + 20, y + 1, 11, 2)
        }
        if (count > 1) label('P' + (i + 1), x, y - 32, color, 10)
        c.globalAlpha = 1
      })
      for (const r of rays) {
        if (r.owner < 0) {
          box(ink, r.x - 6, r.y - 6, 13, 13)
          box(hot, r.x - 5, r.y - 5, 11, 11)
          box(light, r.x - 3, r.y - 3, 7, 7)
        } else {
          box(trim[r.owner], r.x - 3, r.y - 3, vertical ? 6 : 15, vertical ? 15 : 6)
          box('#fff', r.x - 1, r.y - 1, vertical ? 2 : 11, vertical ? 11 : 2)
        }
      }
      for (const p of parts) box(p.owner < 0 ? (p.time < 8 ? hot : light) : trim[p.owner], p.x, p.y, 3, 3)
      box('#0e0828db', 0, 0, 640, 32)
      crew.forEach((p, i) => {
        const x = [12, 166, 455][i]
        label('P' + (i + 1), x + 9, 20, trim[i])
        for (let j = 0; j < life; j++) box(j < p.hp ? trim[i] : '#553956', x + 24 + j * 7, 10, 5, 10)
        label(String(p.score).padStart(5, '0'), x + 116, 20, '#fff')
        if (vertical) box(light, x + 24, 23, (life * 7 * p.charge) / 100, 2)
      })
      if (ticks < bossTime) {
        box('#372647', 313, 14, 110, 4)
        box(hot, 313, 14, (110 * ticks) / bossTime, 4)
        label('◆', 425, 20, light)
      } else {
        label(String(Math.ceil((5040 - ticks) / 60)), 369, 22, light, 16)
      }
      if (ticks > bossTime - 130 && ticks < bossTime) {
        box(ink, 160, 135, 320, 45)
        label({ ru: '⚠ ГЛУШИТЕЛЬ', de: '⚠ STÖRSENDER', en: '⚠ THE JAMMER' }[lang], 320, 166, hot, 22)
      }
      c.restore()
    },
  }
  return game
}
