import * as T from 'three'
import { rng } from './engine'
import { weather } from './first-light-weather'

function salt() {
  const rand = rng(4138)
  const pixels = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < pixels.length; i++) pixels[i] = Math.floor(rand() * 256)
  const map = new T.DataTexture(pixels, 256, 256, T.RGBAFormat)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}
const vertexShader = `
 varying vec2 v;
 void main(){v=uv; gl_Position=vec4(position.xy,.999999,1.);}
`
const shared = `
 varying vec2 v;
 uniform sampler2D salt;
 uniform float time,late,storm,level,beat,selection,focus,still;
 uniform vec2 span;
 uniform mat3 basis;
 vec3 direction(vec2 q){
   return basis*vec3((q*2.-1.)*span,-1.);
 }
 vec4 hash(vec2 cell){return texture2D(salt,(cell+.5)/256.);}
 vec4 noise(vec2 p){return texture2D(salt,p);}
 float sq(float x){return x*x;}
 float gaussian(vec2 d){return exp(-dot(d,d));}
 float cloud(vec2 p){
   return .55*noise(p).r+.27*noise(p*2.35).b+.13*noise(p*5.5).g+.05*noise(p*13.).a;
 }
`
const sky =
  shared +
  `
 void main(){
   vec3 d=normalize(direction(v));
   vec2 air=d.xy;
   float x=air.x;
   float y=air.y;
   float z=clamp(y,0.,.72);
   vec2 s=air-vec2(.036+.017*late,.131);
   float r=length(s);
   float radius=mix(.133,.098,late)*mix(.72,1.,smoothstep(0.,.22,span.x));
   // High summer cirrus catches the last remnant of light over the dam.
   vec3 hot=mix(vec3(1.,.249,.137),vec3(.51,.037,.234),smoothstep(.04,.22,z));
   hot=mix(hot,vec3(.086,.015,.19),smoothstep(.123,.33,z));
   hot=mix(hot,vec3(.016,.006,.064),smoothstep(.27,.53,z));
   hot+=vec3(.64,.148,.026)*exp(-9.2*r);
   vec3 night=mix(vec3(.13,.33,.62),vec3(.078,.04,.219),smoothstep(.01,.19,z));
   night=mix(night,vec3(.005,.007,.054),smoothstep(.071,.33,z));
   night+=vec3(.07,.22,.46)*exp(-12.*r);
   vec3 col=mix(hot,night,late);

   vec2 stars=air*210.;
   vec4 seeds=hash(floor(stars)+173.);
   vec2 off=(fract(stars)-.5-(seeds.ba-.5)*.51);
   float tw=.55+.45*sin(time*1.67+seeds.r*913.);
   col+=vec3(.62,.85,1.)*gaussian(off*10.)*step(.911,seeds.g)*(.56+.42*tw)*smoothstep(.08,.27,y)*(.46+late);
   // Solar disc, with precisely separated scan lines on its lower limb.
   float u=s.y/radius;
   float bars=fract((1.-u)*7.1);
   float softness=fwidth(r)+.00013;
   float disk=1.-smoothstep(radius-softness,radius+softness,r);
   float slit=smoothstep(.77-.31*max(0.,-u),.89-.31*max(0.,-u),bars)*(1.-smoothstep(-.15,.62,u));
   col*=1.-.61*disk*slit*(1.-late);
   vec3 noon=mix(vec3(1.,.026,.108),vec3(1.,.99,.485),smoothstep(-.92,.66,u));
   noon+=vec3(.15,.05,.22)*smoothstep(.32,.76,u);
   float craters=cloud(s*vec2(.57,.72)+5.);
   vec3 moon=mix(vec3(.051,.12,.32),vec3(.52,.96,1.),smoothstep(-.76,.92,u-s.x*6.));
   moon*=.61+.62*craters;
   moon+=vec3(.48,.97,1.)*exp(-abs(r-radius)*322.);
   float orbit=abs(length(vec2(s.x,(s.y-.31*s.x)*4.5))-radius*1.84);
   col=mix(col,mix(noon,moon,late),disk*(1.-slit*(1.-late)));
   col+=late*vec3(.28,.47,.86)*exp(-orbit*173.)*(1.-disk*step(.31*s.x,s.y));
   col+=mix(vec3(.39,.17,.036),vec3(.077,.25,.49),late)*exp(-abs(r-radius)*52.);

   vec2 p=vec2(x*.072+time*.00024,z*.73);
   float haze=cloud(p+vec2(.47,.001))+.14*noise(p*vec2(2.4,.15)).a;
   float mask=smoothstep(.58,.68,haze)*smoothstep(.023,.16,z);
   col=mix(col,mix(vec3(.062,.019,.11),vec3(.011,.029,.124),late),mask*.48);
   col+=mix(vec3(.72,.18,.075),vec3(.076,.056,.18),late)*(1.-smoothstep(.041,.177,z))*smoothstep(.56,.74,haze)*.51;
   float streak=abs(y-.183-.002*sin(x*15.3+2.));
   col+=vec3(1.,.37,.19)*(1.-late)*.14*exp(-streak*430.)*exp(-abs(x)*5.);
   gl_FragColor=vec4(col,1.);
 }
`

const finish =
  shared +
  `
 uniform sampler2D image,reflection,depths;
 uniform float eye,closeup,nearWater;
 uniform vec3 stop,mast,mill,phone,touch;
 uniform vec2 clipZ;
 float metric(vec2 q){
   return clipZ.x*clipZ.y/mix(clipZ.y,clipZ.x,texture2D(depths,q).x);
 }
 // Screen-space water normals are tilted mostly vertically when the eye
 // looks along the surface. The two layers move independently of the lens.
 vec3 ripples(vec2 q){
   vec2 drift=time*vec2(.014,.028);
   vec2 p=vec2(q.x*span.x,q.y);
   vec4 r=noise(p*vec2(.16,.84)+drift);
   vec4 s=noise(p*vec2(.43,3.54)-drift*.85+.013*r.xy);
   vec4 a=noise(p*vec2(.039,.32)+drift*.29);
   return (r.xyz*.57+s.gba*.39+a.zxy*.72)-.84;
 }
 vec3 rainGlass(vec2 q,float cells,float fall){
   vec2 scale=vec2(span.x/span.y,1.);
   vec2 p=q*scale*cells;
   p.x+=p.y*.053;
   float uv=hash(vec2(floor(p.x),11.)).z;
   p.y=p.y*.56+time*fall*(.21+.53*uv)*step(.39,uv);
   vec4 rand=hash(floor(p));
   vec2 pos=fract(p)-.5-(rand.zw-.5)*.61;
   float rad=.026+.149*pow(rand.x,4.);
   pos.y*=1.71;
   vec2 d=pos/rad;
   float len=dot(d,d);
   float alpha=(1.-smoothstep(.57,1.1,len))*smoothstep(.24,.53,rand.y);
   // A narrow white catchlight on the lower side of every drop.
   float light=gaussian((d+vec2(.25,.55))*3.6)*alpha;
   light+=.16*exp(-abs(len-.74)*6.)*alpha;
   return vec3(d*alpha,light);
 }
 vec3 response(vec3 pin,vec3 tint,float drive){
   vec2 p=(v-pin.xy)*vec2(span.x/span.y,1.);
   float radius=length(p);
   float r=radius/max(.025,pin.z);
   float pulse=fract(time*.84);
   float ring=exp(-abs(r-pulse)*39.)*(1.-pulse)*drive*1.87;
   float ray=gaussian(p*vec2(6.,670.));
   return tint*((.88*exp(-r*3.2)+.55*exp(-r*14.)+.32*ray)*(.19+.74*drive)+ring*.46);
 }
 // Moving cone of light in the sea mist above each working station.
 vec3 signal(vec3 pin,vec3 color,float strength,float side){
   vec2 point=(v-pin.xy)*vec2(span.x/span.y,1.);
   float heading=(.78+.36*sin(time*.78+side))*side;
   vec2 axis=vec2(sin(heading),cos(heading));
   float along=dot(point,axis);
   float across=abs(dot(point,vec2(axis.y,-axis.x)));
   float beam=1.-smoothstep(.0,.004+.083*max(0.,along),across);
   beam*=smoothstep(.0,.014,along)*(1.-smoothstep(.011,.29,along));
   float ring=abs(length(point)-.15*fract(time*.92));
   float wave=exp(-560.*ring)*(1.-fract(time*.92));
   return color*(.83*beam+.29*wave)*strength;
 }
 void main(){
   vec2 u=(v-.5)*vec2(span.x/span.y,1.);
   vec2 center=abs(v-.5);
   vec3 d=direction(v);
   vec3 drops=rainGlass(v,23.,1.44)+rainGlass(v+1.07,53.,.31)*.72;
   float altitude=eye-level;
   float under=1.-smoothstep(-.27,.1,altitude);
   float glint=(1.-.83*late)*(.94+.26*storm);
   vec3 ripple=ripples(v);
   vec2 wavy=ripple.xy*vec2(.018,.056);
   vec2 film=v+glint*drops.xy*vec2(.023,.046)+wavy*under*.74;
   // The pane flexes for a moment where the player's knuckles hit it.
   if(touch.z>=0. && touch.z<.49){
     vec2 offset=(v-touch.xy)*vec2(span.x/span.y,1.);
     float r=length(offset);
     float edge=r-touch.z*.64;
     float ring=exp(-sq(edge*25.))*(1.-smoothstep(.0,.49,touch.z));
     film+=(v-touch.xy)*(.007/(.01+r))*sin(edge*157.)*ring;
     drops.z+=ring*.26;
   }
   float dist=metric(film);
   float groundHit=eye/max(.0001,-d.y);
   bool asphalt=d.y<0. && groundHit<dist && groundHit<nearWater-.54;
   if(asphalt)dist=groundHit;
   float blur=closeup*smoothstep(3.05,6.8,dist);
   vec3 col=textureLod(image,film,blur*2.71).rgb;
   float surface=asphalt?0.:eye+dist*d.y;
   // The first crest moves from the viaduct to the window. It passes
   // behind the sign before reaching the viewer and receding into night.
   // The shallow surge reaches the kerb just after the crest passes the rails.
   float front=45.*(1.-smoothstep(.065,.532,storm))*(1.+.27*(nearWater/6.31-1.));
   float arriving=smoothstep(.037,.26,storm)*(1.-smoothstep(.506,.61,storm));
   vec4 stormPaint=vec4(0.);
   if(arriving>.001){
     float wall=max(front,3.8);
     vec2 surfaceUV=d.xy*wall;
     surfaceUV.y+=eye-level;
     float chop=sin(surfaceUV.x*1.77+time*2.)+.66*sin(surfaceUV.x*3.13-time*2.7+.53);
     vec2 flow=surfaceUV*vec2(.0071,.0081);
     float whirl=cloud(flow+vec2(time*.004,-time*.0053));
     vec2 tumbling=flow*2.+time*vec2(.0031,-.002)+.019*vec2(whirl,whirl*whirl);
     float froth=cloud(tumbling);
     float grit=cloud(tumbling*3.5+vec2(.009,time*.013));
     float crown=arriving*(1.98+.166*chop+1.83*(whirl-.5)+.78*(froth-.5));
     float crestY=crown-surfaceUV.y;
     float behind=smoothstep(front-.51,front+.015,dist)*smoothstep(-.35,.45,surfaceUV.y+level);
     float crest=smoothstep(-.21,.049,crestY+.33*(grit-.5));
     float edges=1.-smoothstep(.03,1.12,abs(crestY+.51*(froth-.53)));
     float spray=smoothstep(.61,.74,grit+.18*(froth-.5))*edges;
     float shell=edges*(.39+froth*.76)+.58*(grit-.5);
     float tuft=smoothstep(.41,.69,shell);
     float foam=smoothstep(.39,.75,.49*grit+.51*froth+.27*tuft);
     float fingers=smoothstep(.53,.73,froth+.19*grit-.13);
     vec3 foamLight=mix(vec3(.032,.16,.22),vec3(.69,.86,.96),foam);
     vec3 deep=mix(vec3(.003,.018,.061),vec3(.019,.22,.28),smoothstep(.21,.72,whirl));
     deep*=.65+.6*froth;
     deep+=vec3(.019,.17,.19)*fingers*grit;
     vec3 tide=mix(deep,foamLight,min(1.,tuft+spray+.19*foam));
     tide+=vec3(.43,.11,.08)*tuft*edges*(.61+grit)*exp(-abs(d.x-.03)*5.);
     stormPaint=vec4(tide,behind*arriving*max(crest,spray));
   }
   float crest=stormPaint.a;
   float fine=level-surface+(ripple.y*.47+ripple.x*.19)*(.35+storm*.31);
   float wet=max(under,max(smoothstep(-.038,.052,fine),crest));
   float road=asphalt?1.:0.;
   vec2 reflectUV=vec2(film.x,1.-film.y);
   if(wet>.001||road>.001){
     float fresnel=pow(1.-clamp(abs(d.y),.0,.95),3.);
     vec2 reflected=reflectUV+wavy*(.38+.66*storm);
     vec3 env=texture2D(reflection,reflected).rgb;
     vec3 envSoft=textureLod(reflection,reflected,2.).rgb;
     env=mix(env,envSoft,.36);
     float edge=(1.-smoothstep(.008,.66,abs(fine)))*float(!asphalt);
     vec3 pool=mix(vec3(.049,.023,.088),vec3(.008,.048,.128),storm);
     float rippleLight=step(.215,ripple.x)*smoothstep(.21,.56,ripple.y);
     pool+=vec3(.026,.11,.14)*(ripple.g+.21);
     pool+=env*mix(.49,.94,fresnel);
     pool+=mix(vec3(.48,.21,.23),vec3(.24,.79,.82),storm)*rippleLight*(.44+.56*fresnel);
     float wash=smoothstep(.206,.329,storm);
     // Reflected traffic in broken puddles, worn white curb dashes.
     float hitS=eye/max(.003,-d.y);
     vec2 ground=d.xz*hitS;
     vec4 grains=noise(ground*vec2(.11,.29));
     float cracks=pow(max(0.,grains.y),6.);
     float puddle=smoothstep(.27,.55,.72*noise(ground*.013).z+.28*grains.z);
     float paint=(1.-smoothstep(.054,.084,abs(ground.y+4.18)))*step(.25,fract(ground.x*.56));
     vec3 tarmac=vec3(.022,.015,.051)+grains.x*.019;
     tarmac+=paint*vec3(.29,.18,.17)*(1.-cracks);
     tarmac+=env*(.21+.36*puddle+.21*fresnel);
     vec3 seabed=asphalt?tarmac*.28:texture2D(image,film+wavy*vec2(.37,.105)).rgb;
     float clear=(1.-smoothstep(nearWater-1.7,nearWater+6.9,dist))*smoothstep(.063,.24,storm);
     float body=max(seabed.b,max(seabed.r,seabed.g));
     float shine=smoothstep(.27,.72,body);
     vec3 below=seabed*mix(vec3(.15,.62,.68),vec3(.46,.93,1.),shine);
     vec3 water=mix(pool,below,clear*(.48+.38*shine));
     water+=vec3(.14,.41,.38)*edge*.42*wash;
     vec2 echo=(v-stop.xy)*vec2(span.x/span.y,1.);
     float local=gaussian(echo*vec2(6.6,11.));
     water=mix(water,below*1.28,local*late*clear*.78);
     water+=vec3(.03,.45,.51)*late*local*(.118+.12*beat);
     vec2 answer=(v-phone.xy)*vec2(span.x/span.y,1.);
     float shock=fract(time*1.17);
     float rippleEcho=abs(length(answer*vec2(.41,1.3))-.071*shock);
     float reply=late*focus*(1.-shock)*exp(-rippleEcho*580.);
     water+=vec3(.09,.49,.59)*reply;
     water+=vec3(.08,.31,.48)*beat*gaussian(answer*vec2(14.,21.));
     if(asphalt)water=mix(tarmac,mix(pool,water,.46),wash);
     water=mix(water,stormPaint.rgb,crest);
     if(under>.001) {
       vec3 murk=vec3(.002,.017,.041)+.19*below*vec3(.15,.83,1.)+.052*ripple.z*vec3(.19,.62,.71);
       float silt=cloud(u*vec2(.053,.028)+vec2(.0,-time*.009))-.5;
       murk+=vec3(.032,.19,.24)*silt*(.48+v.y);
       water=mix(water,murk,under);
     }
     col=mix(col,water,max(road,wet));
   }
   vec3 nearGlow=textureLod(image,film,2.4).rgb;
   vec3 farGlow=textureLod(image,film,4.6).rgb;
   vec3 flare=textureLod(image,film,6.1).rgb;
   vec3 halation=.31*nearGlow*nearGlow+.57*farGlow*farGlow+.14*flare;
   col+=halation*mix(.67,1.,late)*(1.-.94*max(road,wet));
   col+=response(stop,vec3(.048,.89,.92),beat*.93)*(.23+.30*late)*(1.-under*.8);
   if(late>.001){
     col+=response(phone,vec3(.36,.86,.98),beat)*late;
     col+=signal(mast,vec3(.11,.64,1.),late*(.13+max(-selection,0.)),1.);
     col+=signal(mill,vec3(1.,.52,.11),late*(.13+max(selection,0.)),-1.);
   }
   col+=response(mast,vec3(.26,.65,1.),max(0.,-selection)*.83+.24*focus*late);
   col+=response(mill,vec3(1.,.27,.042),max(.0,selection)*.84+.16*focus*late);
   col+=drops.b*vec3(.38,.47,.64)*glint;
   col+=vec3(.036,.17,.23)*beat*exp(-abs(v.y-stop.y)*117.)*exp(-abs(v.x-stop.x)*4.);
   float halo=gaussian((v-stop.xy)*vec2(8.,170.));
   col+=halo*vec3(.11,.17,.11)*(.31+beat);
   // Two reflections on the inner passenger window and a soft rubber gasket.
   float stripe=abs(fract(.51+u.x*.93+u.y*.16)-.5);
   col+=vec3(.003,.011,.029)*(1.-smoothstep(.02,.16,stripe));
   float margin=max(center.y+.011*pow(center.x*2.,12.),center.x+.007*pow(center.y*2.,18.));
   float glare=exp(-sq((margin-.484)*380.));
   col+=glare*vec3(.048,.068,.084);
   col*=1.-.83*smoothstep(.484,.496,margin);
   col*=1.-.56*smoothstep(.083,.465,dot(center,center));
   col*=mix(vec3(1.05,.94,1.04),vec3(.84,1.,1.07),late);
   col*=1.-smoothstep(.74,.98,storm)*(1.-smoothstep(.06,.68,late));
   col+=min(col,.028)*.34*(noise(gl_FragCoord.xy/256.+fract(time*.07)).x-.5);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }
`

export function optics(renderer: T.WebGLRenderer, scene: T.Scene) {
  const wet = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
  })
  const frame = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: Math.min(2, renderer.capabilities.maxSamples),
  })
  const uniforms = {
    image: { value: frame.texture },
    reflection: { value: wet.texture },
    depths: { value: frame.depthTexture },
    salt: { value: salt() },
    time: { value: 0 },
    late: { value: 0 },
    level: { value: 0 },
    storm: { value: 0 },
    nearWater: { value: 8 },
    closeup: { value: 0 },
    beat: { value: 0 },
    selection: { value: 0 },
    focus: { value: 0 },
    touch: { value: new T.Vector3(0, 0, -1) },
    still: { value: 0 },
    eye: { value: 0 },
    clipZ: { value: new T.Vector2() },
    span: { value: new T.Vector2() },
    basis: { value: new T.Matrix3() },
    phone: { value: new T.Vector3() },
    stop: { value: new T.Vector3() },
    mast: { value: new T.Vector3() },
    mill: { value: new T.Vector3() },
  }
  const quad = new T.PlaneGeometry(2, 2)
  const backdrop = new T.Mesh(
    quad,
    new T.ShaderMaterial({ vertexShader, fragmentShader: sky, uniforms, depthWrite: false, depthTest: false })
  )
  backdrop.frustumCulled = false
  backdrop.renderOrder = -9999
  scene.add(backdrop)
  const screen = new T.Scene()
  const film = new T.Mesh(
    quad,
    new T.ShaderMaterial({ vertexShader, fragmentShader: finish, uniforms, depthWrite: false, depthTest: false })
  )
  film.frustumCulled = false
  screen.add(film)
  const wind = weather(scene, screen, uniforms)
  const mirror = new T.PerspectiveCamera()
  const flat = new T.Camera()
  function draw(camera: T.PerspectiveCamera, clip: { value: number }) {
    const { width: w, height: h } = renderer.domElement
    wind.update()
    frame.setSize(w, h)
    wet.setSize(Math.ceil(w * 0.52), Math.ceil(h * 0.52))
    const tan = Math.tan((camera.fov * Math.PI) / 360)
    uniforms.span.value.set(camera.aspect * tan, tan)
    uniforms.clipZ.value.set(camera.near, camera.far)
    uniforms.eye.value = camera.position.y
    const tide = uniforms.level.value
    mirror.copy(camera)
    mirror.position.y = 2 * tide - camera.position.y
    mirror.rotation.x = -camera.rotation.x
    mirror.updateMatrixWorld()
    uniforms.basis.value.setFromMatrix4(mirror.matrixWorld)
    renderer.setRenderTarget(wet)
    clip.value = tide
    renderer.render(scene, mirror)
    clip.value = -200
    camera.updateMatrixWorld()
    uniforms.basis.value.setFromMatrix4(camera.matrixWorld)
    renderer.setRenderTarget(frame)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(screen, flat)
  }
  return {
    draw,
    uniforms,
    dispose() {
      wind.dispose()
      uniforms.salt.value.dispose()
      wet.dispose()
      frame.dispose()
      film.material.dispose()
    },
  }
}
