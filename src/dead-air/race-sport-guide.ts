import type { Driver } from './races'
import { shoulder } from './race-tyres'

// A short extrapolation of the rear axle, in the same road coordinates
// as the gate markers. No steering input, gate choice or future physics.
type Axle = Pick<Driver, 'x' | 'vx' | 'slide'>
export const momentumX = (p: Axle) => Math.max(-shoulder, Math.min(shoulder, p.x + 5 * (p.vx + (p.slide ?? 0))))

export function pointer(c: CanvasRenderingContext2D, x: number, y: number, forecast: boolean) {
  const radius = forecast ? 3 : 4.2
  c.beginPath()
  if (forecast) {
    c.moveTo(x, y - radius)
    c.lineTo(x + radius, y)
    c.lineTo(x, y + radius)
    c.lineTo(x - radius, y)
  } else {
    c.moveTo(x, y)
    c.lineTo(x + radius, y + 6.6)
    c.lineTo(x - radius, y + 6.6)
  }
  c.closePath()
  c.strokeStyle = '#120b23'
  c.lineWidth = 1.6
  c.stroke()
  c.fillStyle = forecast ? '#ffd56f' : '#fffcee'
  c.fill()
}

export function approachNeedle(c: CanvasRenderingContext2D, p: Axle, px: (x: number) => number, y: number) {
  const current = px(p.x)
  const next = px(momentumX(p))
  if (Math.abs(next - current) > 2) {
    c.beginPath()
    c.strokeStyle = '#ffcc65'
    c.lineWidth = 1.7
    c.moveTo(current, y + 5)
    c.lineTo(next, y + 1)
    c.stroke()
  }
  pointer(c, next, y - 0.5, true)
  pointer(c, current, y + 2.35, false)
}
