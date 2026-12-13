import { relayMarks } from './port-strike-relay'
import * as T from 'three'
import { type ActionMotion, actionPose, createFighter, type createActor } from './actors'
import { contact } from './port-light'
import type { QuayThreat } from './quay'
import type { Tide } from './tide'
import { clamp, dist } from './port'
import { floatAt } from './port-leap'
type Rig = ReturnType<typeof createActor>

// Build the band in world space with a single dynamic buffer. The drawing
// is clipped by buildings, feet and cars, just like the threat it describes.
function telegraph(scene: T.Scene) {
  const geo = new T.BufferGeometry()
  const xyz = new T.BufferAttribute(new Float32Array(6144 * 3), 3).setUsage(T.DynamicDrawUsage)
  const rgb = new T.BufferAttribute(new Float32Array(6144 * 4), 4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position', xyz)
  geo.setAttribute('color', rgb)
  const mat = new T.MeshBasicMaterial({ depthWrite: false, transparent: true, side: T.DoubleSide, vertexColors: true })
  mat.forceSinglePass = true
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 9
  scene.add(mesh)
  const tint = new T.Color()
  let n = 0
  function point(x: number, y: number, z: number, alpha: number) {
    xyz.setXYZ(n, x, y, z)
    rgb.setXYZW(n++, tint.r, tint.g, tint.b, alpha)
  }
  function threat(q: QuayThreat, clock: number, reduced: boolean) {
    const { x, z, yaw, progress: p } = q
    const y = 0.049
    const beat = reduced ? 0.7 : 0.68 + 0.22 * Math.sin(clock * 20)
    const flash = q.live || q.eta < 0.085
    tint.setHex(
      flash
        ? 0xffebc0
        : q.kind === 'sweep' || q.kind === 'wave'
        ? 0x51f9ff
        : q.kind === 'heavy' || q.kind === 'slam'
        ? 0xff8a49
        : 0xff3159
    )
    function strip(width: number, start: number, end: number, alpha: number) {
      const dx = Math.sin(yaw),
        dz = Math.cos(yaw)
      for (const [w, d] of [
        [-1, start],
        [1, start],
        [1, end],
        [-1, start],
        [1, end],
        [-1, end],
      ])
        point(x + dx * d + dz * w * width, y, z + dz * d - dx * w * width, alpha)
    }
    if (q.kind === 'rush') {
      strip(q.radius + 0.06, 0, q.reach, 0.19)
      strip(q.radius * 0.96, 0, q.reach * p, 0.33)
      strip(q.radius, q.reach - 0.076, q.reach, beat)
      strip(0.047, 0, q.reach, 0.9)
      return
    }
    const big = q.kind === 'wave' || q.kind === 'slam'
    const arc = big ? Math.PI * 2 : q.arc
    const r = q.kind === 'slam' ? q.radius : q.reach
    function ring(inner: number, outer: number, alpha: number, h = 0) {
      const steps = Math.ceil(arc * 6)
      if (n + steps * 6 >= xyz.count) return
      for (let i = 0; i < steps; i++) {
        const a = yaw - arc * 0.5 + (arc * i) / steps,
          b = a + arc / steps
        const x0 = Math.sin(a),
          z0 = Math.cos(a),
          x1 = Math.sin(b),
          z1 = Math.cos(b)
        point(x + inner * x0, y + h, z + inner * z0, alpha)
        point(x + outer * x0, y, z + outer * z0, alpha)
        point(x + inner * x1, y + h, z + inner * z1, alpha)
        point(x + outer * x0, y, z + outer * z0, alpha)
        point(x + outer * x1, y, z + outer * z1, alpha)
        point(x + inner * x1, y + h, z + inner * z1, alpha)
      }
    }
    if (q.kind === 'wave') {
      tint.setHex(0x5ffbff)
      ring(Math.max(0.01, r - q.radius), r + q.radius, 0.55, 0.44)
      tint.setHex(0xc9ffff)
      ring(Math.max(0.01, r - q.radius), r - q.radius + 0.08, 0.83, 0.5)
      ring(r + q.radius - 0.14, r + q.radius, 0.92)
    } else {
      ring(0, r, 0.12)
      ring(0, r * p, 0.23)
      ring(r * 0.97, r, beat)
      ring(Math.max(0, r * p - 0.085), r * p, 0.84)
      if (arc < 6.24) {
        for (const a of [yaw - arc * 0.5, yaw + arc * 0.5]) {
          point(x, y, z, 0.48)
          point(x + Math.sin(a - 0.016) * r, y, z + Math.cos(a - 0.016) * r, 0.91)
          point(x + Math.sin(a + 0.016) * r, y, z + Math.cos(a + 0.016) * r, 0.91)
        }
      }
    }
  }
  return (g: Tide, reduced: boolean) => {
    n = 0
    for (const q of g.battle.threats) threat(q, g.p.clock, reduced)
    mesh.visible = n > 0
    geo.setDrawRange(0, n)
    xyz.needsUpdate = rgb.needsUpdate = n > 0
  }
}

function sparks(scene: T.Scene) {
  const burst = new T.InstancedMesh(
    new T.OctahedronGeometry(),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
    352
  )
  burst.frustumCulled = false
  burst.renderOrder = 11
  const pose = new T.Object3D(),
    color = new T.Color()
  scene.add(burst)
  return (g: Tide, reduced: boolean) => {
    let count = 0
    for (const e of g.events) {
      const slam = e.kind === 'slam'
      const clatter = e.kind === 'clatter'
      const final =
        g.battle.outcome?.kind === 'win' && e.kind === 'hit' && g.p.clock - e.time <= g.battle.outcome.elapsed + 0.01
      const duration = slam ? 0.66 : final ? 0.68 : 0.36
      const t = g.p.clock - e.time
      if (
        t < 0 ||
        t > duration ||
        !['hit', 'hurt', 'block', 'break', 'parry', 'slam', 'dodge', 'clatter'].includes(e.kind)
      )
        continue
      const ratio = t / duration,
        factor = 1 - ratio
      const cool = clatter || e.kind === 'parry' || e.kind === 'block' || e.kind === 'dodge'
      const n = reduced ? 4 : final ? 56 : slam ? 55 : cool ? 13 : 19
      for (let i = 0; i < n && count < 352; i++) {
        const a = i * 2.399 + e.key * 8 + e.time
        const r = ratio * (slam ? 3.4 : final ? 2.67 : 1.55) * (0.67 + Math.sin(i * 31.4 + i) * 0.3)
        const dx = Math.sin(a) * r,
          dz = Math.cos(a) * r
        const rise = (0.46 + Math.sin(i * 4.31) * 1.44) * (slam ? 1.6 : 1)
        const y = (clatter ? 0.09 : slam ? 0.23 : 1.25) + rise * ratio - 1.6 * ratio * ratio
        pose.position.set(e.x + dx, Math.max(0.06, y), e.z + dz)
        pose.rotation.set(Math.atan2(rise - 3.2 * ratio, -r), a, 0, 'YXZ')
        const w = factor * (i % 3 === 0 ? 0.077 : 0.042)
        pose.scale.set(w, 0.54 * w, w * (reduced ? 1.8 : slam ? 6 : 4))
        pose.updateMatrix()
        burst.setMatrixAt(count, pose.matrix)
        burst.setColorAt(
          count++,
          color
            .setHex(i % 4 === 0 ? 0xffffef : cool ? 0x47fafa : e.kind === 'hurt' ? 0xff315e : 0xff8a3c)
            .multiplyScalar(2)
        )
      }
    }
    burst.count = count
    burst.visible = !!count
    if (count) {
      burst.instanceMatrix.needsUpdate = true
      burst.instanceColor!.needsUpdate = true
    }
  }
}
function marker(scene: T.Scene) {
  const group = new T.Group()
  const ring = new T.Mesh(
    new T.RingGeometry(0.69, 0.74, 44).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0xffcf72, transparent: true, opacity: 0.81, depthWrite: false })
  )
  group.add(ring)
  for (let i = 0; i < 3; i++) {
    const tick = new T.Mesh(
      new T.RingGeometry(0.61, 0.8, 4, 1, (i * Math.PI * 2) / 3, 0.27).rotateX(-Math.PI / 2),
      ring.material
    )
    group.add(tick)
  }
  scene.add(group)
  return group
}

export function encounter(scene: T.Scene) {
  const enemies = new Map<number, ReturnType<typeof createFighter>>()
  const marks = relayMarks(scene)
  const tell = telegraph(scene),
    hit = sparks(scene)
  const ring = marker(scene)
  const spot = new T.Mesh(
    new T.RingGeometry(0.28, 0.335, 36).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0x97fffb, transparent: true, depthWrite: false, opacity: 0.9 })
  )
  scene.add(spot)
  function pose(g: Tide, hero: Rig, dt: number, reduced: boolean) {
    const { p, leap, battle: b } = g
    const h = b.hero
    const air = leap.air,
      ground = leap.landing > 0
    const fighting = (b.active || !!b.outcome) && h.move !== 'idle' && h.move !== 'walk' && h.move !== 'run'
    const skill = fighting && !['ready', 'guard', 'dash', 'dodge'].includes(h.move)
    const motion: ActionMotion = {
      dt,
      speed: g.speed,
      support: leap.deck >= 0 ? floatAt(leap.deck, p.clock, p) : undefined,
      vy: leap.vy,
      reduced,
      air,
      progress: h.progress,
      ko: h.hp <= 0,
      move: h.move,
      impact: h.impact,
      side: h.side,
      look: b.enemies.find((e) => e.key === b.target),
      strafe: Math.sign(g.vx * Math.cos(p.yaw) - g.vz * Math.sin(p.yaw)),
    }
    if ((air || ground) && !skill) {
      motion.move = air ? 'jump' : 'land'
      motion.progress = clamp(air ? leap.flight / 0.83 : 1 - leap.landing / 0.18, 0, 1)
    }
    hero.root.position.set(p.x, 0.045 + leap.y, p.z)
    hero.root.rotation.set(0, p.yaw, 0, 'YXZ')
    actionPose(hero, p.clock * 60, motion)
  }
  function update(g: Tide, dt: number, reduced: boolean, hidden: boolean) {
    const { battle: b, p, leap } = g
    tell(g, reduced)
    hit(g, reduced)
    ring.visible = false
    spot.visible = leap.air && !hidden
    if (spot.visible) {
      let y = 0
      for (let id = 0; id < 9; id++) {
        const q = floatAt(id, p.clock, p)
        if (!q.submerged && Math.abs(q.x - p.x) < q.a + 0.12 && Math.abs(q.z - p.z) < q.b + 0.12) y = q.y
      }
      spot.position.set(p.x, y + 0.079, p.z)
      spot.scale.setScalar(1 + leap.y * 0.27)
    }
    for (const foe of b.enemies) {
      const departing = b.street.leaving.get(foe.key)
      const e = departing ?? foe
      let rig = enemies.get(e.key)
      if (
        (!departing && p.victory & (1 << e.pack) && e.move !== 'down') ||
        dist(p, e) > 36 ||
        (hidden && dist(p, e) < 3)
      ) {
        if (rig) rig.root.visible = false
        continue
      }
      if (!rig) {
        rig = createFighter(e.model, dist(p, e) > 10)
        rig.root.add(contact(1.48, 1.14))
        scene.add(rig.root)
        enemies.set(e.key, rig)
      }
      const active = e.pack === b.pack && (b.active || !!b.outcome)
      rig.root.visible = !!departing || e.hp > 0 || e.move === 'down'
      if (!rig.root.visible) continue
      const { root } = rig
      rig.detail(!active && dist(p, e) > 10)
      root.position.set(e.x, 0.04, e.z)
      root.rotation.y = e.yaw
      const time = p.clock * 60 + 17 * e.key
      if (departing && e.move !== 'down') {
        rig.animate(e.move === 'run' ? 'run' : 'idle', time, { dt, speed: e.speed })
      } else if (!active && e.hp > 0) {
        rig.animate('idle', time, { dt, speed: 0, look: dist(p, e) < 9 ? p : undefined })
      } else {
        actionPose(rig, time, {
          dt,
          move: e.move,
          speed: e.speed,
          impact: e.impact,
          progress: e.progress,
          side: e.side,
          look: p,
          ko: e.hp <= 0 && !departing,
          reduced,
        })
        if (b.active && e.key === b.target && e.hp) {
          ring.visible = true
          ring.position.set(e.x, 0.103, e.z)
          ring.rotation.y = reduced ? 0 : p.clock * 2.31
        }
      }
    }
    marks(g, enemies, reduced)
  }
  return { pose, update }
}
