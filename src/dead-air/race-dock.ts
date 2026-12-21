import { dockGuide } from './dock-guide'
import { motorbike } from './race-dock-bike-shell'
import { airborne, axle, pivot, radius, rideRail } from './race-dock-bike-pose'
import { paint } from './race-photo'
import { raceBike, serviceRoad } from './race-sport-riders'
import { express, tapeFlight } from './relay-race-pixels'
import { disk, grad, halo, line, mod, panel, poly, type Ctx } from './race-art'
import { cables, sideCity, sideDeck } from './race-side-port'
import { railY } from './race-branches'
import { jumpHeight, type Driver, type Race } from './races'

function bike(c: Ctx, p: Driver, t: number, speed: number, rim: number, tumble: number) {
  const accent = paint(p)
  if (p.rival) return raceBike(c, p, t, accent)
  const b = p.branch!
  if (rim > 0) {
    c.save()
    c.globalAlpha *= rim
    c.scale(1, 0.74)
    halo(c, 0, -49, 72, '#08051be9')
    c.restore()
  }
  if (b.warning) {
    for (let i = 0; i < 2; i++) {
      const x = -56 - i * 6 + Math.sin(t * 0.2) * 1.7
      line(c, '#090725', 4, x - 3, -31, x, -25, x - 3, -19)
      line(c, b.guard ? '#64fff0' : '#ff7676', 1.8, x - 3, -31, x, -25, x - 3, -19)
    }
  }
  if (p.draft) {
    for (let i = 0; i < 5; i++) {
      const n = mod(53 * i - t * 4, 68)
      line(c, b.draft > 10 ? '#ffffaaba' : accent + '79', 0.8, n + 22, -8 - 5 * i, n + 35, -10 - 5 * i)
    }
  }
  if (p.boost || p.burst) {
    // Shorten the jet as it turns up into the slipstream. In split
    // screen this also keeps the flame clear of the neighbouring view.
    c.save()
    c.translate(-33, 0)
    c.scale(1 - 0.9 * tumble, 1)
    c.translate(33, 0)
    const length = (p.burst ? 69 : 44) + 9 * Math.sin(t * 1.12)
    const tail = -33 - length
    poly(c, accent + '99', -28, -25, tail - 5, -26, tail + 28, -23, tail - 14, -20, -30, -20)
    poly(c, accent, -32, -24, tail, -22, -34, -20)
    poly(c, '#fff9db', -32, -23.5, tail + 14, -22, -32, -21)
    for (let i = 0; i < 4; i++) {
      const x = tail + mod(i * 23 - t * 6, 65)
      line(c, accent + 'bb', 0.86, x, -8 - i * 4, x - 17, -8 - i * 4)
    }
    c.restore()
    halo(c, -38, -22, 17, accent + 'e3')
  }
  if (p.lock) {
    for (let i = 0; i < 10; i++) {
      const n = mod(t * 1.6 + i * 7, 67)
      disk(c, -42 - n, -21 - n * 0.4, 2 + n * 0.095, '#d7cdd336')
    }
  }
  motorbike(c, p, t, speed, rim)
  if (p.hit > 22) {
    for (let i = 0; i < 8; i++) {
      const x = 33 - mod(i * 59 + t * 13, 118)
      line(c, '#ffbe43', 2, x, -4 - i * 4, x + 8, -i * 4)
    }
  }
}

function bikePose(c: Ctx, p: Driver, race: Race, wireScale: number, speed: number, focus = false) {
  const b = p.branch!,
    t = race.t
  // Let the back tyre run off the rail after the rider has crossed its end.
  const q = race.branches![b.lane >= 0 ? b.lane : p.lastRail ?? -1]
  const onRail = q && (b.lane >= 0 || (p.s >= q.end && (p.s - q.end) * speed < axle + radius))
  if (onRail || p.flip) {
    // The road occludes the headlight beam and the nitro trail.
    c.beginPath()
    c.rect(-150, -260, 300, 260)
    c.clip()
  }
  if (onRail) {
    const { slope, lift } = rideRail(q, p.s, speed, wireScale)
    const wheel = -axle * Math.cos(slope) - radius * Math.sin(slope)
    if (!p.jump && p.s + wheel / speed < q.end) {
      // Skim the rail behind the contact patch, even as the bike pitches.
      const track = (x: number) => -railY(q, p.s + x / speed) * wireScale
      halo(c, wheel, track(wheel), 10, '#ffc75d9e')
      for (let i = 0; i < 8; i++) {
        const age = mod(i * 43 + t * 3.1, 53)
        const x = wheel - age
        const h = age * (0.06 + 0.23 * Math.abs(Math.sin(i)))
        line(c, i % 3 ? '#fff5b4' : '#ffb541', 1.14, x, track(x) - h, x - 6, track(x - 6) - h - 1.5)
      }
    }
    const weight = p.jump ? Math.max(0, (p.jump - 44) / 5) : 1
    c.translate(0, -radius - (lift - radius) * weight)
    c.rotate(slope * weight)
    c.translate(0, radius)
  }
  let tumble = 0
  if (p.jump) {
    const { angle, lift, failed } = airborne(p)
    if (p.flip) tumble = jumpHeight(p) * Math.abs(Math.sin(angle))
    c.translate(0, -lift)
    if (p.flip) {
      for (let i = 0; i < 3; i++) {
        c.beginPath()
        c.strokeStyle = failed ? '#ff644f' : i === 1 ? '#fff5b9' : paint(p) + '9c'
        c.lineWidth = 1 + i * 0.7
        c.arc(0, 0, 42 + i * 3, angle + i * 2, angle + i * 2 + 1.6)
        c.stroke()
      }
    }
    c.rotate(angle)
    c.translate(0, pivot)
  }
  let rim = 0
  if (focus) {
    for (const o of race.cars) {
      if (o === p) continue
      const dx = Math.abs(o.s - p.s) * speed
      if (dx < 90) rim = Math.max(rim, Math.min(1, (90 - dx) / 48))
    }
  }
  bike(c, p, t, speed, rim, tumble)
}

function drone(c: Ctx, t: number) {
  const dark = '#150b2a'
  const y = Math.round(Math.sin(t * 0.23) * 2) - 3
  panel(c, -14, -61 + y, 28, 18, dark)
  for (const d of [-1, 1]) {
    const x = d * 17 - 7
    panel(c, x, -66 + y, 14, 14, dark)
    panel(c, x + 2, -53 + y, 10, 2, '#ffc553')
    panel(c, x - 2, -65 + y, 18, 2, '#ff6f56')
    panel(c, x + 4, -50 + y, 6, 8, '#ff996a62')
  }
  panel(c, -7, -55 + y, 14, 4, '#ff3157')
  halo(c, 0, -53 + y, 22, '#ff6941')
  for (let i = 0; i < 2; i++) {
    const q = -37 + 8 * i
    line(c, '#3c1538', 6, -8, q, 0, q + 5, 8, q)
    line(c, '#ffee99', 3, -8, q, 0, q + 5, 8, q)
  }
}

function block(c: Ctx, t: number) {
  panel(c, -13, -23, 26, 23, '#160b2c')
  panel(c, -10, -19, 20, 17, '#e32a42')
  for (const y of [-17, -9]) {
    line(c, '#fff4bd', 3, -8, y + 5, 0, y, 8, y + 5)
  }
  panel(c, -5, -26, 10, 4, '#ff932e')
  if (t % 23 < 14) halo(c, 0, -24, 21, '#ff6133')
}

export function drawDocks(c: Ctx, race: Race, p: Driver, h: number, w = 640, entrance = false) {
  // Keep the outer edge of a roll and the rider's helmet below the divider.
  const scale = h === 360 ? 1.42 : h === 180 ? 0.96 : 0.64
  const road = h - (h === 360 ? 66 : h === 180 ? 33 : 23)
  // A portrait rider sees the same metres ahead as on a wide display.
  const speed = (h === 360 ? 4.25 : 4.67) * ((w - 127) / (640 - 127))
  const wireScale = h === 360 ? 1 : h === 180 ? 0.87 : 0.71
  c.imageSmoothingEnabled = false
  sideCity(c, race, p, h, road, scale)
  serviceRoad(c, road, scale, p.s * speed)
  if (race.relay) express(c, race, p, road, scale)
  panel(c, -5, road, 650, h - road + 5, grad(c, road, h, '#6d1748', '#1d0f36', '#0a0624'))
  for (let x = -mod(p.s * 1.52, 220); x < 651; x += 220) {
    panel(c, x, road - 16, 5, 19, '#1e0a2c')
    panel(c, x, road - 16, 5, 3, '#ffeb98')
    panel(c, x, road - 6, 220, 4, '#260d31')
    panel(c, x, road - 5, 220, 1, '#e6396a')
  }
  for (let x = -mod(p.s * speed, 120); x < 652; x += 120) {
    panel(c, x, road - 1, 118, 2, '#ff6191')
    panel(c, x, road + 6, 64, 3, '#ffd9a3')
    line(c, '#110729', 1, x, road + 1, x - 35, h)
    for (let i = 0; i < 9; i++) panel(c, x + i * 13, road + 14, 7, 2, '#ff228c')
  }

  sideDeck(c, race, p, h, road, speed, scale)
  cables(c, race, p, road, scale * wireScale, speed)
  const px = 127
  const end = px + (race.finish - p.s) * speed
  if (end < 683) {
    panel(c, end, 0, 36, road, '#150c34')
    for (let j = 0; j < road; j += 12) {
      panel(c, end + (j % 24 ? 12 : 0), j, 12, 12, '#fff4cd')
    }
  }
  const depth = (o: Driver) => {
    if (o === p) return 0
    const base = scale * (o.rival ? [51, 32, 63][o.rival.index] : 25 + o.id * 10)
    const lane = o.branch!.lane
    if (lane >= 0) return base * Math.max(0.35, 1 - (race.branches![lane].end - o.s) / 27)
    return base * (1 - jumpHeight(o) * 0.28)
  }
  const visitors = race.cars.filter((o) => o !== p && Math.abs(o.s - p.s) < 161)
  for (const o of visitors.sort((a, b) => depth(b) - depth(a))) {
    c.save()
    const close = Math.max(0, 1 - Math.abs(o.s - p.s) / 29)
    const chasing = o.rival?.target === p.id && (o.rival.action === 'attack' || o.rival.action === 'guard')
    c.globalAlpha = (chasing ? 0.99 : o.rival ? 0.96 : 0.92) - close * 0.47
    const lift = depth(o)
    c.translate(px + (o.s - p.s) * speed, road - lift)
    c.scale(scale * 0.79, scale * 0.79)
    if (!o.jump && o.branch!.lane < 0) {
      c.fillStyle = '#080720a8'
      c.beginPath()
      c.ellipse(0, 1, 44, 4, 0, 0, Math.PI * 2)
      c.fill()
      panel(c, -39, 1, 78, 2, '#1a0e37')
      panel(c, -21, 2, 42, 1, paint(o))
    }
    bikePose(c, o, race, wireScale / 0.79, speed / (scale * 0.79))
    c.restore()
  }
  for (const g of race.gates) {
    const x = px + (g.s - p.s) * speed
    if (x < -40 || x > 680) continue
    c.save()
    c.translate(x, road)
    c.scale(scale, scale)
    if (p.branch!.lane >= 0 && g.s < race.branches![p.branch!.lane].end) c.globalAlpha = 0.28
    if (g.type === 'drone') drone(c, race.t)
    else if (g.type === 'block') block(c, race.t)
    else if ((p.s < g.s || !p.flash) && !race.branches!.some((q) => q.s === g.s)) {
      halo(c, 0, -82, 24, '#55ffeb')
      poly(c, '#14a9bf', -11, -82, 0, -94, 11, -82, 0, -70)
      for (const dx of [-5, 1]) line(c, '#cbffff', 2, dx, -87, dx + 5, -82, dx, -77)
    }
    c.restore()
  }
  if (!entrance) dockGuide(c, race, p, road, speed, h)
  c.save()
  c.translate(px, road)
  c.scale(scale, scale)
  panel(c, -40, 0, 80, 3, '#0f0629')
  bikePose(c, p, race, wireScale, speed / scale, true)
  c.restore()
  if (race.relay)
    tapeFlight(
      c,
      race,
      (o) => {
        const factor = o === p ? scale : scale * 0.79
        const lane = o.branch!.lane
        const lift =
          lane >= 0
            ? railY(race.branches![lane], o.s) * scale * wireScale + depth(o)
            : jumpHeight(o) * 66 * factor + depth(o)
        return {
          x: px + (o.s - p.s) * speed - 34 * factor,
          y: road - lift - 23 * factor,
          k: Math.min(1.05, factor * 0.96),
        }
      },
      (s) => ({ x: px + (s - p.s) * speed, y: road - 43 * scale, k: Math.min(1.18, scale) })
    )
}
