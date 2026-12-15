import { type BandMesh, art, ink, iron, lit, marine, night, pewter, sides, steel } from './ring-stage-kit'

// The insulators are on the kerb, outside of the walkable lanes. Ground
// traces in the wet deck share their world coordinates during a camera pan.
const first = 6.212,
  pitch = 4.72
export function feeders(k: BandMesh, light: BandMesh) {
  const amber = 0xcb6b30
  for (let i = 0; i < 7; i++) {
    const x = first + i * pitch
    k.at(x, 0, -3.04, 0, () => {
      // Copper riser, three ceramic caps and a recessed terminal.
      k.box(0, 0.012, -0.061, 0.674, 0.158, 0.237, ink, true)
      k.box(0, 0.161, -0.064, 0.486, 0.141, 0.218, iron)
      k.face(0, 0.181, 0.056, 0.422, 0.089, night)
      for (const d of sides) {
        k.box(d * 0.28, 0.037, -0.021, 0.079, 0.254, 0.187, steel)
        k.face(d * 0.277, 0.041, 0.082, 0.053, 0.169, amber)
        k.box(d * 0.279, 0.247, -0.05, 0.113, 0.037, 0.196, pewter)
      }
      for (let j = -1; j <= 1; j++) {
        k.barrel(j * 0.146, 0.273, -0.084, 0.042, 0.114, marine, 6)
        k.barrel(j * 0.146, 0.351, -0.084, 0.057, 0.033, steel, 6)
        k.face(j * 0.146, 0.191, 0.074, 0.115, 0.061, lit(0xffffff, 16 + j))
      }
      k.face(0, 0.025, 0.066, 0.381, 0.122, steel)
      k.face(0, 0.031, 0.078, 0.312, 0.092, night)
      k.face(0, 0.049, 0.089, 0.226, 0.054, lit(0xffffff, 18))
      k.face(0, -0.006, 0.099, 0.071, 0.072, lit(0xffffff, 18))
      if (i < 6) {
        k.bar([0.304, 0.127, -0.064], [pitch - 0.304, 0.127, -0.064], 0.034, iron, 0.034, true)
        k.bar([0.298, 0.072, -0.074], [pitch - 0.298, 0.072, -0.074], 0.018, 0x633340)
        for (let j = 1; j <= 5; j++) k.box((j * pitch) / 6, 0.021, -0.056, 0.052, 0.158, 0.071, night)
      }
    })
    light.face(x, -0.06, -2.871, 1.232, 0.832, art(3, 0xffffff, 19))
  }
}

export const liveWire = `
uniform vec3 current; // lane centre (pixels), ticks since discharge, bait result
// Only light the floor directly under the feet. The warning edges match the
// collision band. Dark slots in each rail fill from both ends as time runs out.
vec3 liveWire(vec3 tar, vec2 p, float sheen, float grit) {
  // The 54 px/m orthographic camera looks down at sin(angle) = .32.
  float y=269.+(54.*.32)*p.y;
  float d=y-current.x;
  float h=abs(d);
  float x=p.x-${first};
  float age=current.y;
  float feed=mod(x+${pitch / 2},${pitch})-${pitch / 2};
  float rise=windowAt(214.,current.x,y,2.);
  float bank=exp(-abs(feed)*6.73);
  float glint=mod(x+${pitch / 4},${pitch / 2})-${pitch / 4};
  vec3 rose=vec3(1.,.04,.293);
  vec3 honey=vec3(1.,.61,.15);
  vec3 pearl=vec3(1.,.934,.758);
  if(alarm>.5) {
    float q=1.-alarm/76.;
    float heat=smoothstep(.39,.974,q);
    vec3 charge=mix(rose,vec3(1.,.224,.036),heat*.71);
    float power=rise*(.047+.161*q)*bank;
    power+=.164*bank*exp(-abs(y-216.)*.056);
    tar+=charge*power*sheen;
    float bed=1.-smoothstep(15.2,16.,h);
    float hatch=smoothstep(.47,.55,fract(x*4.16-h*.044));
    float fill=smoothstep(1.-q-.025,1.-q+.025,abs(glint)/${pitch / 4});
    tar=mix(tar,vec3(.183,.018,.116)+tar*.287+charge*(.137+.19*heat+.09*hatch+.117*fill),.912*bed);
    // A highly contrasted line on both sides of the band stays visible
    // on saturated reflected neon and in a monochrome capture.
    float side=line(h-15.,2.42,.54);
    float bar=line(h-15.,.885,.531);
    tar=mix(tar,vec3(.071,.014,.169),side*.916);
    tar=mix(tar,mix(charge,pearl,fill),bar);
    // Paired exit chevrons, hiding whichever direction reaches a kerb.
    float safe=step(235.,current.x+sign(d)*20.)*step(current.x+sign(d)*20.,328.);
    float u=cycle(x+${pitch / 8},${pitch / 4})*54.;
    float tip=8.59-u*.678;
    float arrow=line(h-tip,1.477,.545)*(1.-smoothstep(8.,9.,u))*safe;
    tar=mix(tar,mix(honey,pearl,heat),arrow*.89);
    // A warning bolt punched into each amber diamond.
    float X=glint*54.;
    float edge=abs(X)+h;
    tar=mix(tar,vec3(.051,.028,.112),1.-smoothstep(12.,13.,edge));
    tar=mix(tar,honey,line(edge-10.71,.847,.563));
    float bolt=1.-smoothstep(1.41,2.27,abs(X+d*.526-sign(d)*1.63));
    tar=mix(tar,pearl,bolt*(1.-smoothstep(5.4,6.9,h)));
  } else if(age<50.) {
    // Impact forks through the water and returns along the feed. Only
    // a successful lure lights the whole circuit turquoise and gold.
    vec3 energy=mix(rose,vec3(.041,.997,.971),current.z);
    vec3 head=mix(vec3(1.,.637,.76),pearl,current.z);
    float pulse=1.-smoothstep(1.,16.,age);
    float decay=1.-smoothstep(5.,50.,age);
    float t=age*step(.5,inertia);
    vec4 noise=texture2D(silk,vec2(p.x*.023+.06,t*.00135+.517));
    float split=(noise.x-.5)*17.+(grit-.5)*3.;
    float path=min(abs(d-split),abs(d*.936+split*.62+(noise.z-.5)*11.)*1.84);
    float k=texture2D(silk,vec2(y*.00052,t*.00179+.31)).r;
    float wire=abs(feed+.172*(k-.5)+.076*(grit-.5))*54.;
    float branch=max(rise*exp(-wire*.469),exp(-path*.41));
    float heat=bank*rise+exp(-h*.075);
    float wash=(.38*pulse+.189*decay)*heat*sheen;
    tar+=energy*(wash+branch*pulse*.728);
    tar=mix(tar,head,pulse*smoothstep(.394,.804,branch));
    float track=line(h-14.,.7,.72)*decay;
    tar+=track*(.138+.421*grit)*mix(energy,honey,current.z);
  }
  return tar;
}`
