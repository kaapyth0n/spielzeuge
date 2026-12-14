import * as T from 'three'
import { dist } from './port'
import { armed, patrols, reach, sightDistance, strikingRadius, type Guard } from './port-patrol'
import { flyer } from './traffic'
import type { Tide } from './tide'

// A small dynamic fan follows the actual sight lines around a corner.
// Only its outline changes, so no geometry or shader is allocated per frame.
function scanner() {
  const n = 36,
    geo = new T.BufferGeometry(),
    indices: number[] = []
  const xyz = new T.BufferAttribute(new Float32Array((n + 2) * 3), 3).setUsage(T.DynamicDrawUsage)
  for (let i = 1; i <= n; i++) indices.push(0, i, i + 1)
  geo.setAttribute('position', xyz)
  geo.setIndex(indices)
  geo.boundingSphere = new T.Sphere(new T.Vector3(), 1)
  const time = { value: 0 },
    lock = { value: 0 }
  const cone = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { time, lock },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v;
      void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float time;uniform float lock;
      void main(){
        float r=length(v);
        float angle=atan(v.x,v.y);
        float sweep=1.-smoothstep(.0,.13,abs(angle-sin(time*2.15)*.85));
        float lines=step(.93,fract(r*9.-time*.6))*.061;
        float edge=smoothstep(.988,1.,r)+smoothstep(.845,.86,abs(angle));
        vec3 amber=vec3(1.,.51,.086);
        vec3 rose=vec3(1.,.046,.14);
        float light=.074+lock*.067+lines+sweep*.14+edge*.25;
        gl_FragColor=vec4(mix(amber,rose,lock),light);
        #include <colorspace_fragment>
      }`,
    })
  )
  function aim(d: Guard, t: number) {
    time.value = t
    lock.value = d.alert
    const radius = reach(d)
    for (let i = 0; i <= n; i++) {
      const angle = 0.86 * ((2 * i) / n - 1),
        yaw = angle + d.yaw
      const range = sightDistance(d, Math.sin(yaw), Math.cos(yaw), radius) / radius
      xyz.setXYZ(i + 1, range * Math.sin(angle), 0, range * Math.cos(angle))
    }
    xyz.needsUpdate = true
    cone.position.set(d.x, 0.087, d.z)
    cone.scale.setScalar(radius)
    cone.rotation.y = d.yaw
  }
  return { cone, aim }
}
function ring(width: number, color: number, opacity: number) {
  const material = new T.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false })
  return new T.Mesh(new T.RingGeometry(1 - width, 1, 52).rotateX(-Math.PI / 2), material)
}

export function patrolView(scene: T.Scene, reduced: boolean) {
  const drone = flyer()
  const scouts = patrols.map(() => {
    const shell = drone.clone()
    const lamp = shell.children[0] as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
    // Fade only the shell when it passes right through the chase camera.
    // The projected warning and floor marker remain legible at all times.
    const shells = [shell, ...(shell.children as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>[])]
    const parts = shells.map((part) => {
      const mat = (part.material = part.material.clone())
      mat.alphaHash = true
      return mat
    })
    const sweep = scanner(),
      mark = ring(0.075, 0x68d2fd, 0.35)
    scene.add(shell, sweep.cone, mark)
    return { shell, parts, lamp, mark, ...sweep }
  })
  const edge = ring(0.043, 0xff5569, 0.94)
  const countdown = ring(0.086, 0xffe6ad, 0.82)
  const target = new T.Vector3()
  const origin = new T.Vector3()
  const beam = new T.Mesh(
    new T.CylinderGeometry(0.012, 0.036, 1, 6).rotateX(Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0xff7655, transparent: true, opacity: 0.81, depthWrite: false })
  )
  scene.add(edge, countdown, beam)

  return (game: Tide, low: boolean, dialogue: boolean, camera?: T.PerspectiveCamera) => {
    const { p } = game
    const duty = game.patrol.scanning && !game.battle.active && !game.loft.active
    const t = reduced ? 0 : p.clock
    edge.visible = countdown.visible = beam.visible = false
    // Also called for a cat's camera with zero guards. Never leave parts
    // of a previous view visible when switching feeds or entering a room.
    scouts.forEach(({ shell, parts, lamp, mark, cone, aim }, i) => {
      const d = game.guards[i]
      const range = d ? dist(p, d) : Infinity
      shell.visible = !!d && !d.offline && range < 45 && !dialogue
      cone.visible = mark.visible = false
      if (!shell.visible) return
      const on = !d.stun,
        alert = armed(d)
      const searching = d.phase === 'search' || d.phase === 'signal',
        charging = d.phase === 'charge'
      const height = on ? 3.34 - 0.8 * d.alert + Math.sin(t * 2 + i) * 0.117 : 0.46
      shell.position.set(d.x, height, d.z)
      if (camera) {
        const narrow = T.MathUtils.clamp((1.1 - camera.aspect) * 1.5, 0, 1)
        const distance = camera.position.distanceTo(shell.position)
        const opacity = T.MathUtils.smoothstep(distance, 2.1 + narrow, 3.8 + 1.4 * narrow)
        shell.visible = opacity > 0.012
        for (const m of parts) m.opacity = opacity
      }
      shell.rotation.set(0, d.yaw, 0)
      shell.rotateX(on ? (alert ? 0.19 : 0.035) + d.wind * 0.28 : 0.31)
      shell.rotateZ(on ? 0.038 * Math.sin(t * 3 + i) : 0.51)
      lamp.material.color.setHex(
        !on
          ? 0x372643
          : alert && d.phase !== 'mark'
          ? 0xff2856
          : searching || alert || (duty && !d.lock)
          ? 0xffbd61
          : 0x78e0ef
      )
      for (let f = 1; f <= 2; f++) {
        const fan = shell.children[f]
        fan.visible = range < (low ? 13 : 24)
        if (fan.visible && on) fan.rotation.y = t * (f === 1 ? 10.3 : -10.3)
      }
      mark.visible = on && range < 29 && !game.loft.active && !game.battle.active
      mark.position.set(d.x, 0.077, d.z)
      mark.scale.setScalar(alert ? 1.18 : 0.78)
      mark.material.color.copy(lamp.material.color)
      mark.material.opacity = alert ? 0.87 : duty ? 0.51 : 0.23
      cone.visible =
        mark.visible &&
        !d.lock &&
        !charging &&
        (duty || searching || alert) &&
        (!game.patrol.lead || game.patrol.lead === d)
      if (cone.visible) aim(d, t)
      if (!on || (!alert && !searching)) return
      edge.visible = true
      edge.position.set(d.point.x, 0.112, d.point.z)
      edge.material.color.setHex(charging ? 0xff3f61 : searching ? 0xf9bd67 : 0xff9579)
      edge.scale.setScalar(charging ? strikingRadius : searching ? 1.09 : 1.55)
      countdown.visible = charging || searching
      countdown.position.copy(edge.position)
      countdown.position.y += 0.004
      countdown.scale.setScalar(charging ? Math.max(0.09, strikingRadius * (1 - d.wind)) : 0.46 + 0.5 * (t % 1))
      beam.visible = alert
      if (alert) {
        origin.set(0, -0.078, 0.511).applyQuaternion(shell.quaternion).add(shell.position)
        target.copy(edge.position)
        beam.position.lerpVectors(origin, target, 0.5)
        beam.lookAt(target)
        beam.scale.set(1, 1, origin.distanceTo(target))
        beam.material.color.copy(lamp.material.color)
        beam.material.opacity = charging ? 0.92 : 0.47
      }
    })
  }
}
