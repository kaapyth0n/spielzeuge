import { disk, grad, line, type Ctx } from './race-art'
import { enamel, type Plate } from './race-dock-bike-ink'
import type { Driver } from './races'

const ink = '#0a0926',
  paper = '#ffefd4'
// Jacket, trim and shadow echo the three guests in Car 07. HUD colours
// belong to the controller slot, so the costumes never rely on them.
export const costumes = [
  { light: '#ffb779', coat: '#f52749', shadow: '#6f173d', hair: '#006775' },
  { light: '#ffe4a0', coat: '#897746', shadow: '#3e2b42', hair: '#23172a' },
  { light: '#fff0a5', coat: '#ff9e1c', shadow: '#bf2446', hair: '#eb135f' },
]

function helmet(id: number, color: string, plate: Plate) {
  const fins = plate(-17, -16, 29, 21, (c) => {
    const paint = enamel(c)
    if (id === 0) {
      paint('M-7 -2 L-14 -9 L-3 -8 L3 -2Z', color, 2)
      paint('M-7 -4 L-14 -1 L-7 3 L0 1Z', '#f33752', 2)
    }
    if (id === 2) {
      paint('M-8 -4 L-12 -14 L-2 -9 L1 -8 L5 -13 L7 -6 L3 -3Z', grad(c, -11, 6, '#ffec8f', '#ff9b2f', '#971638'), 2)
      paint('M-8 -6 L-10 -11 L-3 -7Z', '#ff4273')
    }
  })
  const crown =
    id === 0
      ? 'M-9 1 Q-10 -9 0 -9 Q8 -9 10 -1 L9 6 L4 8 L-5 6Z'
      : id === 1
      ? 'M-10 2 L-9 -6 L-5 -10 L4 -10 L10 -5 L10 4 L6 9 L-6 7Z'
      : 'M-9 1 Q-10 -9 1 -9 Q9 -9 10 -2 L8 7 L1 8 L-7 5Z'

  const rimLight = plate(-17, -16, 32, 28, (c) => enamel(c)(crown, color, 4.65, color))
  const shell = plate(-17, -16, 32, 28, (c) => {
    const paint = enamel(c)
    const enamelled = grad(c, -9, 9, '#ffffed', '#ffe5d5', '#c4b8e6', '#645687', '#321746')
    const tint = grad(c, -6, 5, '#27122d', '#714674', '#291837', id === 1 ? '#ffe177' : '#12e4ed', '#31649b')
    const highlight = grad(c, -9, 7, paper, color, '#5c3e78', '#160d26')
    const gold = grad(c, -11, 6, '#ffec8f', '#ff9b2f', '#971638')
    paint(crown, id === 1 ? '#232346' : id === 2 ? gold : enamelled, 2.75)
    if (id === 1) {
      paint('M-10 -6 L-5 -10 H4 L10 -5 L4 -6 H-4Z', enamelled)
      paint('M-6 -8 L-4 -11 L4 -11 L7 -8 L3 -9Z', '#de6e3a', 1.1)
      line(c, '#ffe3ae', 1.1, -5, -10, 3, -10, 7, -8)
      paint('M-9 1 L-10 -4 L-6 -7 L-4 -3 L-4 3 L2 7 L-7 6Z', highlight)
      paint('M2 3 L10 1 L11 6 L6 9 L0 6Z', '#924e43', 1.5)
      for (let x = 3; x < 9; x += 2) line(c, ink, 1, x, 4, x + 1, 6)
    } else if (id === 0) {
      paint('M-9 -1 Q-7 -10 7 -6 L0 -4 L-4 1 L-4 6 L-8 5Z', highlight)
      paint('M-10 1 L-4 0 L1 6 L-5 6Z', '#ec154a')
      paint('M-6 -7 L1 -9 L6 -7 L-1 -7 L-7 -3Z', '#eb174a')
      paint('M-8 -6 Q-2 -11 6 -7 Q-1 -9 -8 -5Z', paper)
      paint('M0 3 L10 1 L9 6 L3 8 L-1 5Z', enamelled, 1.5)
      line(c, ink, 1, 2, 5, 8, 4)
    } else {
      paint('M-9 -2 Q-1 -12 11 -6 L2 -5 L-3 -2 L-11 -1Z', enamelled, 1.4)
      paint('M-8 0 L-3 -2 L4 5 L8 2 L7 7 L-3 6Z', '#ec155f')
      paint('M-5 4 L-9 0 L-4 1 L1 5 L10 3 L9 6 L3 8Z', highlight, 1)
      paint('M0 4 L4 5 L9 3 L8 5 L3 6Z', paper)
    }
    // Reflected sky, low horizon and a clipped sunlight streak on the visor.
    paint('M-2 -2 Q1 -6 9 -5 Q12 -3 10 1 L4 3 L0 2Z', ink, 1.2)
    paint('M0 -2 Q4 -5 9 -4 L10 .2 L4 2 L2 1Z', tint)
    paint('M1 -.7 L10 -3 L10 -.3 L4 1Z', id === 1 ? '#ff9c33' : id === 2 ? '#ff70b2' : color)
    paint('M5 -3 L8 -4 L6 0 L5 1Z', '#fffeed')
    line(c, '#fff5cf', 0.76, 7, 0.15, 10, -1)
    disk(c, -4.9, 0.3, 3.6, ink)
    disk(c, -4.9, 0.3, 2.8, id === 1 ? '#ffc251' : color)
    disk(c, -4.9, 0.3, 1.9, '#34244a')
    disk(c, -5, -0.2, 0.94, paper)
    if (id === 1) line(c, color, 1.2, -8, 0.6, -9, -4, -7, -6)
  })
  return (c: Ctx, tuck: number, rim: number, station: number) => {
    if (rim > 0) {
      c.save()
      c.globalAlpha *= rim
      rimLight(c, -0.48, -0.48)
      c.restore()
    }
    if (id !== 1) {
      c.save()
      c.transform(1, 0, 0.23 * tuck, 1 - 0.46 * tuck, 0, 0)
      fins(c)
      c.restore()
    }
    shell(c)
    // A passing dock lamp sweeps across the faceplate.
    const reflection = (station * 0.014) % 1
    if (reflection < 0.24) {
      const x = 2 + reflection * 29
      c.save()
      c.globalAlpha *= Math.sin((reflection * Math.PI) / 0.24)
      line(c, '#fffbd9', 1.52, x + 1, -2.8, x - 0.44, 0.9)
      c.restore()
    }
  }
}

function jacket(id: number, color: string, plate: Plate) {
  return plate(-7, -11, 36, 25, (c) => {
    const { light, coat, shadow } = costumes[id]
    const paint = enamel(c)
    const shell = grad(c, -7, 7, light, coat, coat, shadow)
    if (id === 1) c.scale(1, 1.15)
    // Origin is the hip, shoulder is on the local x axis.
    paint('M-4 -1 Q-1 -6 5 -5 Q14 -8 19 -7 L21 0 L14 7 Q10 7 5 5 L-2 5Z', shell, 2.3)
    paint('M1 -4 Q6 -3 12 -6 L7 -2 L9 4 L5 4Z', shadow)
    paint('M0 -3 L5 -3 L9 4 H5Z', '#151125')
    line(c, '#ffddb4', 1.1, -2, -4, 4, -4, 13, -6, 17, -6)
    line(c, color, 1.35, 2, -4, 6, 3)
    paint('M14 -6 L17 -9 L21 -6 L20 -1 L16 0Z', shadow, 1.35)
    if (id === 0) {
      paint('M9 -4 L15 -5 L10 -2 L12 -1 L7 0Z', paper)
      line(c, '#ff8777', 0.75, 0, -2, 3, 1)
    } else if (id === 1) {
      paint('M7 -6 L12 -7 L16 -6 L14 2 L8 2Z', '#282337', 1.5)
      line(c, light, 1, 8, -4, 10, -4, 10, -1, 8, -1, 8, -4)
      line(c, light, 1, 12, -4, 14, -4, 12, -1)
    } else {
      // A strap and the tucked corner of a letter.
      paint('M6 -5 L8 -6 L13 3 L10 5Z', ink)
      paint('M3 -7 L10 -9 L12 -4 L5 -2Z', paper, 1.4)
      line(c, '#9b385e', 0.82, 3.7, -7, 8, -5.7, 10, -8.8)
    }
  })
}

function elbow(a: number, b: number, x: number, y: number, upper: number, lower: number, bend: number) {
  const dx = x - a,
    dy = y - b
  const d = Math.max(0.01, Math.hypot(dx, dy))
  const l = (d * d + upper * upper - lower * lower) / (2 * d)
  const r = Math.sqrt(Math.max(0, upper * upper - l * l)) * bend
  return { x: a + (dx * l - dy * r) / d, y: b + (dy * l + dx * r) / d }
}

function cloth(c: Ctx, id: number, t: number, wind: number, x: number, y: number) {
  // Three trailing tips are sampled along the length of the cloth, so a
  // ripple moves back from the collar instead of pivoting the entire scarf.
  if (id === 1) return
  const l = 24 + 8 * wind
  const trail = (offset: number, span: number, phase: number, width: number, base: string, shine: string) => {
    const wave = (n: number) => y + offset - 4 * n + (1.3 + n * 2.1) * Math.sin(0.24 * t + phase - 6.6 * n)
    const mid = wave(0.5)
    c.beginPath()
    c.moveTo(x, y)
    c.bezierCurveTo(x - span * 0.22, wave(0.25), x - span * 0.32, mid, x - span * 0.5, mid)
    c.bezierCurveTo(x - span * 0.68, mid, x - span * 0.8, wave(0.75), x - span, wave(1))
    c.bezierCurveTo(x - span * 0.8, wave(0.75) + width * 0.45, x - span * 0.7, mid + width, x - span * 0.5, mid + width)
    c.quadraticCurveTo(x - span * 0.28, mid + width, x, y + width)
    c.closePath()
    c.lineWidth = 1.6
    c.strokeStyle = ink
    c.stroke()
    c.fillStyle = base
    c.fill()
    c.beginPath()
    c.moveTo(x - span * 0.5, mid + 0.3)
    c.bezierCurveTo(x - span * 0.68, mid, x - span * 0.8, wave(0.75), x - span, wave(1))
    c.strokeStyle = shine
    c.lineWidth = 1.1
    c.stroke()
  }
  if (id === 0) {
    trail(2, l, 1, 2.8, '#046579', '#44efd7')
    trail(0, l + 10, 0, 3.5, '#ed1045', '#ffbf8f')
  } else {
    trail(3, l + 3, 2, 2.5, '#940e48', '#f963bd')
    trail(-1, l + 8, 0, 4.25, costumes[id].hair, '#ff9eb2')
    trail(-2, l * 0.79, 4, 2.1, '#80195d', '#ff4b85')
  }
}

// The visor and cuff must stay independent when the rider tucks. Each
// separate plate is painted along the local x axis from joint to joint.
function leathers(id: number, color: string, plate: Plate) {
  const { light, coat, shadow } = costumes[id]
  const width = id === 1 ? 1.19 : 1
  const sleeve = plate(-6, -8, 26, 16, (c) => {
    c.scale(1, width)
    const paint = enamel(c)
    const leather = grad(c, -4, 4, light, coat, coat, shadow)
    paint('M-4 -2 Q-2 -6 3 -4 Q7 -3 10 -4 L14 -3 L16 2 L14 3 Q11 2 10 3 L6 3 L5 4 Q-5 6 -4 -2Z', leather, 2)
    paint('M-2 1 L4 -.3 L6 2 L7 -1 L9 2 L12 0 L12 2 L7 3 L4 2 L0 4Z', shadow)
    paint('M-4 -1 C-4 -5 2 -6 5 -3 L4 .6 Q1 4 -3 3Z', leather, 1.2)
    paint('M-3 -2 L1 -4 L4 -3 L0 -2 L-3 1Z', light)
    paint('M-2 0 H1 L2 -1 L1 2 L-1 2Z', paper)
    paint('M6 -3 L8 -3 L8 2 L7 2Z', ink)
    paint('M8 -3 L10 -4 L10 2 L9 2Z', id === 1 ? light : '#ffe4bc')
    line(c, light, 0.65, 3, -3, 7, -3)
    line(c, coat, 0.76, -3, 3, 1, 3)
  })
  const gauntlet = plate(-5, -7, 24, 14, (c) => {
    c.scale(1, width)
    const paint = enamel(c)
    paint('M-3 -1 Q-2 -4 2 -3 L10 -3 L13 -2 L13 2 L7 3 L1 4 Q-3 4 -3 -1Z', grad(c, -4, 4, light, coat, shadow), 2)
    paint('M-.5 0 L4 -3 L8 -2 L8 2 L3 3Z', coat)
    paint('M-3 0 L-1 -3 L1 -3 L2 1 L.5 3 L-2 3Z', shadow)
    line(c, light, 0.95, -1, -2, 4, -2.8, 7, -2.2)
    line(c, ink, 0.8, 4, 0.25, 7, 0.25)
    paint('M8 -3 L11 -3 L12 -4 L14 -4 L16 -1 L15.2 2 L11 2 L9 3Z', '#312742', 1.8)
    line(c, color, 1.15, 9, -3, 9, 2)
    line(c, '#cebddb', 1, 11, -2, 14, -2.5, 15, -1)
    line(c, '#a48caf', 0.8, 12, 1, 13, 0, 14, 1.4)
  })
  const thigh = plate(-6, -9, 26, 18, (c) => {
    c.scale(1, width)
    const paint = enamel(c)
    paint(
      'M-5 .5 Q-5 -6 1 -6 L8 -4 L15 -3 L16 3 L12 3 Q4 5 -1 5 Q-4 4 -5 .5Z',
      grad(c, -6, 5, '#a58fad', '#484a74', '#171330'),
      2.1
    )
    paint('M-4 -1 Q-2 -5 1 -5 L10 -3 L6 -2 L4 0 L-3 2Z', '#32294b')
    paint('M-3 -1 L-1 -4 L2 -3 L0 0Z', '#695b7f')
    paint('M5 -3 L8 -3 L7 3 L4 4Z', ink)
    line(c, color, 1.1, -2, -4, 1, -5, 8, -3, 13, -2)
    line(c, '#f7849c', 0.6, -2, 4, 3, 4)
    line(c, paper, 0.9, 5, -1, 7, -1)
  })
  const boot = plate(-5, -7, 24, 14, (c) => {
    c.scale(1, width)
    const paint = enamel(c)
    paint('M-1 -3 L5 -3 L12 -2 L15 -2 L15 3 L6 3 L3 4 L-1 2Z', grad(c, -3, 4, '#dfd0ef', '#4a416a', '#110e27'), 2)
    paint('M2 2 L4 -3 L9 -2 L8 1 L7 3Z', '#191330')
    line(c, color, 0.88, 4, -2, 6, -2, 5, 1)
    line(c, '#dbd7fb', 1.1, 8, -2, 12, -2)
    paint('M-3 -2 L0 -3 L4 -1 L2 3 L-2 3 L-4 .4Z', shadow, 1.85)
    paint('M-3 -2 L0 -3 L2 -2 L0 1 L-3 1Z', light)
  })
  const heel = plate(-5, -5, 15, 11, (c) => {
    const paint = enamel(c)
    paint('M-3 -3 L1 -2 L2 0 L6 1 L7 4 H-3Z', '#3e365d', 2.1)
    line(c, color, 1.2, -3, 3, 6, 3)
    line(c, paper, 0.8, 0.7, -0.45, 2, 0.8, 5, 1.15)
  })
  function limb(c: Ctx, draw: ReturnType<typeof plate>, span: number, x: number, y: number, x2: number, y2: number) {
    c.save()
    c.translate(x, y)
    c.rotate(Math.atan2(y2 - y, x2 - x))
    c.scale(Math.hypot(x2 - x, y2 - y) / span, 1)
    draw(c)
    c.restore()
  }
  return {
    leg(c: Ctx, x: number, y: number, footX: number, footY: number, kick: number) {
      const knee = elbow(x, y, footX, footY, 15.2, 16, -1)
      limb(c, thigh, 14, x, y, knee.x, knee.y)
      limb(c, boot, 14.8, knee.x, knee.y, footX, footY)
      c.save()
      c.translate(footX, footY)
      c.rotate(kick * 1.31)
      heel(c)
      c.restore()
    },
    arm(c: Ctx, sx: number, sy: number) {
      const x = 20,
        y = -29
      const joint = elbow(sx, sy, x, y, 15.1, 14.3, 1)
      limb(c, sleeve, 13.9, sx, sy, joint.x, joint.y)
      limb(c, gauntlet, 13.1, joint.x, joint.y, x, y)
    },
  }
}

export function pilot(id: number, color: string, plate: Plate) {
  const skull = helmet(id, color, plate)
  const torso = jacket(id, color, plate)
  const { shadow } = costumes[id]
  const suit = leathers(id, color, plate)
  const broad = id === 1
  return (c: Ctx, p: Driver, t: number, settling: number, jolt: number, rim: number) => {
    const b = p.branch!
    const wind = Math.min(1, p.v * 0.63)
    const fly = Math.sin((Math.PI * p.jump) / 49)
    const push = p.flip ? Math.sin((Math.PI * p.flip) / b.duration) : 0
    const tuck = p.duck
      ? 1
      : Math.max(
          0,
          Math.min(
            0.85,
            (wind - 0.48) * 0.87 + fly * 0.17 + push * (b.trick === 1 ? 0.38 : b.trick === 0 ? 0.17 : -0.6)
          )
        )
    const kick = b.trick === -1 ? push : 0
    const sway = Math.sin(t * 0.168 + p.id) * 0.45
    const lean = b.lane >= 0 ? b.lean : 0
    const slide = tuck * tuck * tuck
    const x = -14.2 - tuck * 1.5 + kick * 1.8 - slide * 6
    const y = -28.6 + settling * 0.87 - fly * 2.8 - lean * 1.8 + sway * 0.28 - 1.4 * kick + slide
    const tilt =
      -(broad ? 1.12 : id === 2 ? 0.9 : 0.845) * (1 - tuck) -
      0.046 * tuck -
      0.07 * lean -
      0.19 * kick +
      0.17 * jolt +
      0.145 * settling +
      sway * 0.03
    const length = broad ? 21.35 : 20.6
    const sx = x + Math.cos(tilt) * length
    const sy = y + Math.sin(tilt) * length
    const hx = sx + 8.4 + 0.6 * tuck - 1.7 * slide
    const hy = p.duck ? -30.8 + sway * 0.44 : sy - (broad ? 6.35 : 7.4) + tuck * 2.9 + settling * 0.75 + sway * 0.44
    cloth(c, id, t, wind, hx - 7, hy - 1 + slide * 2.4)
    // Neck guard covers the seam between the helmet and jacket.
    line(c, ink, 7.8, sx - 1, sy, hx - 3, hy + 2)
    line(c, shadow, 4.5, sx - 1, sy, hx - 3, hy + 2)
    c.save()
    c.translate(x, y)
    c.rotate(tilt)
    c.scale(length / 18, 1)
    if (rim > 0) {
      c.save()
      c.globalAlpha *= rim
      line(c, color, 2.1, -4, -2, 0, -6, 5, -6, 18, broad ? -9 : -8)
      c.restore()
    }
    torso(c)
    c.restore()
    // Knee and heel articulate independently on a reverse flip.
    suit.leg(c, x, y, -10 - kick * 24, -12 - kick * 25, kick)
    c.save()
    c.translate(hx, hy)
    c.rotate(0.14 * tuck + 0.08 * kick + 0.2 * jolt - 0.11 * settling + sway * 0.08)
    c.scale(0.92, 0.92)
    skull(c, tuck, rim, p.s)
    c.restore()
    // Keep the glove on the very end of the grip through the whole jump.
    suit.arm(c, sx, sy)
  }
}
