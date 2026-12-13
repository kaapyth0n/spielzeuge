import * as T from 'three'
import {
  Panels,
  enamel,
  part,
  sides,
  tau,
  ink,
  steel,
  daylight,
  activity,
  type Paint,
  type V,
} from './surge-cast-enamel'
import type { Surge } from './surge-model'
import { colors } from './surge-sim'

type Seam = [y: number, halfWidth: number, halfDepth: number, z?: number, x?: number]
const coat: Paint = [0xffffff, 12],
  skin: Paint = [0xffc7a6, 13],
  locks: Paint = [0x502e40, 14]
const soles: Paint = [0x272741, 0],
  trousers = 0x38344e,
  zip = 0xecc2a4
const rainwear = [0xffad31, 0xcd3873, 0x3f79b1, 0x10ac93, 0xe5643e, 0x8271bc, 0xc38860, 0xe8ecba, 0x649599]
const team = colors.map((c) => new T.Color(c))
const waiting = new T.Color(0x71ffe4)

function passenger(profile: number, low: boolean) {
  const g = new Panels()
  const loop = (c: Paint, rows: Seam[], n = low ? 7 : 10) =>
    g.grid(c, n, rows.length - 1, (u, _v, _i, j) => {
      const [y, rx, rz, z = 0, x = 0] = rows[j]
      return [x + rx * Math.sin(u * tau), y, z + rz * Math.cos(u * tau)]
    })
  const sailor = profile === 2,
    hood = !profile
  const head = (c: Paint) => part(c, 7)
  const scarf = sailor ? 0x903d48 : hood ? 0x1b415d : 0xf9bd5c
  const hat = sailor ? 0x22253e : coat
  const hem = sailor ? 0.85 : 0.78
  // Rain cape, weather seal and a reflective safety yoke.
  loop(coat, [
    [hem, 0.16, 0.12],
    [hem, 0.228, 0.16],
    [0.891, 0.2, 0.151],
    [0.944, 0.18, 0.131],
    [1.067, sailor ? 0.202 : 0.176, 0.131],
    [1.22, 0.19, 0.132],
    [1.32, 0.224, 0.141],
    [1.382, 0.207, 0.119],
    [1.423, 0.112, 0.093],
  ])
  loop(ink, [
    [hem, 0.228, 0.164],
    [hem + 0.021, 0.227, 0.162],
  ])
  loop(activity, [
    [1.27, 0.214, 0.142],
    [1.312, 0.226, 0.143],
  ])
  loop(scarf, [
    [1.355, 0.144, 0.123],
    [1.382, 0.179, 0.149],
    [1.459, 0.161, 0.129],
    [1.478, 0.138, 0.101],
    [1.452, 0.092, 0.072],
  ])
  loop(skin, [
    [1.391, 0.074, 0.071],
    [1.55, 0.071, 0.078, 0.011],
  ])
  for (const s of sides) {
    // Welded pockets, reflective pull tabs and a lower storm flap.
    const point = (u: number, y: number, d = 0): V => [s * u, y, 0.163 - u * 0.249 + d]
    g.face(ink, point(0.055, 0.972), point(0.159, 0.91), point(0.159, 0.869), point(0.055, 0.933))
    g.rod(scarf, point(0.051, 0.971, 0.004), point(0.163, 0.912, 0.004), 0.013, 5)
    g.rod(daylight, point(0.074, 0.958, 0.012), point(0.072, 0.915, 0.012), 0.007, 4)
    if (!low) {
      g.rod(ink, [s * 0.113, 1.385, 0.106], [s * 0.078, 1.279, 0.14], 0.007, 4)
      g.rod(scarf, [s * 0.078, 1.279, 0.14], [s * 0.082, 1.234, 0.143], 0.009, 4)
    }
  }
  g.rod(ink, [0, hem, 0.16], [0, 0.932, 0.135], 0.012, 4)
  g.rod(ink, [0, 0.932, 0.135], [0, 1.379, 0.145], 0.012, 4)
  g.rod(daylight, [0, 1.26, 0.151], [0, 1.348, 0.147], 0.008, 4)
  g.lens(ink, 0, 1.14, -0.113, 0.321, 0.424, -0.172, 0.043)
  g.lens(sailor ? 0x64473f : scarf, 0, 1.181, -0.262, 0.305, 0.296, -0.047, 0.031)
  g.box(activity, 0, 1.16, -0.311, 0.28, 0.036, 0.014)
  g.rod(ink, [-0.162, 1.36, -0.192], [0.162, 1.36, -0.192], 0.044, 7, true)
  if (!hood) {
    for (const s of sides) {
      const y = sailor ? 1.31 : 1.393
      g.rod(ink, [s * 0.157, 1.308, -0.203], [s * 0.131, 1.401, 0.037], 0.024)
      g.rod(ink, [s * 0.131, 1.401, 0.037], [s * 0.129, 1.303, 0.118], 0.019)
      g.rod(ink, [s * 0.129, 1.303, 0.118], [s * 0.107, 1.073, 0.115], 0.019)
      g.box(steel, s * 0.12, y - 0.156, 0.129, 0.054, 0.037, 0.023)
      g.box(zip, s * 0.103, 1.136, -0.318, 0.032, 0.31, 0.019)
    }
  }
  for (const s of sides) {
    const l = s === -1 ? 1 : 2
    const leg = (c: Paint) => part(c, l + 2),
      shin = (c: Paint) => part(c, l + 4),
      shoe = (c: Paint) => part(c, l + 8)
    const x = s * 0.112
    loop(leg(trousers), [
      [0.455, 0.072, 0.076, 0, x],
      [0.519, 0.082, 0.084, 0, x],
      [0.612, 0.084, 0.093, 0, x],
      [0.786, 0.097, 0.11, 0, x],
      [0.91, 0.104, 0.115, 0, x],
    ])
    loop(shin(trousers), [
      [0.191, 0.061, 0.071, 0, x],
      [0.283, 0.086, 0.091, 0, x],
      [0.423, 0.077, 0.081, 0, x],
      [0.529, 0.073, 0.076, 0, x],
    ])
    loop(shin(steel), [
      [0.398, 0.076, 0.084, -0.001, x],
      [0.413, 0.078, 0.083, -0.001, x],
    ])
    g.lens(shin(0x28233d), x, 0.455, 0.063, 0.104, 0.108, 0.042, 0.029)
    loop(shin(soles), [
      [0.078, 0.075, 0.074, 0, x],
      [0.18, 0.084, 0.085, 0, x],
      [0.272, 0.089, 0.092, 0, x],
    ])
    loop(shin(scarf), [
      [0.199, 0.086, 0.088, 0, x],
      [0.232, 0.091, 0.092, 0, x],
    ])
    loop(shoe(soles), [
      [0.012, 0.067, 0.135, 0.045, x],
      [0.067, 0.077, 0.142, 0.046, x],
      [0.096, 0.076, 0.133, 0.037, x],
      [0.14, 0.074, 0.09, 0.005, x],
      [0.155, 0, 0, 0, x],
    ])
    loop(shoe(zip), [
      [0.016, 0.068, 0.136, 0.045, x],
      [0.034, 0.073, 0.141, 0.045, x],
    ])
    const arm = (c: Paint) => part(c, l),
      hand = (c: Paint) => part(c, l + 10)
    const u = s * 0.244
    loop(arm(coat), [
      [1.032, 0.073, 0.072, 0, u],
      [1.125, 0.081, 0.086, 0, u],
      [1.172, 0.076, 0.088, -0.005, u],
      [1.21, 0.085, 0.098, -0.018, u],
      [1.319, 0.093, 0.099, 0, u * 0.952],
      [1.378, 0.067, 0.063, 0, u * 0.917],
      [1.394, 0, 0, 0, u * 0.883],
    ])
    loop(arm(activity), [
      [1.183, 0.089, 0.103, -0.012, u],
      [1.218, 0.09, 0.103, -0.011, u],
    ])
    loop(hand(coat), [
      [0.837, 0.067, 0.065, 0, u],
      [0.894, 0.069, 0.073, 0, u],
      [0.939, 0.081, 0.078, 0, u],
      [0.969, 0.074, 0.072, 0, u],
      [1.079, 0.081, 0.087, 0, u],
      [1.114, 0.061, 0.062, 0, u],
      [1.125, 0, 0, 0, u],
    ])
    loop(hand(ink), [
      [0.805, 0.055, 0.062, 0, u],
      [0.862, 0.079, 0.077, 0, u],
    ])
    loop(hand(soles), [
      [0.687, 0.034, 0.039, 0.005, u],
      [0.721, 0.045, 0.059, 0, u],
      [0.798, 0.046, 0.054, 0, u],
      [0.836, 0.037, 0.041, 0, u],
    ])
    g.rod(hand(soles), [u, 0.773, 0.032], [u * 0.913, 0.731, 0.069], 0.021, 5, true)
    if (!low) {
      loop(hand(steel), [
        [0.839, 0.077, 0.075, 0, u],
        [0.849, 0.076, 0.075, 0, u],
      ])
      loop(hand(scarf), [
        [0.866, 0.074, 0.074, 0, u],
        [0.882, 0.078, 0.078, 0, u],
      ])
    }
    if (s === 1 && !hood) {
      g.rod(hand(steel), [u, 0.731, -0.082], [u, 0.731, 0.082], 0.015)
      for (const h of sides) g.rod(hand(ink), [u, 0.742, h * 0.082], [u, 0.633, h * 0.082], 0.015)
      g.lens(hand(ink), u, 0.505, -0.187, 0.166, 0.291, 0.39, 0.033)
      g.box(hand(scarf), u, 0.504, 0, 0.187, 0.219, 0.386)
      for (const h of sides) g.box(hand(zip), u, 0.503, h * 0.112, 0.192, 0.252, 0.031)
    }
  }
  // An illustrated face inside each hood. Fringe and hat belong to the
  // animated head. The hood itself is attached to the rain jacket.
  loop(
    head(skin),
    [
      [1.437, 0.018, 0.036, 0.088],
      [1.469, 0.067, 0.069, 0.052],
      [1.507, 0.102, 0.105, 0.032],
      [1.554, 0.121, 0.121, 0.024],
      [1.62, 0.128, 0.139, 0.009],
      [1.653, 0.124, 0.136, 0.009],
      [1.701, 0.081, 0.094],
      [1.73, 0, 0],
    ],
    12
  )
  loop(
    head(locks),
    [
      [1.395, 0.044, 0.035, -0.086],
      [1.464, 0.122, 0.091, -0.051],
      [1.607, 0.143, 0.126, -0.035],
      [1.682, 0.145, 0.154, 0.014],
      [1.735, 0.112, 0.125, 0.006],
      [1.763, 0, 0, -0.013],
    ],
    12
  )
  for (const s of sides) {
    const eye = (x: number, y: number, d = 0): V => [s * x, y, 0.153 - x * x * 3.97 + d]
    g.face(
      head(daylight),
      eye(0.024, 1.573),
      eye(0.053, 1.592),
      eye(0.088, 1.586),
      eye(0.077, 1.557),
      eye(0.044, 1.553)
    )
    g.rod(head(ink), eye(0.054, 1.584, 0.002), eye(0.054, 1.555, 0.002), 0.016, 6)
    if (!low) {
      g.rod(head(0x397185), eye(0.054, 1.571, 0.012), eye(0.054, 1.555, 0.012), 0.009, 6)
      g.rod(head(daylight), eye(0.05, 1.578, 0.02), eye(0.05, 1.584, 0.02), 0.005, 6)
      g.rod(head(0xb36151), eye(0.066, 1.537, -0.002), eye(0.084, 1.54, -0.003), 0.003, 4)
    }
    g.rod(head(ink), eye(0.022, 1.574, 0.003), eye(0.053, 1.592, 0.004), 0.006, 5)
    g.rod(head(ink), eye(0.053, 1.592, 0.004), eye(0.091, 1.589, 0.005), 0.007, 5)
    g.rod(head(ink), eye(0.032, 1.62, 0.002), eye(0.085, 1.613, 0.002), 0.005, 4)
    g.rod(head(skin), [s * 0.136, 1.532, 0.035], [s * 0.129, 1.582, 0.051], 0.018)
    g.face(
      head(locks),
      [s * 0.139, 1.684, 0.086],
      [s * 0.093, 1.68, 0.145],
      [s * (sailor ? 0.127 : 0.111), sailor ? 1.557 : 1.434, 0.097],
      [s * 0.154, 1.544, 0.047]
    )
  }
  g.rod(head(0x963448), [-0.021, 1.494, 0.136], [0.021, 1.494, 0.136], 0.004, 5)
  g.face(head(skin), [-0.009, 1.532, 0.142], [0.007, 1.539, 0.142], [0.003, 1.522, 0.156])
  g.rod(head(0xad605b), [0.004, 1.521, 0.15], [0.009, 1.524, 0.146], 0.003, 4)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.043
    g.face(
      head(locks),
      [x - 0.032, 1.677, 0.159 - Math.abs(x) * 0.25],
      [x + 0.029, 1.698, 0.165 - Math.abs(x) * 0.25],
      [x + 0.024, 1.625 - ((i + 1) % 3) * 0.017, 0.171 - Math.abs(x) * 0.31]
    )
    if (!low)
      g.face(
        head(0x80547a),
        [x - 0.018, 1.669, 0.165 - Math.abs(x) * 0.25],
        [x + 0.014, 1.68, 0.17 - Math.abs(x) * 0.25],
        [x + 0.021, 1.644, 0.174 - Math.abs(x) * 0.31]
      )
  }
  if (hood) {
    g.grid(coat, 12, 5, (u, v, _i, j) => {
      const r = [0.141, 0.186, 0.193, 0.168, 0.117, 0][j]
      const a = 0.819 + (tau - 1.638) * u
      return [r * Math.sin(a), 1.361 + 0.465 * v, -0.022 + r * Math.cos(a)]
    })
    for (const s of sides) {
      g.face(coat, [0, 1.826, -0.022], [s * 0.148, 1.712, 0.136], [0, 1.725, 0.203])
      g.rod(daylight, [0, 1.725, 0.203], [s * 0.148, 1.712, 0.136], 0.011)
      g.rod(daylight, [s * 0.148, 1.712, 0.136], [s * 0.146, 1.425, 0.112], 0.012)
    }
  } else if (sailor) {
    loop(head(hat), [
      [1.62, 0.142, 0.166],
      [1.697, 0.166, 0.172],
      [1.749, 0.171, 0.156, -0.023],
      [1.758, 0, 0],
    ])
    loop(head(zip), [
      [1.652, 0.158, 0.172],
      [1.663, 0.161, 0.174],
    ])
    g.lens(head(ink), 0, 1.634, 0.103, 0.288, 0.021, 0.131, 0.042)
    g.box(head(zip), 0, 1.702, 0.166, 0.045, 0.051, 0.011)
    for (const s of sides) g.rod(head(locks), [s * 0.004, 1.511, 0.137], [s * 0.042, 1.502, 0.127], 0.009, 5)
    g.rod(head(zip), [-0.124, 1.632, 0.109], [0.124, 1.632, 0.109], 0.01, 5)
  } else {
    loop(head(locks), [
      [1.702, 0.038, 0.057, -0.084],
      [1.78, 0.107, 0.101, -0.129],
      [1.834, 0.077, 0.088, -0.109],
      [1.851, 0, 0, -0.106],
    ])
    loop(head(scarf), [
      [1.722, 0.096, 0.073, -0.097],
      [1.734, 0.098, 0.079, -0.099],
    ])
    for (const s of sides) g.rod(head(daylight), [s * 0.129, 1.546, 0.072], [s * 0.127, 1.477, 0.076], 0.011)
  }
  return g.finish()
}

const skinning = `
  // Both legs use the same phase at opposite points in the stride. Downward
  // travel is measured at both ankles to keep a planted foot on the road.
  vec2 stepAngles(float stepPhase,float run,float panic){
    float lift=max(0.,cos(stepPhase));
    return vec2((.72*sin(stepPhase)-.32)*run-.051-panic*.21,.119+panic*.47+(.21+lift*1.14)*run);
  }
  float foot(vec2 a){return .395*cos(a.x)+.38*cos(a.x+a.y);}
`
const motion = `
  if(cameraPosition.y>0.){
    vec3 axis=hero-cameraPosition;
    vec3 middle=instanceMatrix[3].xyz+vec3(0.,1.24,0.)-cameraPosition;
    float projection=dot(axis,middle)/max(.001,dot(axis,axis));
    float radial=length(middle-axis*projection);
    float covered=(1.-smoothstep(.41,.89,radial))*(1.-smoothstep(.86,1.,projection));
    visibility=smoothstep(.87,2.1,length(middle))*(1.-covered*.88);
  }
  float phase=gait.x,run=gait.y,fear=gait.z,seed=gait.w;
  float t=time+seed;
  float stepSign=mod(id,2.)<.5?1.:-1.;
  float gaitTime=phase+(stepSign>0.?PI:0.);
  float breath=sin(t*3.7);
  float raise=(.5+.5*sin(t*1.37))*(1.-run)*(1.-fear);
  float bend=.041+.17*run+.31*fear+.025*breath;
  float sway=.047*sin(t*.97)+.025*run*sin(phase)+.013*fear*sin(time*28.);
  float height=max(foot(stepAngles(phase,run,fear)),foot(stepAngles(phase+PI,run,fear)));
  float lift=height-.775+.037*run*pow(abs(sin(phase)),4.);
  if(kind==12.){ c=dye*(.94+.034*sin(43.*p.y+11.*p.x)); kind=2.; }
  else if(kind==13.){ c*=.64+.43*fract(seed);kind=2.; }
  else if(kind==14.){ c=mix(c,vec3(.044,.014,.078),fract(.24*seed));kind=1.; }
  else if(kind==11.)c=mix(safety,vec3(1.6,.021,.066),smoothstep(.42,.93,fear)*(.75+.25*sin(14.*t)))*1.48;
  if((id>=3.&&id<=6.)||id==9.||id==10.){
    vec2 a=stepAngles(gaitTime,run,fear);
    if(id>8.){
      mat2 ankle=spin(-(a.x+a.y)*.87);
      p.yz=ankle*(p.yz-vec2(.085,0.))+vec2(.085,0.);
      n.yz=ankle*n.yz;
    }
    if(id>=5.){
      mat2 knee=spin(a.y);
      p.yz=knee*(p.yz-vec2(.465,0.))+vec2(.465,0.);
      n.yz=knee*n.yz;
    }
    mat2 hip=spin(a.x);
    p.yz=hip*(p.yz-vec2(.86,0.))+vec2(.86,0.);
    n.yz=hip*n.yz;
  }else{
    if(id==7.){
      mat2 glance=spin(.245*sin(t*1.36)+.18*run*sin(phase)-.21*fear);
      p.xz=glance*p.xz;n.xz=glance*n.xz;
      mat2 chin=spin(-bend*.73+.047*sin(t*3.83));
      p.yz=chin*(p.yz-vec2(1.441,0.))+vec2(1.441,0.);
      n.yz=chin*n.yz;
    }else if(id!=0.){
      float hail=(stepSign<0.?smoothstep(.17,.85,raise):0.);
      if(id>10.){
        mat2 elbow=spin(-.38-.12*sin(t*2.7+stepSign)-.97*run-.52*fear-1.76*hail);
        p.yz=elbow*(p.yz-vec2(1.066,0.))+vec2(1.066,0.);
        n.yz=elbow*n.yz;
      }
      mat2 arm=spin(.168+.086*sin(t*1.76+stepSign)-.82*run*sin(gaitTime)+.61*run-.36*fear-.53*hail);
      p.yz=arm*(p.yz-vec2(1.33,0.))+vec2(1.33,0.);
      n.yz=arm*n.yz;
      mat2 openHand=spin(stepSign*(.126+.21*run+.16*fear+.61*hail*sin(t*8.4)));
      vec2 shoulder=vec2(stepSign*.23,1.33);
      p.xy=openHand*(p.xy-shoulder)+shoulder;
      n.xy=openHand*n.xy;
    }
    mat2 twist=spin(.17*run*sin(phase)+.036*breath);
    p.xz=twist*p.xz;n.xz=twist*n.xz;
    mat2 waist=spin(bend);
    p.yz=waist*(p.yz-vec2(.86,0.))+vec2(.86,0.);
    n.yz=waist*n.yz;
    p.y+=.013*breath*max(0.,p.y-.86);
    p.x+=sway*max(0.,p.y-.86);
  }
  p.y+=lift;
`

// Up to eighteen travellers with independent gait, outfit and distress state.
// Each of the three silhouettes costs one draw for the whole population.
export function families(scene: T.Scene, low: boolean, time: { value: number }, alarm: T.Vector2, hero: T.Vector3) {
  const mat = enamel(
    time,
    alarm,
    { hero: { value: hero } },
    'uniform vec3 hero; attribute vec4 gait; attribute vec3 dye,safety;' + skinning,
    motion
  )
  mat.defines.TRAVELLER = 1
  const batches = Array.from({ length: 3 }, (_, i) => {
    const geo = passenger(i, low)
    const mesh = new T.InstancedMesh(geo, mat, 9)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const attr = (name: string, size: number) => {
      const a = new T.InstancedBufferAttribute(new Float32Array(size * 9), size).setUsage(T.DynamicDrawUsage)
      geo.setAttribute(name, a)
      return a
    }
    const gait = attr('gait', 4),
      dye = attr('dye', 3),
      safety = attr('safety', 3)
    mesh.count = 0
    mesh.frustumCulled = false
    scene.add(mesh)
    return { mesh, gait, dye, safety }
  })
  const stride = Array.from({ length: 27 }, (_, i) => ({ phase: i * 0.93, run: 0 }))
  const tint = new T.Color()
  const pose = new T.Object3D()
  function update(sim: Surge, dt: number) {
    for (const batch of batches) batch.mesh.count = 0
    for (const group of sim.groups) {
      if (group.saved) continue
      const light = team[group.leader] || waiting
      for (let j = 0; j < group.members.length; j++) {
        const a = group.members[j]
        const id = group.id * 3 + j
        const variant = (group.id + j) % 3
        const { mesh, gait, dye, safety } = batches[variant]
        const i = mesh.count++
        const gaitState = stride[id]
        const speed = group.leader >= 0 ? a.speed : 0
        gaitState.phase = (gaitState.phase + dt * Math.min(19, speed * 3.51)) % tau
        gaitState.run += (Math.min(1, speed * 0.221) - gaitState.run) * (1 - Math.exp(-dt * 13))
        gait.setXYZW(i, gaitState.phase, gaitState.run, group.panic, id * 1.738 + 0.913)
        tint.setHex(rainwear[(group.id * 5 + j * 4) % rainwear.length])
        dye.setXYZ(i, tint.r, tint.g, tint.b)
        safety.setXYZ(i, light.r, light.g, light.b)
        pose.position.set(a.x, 0.006, a.z)
        pose.rotation.y = a.yaw
        const size = (variant === 2 ? 1.025 : 0.943) + 0.057 * Math.sin(id * 4.86)
        pose.scale.set(size * (variant === 2 ? 1.11 : 1), size, size)
        pose.updateMatrix()
        mesh.setMatrixAt(i, pose.matrix)
      }
    }
    for (const { mesh, gait, dye, safety } of batches) {
      mesh.visible = mesh.count > 0
      mesh.instanceMatrix.needsUpdate = gait.needsUpdate = dye.needsUpdate = safety.needsUpdate = true
    }
  }
  return {
    update,
    dispose() {
      for (const { mesh } of batches) {
        mesh.removeFromParent()
        mesh.dispose()
        mesh.geometry.dispose()
      }
      mat.dispose()
    },
  }
}
