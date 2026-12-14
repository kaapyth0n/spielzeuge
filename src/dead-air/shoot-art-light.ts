import { type Ctx } from './street-art'

// Bake static pieces into tiny pixel atlases. Every animation clock belongs
// to the game. A skipped draw cannot change a light cue or consume RNG.
export function plate(w: number, h: number, paint: (c: Ctx) => void) {
  const tile = document.createElement('canvas')
  tile.width = w
  tile.height = h
  const c = tile.getContext('2d')!
  c.imageSmoothingEnabled = false
  paint(c)
  return tile
}
export function line(c: Ctx, col: string, width: number, x: number, y: number, u: number, v: number) {
  const a = width === 1 ? 0.5 : 0
  c.beginPath()
  c.moveTo(Math.round(x) + a, Math.round(y) + a)
  c.lineTo(Math.round(u) + a, Math.round(v) + a)
  c.strokeStyle = col
  c.lineWidth = width
  c.stroke()
}
export function oval(c: Ctx, col: string, x: number, y: number, rx: number, ry: number) {
  c.fillStyle = col
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  c.fill()
}
export function glow(c: Ctx, x: number, y: number, rx: number, ry: number, col: string, power = 1) {
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.scale(rx, ry)
  c.globalAlpha *= Math.max(0, Math.min(1, power))
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, col + 'd0')
  g.addColorStop(0.24, col + '78')
  g.addColorStop(0.59, col + '27')
  g.addColorStop(1, col + '00')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
export function shade(c: Ctx, x: number, y: number, w: number, h: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  c.fillStyle = g
  c.fillRect(x, y, w, h)
}
export const flip = [-1, 1]
export const phase = (v: number, length: number) => v - length * Math.floor(v / length)
export function smooth(n: number) {
  const v = Math.max(0, Math.min(1, n))
  return v * v * (3 - 2 * v)
}
export const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
