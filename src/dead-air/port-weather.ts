import type { Landing } from './port-passby'
import * as T from 'three'
import { rng } from './engine'
import type { Tide } from './tide'

// Positions stay fixed in world space within a moving camera-centred window.
// One instanced draw handles both airborne salt and backlit rain streaks.
export function squall(scene: T.Scene) {
  const rand = rng(1135)
  const seed = new Float32Array(1550 * 4)
  for (let i = 0; i < seed.length; i++) seed[i] = rand()
  const geo = new T.InstancedBufferGeometry()
  geo.setAttribute('seed', new T.InstancedBufferAttribute(seed, 4))
  geo.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const uniforms = { time: { value: 0 }, night: { value: 0 } }
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    uniforms,
    vertexShader: `
      attribute vec4 seed;
      uniform float time;
      uniform float night;
      varying vec4 paint;
      varying vec2 off;
      void main(){
        off=position.xy-vec2(0.,.5);
        bool rain=seed.w>.17;
        vec3 span=vec3(29.,9.,29.);
        vec3 flow=rain?vec3(1.7,-10.-6.*seed.w,1.4):vec3(.27,-.23,.38);
        vec3 centre=cameraPosition;
        centre.y=max(4.5,cameraPosition.y-1.6);
        vec3 world=centre+mod(span*seed.xyz+time*flow-centre,span)-span*.5;
        if(!rain)world.y+=.31*sin(world.x+time*1.52+seed.x*100.);
        float range=length(cameraPosition-world);
        float fade=smoothstep(.86,2.4,range)*(1.-smoothstep(8.,14.,range));
        float a=rain?(.06+.16*seed.x)*night*night:.58*(1.-night);
        paint=vec4(rain?vec3(.55,.69,1.):vec3(1.,.51,.25),fade*a);
        if(rain)world+=flow*position.y*.014;
        vec4 mv=viewMatrix*vec4(world,1.);
        mv.x+=off.x*(rain?.012:.044);
        if(!rain)mv.y+=off.y*.046;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `varying vec4 paint; varying vec2 off;
      void main(){
        gl_FragColor=vec4(paint.rgb,paint.a*(1.-smoothstep(.055,.25,dot(off,off))));
        #include <colorspace_fragment>
      }`,
  })
  mat.forceSinglePass = true
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.layers.set(2)
  scene.add(mesh)
  const ripples = Array.from({ length: 8 }, () => {
    const layer = new T.Mesh(
      new T.RingGeometry(0.852, 1, 25).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        color: 0x9fe5ff,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    )
    layer.layers.set(2)
    scene.add(layer)
    return { layer, birth: -10 }
  })
  let last: Landing | undefined
  let covered = 0,
    step = 0
  return (g: Tide, night: number, low: boolean, off: boolean, foot?: Landing, dialogueTime = 0) => {
    const { p } = g,
      t = p.clock
    uniforms.time.value = t + dialogueTime
    uniforms.night.value = night
    mesh.visible = !off
    geo.instanceCount = dialogueTime ? 530 : low ? 630 : 1550
    const dist = p.ride ? 0.86 : g.speed > 3 ? 1.08 : 0.62
    if (
      !g.leap.elevated &&
      !dialogueTime &&
      !off &&
      g.speed > 0.5 &&
      (!p.ride && foot ? last !== foot : g.walk - covered >= dist)
    ) {
      const r = ripples[step % ripples.length]
      const dx = p.ride ? 0 : step % 2 ? 0.13 : -0.13,
        dz = p.ride ? -1.08 : -0.175
      r.layer.position.set(
        p.x + dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw),
        0.035,
        p.z - dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)
      )
      if (foot && !p.ride) r.layer.position.set(foot.x, 0.035, foot.z)
      r.layer.rotation.y = p.yaw
      r.birth = t
      covered = g.walk
      step++
    }
    last = foot
    for (const r of ripples) {
      const age = (t - r.birth) / 0.54
      r.layer.visible = !off && age >= 0 && age < 1
      if (!r.layer.visible) continue
      const scale = 0.073 + age * 0.4
      r.layer.scale.set(scale, 1, scale * (p.ride ? 1.5 : 1.04))
      r.layer.material.opacity = (0.28 + 0.28 * night) * (1 - age) ** 2
    }
  }
}
