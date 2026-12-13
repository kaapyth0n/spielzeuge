import { clamp, dist, mix } from './port'
import { release } from './quay-types'
import type { Tide } from './tide'
import { t } from './ui'

type C = CanvasRenderingContext2D
const ease = (n: number, a: number, b: number) => {
  const x = clamp((n - a) / (b - a), 0, 1)
  return x * x * (3 - 2 * x)
}
const tau = Math.PI * 2

// Draw the same claw, attached stack and falling sectors when WebGL is
// unavailable. Coordinates here are in metres, under the chart transform.
export function crane(c: C, game: Tide) {
  const { p, battle: b } = game
  if (dist(p, { x: -22, z: 0 }) > 58) return
  const arm = b.boss
  const service = arm.phase === 'rest'
  const a = service ? release.clear : arm.phase === 'down' ? arm.progress * release.clear : 0
  const ready = a >= release.service
  const lamp = ready ? '#65fedd' : '#ff4576'
  const engaged = arm.phase !== 'idle' && !service
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  function disk(x: number, z: number, r: number, color: string) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, z, r, 0, tau)
    c.fill()
  }
  function line(x: number, z: number, u: number, v: number, w: number, color: string) {
    c.strokeStyle = color
    c.lineWidth = w
    c.beginPath()
    c.moveTo(x, z)
    c.lineTo(u, v)
    c.stroke()
  }
  c.save()
  c.translate(-22, 0)
  c.lineCap = 'round'
  disk(0, 0, 4.4, '#0e5771')
  for (const side of [-1, 1]) {
    const reach = engaged && side === arm.side && arm.phase !== 'wake' && arm.phase !== 'wave'
    const extend = !reach
      ? 0
      : arm.phase === 'tell'
        ? arm.progress * 0.63
        : arm.phase === 'slam'
          ? 0.63 + 0.37 * arm.progress
          : 1 - ease(a, 0.52, 1.36)
    const x = mix(side * 4.5, arm.x + 22, extend),
      z = mix(4.5 + 0.62 * Math.sin(p.clock + side), arm.z, extend)
    const elbow = side * (6.38 + 0.96 * extend),
      joint = z * 0.36
    for (const [width, color] of [
      [1.63, '#18112d'],
      [1.21, '#704e83'],
      [0.46, '#ffb566'],
    ] as const) {
      line(2 * side, 0, elbow, joint, width, color)
      line(elbow, joint, x, z, width, color)
    }
    disk(elbow, joint, 1, '#291636')
    disk(elbow, joint, 0.48, lamp)
    disk(x, z, 1.39, '#221536')
    disk(x, z, 1.09, reach && arm.vulnerable ? '#ffe462' : '#a44f6f')
    disk(x, z, 0.67, '#261530')
    disk(x, z, 0.41, reach && arm.vulnerable ? '#fff' : lamp)
    line(2 * side, -2, 2 * side, 2, 2.4, '#261734')
    line(2 * side, -2, 2 * side, 2, 1.68, '#b36275')
    for (let i = 0; i < 5; i++) line(2 * side, -1.7 + i * 0.85, 2.5 * side, -1.7 + i * 0.85, 0.35, '#ffc585')
  }
  disk(0, 0, 2.69, '#1c142a')
  disk(0, 0, 2.3, lamp)
  disk(0, 0, 1.94, '#371d50')
  for (let i = 0; i < 7; i++) {
    const angle = (i * tau) / 7 + (reduced ? 0 : p.clock * (ready ? 0.67 : 0.15))
    line(0, 0, Math.sin(angle) * 1.58, Math.cos(angle) * 1.58, 0.44, ready ? '#459da4' : '#783565')
  }
  disk(0, 0, 0.62, '#fff6b8')
  for (let i = 0; i < 14; i++) {
    const angle = (i * tau) / 14
    const dt = (a - release.blast - 0.06 * (i % 3)) / (1.24 + (i % 5) * 0.084)
    if (dt >= 1.26) continue
    const radius = 2.98 + ((i % 4) + 3.1) * Math.pow(clamp(dt, 0, 1), 0.85)
    c.save()
    c.translate(Math.sin(angle) * radius, Math.cos(angle) * radius * 0.73)
    if (dt > 1) {
      c.globalAlpha = clamp(1 - (dt - 1) * 4, 0, 1)
      disk(0, 0, 0.73 + (dt - 1) * 6, '#a8feff')
      disk(0, 0, 0.5 + (dt - 1) * 6, '#178ead')
    } else {
      c.rotate(-angle + (reduced ? 0 : Math.max(0, dt * 6.4)))
      c.fillStyle = '#45172f'
      c.fillRect(-0.51, -0.66, 1.02, 1.32)
      c.fillStyle = a > release.crack ? '#fff597' : '#ee296e'
      c.fillRect(-0.36, -0.4, 0.72, 0.74)
    }
    c.restore()
  }
  const fire = a - release.blast
  if (fire > 0 && fire < 1.53) {
    c.globalAlpha = (reduced ? 0.46 : 1) * (1 - ease(fire, 0.38, 1.53))
    const r = 6.6 * ease(fire, -0.12, 0.52)
    for (let i = 0; i < 9; i++) {
      const angle = (i * tau) / 9
      disk(Math.sin(angle) * r * 0.58, Math.cos(angle) * r * 0.6, r * (0.36 + 0.13 * (i % 2)), '#fc542f')
    }
    disk(0, 0, r * 0.78, '#ffd168')
    disk(0, 0, r * 0.41, '#fff7dd')
    c.lineWidth = 0.2
    c.beginPath()
    c.strokeStyle = '#ffdc9e'
    c.arc(0, 0, fire * 11 + 2, 0, tau)
    c.stroke()
  }
  c.restore()
}

export function finishGlass(c: C, g: Tide, w: number, h: number) {
  const f = g.battle.outcome
  if (!f) return
  const pier = f.pack === 3
  const age = f.elapsed
  const over = f.kind === 'fail'
  const rest = f.duration - age
  const small = w < 640 || h < 420
  const band = clamp(h * 0.058, small ? 19 : 28, 58)
  c.save()
  c.fillStyle = '#080615'
  const letter = ease(age, 0, 0.28) * ease(rest, 0, 0.29) * band
  c.fillRect(0, 0, w, letter)
  c.fillRect(0, h - letter, w, letter)
  if (over) {
    // At rescue the avatar is moved from the encounter to the refuge.
    // Keep that discontinuity inside a fully opaque blackout.
    c.globalAlpha = ease(age, 0.54, release.rescue - 0.13) * (1 - ease(age, release.rescue + 0.09, f.duration))
    c.fillRect(0, 0, w, h)
  }
  const start = over ? 0.65 : pier ? release.water + 0.12 : 0.38
  c.globalAlpha = ease(age, start, start + 0.24) * ease(rest, 0.02, 0.28)
  if (c.globalAlpha > 0) {
    const label = over
      ? t('СИГНАЛ ПОТЕРЯН', 'SIGNAL VERLOREN', 'SIGNAL LOST')
      : pier
        ? t('ОБА МОСТА ОТКРЫТЫ', 'BEIDE BRÜCKEN FREI', 'BOTH BRIDGES OPEN')
        : t('ПЕРЕДАТЧИК ОТКЛЮЧЁН', 'SENDER ABGESCHALTET', 'TRANSMITTER OFFLINE')
    const score = pier ? '+720 XP   +410 ₡' : '+230 XP   +140 ₡'
    const size = small ? clamp(w / 33, 10, 14) : clamp(h * 0.021, 14, 20)
    const y = over ? h * 0.5 : h - band * 0.5
    c.fillStyle = over ? '#ff739b' : '#81ffdf'
    c.font = '900 ' + size + 'px monospace'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const text = over ? label : label + '    ' + score
    const width = Math.min(w - 32, c.measureText(text).width)
    c.fillText(text, w / 2, y, width)
    const len = Math.max(0, Math.min(w * 0.1, (w - width) * 0.5 - 16))
    for (const side of [-1, 1]) c.fillRect(w / 2 + side * (width * 0.5 + 9), y, side * len, 1)
  }
  c.restore()
}
