import { translations } from './voice-lines'
import type { Lang } from './engine'
import type { Runner } from './surge-model'
import { blocks, clearView, clamp, dist, roadsX, roadsZ, spans, type Point } from './port'
import { assignment, opportunity, waypoints, straight, colors, canDepart, fixedCount, type Shift } from './surge-sim'
import { l, signs, stationName, storyNames } from './surge-words'
import { currentLamp, incoming, litCount, litStreet, receipt, requesting, safeRadius, sendCost } from './surge-links'
import { callKey, districtNames, familyNames, radioText } from './surge-messages'
import type { SurgeView } from './surge-view'
type C = CanvasRenderingContext2D
const mint = '#62ffcf',
  orange = '#ffb44c',
  red = '#ff3e68',
  ink = '#110c24',
  cream = '#fff9eb',
  violet = '#b690ff'
const stationPaint = ['#ffc243', '#b8ff65', violet]
const time = (n: number) =>
  String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(Math.ceil(n) % 60).padStart(2, '0')
function box(c: C, x: number, y: number, w: number, h: number, fill: string, r = 3) {
  if (w <= 0) return
  c.fillStyle = fill
  if (!r) c.fillRect(x, y, w, h)
  else {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
}
function dot(c: C, x: number, y: number, r: number, color: string, outline = 0) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  if (outline) {
    c.strokeStyle = color
    c.lineWidth = outline
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill()
  }
}
function rect(c: C, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
function write(
  c: C,
  x: number,
  y: number,
  value: string,
  color = cream,
  size = 14,
  align: CanvasTextAlign = 'left',
  max = 900,
  mono = false
) {
  c.font = mono ? '600 ' + size + 'px "IBM Plex Mono",monospace' : size + 'px "Russo One",sans-serif'
  c.textAlign = align
  c.fillStyle = color
  c.textBaseline = 'middle'
  c.fillText(value, x, y, max)
}
function badge(c: C, x: number, y: number, value: string, color: string, font = 13, max = 210, dark = false) {
  const w = Math.min(max, Math.max(31, Math.ceil(value.length * 0.66 * font) + 18))
  box(c, x - w / 2 - 1, y - 12, w + 2, 24, ink)
  box(c, x - w / 2, y - 11, w, 22, dark ? '#18132de8' : color)
  if (dark) rect(c, x - w / 2, y - 8, 2, 16, color)
  write(c, x, y + 0.55, value, dark ? color : ink, font, 'center', w - 8)
}
const angle = (p: Point, q: Point) => Math.atan2(q.x - p.x, q.z - p.z)
const bearing = (p: Runner, q: Point) =>
  Math.atan2(Math.sin(p.bearing - angle(p, q)), Math.cos(p.bearing - angle(p, q)))
function chevron(c: C, x: number, y: number, rad: number, r: number, color: string) {
  c.save()
  c.translate(x, y)
  c.rotate(rad)
  c.beginPath()
  c.moveTo(0, -r)
  c.lineTo(0.77 * r, 0.84 * r)
  c.lineTo(0, 0.44 * r)
  c.lineTo(-0.77 * r, 0.84 * r)
  c.closePath()
  c.strokeStyle = ink
  c.lineJoin = 'round'
  c.lineWidth = 3.5
  c.stroke()
  c.fillStyle = color
  c.fill()
  c.restore()
}
const trace = (c: C, points: Point[], color: string, width: number) => {
  c.beginPath()
  for (const q of points) c.lineTo(q.x, q.z)
  c.strokeStyle = color
  c.lineWidth = width
  c.lineJoin = 'round'
  c.stroke()
}
function wisp(c: C, x: number, y: number, color: string, t: number, scale: number) {
  dot(c, x, y, (2 + (t % 1) * 2.1) * scale, color + '66', 0.45 * scale)
  dot(c, x, y, 1.3 * scale, ink)
  dot(c, x, y, 0.96 * scale, color)
}
const amber = '#ffd078'
function lantern(c: C, x: number, y: number, n: number, active: boolean, color = amber) {
  c.save()
  c.translate(x, y)
  c.scale(n, n)
  box(c, -0.68, -0.68, 1.36, 1.36, active ? color : ink, 0.28)
  if (!active) {
    c.lineWidth = 0.16
    c.strokeStyle = color
    c.strokeRect(-0.63, -0.63, 1.26, 1.26)
  }
  const shade = active ? ink : color
  rect(c, -0.23, -0.33, 0.46, 0.66, shade)
  rect(c, -0.44, -1, 0.88, 0.18, color)
  rect(c, -0.44, 0.83, 0.88, 0.18, color)
  c.restore()
}
function grid(c: C, s: Shift, unit: number, mini = false) {
  for (const l of s.net.lamps) {
    const f = s.groups[l.family]
    if (!l.on && f.saved) continue
    if (l.on) {
      dot(c, l.x, l.z, safeRadius, '#ffa73324')
      dot(c, l.x, l.z, safeRadius, amber + 'a0', 0.38 * unit)
    } else {
      // A paired ring and a lamp let the route be read without colour.
      c.setLineDash([1.7 * unit, 0.94 * unit])
      trace(c, [f, l], f.leader < 0 ? '#ecab6caa' : amber, unit * 0.5)
      c.setLineDash([])
      dot(c, f.x, f.z, (mini ? 1.89 : 3.47) * unit, amber, unit * 0.38)
    }
    lantern(c, l.x, l.z, (mini ? 1.64 : 2.55) * unit, !!l.on)
  }
  for (const p of s.runners) {
    const q = s.net.radios[p.id]
    const w = s.runners[q.partner]
    if (!w || !q.last || s.tick - q.last > 97) continue
    const fraction = (s.tick - q.last) / 97
    trace(c, [w, p], colors[p.id] + 'c9', unit * 0.34)
    dot(c, w.x + (p.x - w.x) * fraction, w.z + (p.z - w.z) * fraction, unit * 1.14, cream)
  }
}
function map(c: C, s: Shift, p: Runner, route: Point[], x: number, y: number, r: number, mini: boolean, ratio = 1) {
  const scale = mini ? r / 50 : r / 70
  c.save()
  c.translate(x, y)
  if (mini) {
    dot(c, 0, 0, r + 2, '#170c28ca')
    dot(c, 0, 0, r + 1, '#80e3f490', 1.3)
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    c.clip()
  } else c.scale(1, ratio)
  c.scale(scale, scale)
  c.rotate(p.bearing - Math.PI)
  c.translate(-p.x, -p.z)
  const d = mini ? 2.45 / scale : 1.04
  rect(c, -126, -111, 252, 222, mini ? '#21142ae6' : '#18112d')
  for (const x of roadsX) rect(c, x - 4.8, -84, 9.6, 168, '#393354')
  for (const z of roadsZ) rect(c, -94, z - 4.9, 188, 9.8, '#393354')
  rect(c, -94, -7.5, 188, 15, '#142d44')
  for (const x of spans) rect(c, x - 4, -8, 8, 16, '#696586')
  if (!mini) {
    for (const z of roadsZ) for (let x = -93; x <= 93; x += 4) rect(c, x, z, 1.8, 0.14, '#9886cc')
    for (const x of roadsX) for (let z = -83; z <= 83; z += 4) rect(c, x, z, 0.14, 1.8, '#8171aa')
  }
  for (const b of blocks) {
    const x = b.x - b.w * 0.5,
      z = b.z - b.d * 0.5
    rect(c, x, z, b.w, b.d, mini ? '#0c1025' : '#251841')
    if (!mini) {
      rect(c, x, z, b.w, 0.39, '#433466')
      rect(c, x, z, 0.25, b.d, '#4e3777')
      rect(c, x + b.w * 0.12, z + b.d - 0.3, b.w * 0.6, 0.42, b.kind === 'hotel' ? red : '#50bfcd')
      rect(c, x + 3, z + 2, 4, 3, '#302652')
      rect(c, x + 4, z + 3, 4, 3, '#1c1730')
    }
  }
  c.setLineDash([2.6, 1.85])
  trace(c, [...s.line, s.line[0]], '#ffba5d8a', 0.42 * d)
  c.setLineDash([])
  for (const i of s.stops) dot(c, s.line[i].x, s.line[i].z, 0.62 * d, orange, 0.21 * d)
  grid(c, s, d, mini)
  if (route.length) trace(c, [p, ...route], mint, 0.55 * d)
  for (const q of s.stations) {
    const col = stationPaint[q.id]
    const n = (mini ? 1.22 : 1.85) * d
    c.save()
    c.translate(q.x, q.z)
    c.rotate(0.785)
    box(c, -n, -n, n * 2, n * 2, col, 0.21)
    if (s.lit & (1 << q.id)) box(c, -n * 0.69, -n * 0.69, n * 1.38, n * 1.38, ink, 0.21)
    c.restore()
    if (!mini) write(c, q.x, q.z, 'ϟ', s.lit & (1 << q.id) ? col : ink, 3.8, 'center')
  }
  for (const q of s.drones) {
    if (q.stun) continue
    dot(c, q.x, q.z, 1.05 * d, red)
    if (q.warn || q.strike) {
      dot(c, q.hit.x, q.hit.z, 3.2, red + '59')
      dot(c, q.hit.x, q.hit.z, 3.2, red, 0.49)
      dot(c, q.hit.x, q.hit.z, 3.2 * (1 - clamp(q.warn / 0.84, 0, 1)), cream, 0.28)
    }
  }
  for (const g of s.groups)
    if (!g.saved) {
      if (g.leader < 0) wisp(c, g.x, g.z, g.panic > 0.6 ? red : mint, s.clock, d)
      else if (!mini) for (const m of g.members) dot(c, m.x, m.z, 0.74, colors[g.leader])
    }
  const b = s.bus
  c.save()
  c.translate(b.x, b.z)
  c.rotate(-b.yaw)
  box(c, -1.7 * d, -3.85 * d, 3.4 * d, 7.7 * d, orange, 0.58 * d)
  box(c, -1.45 * d, -1.85 * d, 2.9 * d, 3.8 * d, '#ae402b', 0.36)
  rect(c, -1.54 * d, 2.97 * d, 3.08 * d, 0.44 * d, cream)
  c.restore()
  for (const a of s.runners) {
    const col = colors[a.id]
    if (!mini) {
      if (a.wave) dot(c, a.x, a.z, 10 * (1 - a.wave / 0.75), col, 0.3)
      if (a.shell) dot(c, a.x, a.z, 2, col, 0.23)
      if (a.link >= 0) trace(c, [a, s.runners[a.link]], col + '94', 0.21)
    }
    if (a.down) dot(c, a.x, a.z, 2 * d, red, d * 0.75)
    else if (a !== p && !a.voted) dot(c, a.x, a.z, d * 1.57, col)
  }
  c.restore()
  if (!s.extracted) chevron(c, x, y, 0, mini ? 7 : 13, colors[p.id])
}
interface Plan {
  aim: Point
  steps: Point[]
  at: number
  first: Point
}
function color(s: Shift, q: Point) {
  const station = s.stations.find((t) => t === q)
  return q === s.bus ? orange : station ? stationPaint[station.id] : s.runners.includes(q as Runner) ? red : mint
}
function objective(s: Shift, p: Runner, q: Point, lang: Lang) {
  const person = s.runners.find((t) => t === q)
  const lamp = s.net.lamps.find((l) => s.groups[l.family] === q && !l.on)
  if (lamp) return familyNames[lamp.id][lang] + ' ×' + s.groups[lamp.family].size
  const station = s.stations.find((t) => t === q)
  return q === s.bus
    ? canDepart(s) && s.drivers[p.id].convoy < 0
      ? l(lang, 'Посадка', 'Einsteigen', 'Board')
      : l(lang, 'Автобус 07', 'Bus 07', 'Bus 07')
    : person
      ? l(lang, 'Помоги P', 'Hilf P', 'Help P') + (person.id + 1)
      : station
        ? 'ϟ ' + stationName[station.id][lang]
        : l(lang, ...translations('map-group')) + ' ×' + (s.groups.find((g) => g === q)?.size ?? 1)
}
function task(s: Shift, p: Runner, lang: Lang) {
  const id = opportunity(s, p)
  if (p.down) return l(lang, 'Жди друга', 'Hilfe kommt', 'Wait for help') + '　' + Math.ceil(p.down)
  if (s.drivers[p.id].voted) return l(lang, 'В салоне · B выйти', 'An Bord · B raus', 'On board · B exit')
  if (id >= 0)
    return (
      'A　/' +
      l(lang, ' держи · ', ' halten · ', ' hold · ') +
      (id === 6
        ? l(lang, 'Уехать', 'Abfahrt', 'Board')
        : id < 3
        ? l(lang, 'Поднять', 'Helfen', 'Revive')
        : stationName[id - 3][lang])
    )
  if (!litStreet(s, p) && s.drones.some((d) => d.warn > 0 && dist(d.hit, p) < 7))
    return p.cooldown
      ? l(lang, 'Уйди из круга!', 'Raus aus dem Kreis!', 'Move out of the ring!')
      : l(lang, 'B　Щит!', 'B　Schild!', 'B　Shield!')
  const msg = s.notice[p.id]
  return msg.ttl > 0 ? signs[msg.text][lang] : ''
}

export class RescueHUD {
  private paths: Plan[] = []
  private route(s: Shift, p: Runner) {
    let plan = this.paths[p.id]
    if (
      !plan ||
      ('leader' in plan.aim && (plan.aim.leader !== -1 || s.drivers[p.id].convoy >= 0)) ||
      s.clock - plan.at >= 0.38 ||
      s.clock < plan.at ||
      (s.tick % 8 === 0 && (plan.aim !== assignment(s, p) || dist(p, plan.first) > 3))
    ) {
      const aim = assignment(s, p)
      const steps = waypoints(p, aim)
      plan = this.paths[p.id] = { aim, steps, at: s.clock, first: { x: p.x, z: p.z } }
    }
    const way = plan.steps
    while (way.length > 1 && (dist(p, way[0]) < 1.6 || straight(p, way[1]))) way.shift()
    return plan
  }
  draw(
    c: C,
    s: Shift,
    index: number,
    w: number,
    lang: Lang,
    view: SurgeView | undefined,
    preview = false,
    remote = false
  ) {
    const p = s.runners[index],
      small = w < 440,
      wide = w >= 680
    const D = s.drivers[index],
      colorP = colors[index],
      mid = w / 2
    const plan = this.route(s, p),
      aim = plan.aim,
      way = plan.steps
    const targetColor = color(s, aim),
      name = objective(s, p, aim, lang)
    const bearingTo = bearing(p, way[0] ?? aim)
    c.save()
    c.beginPath()
    c.rect(0, 0, w, 540)
    c.clip()
    if (!view) {
      rect(c, 0, 0, w, 540, ink)
      map(
        c,
        s,
        p,
        s.departure ? [] : way,
        mid,
        s.departure ? 268 : 308,
        s.extracted ? 402 : small ? 450 : wide ? 555 : 465,
        false
      )
    }
    if (preview || s.departure) {
      c.restore()
      return
    }
    if (view) {
      const paths = [p, ...way]
      let length = 0
      for (let i = 1; i < paths.length; i++) {
        const a = paths[i - 1],
          b = paths[i],
          d = dist(a, b)
        const stride = 2.2
        for (
          let j = (stride + ((s.clock * 2) % stride) - (length % stride)) % stride;
          j < d && j + length < 28;
          j += stride
        ) {
          if (j + length < 2.9) continue
          const q = view.project({ x: a.x + ((b.x - a.x) * j) / d, z: a.z + ((b.z - a.z) * j) / d }, 0.115)
          if (!q || q.y > 0.83 || q.y < 0.24) continue
          const r = clamp(23 / (3 + j + length), 1.25, 4)
          dot(c, q.x * w, q.y * 540, r * 1.62, ink + '92')
          dot(c, q.x * w, q.y * 540, r, targetColor)
        }
        length += d
      }
      const occupied: { x: number; y: number; r: number }[] = []
      // Preserve the cockpit and player calls before reserving projected
      // labels, including the two stacked chips on a narrow phone.
      if (p.shell || p.cooldown) occupied.push({ x: 53, y: 149, r: 44 })
      if (s.stations.some((q) => q.active))
        occupied.push({ x: w - 85, y: (small ? 40 : wide ? 56 : 48) * 2 + 76, r: 84 })
      for (const r of s.runners)
        if (r.id !== index && (s.drivers[r.id].ping || r.down || wide)) {
          occupied.push({ x: w - 60, y: 195 + 31 * r.id, r: signalWidth(r) })
        }
      function signalWidth(r: Runner) {
        return s.drivers[r.id].ping || r.down ? 68 : 47
      }
      function tag(point: Point, height: number, label: string, hue: string, priority = false) {
        const pos = view!.project(point, height)
        if (
          !pos ||
          pos.x < 0.025 ||
          pos.x > 0.975 ||
          pos.y < 0.08 ||
          pos.y > 0.76 ||
          (!clearView(p, point, false) && dist(point, p) > 6)
        )
          return
        const r = clamp(5.2 * label.length + 11, 16, small ? 50 : 84)
        const x = clamp(pos.x * w, r + 4, w - r - 4)
        let y = clamp(pos.y * 540, small ? 153 : 143, 381)
        if (pos.x > 0.73 && y < 174) y = 174
        let found = false
        const base = y
        for (const offset of [0, -26, 26, -52, 52, -78, 78]) {
          y = base + offset
          if (y < 148 || y > 362 || (x + r > w - (small ? 94 : 126) && y < (small ? 148 : 176))) continue
          if (occupied.some((o) => Math.abs(o.x - x) < o.r + r + 3 && Math.abs(o.y - y) < 26)) continue
          found = true
          break
        }
        if (!found) return
        occupied.push({ x, y, r })
        badge(c, x, y, label, hue, 13, r * 2, !priority)
      }
      const range = (q: Point) => Math.round(dist(p, q)) + l(lang, ' м', ' m', ' m')
      if (!D.voted && dist(p, aim) < 42)
        tag(aim, aim === s.bus ? 3.7 : 2.65, (aim === s.bus ? '07' : '◆') + '　' + range(aim), targetColor, true)
      for (const r of s.runners)
        if (r !== p && !s.drivers[r.id].voted && dist(p, r) < 32)
          tag(r, 2.22, 'P' + (r.id + 1) + (r.down ? ' +' : ''), r.down ? red : colors[r.id])
      if (aim !== s.bus && dist(p, s.bus) < 30) tag(s.bus, 3.7, '07', orange)
      for (const q of s.stations)
        if (q !== aim && dist(p, q) < 20) tag(q, 2.6, 'ϟ　' + stationName[q.id][lang], stationPaint[q.id])
      for (const light of s.net.lamps) {
        const f = s.groups[light.family]
        if ((!light.on && f.saved) || dist(p, light) > 26) continue
        if (light.on) tag(light, 4.54, districtNames[light.id][lang] + ' ✓', amber)
        else if (f.leader >= 0) tag(light, 2.93, '☼ ' + range(light), amber, true)
        else if (aim !== f && dist(f, p) < 22) tag(f, 2.97, familyNames[light.id][lang] + ' ×' + f.size, amber)
      }
      for (const g of s.groups)
        if (
          !g.saved &&
          g.leader < 0 &&
          g !== aim &&
          dist(g, p) < 23 &&
          !s.net.lamps.some((l) => l.family === g.id && !l.on)
        )
          tag(g, 2.63, '×' + g.size, g.panic > 0.6 ? red : mint)
    }
    if (p.hurt || (s.storm && !s.stations[1].active)) {
      const grad = c.createRadialGradient(mid, 268, Math.min(w * 0.29, 176), mid, 268, Math.max(317, w * 0.6))
      grad.addColorStop(0, '#2b133000')
      grad.addColorStop(1, p.hurt ? '#ff346fbc' : '#53268599')
      c.fillStyle = grad
      c.fillRect(0, 0, w, 540)
    }
    if (p.down) {
      rect(c, 0, 0, w, 540, '#2f001d77')
      write(c, mid, 250, '✚　' + Math.ceil(p.down), cream, 48, 'center')
    }
    const size = small ? 40 : wide ? 56 : 48
    const mX = w - size - 14,
      mY = size + 56
    map(c, s, p, way, mX, mY, size, true)
    const fw = w - size * 2 - 42
    const colorsOn = [p.life < 36 ? red : colorP, p.energy < 31 ? '#9282af' : orange, p.shell ? mint : violet]
    const max = small ? 153 : 185
    box(c, 11, 53, max, 45, ink + 'dc')
    rect(c, 11, 53, 3, 44, colorP)
    write(c, 20, 66, 'P' + (p.id + 1) + '　' + storyNames[p.id][lang], colorP, 14)
    for (let j = 0; j < 3; j++) {
      const n = small ? 38 : 48,
        bar = 20 + (n + 5) * j
      box(c, bar, 82, n, 6, '#655073')
      box(
        c,
        bar,
        82,
        n * [p.life / 100, p.energy / 100, clamp(p.shell ? 1 : 1 - p.cooldown / 5.2, 0, 1)][j],
        6,
        colorsOn[j]
      )
    }
    write(c, max + 3, 66, p.link >= 0 ? '↔ P' + (p.link + 1) : '+' + p.rescued, cream, 12, 'right', 42, true)
    const lampsX = max + 16
    if (lampsX + 44 < mX - size - 4) {
      box(c, lampsX - 1, 53, 49, 45, ink + 'dc')
      for (const l of s.net.lamps)
        lantern(c, lampsX + 9 + l.id * 14, 71, 6.8, !!l.on, s.groups[l.family].saved && !l.on ? '#73617d' : amber)
      rect(c, lampsX + 5, 84, 37, 2, '#64505a')
      rect(c, lampsX + 5, 84, (37 * litCount(s)) / 3, 2, amber)
    }
    if (!D.voted && !p.down) {
      const tab = Math.min(fw, wide ? 246 : 216)
      const text = name + '　' + Math.round(dist(p, aim)) + l(lang, ' м', ' m', ' m')
      box(c, 11, 103, tab, 31, ink + 'e3')
      chevron(c, 29, 118, bearingTo, 10, targetColor)
      write(c, 46, 119, text, targetColor, 15, 'left', tab - 39)
    }
    if (p.cooldown || p.shell) {
      badge(
        c,
        53,
        149,
        (p.shell ? '◆ ' : 'B　') + (p.shell || p.cooldown).toFixed(1),
        p.shell ? mint : violet,
        12,
        83,
        true
      )
    }
    const group = s.groups[D.convoy]
    if (group) {
      const width = small ? 98 : 140
      const x = mid - width / 2
      box(c, x - 6, 456, width + 12, 27, ink + 'bf')
      write(c, mid, 465, l(lang, 'Паника', 'Panik', 'Panic') + ' ×' + group.size, cream, 12, 'center')
      rect(c, x, 475, width, 3, '#635270')
      rect(c, x, 475, width * group.panic, 3, group.panic > 0.45 ? red : mint)
    }
    const first = s.notice[p.id].text === 'ready' && s.notice[p.id].ttl > 0
    // The initial left/right advice is relative to the spawn heading.
    // Once someone has picked up a family or turned away, follow the
    // current objective. Never ask a player to leave a repair to follow it.
    const facingStart = Math.cos(p.bearing) < -0.67
    const initial = first && facingStart && !s.total
    const words =
      first && s.stations.some((q) => q === aim)
        ? l(lang, 'Держи A у станции', 'Am Ziel A halten', 'Hold A at the station')
        : first && !initial
        ? ''
        : initial && p.id === 1
        ? l(lang, '←  Группа слева', '←  Gruppe links', '←  Group on the left')
        : initial && p.id === 2
        ? l(lang, 'Вправо к группе  →', 'Gruppe rechts  →', 'Group on the right  →')
        : task(s, p, lang)
    if (words) {
      const risk = p.down || s.drones.some((d) => d.warn && dist(d.hit, p) < 7)
      const width = Math.min(w - 25, Math.max(160, 11 * words.length + 38))
      const y = group ? 422 : 451
      box(c, mid - width / 2, y, width, 31, ink + 'ed')
      write(c, mid, y + 16, words, risk ? red : p.charge ? mint : cream, small ? 15 : 17, 'center', width - 12)
      if (p.charge) rect(c, mid - width / 2, y + 29, width * p.charge, 4, mint)
    }
    const chips = s.stations.filter((q) => q.active).map((q) => stationName[q.id][lang] + ' ' + Math.ceil(q.active))
    if (chips.length) badge(c, w - 85, mY + size + 20, chips.join(' / '), orange, 12, 162, true)
    for (const r of s.runners) {
      if (r.id === p.id) continue
      const signal = s.drivers[r.id].ping > 0
      if (!signal && !r.down && !wide) continue
      const y = 195 + 31 * r.id
      const col = r.down ? red : colors[r.id]
      badge(
        c,
        w - 60,
        y,
        'P' +
          (r.id + 1) +
          '　' +
          (r.down ? '✚' : s.drivers[r.id].voted ? '07' : Math.round(dist(r, p)) + l(lang, ' м', ' m', ' m')),
        col,
        13,
        91,
        !signal
      )
      if (signal || r.down) chevron(c, w - 117, y, bearing(p, r), 9, col)
    }
    const key = (remote ? 'C' : callKey(p)) + ' / ⌖'
    radioStrip(c, s, p, w, lang, key, !!group)
    if (s.net.radios[p.id].held > 17) overview(c, s, p, w, lang)
    c.restore()
  }
  top(c: C, s: Shift, w: number, lang: Lang) {
    if (s.departure) {
      closing(c, s, w, lang)
      return
    }
    const tiny = w < 670,
      mobile = w < 505,
      spacing = tiny ? 13 : 24
    rect(c, 0, 0, w, 43, '#0f0b20ed')
    rect(c, 0, 42, w, 1, '#a073c566')
    const gate = s.total === 18 && s.required !== 3
    const n = fixedCount(s)
    const step = canDepart(s)
    write(
      c,
      spacing,
      22,
      l(lang, 'Спасены', 'Gerettet', 'Saved') + '  ' + s.total + '/' + s.goal,
      s.total >= s.goal ? mint : cream,
      tiny ? 15 : 18,
      'left',
      mobile ? 109 : tiny ? 135 : 190
    )
    write(
      c,
      mobile ? 129 : tiny ? 160 : 221,
      22,
      'ϟ ' + (gate ? '✓' : n + '/' + s.required),
      gate || n >= s.required ? mint : orange,
      18,
      'left',
      72,
      true
    )
    write(
      c,
      w - spacing,
      22,
      time(Math.ceil(s.duration - s.clock)),
      s.duration - s.clock < 31 ? red : cream,
      22,
      'right',
      95,
      true
    )
    const storm = s.storm || s.siren
    const word = storm
      ? (s.storm ? l(lang, 'ШТОРМ', 'STURM', 'STORM') : l(lang, 'Шторм через', 'Sturm in', 'Storm in')) +
        ' ' +
        Math.ceil(storm)
      : step
      ? '07　/　' + s.drivers.filter((d) => d.voted).length + ' / ' + s.runners.length
      : s.bus.dwell
      ? '07　/　' + l(lang, 'Стоянка', 'Halt', 'Stop') + ' ' + Math.ceil(s.bus.dwell)
      : l(lang, '07　В пути', '07　Unterwegs', '07　Moving')
    write(
      c,
      mobile ? w * 0.633 : tiny ? w * 0.639 : w * 0.56,
      22,
      word,
      storm ? '#ff8b93' : orange,
      tiny ? 14 : 16,
      'center',
      mobile ? 109 : tiny ? 147 : 261
    )
    rect(c, 0, 535, w, 5, ink)
    rect(c, 0, 535, w * (1 - s.clock / s.duration), 5, storm ? red : mint)
  }
}

function overview(c: C, s: Shift, p: Runner, width: number, lang: Lang) {
  const span = Math.min(width - 26, 426),
    mid = width * 0.5
  const a = span / 204
  const y = 275
  c.save()
  rect(c, 0, 43, width, 497, '#080514e8')
  box(c, mid - span * 0.5 - 5, y - span * 0.445 - 5, span + 10, 0.89 * span + 10, '#694271')
  box(c, mid - span * 0.5 - 3, y - span * 0.445 - 3, span + 6, 0.89 * span + 6, '#160d28')
  c.translate(mid, y)
  c.scale(a, a)
  for (const x of roadsX) rect(c, x - 4, -83, 8, 166, '#483052')
  for (const z of roadsZ) rect(c, -94, z - 3.8, 188, 7.6, '#483052')
  rect(c, -94, -7.5, 188, 15, '#174355')
  for (const x of spans) rect(c, x - 4, -9, 8, 18, '#8e739f')
  for (const b of blocks) {
    rect(c, b.x - b.w * 0.5, b.z - b.d * 0.5, b.w, b.d, '#2f2546')
    rect(c, b.x - b.w * 0.5, b.z - b.d * 0.5, b.w, 0.8, '#69487f')
  }
  c.setLineDash([2.4, 1.9])
  trace(c, [...s.line, s.line[0]], orange, 1.15)
  c.setLineDash([])
  for (const i of s.stops) dot(c, s.line[i].x, s.line[i].z, 1.75, orange)
  grid(c, s, 1.48)
  for (const g of s.groups)
    if (!g.saved && g.leader < 0) {
      dot(c, g.x, g.z, 5.15, ink)
      dot(c, g.x, g.z, 4.4, g.panic > 0.6 ? red : mint)
      write(c, g.x, g.z + 0.37, String(g.size), ink, 6.45, 'center')
    }
  for (const d of s.drones)
    if (!d.stun) {
      dot(c, d.x, d.z, 1.9, red)
      dot(c, d.x, d.z, 4, red + '8a', 0.6)
    }
  for (const post of s.stations) {
    const lit = !!(s.lit & (1 << post.id))
    box(c, post.x - 5, post.z - 5, 10, 10, stationPaint[post.id], 1)
    write(c, post.x, post.z, lit ? '✓' : 'ϟ', ink, 8, 'center')
  }
  c.save()
  c.translate(s.bus.x, s.bus.z)
  c.rotate(-s.bus.yaw)
  box(c, -3.3, -7, 6.6, 14, orange, 1.5)
  rect(c, -3, 3, 6, 2, ink)
  c.restore()
  const aim = assignment(s, p)
  trace(c, [p, aim], cream + '7a', 0.84)
  for (const r of s.runners) {
    const col = colors[r.id]
    if (s.drivers[r.id].ping) {
      const n = 1 - (s.drivers[r.id].ping % 1)
      dot(c, r.x, r.z, 7 + n * 9, col, 0.99)
    }
    chevron(c, r.x, r.z, Math.PI - r.bearing, 5, col)
    write(c, r.x, r.z - 7, 'P' + (r.id + 1) + (r.down ? '✚' : ''), r.down ? red : col, 7, 'center')
  }
  c.restore()
  const top = y - span * 0.445
  write(
    c,
    mid,
    top - 21,
    '⌖　' +
      (s.runners.length === 1
        ? l(lang, 'План улиц', 'Stadtplan', 'Street map')
        : l(lang, 'Маяк · помощь по касанию', 'Tippen für Funkhilfe', 'Tap to call or help')),
    cream,
    15,
    'center',
    width - 18
  )
  write(
    c,
    mid,
    y + span * 0.445 + 24,
    stationName.map((s, i) => 'ϟ ' + s[lang] + (i < 2 ? '  ' : '')).join(' · '),
    cream,
    13,
    'center',
    width - 17
  )
  const line = radioText(s, p, lang)
  write(
    c,
    mid,
    y + span * 0.445 + 51,
    line || l(lang, '☼ Янтарный круг даёт убежище', '☼ Goldener Ring gibt Schutz', '☼ Amber ring opens a safe zone'),
    amber,
    15,
    'center',
    width - 18
  )
}

// One secondary ribbon. A call displaces an optional lamp, never the
// primary action, a hazard or a revive prompt. The icon strip above
// remains stable for each player, even on a three-way split.
function radioStrip(c: C, s: Shift, p: Runner, w: number, lang: Lang, key: string, party: boolean) {
  const radio = radioText(s, p, lang, key)
  const signal = incoming(s, p)
  const response = receipt(s, p)
  const own = currentLamp(s, p)
  const other = s.net.lamps.find((q) => !q.on && s.groups[q.family].leader >= 0 && dist(q, p) < 26)
  const lamp = own || other
  const first = s.net.lamps.find(
    (q) => !q.on && s.groups[q.family].leader === -1 && !s.groups[q.family].saved && dist(s.groups[q.family], p) < 14
  )
  const m = l(lang, ' м', ' m', ' m')
  const ready = signal && (!response || response.kind === 'request')
  let text = radio
  let color = ready ? (p.energy < sendCost ? red : colors[signal.id]) : response?.kind === 'got' ? mint : amber
  let direction = ready ? signal : (undefined as Point | undefined)
  if (!text && !p.down && !p.voted) {
    if (lamp) {
      direction = lamp
      text =
        (own
          ? l(lang, 'Обход · щит', 'Umweg · Schild', 'Detour · shield')
          : l(lang, 'Свет для P', 'Licht für P', 'Light for P') + (1 + s.groups[lamp.family].leader)) +
        '  ' +
        Math.round(dist(lamp, p)) +
        m
    } else if (first && !party) {
      text = l(lang, '☼ Веди их в янтарный круг', '☼ Zum goldenen Ring führen', '☼ Lead them to the amber ring')
    } else if (litStreet(s, p)) {
      text = l(lang, '☼ Здесь безопасно', '☼ Sicherer Bereich', '☼ Safe zone')
    } else if (
      s.runners.length > 1 &&
      (s.groups[s.drivers[p.id].convoy]?.panic > 0.34 || p.energy < 23 || p.life < 50) &&
      !requesting(s, p)
    ) {
      text = key + '  ' + l(lang, 'Попросить щит', 'Schild anfragen', 'Request cover')
      color = colors[p.id]
    }
  }
  if (!text) return
  const h = 32
  const span = Math.min(w - 20, Math.max(145, text.length * 10.2 + (direction ? 57 : 29)))
  const x = w * 0.5 - span * 0.5,
    y = party ? 382 : 409
  box(c, x - 1, y - 1, span + 2, h + 2, color + 'b5', 6)
  box(c, x, y, span, h, '#120c26f4', 5)
  if (direction) chevron(c, x + 18, y + h * 0.5, bearing(p, direction), 9, color)
  write(
    c,
    w * 0.5 + (direction ? 13 : 0),
    y + 17,
    text,
    color,
    w < 380 ? 15 : 16,
    'center',
    span - (direction ? 40 : 18)
  )
  if (ready)
    rect(c, x + 4, y + h - 2, (span - 8) * clamp(1 - (s.tick - s.net.radios[signal.id].opened) / 360, 0, 1), 2, color)
}

function closing(c: C, s: Shift, w: number, lang: Lang) {
  const win = s.extracted,
    n = litCount(s),
    age = s.departure
  const speed = clamp(age / 25, 0, 1)
  const tint = win ? mint : red
  const seat = win
    ? l(lang, 'ЛИНИЯ 07  /  ПОСЛЕДНИЙ РЕЙС', 'LINIE 07  /  LETZTE FAHRT', 'LINE 07  /  LAST SERVICE')
    : l(lang, 'ЛИНИЯ 07  /  СВЯЗЬ ПОТЕРЯНА', 'LINIE 07  /  FUNK VERLOREN', 'LINE 07  /  SIGNAL LOST')
  c.save()
  c.globalAlpha = 0.6 + 0.4 * speed
  const bg = c.createLinearGradient(0, 0, 0, 540)
  bg.addColorStop(0, '#0e061cef')
  bg.addColorStop(0.24, '#0e061c00')
  bg.addColorStop(0.59, '#0e061c00')
  bg.addColorStop(0.92, '#0e061cf5')
  c.fillStyle = bg
  c.fillRect(0, 0, w, 540)
  rect(c, 0, 0, w, 52, '#0b081ace')
  rect(c, 0, 51, w * speed, 2, tint)
  write(c, w * 0.5, 27, seat, tint, 20, 'center', w - 27)
  const count = l(lang, 'В безопасности', 'In Sicherheit', 'Safe aboard') + '    ' + s.total + ' / 18'
  write(c, w * 0.5, 422, count, cream, 29, 'center', w - 42)
  const gap = Math.min(153, (w - 22) / 3)
  for (const q of s.net.lamps) {
    const x = w * 0.5 + (q.id - 1) * gap,
      on = q.on && age > 12 + q.id * 18
    const col = on ? amber : '#9984a0'
    lantern(c, x, 463, 11, !!on, col)
    write(c, x, 492, districtNames[q.id][lang], col, 15, 'center', gap - 10)
  }
  const tag =
    n === 3
      ? l(lang, 'Свет на всех трёх улицах', 'Alle drei Straßen leuchten', 'All three streets are lit')
      : l(lang, 'Свет на улицах', 'Straßen mit Licht', 'Streets lit') + '  ' + n + '/3'
  write(c, w * 0.5, 519, tag, amber, 15, 'center', w - 20)
  c.restore()
}
