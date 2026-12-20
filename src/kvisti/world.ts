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
import { controls } from './controls.ts'
import { avatar, illuminate, shadow } from './actor.ts'
import { pet, seasonNow, type Game } from './game.ts'
import { createPerson, styleFor } from './people.ts'
import { cloudPark, gate, islands } from './toys.ts'
import { createVillage, spots, pins, limit, track } from './village.ts'
import { Kit } from './village-kit.ts'
import type { Peer, PeerState } from './online.ts'

type Place = keyof typeof spots

const dist = (a: { x: number; z: number }, b: readonly number[]) => Math.hypot(a.x - b[0], a.z - b[1])
const angle = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
const clamp = MathUtils.clamp
const winter = seasonNow() === 0
function sky() {
  const bg = document.createElement('canvas')
  bg.width = 8
  bg.height = 512
  const ctx = bg.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, '#52bafa')
  grad.addColorStop(0.38, '#a4e7ff')
  grad.addColorStop(0.7, '#fff0dd')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 8, 512)
  const texture = new CanvasTexture(bg)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function world(
  canvas: HTMLCanvasElement,
  g: Game,
  ui: {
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
  scene.background = sky()
  scene.fog = new Fog(0xbdeaff, 32, 104)
  const camera = new PerspectiveCamera(55, 1, 0.075, 150)
  illuminate(scene)
  const village = createVillage(seasonNow())
  const clouds = cloudPark(),
    goal = gate()
  const finish = new Kit()
  finish.shape('star', 0xffc127, 0, 0, 0, 1.8, 1.8, 0.5)
  const star = finish.finish()
  star.position.set(90, 4, -23)
  clouds.add(star)
  goal.visible = clouds.visible = false
  scene.add(village.root, clouds, goal)

  const [x, z] = spots.spawn
  const state: PeerState = {
    x,
    y: 0,
    z,
    yaw: 0,
    speed: 0,
    jump: false,
    wave: true,
    dance: false,
    style: g.style,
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
  let partyGuest = -1
  let partyUntil = 0
  function ceremony(index: number) {
    partyGuest = index
    partyUntil = t + 13
    dance = partyUntil
    state.x = 10.4
    state.z = 7.6
    state.yaw = cam.yaw = -Math.PI / 2
    cam.pitch = 0.15
    cam.zoom = 0.83
    cheer()
  }
  function stroll(dt: number) {
    for (const [i, npc] of npcs.entries()) {
      const { doll, path } = npc,
        p = doll.root.position
      if (i === partyGuest) {
        if (t < partyUntil) {
          p.set(10.4, 0.1, 6.4)
          doll.root.rotation.y = -Math.PI / 2
          doll.animate(t, 0, false, false, false, true)
          continue
        }
        p.set(path[npc.n][0], 0, path[npc.n][1])
        partyGuest = -1
      }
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
  function peers(list: Peer[]) {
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
      model.root.visible = park === target.x > 60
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
    if (winter) {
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
  function refresh(ride = state.ride) {
    if (ride === 3 && pet(g)?.stage !== 2) ride = 0
    if (park) ride = 0
    if (racing) ride = 1
    player.dispose()
    state.ride = ride
    state.style = g.style
    state.pet = pet(g) || { kind: 0, stage: 0, wear: 0 }
    state.total = g.pets.length
    player = avatar(g.style, pet(g), ride, true)
    scene.add(player.root)
    if (ride !== 2 && !park && village.blocked(state.x, state.z)) {
      state.x = previousSafe[0]
      state.z = previousSafe[1]
    }
    if (!park) {
      state.y = vy = floor = 0
    }
    if (ride === 2) flight = 9
    pose()
  }
  function pose() {
    state.wave = t < wave
    state.dance = t < dance && !isMoving
    state.jump = state.y > floor + 0.05 && state.ride !== 2
    player.pose(state, t, floor)
  }
  function cameraUpdate() {
    const air = state.ride === 2
    const extra = air ? 5 : state.ride ? 2 : 0
    const pitch = clamp(cam.pitch + (park ? 0.22 : air ? 0.3 : state.ride ? 0.1 : 0), 0.02, 1.3)
    const r = (6.25 + extra) * cam.zoom
    axis.set(state.x, (park ? floor + 1.48 : state.y * 0.59 + 2.03) + (air ? state.y * 0.41 : 0), state.z)
    if (partyUntil > t && !isMoving) axis.z = 7
    desired
      .set(Math.sin(cam.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(cam.yaw) * Math.cos(pitch))
      .multiplyScalar(r)
      .add(axis)
    const d = park || air ? r : clamp(village.cameraDistance(axis, desired), 1.2, r)
    camera.position.lerpVectors(axis, desired, d / r)
    camera.lookAt(axis)
    camera.updateMatrixWorld()
    scene.fog!.color.copy(park ? pink : blue)
  }
  const pink = new Color(0xffccfa),
    blue = new Color(0xbdeaff)

  function project(x: number, y: number, z: number) {
    screen.set(x, y, z).project(camera)
    if (screen.z >= 1 || screen.z < 0 || Math.abs(screen.x) > 1.06 || Math.abs(screen.y) > 1.1) return
    return [((screen.x + 1) * innerWidth) / 2, ((1 - screen.y) * innerHeight) / 2] as const
  }
  const targets = new Map<string, readonly number[]>()
  function locate() {
    targets.clear()
    let closest = '',
      best = 3.15
    const target = (key: string, x: number, y: number, z: number, d: number) => {
      const xy = project(x, y, z)
      if (xy) targets.set(key, [...xy, d])
    }
    if (!park && !racing && state.ride !== 2) {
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
    if (!racing && player.friend && state.ride !== 3) {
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
  function teleport(place: Place, mode?: 'race' | 'park') {
    partyUntil = 0
    racing = mode === 'race'
    park = mode === 'park'
    village.root.visible = !park
    clouds.visible = park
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
    if (park) ui.progress(0, islands.length - 1, 0)
    cameraUpdate()
    locate()
  }
  function meet(friend: Peer) {
    if (friend.x > 60) {
      teleport('park', 'park')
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
    const input = keys.read(dt)
    let { x, z } = input
    const length = Math.hypot(x, z)
    const power = Math.min(1, length)
    isMoving = length > 0.085
    if (isMoving) {
      wave = 0
      dance = 0
      partyUntil = 0
    }
    const air = state.ride === 2
    if (air) {
      flight = clamp(flight + dt * 9 * (Number(input.held) - Number(input.down)), 1.9, 20)
      state.y = MathUtils.damp(state.y, Math.max(flight, village.heightAt(state.x, state.z) + 1.2), 4, dt)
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
      const step = dt * power * (racing && input.held ? 17 : park ? 5.8 : [5.5, 12, 15, 9][state.ride])
      x = state.x + Math.sin(yaw) * step
      z = state.z + Math.cos(yaw) * step
      if (park) {
        state.x = x
        state.z = z
      } else {
        const radius = state.ride && !village.blocked(state.x, state.z, 0.75) ? 0.75 : 0.39
        const allowed = (a: number, b: number) =>
          Math.max(Math.abs(a), Math.abs(b)) < limit && (air || !village.blocked(a, b, radius))
        if (allowed(x, state.z)) state.x = x
        if (allowed(state.x, z)) state.z = z
        if (!air) {
          previousSafe[0] = state.x
          previousSafe[1] = state.z
        }
      }
    }
    if (air) state.y = Math.max(state.y, village.heightAt(state.x, state.z) + 0.68)
    if (!air) {
      const before = state.y
      vy -= 21 * dt
      state.y += vy * dt
      if (park) {
        const i = islands.findIndex(
          ([a, y, b, w]) => Math.max(Math.abs(state.x - a), Math.abs(state.z - b)) < w / 2 + 0.15 && before >= y - 0.01,
        )
        if (i >= 0 && state.y <= islands[i][1] && vy <= 0) {
          state.y = floor = islands[i][1]
          vy = 0
          if (i > checkpoint) {
            checkpoint = i
            ui.sfx('ok')
            ui.progress(i, islands.length - 1, 0)
            if (i === islands.length - 1) {
              teleport('park')
              ui.won('park', i)
            }
          }
        } else if (state.y < floor - 2.6) {
          ;[state.x, state.y, state.z] = islands[checkpoint]
          floor = state.y
          vy = 0
          cam.yaw = 0
          ui.sfx('back')
        }
        star.rotation.y = t * 1.8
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
    if (!ui.paused()) drive(dt)
    if (!park) {
      stroll(dt)
      village.update(t)
    }
    visitors(dt)
    pose()
    cameraUpdate()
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
    refresh,
    teleport,
    meet,
    peers,
    targets,
    cheer,
    photo,
    ceremony,
    pause: keys.clear,
    light: village.light,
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
