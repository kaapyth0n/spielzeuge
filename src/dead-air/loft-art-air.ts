import * as T from 'three'
import { aqua, Batch, dark, edge, gold, ink, iron, sides, white, type Vec } from './architecture-mesh'
import { model } from './traffic'
import { clamp, dist } from './port'
import { launch, radius, rings, roofs } from './loft-plan'
import { spectrum } from './loft-art-decks'
import type { Tide } from './tide'

const tau = Math.PI * 2
const strip = (
  b: Batch,
  q: (t: number, r: number) => Vec,
  a: number,
  z: number,
  r: number,
  w: number,
  col: number
) => {
  b.quad(q(a, r), q(z, r), q(z, r + w), q(a, r + w), col)
}

function turbine() {
  const m = new Batch(),
    rotor = new Batch()
  m.drum(0, 0.019, 0, 2.025, 0.046, ink, 40)
  const point =
    (h: number) =>
    (t: number, r: number): Vec => [Math.cos(t) * r, h, Math.sin(t) * r]
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * tau,
      u = tau / 56
    strip(m, point(0.071), a, a + u * 0.932, 1.492, 0.448, i % 7 ? dark : iron)
    strip(m, point(0.073), a, a + u * 0.992, 1.482, 0.059, aqua)
    strip(m, point(0.075), a, a + u * 0.743, 1.736, 0.098, i % 3 ? gold : ink)
    strip(m, point(0.076), a, a + u * 0.812, 1.913, 0.093, i % 7 ? edge : white)
    if (i % 2 === 0) m.beam(point(0.105)(a, 0.21), point(0.105)(a, 1.51), 0.019, dark)
    if (i % 4 === 0) {
      const p = point(0.086)
      rotor.quad(p(a, 0.22), p(a + 0.269, 0.22), p(a + 0.085, 1.41), p(a - 0.149, 1.38), i % 8 ? iron : 0x355376)
      rotor.quad(p(a + 0.056, 0.86), p(a + 0.097, 0.86), p(a + 0.086, 1.35), p(a + 0.034, 1.35), aqua)
    }
  }
  for (const d of sides) {
    m.beam([d * 0.523, 0.131, 0.19], [0, 0.131, -0.33], 0.092, white)
    m.beam([d * 0.523, 0.132, 0.52], [0, 0.132, 0], 0.089, aqua)
  }
  m.drum(0, 0.076, 0, 0.664, 0.039, dark)
  return [model(m), model(rotor)]
}

function toroid() {
  const m = new Batch()
  const at = (a: number, r: number): Vec => [Math.cos(a) * r, Math.sin(a) * r, 0]
  for (let j = 0; j < 68; j++) {
    const a = (j * tau) / 68,
      u = tau / 68
    if (j % 17 !== 0) {
      strip(m, at, a, a + u, radius - 0.019, 0.079, white)
      strip(m, at, a, a + u, radius + 0.06, 0.047, aqua)
      strip(m, at, a, a + u, radius + 0.107, 0.067, 0x236e82)
      strip(m, at, a, a + u * 0.24, radius + 0.183, j % 2 ? 0.069 : 0.129, j % 2 ? edge : white)
    }
    if (j % 17 === 0) {
      const angle = a + 0.5 * u
      const nose = at(angle, radius - 0.149)
      for (const d of sides) {
        m.beam(nose, at(angle + d * 0.116, radius + 0.192), 0.096, gold)
        m.beam(at(angle + d * 0.096, radius + 0.28), at(angle, radius + 0.052), 0.043, white)
      }
    }
  }
  return model(m)
}

function current() {
  const tube = new T.CylinderGeometry(2.18, 1.62, 1, 48, 1, true).translate(0, 0.5, 0)
  return new T.Mesh(
    tube,
    new T.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        ink: { value: new T.Color() },
        altitude: { value: 0 },
        burst: { value: 0 },
        height: { value: 1 },
      },
      transparent: true,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      depthWrite: false,
      vertexShader: `
    varying vec2 v;
    varying float fade;
    varying vec3 eye;
    void main(){
      v=uv;
      vec4 p=modelViewMatrix*vec4(position,1.);
      fade=smoothstep(.35,2.5,-p.z)*(1.-smoothstep(27.,81.,-p.z));
      eye=p.xyz;
      gl_Position=projectionMatrix*p;
    }`,
      fragmentShader: `
    uniform vec3 ink;
    uniform float time;
    uniform float altitude;
    uniform float height;
    uniform float burst;
    varying vec2 v;
    varying float fade;
    varying vec3 eye;
    void main(){
      float y=v.y*height;
      float flow=y*.226-time*1.41;
      float band=fract(flow);
      float side=v.x*6.2831853;
      float arc=v.x*3.+.24*y-time*.747;
      float ribbon=fract(arc);
      float turn=pow(max(0.,cos(side*2.+time*2.7-y*1.2)),4.);
      float trail=(1.-smoothstep(.0,.053,ribbon))*(.46+.54*turn);
      float saw=abs(fract(v.x*8.)-.5);
      float glyph=fract(flow+saw*.47);
      float chevron=(1.-smoothstep(.0,.054,glyph))*(1.-smoothstep(.262,.419,saw));
      float air=(1.-smoothstep(.0,.79,band))*(.15+.93*turn);
      float ring=1.-smoothstep(.012,.036,abs(band-.59));
      float cover=exp(-.47*y);
      float level=smoothstep(.06,.68,y)*(1.-smoothstep(.72,1.,v.y));
      float back=1.-smoothstep(.37,1.68,abs(eye.x));
      float pressure=fade*level*mix(.68+cover*.54,.47,back*burst);
      float glow=(.078*air+.31*trail+.044*ring+.15*chevron+.019)*pressure;
      glow*=.56+.31*altitude+.33*burst+.64*cover;
      gl_FragColor=vec4((ink+vec3(.075,.054,.084))*glow,1.);
      #include <colorspace_fragment>
    }`,
    })
  )
}

// Ground lifts are physical ventilators. The airborne gates are holograms,
// absent on the ground so the ordinary street view stays uncluttered.
export function windArt(scene: T.Scene, reduced: boolean) {
  const [base, fan] = turbine()
  const flow = current()
  const shafts = launch.map((q, id) => {
    const rim = base.clone(),
      rotor = fan.clone(),
      wind = flow.clone()
    wind.material = flow.material.clone()
    wind.material.forceSinglePass = true
    const dye = [aqua, 0xff85c4, gold, 0x59fbda][id]
    wind.material.uniforms.ink.value.setHex(dye)
    wind.material.uniforms.height.value = q.y
    wind.scale.y = q.y
    rim.position.set(q.x, 0, q.z)
    rotor.position.copy(rim.position)
    wind.position.copy(rim.position)
    rim.rotation.y = -q.angle
    scene.add(rim, rotor, wind)
    const cone = wind.clone()
    cone.material = wind.material.clone()
    cone.material.forceSinglePass = true
    cone.scale.set(2.5, q.y, 2.5)
    cone.layers.set(2)
    scene.add(cone)
    return { q, rotor, wind, rim, cone }
  })
  const ring = toroid()
  const gates = rings.map((q) => {
    const mesh = ring.clone()
    mesh.position.set(q.x, q.y, q.z)
    mesh.layers.set(2)
    mesh.material = ring.material.clone()
    mesh.material.transparent = true
    mesh.material.depthWrite = false
    mesh.material.forceSinglePass = true
    mesh.renderOrder = 1
    scene.add(mesh)
    return { q, mesh }
  })
  const hint = new T.Mesh(
    new T.RingGeometry(0.747, 0.8, 40).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.834,
      depthWrite: false,
      color: aqua,
      side: T.DoubleSide,
    })
  )
  hint.layers.set(2)
  scene.add(hint)
  return (g: Tide) => {
    const { loft, p, leap } = g
    const t = reduced ? 0 : p.clock
    for (const { q, rotor, wind, rim, cone } of shafts) {
      const d = dist(q, p)
      rim.visible = rotor.visible = d < 88
      rotor.rotation.y = t * 4.426
      wind.visible = d < 64 && !p.ride && !g.battle.active && !p.radio.on
      const u = wind.material.uniforms
      u.time.value = t
      u.altitude.value = clamp(leap.y / 11, 0, 1)
      u.burst.value = Number(loft.lift === q.id)
      cone.visible = wind.visible && loft.active && !!(p.loft.beacons & (1 << q.id))
      if (cone.visible) {
        const c = cone.material.uniforms
        c.time.value = t + 0.91
        c.altitude.value = 0.29
        c.ink.value.setHex(0x71dc96)
      }
    }
    for (const { q, mesh } of gates) {
      const horizontal = dist(q, p)
      const ahead = (q.x - p.x) * Math.sin(p.bearing) - (q.z - p.z) * Math.cos(p.bearing)
      mesh.visible = loft.active && horizontal < 72 && leap.y > 3 && ahead > -1.2 && (leap.air || horizontal > 11)
      if (!mesh.visible) continue
      const found = p.loft.rings & (1 << q.id)
      const fade =
        clamp((72 - horizontal) / 27, 0, 1) * clamp((leap.y - 3) / 4, 0, 1) * clamp((ahead + 1.2) / 2.4, 0, 1)
      mesh.material.color.setHex(found ? 0x66b7d4 : 0xffffff)
      mesh.material.opacity = fade * (found ? 0.443 : 0.96)
      mesh.rotation.set(0, -q.angle, (q.id % 2 ? -1 : 1) * t * 0.25, 'YXZ')
    }
    hint.visible = false
    if (loft.active && leap.air) {
      const target = roofs.find((q) => Math.abs(p.x - q.x) < q.a && Math.abs(p.z - q.z) < q.b && q.y < leap.y)
      const base = target?.y ?? 0
      if (leap.y > base + 0.269) {
        hint.visible = true
        hint.material.color.setHex(target ? spectrum[target.id] : aqua)
        hint.position.set(p.x, base + 0.132, p.z)
        hint.scale.setScalar(1 + Math.min(1.38, (leap.y - base) * 0.081))
      }
    }
  }
}
