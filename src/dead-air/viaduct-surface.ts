import { section, surfVertex, surfFragment } from './viaduct-surf'
import { readyToRelease } from './race-corner'
import { carAngle } from './race-tyres'
import type { WetRoad } from './viaduct-mirror'
import * as T from 'three'
import { rng } from './engine'
import type { Race, Driver } from './races'
import { bend, jumping, railFace, roadFrame } from './viaduct-course'
import type { Day } from './viaduct-sky'

// Packing the small-scale variation into one repeating map keeps the number
// of dependent samples on the racing surface constant through the tunnels.
function asphalt(low: boolean) {
  const n = low ? 128 : 256
  const rand = rng(7742),
    data = new Uint8Array(n * n * 4)
  const field = Array.from({ length: 64 * 64 }, () => rand())
  function grain(x: number, z: number, size: number) {
    x = (x * size) / n
    z = (z * size) / n
    const u = Math.floor(x),
      v = Math.floor(z),
      a = x - u,
      b = z - v
    const l = v * 64,
      r = ((v + 1) % size) * 64,
      k = (u + 1) % size
    const q = field[l + u] * (1 - a) + field[l + k] * a
    return q * (1 - b) + (field[r + u] * (1 - a) + field[r + k] * a) * b
  }
  for (let z = 0; z < n; z++)
    for (let x = 0; x < n; x++) {
      const i = 4 * (z * n + x)
      data[i] = rand() * 255
      data[i + 1] = (grain(x, z, 4) * 0.64 + grain(x, z, 16) * 0.23 + grain(x, z, 64) * 0.13) * 255
      data[i + 2] = grain(x, z, 32) * 251
      data[i + 3] = (rand() > 0.976 ? rand() * 0.63 : 0.013) * 255
    }
  const map = new T.DataTexture(data, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.anisotropy = low ? 1 : 2
  map.needsUpdate = true
  return map
}
const vertexShader = `
attribute float camber;
varying float curve;
#ifdef BREAKWATER
${surfVertex}
#endif
varying vec2 road;
varying vec3 world;
varying vec4 lens;
varying vec3 normalW;
void main(){
 #ifdef BREAKWATER
 tide=wake;
 ends=span;
 #endif
 curve=camber;
 road=uv;world=position;normalW=normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 lens=gl_Position;
}`
const fragmentShader = `
#ifdef BREAKWATER
uniform vec4 lensLight;
varying vec4 tide;
varying vec2 ends;
#endif
uniform float station;
uniform vec4 traction;
varying float curve;
uniform float time;
uniform float goal;
uniform float far;
uniform vec3 fog;
uniform vec4 light;
uniform vec3 sun;
uniform sampler2D gravel;
uniform float Rain;
uniform vec4 beam;
#ifndef COMPACT
uniform sampler2D pool;
uniform float mirrored;
#else
uniform mat4 lamps[3];
#endif
varying vec2 road;
varying vec3 world;
varying vec4 lens;
varying vec3 normalW;
float mask(float v,float width,float blur){
 return 1.-smoothstep(max(.0,width-blur),width+blur,abs(v));
}
float box(float a,float b,float value,float fade){
 return smoothstep(a-fade,a+fade,value)*(1.-smoothstep(b-fade,b+fade,value));
}
void main(){
 float s=road.y;
 float depth=s-station;
 float x=abs(road.x);
 float dx=clamp(fwidth(road.x)*.594,.002,.22);
 float dz=clamp(fwidth(s)*.538,.01,2.);
 float night=light.x,morn=light.y;
 float tubeA=box(875.,1210.,s,13.);
 float tubeB=box(2395.,2675.,s,13.);
 float tube=tubeA+tubeB;
 vec3 N=normalize(normalW);
 vec3 view=normalize(world-cameraPosition);
 vec3 reflected=reflect(view,N);
 vec2 p=road.xy;
 vec4 seed=texture2D(gravel,p*vec2(.127,.109));
 vec4 detail=texture2D(gravel,p*vec2(.441,.322));
 float grit=seed.r*.56+detail.r*.44;
 float a=seed.g*.72+.28*detail.b;
 float wet=smoothstep(.35,.746,a);
 float gritLine=(grit-.5)*.064;
 float glass=.38+.61*wet;
 // Water tracks from the tyre line into the expansion grooves. A few wet
 // patches persist after the car dives under the eastern breakwater.
 float storm=box(1264.,2447.,s,88.);
 float film=max(Rain,storm*.82);
 float puddle=smoothstep(.35,.693,seed.g+.085*film);
 float flow=texture2D(gravel,p*vec2(.748,.252)-vec2(.09,.062)*time).b-.5;
 float wave=(seed.b-.5)*.84+flow*.69*film+gritLine*8.6;

 float worn=mix(.62,1.,smoothstep(.064,.63,seed.r));
 // Scuffed bitumen, worn tyre tracks and small transverse expansion joints.
 vec3 tar=mix(vec3(.096,.065,.187),vec3(.069,.048,.137),night);
 tar=mix(tar,vec3(.04,.04,.123),tube);
 tar+=vec3(.073,.086,.117)*(grit*.89+a*.252);
 tar+=vec3(.29,.26,.27)*detail.a;
 float track=abs(fract((road.x+.603)*.245)-.5);
 float wheel=mask(track-.243,.072,.076);
 tar*=1.-wheel*.223;
 float seam=abs(mod(s+5.,19.5)-9.75);
 tar*=1.-.55*mask(seam,.034,dz)*max(.0,1.-dz*1.67);
 tar+=vec3(.087,.077,.102)*mask(seam-.116,.026,dz)*max(.0,1.-dz*1.67);
 // Broken reflection of the sun and a pair of rows of orange sodium lamps.
 float dxSun=reflected.x-sun.x+.044*(seed.b-.5)+gritLine;
 float crest=exp(-abs(dxSun)*(6.68+grit*6.44));
 float glitter=crest*smoothstep(.013,.19,reflected.y)*(1.-smoothstep(.14,.42,reflected.y));
 vec3 warm=mix(vec3(1.,.303,.079),vec3(.155,.79,1.),night);
 warm=mix(warm,vec3(1.,.524,.13),morn);
 float shimmer=smoothstep(.51,.91,seed.b)*smoothstep(.22,.31,grit);
 tar+=warm*(crest*.194+glitter*(.62+shimmer*.61))*glass*(1.-tube*.86);
 tar*=1.-film*.22;
 #ifndef COMPACT
 if(mirrored>.5){
   vec2 glassUV=lens.xy/lens.w*.5+.5;
   vec2 warp=vec2(.007*(grit-.5),.026*wave)*(.62+1.4*(1.-puddle));
   vec4 mirror=texture2D(pool,glassUV+warp);
   vec4 glow=texture2D(pool,glassUV+vec2(-warp.x,warp.y*2.7+.012));
   vec3 tint=(.77*mirror.rgb+glow.rgb*.43)*vec3(.92,.94,1.);
   float strength=mix(.26,.64,puddle)+film*.21;
   float maskView=1.-smoothstep(20.,59.,abs(depth));
   float fresnel=(.7+.3*smoothstep(-.4,.4,reflected.y))*(1.-tube*.37);
   tar=mix(tar,tint,maskView*strength*fresnel*mirror.a);
   tar+=glow.rgb*glow.a*maskView*strength*.227;
 }
 #else
 // Tiny displays avoid the mirror target. Intersect the reflected view ray
 // with each nearby pair of lamps, still following bank, yaw and pitch.
 if(abs(depth)<34.){
   for(int i=0;i<3;i++){
     if(lamps[i][3].w<.5)break;
     vec3 local=(world-lamps[i][3].xyz)*mat3(lamps[i]);
     if(abs(local.z)>7.1||abs(local.x)>4.)continue;
     vec3 cam=(cameraPosition-lamps[i][3].xyz)*mat3(lamps[i]);
     bool tail=cam.z>0.;
     float height=tail?.731:.59;
     vec2 ray=(cam.xz-local.xz)/max(.468,cam.y-local.y);
     vec2 p=local.xz-ray*(height-local.y);
     float lane=abs(abs(p.x)-.738);
     float line=p.y-(tail?.721:-3.174);
     float hit=exp(-6.48*lane-abs(line-wave*.62));
     float power=box(.0,.57,lane,.23)*box(-.467,.467,line+wave*.61,.82);
     vec3 boost=tail?vec3(1.,.026,.146):vec3(.417,.821,1.);
     tar+=boost*(hit*.56+power*.273)*(.174+.791*glass)*(.71+.34*film);
   }
 }
 #endif
 // Individual pressure rings, anchored in the tarmac rather than on the screen.
 if(Rain>.02&&abs(depth)<17.){
   vec2 cell=p*vec2(1.61,1.683);
   vec2 centre=fract(cell)-.5;
   vec2 id=floor(cell);
   float phi=fract(dot(fract(id*vec2(.1031,.0793)),fract(id.yx*.2237+2.10))*75.29);
   centre+=.48*vec2(fract(phi*3.23)-.5,fract(phi*17.54)-.5);
   float ripple=fract(phi+time*1.67);
   float edge=abs(length(centre)-ripple*.259);
   float rippleLight=(1.-smoothstep(.002,.021,edge))*(1.-ripple);
   tar+=vec3(.177,.311,.38)*rippleLight*step(.23,fract(phi*13.535))*Rain*(.21+.79*puddle)*(1.-smoothstep(3.,16.,abs(depth)));
 }
 float stream=sin(s*.418+seed.b*.35+gritLine);
 float drift=.5+.5*stream;
 float w=x+(seed.b-.5)*.33+gritLine*1.53;
 float lamp=mask(w-4.25,.126,.42)*(.1+pow(drift,4.)*.83);
 float bars=pow(max(0.,cos(s*1.047+seed.b*.471)),11.)*tube;
 float wall=exp(-abs(5.897-w)*1.148);
 float rails=exp(-abs(w-5.06)*3.76);
 vec3 accent=mix(vec3(1.,.103,.426),vec3(.07,.701,1.),max(tubeB,night*step(0.,road.x)));
 tar+=accent*(wall*.65+rails*.25+tube*bars*.38+lamp*.42)*glass;
 tar+=vec3(.1,.51,1.)*glass*(lamp*.69+.479*exp(-abs(w-5.56)*3.83));
 tar+=mix(vec3(.412,.116,.75),vec3(.031,.672,.77),tubeB)*tube*mask(w-3.31,.062,.27)*glass*.76;
 // Pool of light projected ahead of the follow camera.
 float lightX=dot(cameraPosition-world,normalize(vec3(N.y,-N.x,0.)));
 float ahead=max(.0,depth);
 float headlights=exp(-abs(abs(lightX)-.863)*.386)*box(1.63,19.,ahead,6.42);
 tar+=vec3(.069,.073,.092)*headlights;
 float search=min(distance(world.xz,beam.xy),distance(world.xz,beam.zw));
 tar+=vec3(.143,.379,.486)*(1.-smoothstep(.2,4.87,search))*(.47+.53*glass);
 // White lane dashes remain legible even when the circuit is banked.
 float dash=box(2.4,6.58,mod(s+3.,10.),dz);
 float fade=1.-smoothstep(.032,.16,dx);
 float edge=mask(x-2.057,.069,dx)*dash*fade;
 edge+=mask(x-5.782,.057,dx)*fade;
 tar=mix(tar,vec3(.927,.857,.913),edge*worn);
 tar=mix(tar,vec3(.142,.069,.214),smoothstep(5.98-dx,5.98+dx,x)*.64);
 float curb=step(.51,fract((s+.4)/4.21));
 vec3 curbLight=mix(vec3(.342,.077,.254),vec3(.916,.172,.371),curb);
 tar=mix(tar,curbLight,mask(x-6.121,.175,dx)*(.74+grit*.21));
 tar+=vec3(.196,.69,.91)*mask(x-5.632,.023,dx)*fade;
 // Burnished metal expansion lip, stamped grooves and chips past the
 // contact stripe. This 36 cm band is usable on a late turn.
 float lip=smoothstep(6.29-dx,6.29+dx,x);
 float cuts=mask(mod(s+road.x*.63,.42)-.21,.059,dz)*(1.-smoothstep(.078,.22,dz));
 vec3 shoulder=mix(vec3(.103,.061,.14),vec3(.317,.293,.386),grit);
 shoulder+=vec3(.21,.194,.14)*smoothstep(.44,.94,seed.g);
 shoulder-=vec3(.108,.081,.119)*cuts;
 tar=mix(tar,shoulder,lip*.79);
 tar+=vec3(.39,.482,.49)*mask(x-6.304,.028,dx)*fade*worn;
 float stud=mask(x-2.062,.083,dx)*mask(mod(s+3.,10.)-1.6,.119,dz)*fade;
 tar+=vec3(.557,.736,.961)*stud*max(0.,1.-dz*.89);
 // Inset lamps along the outside of a bend. Their load follows lateral
 // acceleration (curvature * speed squared) rather than a timer. The same
 // glass goes cold when the driver can release a charged drift.
 if(x>4.25 && abs(depth)<110.){
   float curbSide=sign(road.x);
   float tight=-curve*curbSide;
   float release=traction.y*(1.-smoothstep(19.,44.,abs(depth)));
   float weight=smoothstep(.32,.52,tight)*smoothstep(.38,1.11,tight*traction.x*(1.+.14*film));
   float lit=max(weight*(1.-smoothstep(66.,109.,abs(depth))),release*smoothstep(.12,.34,tight));
   float pace=traction.w*(1.-smoothstep(6.,30.,abs(depth)));
   float rub=max(0.,curbSide*traction.z)*(1.-smoothstep(.91,5.1,abs(depth-1.)));
   vec3 amber=mix(vec3(1.,.48,.062),vec3(.033,1.,.872),release);
   float band=abs(mod(s+x*1.69,12.)-6.);
   float bar=mask(band-1.2,.569,dz);
   float vane=box(4.84,5.61,x,dx);
   float led=mask(x-6.061,.161,dx);
   float wash=wall*glass;
   tar=mix(tar,amber,lit*max(led,.941*vane*bar));
   tar+=amber*lit*(.63*wash+.47*vane*bar);
   tar+=vec3(.247,.419,1.)*pace*(.74*wash+.96*mask(x-5.628,.048,dx));
   tar+=vec3(1.,.419,.04)*rub*(1.49*wash+1.43*led+1.91*mask(x-6.412,.134,dx));
 }
 if(s>-24.&&s<6.){
   float row=abs(mod(s+1.414,8.)-4.);
   float grid=abs(mod(road.x+2.057,4.114)-2.057);
   float paint=mask(grid-1.454,.059,dx)*box(0.,1.761,row,.054)+mask(row,.073,dz)*step(grid,1.51);
   tar=mix(tar,vec3(.994,.65,.431),paint*worn);
 }
 if(abs(s-goal)<2.){
   float checks=mod(floor(road.x/.79)+floor((s-goal)/.79),2.);
   tar=mix(tar,mix(vec3(.074,.05,.101),vec3(.991,.914,.793),checks),mask(s-goal,1.578,dz)*worn);
 }
 #ifdef BREAKWATER
 ${surfFragment}
 #endif
 float mist=smoothstep(42.,far,depth);
 vec3 rgb=sRGBTransferEOTF(vec4(tar,1.)).rgb;
 gl_FragColor=vec4(mix(rgb,fog,mist*.73),1.);
 #include <colorspace_fragment>
}`
export function ribbon(scene: T.Scene, race: Race, day: Day, low: boolean, wet?: WetRoad) {
  const floor = asphalt(low),
    pos: number[] = [],
    normals: number[] = [],
    water: number[] = [],
    uv: number[] = [],
    camber: number[] = [],
    indices: number[] = []
  const start = -452,
    end = race.finish + 489
  const step = low ? 4 : 2.5
  for (let s = start; s < end; s += step) {
    if (race.breakwater) section(s, water)
    // A signed byte per vertex. The racing lanes around the ramps and the
    // finish stay clear, leaving those signals to the runway and timing lights.
    const b = jumping(s) || s < 35 || s > race.finish - 58 ? 0 : bend(race, s)
    const sample = Math.round(T.MathUtils.clamp(b * 100000, -127, 127))
    camber.push(sample, sample)
    const m = roadFrame(race, s).elements
    const i = pos.length / 3
    for (const x of [-railFace - 0.08, railFace + 0.08]) {
      pos.push(m[12] + x * m[0], m[13] + x * m[1], m[14] + x * m[2])
      normals.push(m[4], m[5], m[6])
      uv.push(x, s)
    }
    if (i > 0) indices.push(i - 2, i - 1, i + 1, i - 2, i + 1, i)
  }
  const traction = day.uniforms.traction.value
  const lamps = Array.from({ length: 3 }, () => new T.Matrix4())
  const turn = new T.Matrix4()
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geo.setAttribute('camber', new T.Int8BufferAttribute(camber, 1, true))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  if (race.breakwater) {
    const cross = new T.InterleavedBuffer(new Float32Array(water), 6)
    geo.setAttribute('wake', new T.InterleavedBufferAttribute(cross, 4, 0))
    geo.setAttribute('span', new T.InterleavedBufferAttribute(cross, 2, 4))
  }
  geo.setIndex(indices)
  const surface = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      defines: { ...(wet ? {} : { COMPACT: 1 }), ...(race.breakwater ? { BREAKWATER: 1 } : {}) },
      uniforms: {
        ...day.uniforms,
        ...wet?.asphalt,
        lamps: { value: lamps },
        lensLight: day.uniforms.lens,
        gravel: { value: floor },
        goal: { value: race.finish },
      },
      vertexShader,
      fragmentShader,
    })
  )
  surface.name = 'Aurora • 3 lanes'
  surface.frustumCulled = false
  scene.add(surface)
  return {
    floor,
    update(s: number, reverse = false, pilot?: Driver) {
      if (pilot && pilot.arrived === undefined && !reverse && race.t > 0) {
        const p = pilot
        // 127 steps of .00001 convert the signed attribute back to curvature.
        // Every split-screen pass gets the current car's grip and release cue.
        const earned = p.burst ? T.MathUtils.smoothstep((p.exitUntil ?? 0) - race.t, 0, 13) : 0
        traction.set(
          p.v * p.v * 1.27,
          readyToRelease(p) || p.settle ? 1 : earned,
          Math.sign(p.x) * Math.min(1, (p.rail ?? 0) / 8),
          day.reduced ? 0 : T.MathUtils.smoothstep(p.v, 1.18, 1.62)
        )
      } else traction.set(0, 0, 0, 0)
      if (low) {
        let count = 0
        function add(p: Driver) {
          const m = lamps[count++].makeTranslation(p.x * 6.3, p.flight, 0)
          m.multiply(turn.makeRotationY(-carAngle(p)))
          m.multiply(turn.makeRotationX(p.pitch))
          m.premultiply(roadFrame(race, p.s))
        }
        if (pilot) add(pilot)
        for (const p of race.cars) {
          if (p === pilot || Math.abs(p.s - s) > 34) continue
          if ((p.s - s) * (reverse ? -1 : 1) < 0.25) continue
          add(p)
          if (count === 3) break
        }
        if (count < 3) lamps[count].elements[15] = 0
      }
      const first = Math.max(0, Math.floor((s - start - 48 - (reverse ? day.uniforms.far.value : 0)) / step))
      geo.setDrawRange(first * 6, Math.ceil((day.uniforms.far.value + 102) / step) * 6)
    },
    dispose() {
      surface.removeFromParent()
      floor.dispose()
      surface.material.dispose()
      geo.dispose()
    },
  }
}
