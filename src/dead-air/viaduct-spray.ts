import * as T from 'three'
import { rng } from './engine'
import type { Day } from './viaduct-sky'
import type { Race } from './races'
import { swells } from './race-breakwater'
import { roadFrame } from './viaduct-course'

// A broken lip ejects two distinct sizes of spindrift. Clusters share one
// trajectory but each fleck has its own travel time. The launch station is
// the only input to the local wave clock, shared with the water surface.
export const swellShader = `
float energy(float s,float t){
  float beat=.93*t+s*.344+sin(s*.127+t*.131);
  return .73*sin(beat)+.44*sin(s*.763+t*3.23)+.214*cos(s*1.178+t);
}
`
export function spindrift(scene: T.Scene, race: Race, day: Day, low: boolean, texture: T.Texture) {
  const r = rng(233)
  const p: number[] = [],
    axes: number[] = [],
    corners: number[] = [],
    launch: number[] = [],
    faces: number[] = []
  const ranges: { a: number; b: number; first: number; count: number }[] = []
  const q = new T.Vector3()
  for (const { start, end, side } of swells) {
    const first = faces.length
    for (let s = start + 4; s < end - 3; s += low ? 3.2 : 1.75) {
      const frame = roadFrame(race, s),
        m = frame.elements
      for (let i = 0; i < (low ? 3 : 7); i++) {
        const n = p.length / 3,
          haze = i === 0
        const w = haze ? 1.1 + 0.71 * r() : 0.023 + 0.083 * r()
        q.set(side * (8.55 + r() * 0.76), 1.48 + r() * 0.47, -1.47 * r()).applyMatrix4(frame)
        const phase = r(),
          height = 0.9 + r() * 2.68
        for (const [x, y] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ]) {
          p.push(q.x, q.y, q.z)
          axes.push(m[0] * side, m[1] * side, m[2] * side)
          corners.push(x, y)
          launch.push(s, w, phase, height)
        }
        faces.push(n, n + 1, n + 2, n, n + 2, n + 3)
      }
    }
    ranges.push({ a: start, b: end, first, count: faces.length - first })
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('outer', new T.Float32BufferAttribute(axes, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(corners, 2))
  geo.setAttribute('launch', new T.Float32BufferAttribute(launch, 4))
  geo.setIndex(faces)
  const mesh = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { ...day.uniforms, grain: { value: texture } },
      vertexShader: `
    uniform float time;
    attribute vec4 launch;
    attribute vec3 outer;
    varying vec4 mist;
    ${swellShader}
    void main(){
      float dt=fract(time*(1.09+launch.z*.479)+launch.z);
      float haze=step(.16,launch.y);
      float tide=energy(launch.x,time-dt*.72);
      float force=smoothstep(-.55,1.43,tide);
      float h=launch.w*(.14+.92*force);
      float w=launch.y;
      vec3 at=position-outer*(.12+dt*(.83+launch.z*.93));
      at.y+=tide*.64+h*dt*(1.-dt)*3.4-dt*dt;
      float a=sin(dt*3.1415926)*(.226+.93*force)*(1.-smoothstep(42.,116.,distance(at,cameraPosition)));
      vec4 v=viewMatrix*vec4(at,1.);
      v.xy+=w*vec2(uv.x,uv.y*mix(1.37,.81,haze));
      v.x-=outer.x*uv.y*w*(.26+launch.z*.27)*(1.-dt*1.5);
      mist=vec4(uv,a,haze);
      gl_Position=projectionMatrix*v;
    }
   `,
      fragmentShader: `
    uniform sampler2D grain;
    uniform float time;
    varying vec4 mist;
    void main(){
      float dist=dot(mist.xy,mist.xy);
      float alpha=(1.-smoothstep(.21,1.,dist))*mist.z;
      if(mist.w>.5){
        vec2 uv=mist.xy*vec2(.714,.54);
        vec3 n=texture2D(grain,uv+vec2(.184,-.213)*time).rgb;
        alpha*=.63*smoothstep(.22,.91,n.y+.29*n.b-.36*dist);
      }
      gl_FragColor=vec4(.71,.95,1.,alpha);
      #include <colorspace_fragment>
    }
   `,
    })
  )
  mesh.name = 'Aurora • flying salt'
  mesh.frustumCulled = false
  scene.add(mesh)
  return {
    update(s: number, reverse: boolean) {
      mesh.visible = false
      for (const { a, b, first, count } of ranges)
        if (s >= a - (reverse ? 34 : 126) && s <= b + (reverse ? 126 : 34)) {
          geo.setDrawRange(first, count)
          mesh.visible = true
          break
        }
    },
    dispose() {
      mesh.removeFromParent()
      geo.dispose()
      mesh.material.dispose()
    },
  }
}
