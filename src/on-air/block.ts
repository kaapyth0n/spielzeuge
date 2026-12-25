import { padded, playing, readKeys } from './controls'
import { picture } from './faces'
import { A, B, L, R } from './road/types'
import { fade, hint, pauser, choose, reduced, stage, tr, wait, say } from './shell'
import { SOLO } from './ride'
import { sound } from './sound'
import { SideBike } from './side-bike'
import { Sprite } from './sprites'
import { ui } from './text'
import { Quit } from './ride-scene'

// The tubes of the fist over the club, as the picture has them.
const tubes = [
  'M1868.3 352.5L1867.5 324.7C1850 305.8 1840.5 273.3 1840.5 253.3C1840.8 238.3 1850.8 231.3 1864.7 232.2L1867.3 234.3C1868.3 220.8 1880 214.2 1893.3 216L1896.3 214.3C1900 203.3 1908.3 200.3 1916.7 201C1923.7 201.7 1927 205.8 1928.7 208.7C1934.2 201.3 1941.7 198.7 1948.7 199.7C1956.7 201.7 1959.7 208.3 1961 215.8L1965.8 241.3',
  'M1870.7 237.5L1882.7 273.7C1883.3 282 1876.7 285 1870 285.3C1861.7 285 1857.5 273.3 1852.7 262.5',
  'M1898 219.7L1909.3 264.2C1910 273.7 1903.3 279.2 1896 279.3C1888.3 278.3 1884.7 275.8 1883.7 273.3',
  'M1928 211L1937 247.3',
  'M1910.7 266.7C1914 270 1917.7 271.2 1922.7 271.3',
  'M1956.7 272.7L1946.7 275.7C1933.3 278.7 1925.3 269.2 1924.2 259.7C1924.2 254.3 1928 252.5 1933.3 251.3L1964.2 244.2C1973.7 243.3 1976 250.8 1977.7 257L1983.3 273.3C1984.3 286.7 1977 295 1971.7 300.3L1951 322L1951.8 351.7',
  'M1950.3 270.7L1958.3 265.3',
  'M1953 279L1956.7 284.3',
  'M1935.8 278.7C1919.2 282 1906.7 294.2 1906.2 307.7',
  'M1867.5 324C1871.7 325.3 1875.8 326.7 1879.7 327.3C1888.3 328.7 1895.3 325.3 1901.3 321.3',
  'M1912.7 319.3C1917.5 323 1926.7 326 1934.7 326.5',
].join('')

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
    side = new SideBike(),
    npc = new Sprite('npc'),
    neighbours = new Sprite('crowd')
  await Promise.all([walk.ready, mount.ready, side.ready, npc.ready, neighbours.ready])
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
    goal.hidden = true
    pauser()
    const word = await spot.act()
    if (word) return leave(word)
    goal.textContent = options.goal()
    goal.hidden = false
    pauser(() => void menu())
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
      { kind: 'panel', title: tr(ui.paused), cancel: 'go', pad: true }
    )
    if (answer === 'menu') return leave('quit')
    old = A | B | SOLO
    playing(true)
    busy = false
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.code === 'Escape') void menu()
    if ((e.code === 'ArrowUp' || e.code === 'KeyW') && !e.repeat && near && !busy) void use(near)
  }
  window.addEventListener('keydown', onKey)
  pauser(() => void menu())
  const fist = new Path2D(tubes)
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
  function neon(path: Path2D | ((g: CanvasRenderingContext2D) => void), color: string, flicker: number) {
    g.lineCap = g.lineJoin = 'round'
    for (const [w, a] of [
      [16, 0.13],
      [8, 0.3],
      [3.4, 1],
    ]) {
      g.globalAlpha = a * flicker
      g.strokeStyle = w < 4 ? '#fff4fb' : color
      g.lineWidth = w
      if (path instanceof Path2D) {
        g.stroke(path)
        continue
      }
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
      if (ride.moving) side.draw(g, ride.v > 5 ? 1 : 0, ride.x, floor, bikeScale * 1.27, { up, fire: ride.v > 5 })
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
      neon(fist, '#ff4aa8', on)
      lamp(1912, 280, 260, 'rgba(255,60,160,.5)', on)
      lamp(1380, 660, 200, 'rgba(50,240,220,.4)', on * 0.8)
      lamp(1912, 660, 230, 'rgba(255,60,160,.4)', on * 0.8)
    }
    g.globalCompositeOperation = 'source-over'
    if (options.awake) crowd(1)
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
      [ride.moving ? ride.x : bikeAt, 78],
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
  // Neighbours change the leg on every beat of the drums.
  const dancers = [
    [1172, 0, 0],
    [1262, 1, 0],
    [1508, 2, 1],
    [1602, 3, 1],
    [1752, 1, 1],
    [2066, 3, 0],
  ]
  let count = 0,
    phase = 0
  function crowd(up: number) {
    const now = sound.phase()
    if (up === 1 && now < phase - 0.3) count++
    if (up === 1) phase = now
    // A quick change of pose with a little hop, then a held picture.
    const hop = reduced ? 0 : Math.max(0, 1 - now * 5) * 7
    for (const [i, [x, who, flip]] of dancers.entries()) {
      const pose = (count + i) % 2
      neighbours.draw(g, who + pose * 4, x, floor - 34 - hop, 0.5, { flip: !!flip, up })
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
      side.move(dt * 60, ride.v / 6, (ride.v * 60 * dt) / (bikeScale * 1.27), 0, reduced)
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
  sound.air('street')
  await wait(0.3)
  playing(true)
  busy = false
  if (options.hintWalk) hint(tr(padded() ? ui.walkPad : ui.walkHint), 6)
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
  mounting = async () => {}
  if (word === 'quit') throw new Quit()
  return word
}
let mounting: () => Promise<void> = async () => {}
export const mountBike = () => mounting()
