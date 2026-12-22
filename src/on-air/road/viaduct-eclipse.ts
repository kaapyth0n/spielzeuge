// The sky and its reflection share one horizon. The solar limb closes over
// the storm leg, then opens as the player comes back out of the ocean tube.
export const eclipse = `
varying vec3 ray;
uniform vec3 sun;
uniform vec4 light;
uniform float time;
uniform float flood;
uniform float thunder;
uniform sampler2D hills;
float hash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
 v+=dot(v,v.zxy+31.7);
 return fract((v.x+v.z)*v.y);
}
float noise(vec2 p){
 vec2 a=floor(p),b=fract(p);
 b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),b.x),b.y);
}
float band(float x,float w,float blur){return 1.-smoothstep(w,w+blur,abs(x));}
void main(){
 vec3 d=normalize(ray);
 bool water=d.y<0.;
 float storm=light.x,morn=light.y;
 float waves=0.,ripple=0.;
 if(water){
  vec2 sea=cameraPosition.xz+d.xz*(cameraPosition.y-flood)/max(-d.y,.003);
  waves=noise(sea*vec2(.093,.274)+vec2(.4,.86)*time);
  ripple=noise(sea*vec2(.875,2.1)-vec2(.1,.77)*time);
  float mask=smoothstep(.01,.094,-d.y);
  d.y=-d.y+(.19*waves+.126*ripple-.16)*mask;
  d.x+=(.069*waves+.079*ripple-.074)*mask;
 }
 float az=atan(d.x,-d.z);
 float h=max(.0,d.y);
 vec3 rim=mix(vec3(1.,.276,.216),vec3(1.,.792,.456),morn);
 vec3 middle=mix(vec3(.614,.037,.316),vec3(.995,.385,.418),morn);
 vec3 zenith=mix(vec3(.058,.024,.191),vec3(.334,.28,.753),morn);
 rim=mix(rim,vec3(.041,.312,.477),storm);
 middle=mix(middle,vec3(.008,.113,.309),storm);
 zenith=mix(zenith,vec3(.011,.013,.147),storm);
 vec3 sky=mix(rim,middle,smoothstep(.052,.265,h));
 sky=mix(sky,zenith,smoothstep(.157,.453,h));
 // Stellar rain and auroral folds above the drowned extraction fields.
 vec2 cell=vec2(az*.992,h)*151.;
 float star=hash(floor(cell));
 float point=length(fract(cell)-.5);
 sky+=smoothstep(.096,.386,h)*step(.961,star)*band(point,.011,.13)*.71;
 float fold=sin(az*5.6+time*.316+cos(az*3.1+time*.131));
 float base=.26+.064*fold+.055*sin(az*12.-time*.121);
 float streak=noise(vec2(az*26.+time,5.));
 float curtain=exp(-abs(h-base)*(h<base?96.:6.27))*(.32+.68*streak);
 sky+=mix(vec3(.083,.358,.447),vec3(.096,.976,.687),storm)*curtain*(.19+.71*storm);
 // A penumbra, hot beaded edge and atmosphere of the dark foreground moon.
 vec2 a=(d.xy-sun.xy)/.177;
 float r=length(a);
 float absSun=distance(sun,d);
 float glare=exp(-absSun*5.83);
 sky+=mix(vec3(.958,.38,.073),vec3(.05,.69,.79),storm)*glare;
 if(d.z<-.6) {
  float eclipse=1.-morn;
  float nightfall=storm;
  float sunDisc=band(r,.995,.009);
  vec3 orb=mix(vec3(1.,.134,.159),vec3(1.,1.,.679),smoothstep(-.82,.81,a.y));
  orb=mix(orb,vec3(.643,1.,.891),storm);
  float stripes=fract((a.y+1.)*7.);
  float solid=max(smoothstep(-.32,.37,a.y),smoothstep(.1-.367*a.y,.132-.367*a.y,stripes));
  sky=mix(sky,mix(mix(sky,vec3(.228,.027,.29),.72),orb,solid),sunDisc);
  vec2 b=a+vec2(.143-morn*2.83,.237-morn*1.98);
  float m=length(b);
  float shadow=band(m,.909,.007)*eclipse;
  vec3 planet=mix(vec3(.102,.019,.182),vec3(.341,.058,.246),smoothstep(-.81,.77,b.y));
  planet=mix(planet,vec3(.023,.055,.198),nightfall);
  planet+=.067*noise(b*4.48+.134);
  float outline=exp(-39.*abs(m-.905))*(1.-smoothstep(.72,1.3,r));
  sky=mix(sky,planet,shadow);
  sky+=mix(vec3(1.,.38,.096),vec3(.192,.611,.697),nightfall)*outline*eclipse;
  float polar=atan(a.y,a.x);
  float jets=noise(vec2(polar*28.,time*.13));
  float corona=.26*jets*exp(-abs(r-1.)*7.)+.4*exp(-abs(r-1.)*19.);
  sky+=mix(vec3(.997,.417,.093),vec3(.053,.814,.918),nightfall)*corona*eclipse;
  float halo=band(r-1.177,.002,.006)*.412+band(r-1.202,.001,.004)*.263;
  sky+=vec3(.889,.727,.512)*halo*(.34+.66*eclipse);
  sky+=vec3(1.,.724,.242)*exp(-abs(a.y-.8)*33.)*glare*(1.-nightfall);
 }
 vec2 p=vec2(az*4.91+time*.038,h*38.+.43*fold);
 float rain=noise(p*.81)*.54+noise(p*2.14)*.29+noise(p*5.38)*.17;
 float shroud=smoothstep(.47,.67,rain)*smoothstep(.021,.116,h);
 vec3 dim=mix(vec3(.637,.025,.201),vec3(.138,.013,.239),smoothstep(.515,.72,rain));
 dim=mix(dim,vec3(.677,.437,.693),morn);
 dim=mix(dim,mix(vec3(.137,.349,.517),vec3(.073,.052,.247),smoothstep(.487,.612,rain)),storm);
 sky=mix(sky,dim,shroud*(.838-.74*glare));
 float line=exp(-abs(rain-.557)*21.);
 sky+=vec3(.42,.225,.053)*line*shroud*(1.-storm);
 sky+=thunder*vec3(.52,.933,.992)*shroud*smoothstep(.11,.76,abs(d.x));
 vec4 ridge=texture2D(hills,vec2(.5+az/3.14159265,clamp(h*1.91,.0,1.)));
 vec3 ruins=ridge.rgb*mix(vec3(.85,.76,1.13),vec3(.216,.73,.886),storm)+glare*vec3(.192,.043,.039);
 sky=mix(sky,ruins,ridge.a);
 if(water){
   float mirror=exp(-abs(d.x-sun.x)*13.);
   sky=mix(vec3(.017,.046,.15),sky,.41+.51*waves);
   sky+=mix(vec3(.981,.447,.072),vec3(.032,.896,.992),storm)*mirror*pow(ripple,2.5);
   sky+=vec3(.14,.41,.511)*smoothstep(.73,.97,waves)*smoothstep(.43,.88,ripple);
 }
 gl_FragColor=sRGBTransferEOTF(vec4(sky,1.));
 #include <colorspace_fragment>
}`
