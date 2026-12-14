import * as T from 'three'
import { lanterns } from './surge-lanterns'
import { type Point } from './port'
import type { Surge } from './surge-model'
import { colors, canDepart, type Shift } from './surge-sim'
import { mint, perks, tau } from './surge-cast-enamel'
import { flight } from './surge-cast-machines'

const teams = colors.map((v) => new T.Color(v))
const posts = perks.map((v) => new T.Color(v))
const red = new T.Color(0xff174a),
  frost = new T.Color(0x5ee5ff),
  gold = new T.Color(0xffc149)
const clear = new T.Color(0xffffff),
  dark = new T.Color(0x10082d),
  help = new T.Color(mint)
const { min, max, sin, cos } = Math
const fract = (x: number) => x - Math.floor(x)
const size = (x: number) => min(1, max(0, x))

// The object is one indexed quad. Its instance attributes contain either
// the centre and state of a road decal, or two world-space ray endpoints.
// The latter have to be extruded against the active viewport in the shader
// so split-screen and reflected cameras all see the same lights.
function batch(scene: T.Scene, count: number, time: { value: number }, flat: boolean) {
  const geo = new T.InstancedBufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const vec = (name: string) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4)
    a.setUsage(T.DynamicDrawUsage)
    geo.setAttribute(name, a)
    return a
  }
  const a = vec('startAt'),
    b = vec('endAt'),
    lit = vec('energy')
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
    forceSinglePass: true,
    blending: flat ? T.NormalBlending : T.AdditiveBlending,
    uniforms: { time },
    vertexShader: `
    attribute vec4 startAt,endAt,energy;
    varying vec2 uv0;
    varying vec4 pigment,mode;
    void main(){
      pigment=energy;
      mode=endAt;
      uv0=position.xy;
      ${flat ? groundVertex : rayVertex}
      pigment.a*=1.-smoothstep(27.,52.,-eye.z);
      gl_Position=projectionMatrix*eye;
    }`,
    fragmentShader: `
    uniform float time;
    varying vec2 uv0;
    varying vec4 pigment,mode;
    void main(){
      vec3 c=pigment.rgb;
      float intensity=0.;
      ${flat ? groundShader : rayShader}
      gl_FragColor=vec4(c,clamp(intensity*pigment.a,0.,1.));
      #include <colorspace_fragment>
    }`,
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  if (flat) mesh.layers.set(2)
  mesh.renderOrder = flat ? 2 : 5
  scene.add(mesh)
  let index = 0
  function add(
    x: number,
    y: number,
    z: number,
    r: number,
    u: number,
    v: number,
    w: number,
    m: number,
    c: T.Color,
    alpha: number
  ) {
    if (index >= count || alpha <= 0.001) return
    a.setXYZW(index, x, y, z, r)
    b.setXYZW(index, u, v, w, m)
    lit.setXYZW(index, c.r, c.g, c.b, alpha)
    index++
  }
  function submit() {
    mesh.visible = index > 0
    geo.instanceCount = index
    if (index > 0) {
      for (const field of [a, b, lit]) {
        field.clearUpdateRanges()
        field.addUpdateRange(0, index * 4)
        field.needsUpdate = true
      }
    }
    index = 0
  }
  return {
    add,
    submit,
    dispose() {
      mesh.removeFromParent()
      mat.dispose()
      geo.dispose()
    },
  }
}

const groundVertex = `
  // Aspect is applied before rotation so the contact patch follows the feet.
  vec2 spot=position.xy*startAt.w*vec2(1.,endAt.z);
  float ca=cos(endAt.y),sa=sin(endAt.y);
  vec2 at=startAt.xz+mat2(ca,-sa,sa,ca)*spot;
  mode.y=startAt.w;
  vec4 eye=viewMatrix*vec4(at.x,startAt.y,at.y,1.);
`

const groundShader = `
  float r=length(uv0);
  float blur=clamp(fwidth(r)*.75,.0008,.065);
  float type=mode.w;
  float life=mode.x;
  if(r>1.) discard;
  if(type<.5){
    intensity=1.-smoothstep(.17,1.,r);
  }else if(type<1.5){
    // Runner, follower and directional arrows.
    float ring=1.-smoothstep(.035,.035+blur,abs(r-.737));
    float arc=atan(uv0.x,uv0.y)*.15915494;
    float ticks=step(.766,fract(arc*12.));
    float edge=1.-smoothstep(.02,.02+blur,abs(r-.852));
    float wedge=1.-smoothstep(.992,1.012,abs(uv0.x)*1.3+1.97*(1.46-uv0.y));
    intensity=.047*r+.81*ring+.74*ticks*edge+.86*wedge;
  }else if(type<2.5){
    // Distant range bands are segmented. Do not cover the wet pavement.
    float a=atan(uv0.x,uv0.y)*.15915494;
    float track=fract(a*24.+time*.56);
    float dash=smoothstep(.03,.07,track)*(1.-smoothstep(.79,.84,track));
    float ticks=step(.853,fract(a*60.-time*1.95));
    float edge=abs(r-.974);
    float edge2=abs(r-.929);
    float stripe=1.-smoothstep(.008,.009+blur,edge);
    float offset=1.-smoothstep(.011,.013+blur,edge2);
    float quarter=smoothstep(.95,.98,abs(cos(a*12.5664)));
    float halo=smoothstep(.71,.994,r);
    intensity=(.35+.73*dash)*stripe+.67*offset*max(ticks,quarter)+.176*halo;
  }else if(type<3.5){
    // Hostile strike. The outer line is the true damage radius; the inner
    // ring closes to the predicted impact point at the end of the wind-up.
    float a=atan(uv0.x,uv0.y)*.15915494;
    float edge=abs(r-.966);
    float ticking=step(.31,fract(a*12.-time*1.57));
    float clock=abs(r-.923*(1.-life));
    float center=max(.0,1.-min(abs(uv0.x),abs(uv0.y))*93.);
    float bands=step(.58,fract((uv0.x+uv0.y)*9.));
    float rush=smoothstep(.58,.93,life);
    intensity=.081+.159*life+.061*bands+.15*smoothstep(.65,.94,r);
    intensity+=(1.-smoothstep(.023,.026+blur,edge))*(.57+.42*ticking);
    intensity+=.69*(1.-smoothstep(.011,.014+blur,clock));
    intensity+=center*(.24+.56*smoothstep(.64,.86,r))+.117*rush;
    c+=vec3(.44,.19,.037)*(1.-smoothstep(.014,.02+blur,edge));
  }else if(type<4.5){
    float edge=abs(r-.964);
    intensity=(1.-smoothstep(.012,.017+blur,edge))+.47*(1.-smoothstep(.0,.11,edge))+.129*r*r;
    c+=vec3(.36)*(1.-smoothstep(.0,.014+blur,edge));
  }else if(type<5.5){
    float a=fract(atan(uv0.x,uv0.y)*.15915494+.5);
    float edge=1.-smoothstep(.054,.061+blur,abs(r-.847));
    float bar=step(a,life);
    intensity=(.23+.82*bar)*edge;
    c+=vec3(.31)*bar;
  }else{
    intensity=pow(1.-r,2.);
  }
`
const rayVertex = `
  vec4 a=viewMatrix*vec4(startAt.xyz,1.);
  vec4 b=viewMatrix*vec4(endAt.xyz,1.);
  vec4 eye=a;
  if(endAt.w==1.||endAt.w==4.){
    eye.xy+=position.xy*startAt.w;
  }else{
    float f=.5+.5*position.y;
    vec2 delta=b.xy*abs(a.z)-a.xy*abs(b.z);
    vec2 perp=vec2(-delta.y,delta.x)/max(.0001,length(delta));
    eye=mix(a,b,f);
    eye.xy+=perp*position.x*startAt.w;
    mode.x=length(startAt.xyz-endAt.xyz);
  }
  pigment.a*=smoothstep(.23,1.89,-eye.z);
`
const rayShader = `
  float x=abs(uv0.x);
  float y=abs(uv0.y);
  float kind=mode.w;
  if(kind==1.||kind==4.){
    float r=length(uv0);
    intensity=pow(max(0.,1.-r),3.)+.24*max(0.,1.-r*r*14.);
    if(kind==4.){
      float a=pow(max(0.,1.-min(x,y)*16.),2.);
      intensity+=a*pow(1.-min(1.,r),.64);
      c+=vec3(.79)*max(0.,1.-r*5.);
    }
  }else if(kind==0.){
    float strength=1.-smoothstep(.013,.143,x);
    intensity=strength+.34*pow(1.-x,2.);
    c+=vec3(.39)*strength;
  }else if(kind==2.){
    intensity=1.-smoothstep(.0,1.,x+.77*y);
    intensity*=1.-y*y;
    c+=vec3(.23)*intensity;
  }else{
    float train=fract((uv0.y+1.)*mode.x*.58-time*1.72);
    float wave=smoothstep(.03,.54,train)*(1.-smoothstep(.54,.629,train));
    intensity=(.19+.81*wave)*(1.-smoothstep(.06,.68,x));
  }
`

// A transparent shell only exists while a runner is actually protected.
function shields(scene: T.Scene, time: { value: number }) {
  const geo = new T.SphereGeometry(1, 22, 12)
  const power = new T.InstancedBufferAttribute(new Float32Array(12), 4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('aura', power)
  const material = new T.ShaderMaterial({
    uniforms: { time },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
    vertexShader: `
      attribute vec4 aura;
      varying vec3 normalView,point,unit;
      varying vec4 pigment;
      void main(){
        pigment=aura;
        unit=position;
        normalView=normalMatrix*normal;
        vec4 eye=modelViewMatrix*instanceMatrix*vec4(position,1.);
        point=eye.xyz;
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader: `
      uniform float time;
      varying vec3 normalView,point,unit;
      varying vec4 pigment;
      void main(){
        float rim=1.-abs(dot(normalize(normalView),normalize(point)));
        float orbit=fract(unit.y*1.42+.26*unit.z-time*.816);
        float sweep=smoothstep(.91,1.,orbit);
        float thin=step(.97,orbit);
        float glow=.34*pow(rim,2.4)+.034*sweep+.22*thin*rim+.009;
        gl_FragColor=vec4(pigment.rgb,glow*pigment.a);
        #include <colorspace_fragment>
      }`,
  })
  const spheres = new T.InstancedMesh(geo, material, 3)
  spheres.frustumCulled = false
  spheres.instanceMatrix.setUsage(T.DynamicDrawUsage)
  spheres.renderOrder = 4
  scene.add(spheres)
  const matrix = new T.Matrix4()
  function update(sim: Surge) {
    spheres.count = 0
    for (const a of sim.runners)
      if (a.shell && !a.voted && !a.down) {
        const team = teams[a.id]
        const i = spheres.count++
        power.setXYZW(i, team.r, team.g, team.b, size(a.shell * 2.7))
        spheres.setMatrixAt(i, matrix.makeScale(0.864, 1.113, 0.864).setPosition(a.x, 0.983, a.z))
      }
    spheres.visible = spheres.count > 0
    if (spheres.visible) spheres.instanceMatrix.needsUpdate = power.needsUpdate = true
  }
  return {
    update,
    dispose() {
      spheres.removeFromParent()
      spheres.dispose()
      geo.dispose()
      material.dispose()
    },
  }
}

export function signals(scene: T.Scene, low: boolean, reduced: boolean, time: { value: number }) {
  const road = batch(scene, 192, time, true)
  const light = batch(scene, 1072, time, false)
  const bubbles = shields(scene, time)
  const color = new T.Color()
  function disc(p: Point, r: number, c: T.Color, a: number, mode: number, life = 0, yaw = 0, ratio = 1) {
    road.add(p.x, 0.019 + 0.003 * mode, p.z, r, life, yaw, ratio, mode, c, a)
  }
  function shadow(p: Point, r: number, yaw: number, ratio = 0.83, a = 0.95) {
    disc(p, r, dark, a, 0, 0, yaw, ratio)
  }
  function halo(x: number, y: number, z: number, r: number, c: T.Color, a: number, star = false) {
    light.add(x, y, z, r, 0, 0, 0, star ? 4 : 1, c, a)
  }
  // Orbital motes around a powered object or a person in distress.
  function motes(p: Point, y: number, r: number, h: number, n: number, c: T.Color, intensity: number, spin: number) {
    if (low || reduced) n = Math.ceil(n * 0.48)
    if (intensity <= 0.01) return
    for (let i = 0; i < n; i++) {
      const v = fract(i * 0.618 + time.value * 0.72)
      const a = i * 5.19 + time.value * spin
      const d = (0.67 + fract(i * 0.617) * 0.32) * r
      const x = p.x + sin(a) * d,
        z = p.z + cos(a) * d
      const level = y + h * v
      const f = sin(v * Math.PI)
      light.add(
        x,
        level,
        z,
        0.027 + 0.031 * f,
        x - 0.063 * cos(a),
        level + 0.071 + h * 0.061,
        z + 0.062 * sin(a),
        2,
        c,
        intensity * f
      )
    }
  }
  function burst(p: Point, start: number, r: number, h: number, progress: number, c: T.Color) {
    if (progress < 0 || progress >= 1) return
    const n = low || reduced ? 14 : 33
    const v = 1 - (1 - progress) ** 2
    for (let i = 0; i < n; i++) {
      const a = i * 2.39997,
        f = fract(i * 1.683 + 0.47)
      const spread = r * (0.31 + 0.69 * f)
      const y = h * (0.3 + 0.7 * fract(i * 0.7311))
      const x = sin(a) * spread,
        z = cos(a) * spread
      const t = max(0, v - 0.137)
      const top = start + 4 * progress * (1 - progress) * y
      light.add(
        p.x + x * t,
        top + y * (progress - 0.52) * 0.64,
        p.z + z * t,
        0.032 + 0.052 * f,
        p.x + x * v,
        top,
        p.z + z * v,
        2,
        c,
        (1 - progress) * 1.6
      )
    }
  }
  function link(p: Point, q: Point, c: T.Color, a: number, y = 0.139) {
    light.add(p.x, y, p.z, 0.076, q.x, y, q.z, 3, c, a)
  }
  const district = lanterns({ halo, disc, burst, motes, beam: light.add }, low, reduced)
  function update(sim: Surge, t: number, crew: { feet: T.Vector3[]; speed: number }[]) {
    bubbles.update(sim)
    const b = sim.bus
    const ready = canDepart(sim)
    disc(b, 4.8, ready ? help : gold, 0.85, 2)
    if (b.pickup > 0.001) {
      disc(b, 4.8 * b.pickup, help, 0.38 * b.pickup, 6)
      const progress = 1 - size(b.pickup)
      disc(b, 4.8 + 1.31 * progress, help, 0.63 * b.pickup, 4)
      burst(b, 1.14, 4.45, 3.83, progress, gold)
    }
    for (const s of [-1, 1]) {
      const x = b.x + s * cos(b.yaw) * 1.36
      const z = b.z - s * sin(b.yaw) * 1.36
      halo(x, 1.125, z, 1.14, ready ? help : gold, 0.31 + 0.36 * b.pickup)
      halo(x, 2.63, z, 0.984, help, 0.13 + 0.4 * b.pickup)
      const gate = { x, z }
      motes(gate, 0.38, 1.011, 1.96, b.pickup > 0 ? 16 : 6, ready ? help : gold, 0.82 + b.pickup * 1.6, s)
      for (const k of [-1, 1]) {
        const at = (d: number) => [
          b.x + k * sin(b.yaw) * d + s * cos(b.yaw) * 0.57,
          b.z + k * cos(b.yaw) * d - s * sin(b.yaw) * 0.57,
        ]
        const [x0, z0] = at(k > 0 ? 2.846 : 3.433)
        const pulse = 0.59 + 0.38 * sin(9.2 * t + (k === s ? Math.PI : 0))
        halo(x0, 3.316, z0, 0.99, k === s ? gold : help, pulse * 0.61)
      }
    }
    if (b.speed > 1) {
      for (const s of [-1, 1]) {
        // Wheel spray rolls away from the back axle.
        for (let i = 0; i < (low ? 4 : 9); i++) {
          const v = fract(t * 2.92 + i * 0.732)
          const u = s * (1.21 + v * 0.45)
          const depth = -2.184 - v * 2.36
          const x = b.x + sin(b.yaw) * depth + cos(b.yaw) * u
          const z = b.z + cos(b.yaw) * depth - sin(b.yaw) * u
          halo(x, 0.04 + v * (1 - v) * 1.1, z, 0.23 + v * 0.54, frost, 0.193 * (1 - v))
        }
      }
    }
    for (const a of sim.runners) {
      if (a.voted) continue
      const c = teams[a.id]
      shadow(a, 0.697, a.yaw, a.down ? 1.82 : 0.926)
      const person = crew[a.id]
      for (const foot of person.feet) {
        const pressure = 1 - size(foot.y * 2.9)
        shadow(foot, 0.189, a.yaw, 1.64, 0.985 * pressure)
      }
      const ping = (sim as Partial<Shift>).drivers?.[a.id]?.ping ?? 0
      if (ping > 4.4) {
        const span = (6 - ping) / 1.6
        const rise = size(7 * span),
          bright = size((1 - span) * 2.1)
        const height = a.down ? 0.51 : 1.96
        disc(a, 1 + 3.45 * span, c, 0.74 * (1 - span), 4)
        light.add(a.x, height, a.z, 0.391, a.x, height + rise * 6, a.z, 2, c, bright)
        light.add(a.x, height, a.z, 0.069, a.x, height + rise * 6, a.z, 0, c, 0.76 * bright)
        halo(a.x, height + 0.43, a.z, 0.976, c, 0.68 * bright, true)
      }
      if (a.down) {
        disc(a, 3.3, red, 0.87, 2)
        disc(a, 0.967, red, 0.97, 5, a.down / 8)
        halo(a.x, 0.871, a.z, 0.933, red, 0.53)
        motes(a, 0.28, 0.84, 0.83, 11, red, 0.78, 2.12)
        continue
      }
      disc(a, 0.747, c, 0.927, 1, 0, a.yaw)
      if (a.charge) {
        disc(a, 1.181, c, 1, 5, a.charge)
        motes(a, 0.07, 0.831, 1.74, 16, c, 1.13, 5.51)
      }
      if (a.shell) disc(a, 0.938, c, 0.34 * size(a.shell), 6)
      if (a.hurt) burst(a, 0.933, 1.2, 0.73, 1 - a.hurt * 2, red)
      const mate = sim.runners[a.link]
      if (mate && !mate.voted && !mate.down && (a.id < mate.id || mate.link !== a.id)) {
        link(a, mate, frost, 0.82)
      }
      if (a.wave) {
        const progress = size(1 - a.wave / 0.75)
        const r = 0.71 + 9.29 * (1 - (1 - progress) ** 2)
        disc(a, r, c, size((1 - progress) * 3.94), 4)
        disc(a, r * 0.842, clear, size((1 - progress) * 2) * 0.34, 4)
        halo(a.x, 0.47, a.z, 1.732, c, 0.49 * (1 - progress))
        const n = low || reduced ? 10 : 29
        for (let i = 0; i < n; i++) {
          const angle = (i * tau) / n
          const x = a.x + r * sin(angle),
            z = a.z + r * cos(angle)
          const h = 0.71 + 0.67 * fract(i * 0.173)
          light.add(x, 0.03, z, 0.221, x, 0.071 + h * (1 - progress), z, 2, c, 0.66 * (1 - progress))
        }
      }
      const fast = size(a.rush * 6)
      const sprint = size(person.speed * 0.26)
      if (sprint > 0.12 && !reduced) {
        const dx = sin(a.yaw),
          dz = cos(a.yaw)
        const n = low ? 6 : 14
        for (let i = 0; i < n; i++) {
          const f = fract(t * 2.6 + i * 0.6618)
          const s = i % 2 === 0 ? 1 : -1
          const offset = s * (0.11 + f * 0.364 + fast * 0.18)
          const behind = f * (0.91 + fast * 1.96) * Math.sign(a.speed)
          const x = a.x + dz * offset - dx * behind
          const z = a.z - dx * offset - dz * behind
          const lift = f * (1 - f) * (0.93 + fast * 3.97 * fract(i * 0.563))
          const h = 0.045 + lift
          const length = 0.28 + fast * 0.91
          light.add(
            x,
            h,
            z,
            0.064,
            x - dx * length,
            h + 0.08,
            z - dz * length,
            2,
            fast ? c : frost,
            (1 - f) * sprint * (0.53 + fast)
          )
        }
      }
    }
    for (const f of sim.groups) {
      if (f.saved) {
        if (f.boarded > 0.001) {
          // A short signal streams from the last position of each traveller
          // to the coach; the family is already safe in the simulation.
          for (let i = 0; i < f.members.length; i++) {
            const q = f.members[i]
            const k = size((0.9 - f.boarded - i * 0.091) / 0.54)
            if (k <= 0 || k >= 1) continue
            const px = q.x + (b.x - q.x) * k,
              pz = q.z + (b.z - q.z) * k
            const y = 0.86 + sin(k * Math.PI) * (1.33 + i * 0.29)
            const fade = 1 - k
            halo(px, y, pz, 0.537, help, fade, true)
            light.add(px + (q.x - b.x) * 0.274, y - 0.214, pz + (q.z - b.z) * 0.274, 0.109, px, y, pz, 2, gold, fade)
          }
        }
        continue
      }
      const danger = size((f.panic - 0.34) * 1.51)
      color.copy(teams[f.leader] || help).lerp(red, danger)
      const guide = sim.runners[f.leader]
      if (!guide) disc(f, 3, color, 0.59, 2)
      let previous: Point | undefined = guide
      for (const person of f.members) {
        shadow(person, 0.588, person.yaw)
        disc(person, 0.548, color, 0.69, 1, 0, person.yaw)
        if (previous) link(person, previous, color, 0.69, 0.083)
        previous = person
        if (danger > 0.01) {
          motes(person, 1.076, 0.495, 1.017, 8, red, danger, 4.7)
          halo(person.x, 1.564, person.z, 0.986, red, 0.46 * danger)
        }
      }
    }
    for (let i = 0; i < sim.drones.length; i++) {
      const d = sim.drones[i]
      const y = flight(d, i, t)
      shadow(d, 1.35, d.yaw, 0.77, d.stun ? 0.79 : 0.37)
      const eyeX = d.x + 0.49 * sin(d.yaw),
        eyeZ = d.z + 0.49 * cos(d.yaw)
      const eyeY = y - 0.322
      if (d.stun) {
        motes(d, y - 0.66, 1.049, 0.846, 10, frost, 0.88, 2.04)
        halo(eyeX, eyeY, eyeZ, 0.731, frost, 0.37)
        continue
      }
      const danger = d.warn || d.strike
      const cone = max(0, 0.29 + 0.078 * sin(t * 3 + i))
      halo(eyeX, eyeY, eyeZ, danger ? 1.123 : 0.691, red, danger ? 0.906 : 0.61, true)
      if (danger) {
        const target = d.hit
        const progress = d.warn ? 1 - d.warn / (sim.storm ? 0.66 : 0.84) : 1
        const impact = size(d.strike / 0.32)
        const intensity = d.warn ? 1 : impact
        disc(target, 3.2, red, intensity, 3, size(progress))
        light.add(
          eyeX,
          eyeY,
          eyeZ,
          0.089 + 0.066 * progress + impact * 0.286,
          target.x,
          0.09,
          target.z,
          0,
          red,
          intensity
        )
        halo(target.x, 0.16, target.z, 0.93 + impact * 2.7, red, intensity, true)
        motes(target, 0.06, 3.02, 1.031, 13, red, intensity, -2.61)
        if (d.strike) {
          burst(target, 0.039, 3.268, 1.4, 1 - impact, red)
          disc(target, 3.23 * (1 - impact * impact), clear, impact, 4)
          light.add(eyeX, eyeY, eyeZ, 0.071, target.x, 0.09, target.z, 0, clear, impact)
        }
      } else if (!low) {
        const dx = sin(d.yaw),
          dz = cos(d.yaw)
        light.add(eyeX, eyeY, eyeZ, 0.391, d.x + dx * 2.981, 0.06, d.z + dz * 2.981, 2, red, cone * 0.36)
      }
    }
    for (const post of sim.stations) {
      const c = posts[post.id]
      const active = !!post.active
      const available = !post.cooldown
      shadow(post, 1.12, 0, 1)
      if (available) disc(post, 3.3, c, 0.72, 2)
      disc(post, 1.549, c, available || active ? 0.68 : 0.17, 6)
      if (active || available) {
        halo(post.x, 2.51, post.z, 1.014, c, 0.52)
        light.add(post.x, 1.664, post.z, 0.667, post.x, 3.032, post.z, 2, c, 0.368)
        motes(post, 0.47, 0.891, 2.46, active ? 19 : 8, c, 0.81, 2.16)
        if (active) {
          const elapsed = [24, 32, 16][post.id] - post.active
          burst(post, 1.41, 3.47, 1.823, elapsed * 0.9, c)
          const f = fract(elapsed * 0.67)
          disc(post, 1 + 3.341 * f, c, 0.61 * (1 - f), 4)
        }
      }
    }
    district(sim, t)
    road.submit()
    light.submit()
  }
  return {
    update,
    dispose() {
      road.dispose()
      light.dispose()
      bubbles.dispose()
    },
  }
}
