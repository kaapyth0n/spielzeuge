import { invite, last, gift, approachTime, voice } from './ring-offer'
import type { Lang } from './engine'
import { label } from './ring-panel'
import type { Fighter } from './street-fight'
import {
  blue,
  box,
  cassette,
  clamp,
  dark,
  gold,
  path,
  rose,
  text,
  white,
  words,
  type Ctx,
  type Painter,
} from './street-art'
import { trim } from './street-sprites'
import { ease, type Ending } from './ring-impact'

const pi = Math.PI
const lerp = (a: number, b: number, x: number) => a + (b - a) * x
const noise = (i: number) => Math.sin(i * 931.48) * 0.5 + 0.5

// Use the same contacts in both renderers. Only the rest of the wave is
// allowed to move during an individual knockout in a three-player fight.
export function response(field: Fighter[], end: Ending | undefined, transition: number) {
  let intensity = 0
  for (const f of field)
    if (!f.hp && f.fall) {
      const t = f.death - f.fall.duration
      const force = f.id === 5 || end?.target === f ? 1 : 0.55
      intensity = Math.max(intensity, force * ease(-3, 4, t) * (1 - ease(6, 25, t)))
    }
  if (end) {
    const t = end.length - transition
    intensity = Math.max(intensity, ease(18, 30, t) * (1 - ease(38, 70, t)) * (0.85 + 0.15 * Math.sin(0.28 * t)))
  }
  return intensity
}

// Pan towards both performers, keeping their feet inside the frame. The
// overlay and corners remain at the native scale. No jump cut at the bell.
export function finishShot(c: Ctx, end: Ending, winner: Fighter | undefined, remaining: number, reduced: boolean) {
  const target = end.target
  if (reduced || !target || end.timed) return { zoom: 1, dx: 0, dy: 0, focus: 0 }
  const age = end.length - remaining
  const centre = winner ? lerp(target.x, winner.x, 0.46 + ease(20, 54, age) * 0.18) : target.x
  const next = end.kind === 'advance'
  const inOut = ease(-2, next ? 12 : 19, age) * (1 - ease(next ? 21 : 53, next ? 40 : end.length, age))
  const width = winner ? Math.abs(winner.x - target.x) : 0
  // Leave enough headroom even if the winner is on the far side of the lane.
  const ceiling = winner ? winner.y - (winner.id === 5 ? 128 : end.kind === 'round' ? 181 : 104) : 180
  const maximum = clamp((ceiling - 85) / (329 - ceiling), 0.075, 0.44)
  const power = Math.min(maximum, next ? 0.117 : target.id === 5 ? 0.42 : end.kind === 'round' ? 0.245 : 0.32)
  const offer = end.offer
  const settle = offer ? ease(14, 53, age) : 0
  const close = offer?.helper ? ease(offer.start + 6, offer.start + approachTime + 22, age) : 0
  const zoom = lerp(1 + power * inOut * (1 - ease(230, 366, width)), 1.24 + 0.64 * close, settle)
  const pair = offer?.helper ? (offer.warden.x + offer.helper.x) * 0.5 : 0
  const centreX = offer ? lerp(centre, lerp(offer.warden.x, pair, close), settle) : centre
  const dx = -clamp(centreX * zoom - 320, 0, 640 * (zoom - 1))
  const dy = lerp(329 * (1 - zoom), clamp(217 - ((offer?.warden.y ?? 290) - 27) * zoom, 360 * (1 - zoom), 0), close)
  const focus = next ? 0 : ease(7, 33, age) * (1 - ease(end.length - 15, end.length, age))
  c.translate(dx, dy)
  c.scale(zoom, zoom)
  return { zoom, dx, dy, focus }
}

// If the optional sheet is unavailable, hinge the basic hurt frame at
// the belt, with the boots arriving later than the shoulders.
export function spriteFall(c: Ctx, art: Painter, f: Fighter, unit: number) {
  const size = unit * (f.id === 5 ? 1.23 : 1)
  const d = f.fall
  const t = f.death / (d?.duration ?? 19)
  const lift = ease(0.03, 0.93, t) * (1 - ease(2, 38, f.stand))
  const tumble = d?.kind === 'throw'
  const over = tumble ? ease(0.1, 1, t) * 2 * pi : 0
  const knee = (d?.kind === 'sweep' ? ease(0, 0.66, t) : ease(0.34, 1, t)) * (1 - ease(9, 39, f.stand))
  const bounce = Math.sin(pi * clamp((f.death - (d?.duration ?? 19)) / 10, 0, 1))
  c.save()
  c.translate(f.x, f.y)
  c.scale(f.dir * size, size)
  c.fillStyle = '#070318a8'
  c.beginPath()
  c.ellipse(0, 0, 32 + 19 * lift, 6 + lift, 0, 0, pi * 2)
  c.fill()
  c.translate(0, -f.z / size - 39 + 26 * lift)
  c.rotate(over)
  function half(angle: number, torso: boolean) {
    c.save()
    c.rotate(angle)
    c.scale(1 - 0.17 * lift - (torso ? 0 : 0.22 * knee), 1)
    c.beginPath()
    c.rect(-76, torso ? -82 : -3, 168, torso ? 85 : 55)
    c.clip()
    art.sprite(c, f.id, 'hurt', 0, 0, 39, 1, 1)
    c.restore()
  }
  half(-1.5 * knee - 0.12 * bounce, false)
  half(-1.255 * lift + 0.085 * bounce, true)
  c.restore()
}

function halo(c: Ctx, x: number, y: number, r: number, col: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, col + 'a0')
  g.addColorStop(0.28, col + '3d')
  g.addColorStop(1, col + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

// A crescent of displaced water, a second smaller ripple and individual
// droplets taking independent ballistic paths across the wet pavement.
function landing(c: Ctx, f: Fighter, age: number, unit: number, reduced: boolean) {
  if (age < 0 || age > 25) return
  const cool = f.id === 5 ? gold : blue
  c.save()
  c.translate(f.x, f.y)
  c.scale(unit * (f.id === 5 ? 1.23 : 1), unit)
  c.globalAlpha = (1 - ease(5, 25, age)) * (reduced ? 0.31 : 1)
  for (const delay of [0, 5]) {
    if (age < delay) continue
    const t = age - delay
    c.beginPath()
    c.ellipse(0, 0, reduced ? 51 : 29 + 48 * (1 - (1 - t / 26) ** 2), 3 + t * 0.47, 0, 0, 2 * pi)
    c.strokeStyle = delay ? cool + '9c' : white + 'aa'
    c.lineWidth = delay ? 0.7 : 1.55
    c.stroke()
  }
  if (!reduced) {
    for (let i = 0; i < 34; i++) {
      const side = i % 2 ? 1 : -1
      const t = age - (i % 5)
      const v = 1.5 + noise(i + 31) * 3.1
      const distance = 2 * noise(i + 18) + 0.6
      const h = t * (v - 0.22 * t)
      if (t < 0 || h < 0) continue
      const x = side * (11 + 37 * noise(i + 62) + distance * t)
      const y = 4 * noise(i + 9) - h
      const w = 2.2 * (1 - t / 26)
      path(
        c,
        i % 3 ? '#d2f3ffdc' : cool,
        x,
        y - w,
        x + side * distance,
        y + (0.44 * t - v) * 1.6,
        x,
        y + w,
        x - side * 4,
        y
      )
    }
  }
  c.restore()
}

// Golden enamel, violet steel and traces torn off the Warden's field
// generator. Plates bounce once and continue to slide under their own weight.
function fragments(c: Ctx, x: number, y: number, deck: number, age: number, dir: number, major: boolean) {
  if (age < 0 || age > 54) return
  c.save()
  c.translate(x, y)
  c.scale(dir, 1)
  c.globalAlpha = 1 - ease(32, 54, age)
  const ground = deck - y
  for (let i = 0; i < (major ? 16 : 6); i++) {
    const t = age - (i % 4)
    if (t < 0) continue
    const sign = i % 2 ? 1 : -1
    const speed = (0.8 + noise(i + 26) * 3.7) * sign
    const v = noise(i + 1) * 6.8
    const floor = ground + noise(i + 17) * 13 - 5
    const hit = (v + Math.sqrt(v * v + 1.04 * floor)) / 0.52
    const spill = t - hit
    const px = speed * (Math.min(t, hit) + Math.max(0, spill) * 0.36)
    const py = t < hit ? t * (0.26 * t - v) : floor + Math.min(0, spill * (0.23 * spill - 0.31 * (0.52 * hit - v)))
    c.save()
    c.translate(px, py)
    const hue = i % 3 ? gold : blue
    const k = (i % 4 ? 0.42 : 0.84) * (major ? 1 : 0.8)
    c.rotate(sign * (0.44 * noise(38 + i) + 0.22 * t) * (1 - ease(0, 15, spill)))
    c.scale(k * (0.87 + 0.28 * Math.sin(i + t * 0.42)), k)
    path(c, '#100d2b', -10, -3, -5, -6, 9, -4, 4, 6, -6, 4)
    path(c, '#674367', -8, -2, -4, -5, 7, -4, 2, 1, -7, 3)
    path(c, hue, -4, -5, 7, -4, 4, -2, -6, -3)
    box(c, white, -4, 0, 4, 1)
    c.restore()
  }
  c.restore()
}

function crack(c: Ctx, x: number, y: number, age: number, direction: number, unit: number, col: string) {
  if (age < 0 || age > 12) return
  c.save()
  c.translate(x, y)
  c.scale(direction * unit, unit)
  c.globalAlpha = 1 - ease(1, 12, age)
  halo(c, 0, 0, 47, col)
  for (let i = 0; i < 11; i++) {
    const t = i * 0.61 + 0.1
    const v = noise(i + 41)
    const size = 0.6 + v * 1.65
    const r = 18 + 26 * v + age * 2.7
    c.save()
    c.rotate(t)
    path(c, i % 3 ? col : white, 7 + age * 2, 0, 16 + age * 3, -size, r, 0, 23 + age * 3, size * 0.48)
    c.restore()
  }
  path(c, white, -35 + age, 5, 0, -3, 58 + age * 3, -8, -4, 3)
  c.restore()
}

// A tapering, hand-inked pressure arc traces the release over the
// shoulder. Leave the bodies unobscured inside the arc.
function throwTrace(c: Ctx, f: Fighter, offset: number, unit: number) {
  const d = f.fall!
  const t = f.death / d.duration
  if (t < 0.05 || t > 1.09) return
  const head = clamp((t - 0.05) * 1.13, 0, 1)
  const tail = clamp((t - 0.34) * 1.37, 0, 1)
  const color = trim[d.accent]
  c.save()
  c.translate(d.pivot - offset, d.y)
  c.scale(d.direction * unit, unit)
  c.globalAlpha = ease(0.03, 0.34, t) * (1 - ease(0.81, 1.08, t))
  function arc(begin: number, end: number, thickness: number, shift: number, shade: string) {
    if (end <= begin) return
    c.fillStyle = shade
    c.beginPath()
    for (let i = 0; i < 50; i++) {
      const u = (i < 25 ? i : 49 - i) / 24
      const k = begin + u * (end - begin)
      const angle = k * 3.35 - 0.046
      const width = shift + (i < 25 ? 1 : -1) * thickness * Math.sin(u * pi) * (0.38 + u * 0.88)
      const x = (72 + width) * Math.cos(angle)
      const y = -52 - (78 + width) * Math.sin(angle)
      if (!i) c.moveTo(x, y)
      else c.lineTo(x, y)
    }
    c.fill()
  }
  arc(tail, head, 6.1, 0, color + '38')
  arc(tail, head - 0.016, 1.71, 2, color)
  arc(tail + 0.054, head, 1.16, 4.2, white)
  arc(tail + 0.029, head - 0.073, 0.69, 9.6, color)
  arc(tail + 0.132, head - 0.122, 0.77, -5.7, white)
  c.restore()
}

export function inkImpact(c: Ctx, f: Fighter, t: number, offset: number, unit: number, reduced: boolean) {
  const breach = f.breach
  if (breach && !reduced && t - breach.tick < 55) {
    fragments(c, breach.x - offset, breach.y - 79, breach.y, t - breach.tick, breach.dir, true)
    crack(c, breach.x - offset, breach.y - 79, t - breach.tick, breach.dir, 1, blue)
  }
  const impact = f.fall
  if (f.hp || !impact) return
  const t0 = f.death
  const ground = t0 - impact.duration
  const x = impact.x - offset
  const y = impact.y - impact.z - impact.height
  const thrown = impact.kind === 'throw'
  if (!reduced) {
    if (!thrown)
      crack(c, x - impact.direction * 6 * unit, y, t0, impact.direction, unit, f.ai && f.id >= 3 ? gold : trim[f.id])
    else {
      throwTrace(c, f, offset, unit)
      crack(c, f.x, f.y - 14 * unit, ground, -impact.direction, unit * 0.85, gold)
    }
    if (f.id >= 4)
      fragments(
        c,
        thrown ? f.x : x,
        thrown ? f.y - 29 : impact.y - impact.z - 69,
        impact.y,
        thrown ? ground : t0,
        impact.direction,
        f.id === 5
      )
  }
  landing(c, f, ground, unit, reduced)
  if (f.id === 5 && ground >= 3 && ground < 57) relay(c, f.x, f.y - 26, ground - 3, impact.direction, reduced)
}

function headline(c: Ctx, title: string, detail: string, y: number, color: string, p: number, reduced: boolean) {
  if (p <= 0) return
  const w = Math.min(161, Math.max(73, title.length * 14, detail.length * 5.2))
  c.save()
  c.translate(320, y)
  if (!reduced) c.scale(0.77 + 0.23 * p, 1.1 - 0.1 * p)
  c.globalAlpha = p
  c.transform(1, 0, -0.17, 1, 0, 0)
  path(c, '#100820e6', -w, -22, w, -22, w + 32, -9, w - 18, 19, -w + 1, 19, -w - 14, -12)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, side)
    path(c, color, -w - 86, 17, -w + 7, 10, -w + 25, 17, -w - 42, 20)
    path(c, white, -w - 37, 20, w + 13, 17, w + 63, 19, -w + 16, 21)
    for (let i = 0; i < 4; i++) box(c, color, w + 15 + i * 6, -16, 3, 7)
    c.restore()
  }
  const line = c.createLinearGradient(0, -18, 0, 14)
  line.addColorStop(0, white)
  line.addColorStop(0.49, '#ffffff')
  line.addColorStop(0.5, color)
  line.addColorStop(1, white)
  c.font = '37px "Russo One", sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(title, -1, 4, 2 * w - 5)
  c.fillStyle = line
  c.fillText(title, 0, 1, 2 * w - 5)
  const cap = detail.length * 4.3 + 13
  box(c, dark, -cap, 21, cap * 2, 19)
  c.transform(1, 0, 0.17, 1, 0, 0)
  text(c, detail, -5, 31, color, 14)
  c.restore()
}

export function finalCall(
  c: Ctx,
  end: Ending,
  winner: Fighter | undefined,
  remain: number,
  lang: Lang,
  stage: string,
  reduced: boolean,
  shot: ReturnType<typeof finishShot>
) {
  const age = end.length - remain
  if (!reduced) {
    const g = c.createLinearGradient(0, 0, 0, 144)
    g.addColorStop(0, '#090527cc')
    g.addColorStop(1, '#08042300')
    c.save()
    c.globalAlpha = ease(0, 12, age) * (1 - ease(end.length - 12, end.length, age))
    c.fillStyle = g
    c.fillRect(0, 0, 640, 144)
    if (end.kind !== 'advance') {
      const trim = ease(0, 18, age)
      box(c, dark, 0, 0, 640, 7 * trim)
      box(c, dark, 0, 360 - 7 * trim, 640, 7 * trim)
    }
    c.restore()
  }
  const cut = end.target?.fall?.duration ?? 5
  const p = ease(cut + 1, cut + 10, age)
  const winnerName = winner ? label(winner, lang) : ''
  const time = words(lang, 'ВРЕМЯ ВЫШЛО', 'ZEIT ABGELAUFEN', 'TIME UP')
  const ko = words(lang, 'НОКАУТ', 'K. O.', 'K.O.')
  if (end.kind === 'advance') {
    headline(c, words(lang, 'ВПЕРЁД', 'WEITER', 'GO') + ' ➜', stage, 56, blue, p * (1 - ease(70, 101, age)), reduced)
  } else if (end.kind === 'tape') {
    const offer = end.offer,
      f = offer?.warden ?? end.target
    const helper = offer?.helper
    const take = helper && offer ? offer.start + approachTime + gift : last + 10
    const arc = ease(take, take + 35, age)
    if (age < take) {
      const inView = offer && !helper && age >= invite && age <= last
      const strength = offer?.pressure || 0
      const fade = helper ? 1 - ease(0, 40, age - (offer?.start ?? 0)) : 1 - ease(last - 7, last, age)
      const title = words(lang, 'РЕЛЕ РАЗБИТО', 'RELAIS ZERSTÖRT', 'RELAY DOWN')
      const detail = helper
        ? label(helper, lang) + '   /   89.9'
        : words(lang, 'СМОТРИТЕЛЬ', 'DER WÄCHTER', 'THE WARDEN')
      headline(c, title, detail, 46, blue, p * fade, reduced)
      if (inView) {
        const x = 201,
          y = 109
        box(c, '#090927e3', 178, 89, 284, 40)
        box(c, blue, 178, 89, (284 * (last - age)) / (last - invite), 2)
        c.lineWidth = 3
        c.strokeStyle = gold
        c.beginPath()
        c.arc(x, y, 14, -pi / 2, -pi / 2 + 2 * pi * strength)
        c.stroke()
        text(c, 'B', x, y, gold, 16)
        text(
          c,
          words(lang, 'ДЕРЖИ · ПРОТЯНУТЬ РУКУ', 'HALTEN · HAND REICHEN', 'HOLD · OFFER A HAND'),
          335,
          y,
          white,
          15
        )
      }
    } else {
      const px = helper ? ((f?.x ?? 320) + helper.x) * 0.5 : f?.x ?? 320
      const x = lerp(px * shot.zoom + shot.dx, 93, arc)
      const y = lerp(((f?.y ?? 230) - 30) * shot.zoom + shot.dy, 51, arc) - 32 * Math.sin(arc * pi)
      if (!helper) {
        c.save()
        c.translate(reduced ? 93 : x, reduced ? 51 : y)
        c.scale(1 + 1.2 * arc, 1 + 1.2 * arc)
        if (!reduced) c.rotate((arc - 1) * pi * 2)
        halo(c, 0, 0, 24, gold)
        cassette(c, 0, 0)
        c.restore()
      }
      headline(
        c,
        words(lang, 'КАССЕТА ВАША', 'KASSETTE GEBORGEN', 'TAPE RECOVERED'),
        voice(lang),
        48,
        gold,
        ease(0, 11, age - take),
        reduced
      )
    }
  } else if (end.kind === 'round' && winner) {
    const name = words(lang, 'ПОБЕДА ' + winnerName, winnerName + ' GEWINNT', winnerName + ' WINS')
    headline(c, end.timed ? time : ko, name, 46, trim[winner.id], p, reduced)
  } else {
    const title = end.kind === 'draw' ? words(lang, 'НИЧЬЯ', 'REMIS', 'DRAW') : end.timed ? time : ko
    headline(c, title, stage, 48, rose, p, reduced)
  }
}

// Two timed charges under the porcelain shoulder plates. The body stays on the quay.
function relay(c: Ctx, x: number, y: number, t: number, dir: number, reduced: boolean) {
  c.save()
  c.translate(x, y)
  c.globalAlpha = 1 - ease(16, 54, t)
  if (reduced) {
    halo(c, 0, 0, 37, blue)
    c.restore()
    return
  }
  for (let burst = 0; burst < 3; burst++) {
    const a = t - [0, 6, 15][burst]
    if (a < 0 || a >= 30) continue
    c.save()
    c.translate([0, 24, -28][burst] * dir, [0, -17, -4][burst])
    const r = (1 - (1 - a / 30) ** 3) * (burst ? 60 : 102),
      shade = burst === 1 ? gold : blue
    c.globalAlpha *= 1 - ease(4, 29, a)
    c.globalCompositeOperation = 'lighter'
    halo(c, 0, 0, 12 + r, shade)
    c.lineWidth = 3 * (1 - a / 30)
    c.strokeStyle = shade
    c.beginPath()
    c.ellipse(0, 12, r, Math.max(1, r * 0.19), 0, 0, pi * 2)
    c.stroke()
    for (let i = 0; i < 18; i++) {
      const phi = i * 0.35 + burst * 1.7
      const k = r * (0.37 + noise(i) * 1.02)
      const bx = Math.cos(phi) * k,
        by = Math.sin(phi) * k * (Math.sin(phi) > 0 ? 0.24 : 0.95) - a * 1.08
      const u = ease(0, 16, a)
      path(c, i % 3 ? shade : white, bx, by, bx * u - 2, by * u, bx * u, by * u + 3, bx * u + 1, by * u - 1)
    }
    c.restore()
  }
  c.restore()
}
