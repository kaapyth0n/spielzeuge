import * as T from 'three'
import { rng } from './engine'
import { release } from './quay-types'
import type { Fragment } from './dredger-relay'

// Shards use the machine's rigid joints. Their trails, water and plasma
// share this one batch, driven by the very same ballistic trajectories.
const { smoothstep, clamp } = T.MathUtils
const { cos, sin, PI } = Math
const TAU = 2 * PI
const count = 1120
const vertexShader = `
  attribute vec3 origin,axis;
  attribute vec4 tone,state;
  varying vec2 uv0;
  varying vec4 ink;
  varying vec3 fx;
  void main(){
    uv0=position.xy; ink=tone; fx=state.xyz;
    int id=int(state.x+.1);
    vec4 P=modelViewMatrix*vec4(origin,1.);
    if(id==1){
      vec3 v=mat3(modelViewMatrix)*axis;
      vec2 n=normalize(vec2(v.y,-v.x)+.0001);
      P.xyz+=v*uv0.y;
      P.xy+=state.w*uv0.x*n;
    }else if(id==2){
      P+=modelViewMatrix*vec4(uv0.x*axis.x,0.,uv0.y*axis.y,0.);
    }else{
      float c=cos(axis.z),s=sin(axis.z);
      P.xy+=mat2(c,s,-s,c)*(uv0*axis.xy);
    }
    gl_Position=projectionMatrix*P;
  }`
const fragmentShader = `
  uniform sampler2D vapour;
  varying vec2 uv0;
  varying vec4 ink;
  varying vec3 fx;
  void main(){
    int id=int(fx.x+.1);
    float t=fx.y;
    float seed=fx.z;
    vec2 p=uv0;
    float r=length(p);
    vec3 col=ink.rgb;
    float power=ink.a;
    float a=0.;
    if(id==0){
      power*=max(0.,1.-r)*exp(-r*r*4.8);
    }else if(id==1){
      float edge=1.-abs(p.x);
      power*=(edge*edge+.24*step(.48,edge))*(1.-abs(p.y)*.71);
    }else if(id==2 || id==6){
      float d=abs(r-.82);
      float froth=texture2D(vapour,p*.11+seed).r;
      power*=(exp(-d*72.)+.44*exp(-d*17.))*mix(.56,1.52,froth);
      if(id==2)power+=.49*ink.a*(1.-smoothstep(.1,.17,d))*smoothstep(.42,.95,froth);
    }else{
      // Hard light/shade bands over drifting curls, with a warm backlit edge.
      vec2 q=vec2(p.x,p.y-.81*t)*.041 + seed;
      float n=texture2D(vapour,q).r*.52+texture2D(vapour,q*2.7).r*.31+texture2D(vapour,q*6.2).r*.17;
      vec2 bend=vec2(texture2D(vapour,q*.89+.41).r,texture2D(vapour,q*.93-.16).r)-.5;
      float shell=length(p+.26*bend)+(n-.5)*.39;
      float coverage=1.-smoothstep(.739,.817,shell);
      float side=clamp(.39*p.x+.61*p.y+n,0.,1.);
      if(id==3) {
        float heat=1.27-shell*.84-t*.77-(n-.5)*.39-.11*p.y;
        vec3 smoke=mix(vec3(.029,.008,.032),vec3(.103,.024,.056),smoothstep(.31,.43,side));
        smoke+=vec3(.42,.057,.006)*smoothstep(.61,.78,shell)*(1.-t);
        col=mix(smoke,vec3(.82,.026,.008),smoothstep(.22,.26,heat));
        col=mix(col,vec3(1.,.207,.014),smoothstep(.34,.38,heat));
        col=mix(col,vec3(1.,.72,.109),smoothstep(.52,.56,heat));
        col=mix(col,vec3(1.,.968,.72),smoothstep(.72,.76,heat));
        a=coverage*.99;
        power*=coverage;
      }else if(id==4){
        col=mix(vec3(.019,.011,.036),vec3(.11,.076,.155),smoothstep(.32,.68,side));
        col+=vec3(.48,.091,.012)*smoothstep(.625,.78,shell)*(1.-t);
        a=coverage;
        power*=coverage;
      }else{
        col=mix(vec3(.01,.287,.52),vec3(.84,.99,1.),smoothstep(.37,.58,n+.26*p.y));
        power*=coverage*(.53+n*.53);
        a=coverage*.67;
      }
    }
    gl_FragColor=vec4(col,a);
    #include <colorspace_fragment>
    gl_FragColor.rgb*=power;
    gl_FragColor.a*=ink.a;
  }`

export function fallout(scene: T.Scene, fragments: Fragment[]) {
  const random = rng(391)
  const data = new Uint8Array(128 * 128)
  for (let i = 0; i < data.length; i++) data[i] = random() * 256
  const vapour = new T.DataTexture(data, 128, 128, T.RedFormat)
  vapour.wrapS = vapour.wrapT = T.RepeatWrapping
  vapour.minFilter = vapour.magFilter = T.LinearFilter
  vapour.needsUpdate = true
  const geometry = new T.InstancedBufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  const array = (name: string, size: number) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(count * size), size).setUsage(T.DynamicDrawUsage)
    geometry.setAttribute(name, a)
    return a
  }
  const origin = array('origin', 3),
    axis = array('axis', 3),
    tone = array('tone', 4),
    state = array('state', 4)
  const material = new T.ShaderMaterial({
    uniforms: { vapour: { value: vapour } },
    vertexShader,
    fragmentShader,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    depthWrite: false,
    transparent: true,
    side: T.DoubleSide,
  })
  material.forceSinglePass = true
  const mesh = new T.Mesh(geometry, material)
  mesh.visible = false
  mesh.name = 'Aurora • breaker surge'
  mesh.frustumCulled = false
  mesh.layers.set(2)
  mesh.renderOrder = 12
  mesh.position.x = -22
  scene.add(mesh)
  const gold = new T.Color(0xff9f39),
    cherry = new T.Color(0xff314c),
    frost = new T.Color(0x54f6ff)
  const white = new T.Color(0xfff6d1),
    sea = new T.Color(0x76bdff)
  const temp = new T.Vector3(),
    from = new T.Vector3(),
    to = new T.Vector3(),
    step = new T.Vector3()
  const speck = Array.from({ length: 223 }, () => ({
    a: random() * TAU,
    b: random(),
    c: random(),
    d: random(),
    e: random(),
  }))
  let total = 0,
    budget = 1
  function item(
    id: number,
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    c: T.Color,
    a: number,
    t = 0,
    seed = 0,
    w = 0
  ) {
    if (total >= count || a <= 0.001) return
    origin.setXYZ(total, x, y, z)
    axis.setXYZ(total, dx, dy, dz)
    tone.setXYZW(total, c.r, c.g, c.b, a)
    state.setXYZW(total++, id, t, seed, w)
  }
  function glow(x: number, y: number, z: number, r: number, c: T.Color, value: number) {
    item(0, x, y, z, r, r, 0, c, value)
  }
  function spark(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    w: number,
    c: T.Color,
    a: number
  ) {
    item(1, x, y, z, dx, dy, dz, c, a, 0, 0, w)
  }
  function detonate(point: T.Vector3, age: number, size: number, index: number) {
    if (age < 0 || age > 1.82) return
    const { x, y, z } = point
    const expand = 1 - Math.exp(-age * 10)
    const heat = 1 - smoothstep(age, 0.03, 0.58)
    const alpha = 1 - smoothstep(age, 0.52, 1.82)
    const r = expand * size
    const n = Math.ceil((7 + size * 2) * budget)
    for (let i = 0; i < n; i++) {
      const { a, b, c, d, e } = speck[index * 13 + i]
      const life = age - b * 0.17
      if (life <= 0) continue
      const clock = clamp(life / (1.31 + 0.52 * c), 0, 1)
      const reach = r * (0.26 + d * 0.61) * (0.91 + 0.42 * life)
      const radius = r * (0.42 + 0.47 * b) * smoothstep(life, 0, 0.108) * (0.82 + clock * 0.82)
      const dx = cos(a) * reach
      const dy = sin(a) * reach + life * (1.71 + size * c * 0.52)
      item(
        4,
        x + dx,
        y + dy,
        z + 0.47 + e,
        radius,
        radius * 0.92,
        clock + e * 5,
        white,
        alpha * 0.67 * (1 - smoothstep(clock, 0.67, 1)),
        clock,
        d
      )
    }
    for (let i = 0; i < n; i++) {
      const { a, b, c, d, e } = speck[index * 11 + i + 14]
      const life = age - b * 0.124
      if (life < 0 || life > 1.21) continue
      const clock = clamp(life / (0.66 + c * 0.55), 0, 1)
      const radius = size * (0.35 + 0.44 * b) * smoothstep(life, 0, 0.153) * (0.8 + clock * 0.73)
      const drift = expand * (0.2 + 0.65 * d) * size
      const dx = cos(a) * drift * (1 + 0.34 * clock)
      const dy = sin(a) * drift * 0.86 + clock * size * 0.48
      item(
        3,
        x + dx,
        y + dy,
        z + 1 + e * 0.72,
        radius,
        radius * (0.83 + c * 0.28),
        clock + a,
        white,
        1 - smoothstep(clock, 0.58, 1),
        clock,
        e
      )
    }
    glow(x, y, z + 1.21, size * 2.63, gold, heat * 0.76)
    glow(x, y, z + 1.52, size * 1.35, white, heat * 1.24)
    item(0, x, y, z + 1.64, size * 5.7, size * 0.179, -0.014, gold, heat * 1.64)
    item(0, x, y, z + 1.72, size * 3.1, size * 0.064, 0.032, white, heat * 2.16)
    const shock = size * (0.94 + age * 5.1)
    item(6, x, y, z + 1, shock, shock * 0.924, 0, white, heat * 0.68)
    for (let j = 0; j < 68 * budget; j++) {
      const { a, b, c, d, e } = speck[(j + index * 14) % speck.length]
      const life = age - 0.13 * b
      if (life < 0 || life > 1.27) continue
      const v = size * (2.34 + 5.6 * c)
      const t = life * (1.31 - 0.38 * life)
      const length = (0.078 + 0.26 * e) * (1 - 0.68 * life)
      const dx = cos(a) * v,
        dy = sin(a) * v + 2.17
      const h = y + dy * t - life * life * 8
      if (h < 0.24) continue
      spark(
        x + dx * t,
        h,
        z + 1.52 + life * d * 3,
        dx * length * 0.14,
        (dy - 16 * life) * length * 0.14,
        0,
        0.022 + 0.048 * d,
        j % 3 ? gold : white,
        1.59 * (1 - smoothstep(life, 0.19 + d * 0.42, 1.24))
      )
    }
  }

  function discharge(a: T.Vector3, b: T.Vector3, clock: number, alpha: number) {
    const hops = 21
    from.copy(a)
    for (let i = 1; i <= hops; i++) {
      const k = i / hops
      const q = sin(k * PI)
      to.lerpVectors(a, b, k)
      to.x += q * (0.21 * sin(k * 69.7 + clock * 35) + 0.14 * sin(k * 31 - clock * 52))
      to.y += q * (0.25 * cos(k * 16 + clock * 15) + 0.09 * sin(k * 34 - clock * 47))
      to.z += q * (0.91 + 0.26 * sin(clock * 7))
      step.subVectors(to, from).multiplyScalar(0.56)
      const x = from.x + step.x,
        y = from.y + step.y,
        z = from.z + step.z
      spark(x, y, z, step.x, step.y, step.z, 0.052, white, alpha * 1.51)
      spark(x, y, z, step.x, step.y, step.z, 0.27, frost, alpha * 0.53)
      from.copy(to)
    }
  }

  function wake(x: number, z: number, dt: number, size: number, seed: number) {
    if (dt < 0 || dt > 1.24) return
    const r = (0.321 + dt * 4.37) * size
    const level = 1 - smoothstep(dt, 0.18, 1.24)
    item(2, x, 0.091, z, r, r, 0, frost, level * 0.89, dt, seed)
    item(2, x, 0.089, z, r * 0.72, r * 0.72, 0, white, level * 0.55, dt, seed + 1)
    for (let i = 0; i < 26 * budget; i++) {
      const { a, b, c, d } = speck[(i + seed * 9) % speck.length]
      const v = size * (0.73 + 1.91 * b)
      const h = dt * ((6.1 + 4 * c) * size - dt * 10.4)
      if (h < 0) continue
      const dx = cos(a) * dt * v,
        dz = sin(a) * dt * v
      const radius = (0.18 + d * 0.51) * size
      if (i % 3 === 0) item(5, x + dx, h * 0.62, z + dz, radius, radius * 1.39, -dx * 0.32, white, level * 0.81, dt, b)
      else
        spark(
          x + dx,
          h,
          z + dz,
          dx * 0.14,
          (1 - dt * 2) * (0.19 + d * 0.56),
          dz * 0.14,
          0.041 + d * 0.076,
          i % 2 ? white : sea,
          level * 0.96
        )
    }
  }
  const originA = new T.Vector3(),
    originB = new T.Vector3(),
    source = new T.Vector3(),
    pulse = new T.Vector3()
  function update(time: number, core: T.Vector3, hand: T.Vector3, low: boolean, reduced: boolean) {
    total = 0
    mesh.visible = time >= 0 && time <= release.clear
    if (!mesh.visible) return
    mesh.layers.set(low ? 2 : 0)
    budget = reduced ? 0.28 : low ? 0.56 : 1
    const strength = reduced ? 0.23 : 1
    const gather = smoothstep(time, 0.18, 0.51) * (1 - smoothstep(time, 1.33, 1.67))
    if (time < 1.6) {
      source.copy(hand)
      source.y += 1.41
      const k = smoothstep(time, 0.29, 1.24)
      pulse.lerpVectors(source, core, k)
      pulse.y += sin(k * PI) * 2.1
      pulse.z += 0.98
      if (!reduced) {
        discharge(source, pulse, time, gather * (1 - k))
        discharge(pulse, core, time, gather * k)
      }
      glow(pulse.x, pulse.y, pulse.z, 2.1, frost, gather * 0.99 * strength)
      glow(core.x, core.y, core.z + 0.87, k * 6.6, cherry, gather * 0.91 * strength)
      item(0, core.x, core.y, core.z + 0.77, 10.36 * k, 0.23, -0.025, cherry, k * gather * strength)
    }
    if (!reduced && time < 0.43) {
      const f = 1 - smoothstep(time, 0, 0.43)
      glow(hand.x, hand.y + 1.49, hand.z + 1.72, 2.08, white, f * 1.04)
      item(0, hand.x, hand.y + 1.49, hand.z + 1.74, 4.93, 0.11, -0.086, frost, f * 1.7)
    }
    originA.set(-3.13, 13.4, 3.54)
    originB.set(3.13, 13.4, 3.54)
    if (!reduced) {
      detonate(originA, time - release.breaker, 1.59, 2)
      detonate(originB, time - release.breaker - 0.116, 1.57, 5)
      detonate(core, time - release.blast, 3.73, 7)
    } else {
      glow(
        core.x,
        core.y,
        core.z + 0.61,
        6.52,
        gold,
        0.46 * smoothstep(time, 1.14, 1.62) * (1 - smoothstep(time, 1.62, 2.52))
      )
    }
    for (const shard of fragments) {
      const { id, at, start, pos, velocity, land, end } = shard
      if (land <= 0 || time < at) continue
      const t = time - at,
        remaining = land - time
      if (remaining > 0) {
        const scale = strength * clamp(remaining * 1.6, 0, 1)
        if (!reduced) {
          for (let k = 0; k < 8 * budget; k++) {
            const fired = t - k * 0.046
            if (fired < 0) continue
            temp.copy(start).addScaledVector(velocity, fired)
            temp.y -= 6.85 * fired * fired
            const r = 0.31 + 0.119 * k
            item(4, temp.x, temp.y, temp.z, r, r, k * 5.79, gold, scale * (0.78 - k * 0.078), k * 0.092, id * 0.147 + k)
          }
        }
        glow(pos.x, pos.y, pos.z + 0.37, 2.05, gold, scale * 0.64)
        if (!reduced && id > 3)
          for (let k = 0; k < 9 * budget; k++) {
            const { a, b, c, d } = speck[id * 11 + k]
            const s = 0.62 + 2.84 * b
            spark(
              pos.x + cos(a) * t * s,
              pos.y + sin(a) * t * s,
              pos.z,
              0.06 * velocity.x,
              0.07 * (velocity.y - 13.7 * t),
              0.04 * velocity.z,
              0.021 + c * 0.041,
              d > 0.5 ? cherry : gold,
              scale
            )
          }
      } else wake(end.x, end.z, -remaining, reduced ? 0.54 : id < 4 ? 1.31 : 0.87, id)
    }
    if (!reduced && time > release.water - 0.17) {
      const k = smoothstep(time, release.water - 0.17, release.service + 0.28)
      const y = k * 18.41
      const alpha = sin(PI * k)
      item(0, core.x, y, core.z + 0.45, 13.78, 0.217, 0, frost, 0.98 * alpha)
      glow(core.x, y, core.z + 0.38, 4.84, frost, 0.56 * alpha)
    }
    geometry.instanceCount = total
    for (const a of [origin, axis, tone, state]) {
      a.clearUpdateRanges()
      a.addUpdateRange(0, total * a.itemSize)
      a.needsUpdate = true
    }
  }
  return {
    update,
    dispose() {
      mesh.removeFromParent()
      geometry.dispose()
      material.dispose()
      vapour.dispose()
    },
  }
}
