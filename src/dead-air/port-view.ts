import { crowd } from './port-crowd'
import { skyline } from './port-train'
import { metro } from './port-metro'
import * as T from 'three'
import { buildArchitecture } from './architecture'
import { createActor } from './actors'
import { horizon } from './horizon'
import { canal, flyer, motor, van } from './traffic'
import { blocks, tunnel, clamp, dist, mix, obstacles, props, sites, tone, turn, type Point } from './port'
import { bit, night, reach, type Tide } from './tide'
import type { Pose } from './street-sprites'

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
function circle(r: number, color: string, opacity: number, width = 0) {
  const mat = new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: T.DoubleSide })
  mat.forceSinglePass = true
  return new T.Mesh(
    (width ? new T.RingGeometry(r - width, r, 52) : new T.CircleGeometry(r, 28)).rotateX(-Math.PI / 2),
    mat
  )
}
function beacon(id: number) {
  const group = new T.Group()
  const band = circle(1.13, tone(id), 0.86, 0.075)
  const beam = new T.Mesh(
    new T.CylinderGeometry(0.9, 0.96, 1.1, 28, 1, true),
    new T.MeshBasicMaterial({ color: tone(id), opacity: 0.11, transparent: true, depthWrite: false })
  )
  beam.position.y = 0.56
  const shard = new T.Mesh(new T.OctahedronGeometry(0.22), new T.MeshBasicMaterial({ color: tone(id) }))
  group.add(band, beam, shard)
  const s = sites[id]
  group.position.set(s.x, 0.068, s.z)
  return { group, band, shard, beam }
}
function unit(id: number) {
  const rig = createActor(id)
  const shadow = circle(0.57, '#09051c', 0.68)
  shadow.position.y = 0.05
  shadow.scale.z = 0.75
  rig.root.add(shadow)
  return rig
}
function stand(actor: ReturnType<typeof unit>, q: Point, yaw: number, pose: Pose, tick: number) {
  actor.root.position.set(q.x, 0.045, q.z)
  actor.root.rotation.y = yaw
  actor.animate(pose, tick)
}
export function createView(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' })
  if (!gl) return
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false, antialias: true })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(59, 1, 0.05, 214)
  const sky = horizon(scene, renderer, camera)
  const lower = new T.Scene()
  lower.background = new T.Color(0x10213e)
  lower.fog = new T.FogExp2(0x183557, 0.027)
  let sub: ReturnType<typeof metro> | undefined
  const people = crowd(scene)
  const rail = skyline(scene)
  const city = buildArchitecture(scene, blocks, props)
  const port = canal(),
    bus = van(),
    bike = motor(),
    pulse = circle(1, '#52ffed', 0.9, 0.05)
  const bikeShadow = circle(0.7, '#10071d', 0.7)
  bikeShadow.scale.z = 1.8
  bikeShadow.position.y = 0.04
  bike.add(bikeShadow)
  scene.add(port.fixed, port.closed, port.moving, bus, bike, pulse)
  bus.position.set(13, 0.02, 36.5)
  bus.rotation.y = -Math.PI * 0.5
  const heroes = [0, 1, 2].map(unit)
  for (const h of heroes) scene.add(h.root)
  const markers = sites.map((s, i) => {
    const marker = beacon(i)
    scene.add(marker.group)
    const npc = s.actor !== undefined ? unit([0, 1, 2, 6, 7, 8][s.actor]) : undefined
    if (npc) scene.add(npc.root)
    return { ...marker, npc }
  })
  const partners = [0, 1, 2, 6, 7, 8].map(unit)
  for (const a of partners) scene.add(a.root)
  const followers = [6, 1, 8].map(unit)
  for (const h of followers) scene.add(h.root)
  const drone = flyer()
  const arc = new T.CircleGeometry(1, 32, Math.PI / 2 - 0.86, 1.72).rotateX(Math.PI / 2)
  const scouts = Array.from({ length: 14 }, () => {
    const shell = drone.clone()
    const cone = new T.Mesh(
      arc,
      new T.MeshBasicMaterial({
        color: '#ff315e',
        opacity: 0.12,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
      })
    )
    cone.material.forceSinglePass = true
    const mark = circle(1, '#ff315e', 0.7, 0.06)
    scene.add(shell, cone, mark)
    return { shell, cone, mark }
  })
  const vec = new T.Vector3()
  const trails = new Float32Array(400 * 3)
  const particles = new T.BufferGeometry()
  particles.setAttribute('position', new T.BufferAttribute(trails, 3))
  const stars = new T.Points(
    particles,
    new T.PointsMaterial({ color: '#ffcab9', size: 0.04, opacity: 0.72, transparent: true })
  )
  stars.frustumCulled = false
  scene.add(stars)
  let zoom = 4.4,
    last = 0,
    slows = 0,
    low = false
  function draw(game: Tide, pitch: number, width: number, height: number) {
    const { p, crew } = game,
      t = p.clock
    const dt = clamp(t - last, 0.001, 0.12)
    last = t
    if (dt > 0.05) slows++
    else slows = Math.max(0, slows - 1)
    if (slows > 13) low = true
    const dark = night(p)
    const set = p.below ? lower : scene
    if (p.below) {
      sub ??= metro(lower)
      sub.update(t, game.swell, p.power)
    } else {
      people.update(game)
      rail.update(t, dark)
      city.update(t, dark)
    }
    if (pulse.parent !== set) {
      set.add(pulse, ...heroes.map((h) => h.root), ...followers.map((h) => h.root), ...markers.map((m) => m.group))
    }
    const ratio = Math.min(devicePixelRatio, Math.sqrt((low ? 420000 : 1650000) / (width * height)), 2)
    const w = Math.round(width * ratio),
      h = Math.round(height * ratio)
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)
    camera.aspect = width / height
    const s = Math.sin(p.bearing),
      c = Math.cos(p.bearing)
    const max = p.ride ? 5.3 : camera.aspect < 1 ? 4.7 : 4.15
    let free = 0.38
    for (; free < max; free += 0.16) {
      const x = p.x - s * free,
        z = p.z + c * free
      if (
        p.below
          ? !tunnel(x, z, 0.22)
          : obstacles
              .slice(0, blocks.length + 1)
              .some((o) => Math.abs(x - o.x) < o.a + 0.16 && Math.abs(z - o.z) < o.b + 0.16)
      )
        break
    }
    zoom = Math.min(free, mix(zoom, free, dt * 4))
    const lift = Math.max(0, 1 - zoom / 3)
    camera.fov = (camera.aspect < 1 ? 69 : 56) + (p.ride ? 7 : 0) + (game.sprint && !reduced ? 3 : 0) + lift * 13
    camera.updateProjectionMatrix()
    const y = 1.72 + zoom * (0.135 + pitch) + lift * 1.6
    camera.position.set(p.x - s * zoom, Math.max(1.04, y), p.z + c * zoom)
    camera.lookAt(p.x + s * 0.7, 1.68, p.z - c * 0.7)
    const hero = heroes[crew.hero]
    for (const h of heroes) h.root.visible = h === hero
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
    stand(hero, p, p.yaw, pose, pose === 'run' || pose === 'walk' ? game.walk * 12 : t * 60)
    bike.visible = p.ride
    bike.position.set(p.x, 0.02, p.z)
    bike.rotation.set(0, p.yaw, game.lean, 'YXZ')
    hero.root.rotation.set(0, p.yaw, game.lean, 'YXZ')
    if (!reduced && game.impact > 0) camera.position.y += Math.sin(t * 46) * game.impact * 0.14
    pulse.visible = game.scan > 0
    pulse.position.set(p.x, 0.13, p.z)
    pulse.scale.setScalar((game.radius * (0.751 - game.scan)) / 0.75)
    pulse.material.opacity = game.scan
    port.moving.visible = game.bridge
    port.closed.visible = !game.bridge
    partners.forEach((v, i) => {
      v.root.visible = p.out === i
      if (v.root.visible)
        stand(
          v,
          game.tail,
          Math.atan2(p.x - game.tail.x, p.z - game.tail.z),
          game.waiting || game.range < 2.22 ? 'idle' : 'run',
          t * 53
        )
    })
    const group = p.out >= 0 ? [] : game.crowd
    followers.forEach((f, i) => {
      const q = group[i]
      f.root.visible = !!q && dist(p, q) < 46
      if (f.root.visible) {
        const next = group[i + 1] || p
        const yaw = turn(f.root.rotation.y, Math.atan2(next.x - q.x, next.z - q.z), 0.14)
        stand(f, q, yaw, game.waiting || game.range < 2.22 ? 'idle' : 'run', t * 53 + i * 15)
      }
    })
    markers.forEach(({ group, band, beam, shard, npc }, i) => {
      const q = sites[i],
        d = dist(q, p)
      group.visible = d < 54 && game.visible(i) && !(q.secret && bit(p.found, i))
      if (group.visible) {
        const safe = (i < 3 && bit(p.saved, i)) || game.active(i)
        const color = safe ? '#72ffae' : tone(i)
        band.material.color.set(color)
        beam.material.color.set(color)
        shard.material.color.set(color)
        shard.visible = d > 2.65
        shard.position.y = (npc ? 2.36 : 1.75) + Math.sin(t * 2 + i) * 0.095
        shard.rotation.y = t * 1.65
        shard.scale.y = 1.68
        beam.visible = i === game.destination || d < 5
      }
      if (npc) {
        npc.root.visible = d < 34 && q.actor !== crew.hero && q.actor !== p.out
        if (npc.root.visible)
          stand(npc, q, turn(npc.root.rotation.y, Math.atan2(p.x - q.x, p.z - q.z), 0.1), 'idle', t * 60 + i * 71)
      }
    })
    game.guards.forEach((g, i) => {
      const { shell, cone, mark } = scouts[i]
      shell.visible = dist(p, g) < 45 && !(g.stun === 1 && g.alert === 0)
      cone.visible = mark.visible = shell.visible && !g.stun
      if (!shell.visible) return
      shell.position.set(g.x, g.stun ? 0.46 : 2.86 + Math.cos(t * 2 + i) * 0.17, g.z)
      shell.rotation.set(g.stun ? 0.31 : 0, g.yaw, g.stun ? 0.51 : 0.04 * Math.sin(t * 3))
      cone.position.set(g.x, 0.091, g.z)
      cone.scale.setScalar(reach(g))
      cone.rotation.y = g.yaw
      cone.material.opacity = 0.09 + 0.16 * g.alert
      mark.position.set(g.x, 0.1, g.z)
      mark.scale.setScalar(1 + g.alert * 1.7)
    })
    if (!reduced) {
      for (let i = 0; i < 400; i++) {
        trails[i * 3] = p.x + ((i * 16.63 + t * 0.26 - p.x + 200) % 30) - 15
        trails[i * 3 + 1] = (i * 1.36 - t * 0.28 + Math.ceil(t / 10) * 10) % 10
        trails[i * 3 + 2] = p.z + ((i * 11.11 + t * 0.42 - p.z + 200) % 30) - 15
      }
      particles.attributes.position.needsUpdate = true
    }
    if (p.below) renderer.render(lower, camera)
    else sky.draw(t, dark, game.bridge, low)
  }
  return {
    draw,
    project(q: Point, y: number) {
      vec.set(q.x, y, q.z).project(camera)
      if (vec.z < 0 || vec.z > 1 || Math.abs(vec.x) > 1 || Math.abs(vec.y) > 1) return
      return { x: (vec.x + 1) * 0.5, y: (1 - vec.y) * 0.5 }
    },
    dispose() {
      sub?.dispose()
      people.dispose()
      city.dispose()
      sky.dispose()
      scene.add(lower)
      scene.traverse((obj) => {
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
