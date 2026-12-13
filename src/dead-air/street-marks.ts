import * as T from 'three'
import { Batch, edge, dark, white, iron, gold, ink, sides } from './architecture-mesh'
import { model } from './traffic'
import { contact } from './port-light'
import type { Tide } from './tide'
import { installSite, plan } from './street-work'
import { dist, blocks, sites } from './port'

const brass = 0xda8b51
const paint = [0xff9928, 0x208b9f, 0xcb4059, 0x6344b3]
const light = [0xffcd6c, 0x7afff4, 0xff9f7f, 0xbcafff]
const cable = 0xefe9b6
const aqua = 0x71fff2

function post(id: number) {
  const b = new Batch(),
    glow = new Batch()
  const color = paint[id],
    shine = light[id]
  b.box(0, 0.014, 0, 0.7, 0.074, 0.54, 0x151225)
  b.box(0, 0.043, 0, 0.7, 0.013, 0.54, iron)
  b.box(0, 0.14, 0, 0.65, 0.22, 0.46, dark)
  b.box(0, 0.25, 0, 0.59, 0.12, 0.43, color)
  for (const s of sides) {
    b.box(s * 0.25, 0.13, 0, 0.085, 0.24, 0.51, ink)
    for (const z of sides) b.box(s * 0.25, 0.07, z * 0.22, 0.12, 0.08, 0.105, edge)
  }
  if (id === 0) {
    b.beam([0, 0.27, 0], [0, 2.38, 0], 0.042, iron, 9)
    b.beam([0, 0.38, 0], [0, 1.04, 0], 0.065, brass, 9)
    for (const h of [0.48, 0.91, 1.76, 2.09, 2.49]) {
      b.beam([0, h, 0], [0, h + 0.062, 0], 0.099, dark, 10)
      glow.beam([0, h + 0.037, 0], [0, h + 0.055, 0], 0.102, shine, 10)
    }
    for (const s of sides) {
      b.beam([s * 0.28, 0.27, 0], [0, 0.91, 0], 0.029, iron)
      b.box(s * 0.146, 2.32, 0, 0.245, 0.35, 0.155, ink)
      b.box(s * 0.146, 2.32, 0, 0.218, 0.314, 0.184, brass)
      for (const z of sides) {
        glow.box(s * 0.146, 2.32, z * 0.103, 0.179, 0.256, 0.028, white)
        for (let j = 0; j < 4; j++) b.box(s * 0.146, 2.24 + j * 0.057, z * 0.122, 0.19, 0.012, 0.019, iron)
      }
    }
    b.box(0, 2.55, 0, 0.66, 0.054, 0.26, color)
    b.beam([-0.215, 0.46, 0.126], [0.215, 0.46, 0.126], 0.123, ink, 14)
    for (let j = -5; j <= 5; j++) b.beam([j * 0.034, 0.46, 0.126], [j * 0.034 + 0.022, 0.46, 0.126], 0.127, gold, 14)
  } else if (id === 1) {
    b.box(0, 0.475, 0, 0.671, 0.425, 0.424, iron)
    b.box(0, 0.49, 0, 0.648, 0.39, 0.455, 0x2d8192)
    b.box(0, 0.703, 0, 0.692, 0.066, 0.47, cable)
    for (const s of sides) {
      b.box(s * 0.19, 0.68, 0, 0.073, 0.12, 0.49, ink)
      b.box(s * 0.235, 0.785, 0, 0.029, 0.12, 0.052, edge)
      glow.box(0, 0.505, s * 0.242, 0.07, 0.224, 0.022, white)
      glow.box(0, 0.505, s * 0.244, 0.223, 0.071, 0.024, white)
      glow.box(s * 0.35, 0.49, 0, 0.022, 0.224, 0.07, 0x68fff4)
      glow.box(s * 0.351, 0.49, 0, 0.024, 0.07, 0.224, 0x68fff4)
      b.box(s * 0.25, 0.429, 0.229, 0.08, 0.023, 0.02, dark)
      b.box(s * 0.26, 0.295, 0, 0.084, 0.085, 0.44, ink)
    }
    b.box(0, 0.84, 0, 0.52, 0.044, 0.054, ink)
    glow.box(0, 0.834, 0, 0.32, 0.034, 0.057, aqua)
    b.beam([0.174, 0.726, 0.15], [0.174, 0.889, 0.15], 0.064, iron, 10)
    glow.beam([0.174, 0.84, 0.15], [0.174, 0.878, 0.15], 0.065, aqua, 10)
  } else if (id === 2) {
    b.box(0, 0.425, 0, 0.582, 0.283, 0.38, 0x802534)
    b.box(0, 0.57, 0, 0.84, 0.05, 0.535, brass)
    b.box(0, 0.6, 0, 0.824, 0.027, 0.51, cable)
    for (const s of sides) {
      b.box(0, 0.435, s * 0.195, 0.42, 0.023, 0.015, brass)
      b.box(s * 0.248, 0.455, 0.198, 0.027, 0.211, 0.024, color)
      const x = 0.238,
        z = 0.11 * s
      b.beam([x, 0.62, z], [x, 0.756, z], 0.081, color, 12)
      b.beam([x, 0.739, z], [x, 0.756, z], 0.083, white, 12)
      b.beam([x, 0.756, z], [x, 0.759, z], 0.071, 0x60271c, 12)
      b.box(x + 0.093, 0.686, z, 0.079, 0.062, 0.024, cable)
    }
    for (const [h, r, c] of [
      [0.62, 0.149, iron],
      [0.665, 0.136, color],
      [1.028, 0.137, edge],
      [1.074, 0.095, cable],
      [1.102, 0.128, ink],
    ]) {
      b.beam([-0.092, h, 0], [-0.092, h + (h === 0.665 ? 0.365 : 0.052), 0], r, c, 16)
    }
    glow.beam([-0.092, 0.941, 0], [-0.092, 0.98, 0], 0.14, shine, 16)
    b.box(-0.31, 0.84, 0, 0.032, 0.29, 0.064, iron)
    for (const h of [0.7, 0.974]) b.box(-0.23, h, 0, 0.172, 0.028, 0.064, ink)
  } else {
    for (const s of sides) {
      b.box(s * 0.245, 0.411, 0, 0.092, 0.464, 0.42, iron)
      b.beam([s * 0.22, 0.56, 0], [s * 0.31, 0.56, 0], 0.246, color, 12)
      b.beam([s * 0.312, 0.56, 0], [s * 0.335, 0.56, 0], 0.128, ink, 12)
      b.beam([s * 0.336, 0.56, 0], [s * 0.354, 0.56, 0], 0.071, brass, 8)
    }
    for (let j = -6; j <= 6; j++) {
      const x = j * 0.033
      b.beam([x - 0.015, 0.56, 0], [x + 0.015, 0.56, 0], 0.186, j % 3 ? edge : cable, 14)
    }
    // Rope becket and a striped cork float hang from the spool brake.
    for (let j = 0; j < 20; j++) {
      const loop = (t: number): [number, number, number] => [
        0.07 + 0.117 * Math.cos(t),
        0.714 + 0.206 * Math.sin(t),
        0.243 + 0.029 * Math.cos(2 * t),
      ]
      const a = (j * Math.PI) / 10
      b.beam(loop(a), loop(a + Math.PI / 10), 0.018, j % 3 ? brass : cable, 6)
    }
    for (const s of sides) {
      const x = -0.336 * s
      b.beam([x, 0.69, 0.19], [x, 0.99, 0.19], 0.085, 0xff653b, 8)
      b.beam([x, 0.8, 0.19], [x, 0.88, 0.19], 0.088, 0xffebc4, 8)
      b.beam([x, 0.71, 0.19], [x, 0.51, 0], 0.014, cable, 5)
    }
    b.box(0, 0.32, 0.239, 0.55, 0.09, 0.062, dark)
    for (let i = -1; i <= 1; i++) glow.box(i * 0.086, 0.326, 0.277, 0.051, 0.035, 0.01, shine)
    b.beam([0.35, 0.56, 0], [0.35, 0.855, 0], 0.024, iron)
    b.beam([0.34, 0.855, 0], [0.46, 0.855, 0], 0.04, gold, 7)
    b.beam([-0.24, 0.642, 0], [-0.24, 1.47, 0], 0.014, edge)
    glow.beam([-0.24, 1.44, 0], [-0.24, 1.5, 0], 0.027, white, 8)
  }
  const rig = model(b)
  const vapor = id === 2 ? steam() : undefined
  if (vapor) rig.add(vapor)
  const bulbs = model(glow)
  const pool = new T.Mesh(
    new T.PlaneGeometry(4.3, 4.3).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { pulse: { value: 1 }, tint: { value: new T.Color(shine) } },
      vertexShader:
        'varying vec2 v; void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;uniform float pulse;uniform vec3 tint;void main(){float q=dot(v,v);float mark=1.-smoothstep(.0,.017,abs(q-.39));gl_FragColor=vec4(tint,pulse*(.35*mark+.33*exp(-q*4.5)*smoothstep(.006,.085,q)));}',
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
  )
  pool.position.y = 0.044
  rig.add(contact(1.5, 1.2), bulbs, pool)
  rig.name = ['Signal lamp', 'Clinic bag', 'Tea counter', 'Winch'][id]
  return { rig, pool, bulbs, vapor }
}
function steam() {
  const m = new T.ShaderMaterial({
    uniforms: { age: { value: 0 } },
    vertexShader: `varying vec2 v;
      void main(){
        v=uv;
        vec4 q=modelViewMatrix*vec4(0.,0.,0.,1.);
        gl_Position=projectionMatrix*(q+vec4(position.xy,0.,0.));
      }`,
    fragmentShader: `varying vec2 v;uniform float age;
      void main(){
        float t=age*1.33;
        float y=v.y;
        float x=v.x-.5-.22*y*y-.12*y*sin(10.*y-t);
        float a=0.;
        for(int i=0;i<3;i++){
          float j=float(i);
          float drift=.10*sin(y*13.-t+j*2.)*y+.11*sin(j*4.)*(.25+y);
          float w=.035+.071*y;
          float d=(x+drift)/w;
          a+=exp(-d*d)*(.44+.42*sin(t*3.-y*19.+j));
        }
        float opacity=a*.44*smoothstep(.0,.11,y)*(1.-smoothstep(.0,.98,y));
        gl_FragColor=vec4(1.,.88,.84,opacity);
      }`,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
  })
  const q = new T.Mesh(new T.PlaneGeometry(0.81, 1.08), m)
  q.position.set(0.238, 1.289, 0.11)
  return q
}
function lights() {
  const strip = new Batch()
  // Stagger the amber studs slightly across the pedestrian strip.
  for (let i = 0; i < 17; i++) {
    const x = -29 + i * 2.6
    const z = 48.25 - Math.max(0, i - 12) * 2.1
    strip.box(x, 0.082, z, 0.32, 0.036, 0.13, cable)
    for (const s of sides) strip.beam([x + 0.09, 0.08, z], [x - 0.15, 0.08, z + s * 0.22], 0.032, gold)
  }
  return model(strip)
}
function rail() {
  const b = new Batch()
  for (const s of sides) {
    const x = -44 + 3.3 * s
    b.beam([x, 0.96, 8], [x, 0.96, 36], 0.047, cable, 8)
    for (let i = 0; i <= 14; i++) {
      const z = 8 + i * 2
      b.beam([x, 0.04, z], [x, 1.26, z], 0.033, iron)
      b.box(x, 1.26, z, 0.17, 0.31, 0.16, light[0])
      b.box(x, 1.265, z, 0.19, 0.182, 0.18, 0xfff0a3)
      b.box(x, 1.44, z, 0.22, 0.04, 0.22, dark)
    }
  }
  return model(b)
}
function tether() {
  const b = new Batch()
  for (const s of sides) {
    const x = s * 2.11
    b.beam([x, 0.56, -7.95], [x, 0.56, 7.95], 0.031, brass)
    for (let i = -6; i < 7; i += 2) b.beam([x, 0.56, i - 0.12], [x, 0.56, i + 0.12], 0.049, aqua, 8)
    for (const z of [-8, 8]) {
      b.box(x, 0.33, z, 0.27, 0.68, 0.295, iron)
      b.box(x, 0.73, z, 0.32, 0.17, 0.31, aqua)
      b.box(x, 0.87, z, 0.34, 0.075, 0.36, ink)
    }
  }
  return model(b)
}
// Two physical lamps in the clinic windows. A whistle brings the second
// one back. The separate radio call can also leave both lights on.
function windowLights() {
  const block = blocks.find((b) => b.kind === 'clinic')!
  const frame = new Batch()
  for (const s of sides) {
    const x = block.x + s * block.w * 0.329
    const z = block.z - block.d * 0.5 - 0.38
    frame.box(x, 0.948, z, 0.89, 0.09, 0.43, ink)
    frame.box(x, 1.043, z, 0.49, 0.108, 0.352, iron)
    frame.beam([x, 1.03, z], [x, 1.49, z], 0.173, dark, 10)
    frame.beam([x, 1.47, z], [x, 1.56, z], 0.211, brass, 10)
    for (const side of sides) frame.box(x + 0.193 * side, 1.3, z, 0.036, 0.44, 0.044, ink)
  }
  const rig = model(frame)
  const lamps = sides.map((s) => {
    const light = new Batch()
    const x = block.x + s * block.w * 0.329
    const z = block.z - block.d * 0.5 - 0.38
    light.beam([x, 1.09, z], [x, 1.473, z], 0.185, 0xffdb94, 12)
    light.box(x, 1.264, z - 0.193, 0.138, 0.256, 0.025, white)
    light.box(x, 0.992, z - 0.182, 0.45, 0.022, 0.021, gold)
    const m = model(light)
    rig.add(m)
    return m
  })
  return { rig, lamps }
}

export function witnessLights(scene: T.Scene) {
  const list = paint.map((_, i) => post(i))
  const lane = lights()
  const winch = tether()
  let tunnel: T.Mesh | undefined
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const doctor = windowLights()
  const fixtures = [doctor.rig, lane, winch, ...list.map((q) => q.rig)]
  scene.add(...fixtures)
  return {
    update(g: Tide) {
      const p = g.p
      doctor.rig.visible = dist(p, sites[4]) < 42
      doctor.lamps[1].visible = !!(p.listensOnFoot & 2 || p.inbox & (1 << 17))
      for (const [id, item] of list.entries()) {
        const q = installSite(p, id)
        const rig = item.rig
        rig.visible = !!q && dist(p, q) < 60
        if (!q || !rig.visible) continue
        rig.position.set(q.x, 0.013, q.z)
        rig.rotation.y = id === 0 ? 0.32 : id === 1 ? -1 : 0
        const pulse = reduced ? 1 : 0.85 + 0.15 * Math.sin(p.clock * 3 + id)
        item.bulbs.material.color.setScalar(1.5 * pulse)
        if (item.vapor) item.vapor.material.uniforms.age.value = reduced ? 0 : p.clock
        item.pool.material.uniforms.pulse.value = pulse
      }
      lane.visible = plan(p.fitted, 0) === 2 && Math.abs(p.z - 45) < 60
      winch.visible = plan(p.fitted, 3) >= 2 && Math.abs(p.z) < 58
      winch.position.x = plan(p.fitted, 3) === 2 ? -65 : 65
    },
    tunnel(g: Tide, lower: T.Scene) {
      if (!tunnel) {
        tunnel = rail()
        lower.add(tunnel)
      }
      tunnel.visible = plan(g.p.fitted, 0) === 3
    },
    dispose() {
      if (tunnel) tunnel.removeFromParent()
      for (const obj of tunnel ? [...fixtures, tunnel] : fixtures) {
        obj.removeFromParent()
        obj.traverse((mesh) => {
          if (mesh instanceof T.Mesh) {
            mesh.geometry.dispose()
            mesh.material.dispose()
          }
        })
      }
    },
  }
}
