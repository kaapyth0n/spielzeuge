import * as T from 'three'
import { Batch, aqua, dark, edge, gold, ink, iron, sides, white, type Vec } from './architecture-mesh'
import { model } from './traffic'
import { contact } from './port-light'
import { createResident } from './actors'
import { gestureRig } from './actors-gesture'
import type { Take } from './port-stage'
import { clamp, counts, dist, lineOfSight, mix } from './port'
import { arrived } from './port-reunion'
import { shiftMesh } from './shift-mesh'
import { accent, ease, enamel, gangway, landing, passengers, seat, response } from './port-passengers'
import type { Tide } from './tide'

type Person = ReturnType<typeof passengers>['members'][number]

function doors(bus: T.Object3D) {
  return sides.map((s) => {
    const b = new Batch()
    for (const z of [-0.261, 0.261]) b.box(1.379, 0.31, z, 0.051, 2.025, 0.044, dark)
    b.box(1.379, 0.26, 0, 0.051, 0.837, 0.508, iron)
    b.box(1.415, 0.469, 0, 0.029, 0.478, 0.462, ink)
    b.box(1.417, 0.403, 0, 0.029, 0.039, 0.461, aqua)
    b.box(1.414, 1.076, 0, 0.031, 0.067, 0.507, edge)
    b.box(1.384, 2.245, 0, 0.046, 0.122, 0.507, iron)
    b.box(1.432, 1.029, -s * 0.198, 0.026, 0.434, 0.032, 0xffcf8d)
    b.box(1.424, 0.711, 0, 0.026, 0.121, 0.394, dark)
    b.box(1.435, 0.732, s * 0.062, 0.031, 0.077, 0.167, gold)
    const door = model(b)
    bus.add(door)
    return (openness: number) => {
      door.position.z = s * (0.282 + 0.613 * openness)
    }
  })
}

// Each coloured bank carries one lamp per person on the manifest, not per
// visible actor. The count survives reloads, including earlier save formats.
function rollCall(scene: T.Scene, bus: T.Object3D) {
  const lamps = counts.map((count, group) => {
    const b = new Batch()
    for (let i = 0; i < count; i++) {
      const z = 2.617 - group * 2.613 - (i - (count - 1) * 0.5) * 0.136
      b.box(1.32, 2.734, z, 0.042, 0.105, 0.094, ink)
      b.box(1.351, 2.743, z, 0.011, 0.078, 0.073, enamel[group])
    }
    const row = model(b)
    row.geometry.boundingSphere = new T.Sphere(new T.Vector3(), 5)
    bus.add(row)
    return row
  })
  // Damp glass with fine, sloping reflections. Keep faces readable.
  const sheet = new Batch()
  for (let i = -3; i <= 3; i++) {
    if (!i) continue
    const z = 1.16 * i
    const p = (u: number, y: number): Vec => [1.286, y, z + u]
    sheet.quad(p(-0.52, 1.398), p(0.52, 1.398), p(0.52, 2.252), p(-0.52, 2.252), 0x5790dc)
    sheet.quad(p(-0.51, 1.49), p(-0.39, 1.399), p(-0.061, 2.25), p(-0.234, 2.25), 0xbaffff)
    sheet.quad(p(0.021, 1.399), p(0.05, 1.399), p(0.399, 2.25), p(0.37, 2.25), 0xff9386)
  }
  const glass = model(sheet)
  glass.material.transparent = true
  glass.material.depthWrite = false
  glass.material.forceSinglePass = true
  glass.material.opacity = 0.145
  bus.add(glass)
  const ramp = new Batch()
  // Gangway attached where the barge railing breaks, ending just at the
  // quayside. Cleats and light on both sides make the way home legible.
  for (let i = 0; i < 16; i++) {
    const f = i / 15
    ramp.box(gangway, 0.889 - 0.886 * f, 5.752 + 2.274 * f, 0.957, 0.059, 0.161, i % 2 ? edge : iron)
  }
  for (const s of sides) {
    const x = gangway + 0.505 * s
    ramp.beam([x, 0.91, 5.676], [x, 0.049, 8.118], 0.084, ink)
    ramp.beam([x, 1.567, 5.676], [x, 0.681, 8.118], 0.028, 0xef995a)
    for (let i = 0; i <= 2; i++) {
      const z = 5.715 + i * 1.117,
        y = 0.87 - 0.416 * i
      ramp.drum(x, y, z, 0.027, 0.686, dark, 6)
      ramp.drum(x, y + 0.685, z, 0.046, 0.084, 0xffdf94, 7)
    }
  }
  const chairs = counts.map((_, group) => {
    const { x, z } = seat(group, 1, 1)
    const b = new Batch()
    for (const s of sides) {
      b.box(x + 0.26 * s, 0.032, z, 0.043, 0.423, 0.412, iron)
      b.box(x + 0.28 * s, 0.428, z, 0.044, 0.162, 0.443, dark)
    }
    b.box(x, 0.381, z, 0.666, 0.068, 0.47, 0x596da2)
    b.box(x, 0.425, z, 0.534, 0.043, 0.465, 0x98a4ba)
    b.box(x, 0.267, z + 0.224, 0.602, 0.626, 0.054, 0x313166)
    b.box(x, 0.75, z + 0.19, 0.583, 0.219, 0.053, 0x5ca7ad)
    b.box(x, 0.886, z + 0.153, 0.456, 0.062, 0.024, aqua)
    const c = model(b)
    scene.add(c)
    return c
  })
  const bridge = model(ramp)
  scene.add(bridge)
  return (g: Tide) => {
    const state = passengers(g)
    const e = state.event
    bridge.visible = arrived(g.p) && g.p.berth === 1
    for (const [id, row] of lamps.entries()) {
      chairs[id].visible = landing(g.p, id) === 1
      row.visible = landing(g.p, id) === 0
      if (row.visible) {
        const f = e?.group === id ? ease((g.p.clock - e.start - 0.55) / (e.end - 0.95)) : 1
        row.geometry.setDrawRange(0, (Math.round(f * counts[id]) * row.geometry.index!.count) / counts[id])
      }
    }
  }
}

function keepsake(group: number) {
  const b = new Batch()
  // Object coordinates in cm. The attachment point is the palm.
  if (group === 0) {
    // Worn enamel, a dark tea surface and the teaspoon Lada taps on the rim.
    b.drum(-10, -6, 0, 6.6, 12.55, 0xd3f7de, 18)
    b.drum(-10, -4.88, 0, 6.72, 0.8, 0x288b92, 18)
    b.drum(-10, 6.34, 0, 6.91, 1.03, 0x182b40, 18)
    b.drum(-10, 7.36, 0, 6.14, 0.12, 0x4d1622, 18)
    for (const s of sides) b.beam([-4, s * 3, 0], [1, s * 2.47, 0], 0.73, 0x91cebc, 6)
    b.beam([1, 2.5, 0], [1, -2.5, 0], 0.73, 0xd3f7de, 6)
    b.box(-10, -3, 6.56, 1, 6, 0.24, 0xb51d44)
    b.box(-10, -0.58, 6.5, 5, 1, 0.28, 0xb51d44)
  } else if (group === 1) {
    // A folded wave with a ticket stub in its crest.
    for (const s of sides) {
      b.quad([-4, 1, 0], [s * 10, 3, 1], [s * 13, 14, 2], [-4, 9, 0], s === 1 ? 0x89e2fa : 0x68b4ce)
      b.quad([-4, 1, 0], [s * 10, 3, 1], [s * 13, 5, 4], [-4, 3.54, 6], 0x367dbd)
      b.quad([-4, 3.54, 6], [s * 13, 5, 4], [s * 8, 7.1, 2], [-4, 8.6, 6.1], 0x79cbef)
      b.quad([s * 13, 14, 2], [s * 6, 14, 7], [s * 8, 17, 9], [s * 10, 15, 4], 0xe9fbff)
      b.quad([s * 10, 15, 4], [s * 8, 17, 9], [s * 10, 18, 7], [s * 13, 16, 6], 0x71cee1)
      b.quad([-4, 9, 0], [s * 13, 14, 2], [s * 6, 14, 7], [-2, 11, 5], white)
    }
    b.quad([-2, 11, 5], [6, 14, 7], [0, 16, 6], [-7, 12, 5], 0xffe7a9)
    b.box(-3, 4, 0, 14, 1.41, 1.63, 0x805082)
  } else {
    // Net float, tied off with a short knotted rope.
    const surface = (lat: number, lon: number): Vec => {
      const a = Math.PI * (lat / 12 - 0.5),
        b = (lon * Math.PI) / 8
      return [-7 + 9.54 * Math.cos(a) * Math.sin(b), 11 + 10.66 * Math.sin(a), 9.54 * Math.cos(a) * Math.cos(b)]
    }
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 16; i++) {
        const color = j >= 5 && j <= 7 ? white : j === 8 ? 0xffbe5a : 0xff5523
        b.quad(
          surface(j, i),
          surface(j, i + 1),
          surface(j + 1, i + 1),
          surface(j + 1, i),
          color,
          undefined,
          0.31 + 0.88 * Math.sin(j / 7) * (0.83 + 0.33 * Math.cos(((i - 12) * Math.PI) / 8))
        )
      }
    b.drum(-7, 0, 0, 1.8, 24, dark, 7)
    b.drum(-7, 21.88, 0, 1.94, 0.76, 0xffcb72, 8)
    for (let j = 0; j < 4; j++)
      b.beam([-7, 22.58 + j * 0.29, 0], [-7 + 0.41 * j, 24.88 + j * 0.29, -2.2], 0.54, 0xbd8459, 5)
    b.beam([-7, 1, 0], [0, -3, 0], 1.21, 0xffcd6e, 8)
  }
  return model(b)
}

function citizen(m: Person) {
  const actor = createResident(m.look, !m.index)
  const { root } = actor
  const shadow = contact(1.23, 1, 0.69)
  root.add(shadow)
  root.name = 'Roll call • ' + m.look
  return { actor, shadow, hold: m.index ? undefined : carry(actor, m.group) }
}

function carry(actor: ReturnType<typeof createResident>, group: number) {
  const { chest, limbs } = actor.body
  const hands = limbs.map((l) => gestureRig(l, group === 2))
  const item = keepsake(group)
  chest.add(item)
  const metal = new Batch()
  if (group === 0) {
    metal.beam([0, 0, 0], [0, 13.63, 0], 0.46, 0xcdc0e4, 8)
    metal.beam([0, -3.18, 0], [0, 1.16, 0], 0.83, 0x948cce, 7)
    metal.beam([0, 13.63, 0], [0, 15.92, 0], 1.61, white, 10)
    metal.beam([0, 15.89, 0], [0, 16.91, 0], 1.09, 0xbac0db, 7)
  } else if (group === 2) {
    metal.beam([-5, 0, 0], [6, 0, 0], 1.84, 0x786080, 9)
    metal.beam([6, 0, 0], [8.6, 0, 0], 3.7, 0xa68148, 10)
    metal.beam([7.9, 0, 0], [9.6, 0, 0], 3.21, 0xf5c866, 9)
  }
  const tap = group === 1 ? undefined : model(metal)
  if (tap) chest.add(tap)
  const ping = new T.Mesh(
    new T.RingGeometry(0.91, 1, 28),
    new T.MeshBasicMaterial({
      color: enamel[group],
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  ping.material.forceSinglePass = true
  chest.add(ping)
  const at = new T.Vector3(),
    axis = new T.Vector3(0, 1, 0),
    grip = new T.Vector3(),
    offset = new T.Vector3()
  function hand(index: number, x: number, y: number, z: number) {
    const l = limbs[index]
    l.elbow.rotation.y = l.elbow.rotation.z = 0
    const width = group === 2 ? 1.12 : 1
    hands[index].actuate('fist', 1, 0, x - width * 17, y - 37, z - 27 - (group === 2 ? 1.4 : 0), 1 / 60, true)
    // All coordinates are in the rib cage. This also keeps the spoon
    // touching the moving rim while the head and chest follow the player.
    grip.set(-l.s * 2.7, -6.67, 0)
    for (const bone of [l.wrist, l.elbow, l.shoulder]) grip.applyQuaternion(bone.quaternion).add(bone.position)
    return grip
  }
  return (time: number, beat: number, reduced: boolean) => {
    const { attack, lift } = response(beat, time)
    const height = 17.36 + lift * (group === 1 ? 4.26 : 8.43)
    if (group === 0 && tap) {
      item.position.copy(hand(1, 14.4, height, 30))
      tap.position.copy(hand(0, 17.4 - lift * 2.9, height + 4.4 + lift * 6.41 - attack * 2.13, 29.3))
      at.copy(item.position).add(offset.set(-15.53, 7.51 + lift * (1 - attack) * 13, 1.2))
      const reach = at.sub(tap.position)
      tap.scale.y = reach.length() / 16.14
      tap.quaternion.setFromUnitVectors(axis, reach.normalize())
    } else if (group === 1) {
      const x = 14 - attack * 3.1
      item.position.copy(hand(1, x, height, 28))
      const left = hand(0, x, height + attack * 2, 28)
      item.position.lerp(left, 0.5)
      item.position.y -= 1.5
      item.rotation.set(-0.23 - 0.13 * attack, lift * 0.23, 0.16 * (attack - 0.2))
      item.scale.set(1 - 0.21 * attack, 1 + 0.061 * attack, 1)
    } else if (tap) {
      item.position.copy(hand(1, 23.1 - attack * 7, height - 7, 29))
      tap.position.copy(hand(0, 17.5 - attack * 2.9, height + 2.86, 29))
      item.rotation.z = -0.29 + attack * 0.39
      at.copy(item.position).add(offset.set(-15.35, 10, 0)).sub(tap.position)
      tap.scale.x = (at.length() - 0.7) / 9.6
      tap.rotation.z = Math.atan2(at.y, at.x)
    }
    const after = time >= 0.5 * (beat + 1) ? time - 0.5 * (beat + 1) : time
    ping.visible = after >= 0 && after < 0.32
    if (ping.visible) {
      const phase = ease(after / 0.32)
      ping.position.copy(item.position)
      ping.position.x += group === 0 ? -10 : group === 2 ? -7 : 0
      ping.position.y += group === 0 ? 6.95 : 11
      ping.position.z += 6
      ping.scale.setScalar(reduced ? 15 : 7 + 22 * phase)
      ping.material.opacity = 0.79 * (1 - phase)
    }
  }
}

function act(q: ReturnType<typeof citizen>, m: Person, g: Tide, dt: number, reduce: boolean) {
  const { actor, shadow, hold } = q
  const { root, body } = actor
  const t = g.p.clock,
    s = m.seat
  const deck = m.place === 2 ? ease((8.14 - m.z) / 2.4) : 0
  const bob = reduce
    ? 0
    : deck *
      (0.054 * Math.sin(t * 1.343) + 0.012 * Math.sin(t * 0.964) * (m.x + 76) - 0.021 * Math.cos(t * 1.3) * (m.z - 4))
  root.position.set(m.x, m.y + bob, m.z)
  root.rotation.y = m.yaw
  shadow.visible = s < 0.4
  const moving = m.speed > 0.21
  const look =
    m.aboard && !m.index && !moving ? { x: m.x, z: m.z + (m.place === 1 ? -2 : 2) } : dist(m, g.p) < 7 ? g.p : undefined
  const mood: 'guarded' | 'warm' = m.place < 0 ? 'guarded' : 'warm'
  const performance =
    look && body.face && !moving && g.p.escort !== m.group && !m.aboard && s === 0
      ? { role: 'listen' as const, mood, elapsed: t, reduced: reduce }
      : undefined
  actor.animate(moving ? (m.speed > 2.66 ? 'run' : 'walk') : 'idle', t * 60 + m.look * 29, {
    speed: m.speed,
    dt,
    look,
    performance,
  })
  const { pelvis, chest, limbs } = body
  if (s > 0) {
    pelvis.position.y = mix(pelvis.position.y, 53.42, s)
    pelvis.rotation.x *= 1 - s
    chest.rotation.x += 0.12 * s
    for (const { hip, knee, ankle, shoulder, elbow, s: side } of limbs) {
      hip.rotation.set(mix(hip.rotation.x, -1.62, s), side * 0.09, side * 0.046)
      knee.rotation.set(mix(knee.rotation.x, 1.64, s), 0, 0)
      ankle.rotation.set(0, 0, 0)
      shoulder.rotation.set(mix(shoulder.rotation.x, -0.42, s), side * 0.1, side * 0.164)
      elbow.rotation.set(mix(elbow.rotation.x, -0.99, s), -side * 0.26, 0)
    }
  }
  if (m.wave > 0) {
    const { shoulder, elbow } = limbs[0]
    const wave = reduce ? 0 : Math.sin(15 * t) * 0.35
    const f = m.wave
    shoulder.rotation.set(
      mix(shoulder.rotation.x, -0.92, f),
      mix(shoulder.rotation.y, -0.35, f),
      mix(shoulder.rotation.z, -0.54, f)
    )
    elbow.rotation.set(mix(elbow.rotation.x, -1.91, f), mix(elbow.rotation.y, 0.24, f), mix(elbow.rotation.z, wave, f))
  }
  hold?.(t - m.signal, m.group, reduce)
}

// A short, interruptible reverse angle. The simulation never pauses. If
// the player is already looking through the opposite side of the bus, cut
// rather than passing the lens through walls during the interpolation.
function frame(game: Tide, camera: T.PerspectiveCamera, off: boolean) {
  const state = passengers(game)
  const event = state.event
  if (!event) return false
  const age = game.p.clock - event.start
  const { place, group, hero } = event
  const strength = accent(game, off)
  if (strength <= 0) return false
  const bus = place === 0,
    clinic = place === 1
  const lead = state.members[group * 3]
  const q = seat(group, 0, place)
  const x = bus ? 13 : clinic ? q.x : gangway
  const z = bus ? 37.67 : clinic ? -37.75 : 7.91 - ease((age - 3.1) / 2.54) * 1.76
  const side = hero.x <= x ? 1 : -1
  const portrait = camera.aspect < 0.93
  const dir = clinic ? -1 : 1
  const drift = ease((age - 1.42 - 0.5 * group) / 2.47)
  const zoom = portrait ? 1.17 : 1
  const offset = Math.abs(hero.x - x) > 0.89 ? 0.26 : 0.57
  const target = new T.Vector3(
    x + clamp(lead.x - x, -1.39, 1.39) * (0.935 - drift * 0.1),
    1.28 + (bus ? 0.33 : clinic ? 0.02 : 0.91) * drift,
    z + clamp(lead.z - z, -0.6, 1.22) * 0.39
  )
  // The nearest live lane starts at z=41.06. A portrait pull-back can
  // otherwise put the lens right inside a passing car at the first tap.
  const revealing = 1 - ease((age - 0.45) / 1.17)
  const eye = new T.Vector3(
    x + side * (1.71 + drift * 0.59) * offset * zoom,
    (clinic ? 1.53 : bus ? 1.63 + 1.32 * revealing : 1.89) + 0.241 * drift,
    bus ? 40.57 : z + dir * (clinic ? 3.46 : 3.21) * zoom
  )
  const source = camera.position.clone(),
    rotation = camera.quaternion.clone()
  const blend = (source.z - z) * dir > 0.11 ? strength : +(strength > 0.25)
  camera.position.copy(eye)
  camera.lookAt(target)
  camera.position.lerp(source, 1 - blend)
  camera.quaternion.slerp(rotation, 1 - blend)
  camera.fov = mix(camera.fov, bus ? (portrait ? 78 : 54) + 8 * revealing : portrait ? 65 : 49, blend)
  camera.updateProjectionMatrix()
  return blend > 0.06
}

export function boarding(scene: T.Scene, bus: T.Object3D, reduced: boolean) {
  const shift = shiftMesh()
  const doorsAt = doors(bus)
  const lights = rollCall(scene, bus)
  const pool = new Map<number, ReturnType<typeof citizen>>()
  return function show(
    g: Tide,
    camera: T.PerspectiveCamera,
    set: T.Scene,
    dt: number,
    take: Take | undefined,
    low: boolean,
    exchange?: (actor: ReturnType<typeof createResident>, position: Person) => void
  ) {
    const state = passengers(g)
    const { p } = g
    if (!p.below) {
      for (const move of doorsAt) move(state.door)
      lights(g)
    }
    shift(take?.rider === 0 ? [] : state.shift.crew, set, g, dt, low, reduced)
    for (const { actor } of pool.values()) actor.root.visible = false
    for (const m of state.members) {
      if (p.below && m.group !== p.escort) continue
      const d = dist(m, p)
      if (d > (m.seat ? (low ? 14 : 22) : low ? 23 : 33) || (d > 14 && !p.below && !lineOfSight(m, p))) continue
      let q = pool.get(m.look)
      if (!q) {
        q = citizen(m)
        pool.set(m.look, q)
      }
      const root = q.actor.root
      root.visible = true
      if (root.parent !== set) set.add(root)
      if (exchange && take && take.rider === m.group && m.index === 0) {
        root.position.set(m.x, m.y, m.z)
        root.rotation.y = Math.atan2(p.x - m.x, p.z - m.z)
        exchange(q.actor, m)
        // The second hand enters from the side. Keep the spoon in narrow
        // close-ups without revealing the player hidden by stage.exchange.
        if (camera.aspect < 0.82) {
          camera.fov *= 1.231
          camera.updateProjectionMatrix()
        }
        q.hold?.(take.elapsed - 0.72, take.answer ?? m.group, reduced)
      } else act(q, m, g, dt, reduced)
    }
    return frame(g, camera, reduced || !!take)
  }
}
