// The eye and fabric atlases only use u <= 1. Hair uses the unused
// positive range, so no extra attributes, draw passes or alpha sorting.
// Map each stroke independently. The whole numbers identify its paint
// variation and fibre finish: ordinary sliver, major lock, underside, crop.
export function fibre(seed: number, kind = 0) {
  const x = 2.0625 + 64 * kind + (Math.abs(Math.floor(seed * 71.254)) % 64)
  return (u: number, v: number): [number, number] => [x + 0.875 * u, v]
}

// A tangent reconstructed from screen derivatives flickers visibly as
// the camera crosses the edges of a bent patch. Smooth the centreline
// instead. The integer part of V holds an octahedral 8+8-bit direction.
// Its fraction retains at least 8 bits for the longitudinal coordinate,
// considerably more than the maximum of 28 rows in a lock.
export function packTangents(p: number[], uv: number[], start: number, across: number, down: number) {
  const n = across + 1
  for (let i = 0; i <= down; i++) {
    const lo = start + Math.max(0, i - 1) * n
    const hi = start + Math.min(down, i + 1) * n
    for (let j = 0; j < n; j++) {
      const delta = (c: number) => p[3 * (hi + j) + c] - p[3 * (lo + j) + c]
      const x = delta(0),
        y = delta(1),
        z = delta(2)
      const inv = 1 / (Math.abs(x) + Math.abs(y) + Math.abs(z) || 1)
      const pack = (a: number, b: number) =>
        Math.round(127.5 * (1 + (z < 0 ? (a < 0 ? -1 : 1) * (1 - Math.abs(b) * inv) : a * inv)))
      const k = 2 * (start + i * n + j) + 1
      uv[k] = pack(x, y) + 256 * pack(y, x) + 0.03125 + 0.9375 * uv[k]
    }
  }
}

export const hairVertex = `
  varying vec3 vStrand;
  void brushDirection(inout vec2 uv, mat3 skin) {
    vStrand=vec3(0.);
    if(uv.x<1.5)return;
    float digits=floor(uv.y);
    vec2 d=vec2(mod(digits,256.),floor(digits/256.))/127.5-1.;
    vec3 axis=vec3(d,1.-abs(d.x)-abs(d.y));
    axis.xy-=clamp(-axis.z,0.,1.)*sign(axis.xy);
    vStrand=normalize(skin*axis);
    uv.y=(fract(uv.y)-.03125)/.9375;
  }
`

// Two coloured reflections cross the grain. The broader lobe picks up
// the dye, the broken streak above it reflects the key light.
export const hairLighting = `
varying vec3 vStrand;
vec3 hairSurface(vec3 dye, vec2 uv, vec3 n, vec3 lamp, vec3 eye, vec3 edge, vec3 sun, float occ) {
  vec3 T=vStrand*inversesqrt(max(dot(vStrand,vStrand),.00001));
  float seed=floor(uv.x);
  float u=(fract(uv.x)-.0625)*1.142857;
  float style=floor((seed-2.)/64.);
  float v=uv.y;
  float facing=clamp(dot(eye,n),0.,1.);
  float key=clamp(dot(lamp,n),-1.,1.);
  float light=.71*smoothstep(-.23,.14,key)+.29*smoothstep(-.41,.84,key);
  float val=max(dye.r,max(dye.g,dye.b));
  float width=fwidth(uv.x);
  if(style>2.5) {
    // A shaved scalp scatters at short length scales.
    float top=smoothstep(.04,.53,v);
    vec2 cell=floor(vec2(u*211.+31.*v,v*62.));
    float speck=fract(52.982*fract(dot(cell,vec2(.06711,.00583))));
    float stubble=(speck-.5)*(1.-smoothstep(.002,.012,width));
    float glint=1.-smoothstep(.06,.32,abs(dot(T,normalize(lamp+.946*eye))+.21));
    vec3 outcrop=dye*(.71+.44*light+.43*stubble);
    outcrop+=edge*(.06+.021*top)*(1.-smoothstep(.18,.58,facing));
    outcrop+=sun*(.003+.005*top)*glint*light*(1.-.74*step(3.5,style));
    return outcrop*(1.-.67*occ);
  }

  // Group the fibres with the comb: a few dark grooves defining the
  // stroke, fine warm/cool filaments and irregular gaps in its reflection.
  float flow=sin(seed*4.74+v*5.38+u*2.7);
  float x=u+.068*flow*(.57+u*(1.-u));
  float rake=sin(seed*2.7+x*28.+.47*sin(11.*v+seed));
  float tooth=sin(seed*.714+x*93.+1.92*flow+.58*rake);
  float grain=sin(x*207.+seed*2.35+v*6.+1.27*rake);
  float coarse=1.-smoothstep(.057,.143,width);
  float medium=1.-smoothstep(.016,.052,width);
  float fine=1.-smoothstep(.006,.026,width);
  float groove=coarse*smoothstep(.57,.98,rake);
  float rays=(.095*tooth-.229*smoothstep(.35,1.,tooth))*medium+.124*grain*fine;
  float cut=1.-smoothstep(.02,.16,min(u,1.-u));
  float flank=smoothstep(.05,.35,u)*(1.-smoothstep(.58,.98,u));
  float root=smoothstep(.0,.32,v);
  float silk=.76+.29*flank+.08*root-.307*groove+.109*rake*coarse+rays;
  float shade=.68+.32*root;
  float ink=1.-(.39+.32*coarse)*cut;
  float burn=step(1.5,style);
  float gloss=(.55+.45*step(.5,style))*(1.-.91*burn);
  float trough=1.-.41*smoothstep(.48,.89,u)*smoothstep(.3,.52,v)*coarse;
  float vein=smoothstep(.82,.98,sin(seed*8.46+x*14.6+.6*flow))*coarse;
  vec3 color=dye*mix(vec3(.257,.146,.49),sun*(.92+.19*key),light)*(silk*shade*ink*trough*(1.-.23*vein));
  color+=dye*edge*(.136+.14*max(0.,n.x))*(1.-light);

  // Offset Kajiya-Kay lobes. Interest is concentrated on the crest and
  // follows the light. The falloff widens on subpixel locks.
  float halfT=dot(normalize(lamp+.966*eye),T);
  float bow=halfT+.072*flow+.055*rake*coarse+.041*tooth*medium;
  float soft=1.-smoothstep(.071,.33,abs(bow-.096));
  float hard=1.-smoothstep(.033,.128+.036*(1.-coarse),abs(bow+.14));
  float brush=clamp(.65+.26*tooth*medium+.18*grain*fine-.47*groove,.02,1.);
  float mask=gloss*shade*ink*(.19+.81*flank)*smoothstep(-.25,.36,key)*smoothstep(.05,.54,facing);
  vec3 hue=sqrt(dye+.001);
  color+=mask*(soft*(.107*hue+.253*dye)+hard*brush*(.143*sun+.39*hue));
  float rim=(1.-smoothstep(.12,.47,facing))*(.47+.53*smoothstep(-.41,.41,n.y));
  color+=edge*rim*(.032+.13*gloss+.07*val)*(.81+.16*rake*coarse);
  color+=.045*gloss*edge*max(0.,n.x)*flank;
  color+=hue*sun*gloss*.121*coarse*flank*light*smoothstep(.84,.99,tooth)*root;
  return color*(1.-.69*occ);
}
`
