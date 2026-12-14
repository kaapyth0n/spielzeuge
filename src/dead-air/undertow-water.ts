import * as T from 'three'
import { grates } from './undertow'
import { stations, track, type Waves } from './undertow-motion'

function batch(position: number[], uvs: number[], indices: number[], owner?: number[]) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  if (owner) geo.setAttribute('drain', new T.Float32BufferAttribute(owner, 1))
  geo.setIndex(indices)
  return geo
}

const fog = `
float hash(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 a=floor(p),b=fract(p);
 b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),b.x),b.y);
}
`
// One continuous rail bed. The dry peaks stay dark. Gaps in the water,
// points of the sleepers and lamp shafts become legible as the wake passes.
export function ribbon(scene: T.Scene, uniforms: Waves) {
  const p: number[] = [],
    u: number[] = [],
    faces: number[] = []
  for (let i = 0; i <= 168; i++) {
    const s = i / 3 - 4
    const { x, z, nx, nz } = track(s)
    for (const d of [-3.65, 3.65]) {
      p.push(x + nx * d, 0.014, z + nz * d)
      u.push(s, d)
    }
    const a = i * 2
    if (i) faces.push(a - 2, a - 1, a, a, a - 1, a + 1)
  }
  const mesh = new T.Mesh(
    batch(p, u, faces),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `
    varying vec2 lane;
    void main(){lane=uv; gl_Position=cameraPosition.y<0.?vec4(0.,2.,0.,1.):projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
      fragmentShader: `
   varying vec2 lane;
   uniform vec4 lids[3],pass;
   uniform float clock,calm;
   ${fog}
   void main(){
    float t=clock*(1.-calm);
    float wave=(lane.x-pass.x)*pass.y;
    float trail=smoothstep(-18.,-3.,wave)*(1.-smoothstep(-.4,1.6,wave))*pass.z*smoothstep(-.8,.65,(lane.x-pass.w)*pass.y);
    float area=smoothstep(-4.,-2.,lane.x)*(1.-smoothstep(48.,52.,lane.x));
    float speckle=noise(lane*vec2(19.,76.)+vec2(0.,t*.74));
    float grain=noise(lane*vec2(3.4,31.)+t*.89);
    float light=noise(lane*vec2(7.7,1.22));
    float scatter=grain*.13+speckle*.035;
    float bias=abs(lane.y+.033-scatter*.47);
    float sat=0.,impact=0.;
    const vec3 along=vec3(${stations.map((s) => s.toFixed(5)).join(',')});
    for(int i=0;i<3;i++){
     vec2 local=vec2(lane.x-along[i],bias);
     vec4 coil=lids[i];
     float len=length(local);
     float well=length(local*vec2(.73,1.14));
     float age=clamp(coil.z,0.,1.33);
     float radius=.39+4.57*(age-.31*age*age);
     float front=len-radius+scatter*.63;
     float alive=step(.0001,age)*(1.-smoothstep(.17,1.31,age));
     float shock=exp(-19.*abs(front))+.32*exp(-13.*abs(front+.23))+.23*exp(-6.*abs(front+.6));
     impact+=shock*alive*(1.-calm);
     float aura=exp(-1.69*well);
     sat+=aura*max(0.,coil.y-.54*coil.w)*.95;

    }
    float lens=smoothstep(0.,.04,abs(fract(lane.x*.5-pass.x*.5+scatter)-.5));
    float rim=exp(-5.3*abs(wave+scatter))*(1.-smoothstep(.15,3.4,bias));
    float cross=abs(fract(lane.x*1.56-.5+scatter*.14)-.5);
    float rails=exp(-41.*abs(bias-.771))+.66*exp(-33.*abs(bias-.826));
    float rail=rails*(.91+grain*1.35)+.14*exp(-3.3*abs(bias-.73));
    float ties=smoothstep(.22,.44,cross)*(1.-smoothstep(1.05,1.25,bias));
    float tail=trail*(rail+.215*ties+.33*exp(-1.64*bias)*light);
    float window=step(.17,fract((lane.x-pass.x)*.5+scatter))*(1.-smoothstep(.8,2.3,bias))*lens*trail;
    float shine=.33+1.14*grain*speckle+.75*light*grain;
    vec3 c=vec3(1.,.345,.031)*(sat+.81*impact+tail+window*.19);
    c+=vec3(1.,.706,.224)*(impact*.75+rim*trail*1.32+.34*tail);
    c+=vec3(.27,.44,.49)*exp(-9.*abs(bias-1.08))*trail*light;

    gl_FragColor=vec4(c*area*shine,1.);
   }`,
      side: T.DoubleSide,
      forceSinglePass: true,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
  )
  mesh.renderOrder = -5
  scene.add(mesh)
  return mesh
}

// Two concentric, ragged sheets. Upward impulse gives way to gravity while
// the radius keeps growing. Water is thin at the tips with a pale rim.
export function crowns(scene: T.Scene, uniforms: Waves) {
  const p: number[] = [],
    u: number[] = [],
    index: number[] = [],
    id: number[] = []
  for (let i = 0; i < 3; i++) {
    const { x, z } = grates[i]
    for (let j = 0; j < 2; j++) {
      for (let a = 0; a <= 120; a++) {
        const angle = (Math.PI * 2 * a) / 120
        for (let b = 0; b <= 5; b++) {
          const n = id.length
          p.push(x, j, z)
          u.push(angle, b / 5)
          id.push(i)
          if (a && b) index.push(n - 7, n - 6, n - 1, n - 1, n - 6, n)
        }
      }
    }
  }
  const mesh = new T.Mesh(
    batch(p, u, index, id),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      side: T.DoubleSide,
      forceSinglePass: true,
      depthWrite: false,
      vertexShader: `
    uniform vec4 lids[3];
    attribute float drain;
    varying vec4 crest;
    varying float facing;
    void main(){
      float back=position.y;
      float time=clamp(lids[int(drain)].z-.048-.133*back,0.,1.);
      float a=uv.x+back*1.12,h=uv.y;
      float comb=.56+.2*sin(17.*a+1.)+.165*sin(7.*a+23.*time)+.10*sin(47.*a+1.);
      float strength=(1.-back*.43)*(.95-.21*step(.01,drain));
      float impulse=max(0.,6.45*time-9.16*time*time)*strength;
      float height=impulse*(.47+comb)*h;
      float r=.36+4.25*(time-.361*time*time)+.22*h*h+.14*comb*h*time;
      vec2 curve=vec2(cos(a),sin(a));
      vec3 point=vec3(position.x+curve.x*r,.031+height,position.z+curve.y*r);
      vec3 eye=normalize(cameraPosition-point);
      facing=abs(dot(eye,normalize(vec3(curve.x,-.82*h,curve.y))));
      crest=vec4(a,h,comb,impulse);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
    }`,
      fragmentShader: `
    ${fog}
    varying vec4 crest;
    varying float facing;
    void main(){
      float layer=noise(vec2(crest.x*38.,crest.y*5.7));
      float v=crest.y;
      float edge=smoothstep(.916,1.,v);
      float froth=smoothstep(.55,.88,layer)+.71*edge;
      float fade=clamp(crest.w*2.,0.,1.)*(.44+.66*facing);
      vec3 blue=mix(vec3(.026,.078,.139),vec3(.41,.82,1.),froth+.25*(1.-facing));
      vec3 gold=vec3(1.,.49,.088)*(.25+.7*crest.z+.45*layer);
      vec3 col=mix(blue,gold,.17+.88*(1.-v)*(1.-v))+vec3(.5,.46,.25)*edge;
      gl_FragColor=vec4(col,clamp(fade*(.19+.28*layer+.36*froth),0.,.84));
    }`,
    })
  )
  mesh.frustumCulled = false
  mesh.renderOrder = -2
  scene.add(mesh)
  return mesh
}
