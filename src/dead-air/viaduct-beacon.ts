import * as T from 'three'
import { art, amber, ice, ink, iron, lit, night, sides, snow, tau, type Kit, type Tint, type Vec } from './viaduct-kit'
import type { Day } from './viaduct-sky'
import type { Driver } from './races'

// The original Fish Market light is 28 metres beyond the timing beam. The
// salt charge travels straight from a driver's wake to the Fresnel cage.
export function lighthouse(k: Kit, scene: T.Scene, day: Day, low: boolean) {
  const race = k.race,
    end = race.finish
  const site = end + 28
  const x = race.course(site) * 6.3 + 30
  const y = 33
  const n = low ? 14 : 22
  k.stage(site)
  const glass = lit(0x935447)
  function cone(base: number, height: number, r0: number, r1: number, c: Tint) {
    const p = (j: number, r: number, h: number): Vec => [
      x + Math.sin((j * tau) / n) * r,
      h,
      -site + Math.cos((j * tau) / n) * r,
    ]
    for (let j = 0; j < n; j++) {
      const gain = 0.66 + 0.334 * Math.cos(((j + 0.5) * tau) / n - 0.45)
      k.quad(p(j, r0, base), p(j + 1, r0, base), p(j + 1, r1, base + height), p(j, r1, base + height), c, gain)
    }
  }
  cone(-10, 6.31, 18, 14, 0x243349)
  cone(-3.71, 1.74, 14, 10.36, 0x583243)
  cone(-1.97, 0.34, 10.36, 10.32, lit(0xfe5235))
  cone(-1.64, 0.74, 10.41, 7.88, 0x332139)
  cone(-0.91, 3.98, 7.88, 7.73, night)
  cone(3, 0.8, 7.73, 5.47, iron)
  for (let i = 0; i < 5; i++) {
    const r = 5.47 - 0.43 * i
    cone(3.8 + 4.98 * i, 4.98, r, r - 0.43, i % 2 ? 0xa63335 : 0xe9a375)
    cone(3.8 + 4.98 * i, 0.27, r + 0.17, r + 0.13, i === 4 ? amber : iron)
    k.front(x, 5.12 + 4.98 * i, -site + r + 0.069, 1.29, 1.91, ink)
    k.front(x, 5.29 + 4.98 * i, -site + r + 0.077, 0.85, 1.56, i === 1 || i === 4 ? glass : 0xf78229)
  }
  cone(28.7, 0.73, 3.52, 5.69, night)
  cone(29.42, 0.64, 5.71, 5.77, iron)
  cone(30.06, 0.17, 5.77, 5.77, snow)
  cone(30.23, 0.12, 5.77, 3.3, ink)
  cone(30.34, 4.95, 3.31, 3.31, glass)
  for (let i = 0; i < n; i++) {
    const point = (j: number, h: number, r: number): Vec => [
      x + r * Math.sin((j * tau) / n),
      h,
      -site + r * Math.cos((j * tau) / n),
    ]
    k.beam(point(i, 30.23, 5.61), point(i, 31.54, 5.61), 0.077, 0x532e43)
    k.beam(point(i, 31.55, 5.61), point(i + 1, 31.55, 5.61), 0.111, ink)
    if (i % 2 === 0) k.beam(point(i, 30.28, 3.34), point(i, 35.42, 3.34), 0.191, iron)
  }
  cone(35.23, 0.25, 3.32, 4.71, snow)
  cone(35.47, 0.56, 4.73, 4.74, ink)
  cone(36.03, 1.76, 4.74, 1.71, 0xe64637)
  cone(37.78, 0.53, 1.71, 0.19, night)
  k.box(x, 38.27, -site, 0.14, 4.85, 0.14, ink)
  k.box(x, 42.71, -site, 0.41, 0.62, 0.41, amber)
  for (const d of sides) {
    k.box(x + 8 * d, -2.14, -site - 1, 4.5, 8, 7, 0x682f3b)
    k.front(x + 8 * d, -1.2, -site + 2.53, 4.44, 6.81, art(3, 0xffffff, 4))
    k.beam([x + 8 * d, 5.94, -site + 1], [x + 5 * d, 9.1, -site + 2], 0.42, iron)
    k.box(x + d * 5.73, 4.84, -site, 0.171, 7.32, 0.19, iron)
    k.box(x + d * 5.73, 11.87, -site, 0.43, 0.84, 0.43, ice)
    k.beam([x + d * 5.73, 12.5, -site], [x + d * 0.1, 42.3, -site], 0.055, iron)
  }
  // One additive draw. Three camera-facing volumes share the rotating
  // prism but retain distinct falloff at the centre, ghost and outer edge.
  const p: number[] = [],
    indices: number[] = []
  for (let i = 0; i < 4; i++) {
    const a = p.length / 3
    for (const [w, h] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ])
      p.push(w, h, i)
    indices.push(a, a + 1, a + 2, a, a + 2, a + 3)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setIndex(indices)
  const lens = { value: new T.Vector3(x, y, -site) }
  const level = { value: 0 },
    angle = { value: 0 }
  const beacon = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { lens, level, angle },
      vertexShader: `
    uniform vec3 lens;
    uniform float level,angle;
    varying vec3 cone;
    void main(){
      vec3 dir=normalize(vec3(sin(angle),-.192,cos(angle)));
      vec3 eye=normalize(cameraPosition-lens);
      vec3 normal=normalize(cross(dir,eye));
      vec3 q=lens;
      if(position.z<.5){
        q+=dir*(position.y*206.+3.8)+normal*position.x*(2.1+18.74*position.y);
      }else if(position.z<1.5){
        q-=dir*(position.y*117.+3.8)-normal*position.x*(2.04+9.97*position.y);
      }else{
        float radius=position.z<2.5?27.1:5.22;
        q+=eye*4.76;
        vec4 at=viewMatrix*vec4(q,1.);
        at.xy+=radius*vec2(position.x,position.y*2.-1.);
        cone=vec3(position.x,position.y*2.-1.,position.z);
        gl_Position=projectionMatrix*at;
        return;
      }
      cone=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
    }`,
      fragmentShader: `
    uniform float level;
    varying vec3 cone;
    void main(){
      float dist=length(cone.xy);
      if(cone.z<1.5){
        float fog=pow(1.-abs(cone.x),2.)*(1.-cone.y);
        float beam=fog*(.58+.22*sin(cone.x*14.14))+.51*pow(fog,5.);
        gl_FragColor=vec4(1.,.648,.214,level*beam*(cone.z<.5?.862:.467));
      }else if(cone.z<2.5){
        float glare=(exp(-4.33*dist)+exp(-abs(cone.y)*119.)*.91)*(1.-smoothstep(.76,1.,dist));
        gl_FragColor=vec4(1.,.413,.103,glare*level*.74);
      }else{
        float core=(1.-smoothstep(.37,.84,dist))+exp(-24.*abs(cone.y))*(1.-dist);
        gl_FragColor=vec4(1.,.921,.563,level*max(.0,core));
      }
      #include <colorspace_fragment>
    }`,
      blending: T.AdditiveBlending,
      transparent: true,
      side: T.DoubleSide,
      forceSinglePass: true,
      depthWrite: false,
    })
  )
  beacon.frustumCulled = false
  beacon.name = 'Aurora • deepwater lens'
  scene.add(beacon)
  return {
    update(s: number, pilot?: Driver) {
      const car = pilot ?? race.cars.find((p) => p.human) ?? race.cars[0]
      const charged = race.relay ? race.cars.some((p) => p.human && !!p.surfs) : !!car?.surfs
      const power = charged ? T.MathUtils.smoothstep(s, end - 218, end - 188) : 0
      beacon.visible = power > 0.001
      if (beacon.visible) {
        const dt = s - end + 188
        angle.value = day.reduced ? -0.89 : -0.75 + 0.0157 * dt + 0.183 * Math.sin(day.uniforms.time.value * 1.414)
        level.value = power * (day.reduced ? 0.83 : 1.074 + 0.951 * Math.exp((-dt * dt) / 472))
      }
      day.uniforms.lens.value.set(x, -site, angle.value, beacon.visible ? level.value : 0)
    },
    dispose() {
      scene.remove(beacon)
      geo.dispose()
      beacon.material.dispose()
    },
  }
}
