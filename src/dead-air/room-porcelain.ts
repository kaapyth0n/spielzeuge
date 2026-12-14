import * as T from 'three'
import type { Port } from './tide'

// A real rim, foot and undercut handle. Both vessels are white porcelain.
// Nika's blue comes from the cobalt underglaze and reflected window light.
export function teaService(p: Pick<Port, 'radio' | 'berth' | 'keepsakes'>) {
  return !p.radio.vera ? 0 : p.berth ? 3 : p.keepsakes & 16 ? 2 : 1
}
export const sill = { x: -2.91, y: 1.298, z: -5.731 }
const tau = Math.PI * 2
const cobalt = 0x166bb8,
  white = 0xfff4e3,
  brass = 0xe9a64a,
  black = 0x291e32,
  duck = 0x135578
type XYZ = [number, number, number]
type Profile = [number, number][]
// Mixed into one draw even when only one cup is present. The body tags
// distinguish liquid, glaze, lamp and cut clay. No texture download.
function cast(exterior: boolean) {
  const pos: number[] = [],
    norm: number[] = [],
    hue: number[] = [],
    meta: number[] = [],
    indices: number[] = []
  const color = new T.Color()
  let at: XYZ = [0, 0, 0],
    side = 0
  const segments = exterior ? 34 : 88
  function add(g: T.BufferGeometry, x: number, y: number, z: number, tint: number, tag = 0, stage = 0) {
    const first = pos.length / 3,
      p = g.getAttribute('position'),
      n = g.getAttribute('normal')
    color.setHex(tint)
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i) + x + at[0], p.getY(i) + y + at[1], p.getZ(i) + z + at[2])
      norm.push(n.getX(i), n.getY(i), n.getZ(i))
      hue.push(color.r, color.g, color.b)
      meta.push(tag, side, stage)
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) indices.push(first + g.index.getX(i))
    else for (let i = 0; i < p.count; i++) indices.push(first + i)
    g.dispose()
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, tint: number, tag = 0) {
    add(new T.BoxGeometry(w, h, d), x, y, z, tint, tag)
  }
  function profile(points: Profile, tint: number, tag = 0, stage = 0) {
    const g = new T.LatheGeometry(
      points.map(([r, y]) => new T.Vector2(r, y)),
      segments
    )
    if (side === 1 && tag === 1) {
      const p = g.getAttribute('position')
      for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getX(i), p.getZ(i)),
          height = p.getY(i)
        if (height < 0.172) continue
        const chip = (b: number, w: number) => Math.max(0, 1 - Math.abs(a - b) / w)
        const f =
          chip(-0.84, 0.086) +
          chip(-0.48, 0.1) * 0.47 +
          chip(0.15, 0.168) * 0.92 +
          chip(0.42, 0.062) * 0.62 +
          chip(0.59, 0.12) * 0.81 +
          chip(0.98, 0.09) * 0.59
        p.setY(i, height - Math.max(0, Math.min(1, (height - 0.172) / 0.015)) * 0.0072 * f)
      }
      g.computeVertexNormals()
    }
    add(g, 0, 0, 0, tint, tag, stage)
  }
  function rod(pts: XYZ[], r: number, tint: number, tag = 0, stage = 0) {
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
        exterior ? 10 : 24,
        r,
        exterior ? 6 : 10,
        false
      ),
      0,
      0,
      0,
      tint,
      tag,
      stage
    )
  }
  // Extended ledge, nicked brass nosing, two small hand-woven mats.
  box(0, -0.045, 0, 1.63, 0.036, 0.448, black)
  box(0, -0.018, 0, 1.61, 0.034, 0.447, 0x964933, 5)
  box(0, -0.033, 0.225, 1.62, 0.007, 0.004, brass)
  for (const d of [-1, 1]) {
    box(d * 0.56, -0.11, -0.152, 0.033, 0.15, 0.06, 0x4c3b42)
    add(new T.BoxGeometry(0.035, 0.032, 0.35).rotateX(-0.416), d * 0.56, -0.114, -0.01, brass)
    side = d
    at = [0.166 * d, 0, 0.022 * d]
    profile(
      [
        [0, 0.001],
        [0.152, 0.001],
        [0.15, 0.007],
        [0.145, 0.009],
        [0, 0.009],
      ],
      d < 0 ? duck : 0x9e3432,
      6
    )
    profile(
      [
        [0.131, 0.009],
        [0.144, 0.0095],
      ],
      brass
    )
    profile(
      [
        [0, 0.009],
        [0.119, 0.009],
        [0.136, 0.012],
        [0.139, 0.018],
        [0.118, 0.015],
        [0.09, 0.014],
        [0.075, 0.013],
        [0, 0.012],
      ],
      white
    )
    profile(
      [
        [0.125, 0.0166],
        [0.131, 0.0174],
      ],
      d < 0 ? cobalt : brass
    )
    profile(
      [
        [0.059, 0.013],
        [0.069, 0.013],
        [0.07, 0.024],
        [0.079, 0.027],
        [0.088, 0.036],
        [0.094, 0.055],
        [0.098, 0.097],
        [0.101, 0.153],
        [0.104, 0.181],
        [0.104, 0.188],
        [0.101, 0.191],
        [0.096, 0.191],
        [0.094, 0.187],
        [0.091, 0.169],
        [0.086, 0.1],
        [0.078, 0.058],
        [0.071, 0.048],
        [0.061, 0.042],
        [0, 0.041],
      ],
      white,
      1
    )
    profile(
      [
        [0, 0.165],
        [0.086, 0.165],
        [0.091, 0.17],
      ],
      0x612210,
      2,
      d === 1 ? 3 : 0
    )
    const arc: XYZ[] = [
      [d * 0.099, 0.151, 0],
      [d * 0.124, 0.159, 0],
      [d * 0.16, 0.159, 0],
      [d * 0.174, 0.135, 0],
      [d * 0.168, 0.101, 0],
      [d * 0.142, 0.082, 0],
      [d * 0.1, 0.059, 0],
    ]
    rod(arc, 0.0128, white, 7, d === 1 ? 3 : 0)
    for (const [a, b, y] of [
      [0.101, 0.117, 0.152],
      [0.09, 0.106, 0.056],
    ]) {
      const shape = new T.CylinderGeometry(0.015, 0.018, b - a, exterior ? 8 : 16).rotateZ(-d * Math.PI * 0.5)
      add(shape, (d * (a + b)) / 2, y, 0, white, 7)
      if (d > 0) {
        add(new T.CylinderGeometry(0.013, 0.015, 0.0038, 14).rotateZ(-Math.PI * 0.5), b, y, 0, 0xbb7757, 8)
        add(new T.CylinderGeometry(0.0164, 0.0158, 0.003, 14).rotateZ(-Math.PI * 0.5), b - 0.001, y, 0, brass, 0, 3)
      }
    }
    if (d === 1) {
      // The spoon is still missing at the first response. It returns with
      // Vera. Its small arc carries their old three-knock call.
      add(new T.CylinderGeometry(0.004, 0.003, 0.218, 10).rotateZ(-0.336), 0.063, 0.192, -0.027, 0xb6b8bf, 9, 3)
      add(new T.SphereGeometry(0.014, 10, 9).scale(0.62, 2.4, 0.29).rotateZ(-0.336), 0.094, 0.282, -0.027, brass, 9, 3)
      add(new T.SphereGeometry(0.008, 10, 7), 0.099, 0.296, -0.027, 0x78eee3, 9, 3)
    }
    side = 0
    at = [0, 0, 0]
  }
  // Warm practical on a trailing braid with a ribbed frosted shade.
  at = [-0.593, 0, -0.032]
  profile(
    [
      [0, 0.001],
      [0.105, 0.001],
      [0.118, 0.008],
      [0.115, 0.023],
      [0.101, 0.036],
      [0.03, 0.044],
      [0.011, 0.058],
      [0.011, 0.32],
      [0.021, 0.33],
    ],
    black
  )
  profile(
    [
      [0.115, 0.011],
      [0.115, 0.02],
    ],
    brass
  )
  profile(
    [
      [0.063, 0.214],
      [0.077, 0.22],
      [0.078, 0.259],
      [0.061, 0.299],
      [0.02, 0.315],
    ],
    0xffe6a9,
    3
  )
  profile(
    [
      [0.138, 0.231],
      [0.141, 0.249],
      [0.125, 0.304],
      [0.084, 0.351],
      [0.059, 0.381],
      [0.021, 0.384],
    ],
    0xc85131,
    10
  )
  profile(
    [
      [0.138, 0.232],
      [0.144, 0.234],
      [0.141, 0.247],
    ],
    brass,
    3
  )
  profile(
    [
      [0.018, 0.384],
      [0.018, 0.412],
      [0.012, 0.418],
      [0, 0.418],
    ],
    brass
  )
  at = [0.586, 0, -0.041]
  profile(
    [
      [0, 0.002],
      [0.068, 0.002],
      [0.081, 0.023],
      [0.081, 0.092],
      [0.062, 0.116],
      [0.033, 0.141],
      [0.034, 0.169],
      [0.021, 0.169],
    ],
    0x17858c,
    7
  )
  profile(
    [
      [0.032, 0.152],
      [0.036, 0.159],
    ],
    brass
  )
  // A cut flower from Nika's first scene. A second stem after the reunion.
  for (let j = 0; j < 2; j++) {
    const stage = j ? 3 : 0,
      dx = j ? -0.095 : 0.039,
      dy = j ? 0.296 : 0.334
    rod(
      [
        [0, 0.154, 0],
        [dx * 0.33, 0.235, 0],
        [dx, dy, 0],
      ],
      0.0045,
      0x3f8152,
      0,
      stage
    )
    for (const sign of [-1, 1]) {
      const px = dx * 0.35 + 0.025 * sign,
        py = 0.222 + 0.027 * sign
      add(
        new T.SphereGeometry(0.033, 8, 6).scale(0.37, 1, 0.21).rotateZ(-sign * 0.8),
        px,
        py,
        0,
        sign < 0 ? 0x3e8343 : 0x79a74d,
        0,
        stage
      )
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6
      add(
        new T.SphereGeometry(0.027, 8, 7).scale(0.56, 1, 0.4).rotateZ(-a),
        dx + 0.026 * Math.sin(a),
        dy + 0.026 * Math.cos(a),
        0,
        white,
        0,
        stage
      )
    }
    add(new T.SphereGeometry(0.013, 8, 7), dx, dy, 0.001, brass, 0, stage)
  }
  const shape = new T.BufferGeometry()
  for (const [key, data] of Object.entries({ position: pos, normal: norm, albedo: hue, mark: meta }))
    shape.setAttribute(key, new T.Float32BufferAttribute(data, 3))
  shape.setIndex(indices)
  return shape
}
const vertexShader = `
 attribute vec3 albedo,mark;
 varying vec3 vPaint,vN,vP,vInfo,vRay;
 uniform float story, beat;
 void main(){
  vec3 p=position;
  if((mark.y>0.5&&story<.5)||mark.z>story+.1)p=vec3(0.,-.03,0.);
  if(story<.5&&p.x>.37&&p.y>0.)p.x-=.476;
  if(mark.x==9.)p.x+=.014*beat*(p.y-.155)/.12;
  vP=position;vPaint=albedo;vInfo=mark;
  vN=normalize(mat3(modelMatrix)*normal);
  vec4 q=modelMatrix*vec4(p,1.);
  vRay=cameraPosition-q.xyz;
  gl_Position=projectionMatrix*viewMatrix*q;
 }`
const fragmentShader = `
 varying vec3 vPaint,vN,vP,vInfo,vRay;
 uniform float story, power, beat, time;
 float disc(vec2 p,float r){return 1.-smoothstep(r-.006,r+.006,length(p));}
 float bar(float p,float w){return 1.-smoothstep(w-.003,w+.003,abs(p));}
 float stripe(float p){return bar(fract(p)-.5,.09);}
 void main(){
  vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.);
  vec3 V=normalize(vRay);
  vec3 c=vPaint;
  float s=vInfo.y;
  vec3 p=(vP-vec3(s*.166,0.,s*.022))*10.;
  float a=atan(p.x,p.z);
  int mode=int(vInfo.x+.5);
  float occlusion=1.;
  float fres=pow(max(0.,1.-abs(dot(N,V))),3.);
  vec3 lamp=-vP+vec3(-.59,.23,-.032);
  vec3 sun=normalize(vec3(-.73,.67,.43));
  vec3 glow=vec3(1.,.51,.21)*power/(1.+8.5*dot(lamp,lamp));
  float rim=0.;
  float surface=.33;
  if(s!=0.&&mode==0&&p.y<.20)occlusion=.52+.48*smoothstep(.71,1.12,length(p.xz));
  if(mode==1){
    float y=p.y;
    bool inner=length(p.xz)<.945&&y>1.15;
    vec3 blue=vec3(.012,.148,.429);
    vec3 rust=vec3(.54,.083,.045);
    vec3 metal=vec3(.79,.371,.095);
    vec3 tone=s<0.?blue:rust;
    float dip=s<0.?smoothstep(1.626,1.83,y):.08;
    c=mix(c,tone,dip*(.63+.2*power));
    c=mix(c,tone,bar(y-1.6,.022)+bar(y-.44,.043));
    c=mix(c,metal,max(bar(y-1.669,.013),bar(y-.517,.011)));
    if(!inner && y>.55&&y<1.53){
      // A matched pair of seascapes. One sun in the west, one moon in
      // the east. Each swallow flies towards its mate on the other cup.
      vec2 d=vec2(asin(sin(a))*s,y-1.);
      float x=d.x;
      float wave=sin(x*5.)*.044+cos(x*11.)*.031;
      float sea=1.-smoothstep(-.237,-.226,d.y-wave);
      c=mix(c,tone,sea*.91);
      float line=bar(d.y-wave+.31,.014)+bar(d.y+.39-.035*sin(x*8.),.015);
      c=mix(c,metal,line*sea);
      vec2 q=d-vec2(.385,.088);
      float disc0=disc(q,.201);
      if(s>0.)disc0*=1.-disc(q+vec2(.095,-.027),.155);
      c=mix(c,metal,disc0);
      float gull=0.;
      for(int i=0;i<3;i++){
        float f=float(i);
        vec2 r=(d-vec2(-.105-.281*f,.124+.164*sin(f*2.9)-.064*f))*(1.+f*.55);
        float wing=abs(r.x);
        gull+=step(wing,.266)*bar(r.y-1.21*wing+2.56*wing*wing+.17*r.x,.033-.075*wing);
      }
      c=mix(c,blue,clamp(gull,0.,1.));
      c=mix(c,tone,step(.91,abs(x))*.66*step(abs(d.y+.08),.213)*stripe(4.*x+d.y*3.));
    }
    if(inner)occlusion=.171+.63*smoothstep(1.109,1.92,y);
    if(s>0.&&y>1.70){
      float chip=max(bar(a+.84,.069),max(bar(a+.48,.039),max(bar(a-.15,.118),max(bar(a-.42,.039),max(bar(a-.59,.061),bar(a-.98,.043))))));
      c=mix(c,vec3(.395,.153,.062),chip*smoothstep(1.69,1.81,y)*.87);
    }
    rim=1.;surface=.79;
    occlusion*=.46+.54*smoothstep(.2,.63,y);
  }else if(mode==2){
    vec2 d=p.xz;
    float l=length(d), k=length(d-vec2(.389,-.25));
    c=vec3(.133,.026,.008)+vec3(.369,.098,.005)*pow(l,2.);
    c+=vec3(.688,.29,.066)*bar(l-.832,.014)*(.61+.37*sin(11.*a));
    float wave=.021*cos(28.*k-7.*time);
    c+=vec3(.633,.316,.145)*bar(d.y+.37+.22*d.x+wave,.038)*(.5-.42*d.x);
    c+=vec3(.1,.53,.74)*bar(l-.6-.31*beat,.014)*beat;
    c*=1.-.78*step(.882,l);
    surface=.72;
  }else if(mode==3){
    c*=.371+power*1.63;
  }else if(mode==5){
    float r=length(vP.xz-vec2(-.166,-.022));
    if(story>.5)r=min(r,length(vP.xz-vec2(.166,.022)));
    occlusion=.42+.58*smoothstep(.14,.209,r);
    c*=.81+.19*sin(379.*vP.z+2.3*sin(16.*vP.x)+sin(221.*vP.z));
  }else if(mode==6) c*=.71+.25*stripe(72.*vP.x+vP.z*58.);
  else if(mode==7||mode==9){
    rim=1.;
    surface=.91;
  }else if(mode==8&&story>2.9)c=vec3(.7,.369,.084);
  else if(mode==10)c*=.83+.14*cos(29.*atan(vP.z+.032,vP.x+.593));
  float light=dot(N,sun)*.46+.47;
  vec3 fill=vec3(.242,.259,.414)+light*vec3(.454,.359,.371)+max(0.,N.y)*.17;
  vec3 h=normalize(V+sun);
  float spec=pow(max(0.,dot(N,h)),69.)*.71;
  vec3 hi=vec3(.49,.81,1.)*pow(max(0.,dot(N,normalize(V+vec3(.56,.71,-.25)))),92.);
  float clearcoat=bar(dot(N,normalize(vec3(.89,.07,.37)))-.15,.023);
  vec3 color=c*(fill+glow*(.81+1.81*max(0.,dot(N,normalize(lamp)))))*occlusion;
  if(mode==7&&s>.9&&story>2.9){
    // Gold seams catch on the two fracture lines of the glued handle.
    float join=bar(p.x-1.176-.115*sin(39.*p.y),.028);
    c=mix(c,vec3(.86,.43,.09),join);
    color=mix(color,c,join);
  }
  color+=(hi+spec+vec3(.059,.12,.18)*clearcoat*rim)*surface;
  color+=rim*fres*(glow+vec3(.038,.273,.42))*.54;
  if(mode==3)color+=glow*1.66;
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`
export function homeLight(t: number) {
  const u = (t + 12) % 6
  const touch = (a: number) => Math.exp(-((u - a) ** 2) * 73)
  return touch(0.5) + touch(0.89) + touch(1.29)
}
export function porcelain(parent: T.Object3D, outside = false) {
  const clock = { value: 0 },
    story = { value: 0 },
    power = { value: 0 },
    beat = { value: 0 }
  const group = new T.Group()
  group.name = '89.9 / Window seat'
  parent.add(group)
  const kit = new T.Mesh(
    cast(outside),
    new T.ShaderMaterial({
      uniforms: { time: clock, story, power, beat },
      vertexShader,
      fragmentShader,
      side: T.DoubleSide,
    })
  )
  group.add(kit)
  const steam = new T.Mesh(
    new T.PlaneGeometry(1.98, 0.96),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { time: clock, story, power, beat },
      vertexShader: `
    varying vec2 p;
    void main(){p=position.xy+vec2(0.,.39);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,
      fragmentShader: `
    uniform float time,story,power,beat;
    varying vec2 p;
    void main(){
     vec2 d=p-vec2(-.59,.221);
     vec3 col=vec3(1.,.37,.063)*power*(.094*exp(-dot(d,d)*28.)+.47*exp(-dot(d,d)*225.));
     for(int i=0;i<2;i++){
      if(i==1&&story<2.99)break;
      float f=float(i);
      float y=p.y-.175;
      if(y<0.)break;
      float x=p.x+(1.-2.*f)*.166+.036*y;
      float u=sin(21.*y-2.23*time+f*3.31);
      x+=u*(.043*y+.007)+.013*sin(9.*y+2.*time);
      float a=exp(-x*x*1283./(.34+4.9*y));
      x+=.026*cos(13.*y-2.*time+4.3*f);
      float b=exp(-x*x*1461./(.38+3.*y));
      col+=vec3(.781,.869,1.)*(a*(.196+.071*u)+b*.161)*smoothstep(0.,.094,y)*(1.-smoothstep(.136,.486,y));
     }
     gl_FragColor=vec4(col*1.37,1.);
     #include <colorspace_fragment>
    }`,
    })
  )
  steam.position.set(0, 0.39, 0.117)
  group.add(steam)
  return {
    group,
    update(t: number, phase: number, still: boolean) {
      story.value = phase
      clock.value = still ? 0 : t
      beat.value = still ? 0 : homeLight(t)
      power.value = phase ? 0.548 + beat.value * 0.19 : 0.013
    },
  }
}
