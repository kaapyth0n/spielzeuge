import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { dist } from './port'
import { release } from './quay-types'
import type { Tide } from './tide'
import type { createActor } from './actors'

// Battery, ferrite rails, clear dial and three tuning forks. +Z is the
// front of the receiver. The same geometry drops out of the costume.
function housing() {
  const shells: T.BufferGeometry[] = []
  const ink = new T.Color()
  function part(g: T.BufferGeometry, tint: number) {
    const c = new T.BufferAttribute(new Float32Array(g.getAttribute('position').count * 3), 3)
    ink.setHex(tint)
    const n = g.getAttribute('normal')
    for (let i = 0; i < c.count; i++) {
      const light = 0.67 + 0.36 * n.getZ(i) + 0.29 * n.getY(i) - 0.12 * n.getX(i)
      c.setXYZ(i, ink.r * light, ink.g * light, ink.b * light)
    }
    g.setAttribute('color', c)
    shells.push(g)
  }
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, tint: number) =>
    part(new T.BoxGeometry(w, h, d).translate(x, y, z), tint)
  const dial = (r: number, z: number, tint: number) =>
    part(new T.CylinderGeometry(r, r, 0.034, 12).rotateX(Math.PI / 2).translate(0, 0, z), tint)
  box(0, 0, 0, 0.276, 0.308, 0.112, 0x23182e)
  box(0, 0, 0.065, 0.247, 0.257, 0.069, 0x895675)
  for (const s of [-1, 1]) {
    box(s * 0.138, 0, 0, 0.036, 0.329, 0.15, 0x717189)
    box(s * 0.138, -0.117, 0.011, 0.049, 0.097, 0.171, 0x272239)
    box(s * 0.138, 0.117, 0.011, 0.049, 0.092, 0.171, 0xff8843)
    box(s * 0.103, 0.22, 0, 0.021, 0.134, 0.03, 0xebcab7)
    box(s * 0.103, 0.174, 0, 0.03, 0.046, 0.039, 0x4a3041)
    box(0, s * 0.14, 0.075, 0.234, 0.017, 0.024, 0xffb653)
  }
  dial(0.134, 0.097, 0x1d192b)
  dial(0.108, 0.118, 0xf6d8a4)
  dial(0.089, 0.136, 0x291937)
  for (let i = -1; i <= 1; i++) box(0.046 * i, -0.107, 0.145, 0.028, 0.021, 0.015, 0xffefbf)
  const geo = mergeGeometries(shells)
  for (const g of shells) g.dispose()
  return geo
}

export function relayMarks(scene: T.Scene) {
  const cases = new T.InstancedMesh(housing(), new T.MeshBasicMaterial({ vertexColors: true }), 12)
  const leds = new T.InstancedMesh(
    new T.CylinderGeometry(0.062, 0.062, 0.025, 12).rotateX(Math.PI / 2).translate(0, 0, 0.16),
    new T.MeshBasicMaterial(),
    12
  )
  const material = new T.ShaderMaterial({
    uniforms: { age: { value: 0 }, idle: { value: 0 }, motion: { value: 1 } },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `varying vec2 p;
      void main(){
        p = uv*2.-1.;
        gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `uniform float age,idle,motion;varying vec2 p;
      void main(){
        float r=length(p);
        float a=atan(p.y,p.x);
        float dial=exp(-abs(r-.345)*130.)*(.46+.54*step(.43,abs(cos(3.*a))));
        float pulse=fract(age*.76);
        float ring=exp(-abs(r-.28-pulse*.63)*95.)*(1.-pulse)*motion;
        float falloff=exp(-r*r*9.);
        float lines=step(.73,cos(18.*a))*step(abs(r-.29),.014);
        float ink=(dial+lines)*.57+ring*.8+falloff*.59;
        vec3 col=mix(vec3(.024,.68,.94),vec3(.69,1.,1.),ring+lines);
        col=mix(col,vec3(.003,.003,.013),.73*exp(-r*r*34.));
        gl_FragColor=vec4(col,ink*idle);
        #include <colorspace_fragment>
      }`,
  })
  material.forceSinglePass = true
  const halo = new T.Mesh(new T.PlaneGeometry(3.12, 3.12).rotateX(-Math.PI / 2), material)
  halo.renderOrder = 5
  cases.frustumCulled = leds.frustumCulled = false
  scene.add(cases, leds, halo)
  const mark = new T.Object3D()
  const color = new T.Color()
  let count = 0
  function place(tint: number, glare: number) {
    mark.updateMatrix()
    cases.setMatrixAt(count, mark.matrix)
    leds.setMatrixAt(count, mark.matrix)
    leds.setColorAt(count, color.setHex(tint).multiplyScalar(glare))
    count++
  }
  return function update(g: Tide, rigs: Map<number, ReturnType<typeof createActor>>, reduced: boolean) {
    const { p, battle: b } = g
    count = 0
    halo.visible = false
    for (const e of b.enemies) {
      const rig = rigs.get(e.key)
      if (!rig?.root.visible || !e.hp || p.victory & (1 << e.pack)) continue
      const chest = rig.body.chest
      chest.getWorldQuaternion(mark.quaternion)
      mark.position.set(0, 21, e.model === 4 ? 21 : 17).applyMatrix4(chest.matrixWorld)
      mark.scale.setScalar(e.model === 4 ? 1.07 : 0.86)
      place(e.flash > 0 ? 0xfffadc : 0xff184b, 2.4)
    }
    let nearest = 29
    for (let i = 0; i < 3; i++) {
      if (!(p.victory & (1 << i))) continue
      const q = b.street.signal(i, p.clock)
      const d = dist(q, p)
      if (d > 36) continue
      mark.position.set(q.x, q.y, q.z)
      mark.scale.setScalar(1.13)
      mark.rotation.set(-Math.PI * 0.5 * Math.min(1, q.t / 0.34), reduced ? 0.31 : q.roll, 0.41, 'YXZ')
      const cool = q.t >= release.clatter
      place(cool ? 0x49ebff : 0xff9751, 2.8)
      if (!cool || d >= nearest) continue
      nearest = d
      halo.visible = true
      halo.position.set(q.x, 0.063, q.z)
      material.uniforms.idle.value = Math.min(1, (q.t - release.clatter) * 9) * Math.min(1, (29 - d) / 3)
      material.uniforms.age.value = p.clock
      material.uniforms.motion.value = reduced ? 0 : 1
    }
    for (const mesh of [cases, leds]) {
      mesh.count = count
      mesh.visible = count > 0
      mesh.instanceMatrix.needsUpdate = !!count
    }
    if (count) leds.instanceColor!.needsUpdate = true
  }
}
