// The tear line follows an arc, not a vertical scale. Negative U reserves two
// channels. [-4,0) is attached ink with V = distance from the closed lash,
// below -5 is the eye surface parametrised in units of its own iris radius.
// Pigment A on the eye carries the distance to the *moving* upper eyelid.
// Thus skin, shadow and iris are independent in all three rendering passes.
export const gazeVertex = `
  varying vec4 vSight;
  vec2 aim(inout vec3 point, vec2 coord,float ink,mat4 lid,mat4 gaze) {
    vSight=vec4(0.);
    if(coord.x>=0.) return coord;
    mat3 local=mat3(bindMatrixInverse);
    mat3 basis=local*mat3(lid);
    vec3 ex=basis[0],ey=basis[1];
    float scale=max(length(ex),.00001);
    float open=min(1.2,length(ey)/scale);
    float closed=max(0.,1.-open);
    float t=clamp((abs(position.x)-5.29)*.305,-1.2,1.48);
    float curve=.384*t+.647*t*t-.361;
    bool drawing=coord.x> -5.;
    point+=normalize(ey)*scale*closed*(curve+(drawing?coord.y:0.));
    if(drawing)return vec2(0.);
    vec3 travel=local*((gaze-lid)*vec4(0.,162.4,14.2,1.)).xyz;
    vec2 shift=vec2(dot(travel,ex/scale),dot(travel,normalize(ey)))/scale;
    // The corneal reflection tracks the camera, not the pupil. Keep a little
    // of the painted one even when the head is in full profile.
    mat3 view=mat3(modelViewMatrix)*basis;
    vSight=vec4((ink-.025)/.024,normalize(view[0]).z,normalize(view[1]).z,open);
    vec2 center=clamp(shift*vec2(.965,.723),vec2(-1.043,-.631),vec2(1.043,.487));
    center*=inversesqrt(max(1.,dot(center,center)));
    vec2 plane=vec2(coord.x,coord.y*open+closed*(curve-.62));
    return plane-center;
  }
`

export const gazeFragment = `
  varying vec4 vSight;
  float disk(float r,float d,float aa){return 1.-smoothstep(r-aa,r+aa,d);}
  vec3 iris(vec2 uv,vec3 hue) {
    vec2 p=uv+vec2(10.,0.);
    float r=length(p);
    float aa=clamp(.596*fwidth(r),.014,.46);
    float lid=vSight.x;
    float under=smoothstep(.04,.31,lid)*smoothstep(.038,.54,vSight.w);
    float corner=smoothstep(1.3,2.95,abs(p.x));
    vec3 ink=vec3(.006,.0028,.018);
    vec3 white=mix(vec3(.282,.223,.326),vec3(.81,.727,.742),under);
    white*=mix(vec3(1.),vec3(.67,.47,.54),corner*corner);
    white*=1.-.091*smoothstep(.72,1.02,lid);
    float pool=smoothstep(-.28,.815,-p.y);
    float angle=atan(p.y,p.x+.0001);
    float air=1.-smoothstep(.063,.211,aa);
    float vein=.78+air*(.125*cos(24.*angle+.288*sin(r*15.))+.11*sin(39.*angle+.39*cos(r*8.)));
    float halo=disk(.857,r,aa)-disk(.44,r,aa);
    vec3 lamp=mix(vec3(1.45,.84,.59),vec3(.29,1.01,1.29),smoothstep(-.02,.08,hue.b-hue.r));
    vec3 color=hue*(.18+.41*pool)+.33*ink;
    color+=(hue*1.17+.143*lamp)*halo*pool*vein;
    float c=length(vec2(p.x*1.03,p.y-.06));
    color+=lamp*.139*(disk(.872,c,aa)-disk(.765,c,aa))*(.48+.52*pool);
    color=mix(color,ink*(1.-.27*pool),disk(.435,r,aa));
    color=mix(ink,color,disk(.889,r,aa*.9));
    color*=.39+.61*under;
    // Tilt the reflected light in a separate layer. The main break and
    // its pale companion stay fixed to the cornea as the iris slides.
    vec2 key=vec2(-.315,.17)+vSight.yz*vec2(.237,.12);
    vec2 spot=(p-key)*vec2(.96,1.28);
    float hot=disk(.151,length(spot),aa);
    float pearly=disk(.061,length(p-key-vec2(.274,.093)),aa);
    float point=disk(.099,length(p-vec2(.46,-.485)+.21*key),aa);
    float window=disk(.46,length(spot*vec2(.63,1.73)),aa);
    float wet=disk(.123,length((p-vec2(-.131,-.681))*vec2(.44,1.)),aa);
    float light=smoothstep(.025,.19,lid)*smoothstep(.181,.614,vSight.w);
    color+=light*(vec3(.057,.107,.173)*window+vec3(1.48,1.5,1.57)*hot+vec3(.8,.87,1.06)*pearly);
    color+=light*(lamp*.391*wet+vec3(.74,.678,.681)*point);
    return mix(white,color,disk(1.,r,aa));
  }
`

// Separate the value groups in the original plates. In the port and ring
// the key moves independently, and the carriage also casts real shadows.
// Retain the warm/cool split and the iris colour under each of those lights.
export const illustration = `
  vec3 unvarnish(vec3 lit,vec3 base,vec3 pos,vec3 normal,float facing,float key,float kind,vec2 eyeUV) {
    vec3 p=pos-vec3(0.,148.,1.5);
    float ax=abs(p.x);
    // 0.392 marks the hard lacquer on the fighting rigs, 0.397 the
    // inset lenses. The same reflection rolls over a turning shoulder in
    // both renderers, without requiring an extra material or a light.
    if(kind>.3915 && kind<.3975){
      if(kind>.3965)return mix(lit,base,.68)+base*.41;
      float enamel=smoothstep(.02,.31,max(base.r,max(base.g,base.b)));
      float roll=dot(normal,vec3(-.23,.86,.46));
      float upper=smoothstep(.48,.84,roll);
      float band=1.-smoothstep(.013,.079,abs(roll-.541));
      float thread=1.-smoothstep(.008,.028,abs(roll-.352));
      float edge=1.-smoothstep(.067,.37,facing);
      float shine=smoothstep(.08,.74,key);
      vec3 neon=mix(vec3(.92,.094,.16),vec3(.11,.76,1.),smoothstep(-.4,.51,normal.x));
      vec3 color=lit*(.79+.18*upper+.15*shine);
      float rim=edge*(.24+.19*upper)+.08*thread+.17*band;
      color+=(.66+.34*enamel)*(neon*rim+.14*base*upper);
      color+=vec3(.95,.74,.5)*(.136*band+.049*thread+.17*smoothstep(.86,.95,key));
      return color;
    }
    // Mica on the visor and smoked rose glass on Nika's temple frames.
    // The projected neon tube bends across both lenses as the actor turns.
    // Material IDs are local to the two small glass surfaces.
    if(kind>.4015 && kind<.4035){
      float rose=step(.4025,kind);
      float h=p.y-mix(15.31,24.07,rose);
      float altitude=.5+.153*h;
      float horizon=smoothstep(.04,.21,abs(h-.437+.027*p.x));
      vec3 dusk=mix(vec3(.032,.067,.196),vec3(.129,.008,.046),rose);
      vec3 dawn=mix(vec3(.096,.239,.417),vec3(.633,.039,.068),rose);
      vec3 grad=mix(dawn,dusk,smoothstep(.0,.63,altitude));
      vec3 lamp=mix(vec3(.284,.892,1.091),vec3(1.,.51,.461),rose);
      vec3 edge=mix(vec3(.179,.29,.551),vec3(.492,.026,.13),rose);
      float sweep=normal.x*1.231-.056*h-.039*normal.y;
      float light=smoothstep(.226,.246,sweep)*(1.-smoothstep(.277,.312,sweep));
      float tube=1.-smoothstep(.009,.028,abs(sweep-.359));
      float feature=(1.-smoothstep(.0,.18,abs(sweep+.459)))*.32;
      float upper=smoothstep(-.573,2.77,h);
      float stripe=sin(5.*h+.22*p.x);
      float face=smoothstep(.15,.691,facing);
      vec3 lens=mix(lit,base,.743)*(.59+.197*upper);
      lens+=grad*(.69+.14*key)*(.723+.277*horizon);
      lens+=edge*(.5-.5*face+.019*stripe);
      lens+=lamp*(.128*light+.229*tube+feature)*(.253+.911*upper);
      return lens;
    }

    if(eyeUV.x<0.)return clamp(mix(lit,base,.765),0.,1.3);
    if(kind<-.6 && kind> -2.5) {
      // The big light and dark masses still come from the scene. The
      // forehead, orbital cavity, cheekbone and beard bed are tied to the
      // actor's bind pose, even where an expression turns the small normals.
      float man=1.-step(-1.5,kind);
      float front=smoothstep(.74,7.63,p.z);
      float face=front*(1.-smoothstep(10.,12.11,ax));
      float brow=(1.-smoothstep(1.11,2.411,abs(p.y-14.08-.139*ax)))*smoothstep(.88,2.63,ax)*face;
      float nose=front*(1.-smoothstep(.791,2.048+.428*man,ax))*smoothstep(7.069,8.61,p.y)*(1.-smoothstep(13.71,16.,p.y));
      float lip=front*(1.-smoothstep(3.12,4.82,ax))*(1.-smoothstep(1.039,2.019,abs(p.y-(5.58-.52*man))));
      float roll=1.-step(.008,abs(fract(-kind)-.11));
      float light=mix(key,.297,.571*lip+.26*roll);
      float plane=smoothstep(-.145,.147,light);
      float bend=smoothstep(-.53,.81,light);
      float terminator=.53*plane+.47*bend;
      float side=smoothstep(.521,.924,abs(normal.x));
      vec3 shade=mix(vec3(.413,.237,.416),vec3(.973,.896,.904),terminator);
      float falloff=smoothstep(.064,.643,facing);
      vec3 tone=base*shade;
      vec3 dry=mix(lit,tone,.326+.404*lip+.161*roll);
      dry*=mix(vec3(1.),vec3(.769,.458,.566),brow);
      float jaw=smoothstep(3.6,6.53,5.-p.y+.031*ax*ax);
      dry*=mix(vec3(1.),vec3(.607,.479,.561),jaw*(.51+.446*man));
      float beard=1.-smoothstep(.731,3.54,p.y-.093*ax*ax);
      float patina=1.-smoothstep(.37,1.095,abs(p.y-6.089+.051*ax*ax));
      float lipBase=patina*(1.-smoothstep(3.69,5.19,ax))*front;
      float grain=man*max(beard,lipBase*.731);
      dry*=mix(vec3(1.),vec3(.473,.46,.639),grain*.69);
      dry=mix(dry,dry*vec3(.817,.517,.637),nose*(1.-plane)*.537);
      vec2 uv=vec2(ax,p.y-.113*ax);
      float blush=(1.-smoothstep(.09,1.39,length((uv-vec2(6.76,10.422))*vec2(.237,.531))))*front;
      float cheek=(1.-smoothstep(.036,1.17,length((uv-vec2(6.42,11.02))*vec2(.479,1.627))))*front;
      float gleam=smoothstep(.344,.89,key);
      dry*=mix(vec3(1.),vec3(1.031,.814,.861),blush*(1.-.631*man));
      dry+=vec3(.093,.046,.021)*cheek*(.362+.819*gleam)*(1.-.536*man);
      float chin=face*(1.-smoothstep(.402,2.36,length((p.xy-vec2(-.61,1.471))*vec2(.92,1.463))));
      dry+=vec3(.054,.028,.022)*chin*(.372+.618*gleam)*(1.-.757*man);
      dry*=mix(vec3(.518,.393,.531),vec3(1.),max(falloff,.71*roll));
      vec3 kick=mix(vec3(.848,.063,.174),vec3(.056,.352,.889),smoothstep(-.46,.11,normal.x));
      float rim=side*(1.-smoothstep(.141,.37,facing));
      dry+=kick*(.113*rim+.013*side);
      dry*=1.-.253*(1.-smoothstep(.095,.172,facing));
      return dry;
    }

    if(kind<.07 && kind>=0. && p.y> -3. && p.z>1.) {
       // The strokes use deep ink. Keep a minimum contrast at the outer
       // corners even with lamps at grazing incidence.
       return mix(lit,base,.54);
    }
    if((kind>.8&&kind<.89&&p.y>-.6)||kind>3.16){
      float grazing=1.-smoothstep(.08,.33,facing);
      float spec=smoothstep(.57,.85,key)*smoothstep(.25,.9,abs(normal.x))*(1.-smoothstep(.15,.43,facing));
      vec3 edge=mix(vec3(.952,.077,.296),vec3(.188,.78,.92),smoothstep(-.17,.2,normal.x));
      vec3 paper=mix(lit,base*(.56+.51*smoothstep(-.06,.08,key)),.48);
      return paper+(edge*.24+.21*base)*grazing+.11*spec*edge;
    }
    return lit;
  }
`
