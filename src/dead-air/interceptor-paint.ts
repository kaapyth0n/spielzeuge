import { DoubleSide, ShaderMaterial, UniformsLib, UniformsUtils, Vector4, type Vector2 } from 'three'

// One physical body, one pass. Lighting is evaluated per pixel to keep
// highlights moving across the shoulder, roof and wheel as the view rotates.
// The reflected skyline is analytic, so a second scene/cube render isn't
// required for any of the split-screen cameras.
export function coachwork(drive: Vector4, engine: Vector2, low: boolean, windshield = false) {
  const mat = new ShaderMaterial({
    side: DoubleSide,
    lights: true,
    fog: true,
    transparent: windshield,
    defines: low ? { COMPACT: 1 } : {},
    uniforms: {
      ...UniformsUtils.merge([UniformsLib.lights, UniformsLib.fog]),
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
    uniform vec4 drive;
    void main(){
      local=position;
      pigment=enamel;
      vec4 p=vec4(position,1.);
      vec3 n=normal;
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
        n=mat3(instanceMatrix)*n;
      #else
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
    uniform float transmission;
    #if NUM_DIR_LIGHTS > 0
     struct DirectionalLight {vec3 direction;vec3 color;};
     uniform DirectionalLight directionalLights[NUM_DIR_LIGHTS];
    #endif
    #if NUM_HEMI_LIGHTS > 0
     struct HemisphereLight {vec3 direction;vec3 skyColor;vec3 groundColor;};
     uniform HemisphereLight hemisphereLights[NUM_HEMI_LIGHTS];
    #endif
    vec3 mirrored(vec3 ray){
      float y=ray.y;
      float warm=.48-.42*ray.x;
      vec3 sky=mix(vec3(.048,.22,.52),vec3(.69,.09,.26),warm);
      sky=mix(sky,vec3(.12,.06,.37),smoothstep(.05,.81,y));
      sky+=vec3(.96,.41,.19)*(1.-smoothstep(.021,.34,abs(y-.15)));
      float east=ray.x*2.7+ray.z*3.1;
      float phase=east+drive.x*.06;
      // Dark towers cut the luminous sky at the horizon. Narrow fixtures
      // run overhead and paint moving ribbons of light on the windscreen.
      #ifndef COMPACT
        float bin=floor(phase*3.3);
        float h=fract(bin*.45+bin*bin*.031);
        vec3 city=vec3(.021,.012,.057);
        city+=step(.88,fract(phase*16.5))*vec3(.43,.066,.23);
        sky=mix(city,sky,smoothstep(.15*h,.03+.15*h,y));
        float bar=abs(fract(phase*.44+ray.y*.24)-.5);
        sky+=mix(vec3(.89,.069,.29),vec3(.31,.77,1.),smoothstep(-.4,.4,ray.x))*
          smoothstep(.44,.49,bar)*smoothstep(.07,.17,y)*.52;
      #endif
      vec3 pavement=vec3(.017,.011,.061);
      float stripe=abs(y+.16+.036*ray.z);
      pavement+=mix(vec3(.4,.014,.089),vec3(.017,.29,.48),warm)*(1.-smoothstep(.008,.045,stripe));
      return mix(pavement,sky,smoothstep(-.1,.07,y));
    }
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
        vec3 env=mirrored(R);
        if(carbon){
         #ifndef COMPACT
           vec2 weave=(local.xz+local.yy)*69.;
           albedo*=1.-.14*step(.5,fract(weave.x))*step(.5,fract(weave.y));
         #endif
        }
        col=albedo*diff*toner*(paint?.86:windowPane?.52:.94);
        if(paint)col+=env*albedo*(.371+.21*up);
        col+=env*(clear+graze*(mode==0.?.055:.32));
        col+=spec*(bright?.79:paint?.42:windowPane?.39:carbon?.053:mode==0.?.012:.073);
        if(mode>0.)col+=graze*vec3(.12,.12,.19);
        if(windowPane)col+=vec3(.029,.012,.11)*up;
        #ifndef USE_INSTANCING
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
          col*=.78;
        #endif
        if(!windowPane&&mode>0.){
          col+=max(0.,.5-local.y)*max(0.,local.z)*drive.y*vec3(.026,.29,.62);
          col+=drive.z*max(0.,local.z-.52)*vec3(.16,.003,.01);
        }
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
