import * as T from 'three'
import { rng } from './engine'
import type { Sky } from './surge-scene-sky'
import type { Surge } from './surge-model'

type Foot = { x: number; z: number; side: number }

// Four contacts per runner are enough for a sprint. The cast supplies a new
// planted sole in world space at each touchdown, independent of frame rate.
// Water stays behind even if the player dashes or turns immediately.
export function footfalls(scene: T.Scene, sky: Sky, step: (id: number) => Foot | undefined, compact: boolean) {
  const pos: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const impacts = Array.from({ length: 12 }, () => new T.Vector4(0, 0, -10, 0))
  const velocity = Array.from({ length: 12 }, () => new T.Vector2())
  const r = rng(878),
    drops = compact ? 9 : 22
  let counter = 0
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j <= drops; j++) {
      const angle = r() * Math.PI * 2,
        power = j === 0 ? -1 : r()
      for (const [x, y] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        pos.push(i, angle, power)
        uv.push(x, y)
      }
      indices.push(counter, counter + 1, counter + 2, counter, counter + 2, counter + 3)
      counter += 4
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  const mat = new T.ShaderMaterial({
    uniforms: { ...sky.at, impact: { value: impacts }, stride: { value: velocity } },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
      uniform vec4 impact[12];
      uniform vec2 stride[12];
      uniform float moment;
      uniform vec4 fronts;
      varying vec2 cell;
      varying vec4 data;
      void main(){
        int slot=int(position.x);
        vec4 foot=impact[slot];
        float age=moment-foot.z;
        if(age<0.||age>.64){
          gl_Position=vec4(0.,0.,2.,1.);
          return;
        }
        float arc=position.y,power=position.z;
        float gain=abs(foot.w);
        vec2 axis=stride[slot];
        vec4 eye;
        cell=uv;
        float wet=.67+.31*fronts.x+.19*fronts.z;
        float alpha;
        if(power<0.){
          float radius=(.114+age*.919)*(.86+.26*gain);
          vec3 q=vec3(foot.x,.034,foot.y);
          q.xz+=uv*radius+axis*age*.097;
          eye=viewMatrix*vec4(q,1.);
          alpha=wet*(1.-smoothstep(.0,.63,age))*(.21+.18*gain);
        }else{
          float delay=age+power*.018;
          vec2 vel=(vec2(cos(arc),sin(arc))*(.58+power*1.21)-.77*axis);
          vel+=vec2(axis.y,-axis.x)*foot.w*.44;
          float y=.019+delay*(.72+gain*1.21+sin(arc*4.8)*.55)-4.905*delay*delay;
          vec2 xz=foot.xy+vel*(delay+.058);
          eye=viewMatrix*vec4(xz.x,y,xz.y,1.);
          eye.xy+=uv*vec2(.014,.028)*(.59+power);
          alpha=wet*smoothstep(-.021,.067,y)*(.46+.32*gain);
        }
        data=vec4(alpha,power,age,arc);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      varying vec2 cell;
      varying vec4 data;
      void main(){
        float d=length(cell);
        float coverage;
        if(data.y<0.){
          float a=atan(cell.y,cell.x);
          float t=data.z;
          float tear=.82+.17*cos(a*7.+data.w)+.13*sin(a*12.);
          float radius=d+.026*cos(13.*a+data.w);
          float edge=1.-smoothstep(.0,.043,abs(radius-.836));
          float echo=1.-smoothstep(.0,.081,abs(radius-.612));
          float foam=(1.-smoothstep(.06,.68,d))*(1.-smoothstep(.0,.27,t));
          coverage=(.71*edge+.41*echo+.52*foam)*tear;
        }else coverage=1.-smoothstep(.0,.94,d);
        gl_FragColor=vec4(vec3(.526,.886,1.)*coverage*data.x,1.);
        #include <colorspace_fragment>
      }`,
  })
  mat.forceSinglePass = true
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.layers.set(2)
  mesh.renderOrder = 3
  scene.add(mesh)
  const previous: (Foot | undefined)[] = []
  const slots = [0, 0, 0]
  let last = -1,
    until = -1
  return (s: Surge) => {
    if (s.clock < last) {
      previous.length = 0
      for (const v of impacts) v.z = -10
      until = -1
    }
    last = s.clock
    for (const p of s.runners) {
      const at = step(p.id)
      if (!at || previous[p.id] === at) continue
      previous[p.id] = at
      if (Math.abs(p.speed) < 0.48 || Math.abs(at.x - p.x) + Math.abs(at.z - p.z) > 1.43) continue
      const id = p.id * 4 + (slots[p.id]++ % 4)
      const force = 0.46 + Math.min(1, Math.abs(p.speed) * 0.063) * 0.72
      impacts[id].set(at.x, at.z, s.clock, at.side * force)
      velocity[id].set(Math.sin(p.bearing), Math.cos(p.bearing)).multiplyScalar(Math.sign(p.speed))
      until = s.clock + 0.64
    }
    mesh.visible = until > s.clock
  }
}
