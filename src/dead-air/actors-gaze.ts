// The white of the eye is a small convex skin patch. UVs below zero carry
// its local coordinates in units of the iris radius. Relative motion of the
// eye and lid joints shifts the iris *inside* the opening. The iris stays
// round through a blink and does not stick through a closed or lowered lid.
export const gazeVertex = `
  vec2 aim(vec2 coord, mat4 lid, mat4 gaze) {
    if(coord.x>=0.) return coord;
    vec3 travel=((gaze-lid)*vec4(0.,162.4,14.2,1.)).xyz;
    vec3 ex=lid[0].xyz;
    vec3 ey=lid[1].xyz;
    float scale=max(length(ex),.00001);
    vec2 shift=vec2(dot(travel,ex/scale),dot(travel,normalize(ey)))/scale;
    return vec2(coord.x,coord.y*min(1.13,length(ey)/scale)) - clamp(shift*vec2(.79,.68),vec2(-.87,-.57),vec2(.87,.41));
  }
`

export const gazeFragment = `
  float disk(float r,float d,float aa){return 1.-smoothstep(r-aa,r+aa,d);}
  vec3 iris(vec2 uv,vec3 hue) {
    vec2 p=uv+vec2(10.,0.);
    float r=length(p);
    float aa=clamp(.65*fwidth(r),.014,.35);
    vec3 ink=vec3(.008,.003,.022);
    vec3 sclera=mix(vec3(.774,.613,.607),vec3(.271,.21,.32),smoothstep(-.17,.54,p.y));
    sclera*=1.-.33*smoothstep(1.74,2.95,abs(p.x));
    float pool=smoothstep(.04,.64,-p.y);
    float ring=disk(.85,r,aa)-disk(.57,r,aa);
    float brush=.73+.27*cos(26.*atan(p.y,p.x+.0001)+.26*sin(r*18.));
    vec3 color=mix(ink,hue,.37+.47*pool);
    color+=hue*ring*pool*brush*.92;
    color=mix(ink,color,disk(.82,r,aa*.77));
    color=mix(color,ink,disk(.445,r,aa));
    color*=1.-.69*smoothstep(.08,.51,p.y);
    color+=vec3(.59,.59,.79)*disk(.156,length(p-vec2(-.35,.245)),.83*aa);
    color+=vec3(.69,.85,.96)*disk(.11,length(p-vec2(-.377,.271)),.55*aa);
    color+=vec3(.53,.43,.48)*disk(.074,length(p-vec2(.515,-.33)),.78*aa);
    color+=vec3(.4,.26,.27)*disk(.101,length((p-vec2(.049,-.69))*vec2(.43,1.)),aa);
    return mix(sclera,color,disk(1.,r,aa));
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
    if(eyeUV.x<0.)return clamp(mix(lit,base,.65),0.,1.3);
    if(kind<-.6 && kind> -2.5) {
      float plane=smoothstep(-.129,.032,key);
      float side=smoothstep(.75,.91,abs(normal.x));
      vec3 shade=mix(vec3(.36,.21,.31),vec3(.92,.832,.836),plane);
      float man=1.-step(-1.5,kind);
      vec3 tone=base*shade;
      float cloth=smoothstep(.14,.41,facing);
      float shadow=smoothstep(3.,7.,p.z)*(1.-smoothstep(10.,11.4,ax));
      float brow=(1.-smoothstep(1.2,2.4,abs(p.y-14.06-.143*ax)))*smoothstep(.6,2.,ax)*shadow;
      tone*=mix(vec3(1.),vec3(.66,.38,.49),brow);
      float jaw=smoothstep(3.2,6.53,5.-p.y+.039*ax*ax);
      tone*=mix(vec3(1.),vec3(.58,.47,.51),jaw*(.43+.51*man));
      float beard=1.-smoothstep(1.67,4.62,p.y-.098*ax*ax);
      tone*=mix(vec3(1.),vec3(.53,.43,.58),beard*man*.72);
      float surface=smoothstep(.22,.74,plane)*(1.-smoothstep(.68,.91,plane));
      vec3 dry=mix(lit,tone,.412)-.057*surface*base;
      dry*=mix(vec3(.49,.39,.56),vec3(1.),cloth);
      dry+=.042*side*vec3(.5,.4,1.);
      dry*=1.-.21*(1.-smoothstep(.095,.16,facing));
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
