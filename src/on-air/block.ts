import { playing, readKeys } from './controls'
import { picture } from './faces'
import { A, B, L, R } from './road/types'
import { root, fade, hint, pauser, choose, reduced, stage, tr, wait, say } from './shell'
import { SOLO } from './ride'
import { sound } from './sound'
import { Sprite } from './sprites'
import { ui } from './text'
import { Quit } from './ride-scene'

// Block 89: one wide painted street. Vega walks it herself, so that every
// person and the motorcycle have a place in the world.
export type Spot = {
  id: string
  x: number
  label: () => string
  // Undefined stays on the street, anything else leaves with this word.
  act?: () => Promise<string | void>
}
const floor = 652
const street = { left: 60, right: 2110 }
const tall = 0.292 // walk frames are 487 px for a woman of 142 px
const bikeScale = 0.36
export const bikeAt = 905

export interface BlockOptions {
  at: number
  spots: Spot[]
  goal: () => string
  // The neon and the people are back once the drums are on air.
  awake?: boolean
  kira?: boolean
  hintWalk?: boolean
}

export async function block(options: BlockOptions): Promise<string> {
  const canvas = document.createElement('canvas')
  canvas.id = 'block'
  const g = canvas.getContext('2d')!
  const goal = document.createElement('div')
  goal.id = 'goal'
  const button = document.createElement('button')
  button.id = 'use'
  button.hidden = true
  const back = await picture('bg-block')
  const walk = new Sprite('walk-vega'),
    mount = new Sprite('mount-vega'),
    side = new Sprite('side-vega'),
    npc = new Sprite('npc')
  await Promise.all([walk.ready, mount.ready, side.ready, npc.ready])
  stage.append(canvas, goal, button)
  const size = () => {
    const k = Math.min(2, devicePixelRatio || 1)
    canvas.width = innerWidth * k
    canvas.height = innerHeight * k
  }
  size()
  window.addEventListener('resize', size)

  const me = { x: options.at, dir: 1, walk: 0, speed: 0, frame: 0, target: undefined as number | undefined }
  let camera = me.x,
    before = 0,
    time = 0,
    raf = 0,
    busy = true,
    near: Spot | undefined,
    lastStep = 0,
    old = A | B | SOLO
  // Getting on the bike: which drawing, and later how far it has gone.
  const ride = { frame: 0, x: bikeAt, v: 0, on: false, light: 0, moving: false }
  const drops = Array.from({ length: 150 }, () => [Math.random(), Math.random(), Math.random()])
  let leave: (word: string) => void = () => {}
  const left = new Promise<string>((done) => (leave = done))

  async function use(spot: Spot) {
    if (busy || !spot.act) return
    busy = true
    button.hidden = true
    playing(false)
    sound.hit('select')
    const word = await spot.act()
    if (word) return leave(word)
    goal.textContent = options.goal()
    old = A | B | SOLO
    playing(true)
    busy = false
  }
  button.onclick = () => near && void use(near)
  const pointer = (e: PointerEvent) => {
    if (busy) return
    const k = scaleNow()
    me.target = Math.max(street.left, Math.min(street.right, camera + (e.clientX - innerWidth / 2) / k))
  }
  canvas.addEventListener('pointerdown', pointer)
  const menu = async () => {
    if (busy) return
    busy = true
    playing(false)
    const answer = await choose(
      [
        { label: tr(ui.carry), value: 'go' },
        { label: tr(ui.menu), value: 'menu' },
      ],
      { kind: 'panel', title: tr(ui.paused), cancel: 'go' }
    )
    if (answer === 'menu') return leave('quit')
    old = A | B | SOLO
    playing(true)
    busy = false
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.code === 'Escape') void menu()
    if ((e.code === 'ArrowUp' || e.code === 'KeyW') && near && !busy) void use(near)
  }
  window.addEventListener('keydown', onKey)
  pauser(() => void menu())
  const scaleNow = () => Math.max(innerHeight / 600, innerWidth / 1500)

  function lamp(x: number, y: number, r: number, color: string, gain: number) {
    const l = g.createRadialGradient(x, y, 0, x, y, r)
    l.addColorStop(0, color)
    l.addColorStop(1, 'rgba(0,0,0,0)')
    g.globalAlpha = gain
    g.fillStyle = l
    g.fillRect(x - r, y - r, r * 2, r * 2)
    g.globalAlpha = 1
  }
  function neon(path: (g: CanvasRenderingContext2D) => void, color: string, flicker: number) {
    g.lineCap = g.lineJoin = 'round'
    for (const [w, a] of [
      [16, 0.13],
      [8, 0.3],
      [3.4, 1],
    ]) {
      g.globalAlpha = a * flicker
      g.strokeStyle = w < 4 ? '#fff4fb' : color
      g.lineWidth = w
      g.beginPath()
      path(g)
      g.stroke()
    }
    g.globalAlpha = 1
  }
  // Everything that stands on the pavement is drawn twice: once upside down
  // and faint, as the wet asphalt sees it.
  function people(up: number) {
    if (!ride.on || ride.frame < 1) mount.draw(g, 0, bikeAt, floor, bikeScale, { by: 'middle', up })
    if (options.kira !== false) {
      const close = Math.abs(me.x - 745) < 130
      npc.draw(g, close ? 1 : 2, 735, floor - 4, 0.29, { flip: me.x < 735, up })
    }
    if (ride.on) {
      if (ride.moving) side.draw(g, ride.v > 5 ? 1 : 0, ride.x, floor, bikeScale * 1.27, { up })
      else mount.draw(g, ride.frame, bikeAt, floor, bikeScale, { by: 'middle', up })
      return
    }
    const still = Math.abs(me.speed) < 0.25
    const breath = still ? 1 + Math.sin(time * 1.9) * 0.004 : 1
    walk.draw(g, still ? 2 : me.frame, me.x, floor + 3, tall, { by: 'middle', flip: me.dir < 0, up: up * breath })
  }

  function draw() {
    const k = (canvas.height / innerHeight) * scaleNow()
    const w = canvas.width / k,
      h = canvas.height / k
    camera = Math.max(w / 2, Math.min(back.width - w / 2, camera))
    g.setTransform(k, 0, 0, k, (w / 2 - camera) * k, (h - back.height) * k)
    g.drawImage(back, 0, 0)
    g.globalCompositeOperation = 'lighter'
    const flicker = Math.sin(time * 23) * Math.sin(time * 7.1) > 0.82 ? 0.7 : 1
    lamp(835, 470, 330, 'rgba(255,170,60,.34)', 0.6 + 0.04 * Math.sin(time * 9))
    lamp(292, 250, 190, 'rgba(255,60,170,.45)', 0.62)
    lamp(459, 190, 120, 'rgba(255,190,90,.5)', 0.8 * flicker)
    const beat = (1 - sound.phase()) ** 2
    if (options.awake) {
      const on = 0.76 + 0.24 * beat
      neon(
        (c) => {
          c.moveTo(1320, 260)
          c.lineTo(1436, 260)
          c.lineTo(1377, 322)
          c.closePath()
          c.moveTo(1377, 322)
          c.lineTo(1377, 356)
          c.moveTo(1348, 366)
          c.lineTo(1408, 366)
          c.moveTo(1388, 290)
          c.lineTo(1432, 240)
        },
        '#36f2e0',
        on
      )
      lamp(1378, 300, 230, 'rgba(50,240,220,.5)', on)
      neon((c) => c.roundRect(1846, 214, 134, 88, 26), '#ff4aa8', on)
      neon((c) => {
        for (const x of [1880, 1912, 1944]) {
          c.moveTo(x, 218)
          c.lineTo(x, 262)
        }
        c.moveTo(1866, 304)
        c.lineTo(1866, 348)
        c.moveTo(1958, 304)
        c.lineTo(1958, 348)
      }, '#ff4aa8', on)
      lamp(1912, 280, 260, 'rgba(255,60,160,.5)', on)
      lamp(1380, 660, 200, 'rgba(50,240,220,.4)', on * 0.8)
      lamp(1912, 660, 230, 'rgba(255,60,160,.4)', on * 0.8)
    }
    g.globalCompositeOperation = 'source-over'
    if (options.awake) crowd(beat)
    // Reflection first.
    g.save()
    g.beginPath()
    g.rect(camera - w, floor, w * 2, 120)
    g.clip()
    g.globalAlpha = 0.24
    g.translate(0, floor * 2)
    g.scale(1, -1)
    people(1)
    g.restore()
    g.fillStyle = 'rgba(4,2,16,.5)'
    for (const [x, r] of [
      [bikeAt, 78],
      [735, 24],
      ...(ride.on ? [] : [[me.x, 26]]),
    ])
      ellipse(x, floor, r)
    people(1)
    if (ride.light) {
      g.globalCompositeOperation = 'lighter'
      const x = ride.moving ? ride.x + 70 : bikeAt + 62
      lamp(x, floor - 58, 70, 'rgba(255,240,190,.9)', ride.light)
      const beam = g.createLinearGradient(x, 0, x + 420, 0)
      beam.addColorStop(0, 'rgba(255,236,180,.42)')
      beam.addColorStop(1, 'rgba(255,236,180,0)')
      g.globalAlpha = ride.light
      g.fillStyle = beam
      g.beginPath()
      g.moveTo(x, floor - 62)
      g.lineTo(x + 420, floor - 118)
      g.lineTo(x + 420, floor + 34)
      g.lineTo(x, floor - 52)
      g.fill()
      lamp(ride.moving ? ride.x - 74 : bikeAt - 72, floor - 62, 46, 'rgba(255,50,40,.9)', ride.light)
      g.globalAlpha = 1
      g.globalCompositeOperation = 'source-over'
    }
    // Rain falls in front of everything.
    g.strokeStyle = 'rgba(170,200,255,.26)'
    g.lineWidth = 1.1
    g.beginPath()
    for (const d of drops) {
      const x = camera - w / 2 + ((d[0] * w * 1.1 - camera * 0.16 * (0.6 + d[2])) % (w * 1.1) + w * 1.1) % (w * 1.1)
      const y = back.height - h + d[1] * h
      g.moveTo(x, y)
      g.lineTo(x - 2.4, y + 15 + 14 * d[2])
    }
    g.stroke()
    if (!reduced) {
      g.strokeStyle = 'rgba(170,215,255,.3)'
      for (let i = 0; i < 16; i++) {
        const t = (time * 1.3 + i * 0.37) % 1
        const x = camera - w / 2 + ((i * 271 + Math.floor(time * 1.3 + i * 0.37) * 173) % w)
        const y = 640 + ((i * 53) % 80)
        g.globalAlpha = (1 - t) * 0.5
        g.beginPath()
        g.ellipse(x, y, 3 + t * 15, 1 + t * 3.4, 0, 0, 7)
        g.stroke()
      }
      g.globalAlpha = 1
    }
    // A name over the place in reach.
    if (near && !busy) {
      const s = innerHeight / 720
      button.hidden = false
      button.textContent = near.label()
      const sx = ((near.x - camera + w / 2) / w) * innerWidth
      button.style.transform = `translate(${Math.max(90, Math.min(innerWidth - 90, sx))}px, ${innerHeight - (back.height - 440) * scaleNow()}px) translate(-50%, -100%) scale(${Math.max(0.85, s)})`
    } else button.hidden = true
  }
  function ellipse(x: number, y: number, r: number) {
    g.beginPath()
    g.ellipse(x, y, r, r * 0.13, 0, 0, 7)
    g.fill()
  }
  // Neighbours keep time with their feet. Silhouettes against the windows.
  function crowd(beat: number) {
    for (const [i, x] of [1168, 1215, 1262, 1490, 1540, 1602, 1756, 1800, 2036, 2084].entries()) {
      const up = i % 2 ? beat : 1 - beat
      const y = 616 - up * 6,
        s = 1 + (i % 3) * 0.05
      g.fillStyle = ['#1c1140', '#241447', '#170d36'][i % 3]
      g.save()
      g.translate(x, y)
      g.scale(s, s)
      g.rotate((i % 2 ? 1 : -1) * (beat - 0.5) * 0.09)
      g.beginPath()
      g.arc(0, -104, 11, 0, 7)
      g.fill()
      g.beginPath()
      g.roundRect(-15, -92, 30, 50, 10)
      g.roundRect(-13, -50, 11, 50 + up * 6, 4)
      g.roundRect(2, -50, 11, 50 + (up ? 0 : 6), 4)
      g.fill()
      g.lineWidth = 8
      g.lineCap = 'round'
      g.strokeStyle = g.fillStyle
      g.beginPath()
      g.moveTo(-13, -86)
      g.lineTo(-24, -104 - up * 22)
      g.moveTo(13, -86)
      g.lineTo(25, -100 - (1 - up) * 24)
      g.stroke()
      g.restore()
    }
  }

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min(0.05, (now - (before || now)) / 1000)
    before = now
    time += dt
    for (const d of drops) {
      d[1] += dt * (1.3 + d[2])
      if (d[1] > 1.04) {
        d[1] = -0.06
        d[0] = Math.random()
      }
    }
    let want = 0
    if (!busy) {
      const keys = readKeys(1)[0]
      const steer = Number(!!(keys & R)) - Number(!!(keys & L))
      if (steer) {
        me.target = undefined
        want = steer
      } else if (me.target !== undefined) {
        const d = me.target - me.x
        if (Math.abs(d) < 5) me.target = undefined
        else want = Math.sign(d)
      }
      const press = keys & ~old
      old = keys
      if (press & (A | SOLO) && near) void use(near)
    }
    me.speed += (want - me.speed) * (1 - 0.0004 ** dt)
    me.x = Math.max(street.left, Math.min(street.right, me.x + me.speed * 205 * dt))
    if (want) me.dir = want
    me.walk += Math.abs(me.speed) * dt * 8.8
    me.frame = Math.floor(me.walk) % 8
    if (Math.abs(me.speed) > 0.4 && me.frame % 4 === 0 && me.frame !== lastStep) sound.hit('step')
    lastStep = me.frame
    if (ride.moving) {
      ride.v += dt * (3 + ride.v * 1.3)
      ride.x += ride.v * 60 * dt
      sound.motor(Math.min(1.5, ride.v / 8), ride.v > 5)
    }
    const focus = ride.on ? Math.min(ride.x + 60, 2000) : me.x + me.dir * 60
    camera += (focus - camera) * (1 - 0.06 ** dt)
    near = busy ? undefined : options.spots.filter((s) => Math.abs(s.x - me.x) < 78).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0]
    draw()
  }
  camera = me.x + 60
  goal.textContent = options.goal()
  raf = requestAnimationFrame(loop)

  // The motorcycle never just appears under her: walk up, helmet on, leg
  // over, start the engine, ride out of the picture.
  mounting = async () => {
    me.target = bikeAt - 12
    const steps = async () => {
      for (let i = 0; i < 200 && Math.abs(me.x - bikeAt + 12) > 6; i++) {
        me.x += Math.sign(bikeAt - 12 - me.x) * Math.min(3.4, Math.abs(bikeAt - 12 - me.x))
        me.dir = Math.sign(bikeAt - 12 - me.x) || 1
        me.speed = 0.8 * me.dir
        await wait(1 / 60)
      }
    }
    goal.hidden = true
    await steps()
    me.speed = 0
    ride.on = true
    ride.frame = 1
    sound.hit('step')
    void say('go-01')
    await wait(1.35)
    ride.frame = 2
    await wait(0.42)
    ride.frame = 3
    sound.hit('land')
    await wait(0.95)
    ride.frame = 4
    sound.hit('ignite')
    await wait(0.75)
    ride.frame = 5
    for (let i = 0; i < 20; i++) {
      ride.light = i / 20
      sound.motor(0.12, false)
      await wait(0.03)
    }
    ride.light = 1
    await wait(0.4)
    ride.moving = true
    sound.hit('boost')
    await wait(1.75)
  }

  await wait(0.1)
  void fade(0, 0.5)
  await wait(0.3)
  playing(true)
  busy = false
  if (options.hintWalk) hint(tr(ui.walkHint), 6)
  const word = await left
  playing(false)
  pauser()
  hint('')
  await fade(1, 0.45)
  sound.motor(0, false, false)
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', size)
  window.removeEventListener('keydown', onKey)
  canvas.remove()
  goal.remove()
  button.remove()
  if (word === 'quit') throw new Quit()
  return word
}
let mounting: () => Promise<void> = async () => {}
export const mountBike = () => mounting()
export { root }
