import * as T from 'three'
import { blocks, dist } from './port'
import { arrived, berth } from './port-reunion'
import { porcelain, teaService, homeLight } from './room-porcelain'
import type { Port } from './tide'

// The first three pulses are Nika's. The wheelhouse repeats them, a little
// late, on a receiver taking its picture from the studio. The other wharf
// buildings hide the window from the waterline, but not the radio mast.
const relayShader = `
 varying vec2 q;
 uniform float lamp, answer, time, ship, mended;
 float band(float a,float w){return 1.-smoothstep(w,w+.013,abs(a));}
 float dotAt(vec2 p,float r){return 1.-smoothstep(r,r+.008,length(p));}
 float cup(vec2 p,float side){
    float a=side*0.363;
    vec2 d=p-vec2(a,-.008);
    float ring=band(length((d-vec2(side*.2,.04))*vec2(1.,.86))-.078,.024);
    float mug=band(d.y,.193)*band(d.x,.144+.104*d.y);
    float foot=band(d.y+.204,.018)*band(d.x,.204);
    return max(foot,max(mug,ring*(side<0.?1.:mended)));
 }
 void main(){
  vec2 p=q*2.-1.;
  float lit=1.-length(p*vec2(.56,.59));
  float slats=step(.766,p.y)*step(.25,fract(18.*p.y));
  vec3 c;
  if(ship>.5) {
    // The tiny receiver is legible even from the far side of the channel.
    vec2 m=(p-vec2(0.,.07))*vec2(.94,.83);
    float signal=cup(m,1.)+cup(m,-1.);
    c=vec3(.058,.024,.083)+vec3(.48,.12,.021)*pow(lit,2.)*(lamp+answer+.33);
    vec3 ivory=m.x>0.?vec3(1.,.83,.41):vec3(.43,.88,1.);
    c+=signal*(.94+.28*lamp)*ivory;
    c+=vec3(.54,.13,.042)*signal*band(m.y-.107,.015);
    float dot1=dotAt(p-vec2(-.21,-.51),.045);
    float dot2=dotAt(p-vec2(0.,-.51),.045);
    float dot3=dotAt(p-vec2(.21,-.51),.045);
    c+=vec3(.78,1.,.81)*(dot1+dot2+dot3)*(.63+answer);
    float contour=max(band(abs(p.x)-.912,.009),band(abs(p.y)-.898,.01));
    c+=contour*vec3(.59,.43,.28)*.78;
    c*=.93+.067*sin(175.*p.y);
    c+=vec3(.13,.05,.043)*band(p.y-2.*fract(.31*time)+1.,.05);
  } else {
    vec2 lampD=(p-vec2(-.631,-.412))*vec2(1.,.66);
    float spot=exp(-dot(lampD,lampD)*5.);
    float glow=.34*pow(lit,1.3)+spot*.88;
    c=mix(vec3(.146,.064,.091),vec3(.968,.399,.104),glow*(.71+.28*lamp));
    // Cut shelves with an old valve set, mugs and an unlit kettle.
    float shelf=step(.114,p.y)*step(p.y,.139)+step(.532,p.y)*step(p.y,.561);
    float rib=step(.914,abs(p.x))+.4*band(p.x-.71,.013);
    float hooks=0.;
    for(int i=0;i<6;i++) {
      float u=float(i);
      vec2 bottle=p-vec2(.029+u*.14,.131);
      float b=band(bottle.x,.048)*step(0.,bottle.y)*step(bottle.y,.13+.047*u);
      hooks+=b*mix(.36,.79,fract(u*.31));
    }
    c*=1.-.49*clamp(slats+rib+shelf+hooks,0.,1.);
    c+=vec3(.91,.303,.027)*band(p.y-.148,.004)*.54;
    c+=vec3(.14,.29,.93)*pow(max(0.,1.-abs(p.x+.31*p.y-.48)),11.)*.27;
    c+=vec3(.44,.214,.07)*answer*glow;
    c+=vec3(.24,.037,.033)*band(p.y+.67,.08);
  }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`
export function homecoming(scene: T.Scene, reduced: boolean) {
  const station = blocks.find((b) => b.kind === 'radio')!
  const clock = { value: 0 },
    lamp = { value: 0 },
    answer = { value: 0 },
    mended = { value: 0 }
  const pane = (w: number, h: number, ship: boolean) =>
    new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.ShaderMaterial({
        uniforms: { time: clock, lamp, answer, ship: { value: ship ? 1 : 0 }, mended },
        vertexShader: `varying vec2 q;void main(){q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: relayShader,
      })
    )
  const flare = (w: number, h: number, amount: number, beacon = false) => {
    const glow = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.ShaderMaterial({
        uniforms: { intensity: { value: amount }, lamp, answer },
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        vertexShader: `varying vec2 q;void main(){q=uv*2.-1.;
      vec4 v=${beacon ? 'modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position,0.)' : 'modelViewMatrix*vec4(position,1.)'};
      gl_Position=projectionMatrix*v;}`,
        fragmentShader: `varying vec2 q;uniform float intensity, lamp, answer;
    void main(){
     float d=dot(q,q);
     float k=exp(-d*7.)+.64*exp(-d*46.);
     float glint=exp(-abs(q.y)*53.)*exp(-q.x*q.x*4.);
     float b=${beacon ? '(.47+lamp*.66)*k+glint*lamp+.47*answer*glint' : '(.435+lamp*.41+answer*.16)*k+.21*lamp*glint'};
     gl_FragColor=vec4(vec3(1.,.33,.047)*b*intensity,1.);
     #include <colorspace_fragment>
    }`,
      })
    )
    glow.renderOrder = 2
    return glow
  }
  const front = new T.Group()
  front.name = '89.9 / Galley'
  // The pane by the door is physically recessed into an existing bay. No
  // additional street collision or room on the pedestrian path is required.
  front.position.set(station.x - station.w * 0.085, 0, station.z - station.d / 2)
  front.rotation.y = Math.PI
  const island = porcelain(front, true)
  island.group.scale.setScalar(1.364)
  island.group.position.set(0, 1.095, -0.046)
  const inner = pane(station.w * 0.19 - 0.053, 1.585, false)
  inner.position.set(0, 1.677, -0.317)
  const wash = flare(4.4, 2.77, 0.76)
  wash.position.set(-0.81, 1.41, 0.257)
  front.add(inner, wash)
  const beacon = flare(9.4, 5.75, 1.44, true)
  beacon.position.set(station.x, station.h + 16.07, station.z + station.d * 0.15)
  // Same frame of reference as Aurora's hull. It must not be parented to
  // the removable door or disappear when the bunks are opened.
  const vessel = new T.Group()
  vessel.name = 'Aurora / Galley return'
  const screen = pane(1.084, 0.78, true)
  screen.position.set(-0.017, 2.184, 1.238)
  const flash = flare(1.81, 1.04, 0.42)
  flash.position.set(-0.017, 2.236, 1.277)
  vessel.add(screen, flash)
  scene.add(front, beacon, vessel)
  return (p: Port) => {
    const phase = teaService(p)
    front.visible = dist(p, station) < 48
    beacon.visible = phase > 0
    vessel.visible = arrived(p) && dist(p, berth) < 49
    if (!phase && !front.visible) return
    const t = reduced ? 0 : p.clock
    clock.value = t
    lamp.value = homeLight(t)
    answer.value = homeLight(t - 2.37)
    mended.value = phase === 3 ? 1 : 0
    inner.visible = wash.visible = phase > 0
    if (front.visible) island.update(t, phase, reduced)
    if (vessel.visible) {
      vessel.position.set(-76, 0.054 * Math.sin(t * 1.343), 4)
      vessel.rotation.set(0.021 * Math.cos(t * 1.3), 0, 0.012 * Math.sin(t * 0.964))
    }
  }
}
