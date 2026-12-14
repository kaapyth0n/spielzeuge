import { arrived } from './port-reunion'
import { counts, dist } from './port'
import { accent, gangway, landing, passengers, response } from './port-passengers'
import type { Tide } from './tide'

const colors = ['#7dffde', '#ffd268', '#ff7846']
const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export const boardingZoom = (g: Tide) => 1 + 3.19 * accent(g, reduce)

// Full software mode uses exactly the same seats, steps, pulse clock and
// manifest as WebGL. The navigator stays zoomed out during boarding.
export function passengerMap(c: CanvasRenderingContext2D, g: Tide) {
  const { p } = g,
    state = passengers(g)
  const { door, members } = state
  function box(x: number, z: number, w: number, h: number, color: string) {
    c.fillStyle = color
    c.fillRect(x - w / 2, z - h / 2, w, h)
  }
  function dot(x: number, z: number, r: number, color: string) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, z, r, 0, Math.PI * 2)
    c.fill()
  }
  if (!p.below) {
    const deck = 35.28
    box(13, 36.5, 8.52, 2.77, '#160d31')
    box(13, 36.5, 8.34, 2.56, '#F58948')
    box(13, 36.5, 8.03, 2.21, '#37325d')
    for (let i = 0; i < 8; i++) {
      const x = 9.5 + i
      box(x, deck + 0.27, 0.83, 0.31, '#64548e')
      if (i !== 3 && i !== 4) box(x, 37.61, 0.82, 0.22, '#708dc7')
    }
    for (const d of [-1, 1]) {
      box(8.82, 36.5 + d * 0.826, 0.16, 0.37, '#fff6b8')
      box(17.16, 36.5 + d * 0.826, 0.16, 0.37, '#ff4967')
      box(13 + d * (0.318 + 0.641 * door), 37.845, 0.583, 0.199, '#abfbf8')
    }
    box(13, 37.69, 1.22, 0.19, '#462850')
    for (const [id, count] of counts.entries()) {
      if (landing(p, id) === 0) {
        for (let i = 0; i < count; i++) box(9.14 + id * 2.52 + i * 0.133, deck, 0.096, 0.18, colors[id])
      }
      if (landing(p, id) === 1) box([-32.39, -29.62, -35.13][id], -36.62, 2.31, 0.33, colors[id])
    }
    if (arrived(p)) {
      box(-76, 4, 8.93, 3.98, '#dec078')
      box(-76, 4, 8.73, 3.79, '#505580')
      box(-77.7, 3.57, 3.95, 2.34, '#235778')
      dot(-73.46, 4, 1.01, '#fc556d')
      dot(-73.46, 4, 0.34, '#ffbeb9')
      if (p.berth === 1) for (let i = 0; i < 12; i++) box(gangway, 5.9 + i * 0.19, 1.01, 0.167, '#decaaa')
    }
  }
  for (const m of state.shift.crew) {
    if (dist(m, p) > 46) continue
    c.save()
    c.translate(m.x, m.z)
    c.rotate(-m.yaw)
    const stride = !reduce && m.speed > 0.21 ? Math.sin(p.clock * 14 + m.index) * 0.15 : 0
    for (const s of [-1, 1]) box(s * 0.15, s * stride, 0.18, 0.31, '#140c2e')
    dot(0, 0, 0.39, '#130d2d')
    box(0, 0.09, 0.76, 0.32, m.index % 2 ? '#43648b' : '#90405f')
    box(-0.29, 0.09, 0.14, 0.29, colors[0])
    dot(0, 0, 0.223, m.index % 3 ? '#ebb28c' : '#a05d52')
    c.restore()
  }
  for (const m of members) {
    if ((p.below && m.group !== p.escort) || dist(m, p) > 46) continue
    c.save()
    c.translate(m.x, m.z)
    c.rotate(-m.yaw)
    const { attack, lift } = response(m.group, p.clock - m.signal)
    const color = colors[m.group]
    const size = m.seat ? 0.76 : 1
    c.scale(size, size)
    if (m.wave || attack) {
      c.strokeStyle = color
      c.lineWidth = 0.117
      c.beginPath()
      c.arc(0, 0, 0.71 + attack * 0.52 + m.wave * 0.33, 0, Math.PI * 2)
      c.stroke()
    }
    const stride = m.speed > 0.21 ? 0.168 * Math.sin(p.clock * 14 + m.index) : 0
    for (const s of [-1, 1]) box(s * 0.155, s * stride, 0.18, 0.34, '#140c2e')
    dot(0, 0, 0.411, '#130d2d')
    box(0, 0.093, 0.814, 0.351, m.index ? '#72a2b3' : color)
    dot(0, 0.098, 0.253, m.group === 1 ? '#e8996e' : '#ffe1c1')
    dot(0, -0.066, 0.274, m.index ? ['#a77b54', '#322850'][m.index - 1] : ['#37ab88', '#fab954', '#466786'][m.group])
    if (!m.index) {
      box(0, -0.072, 0.433, 0.076, color)
      dot(0.28, 0.413 + lift * 0.08, 0.148, color)
    }
    c.restore()
  }
}
