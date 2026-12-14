import { reflections, weather } from './interceptor-weather'
import { DoubleSide, ShaderMaterial, UniformsLib, UniformsUtils, Vector4, type Vector2 } from 'three'

// One physical body, one pass. Lighting is evaluated per pixel to keep
// highlights moving across the shoulder, roof and wheel as the view rotates.
// The reflected skyline is analytic, so a second scene/cube render isn't
// required for any of the split-screen cameras.
export function coachwork(drive: Vector4, engine: Vector2, low: boolean, windshield = false, environment = weather()) {
  const mat = new ShaderMaterial({
    side: DoubleSide,
    lights: true,
    fog: true,
    transparent: windshield,
    defines: low ? { COMPACT: 1 } : {},
    uniforms: {
      ...UniformsUtils.merge([UniformsLib.lights, UniformsLib.fog]),
      ...environment,
      drive: { value: drive },
      engine: { value: engine },
      transmission: { value: windshield ? 0.47 : 0 },
    },
    vertexShader: `
    #include <common>
    #include <fog_pars_vertex>
    attribute vec4 enamel;
    varying vec4 pigment;
    varying vec3 local, eye, normalView;
    uniform vec4 drive,rig,chassis;
    #ifdef USE_INSTANCING
      varying vec3 hub;
    #endif
    void main(){
      local=position;
      pigment=enamel;
      vec4 p=vec4(position,1.);
      vec3 n=normal;
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
        vec3 axis=instanceMatrix[3].xyz;
        hub=p.xyz-axis;
        // The loaded outside shoulder flattens, the sidewall bulges.
        // Leave the rim and hub circular and never pull rubber below grade.
        float weight=chassis.z*clamp(1.-sign(axis.x)*chassis.x*11.,.57,1.43);
        float floorY=axis.y-.367;
        float contact=(1.-smoothstep(.0,.072,p.y-floorY))*weight;
        p.y=max(floorY+.002*chassis.z,p.y-contact*.011);
        p.x+=sign(hub.x)*contact*.015;
        local=p.xyz;
        n=mat3(instanceMatrix)*n;
      #else
        // A weighted turn at the neck and wrists. The driver leans
        // in advance of the chassis, following the front wheel input.
        #ifdef INSPECTION
        if(enamel.a>47.5){
          // The two nacelles pivot about the pin line just behind
          // the headlamp lids. The second catches up a beat later.
          float lift=smoothstep(.02+.14*step(.0,p.x),.74,rig.w);
          float angle=-.502*(1.-lift);
          float c=cos(angle),s=sin(angle);
          mat2 hinge=mat2(c,s,-s,c);
          vec2 axle=vec2(.796,-2.945);
          p.yz=hinge*(p.yz-axle)+axle;
          n.yz=hinge*n.yz;
          pigment.a-=48.;
        } else
        #endif
        if(enamel.a>15.5){
          vec3 q=p.xyz-rig.xyz;
          bool helmet=enamel.a<31.5;
          pigment.a-=helmet?16.:32.;
          float a=rig.w*(helmet?.28:-.44*smoothstep(.15,.37,-q.z));
          mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
          if(helmet){
            q.xz=turn*q.xz;
            q.x+=rig.w*.016;
            q.z-=drive.z*.037;
            n.xz=turn*n.xz;
          }else{
            q.xy=turn*(q.xy+vec2(0.,.108))-vec2(0.,.108);
            n.xy=turn*n.xy;
          }
          p.xyz=q+rig.xyz;
        }
        // Retractable lift and rake above the fixed spoiler pedestals.
        float wing=smoothstep(.954,1.114,p.y)*smoothstep(.15,.487,p.z);
        p.y+=wing*(.022*drive.y+(.068+.17*(p.z-.66))*drive.z);
      #endif
      vec4 mvPosition=modelViewMatrix*p;
      normalView=normalMatrix*n;
      eye=-mvPosition.xyz;
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
    fragmentShader: `
    #include <common>
    #include <fog_pars_fragment>
    varying vec4 pigment;
    varying vec3 local,eye,normalView;
    uniform vec4 drive;
    uniform vec2 engine;
    #ifdef WHEELS
      varying vec3 hub;
    #endif
    uniform float transmission;
    #if NUM_DIR_LIGHTS > 0
     struct DirectionalLight {vec3 direction;vec3 color;};
     uniform DirectionalLight directionalLights[NUM_DIR_LIGHTS];
    #endif
    #if NUM_HEMI_LIGHTS > 0
     struct HemisphereLight {vec3 direction;vec3 skyColor;vec3 groundColor;};
     uniform HemisphereLight hemisphereLights[NUM_HEMI_LIGHTS];
    #endif
${reflections}
    void main(){
      float mode=floor(pigment.a+.5);
      vec3 albedo=pigment.rgb;
      vec3 n=normalize(normalView);
      if(!gl_FrontFacing)n=-n;
      vec3 v=normalize(eye);
      vec3 r=reflect(-v,n);
      vec3 N=inverseTransformDirection(n,viewMatrix);
      vec3 R=inverseTransformDirection(r,viewMatrix);
      vec3 col=vec3(0.);
      if(mode>=5.&&mode<=8.){
        col=albedo*(mode==6.?2.95:mode==7.?1.36+3.1*drive.z:mode==8.?.19+4.*drive.z:1.75);
        if(mode==7.||mode==8.)col+=vec3(1.,.2,.06)*drive.z*.65;
      }else if(mode==9.){
        col=albedo*.56;
      }else if(mode==11.){
        float heat=smoothstep(.35,.99,engine.x);
        float hot=max(heat,engine.y);
        col=mix(vec3(.045,.015,.083)+drive.y*vec3(.039,.35,.82),
            albedo*(1.17+.318*cos(1.462*drive.x)),hot);
      }else{
        bool windowPane=mode==4.;
        bool bright=mode==3.;
        bool carbon=mode==10.;
        bool paint=mode==2.;
        float graze=pow(max(0.,1.-max(0.,dot(v,n))),3.);
        vec3 diff=vec3(.106,.092,.172);
        vec3 spec=vec3(0.);
        #if NUM_HEMI_LIGHTS > 0
         diff+=.164*mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,
           dot(n,hemisphereLights[0].direction)*.5+.5);
        #endif
        #if NUM_DIR_LIGHTS > 0
        for(int i=0;i<NUM_DIR_LIGHTS;i++){
          vec3 l=directionalLights[i].direction;
          vec3 color=directionalLights[i].color;
          float d=dot(l,n);
          diff+=.222*color*max(0.,d);
          spec+=color*pow(max(0.,dot(l,r)),paint||bright?85.:33.)*smoothstep(.01,.18,d);
        }
        #endif
        // Interference layer under the colour coat and a neutral clear coat.
        float up=clamp(N.y*.62+.48,0.,1.);
        vec3 toner=mix(vec3(.54,.36,.83),vec3(1.09,1.,1.03),up);
        float clear=windowPane?.34:bright?.51:paint?.082:carbon?.046:mode==0.?.006:.026;
        vec3 ray=inverseTransformDirection(r,modelViewMatrix);
        vec3 objectN=inverseTransformDirection(n,modelViewMatrix);
        vec3 env=mirrored(ray,R);
        #ifdef INSPECTION
        // Pearlescent clearcoat under two long inspection lights. The
        // reflected sun follows the viewing angle rather than the camera.
        vec3 lamp=normalize(vec3(.837,.079,.55));
        float distanceSun=length(R-lamp);
        vec3 sunset=mix(vec3(1.,.43,.166),vec3(.195,.564,1.),district.x);
        float sky=1.-smoothstep(.0,.44,abs(R.y-.12));
        float overhead=(band(abs(R.x)-.431,.019,.012)+.5*band(abs(R.z)-.534,.009,.017))*
          smoothstep(.49,.8,R.y);
        vec3 lightbar=vec3(.91,.957,1.)*overhead;
        env*=.644;
        env+=lightbar*.734+sunset*(.206*sky+1.732*exp(-18.*distanceSun));
        #endif
        if(carbon){
         #ifndef COMPACT
           vec2 weave=(local.xz+local.yy)*69.;
           albedo*=1.-.14*step(.5,fract(weave.x))*step(.5,fract(weave.y));
         #endif
        }
        col=albedo*diff*toner*(paint?.86:windowPane?.52:.94);
        if(paint)col+=env*albedo*(.487+.31*up);
        float wet=district.y;
        clear+=(paint?.061:windowPane?.245:bright?.18:carbon?.037:.004)*(.92+wet);
        if(mode>0.)col+=spill(objectN,ray)*(paint?.58:windowPane?.89:.39);
        col+=vec3(.39,.61,1.)*motion.w*smoothstep(.21,.98,up)*.18;
        #ifndef COMPACT
          #ifndef WHEELS
            if(wet>.01&&(windowPane||paint)&&length(eye)<8.6){
              float water=beads(objectN)*wet*(1.-smoothstep(4.6,8.6,length(eye)));
              col+=water*(vec3(.31,.65,1.)*.14+env*.24);
            }
          #endif
        #endif
        col+=env*(clear+graze*(mode==0.?.055:.36));
        col+=spec*(bright?.79:paint?.42:windowPane?.39:carbon?.053:mode==0.?.012:.073);
        if(mode>0.)col+=graze*vec3(.12,.12,.19);
        if(windowPane)col+=vec3(.018,.012,.084)*up;
        if(carbon)col*=.65;
        #ifndef WHEELS
          float rear=smoothstep(.02,.74,local.z);
          float quarter=smoothstep(.58,.93,abs(local.x));
          float lip=1.-smoothstep(.796,.888,local.y);
          if(paint)col*=1.-.3*smoothstep(1.12,1.28,local.y)*up;
          col+=max(0.,.35-local.y)*rear*vec3(.59,.069,.023)*engine.y;
          col*=1.-rear*(.28+lip*.22)*(1.-smoothstep(.97,1.12,local.y));
          col*=.49+.51*smoothstep(.18,.91,local.y);
          if(paint){
            float ridge=local.y-.706-.022*local.z;
            col+=quarter*vec3(.27,.29,.49)*(1.-smoothstep(.004,.045,abs(ridge)))*.32;
            col*=1.-.38*quarter*smoothstep(-.21,-.019,ridge)*(1.-smoothstep(-.033,.0,ridge));
          }
        #else
          // Integrate fast spokes as an annulus. The carrier and the
          // disc heat remain readable between and behind the moving spokes.
          float ratio=length(hub.yz);
          float barrel=smoothstep(.054,.078,ratio)*(1.-smoothstep(.242,.263,ratio));
          float blur=smoothstep(.023,.257,chassis.w)*barrel;
          float ring=band(ratio-.179,.036,.014);
          float front=step(local.z,-1.);
          float temp=chassis.y*(.72+.28*front);
          float load=clamp(.83-sign(local.x)*chassis.x*6.,.6,1.11);
          float zenith=clamp(.53+hub.y*2.51,.06,1.);
          vec3 alloy=mix(vec3(.026,.019,.04),vec3(.134,.124,.166),zenith);
          alloy+=env*.036+vec3(.16,.18,.23)*band(ratio-.228,.003,.009);
          alloy+=vec3(.072,.083,.101)*band(ratio-.132,.004,.023);
          alloy+=vec3(.049,.091,.11)*band(ratio-.099,.002,.006);
          col=mix(col,alloy,blur*.962)*.81;
          vec3 disc=vec3(1.,.092,.029)*pow(temp,2.)*load;
          float pad=smoothstep(.119,.143,hub.z)*(1.-smoothstep(.057,.071,abs(hub.y-.041)));
          pad*=band(ratio-.174,.048,.009)*(1.-.71*band(ratio-.18,.004,.006));
          col+=disc*ring*(.37+.53*blur)+barrel*pad*vec3(.52,.021,.015);
          col*=.59+.41*smoothstep(.005,.108,local.y);
        #endif
        if(!windowPane&&mode>0.){
          col+=max(0.,.5-local.y)*max(0.,local.z)*drive.y*vec3(.026,.29,.62);
          col+=drive.z*max(0.,local.z-.52)*vec3(.16,.003,.01);
        }
      }
      #ifdef INSPECTION
      if(mode>=5.&&mode<=8.){
        float wait=local.z< -3.? (.39+.28*abs(local.x)) : .08+.26*abs(local.x);
        col*=.046+.954*smoothstep(wait,wait+.27,engine.x);
      }
      #endif
      // A warm bounce from the actual scrape rolls across the nearby
      // panels. Tail taps should not light the front or the whole screen.
      if(flash.w>.001){
        vec3 from=local-flash.xyz;
        from.x*=abs(flash.x)<.001?.41:1.;
        float falloff=max(0.,1.-dot(from,from)*.46);
        float glancing=1.-.41*abs(dot(n,v));
        col+=vec3(1.,.231,.043)*flash.w*falloff*falloff*glancing;
      }
      col+=vec3(1.,.18,.045)*drive.w;
      gl_FragColor=vec4(col,1.-transmission*smoothstep(.04,.44,abs(dot(n,v))));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`,
  })
  mat.forceSinglePass = true
  return mat
}
