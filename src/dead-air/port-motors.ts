import { passengers } from './port-passengers'
import * as T from 'three'
import { Batch, sides } from './architecture-mesh'
import type { Point } from './port'
import { carShell, wheel } from './port-cars'
import { circulation, crossings, phase } from './port-flow'
import { parking } from './port-parking'
import { livery } from './port-livery'
import type { Tide } from './tide'

// Shared falloff for wet pavement, brake lights, contact shadows and
// headlamps. No per-car render targets, spotlights or texture downloads.
function falloff() {
  const size = 64,
    data = new Uint8Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const x = (((i % size) + 0.5) * 2) / size - 1,
      y = ((Math.floor(i / size) + 0.5) * 2) / size - 1
    data.fill(255, i * 4, i * 4 + 3)
    data[i * 4 + 3] = 255 * Math.max(0, 1 - x * x - y * y) ** 2
  }
  const map = new T.DataTexture(data, size, size)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export function motors(scene: T.Scene) {
  const root = new T.Group()
  root.name = 'Port traffic'
  scene.add(root)
  const map = falloff()
  const texture = livery()
  const paint = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, map: texture })
  // Cut a soft, dithered sightline through vehicles between the camera
  // and the runner. Keep their outlines, other cars and reflections intact.
  const runner = { value: new T.Vector3() }
  paint.onBeforeCompile = (shader) => {
    shader.uniforms.runner = runner
    shader.vertexShader =
      'varying vec3 sight;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n sight=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;'
      )
    shader.fragmentShader =
      'varying vec3 sight;uniform vec3 runner;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
      #include <clipping_planes_fragment>
      vec3 aim=runner-cameraPosition;
      vec3 ray=sight-cameraPosition;
      float along=dot(ray.xz,aim.xz)/max(.01,dot(aim.xz,aim.xz));
      if(cameraPosition.y>0. && along<.93 && along>0.) {
        vec3 delta=(ray/max(along,.02)-aim)*vec3(1.,.51,1.);
        float coverage=smoothstep(.35,.91,length(delta));
        float scatter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
        if(coverage<scatter*.90)discard;
      }`
      )
  }
  const light = new T.MeshBasicMaterial({
    map,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    fog: false,
  })
  light.forceSinglePass = true
  const shade = new T.MeshBasicMaterial({ map, transparent: true, color: 0x10091d, depthWrite: false, opacity: 0.94 })
  const flow = circulation(),
    max = flow.cars.length + parking.length
  const batches: T.InstancedMesh[] = []
  function batch(geometry: T.BufferGeometry, material: T.Material, capacity = max) {
    const mesh = new T.InstancedMesh(geometry, material, capacity)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    mesh.count = 0
    root.add(mesh)
    batches.push(mesh)
    return mesh
  }
  const bodies = Array.from({ length: 6 }, (_, kind) => batch(carShell(kind), paint))
  const tyres = new Batch()
  wheel(tyres, 0, 0, 0, 1, 1, 0x899cbf, 12)
  const wheels = batch(tyres.finish(), paint, max * 4)
  // Recessed lane lights leave the pavements, roofline and quest markers
  // clear. Drivers observe the same phase as the lit stop bars.
  const strip = new Batch()
  for (let i = -3; i <= 3; i++) strip.top(0.349 * i, 0, 0, 0.273, 0.097, 0xffffff)
  const signals = batch(strip.finish(), paint, crossings.length * 4)
  signals.layers.set(2)
  const shadow = batch(new T.PlaneGeometry(), shade)
  const glow = batch(new T.PlaneGeometry(), light, (max + 1) * 12)
  shadow.layers.set(2)
  glow.layers.set(2)
  glow.renderOrder = 2
  const matrix = new T.Matrix4(),
    local = new T.Matrix4(),
    transform = new T.Matrix4(),
    color = new T.Color()
  const people: Point[] = []
  const stopped: { x: number; z: number; radius: number }[] = []
  scene.userData.stoppedTraffic = stopped
  let residents: T.Object3D | undefined, bike: T.Object3D | undefined
  let last: number | undefined
  let time = 0
  let active: Tide | undefined
  let lastX = 0,
    lastZ = 0
  function free(x: number, z: number, yaw?: number) {
    return !active || flow.free(x, z, active.p, active.p.ride || yaw !== undefined, yaw ?? active.p.yaw)
  }
  free.contact = flow.contact
  function detach() {
    if (active?.trafficFree === free) active.trafficFree = undefined
    active = undefined
  }
  function place(
    mesh: T.InstancedMesh,
    x: number,
    y: number,
    z: number,
    pitch: number,
    sx: number,
    sy: number,
    sz: number
  ) {
    const s = Math.sin(pitch),
      c = Math.cos(pitch)
    local.set(sx, 0, 0, x, 0, c * sy, -s * sz, y, 0, s * sy, c * sz, z, 0, 0, 0, 1)
    mesh.setMatrixAt(mesh.count++, transform.multiplyMatrices(matrix, local))
  }
  function lights(
    moto: boolean,
    speed: number,
    braking: boolean,
    turn: number,
    strength: number,
    reversing = false,
    player = false
  ) {
    const floor = -Math.PI * 0.5
    function flare(x: number, y: number, z: number, w: number, h: number, tint: number, gain: number, angle = floor) {
      glow.setColorAt(glow.count, color.setHex(tint).multiplyScalar(gain * strength))
      place(glow, x, y, z, angle, w, h, 1)
    }
    const length = moto ? 1.18 : 2.17
    const rear = moto ? 0.914 : 0.51
    const head = moto ? 0.95 : 0.53
    const width = moto ? 0.11 : 0.59
    const trail = 1 + Math.min(3.2, speed * 0.3)
    const lamp = reversing ? 0xe7f3ff : braking ? 0xff172c : 0xff2e61
    flare(0, 0.026, length + 2.35, moto ? 2.54 : 3.71, 7.36, 0x7ad4ff, 0.52)
    flare(0, 0.027, -length - 0.41, moto ? 1.54 : 2.79, braking ? 3.77 : 2.64, lamp, braking ? 1.14 : 0.45)
    for (const f of sides) {
      const x = width * f
      flare(x, head, moto ? 1.01 : 2.14, 1.43, 0.67, 0xaff7ff, 1.45, 0)
      flare(
        x,
        rear,
        -length,
        player ? 0.61 : 1.08,
        player ? (braking ? 0.32 : 0.19) : braking ? 0.68 : 0.38,
        lamp,
        player ? (braking ? 1.2 : 0.7) : braking ? 2.1 : 1,
        0
      )
      if (speed > 1) flare(x, 0.035, -length - trail * 0.37, moto ? 0.22 : 0.34, trail, lamp, 0.79)
      if (turn * f < 0 && time % 0.72 < 0.36) {
        flare(x * 1.21, head, length, 0.49, 0.43, 0xff9b30, 2.1, 0)
        flare(x * 1.21, rear, -length, 0.49, 0.43, 0xff9b30, 2.1, 0)
      }
    }
  }
  function junctions(p: Point) {
    for (let i = 0; i < crossings.length; i++) {
      const [x, z] = crossings[i]
      if ((x - p.x) ** 2 + (z - p.z) ** 2 > 39 * 39) continue
      for (let j = 0; j < 4; j++) {
        const yaw = (j * Math.PI) / 2,
          s = Math.sin(yaw),
          c = Math.cos(yaw)
        const state = phase(time, i, Boolean(j % 2))
        color.setHex(state < 7 ? 0x2bffdf : state < 8 ? 0xffad39 : 0xff3857)
        matrix.makeRotationY(yaw).setPosition(x - 6.61 * s - 1.86 * c, 0.051, z - 6.61 * c + 1.86 * s)
        signals.setColorAt(signals.count, color)
        signals.setMatrixAt(signals.count++, matrix)
        glow.setColorAt(glow.count, color.multiplyScalar(0.57))
        place(glow, 0, 0.004, 0, -Math.PI / 2, 3.54, 0.95, 1)
      }
    }
  }
  function update(game: Tide) {
    const { p } = game
    runner.value.set(p.x, 1.02, p.z)
    if (
      active !== game ||
      Math.abs(lastX - p.x) > 5 ||
      Math.abs(lastZ - p.z) > 5 ||
      (last !== undefined && Math.abs(p.clock - last) > 0.4)
    ) {
      detach()
      active = game
      for (const name of ['Runner bike', 'Evacuation coach']) {
        const part = scene.getObjectByName(name)
        if (part instanceof T.Mesh && !part.material.map) {
          part.material.map = texture
          part.material.needsUpdate = true
        }
      }
      active.trafficFree = free
      flow.reset(p, p.ride, p.yaw)
      if (p.out >= 0 && game.tail) flow.reset(game.tail, false)
    }
    lastX = p.x
    lastZ = p.z
    const dt = last === undefined ? 0 : Math.max(0, Math.min(p.clock - last, 0.14))
    last = p.clock
    residents ??= scene.getObjectByName('Port residents')
    people.length = 0
    people.push(p)
    // The steam valve vents across the southbound lane on the opening shot.
    if (p.clock < 4.8) people.push({ x: 1.86, z: 61 })
    if (p.out >= 0 && game.tail) people.push(game.tail)
    const riders = passengers(game)
    for (const q of riders.members) if (q.y < 0.29) people.push(q)
    for (const q of riders.shift.crew) if (q.y < 0.29) people.push(q)
    for (const fighter of game.battle.street.leaving.values()) people.push(fighter)
    if (game.battle.active || game.battle.outcome) {
      for (const fighter of game.battle.enemies)
        if (fighter.pack === game.battle.pack && (fighter.hp > 0 || fighter.move === 'down')) people.push(fighter)
      if (['tell', 'slam', 'recover', 'stun', 'down'].includes(game.battle.boss.phase)) people.push(game.battle.boss)
    }
    if (residents) for (const obj of residents.children) if (obj.visible) people.push(obj.position)
    for (let d = 0; d < dt; d += 0.05) {
      const step = Math.min(0.05, dt - d)
      time += step
      flow.advance(time, step, people, p.ride, p.yaw)
    }
    stopped.length = 0
    for (const mesh of batches) mesh.count = 0
    junctions(p)
    function vehicle(
      x: number,
      z: number,
      yaw: number,
      kind: number,
      speed: number,
      spin: number,
      brake: boolean,
      turn: number,
      parked = false,
      reversing = false
    ) {
      const dx = p.x - x,
        dz = p.z - z
      const d2 = dx * dx + dz * dz
      if (d2 > 65 * 65) return
      const moto = kind === 3,
        body = bodies[moto && parked ? 5 : kind]
      const s = Math.sin(yaw),
        c = Math.cos(yaw)
      matrix.makeRotationY(yaw).setPosition(x, 0.018, z)
      body.setMatrixAt(body.count++, matrix)
      if (d2 < 45 * 45) {
        place(shadow, 0, 0.021, 0, -Math.PI / 2, moto ? 1.72 : 3.95, moto ? 3.83 : 7.55, 1)
        if (moto) {
          place(wheels, 0, 0.36, -0.84, spin / 0.36, 0.19, 0.36, 0.36)
          place(wheels, 0, 0.34, 0.92, spin / 0.34, 0.127, 0.34, 0.34)
        } else
          for (const f of sides)
            for (const a of sides) place(wheels, 0.825 * f, 0.343, 1.365 * a, spin / 0.343, 0.122, 0.343, 0.343)
      }
      if (parked) return
      // Residents need room to sidestep a vehicle as it starts to move.
      if (d2 < 38 * 38)
        for (const f of [-1, 0, 1]) {
          const u = f * (moto ? 0.77 : 1.37) + (f === 1 ? speed * 0.043 : 0)
          stopped.push({ x: x + s * u, z: z + c * u, radius: moto ? 1.02 : 1.55 })
        }
      lights(moto, speed, brake, turn, Math.min(1, (65 - Math.sqrt(d2)) / 28), reversing)
    }
    for (const m of flow.cars)
      if (!m.hidden) vehicle(m.x, m.z, m.yaw, m.kind, m.speed, m.spin, m.brake, m.turn, false, m.reverse > 0)
    for (const m of parking) vehicle(m.x, m.z, m.yaw, m.kind, 0, 0, false, 0, true)
    if (p.ride) {
      bike ??= scene.getObjectByName('Runner bike')
      if (bike)
        for (const m of bike.children)
          if (m.userData.radius) {
            m.rotation.set(game.roll / m.userData.radius, m.position.z > 0 ? game.bars : 0, 0, 'YXZ')
          }
      matrix.makeRotationY(p.yaw).setPosition(p.x, 0.018, p.z)
      lights(true, game.speed, game.braking || game.speed < 1 || game.impact > 0, 0, 1, false, true)
    }
    for (const mesh of batches) {
      mesh.visible = mesh.count > 0
      if (!mesh.visible) continue
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }
  return {
    cars: flow.cars,
    texture,
    update,
    dispose() {
      if (scene.userData.stoppedTraffic === stopped) delete scene.userData.stoppedTraffic
      detach()
      root.removeFromParent()
      for (const mesh of batches) {
        mesh.dispose()
        mesh.geometry.dispose()
      }
      for (const m of [light, paint, shade, map, texture]) m.dispose()
    },
  }
}
