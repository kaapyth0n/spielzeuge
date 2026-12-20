import { airOptions, approach, canMount } from './dock-run'
import { D, L, R, U } from './engine'
import { halo, line, panel, poly, type Ctx } from './race-art'
import type { Driver, Race } from './races'

const cyan = '#66fff4',
  night = '#0b0a22',
  gold = '#ffdc77',
  coral = '#ff665e'
const wheel = 127
// All cues share the gate's camera transform, including split views. Keep
// the speed ribbon and the upper half of the rider free for other feedback.
export function dockGuide(c: Ctx, race: Race, p: Driver, road: number, speed: number, h: number) {
  if (p.arrived !== undefined || p.branch!.lane >= 0) return
  const large = h === 360
  const y = road + (large ? 11 : 6)
  const gate = race.gates.find((g) => g.s > p.s && g.type !== 'pad')
  const inRange = gate && gate.s - p.s < 165
  const drone = gate?.type === 'drone'
  const info = inRange ? approach(race, p, gate) : undefined
  const x = (ahead: number) => wheel + ((info?.gap ?? 0) - ahead) * speed
  const button = (cx: number, cy: number, key: string, color: string, size = large ? 16 : 13) => {
    const w = Math.floor(size * 0.67)
    const lit = color !== '#77647c'
    poly(
      c,
      night,
      cx - w,
      cy - w + 2,
      cx + w - 3,
      cy - w + 2,
      cx + w,
      cy - w + 5,
      cx + w,
      cy + w - 1,
      cx - w + 3,
      cy + w - 1,
      cx - w,
      cy + w - 4
    )
    if (lit) panel(c, cx - w + 1, cy - w + 3, 2 * w - 2, w * 2 - 5, color)
    else panel(c, cx - w + 3, cy + w - 2, 2 * w - 6, 2, color)
    c.fillStyle = lit ? night : color
    c.font = 'bold ' + size + 'px "IBM Plex Mono",monospace'
    c.fillText(key, cx, cy)
    if (lit && '←↑→↓'.includes(key)) {
      const a = w * 0.55
      c.save()
      c.translate(cx, cy)
      c.rotate([Math.PI, -Math.PI / 2, 0, Math.PI / 2]['←↑→↓'.indexOf(key)])
      line(c, night, 2.1, -a, 0, a, 0)
      line(c, night, 2.1, 0, -a, a, 0, 0, a)
      c.restore()
    }
  }
  c.save()
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  if (info && !p.jump) {
    const height = large ? 10 : 5
    const band = (from: number, to: number, color: string, size: number) => {
      if (to <= from) return
      const left = x(to),
        right = x(from)
      poly(c, color, left - 4, y + size / 2, right - 4, y + size / 2, right + 4, y - size / 2, left + 4, y - size / 2)
    }
    const from = drone ? 0 : info.mount ? info.sweet : info.start,
      to = drone ? 22 : info.mount ? info.railStart : info.end
    const active = drone ? info.gap < to : info.press
    const accent = drone ? '#ff9a70' : info.mount ? gold : cyan
    if (to > from && x(from) > wheel - 4) {
      band(from, to, night, height + 5)
      band(from, to, accent + '99', height)
      const spot = drone ? 0 : info.sweet,
        end = drone ? to : Math.min(to, info.last)
      band(spot, end, accent, height)
      band(spot, end, '#ffffef', 1.8)
      if (!drone && info.dive > from) band(from, Math.min(info.dive, to), coral, 3)
      const n = drone ? 1 : -1
      for (let dx = x(to) + 13; dx < x(from) - 6; dx += 19)
        line(c, night, 2, dx - 4, y - 2 * n, dx, y + 2 * n, dx + 4, y - 2 * n)
      const cx = (x(to) + x(from)) / 2
      if (active) halo(c, wheel, y, large ? 23 : 13, accent + 'aa')
      button(cx, y, drone ? '↓' : 'B', active ? '#fffdeb' : accent)
      if (drone && race.dock && !p.lock && p.charge > 14 && p.heat < 74)
        button(cx + 21, y, 'A', p.boost ? cyan : gold, 13)
    }
    const dy = y + (large ? 14 : 10)
    poly(c, night, wheel - 9, dy + 2, wheel, dy - 9, wheel + 9, dy + 2)
    poly(c, active ? accent : '#fffde3', wheel - 6, dy, wheel, dy - 6, wheel + 6, dy)
  }
  if (p.jump) {
    const fastFall = !!(p.key & D)
    const risk = p.flip > (fastFall ? Math.ceil(p.jump / 3) : p.jump)
    const fit = airOptions(race, p)
    const size = large ? 21 : 16
    const mid = road + (large ? 12 : 9)
    const hook = race.branches!.find((q) => q.s > p.s && q.s - p.s < 51)
    const rail = hook && !p.flip && canMount(race, p, hook)
    if (rail || (!p.stunt && p.jump > 13 && !fastFall)) {
      for (const [i, key] of [L, U, R].entries()) {
        button(
          wheel + (i - 1) * (size + 8),
          mid,
          '←↑→'[i],
          key === R && rail ? gold : fit & key ? cyan : '#77647c',
          size
        )
      }
    } else if (p.flip > 0) {
      const color = risk ? coral : cyan
      panel(c, wheel - 27, mid - 4, 54, 8, night)
      panel(c, wheel - 24, mid - 2, 48 * (1 - p.flip / p.branch!.duration), 4, color)
      if (risk) button(wheel, mid, '!', coral, size)
    }
    if (drone && info && !risk && info.gap < p.jump * p.v && Math.ceil(p.jump / 3) >= p.flip) {
      button(wheel + 52, mid, '↓', gold, size)
    }
  }
  c.restore()
}
