import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  Vector3,
  WebGLRenderer,
  MathUtils,
  CanvasTexture,
  SRGBColorSpace,
} from 'three'
import { wedding, type Ceremony, type PartyMoment } from './wedding.ts'
import { island } from './islands.ts'
import { createRoom, doors, centre } from './rooms.ts'
import { stations } from './room-art.ts'
import { canFly } from './pets.ts'
import { controls } from './controls.ts'
import { avatar, illuminate, shadow } from './actor.ts'
import { pet, seasonNow, type Game } from './game.ts'
import { createPerson, styleFor } from './people.ts'
import { gate } from './toys.ts'
import { cloudPark } from './clouds.ts'
import { createVillage, spots, pins, limit, track } from './village.ts'
import type { Peer, PeerState } from './online.ts'

type Place = keyof typeof spots

const dist = (a: { x: number; z: number }, b: readonly number[]) => Math.hypot(a.x - b[0], a.z - b[1])
const angle = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
const clamp = MathUtils.clamp
const winter = seasonNow() === 0
function sky(palette = ['#52bafa', '#a4e7ff', '#fff0dd'], dots = false) {
  const bg = document.createElement('canvas')
  bg.width = dots ? 512 : 8
  bg.height = 512
  const ctx = bg.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, palette[0])
  grad.addColorStop(0.38, palette[1])
  grad.addColorStop(0.7, palette[2])
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, bg.width, 512)
  if (dots) {
    ctx.fillStyle = '#fff6'
    for (let i = 0; i < 18; i++)
      for (let j = 0; j < 20; j++) {
        const left = i * 32 + (j % 2) * 16
        const top = 30 * j + 9
        ctx.beginPath()
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4,
            r = k % 2 ? 1.44 : 4.71
          ctx.lineTo(left + r * Math.cos(a), top + r * Math.sin(a))
        }
        ctx.fill()
      }
  }
  const texture = new CanvasTexture(bg)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function world(
  canvas: HTMLCanvasElement,
  g: Game,
  ui: {
    landed: () => void
    returned: () => void
    party: (moment: PartyMoment) => void
    trail: (count: number, total: number, time: number, finished: boolean, direction: number) => void
    paused: () => boolean
    action: (key: string) => void
    near: (key: string) => void
    progress: (n: number, total: number, time: number) => void
    won: (game: 'park' | 'race', score: number) => void
    sfx: (name: string) => void
  },
) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  const scene = new Scene()
  const outdoors = sky(),
    indoors = sky(['#ceadef', '#ffe2d6', '#f3bece'], true)
  scene.background = outdoors
  scene.fog = new Fog(0xbdeaff, 32, 104)
  const camera = new PerspectiveCamera(55, 1, 0.075, 150)
  illuminate(scene)
  const village = createVillage(seasonNow())
  let room: ReturnType<typeof createRoom> | undefined
  let shore: ReturnType<typeof island> | undefined
  const nightSky = sky(['#261e66', '#8055bd', '#ffa7c5'])
  const daySky = sky(['#4dbeff', '#9befff', '#fff498'])
  const courses: ReturnType<typeof cloudPark>[] = []
  let clouds: ReturnType<typeof cloudPark> | undefined,
    cloudLevel = 0,
    standing = 0,
    safeCloud = 0
  const goal = gate()
  goal.visible = false
  scene.add(village.root, goal)
  const [x, z] = spots.spawn
  const state: PeerState = {
    x,
    area: 0,
    y: 0,
    z,
    yaw: 0,
    speed: 0,
    jump: false,
    wave: true,
    dance: false,
    style: g.style,
    active: g.active,
    total: g.pets.length,
    ride: 0,
    pet: pet(g) || { kind: 0, stage: 0, wear: 0 },
  }
  let player = avatar(g.style, pet(g), 0, true)
  scene.add(player.root)
  let t = 0,
    vy = 0,
    floor = 0,
    wave = 2,
    dance = 0,
    last = performance.now(),
    isMoving = false
  let checkpoint = 0,
    timer = 0,
    gateIndex = 0,
    flight = 8.9,
    near = '',
    park = false,
    racing = false,
    jumpQueue = 0
  let previousSafe = [x, z] as number[]
  const keys = controls(canvas, ui.paused, tap, () => ui.action(near || 'map'))
  const cam = keys.input
  const axis = new Vector3(),
    desired = new Vector3(),
    screen = new Vector3()
  function size() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Math.sqrt(2450000 / (w * h)), 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w < h ? 64 : 55
    camera.updateProjectionMatrix()
  }
  size()
  window.addEventListener('resize', size)

  const paths = [
    [
      [-4, 9],
      [-6, 4],
      [-6, -6],
      [-4, -10],
      [4, -10],
      [6, -6],
      [6, 5],
      [4, 9],
    ],
    [
      [-8, 0],
      [-4, 0],
      [-4, 4],
      [4, 4],
      [4, 0],
      [8, 0],
      [4, 0],
      [4, -4],
      [-4, -4],
      [-4, 0],
    ],
    [
      [-12, 17],
      [-17, 17],
      [-17, -17],
      [17, -17],
      [17, 17],
    ],
    [
      [0, -11],
      [0, -5],
      [4, -5],
      [4, 5],
      [0, 7],
      [-4, 5],
      [-4, -6],
    ],
    [
      [-4, 11],
      [-3, 14],
      [4, 14],
      [4, 8],
      [4, 4],
      [-4, 4],
    ],
  ]
  const npcs = Array.from({ length: 16 }, (_, i) => {
    const doll = createPerson(styleFor(i + 1))
    const path = paths[i % paths.length]
    const n = Math.floor(i * 1.295) % path.length
    const base = shadow(0.48, 0.4)
    doll.root.add(base)
    doll.root.position.set(path[n][0], 0, path[n][1])
    village.root.add(doll.root)
    return { doll, path, n, wait: i * 0.25, reverse: i % 2 === 1, excited: 0 }
  })
  let celebration: ReturnType<typeof wedding> | undefined
  function endParty() {
    if (!celebration) return
    celebration.dispose()
    celebration = undefined
    village.foreground.visible = true
    for (const npc of npcs) npc.doll.root.visible = true
    party = -10
    pose()
    cameraUpdate()
  }
  function ceremony(plan: Ceremony) {
    teleport('wedding')
    celebration = wedding(plan, (moment) => {
      if (moment === 'end') endParty()
      if (moment === 'confetti') {
        cheer()
        sparks.position.set(10.731, 1.591, 7)
      }
      ui.party(moment)
    })
    for (const npc of npcs) npc.doll.root.visible = false
    village.foreground.visible = false
    scene.add(celebration.root)
    keys.clear()
  }
  function stroll(dt: number) {
    for (const [i, npc] of npcs.entries()) {
      const { doll, path } = npc,
        p = doll.root.position
      const d = Math.hypot(p.x - state.x, p.z - state.z)
      const point = path[npc.n]
      const dx = point[0] - p.x,
        dz = point[1] - p.z,
        len = Math.hypot(dx, dz)
      const hello = d < 2.3 || npc.excited > t
      const speed = 0.8 + (i % 5) * 0.12
      const moving = !hello && npc.wait <= 0 && len > 0.08
      const heading = hello ? Math.atan2(state.x - p.x, state.z - p.z) : Math.atan2(dx, dz)
      if (hello || moving) doll.root.rotation.y = angle(doll.root.rotation.y, heading, Math.min(1, dt * 6))
      if (moving) {
        p.x += ((dt * dx) / len) * speed
        p.z += ((dt * dz) / len) * speed
      } else if (npc.wait > 0) npc.wait -= dt
      else if (!hello) {
        npc.wait = 0.2 + ((i * 3 + npc.n) % 4)
        npc.n = (npc.n + path.length + (npc.reverse ? -1 : 1)) % path.length
      }
      doll.animate(t + i, 0.32 * Number(moving), false, hello, false, npc.excited > t)
    }
  }

  type Visitor = { target: Peer; model: ReturnType<typeof avatar>; value: PeerState; id: string }
  const guests = new Map<number, Visitor>()
  let localId = 0
  function peers(list: Peer[], self = 0) {
    localId = self
    const owner = state.home?.owner
    if (room && owner) {
      const host = list.find((p) => p.id === owner)
      if (!host) {
        leave()
        ui.returned()
      } else if (
        host.home &&
        !host.home.owner &&
        JSON.stringify([host.home.layout, host.home.wall]) !== JSON.stringify([state.home!.layout, state.home!.wall])
      ) {
        state.home = { ...host.home, owner }
        redecorate()
        ui.returned()
      }
    }
    for (const [id, visitor] of guests)
      if (!list.some((p) => p.id === id)) {
        visitor.model.dispose()
        guests.delete(id)
      }
    for (const p of list) {
      const id = JSON.stringify([p.style, p.pet, p.ride, p.total === 0])
      const old = guests.get(p.id)
      if (old && old.id === id) {
        old.target = p
        continue
      }
      old?.model.dispose()
      const model = avatar(p.style, p.total ? p.pet : undefined, p.ride, false)
      scene.add(model.root)
      guests.set(p.id, { target: p, model, value: { ...p }, id })
    }
  }
  function visitors(dt: number) {
    for (const { model, target, value } of guests.values()) {
      model.root.visible = !celebration && !room?.focus && state.area === (target.area ?? (target.x > 60 ? 1 : 0))
      if (state.area === 7 && model.root.visible)
        model.root.visible = (state.home?.owner || localId) === (target.home?.owner || target.id)
      if (!model.root.visible) continue
      const k = Math.hypot(target.x - value.x, target.z - value.z) > 4 ? 1 : 1 - Math.exp(-dt * 17)
      const { x, y, z, yaw } = value
      Object.assign(value, target, {
        x: x + (target.x - x) * k,
        y: y + (target.y - y) * k,
        z: z + (target.z - z) * k,
        yaw: angle(yaw, target.yaw, k),
      })
      // Separate friends who step through the same portal at once.
      const close = Math.hypot(value.x - state.x, value.z - state.z)
      const spread = 2.15 * Math.max(0, 1 - close / 2)
      if (spread) {
        const a = (target.id * Math.PI) / 3
        model.pose(
          { ...value, x: value.x + Math.cos(a) * spread, z: value.z + Math.sin(a) * spread },
          t,
          park ? value.y : 0,
        )
      } else model.pose(value, t, park ? value.y : 0)
    }
  }
  const particles = new Float32Array(530 * 3)
  for (let i = 0; i < particles.length; i++) particles[i] = (Math.random() - 0.5) * 36
  const snowGeo = new BufferGeometry()
  snowGeo.setAttribute('position', new Float32BufferAttribute(particles, 3))
  const snow = new Points(
    snowGeo,
    new PointsMaterial({ size: 0.058, opacity: 0.83, transparent: true, depthWrite: false, color: 0xffffff }),
  )
  if (winter) scene.add(snow)
  const sparks = new Group()
  const square = new PlaneGeometry(0.09, 0.17)
  const paints = [0xff427e, 0xffd341, 0x24e6e8, 0x945cff, 0xaeff52].map(
    (color) => new MeshBasicMaterial({ color, side: 2 }),
  )
  for (let i = 0; i < 96; i++) sparks.add(new Mesh(square, paints[i % 5]))
  scene.add(sparks)
  let party = -10
  function cheer() {
    party = t
    wave = t + 1.9
    sparks.position.set(state.x, state.y + 1, state.z)
  }
  function effects() {
    snow.visible = village.root.visible
    if (winter && snow.visible) {
      const a = snowGeo.attributes.position
      for (let i = 0; i < a.count; i++) {
        const j = i * 3
        a.setXYZ(
          i,
          particles[j] + Math.sin(t + i) * 0.37,
          16 - ((particles[j + 1] + 18 + t * (0.62 + (i % 4) * 0.19)) % 19),
          particles[j + 2],
        )
      }
      a.needsUpdate = true
      snow.position.copy(camera.position)
    }
    const age = t - party
    sparks.visible = age < 2
    if (sparks.visible)
      sparks.children.forEach((s, i) => {
        const r = age * (1 + (i % 6) * 0.42)
        s.position.set(Math.sin(i * 31.7) * r, age * (3 + (i % 11) * 0.51) - age * age * 4.6, Math.cos(i * 31.7) * r)
        s.rotation.set(age * 6 + i, age * 8, age * 5)
      })
  }
  let landing: { x: number; z: number } | undefined
  function land() {
    if (state.ride !== 4 || landing) return
    // Find a local clear spot even when the child taps land above a roof or river.
    for (let d = 0; d < 14; d += 0.6)
      for (let i = 0; i < 24; i++) {
        const x = state.x + d * Math.cos(i * piStep),
          z = state.z + d * Math.sin(i * piStep)
        if (!(shore ?? village).blocked(x, z, 0.94)) {
          landing = { x, z }
          return
        }
      }
    landing = { x: previousSafe[0], z: previousSafe[1] }
  }
  const piStep = Math.PI / 12
  const airborne = () => state.ride === 2 || state.ride === 4
  function refresh(ride = state.ride) {
    if (ride === 4 && !canFly(pet(g))) ride = 0
    const wasAir = airborne()
    if (ride !== 4) landing = undefined
    if (ride === 3 && pet(g)?.stage !== 2) ride = 0
    if (park || room) ride = 0
    if (racing) ride = 1
    player.dispose()
    state.ride = ride
    state.style = g.style
    state.pet = pet(g) || { kind: 0, stage: 0, wear: 0 }
    state.total = g.pets.length
    state.active = g.active
    player = avatar(g.style, pet(g), ride, true)
    scene.add(player.root)
    if (!airborne() && !park && !room && (shore ?? village).blocked(state.x, state.z)) {
      state.x = previousSafe[0]
      state.z = previousSafe[1]
    }
    if (!park && (!wasAir || !airborne())) {
      state.y = vy = floor = 0
    }
    if (airborne() && !wasAir) flight = ride === 2 ? 9 : 6
    pose()
  }
  function pose() {
    state.wave = t < wave
    state.dance = t < dance && !isMoving
    state.jump = state.y > floor + 0.05 && !airborne()
    player.root.visible = !room?.focus && !celebration
    player.pose(state, t, floor)
  }
  let reach = 0
  function cameraUpdate(dt = 0) {
    const air = airborne()
    const extra = air ? (state.ride === 4 ? 2.45 : 5) : state.ride ? 2 : 0
    const pitch = clamp(cam.pitch + (park ? 0.22 : air ? 0.3 : state.ride ? 0.1 : 0), 0.02, 1.3)
    const r = (room ? Math.max(6, 5.25 / camera.aspect) : 6.25 + extra) * cam.zoom
    axis.set(state.x, (park ? floor + 1.48 : state.y * 0.59 + 2.03) + (air ? state.y * 0.41 : 0), state.z)
    desired
      .set(Math.sin(cam.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(cam.yaw) * Math.cos(pitch))
      .multiplyScalar(r)
      .add(axis)
    const clear = village.root.visible ? clamp(village.cameraDistance(axis, desired), 1.2, r) : r
    // Pull in before scenery covers the rider. Ease back out after passing it.
    reach = !dt || !village.root.visible || clear <= reach ? clear : MathUtils.damp(reach, clear, 9, dt)
    camera.position.lerpVectors(axis, desired, reach / r)
    shore?.clearView(axis, camera.position)
    camera.lookAt(axis)
    room?.update(t, camera)
    camera.updateMatrixWorld()
    scene.fog!.color.copy(park ? pink : shore?.night ? violet : blue)
  }
  const violet = new Color(0x9861cb),
    pink = new Color(0xffccfa),
    blue = new Color(0xbdeaff)

  function project(x: number, y: number, z: number) {
    screen.set(x, y, z).project(camera)
    if (screen.z >= 1 || screen.z < 0 || Math.abs(screen.x) > 1.06 || Math.abs(screen.y) > 1.1) return
    return [((screen.x + 1) * innerWidth) / 2, ((1 - screen.y) * innerHeight) / 2] as const
  }
  const targets = new Map<string, readonly number[]>()
  function locate() {
    targets.clear()
    if (celebration) return
    let closest = '',
      best = 3.15
    const target = (key: string, x: number, y: number, z: number, d: number) => {
      const xy = project(x, y, z)
      if (xy) targets.set(key, [...xy, d])
    }
    if (room?.focus === 'decorate') {
      stations.forEach(([x, z, yaw], i) => {
        const front = centre(x, z, yaw, 0.436)
        target('slot:' + i, front.x, 1.56, front.z, 0)
      })
    } else if (room && !room.focus) {
      for (const pin of room.sites) {
        const { key, x, z, y } = pin
        const d = Math.hypot(x - state.x, z - state.z)
        if (d < best) {
          best = d
          closest = key
        }
        if (key !== 'leave') target(key, x, y, z, d)
      }
    }
    if (village.root.visible && !racing && !airborne()) {
      doors.forEach(({ x, z }, i) => {
        const d = Math.hypot(x - state.x, z - state.z)
        if (d < best) {
          best = d
          closest = 'house:' + i
        }
        if (d < 12) target('house:' + i, x, 2.85, z, d)
      })
      for (const [key, p] of Object.entries(spots)) {
        if (key === 'spawn') continue
        const d = dist(state, p)
        if (d < best) {
          best = d
          closest = key
        }
        const pin = pins[key as keyof typeof pins]
        if (pin && d < 21) target(key, pin[0], pin[1], pin[2], d)
      }
      npcs.forEach(({ doll }, i) => {
        const { x, z } = doll.root.position
        const d = Math.hypot(x - state.x, z - state.z)
        if (d < best && d < 2.3) {
          best = d
          closest = 'npc' + i
        }
        if (d < 12) target('npc' + i, x, 2.32, z, d)
      })
    }
    if (!racing)
      for (const [id, { value: p, model }] of guests)
        if (model.root.visible)
          target(
            'peer' + id,
            model.root.position.x,
            p.y + 2.55,
            model.root.position.z,
            Math.hypot(p.x - state.x, p.z - state.z),
          )
    if (!racing && !room?.focus && player.friend && state.ride < 3) {
      const p = player.friend.getWorldPosition(axis)
      target('myPet', p.x, p.y + 0.67, p.z, 0)
    }
    if (closest !== near) {
      near = closest
      ui.near(near)
    }
  }
  function tap(x: number, y: number) {
    if (ui.paused()) return
    let choice = '',
      best = 1.1
    for (const [k, [sx, sy, d]] of targets) {
      const h = k === 'myPet' ? 40 : Math.max(26, (innerHeight * 0.9) / (d + 4))
      const weight = Math.hypot((sx - x) / (0.5 * h + 13), (sy - y + (k === 'myPet' ? 0 : h)) / (h + 12))
      if (weight < best) {
        choice = k
        best = weight
      }
    }
    if (choice) ui.action(choice)
    else if (Math.abs(x - innerWidth / 2) < innerHeight * 0.105 && y > innerHeight * 0.45 && y < innerHeight * 0.84)
      ui.action('emotes')
  }
  function teleport(place: Place, mode?: 'race' | 'park', level = 0) {
    endParty()
    dance = 0
    party = -10
    room?.dispose()
    shore?.dispose()
    shore = undefined
    room = undefined
    scene.background = outdoors
    racing = mode === 'race'
    park = mode === 'park'
    village.root.visible = !park
    state.area = park ? level + 1 : 0
    state.home = undefined
    standing = safeCloud = 0
    if (clouds) clouds.root.visible = false
    if (park) {
      cloudLevel = level
      clouds = courses[level] ??= cloudPark(level)
      if (!clouds.root.parent) scene.add(clouds.root)
      clouds.root.visible = true
      clouds.reset()
    }
    goal.visible = racing
    checkpoint = timer = gateIndex = 0
    cam.pitch = 0.19
    cam.zoom = 1
    keys.clear()
    ;[state.x, state.z] = park ? [90, 0] : spots[place]
    state.y = vy = floor = jumpQueue = 0
    state.speed = 0
    const heading =
      place === 'fish' || place === 'advent' || place === 'mall' || place === 'wedding'
        ? -Math.PI / 2
        : place === 'games' || place === 'hospital' || place === 'home'
          ? Math.PI / 2
          : 0
    cam.yaw = heading
    state.yaw = heading + Math.PI
    if (!park) previousSafe = [state.x, state.z]
    refresh(racing ? 1 : 0)
    if (racing) nextGate()
    if (park) ui.progress(0, clouds!.tiles.length - 1, 0)
    cameraUpdate()
    locate()
  }
  function travel(area: 5 | 6) {
    teleport('spawn')
    village.root.visible = false
    shore = island(area)
    scene.add(shore.root)
    scene.background = shore.night ? nightSky : daySky
    state.area = area
    state.x = 0
    state.z = 12
    state.yaw = Math.PI
    previousSafe = [state.x, state.z]
    cam.yaw = 0
    cam.pitch = 0.24
    cameraUpdate()
    locate()
  }
  function redecorate() {
    const focused = room?.focus === 'decorate'
    room?.dispose()
    if (state.area === 7 && !state.home?.owner) state.home = { layout: g.room, wall: g.wall, owner: 0 }
    room = createRoom(state.area!, state.home?.layout ?? g.room, state.home?.wall ?? g.wall)
    if (room.blocked(state.x, state.z)) {
      state.x = 0
      state.z = 2.14
    }
    scene.add(room.root)
    if (focused) room.inspect('decorate')
  }
  function enter(area: number, home?: PeerState['home']) {
    teleport('home')
    village.root.visible = false
    state.area = area
    state.home = home
    scene.background = indoors
    state.x = 0
    state.z = 2.14
    state.yaw = 0
    cam.yaw = 0
    cam.pitch = 0.382
    cam.zoom = 1.22
    redecorate()
    cameraUpdate()
    locate()
  }
  function faceItem(key: string) {
    const pin = room?.sites.find((site) => site.key === key)
    if (!pin) return
    const front = centre(pin.x, pin.z, pin.yaw, 2.656)
    if (!room!.blocked(front.x, front.z)) {
      state.x = front.x
      state.z = front.z
      state.yaw = pin.yaw + Math.PI
      cam.yaw = pin.yaw
      cam.zoom = 1.1
      cam.pitch = 0.24
    }
    cameraUpdate()
    locate()
  }
  function leave() {
    const outside = doors[(state.area ?? 0) - 8]
    teleport('home')
    if (!outside) return
    const front = centre(outside.x, outside.z, outside.yaw, 1.81)
    if (!village.blocked(front.x, front.z)) {
      state.x = front.x
      state.z = front.z
      previousSafe = [state.x, state.z]
      cam.yaw = state.yaw = outside.yaw
      cameraUpdate()
      locate()
    }
  }
  function meet(friend: Peer) {
    if (friend.area && friend.area >= 7 && friend.area < 8 + doors.length) {
      const owner = friend.home?.owner || friend.id
      enter(friend.area, friend.area === 7 && friend.home && owner !== localId ? { ...friend.home, owner } : undefined)
      return
    }
    if (friend.area === 5 || friend.area === 6) {
      travel(friend.area)
      return
    }
    if (friend.x > 60) {
      teleport('park', 'park', Math.max(0, Math.min(3, (friend.area || 1) - 1)))
      return
    }
    // Always land on a path or open ground, even if a friend is flying.
    teleport('spawn')
    for (let distance = 2.6; distance < 14; distance += 1.1) {
      for (let j = 0; j < 16; j++) {
        const yaw = friend.yaw + (j * Math.PI) / 8
        const x = friend.x + distance * Math.sin(yaw)
        const z = friend.z + distance * Math.cos(yaw)
        if (village.blocked(x, z, 0.65)) continue
        state.x = x
        state.z = z
        previousSafe = [x, z]
        cam.yaw = yaw
        state.yaw = yaw + Math.PI
        wave = t + 2
        return
      }
    }
  }
  function nextGate() {
    const [x, z] = track[(gateIndex + 1) % track.length]
    const [a, b] = track[gateIndex]
    goal.position.set(x, 0, z)
    goal.rotation.y = Math.atan2(a - x, b - z)
    cam.yaw = Math.atan2(state.x - x, state.z - z)
    ui.progress(gateIndex, track.length, timer)
  }
  function drive(dt: number) {
    const terrain = shore ?? village
    if (landing) {
      const dx = landing.x - state.x,
        dz = landing.z - state.z,
        d = Math.hypot(dx, dz)
      const part = d > 0.05 ? Math.min(1, (dt * 7) / d) : 1
      state.x += dx * part
      state.z += dz * part
      state.speed = 0
      if (d < 0.1) state.y = Math.max(0, state.y - dt * Math.min(11, 2 + 1.9 * state.y))
      else state.y = Math.max(state.y, terrain.heightAt(state.x, state.z) + 0.68)
      if (state.y <= 0 && d < 0.1) {
        landing = undefined
        keys.clear()
        refresh(3)
        ui.landed()
      }
      return
    }
    if (park) state.x += clouds!.update(dt, standing)
    const input = keys.read(dt)
    let { x, z } = input
    const length = Math.hypot(x, z)
    const power = Math.min(1, length)
    isMoving = length > 0.085
    if (isMoving) {
      wave = 0
      dance = 0
    }
    const air = airborne()
    if (air) {
      flight = clamp(flight + dt * 9 * (Number(input.held) - Number(input.down)), 1.9, 20)
      state.y = MathUtils.damp(state.y, Math.max(flight, terrain.heightAt(state.x, state.z) + 1.2), 4, dt)
    }
    if (input.jump && !racing) jumpQueue = 0.14
    cam.jump = false
    if (jumpQueue > 0 && !air && !racing && state.y <= floor + 0.01 && vy === 0) {
      vy = 8.8
      jumpQueue = 0
      ui.sfx('jump')
    }
    jumpQueue -= dt
    state.speed = MathUtils.damp(state.speed, isMoving ? power : 0, 20, dt)
    if (isMoving) {
      const yaw = Math.atan2(x, z) + cam.yaw
      state.yaw = angle(state.yaw, yaw, Math.min(1, 14 * dt))
      const step = dt * power * (racing && input.held ? 17 : park ? 5.8 : [5.5, 12, 15, 9, 12.5][state.ride])
      x = state.x + Math.sin(yaw) * step
      z = state.z + Math.cos(yaw) * step
      if (park) {
        state.x = x
        state.z = z
      } else if (room) {
        if (!room.blocked(x, state.z)) state.x = x
        if (!room.blocked(state.x, z)) state.z = z
      } else {
        const radius = state.ride && !terrain.blocked(state.x, state.z, 0.75) ? 0.75 : 0.39
        const allowed = (a: number, b: number) =>
          (shore ? Math.hypot(a, b) < 23 : Math.max(Math.abs(a), Math.abs(b)) < limit) &&
          (air || !terrain.blocked(a, b, radius))
        if (allowed(x, state.z)) state.x = x
        if (allowed(state.x, z)) state.z = z
        if (!air) {
          previousSafe[0] = state.x
          previousSafe[1] = state.z
        }
      }
    }
    if (air) state.y = Math.max(state.y, terrain.heightAt(state.x, state.z) + 0.68)
    if (!air) {
      const before = state.y
      vy -= 21 * dt
      state.y += vy * dt
      if (park) {
        const tiles = clouds!.tiles
        const i = tiles.findIndex(
          ({ x, y, z, w, life }) =>
            life > 0.03 &&
            Math.max(Math.abs(state.x - x), Math.abs(state.z - z)) <
              (w * (life > 0.42 ? 0.7 + life * 0.3 : life * 1.96)) / 2 + 0.15 &&
            before >= y - 0.01,
        )
        standing = -1
        if (i >= 0 && state.y <= tiles[i].y && vy <= 0) {
          standing = i
          state.y = floor = tiles[i].y
          vy = 0
          if (i > checkpoint) {
            checkpoint = i
            if (tiles[i].safe) safeCloud = i
            ui.sfx('ok')
            ui.progress(i, tiles.length - 1, 0)
            if (i === tiles.length - 1) {
              const level = cloudLevel
              teleport('park')
              ui.won('park', level)
            }
          }
        } else if (state.y < floor - 2.6) {
          clouds!.reset()
          checkpoint = standing = safeCloud
          const c = tiles[checkpoint]
          state.x = c.x
          state.z = c.z
          state.y = floor = c.y
          vy = jumpQueue = 0
          cam.yaw = 0
          ui.progress(checkpoint, tiles.length - 1, 0)
          ui.sfx('back')
        }
      } else if (state.y <= 0) state.y = vy = 0
    }
    if (racing) {
      if (isMoving || timer) timer += dt
      const finish = track[(gateIndex + 1) % track.length]
      const prev = track[gateIndex]
      const along = prev[0] === finish[0] ? 'z' : 'x'
      const short = Math.abs(state[along] - finish[along === 'z' ? 1 : 0])
      if (short < 0.8 && dist(state, finish) < 3.05) {
        ui.sfx('ok')
        if (++gateIndex === track.length) {
          const time = timer
          teleport('race')
          ui.won('race', time)
        } else nextGate()
      } else ui.progress(gateIndex, track.length, timer)
    }
  }
  function frame(now: number) {
    const dt = clamp((now - last) / 1000, 0, 0.05)
    last = now
    t += dt
    if (!ui.paused() && !room?.focus && !celebration) {
      drive(dt)
      if (shore) {
        const { count, total, time, finished, direction } = shore.update(
          dt,
          state.x,
          state.y,
          state.z,
          cam.yaw,
          isMoving,
        )
        ui.trail(count, total, time, finished, direction)
      }
    }
    if (village.root.visible) {
      if (!celebration) stroll(dt)
      village.update(t)
    }
    visitors(dt)
    pose()
    if (celebration) {
      celebration.update(ui.paused() ? 0 : dt, camera)
      camera.updateMatrixWorld()
    } else cameraUpdate(dt)
    effects()
    renderer.render(scene, camera)
    locate()
    requestAnimationFrame(frame)
  }
  function photo() {
    renderer.render(scene, camera)
    const c = document.createElement('canvas')
    c.width = Math.round(640 * Math.min(camera.aspect, 1))
    c.height = Math.round(640 * Math.min(1 / camera.aspect, 1))
    c.getContext('2d')!.drawImage(canvas, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.79)
  }
  pose()
  cameraUpdate()
  requestAnimationFrame(frame)
  return {
    state,
    land,
    refresh,
    teleport,
    meet,
    enter,
    leave,
    redecorate,
    faceItem,
    travel,
    get shore() {
      return shore
    },
    get room() {
      return room
    },
    peers,
    targets,
    cheer,
    photo,
    ceremony,
    endParty,
    get celebrating() {
      return !!celebration
    },
    pause: keys.clear,
    light: village.light,
    get courseLevel() {
      return cloudLevel
    },
    get park() {
      return park
    },
    get racing() {
      return racing
    },
    wave(i = -1) {
      wave = t + 3
      state.yaw = cam.yaw
      if (npcs[i]) npcs[i].excited = t + 5
    },
    dance(i = -1) {
      dance = t + 12
      state.yaw = cam.yaw
      if (npcs[i]) npcs[i].excited = t + 12
    },
    descend: (on: boolean) => {
      cam.down = on
    },
  }
}
