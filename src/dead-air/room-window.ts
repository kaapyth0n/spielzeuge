import * as T from 'three'
import { rng } from './engine'
import type { Clocks } from './room-kit'
import type { RoomId } from './room-plan'

function city() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1152
  const c = canvas.getContext('2d')!,
    r = rng(8810)
  for (let row = 0; row < 2; row++) {
    const y = row * 576
    const g = c.createLinearGradient(0, y, 0, y + 576)
    g.addColorStop(0, row ? '#20122c' : '#983650')
    g.addColorStop(0.58, row ? '#3a3b80' : '#f6994c')
    g.addColorStop(1, '#291438')
    c.fillStyle = g
    c.fillRect(0, y, 1024, 576)
    for (let j = 0; j < 42; j++) {
      const x = r() * 1024,
        h = r() * 166 + 36
      c.fillStyle = row ? '#221429' : '#5e2941'
      c.fillRect(x, y + 383 - h, 64, h)
      for (let i = 0; i < 16; i++) {
        c.fillStyle = i % 2 ? '#ee8094' : '#75cbe6'
        c.fillRect(x + r() * 46, y + 383 - r() * h, 8, 2)
      }
    }
  }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  let dead = false
  tex.addEventListener('dispose', () => {
    dead = true
  })
  async function load(name: string) {
    const img = new Image()
    img.src = '/dead-air/art/' + name + '.webp'
    try {
      await img.decode()
      return img
    } catch {
      return undefined
    }
  }
  void Promise.all([load('rail'), load('docks')]).then((images) => {
    if (dead) return
    for (const [i, img] of images.entries()) if (img) c.drawImage(img, 0, i * 576, 1024, 576)
    tex.needsUpdate = true
  })
  return tex
}

export function portWindow(root: T.Group, id: RoomId, clocks: Clocks) {
  const radio = id === 7 || id === 8
  const w = radio ? 11.62 : 10.18,
    h = radio ? 3.24 : 2.26
  const map = city()
  const pane = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.ShaderMaterial({
      uniforms: { ...clocks, city: { value: map } },
      vertexShader: `
    varying vec3 world;
    void main(){
      vec4 pos=modelMatrix*vec4(position,1.);
      world=pos.xyz;
      gl_Position=projectionMatrix*viewMatrix*pos;
    }`,
      fragmentShader: `
    varying vec3 world;
    uniform sampler2D city;
    uniform float time;
    uniform float night;
    uniform float day;
    uniform float lane;
    float hash(vec2 p){
      vec3 v=fract(vec3(p.xyx)*vec3(.103,.109,.133));
      v+=dot(v,v.zxy+31.53);
      return fract((v.x+v.z)*v.y);
    }
    vec3 drop(vec2 pos,float phase){
      vec2 p=pos*vec2(8.7,1.49);
      p.y+=hash(vec2(floor(p.x),phase))*47.;
      vec2 key=floor(p);
      float r=hash(key+phase);
      vec2 f=fract(p)-.5;
      float slip=fract(time*(.07+.19*r)+r*7.);
      float trail=.36-.7*slip-.047*sin(slip*12.566);
      f.x+=(r-.5)*.51+.032*cos(f.y*17.+phase+r);
      vec2 q=vec2(f.x,(f.y-trail)*5.84);
      float mark=step(.49,r)*(1.-smoothstep(.067,.119,length(q)));
      float run=step(.49,r)*(1.-smoothstep(.003,.032,abs(f.x)))*smoothstep(trail-.01,trail+.036,f.y)*(1.-smoothstep(.08,.27,f.y-trail));
      return vec3(q*mark,run*.43+mark);
    }
    float star(vec2 p){
      float a=atan(p.y,p.x)-1.57;
      float k=.118+.058*cos(5.*a);
      return 1.-smoothstep(.005,.021,abs(length(p)-k));
    }
    vec3 traffic(vec3 base,vec2 point,float x,float turn,vec3 body){
      vec2 p=vec2((point.x-x)*turn,point.y);
      float roof=1.38-.98*max(0.,abs(p.x+.24)-.71);
      float box=step(.28,p.y)*step(abs(p.x),2.15)*step(p.y,max(.87,roof));
      float side=step(.88,p.y)*step(p.y,roof-.086)*step(.071,abs(p.x+.18));
      vec3 c=mix(base,body+vec3(.054,.11,.21)*side+vec3(.62,.094,.084)*step(abs(p.y-.52),.036),box);
      for(int j=0;j<2;j++){
        float k=1.-float(j)*2.;
        float wheel=distance(p,vec2(k*1.39,.38));
        c=mix(c,vec3(.018,.014,.026)+vec3(.2,.15,.23)*step(wheel,.19),1.-smoothstep(.31,.36,wheel));
        vec2 d=(p-vec2(k*1.94,.76))*vec2(.61,1.);
        vec3 col=j==0?vec3(.8,1.,1.):vec3(1.,.04,.03);
        c+=col*(.033/(.025+dot(d,d))+step(length(d),.114));
      }
      return c;
    }
    void main(){
      vec3 P=${radio ? 'world' : 'vec3(world.z,world.y,-world.x)'};
      vec3 eye=${radio ? 'cameraPosition' : 'vec3(cameraPosition.z,cameraPosition.y,-cameraPosition.x)'};
      vec3 ray=normalize(P-eye);
      vec2 uv=P.xy;
      vec3 drops=drop(uv,18.)+.62*drop(uv*1.94,36.);
      float wet=.85-.4*day;
      vec2 turn=vec2(atan(ray.x,-ray.z),asin(ray.y));
      vec2 st=vec2(.495,.435)+vec2(.3,.46)*turn+vec2(.0091,.015)*(P.xy-vec2(0.,1.72));
      st+=drops.xy*.087*wet;
      st=clamp(st,.007,.993);
      vec3 dusk=texture2D(city,vec2(st.x,.5+st.y*.5)).rgb;
      vec3 port=texture2D(city,vec2(st.x,st.y*.5)).rgb;
      vec3 sky=mix(dusk,port*1.24,night);
      sky=mix(sky,vec3(.32,.44,.7)+port*.69,day*.72);
      vec2 middle=uv+ray.xy/max(.025,-ray.z)*2.77+drops.xy*.49;
      // A low-angle insert is just above the sill. Recede the traffic
      // lane beneath the frame before the road would fill the whole pane.
      ${id === 7 ? 'middle.y+=3.04*smoothstep(3.42,4.7,-cameraPosition.z);' : ''}
      if(middle.y<1.6){
        sky=mix(sky,vec3(.043,.047,.088),1.-smoothstep(.03,.16,middle.y));
        sky=traffic(sky,middle,lane,1.,vec3(.037,.045,.089));
        sky=traffic(sky,middle,-mod(time*5.31+12.,38.)+19.,-1.,vec3(.147,.028,.065));
      }
      float speed=uv.x*18.-uv.y*1.71+time*.76;
      float speed2=uv.y*1.7+time*3.2;
      vec2 streak=vec2(speed,speed2);
      float rain=step(.68,hash(floor(streak)))*(1.-smoothstep(.005,.048,abs(fract(speed)-.5)))*max(.0,fract(speed2)-.4);
      float fog=.05+wet*.034;
      vec3 reflected=.33*vec3(.06,.13,.21)*smoothstep(2.4,4.,P.y);
      reflected+=vec3(.14,.042,.026)*exp(-abs(P.y+ray.y*1.58-2.7)*31.);
      ${
        radio
          ? ''
          : `
        float stars=max(star(uv-vec2(-1.63,1.99)),star(uv-vec2(-1.11,1.86)));
        reflected+=stars*vec3(.53,.48,.32);
      `
      }
      vec3 result=mix(sky,vec3(.18,.32,.54),fog)+reflected;
      result+=wet*vec3(.33,.56,.77)*(rain+.29*drops.z*max(.24,1.-drops.y*15.));
      gl_FragColor=vec4(result,1.);
      #include <colorspace_fragment>
    }`,
    })
  )
  if (radio) pane.position.set(0, 2.4, -5.998)
  else {
    pane.position.set(6.998, 2.18, 0.59)
    pane.rotation.y = -Math.PI * 0.5
  }
  root.add(pane)
  return map
}
