import { homecoming } from './port-homelight'
import { pressure } from './undertow-view'
import { leadResponse, needle } from './port-aftershock'
import { tape as profile } from './profile'
import { gingerStage } from './ginger-stage'
import { isCat, catClose } from './ginger-link'
import { flyingRecords } from './sleeve-rig'
import { lightTrail } from './port-velocity'
import { barge } from './dredger-barge'
import { arrived, berth } from './port-reunion'
import { dredger } from './dredger'
import { encounter } from './port-duel'
import { ferries } from './port-ferry'
import { floatAt, type Deck } from './port-leap'
import { probeArt } from './port-probe-art'
import { fieldObjects } from './port-probe-state'
import { interiors, performances, type Take } from './port-stage'
import type { Landing } from './port-passby'
import { motors } from './port-motors'
import { squall } from './port-weather'
import { patrolView } from './port-patrol-view'
import { beacon, guideLights } from './port-holograms'
import { negative } from './port-negative'
import type { Exposure } from './port-photo'
import { cameraRig } from './port-camera'
import { lens } from './port-lens'
import { contact, castLight } from './port-light'
import { payphones } from './cab-booths'
import { cabRide } from './cab-ride'
import { StreetHost } from './port-host'
import { passengers } from './port-passengers'
import { rangeLights } from './port-range'
import { crowd } from './port-crowd'
import { neighbours } from './street-life'
import { streetScene } from './port-street'
import { witnessLights } from './street-marks'
import { boarding } from './port-boarding'
import { skyline } from './port-train'
import { metro } from './port-metro'
import * as T from 'three'
import { buildArchitecture } from './architecture'
import { loftView, terraces } from './loft-view'
import { createActor, pilotMeter, type ActorMotion, type Gesture } from './actors'
import { horizon } from './horizon'
import { canal, motor, van } from './traffic'
import { blocks, clamp, open, dist, props, sites, turn, tunnel, lineOfSight, type Point } from './port'
import { bit, night, type Tide } from './tide'
import type { Pose } from './street-sprites'

// A dolly may end against a pillar even when the characters see one another.
// Test the whole ray, including the final step to the lens.
function dialogueSight(a: Point, b: Point, extras?: readonly Point[]) {
  const n = Math.ceil(dist(a, b) / 0.135)
  for (let i = 1; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n
    if (!open(x, z, true, 0.08)) return false
    // A rear approach can put a neighbour's face directly over the lens.
    if (extras?.some((q) => q !== a && Math.hypot(q.x - x, q.z - z) < 0.47)) return false
  }
  return true
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
function circle(r: number, color: string, opacity: number, width = 0) {
  const mat = new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: T.DoubleSide })
  mat.forceSinglePass = true
  return new T.Mesh(
    (width ? new T.RingGeometry(r - width, r, 52) : new T.CircleGeometry(r, 28)).rotateX(-Math.PI / 2),
    mat
  )
}
function unit(id: number, pilot = false) {
  const rig = createActor(id, pilot)
  const shadow = contact(1.37, 1.04)
  rig.root.add(shadow)
  rig.root.userData.shadow = shadow
  return rig
}
function stand(
  actor: ReturnType<typeof unit>,
  q: Point,
  yaw: number,
  pose: Gesture,
  tick: number,
  dt: number,
  look?: Point,
  speed?: number,
  support?: Deck,
  respond?: ActorMotion['respond']
) {
  actor.root.position.set(q.x, 0.045, q.z)
  actor.root.rotation.y = yaw
  actor.animate(pose, tick, { dt, look, speed, support, respond })
}
// A new escort has just one breadcrumb, directly under the player.
// Spread the visible figures until their own footsteps separate. Never
// change the actual van, its distance to cover or the saved route.
function formation(game: Tide, bearing: number) {
  const { p } = game
  const group = game.crowd
  if (!group.length) return group
  const occupied: Point[] = [p]
  const positions: Point[] = []
  for (const [index, trail] of group.entries()) {
    const close = occupied.find((a) => dist(a, trail) < 0.94)
    let slot = trail
    if (close) {
      const offset = dist(close, trail)
      const side = Math.PI / 2 - bearing + (index % 2 ? Math.PI : 0)
      const out = offset > 0.001 ? Math.atan2(trail.x - close.x, trail.z - close.z) : side
      const angle = turn(side, out, clamp(offset / 0.94, 0, 1))
      for (const delta of [0, 0.82, -0.82, 1.58, -1.58, 2.4, -2.4, Math.PI]) {
        const direction = angle + delta
        const point = { x: close.x + Math.sin(direction) * 0.97, z: close.z + Math.cos(direction) * 0.97 }
        if (occupied.some((a) => dist(a, point) < 0.9)) continue
        if (p.below ? !tunnel(point.x, point.z, 0.33) : !open(point.x, point.z, game.bridge, 0.33)) continue
        if (
          !p.below &&
          ((game.trafficFree && !game.trafficFree(point.x, point.z)) ||
            sites.some(
              (s) => s.actor !== undefined && s.actor !== p.out && s.actor !== game.crew.hero && dist(s, point) < 0.81
            ))
        )
          continue
        slot = point
        break
      }
    }
    positions.push(slot)
    occupied.push(slot)
  }
  return positions
}
export function createView(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' })
  if (!gl) return
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false, antialias: true })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(59, 1, 0.05, 214)
  camera.layers.enable(2)
  let landing: Landing | undefined
  const follow = cameraRig(camera, reduced)
  const film = lens(renderer)
  let still: ReturnType<typeof negative> | undefined
  const stage = performances(camera, reduced)
  const rooms = interiors(camera, stage, reduced)
  const sky = horizon(scene, renderer, camera)
  const leading = rangeLights(scene, reduced)
  const kitchen = homecoming(scene, reduced)
  const lower = new T.Scene()
  lower.background = new T.Color(0x10213e)
  lower.fog = new T.FogExp2(0x183557, 0.027)
  let sub: ReturnType<typeof metro> | undefined
  let ginger: ReturnType<typeof gingerStage> | undefined
  const people = crowd(scene, reduced)
  const street = streetScene(scene, camera, reduced)
  const witness = witnessLights(scene)
  const traffic = motors(scene)
  const sentinel = dredger(scene)
  const skirmish = encounter(scene)
  const pontoons = ferries(scene)
  const equipment = probeArt(scene)
  const records = flyingRecords(scene)
  const calls = payphones(scene, reduced)
  let taxi: ReturnType<typeof cabRide> | undefined
  const rail = skyline(scene)
  const city = buildArchitecture(scene, blocks, props, terraces)
  const heights = loftView(scene, city.group, reduced)
  const port = canal(),
    bus = van(),
    bike = motor(),
    spring = circle(1, '#ffbd58', 0.86, 0.05),
    pulse = circle(1, '#52ffed', 0.9, 0.05)
  const curve = lightTrail(scene)
  const bikeShadow = contact(1.33, 3.38, 0.95)
  bike.add(bikeShadow)
  // Two diffused strips on the pavement, aligned with the bike but independent of its lean.
  const skirt = new T.Mesh(
    new T.PlaneGeometry(3.1, 4.6).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: { part: { value: new T.Color() }, champ: { value: 0 }, amount: { value: 0 }, phase: { value: 0 } },
      vertexShader: `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;
     uniform vec3 part;uniform float champ,amount,phase;
     void main(){
       float d=abs(v.x);
       float outer=pow(max(0.,1.-abs(v.y)),1.6);
       float sparkle=.78+.22*sin(phase+v.y*9.);
       float core=exp(-19.*abs(d-.27))*.72+exp(-d*d*6.)*.45;
       vec3 glow=part*core*amount+vec3(1.,.51,.06)*champ*exp(-11.*abs(d-.52))*sparkle;
       gl_FragColor=vec4(glow,outer);
     }`,
    })
  )
  const paints = [0x9d80ff, 0xff6b3f, 0xb6ff59]
  scene.add(skirt)
  scene.add(port.fixed, port.closed, port.moving, bus, bike, pulse, spring)
  bus.position.set(13, 0.02, 36.5)
  bus.rotation.y = -Math.PI * 0.5
  let vera: ReturnType<typeof unit> | undefined
  const pier = new StreetHost(berth)
  let ferry: ReturnType<typeof barge> | undefined
  const heroes = [0, 1, 2].map((id) => unit(id, true))
  for (const h of heroes) scene.add(h.root)
  const light = heroes.map((h) => castLight(h.root))
  const markers = sites.map((s, i) => {
    const marker = beacon(i)
    scene.add(marker.group)
    const npc = s.actor !== undefined ? unit([0, 1, 2, 6, 7, 8][s.actor]) : undefined
    if (npc) scene.add(npc.root)
    return { ...marker, npc, host: npc && new StreetHost(s) }
  })
  const partners = [0, 1, 2, 6, 7, 8].map((id) => unit(id))
  for (const a of partners) scene.add(a.root)
  const welcome = boarding(scene, bus, reduced)
  const drones = patrolView(scene, reduced)
  const recoil = pressure(scene, city.group, reduced)
  const arrowPath = guideLights()
  const weather = squall(scene)
  const vec = new T.Vector3()
  let firstBearing = 0,
    formationOrigin: Point | undefined
  let last = 0,
    slows = 0,
    low = false
  function draw(game: Tide, pitch: number, width: number, height: number, take?: Take) {
    const { p, crew } = game,
      t = p.clock
    const dt = clamp(t - last, 0.001, 0.12)
    last = t
    if (dt > 0.05) slows++
    else slows = Math.max(0, slows - 1)
    if (slows > 13) low = true
    const dark = night(p)
    const ratio = Math.min(devicePixelRatio, Math.sqrt((low ? 420000 : 1650000) / (width * height)), 2)
    const w = Math.round(width * ratio),
      h = Math.round(height * ratio)
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)
    if (camera.view?.enabled) camera.clearViewOffset()
    camera.aspect = width / height
    pilotMeter(needle(game, reduced))
    const hero = heroes[crew.hero]
    for (const h of heroes) h.root.visible = h === hero
    if (take?.street === undefined || p.room || p.below) street.reset()
    if (p.room) {
      hero.root.userData.shadow.visible = true
      light[crew.hero](t, dark, true)
      const inside = rooms.draw(game, p.room, hero, take?.dt ?? dt, dark, pitch, take)
      landing = hero.root.userData.step
      film.expose(inside, camera, 0.72, 0, low)
      return
    }
    const set = p.below ? lower : scene
    const residents = p.below ? [] : neighbours(game)
    const visitor = take?.street !== undefined && residents.some((n) => n.id === take.street)
    if (visitor) stage.resume()
    const neighbour =
      !p.ride && !p.below && !game.loft.active && !game.leap.air && !game.battle.active && !game.battle.outcome && !take
        ? residents.find((n) => dist(p, n) < 6.86 && lineOfSight(p, n))
        : undefined
    if (hero.root.parent !== set) set.add(hero.root)
    if (p.below) {
      sub ??= metro(lower)
      sub.update(t, game.swell, p.power, game)
      witness.tunnel(game, lower)
    } else {
      leading(p)
      kitchen(p)
      people.update(game, residents)
      witness.update(game)
      traffic.update(game)
      equipment.update(game)
      records.update(game)
      calls(p)
      pontoons(game, reduced)
      skirmish.update(game, dt, reduced, !!take || game.loft.active)
      sentinel.update(t, dark, p, game.battle.boss, reduced, low, game.battle.pods)
      rail.update(t, dark)
      city.update(t, dark, p)
    }
    if (pulse.parent !== set) {
      set.add(pulse, ...heroes.map((h) => h.root), ...markers.map((m) => m.group))
    }
    const returning = take?.object === 'vera' && arrived(p)
    const rider = take?.rider !== undefined && !p.below && !bit(p.saved, take.rider)
    // Lada speaks for the Works while the workers are still at the gate.
    const lada = p.escort < 0 && !(p.saved & 1) && p.out < 0 && p.job < 0
    const hostHere = (i: number) =>
      !p.below && (i !== 0 || !lada) && sites[i].actor !== crew.hero && sites[i].actor !== p.out
    const speaking = visitor || rider || returning || (take && markers[take.site]?.npc && hostHere(take.site))
    if (!speaking) {
      stage.resume()
      follow(game, pitch, dt, neighbour)
    }
    const greeting = welcome(
      game,
      camera,
      set,
      dt,
      take,
      low,
      rider && take
        ? (actor, position) => {
            const extras = passengers(game).members
            stage.exchange(actor, position, hero, p, { ...take, shot: 'close' }, t, (a, b) =>
              dialogueSight(a, b, extras)
            )
          }
        : undefined
    )
    const focusPlane = street.update(
      game,
      residents,
      hero,
      dt,
      low,
      () => {
        const masks = people.silhouettes()
        for (const car of traffic.cars)
          if (!car.hidden) {
            const along = Math.abs(Math.cos(car.yaw)) > 0.7
            masks.push({ x: car.x, z: car.z, a: along ? 1 : 2.26, b: along ? 2.26 : 1 })
          }
        return masks
      },
      visitor ? take : undefined
    )
    const quiet = !p.below && recoil.update(game, low, pitch)
    arrowPath(
      game,
      set,
      reduced,
      quiet ||
        greeting ||
        !!isCat(game) ||
        catClose(game) ||
        game.loft.active ||
        game.battle.active ||
        !!game.battle.outcome ||
        game.leap.lane >= 0 ||
        !!take ||
        (!p.below && p.radio.on)
    )
    light[crew.hero](t, dark, p.below || game.loft.active || !!take)
    const pose: Pose = p.ride
      ? 'ride'
      : game.flash > 0.22
      ? 'hurt'
      : game.scan > 0.46
      ? 'guard'
      : game.speed < 0.25
      ? 'idle'
      : game.speed > 3
      ? 'run'
      : 'walk'
    const near = markers.find(({ npc }, i) => npc && hostHere(i) && dist(sites[i], p) < 4.8)
    const look =
      neighbour && dist(neighbour, p) < 3.74
        ? neighbour
        : !game.loft.active && !p.ride && !p.below
        ? near?.host?.spot ?? (lada && dist(p, sites[0]) < 4.8 ? passengers(game).members[0] : undefined)
        : undefined
    const acrobatics =
      !speaking &&
      !p.ride &&
      !p.below &&
      !take &&
      (game.battle.active || !!game.battle.outcome || game.leap.air || game.leap.landing > 0)
    if (acrobatics) skirmish.pose(game, hero, dt, reduced)
    else if (!speaking) {
      const deck = game.leap.deck
      const response = !take && !p.ride && !p.below && !game.loft.active ? leadResponse(game, reduced) : undefined
      stand(hero, p, p.yaw, pose, t * 60, dt, look, game.speed, deck >= 0 ? floatAt(deck, t, p) : undefined, response)
      hero.root.position.y += game.leap.y
    }
    const contact = hero.root.userData.shadow as T.Mesh
    contact.visible = !game.leap.air
    bike.visible = p.ride && !take
    curve(game, bike.visible)
    bike.position.set(p.x, 0.02, p.z)
    bike.rotation.set(0, p.yaw, game.lean, 'YXZ')
    skirt.visible = bike.visible && (game.gold || game.tune >= 0)
    if (skirt.visible) {
      skirt.position.set(p.x, 0.056, p.z)
      skirt.rotation.y = p.yaw
      const u = skirt.material.uniforms
      u.part.value.set(paints[game.tune] ?? 0)
      u.champ.value = game.gold ? 1 : 0
      u.phase.value = p.clock * 6
      const active = game.takeOff > 0 || game.recharging || (game.straight >= 1 && game.sprint)
      u.amount.value = active ? 2.75 : 1
      skirt.scale.z = active ? 1.55 : 1
    }
    if (!speaking) hero.root.rotation.set(0, p.yaw, game.lean, 'YXZ')
    if (!p.below) heights.update(game, hero, dt, dark, low)

    spring.visible = game.leap.flare > 0 && !p.ride
    if (spring.visible) {
      spring.position.set(p.x, Math.max(0.09, game.leap.y - 0.06 - (0.34 - game.leap.flare) * 4.3), p.z)
      spring.scale.setScalar(0.43 + (0.34 - game.leap.flare) * 3.1)
      spring.material.opacity = game.leap.flare * 2.83
    }
    pulse.visible = !visitor && game.scan > 0
    pulse.position.set(p.x, Math.max(0.13, game.leap.y + 0.13), p.z)
    pulse.scale.setScalar((game.radius * (0.751 - game.scan)) / 0.75)
    pulse.material.opacity = game.scan
    port.moving.visible = game.bridge
    port.closed.visible = !game.bridge
    if (formationOrigin !== game.tail) {
      firstBearing = p.bearing
      formationOrigin = game.tail
    }
    const group = p.out >= 0 ? formation(game, firstBearing) : []
    partners.forEach((v, i) => {
      v.root.visible = p.out === i && !!group[0]
      if (v.root.visible)
        stand(
          v,
          group[0],
          Math.atan2(p.x - group[0].x, p.z - group[0].z),
          game.waiting || game.range < 2.22 ? 'idle' : 'run',
          t * 60,
          dt,
          p
        )
    })
    // Keep movement on the street clock. A dialogue take has separate
    // blocking and must not relocate the actors when it gives control back.
    let occupied: Point[] | undefined
    function streetHost(actor: ReturnType<typeof unit>, host: StreetHost, d: number, idleYaw: number, i: number) {
      if (!take && !greeting) {
        if (d > 10 || game.loft.active) host.reset()
        else {
          if (!occupied) {
            const party = passengers(game)
            occupied = [...residents, ...group, ...party.members, ...party.shift.crew]
          }
          host.update(game, dt, occupied)
        }
      }
      const { spot, heading, pace } = host
      const walking = !take && !greeting && pace > 0.15
      const yaw = walking ? heading : d < 6 ? Math.atan2(p.x - spot.x, p.z - spot.z) : idleYaw
      stand(
        actor,
        spot,
        turn(actor.root.rotation.y, yaw, 1 - Math.exp(-dt * (walking ? 11 : 5.4))),
        walking ? 'walk' : i < 0 ? 'idle' : d < 4.2 ? 'listen' : d < 6 && Math.sin(t * 1.6 + i) > 0.36 ? 'hail' : 'idle',
        t * 60 + Math.max(0, i) * 71,
        dt,
        d < 7 ? p : undefined,
        walking ? pace : 0
      )
    }
    markers.forEach(({ group, update, npc, host }, i) => {
      const q = sites[i],
        d = dist(q, p)
      group.visible = !greeting && !take && d < 54 && game.visible(i) && !(q.secret && bit(p.found, i))
      if (group.visible) {
        const safe = (i < 3 && bit(p.saved, i)) || game.active(i)
        update(t, d, safe, i === game.destination, reduced)
      }
      if (npc && host) {
        npc.root.visible = d < 34 && hostHere(i)
        if (npc.root.visible && speaking && !rider && take && i === take.site) {
          npc.root.position.set(q.x, 0.045, q.z)
          stage.exchange(npc, q, hero, p, take, t, dialogueSight)
        } else if (npc.root.visible)
          streetHost(npc, host, d, Math.atan2(-q.x * 0.14, Math.round(q.z / 14) * 14 - q.z), i)
        else host.reset()
      }
    })
    drones(game, low, !!take, camera)
    if (arrived(p) && !p.below) {
      ferry ??= barge(scene)
      ferry.update(t, dark, p.berth, p.keepsakes)
      if (!vera) {
        vera = unit(9)
        scene.add(vera.root)
      }
      vera.root.visible = dist(p, berth) < 49
      if (vera.root.visible) {
        if (returning && take) {
          vera.root.position.set(berth.x, 0.045, berth.z)
          stage.exchange(vera, berth, hero, p, take, p.clock, dialogueSight)
        } else streetHost(vera, pier, dist(p, berth), 0.35, -1)
      } else pier.reset()
    }
    const device = take?.object ? fieldObjects.find((q) => q.id === take.object) : undefined
    if (device && take) {
      // Shift the lens rather than pointing it at the ground. Keep the
      // physical switches and the reply lamps together above the sheet.
      const id = fieldObjects.indexOf(device)
      const inset = clamp(take.bottom + 0.018, 0.2, 0.56)
      const face = [0.284, 0.5, 0.389, 0.2][id],
        focus = [1.212, 1.173, 1.023, 1.193][id]
      const span = Math.max([2.25, 2.01, 1.95, 2.1][id] / (1 - inset), [1.36, 2.49, 1.76, 1.18][id] / camera.aspect)
      const yaw = device.yaw + (id === 1 ? 0.101 : 0.194)
      const d = (id === 1 ? 2.45 : 2.27) - (reduced ? 0 : Math.min(take.elapsed * 0.048, 0.105))
      const x = device.x + Math.sin(device.yaw) * face,
        z = device.z + Math.cos(device.yaw) * face
      camera.position.set(x + Math.sin(yaw) * d, focus + 0.25, z + Math.cos(yaw) * d)
      camera.lookAt(x, focus, z)
      camera.fov = (Math.atan(span / (2 * d)) * 360) / Math.PI
      camera.setViewOffset(width, height, 0, height * inset * 0.5, width, height)
      hero.root.visible = false
    }
    if (profile.clue === 5) ginger ??= gingerStage(scene, reduced)
    ginger?.show(game, camera, hero.root, dt)
    landing = game.leap.air ? undefined : hero.root.userData.step
    weather(game, dark, low, reduced || p.below, game.loft.active ? undefined : landing, take?.elapsed)
    if (!p.below) {
      // Reflected UVs are flipped in the wet road. Mirror a shifted
      // inspection lens across its centre line as well.
      const offset = device && camera.view?.enabled ? camera.view.offsetY : 0
      if (offset) camera.setViewOffset(width, height, 0, -offset, width, height)
      sky.reflect(game, dark, low)
      if (offset) camera.setViewOffset(width, height, 0, offset, width, height)
    }
    film.expose(set, camera, p.below ? 1 : dark, reduced || focusPlane ? 0 : game.scan, low, 1, 0, focusPlane)
  }
  return {
    draw,
    ride(t: number, w: number, h: number, north: boolean) {
      const ratio = Math.min(devicePixelRatio, Math.sqrt((low ? 420000 : 1650000) / (w * h)), 2)
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio))
        renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
      taxi ??= cabRide()
      const frame = taxi.frame(t, w / h, north, reduced)
      film.expose(frame.shot, frame.camera, 0.78, 0, low)
    },
    photograph(game: Tide, state: Exposure, width: number, height: number) {
      if (!width || !height) return
      const { p } = game
      const actor = heroes[game.crew.hero].body
      const saved = camera.clone()
      const visible = markers.map((m) => m.group.visible)
      const visiblePulse = pulse.visible
      try {
        for (const m of markers) m.group.visible = false
        pulse.visible = false
        camera.layers.disable(2)
        still ??= negative(renderer, camera)
        still.expose(game, state, p.below ? lower : scene, actor, width, height, () => {
          if (!p.below) sky.reflect(game, night(p), false)
        })
        return canvas
      } finally {
        renderer.setRenderTarget(null)
        camera.copy(saved)
        markers.forEach((m, i) => (m.group.visible = visible[i]))
        pulse.visible = visiblePulse
      }
    },
    finishPortrait() {
      taxi?.dispose()
      still?.dispose()
      still = undefined
    },
    cars: traffic.cars,
    get landing() {
      return landing
    },
    project(q: Point, y: number) {
      vec.set(q.x, y, q.z).project(camera)
      if (vec.z < 0 || vec.z > 1 || Math.abs(vec.x) > 1 || Math.abs(vec.y) > 1) return
      return { x: (vec.x + 1) * 0.5, y: (1 - vec.y) * 0.5 }
    },
    dispose() {
      still?.dispose()
      rooms.dispose()
      sub?.dispose()
      traffic.dispose()
      ferry?.dispose()
      sentinel.dispose()
      equipment.dispose()
      records.dispose()
      people.dispose()
      recoil.dispose()
      witness.dispose()
      ginger?.dispose()
      for (const m of markers) m.dispose()
      heights.dispose()
      city.dispose()
      sky.dispose()
      film.dispose()
      scene.add(lower)
      scene.traverse((obj) => {
        if (obj instanceof T.InstancedMesh) obj.dispose()
        if (obj instanceof T.Mesh || obj instanceof T.Points) {
          obj.geometry.dispose()
          obj.material.dispose()
          if (obj instanceof T.SkinnedMesh) obj.skeleton.dispose()
        }
      })
      renderer.dispose()
    },
  }
}
