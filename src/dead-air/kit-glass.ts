import { dist, clearView, pt, type Point } from './port'
import type { Tide } from './tide'
import type { View } from './port-hud'
import { tether } from './kit-control'

type Ctx = CanvasRenderingContext2D
const turquoise = '#69ffee',
  rose = '#ff8ede',
  amber = '#ffce78',
  tau = 2 * Math.PI
const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const shift = (g: Tide) => (still ? 0 : g.p.clock)
const orbit = (q: Point, r: number, a: number) => pt(q.x + Math.sin(a) * r, q.z + Math.cos(a) * r)

export function kitMap(c: Ctx, g: Tide, style: 'hud' | 'city' | 'flat') {
  const k = g.kit,
    p = g.p
  if (!k.code || p.room) return
  const b = k.lure,
    t = shift(g)
  const marker = style === 'city' ? 2.8 : 1.75,
    stroke = style === 'flat' ? 0.23 : 0.36
  c.save()
  function ring(q: Point, r: number, ink: string, fraction = 1) {
    c.beginPath()
    c.arc(q.x, q.z, r, -Math.PI / 2, tau * fraction - Math.PI / 2)
    c.strokeStyle = ink
    c.lineWidth = stroke
    c.stroke()
  }
  if (k.phase || k.mirror) {
    const hue = k.phase ? rose : turquoise
    c.fillStyle = hue + '20'
    ring(p, tether, hue + 'a6')
    c.fill()
    ring(p, marker * 1.35, hue, k.fieldFraction)
    if (g.tail && k.linked(g)) ring(g.tail, marker, hue)
  }
  if (b) {
    c.save()
    c.setLineDash([0.8, 0.7])
    c.lineDashOffset = -4 * t
    for (const d of g.guards) {
      if (!(b.visitors & (1 << d.id))) continue
      c.beginPath()
      c.moveTo(d.x, d.z)
      c.lineTo(b.x, b.z)
      c.strokeStyle = rose + 'cc'
      c.lineWidth = stroke * 0.7
      c.stroke()
    }
    c.restore()
    ring(b, marker + 1.6, rose + 'ac', b.left / 5.5)
    c.translate(b.x, b.z)
    c.rotate(t * 0.75)
    c.fillStyle = rose + '99'
    c.strokeStyle = rose
    c.lineWidth = stroke
    c.fillRect(-marker, -marker, marker * 2, marker * 2)
    c.strokeRect(-marker, -marker, marker * 2, marker * 2)
  }
  c.restore()
  if (k.tow) {
    c.save()
    c.beginPath()
    c.moveTo(p.x, p.z)
    for (let i = p.van.length - 1; i >= 0; i--) c.lineTo(p.van[i].x, p.van[i].z)
    c.setLineDash([0.63, 0.37])
    c.lineDashOffset = t * 3
    c.strokeStyle = amber
    c.lineWidth = stroke
    c.stroke()
    c.restore()
  }
}

export function kitGlass(c: Ctx, g: Tide, view: NonNullable<View>, width: number, height: number) {
  const k = g.kit,
    p = g.p
  if (!k.code || p.room || p.radio.on || !(k.mirror || k.phase || k.lure || k.coast || k.launch || k.tow)) return
  const t = shift(g)
  c.save()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const project = (q: Point, y: number, move: boolean) => {
    const point = view.project(q, y)
    if (!point) return false
    if (move) c.moveTo(point.x * width, point.y * height)
    else c.lineTo(point.x * width, point.y * height)
    return true
  }
  function finish(ink: string, w: number) {
    c.strokeStyle = ink
    c.lineWidth = w
    c.stroke()
  }
  function arc(q: Point, r: number, y: number, from: number, angle: number, hue: string, w: number) {
    c.beginPath()
    let last = false
    const n = Math.max(2, Math.ceil(Math.abs(angle) * 6))
    for (let j = 0; j <= n; j++) last = project(orbit(q, r, from + (angle * j) / n), y, !last)
    finish(hue, w)
  }
  // Project rings in world units. The same six metres are used for hazard
  // checks, so a separated group can visibly drop out of the field.
  if (k.mirror || k.phase) {
    const hue = k.phase ? rose : turquoise
    const centers: Point[] = [p]
    const group = g.tail && g.p.escort >= 0
    if (group && k.linked(g) && clearView(p, g.tail, p.below)) centers.push(g.tail)
    if (group) {
      c.setLineDash([5, 12])
      arc(p, tether, 0.085, 0, tau, hue + '88', 1.25)
      c.setLineDash([])
    }
    for (const q of centers) {
      const offset = q === p ? g.leap.y : 0
      const r = q === p && p.ride ? 1.26 : 0.78
      arc(q, r, offset + 0.08, 0, tau, hue + '4a', 6)
      arc(q, r, offset + 0.08, 0, tau, hue + 'da', 1.2)
      const fraction = k.fieldFraction
      arc(q, r + 0.07, offset + 0.09, t * 0.6, fraction * tau, hue, 2.4)
      // Thin moving facets leave the silhouette and hand animations visible.
      for (let j = 0; j < 6; j++) {
        const a = t * (k.phase ? 1.12 : 0.45) + (j * tau) / 6
        const base = offset + 0.29 + (j % 3) * 0.125
        const top = offset + 1.45 + Math.sin(a * 2) * 0.14
        c.beginPath()
        let visible = project(orbit(q, r - 0.05, a), base, true)
        visible = project(orbit(q, r + 0.03, a), base + 0.14, !visible)
        visible = project(orbit(q, r + 0.03, a), top - 0.11, !visible)
        project(orbit(q, r - 0.05, a), top, !visible)
        finish(hue + '6e', 1)
        arc(q, r + 0.03, base + 0.14, a, 0.38, hue + '9d', 1.25)
        arc(q, r + 0.03, top - 0.11, a, 0.15, hue + '96', 1.25)
      }
    }
  }
  if (k.tow && g.tail && clearView(p, g.tail, p.below)) {
    c.beginPath()
    let last = project(p, 0.64, true)
    for (let i = p.van.length - 1; i >= 0; i--) {
      last = project(p.van[i], 0.58 - 0.18 * Math.sin((Math.PI * i) / p.van.length), !last)
    }
    finish(amber + '7a', 4)
    c.setLineDash([8, 10])
    c.lineDashOffset = 28 * t
    finish(amber, 1.9)
    c.setLineDash([])
  }
  if (k.coast || k.launch) {
    const color = k.launch ? turquoise : amber
    for (const s of [-1, 1]) {
      const q = orbit(p, 0.18 * s, p.yaw + Math.PI / 2)
      c.beginPath()
      let last = false
      for (let j = 0; j < 8; j++) {
        const d = 0.84 + j * 0.29
        const lag = k.coast ? j * 0.05 * Math.sign(g.lean) : 0
        last = project(orbit(q, -d, p.yaw + lag), 0.08, !last)
      }
      finish(color + '5b', 5)
      finish(color, 1.3)
    }
  }
  const b = k.lure
  if (b && clearView(b, p, false)) {
    const near = dist(p, b) < 1.2
    const r = near ? 0.92 : 0.54
    arc(b, r, 0.12, 0, tau, rose + '94', 7)
    arc(b, r, 0.12, t * 0.47, (tau * b.left) / 5.5, rose, 2.4)
    c.setLineDash([5, 6])
    arc(b, r + 0.22, 0.15, t * 0.5, tau, rose + 'c9', 1.2)
    c.setLineDash([])
    for (let n = 0; n < 3; n++) {
      const a = t * 0.95 + (n * tau) / 3,
        y = 0.25 + 0.45 * n
      arc(b, r, y, a, 0.9, rose + 'ae', 1.8)
      arc(b, r, y, a + Math.PI, 0.9, rose + 'ae', 1.8)
    }
    if (!near) {
      // A broken diamond suspended over a column of horizontal scan lines.
      const level = 1.48 + Math.sin(t * 5) * 0.09
      for (let i = 0; i < 8; i++) {
        c.beginPath()
        const len = 0.21 + 0.08 * Math.sin(i + t * 2)
        if (project(orbit(b, -len, Math.PI / 2 - p.bearing), 0.2 + i * 0.11, true)) {
          project(orbit(b, len, Math.PI / 2 - p.bearing), 0.2 + i * 0.11, false)
          finish(rose + '92', 2)
        }
      }
      for (const s of [-1, 1]) {
        c.beginPath()
        if (!project(b, level - 0.37, true)) continue
        if (!project(orbit(b, 0.29 * s, Math.PI / 2 - p.bearing), level, false)) continue
        project(b, level + 0.37, false)
        finish(rose + '7a', 6)
        finish('#ffdbf4', 1.8)
      }
      arc(b, 0.08, level, 0, tau, rose, 3.8)
    }
  }
  c.restore()
}
