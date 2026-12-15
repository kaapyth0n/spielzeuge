import * as T from 'three'
import { crowd } from './ring-stage-fans'
import { BandMesh } from './ring-stage-kit'
import { Forge, brass, black, steel, tau } from './night-forge'

type Clock = { value: number }
const vertex = `
  varying vec2 p;
  void main(){
    p=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`

function dancers(scene: T.Scene, time: Clock, small: boolean) {
  // Reuse the harbour spectators. One draw for the whole floor, even
  // the arms move in the vertex shader around the shoulder of each rig.
  const k = new BandMesh(true)
  if (!small) crowd(k, 0, 0.147, -0.49, 15, 0.368, 411)
  crowd(k, 0, 0, 0, small ? 10 : 12, 0.421, 111)
  const people = new T.Mesh(
    k.geometry(),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { time },
      vertexShader: `
      attribute vec4 joint,dye;
      uniform float time;
      varying vec3 pigment;
      void main() {
        float pose=floor(joint.w);
        float start=fract(joint.w);
        vec3 p=position, local=p-joint.xyz;
        float beat=time*10.47+start*2.4;
        float swing=sin(.5*beat+start*19.);
        float hop=smoothstep(.04,.76,local.y)*(.5+.5*cos(beat));
        p.y+=.057*hop;
        p.x+=local.y*.092*swing;
        p.z+=local.y*.038*sin(beat*.5);
        if(pose>1.){
          float side=pose==2.?-1.:1.;
          float angle=side*(.38*swing+.25*sin(beat));
          vec2 arm=local.xy-vec2(side*.122,.746);
          float c=cos(angle),s=sin(angle);
          p.xy+=mat2(c,s,-s,c)*arm-arm;
        }
        vec3 light=mix(vec3(.91,.08,.53),vec3(.04,.59,.82),.5+.5*sin(p.x*3.+time*1.6));
        float edge=smoothstep(.071,.21,abs(local.x))*smoothstep(.18,.77,local.y);
        pigment=vec3(.007,.002,.024)+dye.rgb*vec3(.08,.03,.12)+
          light*(edge*.18+.54*step(.001,dye.w))+.12*step(joint.z,-.21)*vec3(.74,.07,.67);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
      fragmentShader: `
      varying vec3 pigment;
      void main(){
        gl_FragColor=vec4(pigment,1.);
        #include <colorspace_fragment>
      }`,
    })
  )
  people.scale.setScalar(63)
  people.position.set(0, -49, -105)
  scene.add(people)
}

function mirrorball(scene: T.Scene, time: Clock) {
  const sphere = new T.Mesh(
    new T.SphereGeometry(14.3, 44, 32),
    new T.ShaderMaterial({
      uniforms: { time },
      vertexShader: `
        varying vec2 p;
        varying vec3 n;
        void main(){
          p=uv;
          n=normalMatrix*normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        uniform float time;
        varying vec2 p;
        varying vec3 n;
        void main(){
          vec2 cell=(p+vec2(time*.047,0.))*vec2(38.,19.);
          vec2 q=abs(fract(cell)-.5);
          float grout=1.-smoothstep(.32,.52,max(q.x,q.y));
          vec2 tile=floor(cell);
          vec3 v=normalize(n);
          float spark=sin(dot(tile,vec2(28.44,39.4))+time*2.25);
          float flash=pow(abs(spark),6.);
          float band=.5+.5*sin(v.y*8.+v.x*3.2);
          vec3 accent=mix(vec3(.89,.055,.51),vec3(.087,.56,1.),band);
          vec3 c=vec3(.051,.008,.125)+accent*(.19+.32*v.y+flash)*(.27+.91*grout);
          c+=grout*smoothstep(.91,1.,spark)*vec3(1.,.67,.64);
          gl_FragColor=vec4(max(vec3(0.),c),1.);
          #include <colorspace_fragment>
        }`,
    })
  )
  sphere.position.set(-55, 54, -59)
  scene.add(sphere)
}

// A pair of moving light fans against the back wall. The wall is behind
// the dancers, the ball and the rails, so beams never wash out a face.
function floorLight(scene: T.Scene, time: Clock, blue: boolean) {
  const glow = new T.Mesh(
    new T.PlaneGeometry(607, 253),
    new T.ShaderMaterial({
      uniforms: { time, blue: { value: blue ? 1 : 0 } },
      vertexShader: vertex,
      fragmentShader: `
      uniform float time,blue;
      varying vec2 p;
      float line(float x,float width){
        return 1.-smoothstep(.0,width,abs(x));
      }
      void main(){
        vec2 q=(p-.5)*vec2(2.4,1.);
        float haze=.5+.5*cos(7.*q.x+time);
        float pulse=.5+.5*cos(10.47*time);
        vec3 pink=vec3(1.,.04,.35), cyan=vec3(.04,.62,1.);
        vec3 fog=mix(pink,cyan,.14+blue*.54);
        vec3 c=vec3(.037,.008,.112)+fog*(.12+.18*haze+.07*pulse)*exp(-abs(q.y+.06)*4.);
        for(int i=0;i<4;i++){
          float s=float(i),side=mod(s,2.)*2.-1.;
          vec3 tint=mix(pink,cyan,mod(s,2.));
          vec2 d=q-vec2(side*(.23+.11*s),.244);
          float beam=d.x+d.y*(sin(time*.83+s)*.91-side*.86);
          float w=.04+abs(d.y)*.29;
          c+=tint*(.47*line(beam,w)+1.44*line(beam,.007)+
             .89*line(beam+.37*w,.006)+.66*line(beam-.37*w,.006))*exp(-abs(d.y)*2.);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    })
  )
  glow.position.set(0, 29, -176)
  scene.add(glow)
}

export function club(scene: T.Scene, g: Forge, time: Clock, small: boolean, blue: boolean) {
  floorLight(scene, time, blue)
  dancers(scene, time, small)
  mirrorball(scene, time)
  g.rod(steel, [-55, 68, -59], [-55, 159, -59], 0.44, brass)
  for (const y of [-9, 1]) {
    g.rod(steel, [-232, y, -54], [232, y, -54], 1.06, brass)
    g.rod(0xff265c, [-232, y, -53], [232, y, -53], 0.41, 2.68)
  }
  for (let i = -6; i < 7; i++) {
    const x = i * 29
    g.rod(black, [x, -41, -55], [x, 1, -55], 1.11)
    g.rod(0x50e6fa, [x, -41, -54], [x, -1, -54], 0.48, 2.45)
  }
  for (let i = -3; i < 4; i++) {
    const x = i * 64
    g.rod(black, [x, 96, -133], [x, -45, -133], 1.77)
    g.rod(0xff26ae, [x, 96, -131], [x, -45, -131], 0.54, 2.51)
  }
  for (let i = -10; i <= 10; i++) {
    const x = i * 14
    g.rod(steel, [x, 73, -106], [x + 14, 83, -106], 0.74, brass)
    g.rod(steel, [x, 83, -106], [x + 14, 73, -106], 0.74, brass)
    if (i % 2) continue
    g.disc(black, [x, 70, -106], 3.4, 6)
    g.disc(i % 4 ? 0xff4588 : 0x48ffff, [x, 67, -106], 3.2, 1.06, 3)
  }
  for (const y of [73, 83]) g.rod(0x4df3ff, [-173, y, -106], [173, y, -106], 0.64, 2.61)
  // Across the room the station's dial is a set of neon concentric arcs.
  for (const r of [30, 34, 39]) g.ring(r === 34 ? 0xff5e99 : 0xffbd65, [56, 17, -167], r, 0.59, 3, [0, 0, 0])
  for (let i = 0; i < 44; i++) {
    const a = (tau * i) / 44
    g.rod(
      0xff938e,
      [56 + 42 * Math.sin(a), 17 + 42 * Math.cos(a), -166],
      [56 + 46 * Math.sin(a), 17 + 46 * Math.cos(a), -166],
      0.41,
      2.41
    )
  }
}
