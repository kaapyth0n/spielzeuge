import * as T from 'three'
import type { Air } from './ring-stage-air'
export type Point = [number, number, number]
export type Paint = number | { rgb: number; slot: number; style: number }
export const art = (slot: number, rgb = 0xffffff, style = 0): Paint => ({ rgb, slot, style })
export const lit = (rgb: number, style = 1): Paint => ({ rgb, slot: 0, style })
export const ink = 0x100c27,
  night = 0x1e1537,
  iron = 0x392547,
  steel = 0x634469,
  pewter = 0x987797,
  ivory = 0xe7bfbd,
  marine = 0x28315d
export const red = lit(0xfa3a51),
  pink = lit(0xff2886),
  cyan = lit(0x33f4ff),
  ice = lit(0x76ceff),
  lilac = lit(0xb469ff)
export const gold = lit(0xffb443),
  coral = lit(0xff6d49),
  green = lit(0x45ffb3),
  white = lit(0xfff7ce)
export const sides = [-1, 1] as const
export const turn = 2 * Math.PI
type Band = [number, number, number, number]
const full: Band = [0, 0, 1, 1]

// Each band combines hundreds of pieces into one draw. Most of the
// performance is in the vertex program, including the spectators, the
// train, hanging noren and signal lamps. No moving object owns a timer.
const vertexShader = `
uniform float advance;
uniform float time;
uniform float inertia;
uniform float act;
uniform float scroll;
uniform float cheer;
uniform float alarm;
uniform vec3 current;
uniform vec3 focus;
uniform vec2 turbine;
attribute vec4 dye;
attribute vec4 joint;
varying vec4 tint;
varying vec2 tile;
varying vec3 world;
void main(){
  vec3 p=position;
  tile=uv;
  tint=dye;
  float t=time*inertia;
  vec3 v=p-joint.xyz;
  float code=floor(joint.w);
  float seed=fract(joint.w)*6.2831853;
  float response=.0;
  if((code>=1.&&code<=3.) || code==18. || code==19.){
    // Duck under the siren, then rise for a successful lure. The guests
    // at the counter keep their feet on the stool and flinch at the waist.
    float brace=alarm>.5?smoothstep(29.,71.,76.-alarm):1.-smoothstep(1.,12.,current.y);
    float clap=current.y-3.*sin(joint.x*1.31);
    response=current.z*smoothstep(7.,21.,clap)*(1.-smoothstep(28.,47.,clap));
    float strength=brace*inertia;
    float body=code<4.?smoothstep(.021,.457,v.y):code==19.?1.:smoothstep(.027,.182,v.y);
    if(code==1.){
      float knee=(1.-smoothstep(.0,.218,abs(v.y-.23)))*strength;
      p.x+=sign(v.x)*.042*knee;
      p.z+=.176*knee;
    }
    p.y-=body*.139*strength;
    p.z-=body*.139*strength;
    p.x+=body*strength*(code<4.?.107*sin(joint.x*3.918):.047);
    tint.rgb+=body*(brace*vec3(.073,.011,.017)+response*vec3(.018,.159,.152));
  }
  if(code==1.||code==2.||code==3.){
    // A weight shift, a dip of the shoulders and a raised forearm. The
    // fixed shoulder lets the waving and bouncing motions overlap.
    float pulse=.5+.5*sin(t*(3.28+seed*.349)+seed*14.77);
    float wave=sin(t*1.973+seed*9.137);
    float height=max(.0,v.y);
    float chant=max(max(cheer,focus.z),response)*inertia;
    float phase=t*11.1+seed*3.1-joint.x*.75;
    float reaction=chant*(.112+.089*sin(phase));
    float bob=(.042+.009*act)*pulse*pulse;
    float jump=(fract(phase/6.2831853+.25)-.5)*3.72;
    p.y+=min(height,.66)*bob+chant*.188*max(.0,1.-jump*jump);
    p.x+=height*(wave*.033+reaction*.22*sin(seed*87.));
    p.z+=height*.047*sin(seed*22.+t*1.78);
    if(code>1.){
      float signX=code==2.?-1.:1.;
      float amp=signX*(wave*.541+.238*sin(t*5.79+seed*19.31));
      vec2 wrist=vec2(v.x-signX*.122,v.y-.746);
      float arm=max(.0,v.y-.746);
      p.x+=arm*amp;
      p.y+=reaction*arm;
      // The spectators raise phones and hands together. A delayed wave
      // travels out from the winning corner, independently of the attack.
      float lift=chant*(.6+.4*sin(t*9.1-abs(p.x-focus.x)*1.5+seed));
      p.x+=signX*arm*lift*.48;
      p.y+=lift*arm*.42;
      tint.rgb+=vec3(.62,.85,1.)*lift*smoothstep(1.02,1.31,v.y)*smoothstep(.76,1.,sin(seed*17.81));
      p.y-=(.69*arm*amp+signX*max(wrist.x*signX,.0)*.417)*amp*smoothstep(.71,.91,v.y);
    }
  }else if(code==4.){
    p.z+=max(.0,-v.y)*(.212+.17*sin(t*3.23+p.x*4.391+seed)+.066*cos(t*5.11+p.x*9.97));
    p.x+=max(.0,-v.y)*.083*cos(t*2.841+seed);
  }else if(code==5.){
    // The Warden and the pump share a circuit. The rotor coasts down
    // under inertia after the relay hits the deck.
    float brake=abs(p.x-23.058)<1.12 ? turbine.y/60. : 0.;
    float angle=(t-inertia*(brake-(1.-exp(-brake*3.1))/3.1))*(3.112+seed);
    float a=cos(angle),b=sin(angle);
    p.xy=joint.xy+mat2(a,b,-b,a)*v.xy;
  }else if(code==6.){
    p.x+=mod(t*2.637+24.,31.)-15.5;
  }else if(code==7.){
    p.x+=mod(-t*1.713+18.73,37.)-18.5;
  }else if(code==8.){
    p.x+=v.y*.337*sin(t*.812+seed);
    p.z+=v.y*.113*cos(t*.679+seed);
  }else if(code==9.){
    p.x+=.037*v.y*sin(t*2.37+seed);
    p.y+=.034*sin(t*1.336+seed);
  }else if(code==11.){
    float q=fract(t*.53+seed);
    p.y+=q*.919;
    p.x+=.128*sin(3.12*q+seed)+q*.327;
    tint.rgb*=smoothstep(.0,.27,q)*(1.-smoothstep(.51,1.,q));
  }else if(code==12.){
    p.x+=mod(t*.541+seed*2.331,29.)-14.5;
    p.y+=.067*sin(t*.624+seed);
  }else if(code==13.){
    p.x+=.892*sin(t*.318+seed);
    p.y+=clamp((-v.y-.251)/.631,.0,1.)*(.142+.246*sin(t*.638+seed));
  }else if(code==14.){
    p.y+=cheer*inertia*.012*sin(time*42.13+seed)*max(.0,1.-abs(v.x)*.35);
    p.z+=cheer*inertia*.018*cos(time*36.813+seed)*max(.0,1.-abs(v.x)*.35);
  }else if(code==15.){
    float fall=fract(t*.176+seed*3.614);
    p.y+=3.639*(.5-fall);
    p.x+=sin(fall*5.31+seed*3.97)*.491;
    p.z+=.14*cos(t*4.137+seed);
    p.xy+=vec2(v.y*.183*sin(t*16.131+seed),v.x*.79*cos(t*6.37+seed));
    tint.rgb*=smoothstep(.0,.13,fall)*(1.-smoothstep(.81,1.,fall))*(.673+.291*sin(t*7.31+seed));
  }else if(code==16.){
    p.x+=mod(t*.256+seed,15.)-7.5;
    p.y+=.043*sin(t*.491+seed);
  }else if(code==18.){
    p.y+=.007*sin(t*1.718+seed*3.4);
    p.x+=v.y*.027*sin(t*1.22+seed*8.);
  }else if(code==19.){
    float f=.5+.5*sin(t*(1.421+seed*.119)+seed*31.83);
    p.y+=v.y*.384*f;
    p.x-=v.x*.372*f;
  }
  world=p;
  p.x-=advance*scroll;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fragmentShader = `
uniform float act;
uniform float time;
uniform float roof;
uniform float alarm;
uniform vec3 current;
uniform vec3 focus;
uniform vec2 turbine;
uniform float inertia;
uniform sampler2D sheet;
varying vec4 tint;
varying vec2 tile;
varying vec3 world;
void main(){
  vec4 a=texture2D(sheet,tile);
  float code=floor(tint.a*255.+.5);
  vec3 rgb=a.rgb*tint.rgb;
  if(a.a<.32)discard;
  float t=time*inertia;
  #ifdef GLOW
   rgb*=a.a;
  #endif
  if(code==0.){
    rgb*=mix(vec3(1.,.945,1.),vec3(.984,.914,1.),roof);
    rgb+=vec3(.017,.009,.019);
  }else if(code==1.){
    rgb*=1.039;
  }else if(code==2.){
    rgb*=.811+.286*smoothstep(.161,.89,sin(t*2.39+world.x*4.1+world.y));
  }else if(code==3.){
    rgb*=.513+.527*smoothstep(.286,.787,sin(t*3.807+world.x*.13));
  }else if(code==4.){
    rgb*=.944+.071*sin(t*7.421+world.y*136.);
    rgb+=vec3(.043,.027,.039)*smoothstep(.14,.61,a.r);
  }else if(code==5.){
    rgb*=.652+.394*smoothstep(.36,.791,sin(t*4.633-world.x*9.86));
  }else if(code==6.){
    rgb*=.987+.049*sin(t*.68+world.y*1.94);
    rgb=mix(rgb,rgb*vec3(1.33,.827,.856),min(1.,(act-1.)*.463));
  }else if(code>=7.&&code<=9.){
    rgb*=act>=code-6.?1.:.272;
  }else if(code==10.){
    rgb*=.863+.124*sin(world.x*3.219+time*.94+world.y*3.72);
  }else if(code==11.){
    float h=.511+.488*sin(world.x*19.1+t*2.13+world.z*87.473+cos(t*3.372+world.x*47.072));
    float f=smoothstep(.24,.91,h);
    rgb*=.719+.28*f;
    rgb+=vec3(.208,.066,.148)*f;
  }else if(code==12.){
    float h=sin(world.z*91.+world.x*3.26+t*3.16+.962*sin(world.x*21.53+t*3.141));
    rgb*=.287+.693*smoothstep(-.09,.877,h);
  }else if(code==14.){
    if(alarm>.5){
      float heat=smoothstep(0.,72.,76.-alarm);
      rgb=mix(vec3(.59,.031,.12),vec3(1.,.345,.141),heat);
    }else rgb*=vec3(.417,.695,.991);
  }else if(code>=15.&&code<=19.){
    float q=clamp(1.-alarm/76.,.0,1.);
    // Charge the three lamps in sequence, then the terminal and halo.
    float on=alarm>.5?smoothstep(-.12,.0,q-min(3.,code-15.)*.313):.0;
    float flow=1.-smoothstep(1.,42.,current.y);
    vec3 hot=mix(vec3(1.,.036,.217),vec3(1.,.811,.179),q);
    vec3 after=mix(vec3(1.,.165,.32),vec3(.163,1.,.916),current.z);
    float scale=code==19.?.661:1.;
    vec3 cool=code==19.?vec3(.017,.021,.04):vec3(.267,.197,.283);
    rgb*=scale*(mix(cool,hot,on)*(1.-flow)+flow*after);
  }else if(code==13.){
    rgb*=.439+.428*smoothstep(.66,.698,sin(t*13.753+world.x*31.415));
  }
  // The kerb remains live even when the Warden's rotor coasts to a stop.
  if(code<15. && world.x>20.2 && world.x<27.2){
    float circuit=smoothstep(.04,.28,rgb.b-rgb.r);
    float off=smoothstep(0.,18.,turbine.y);
    rgb=mix(rgb,vec3(.935,.17,.13)*rgb.b,circuit*turbine.x);
    rgb*=1.-off*(.45+.32*circuit);
  }
  rgb*=mix(vec3(1.),vec3(.58,.68,.85),focus.z);
  gl_FragColor=sRGBTransferEOTF(vec4(rgb,1.));
  #include <colorspace_fragment>
}`

// Clip the long quay to the current camera without recreating the GPU
// buffers. Each one-metre column keeps the full extents of its quads. The
// extra margin covers the travelling crane and the crowd's widest swing.
function quayWindow(mesh: T.BufferGeometry, positions: number[], indices: number[], air: Air) {
  type Column = { left: number; right: number; faces: number[] }
  const bins = new Map<number, Column>()
  for (let i = 0; i < indices.length; i += 6) {
    const j = indices[i] * 3
    const a = positions[j],
      b = positions[j + 3],
      c = positions[j + 6],
      d = positions[j + 9]
    const l = Math.min(a, b, c, d),
      r = Math.max(a, b, c, d),
      x = Math.floor((l + r) * 0.5)
    let column = bins.get(x)
    if (!column) {
      column = { left: l, right: r, faces: [] }
      bins.set(x, column)
    }
    column.left = Math.min(l, column.left)
    column.right = Math.max(r, column.right)
    for (let n = i; n < i + 6; n++) column.faces.push(indices[n])
  }
  const pages = Array.from(bins.keys())
    .sort((a, b) => a - b)
    .map((i) => bins.get(i)!)
  mesh.setIndex(pages.flatMap((p) => p.faces))
  let end = 0
  const extent = pages.map((p) => {
    const start = end
    end += p.faces.length
    return { start, end, left: p.left, right: p.right }
  })
  const reach = 320 / 54 + 1
  return () => {
    let left = end,
      right = 0
    const x = air.uniforms.advance.value
    for (const p of extent)
      if (p.right >= x - reach && p.left <= x + reach) {
        left = Math.min(p.start, left)
        right = Math.max(p.end, right)
      }
    mesh.setDrawRange(left, Math.max(0, right - left))
  }
}

type Level = [y: number, rx: number, rz?: number, x?: number, z?: number]
export class BandMesh {
  private position: number[] = []
  private uv: number[] = []
  private dye: number[] = []
  private joint: number[] = []
  private order: number[] = []
  private frame = new T.Matrix4()
  private point = new T.Vector3()
  private motion: Band = [0, 0, 0, 0]
  private intensity = 1
  readonly low: boolean
  constructor(low: boolean) {
    this.low = low
  }
  at(x: number, y: number, z: number, yaw: number, draw: () => void, size = 1, rx = 0, rz = 0) {
    const old = this.frame
    const basis = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, yaw, rz, 'YXZ'))
    basis.scale(this.point.setScalar(size)).setPosition(x, y, z)
    this.frame = new T.Matrix4().multiplyMatrices(old, basis)
    draw()
    this.frame = old
  }
  gain(amount: number, draw: () => void) {
    const prev = this.intensity
    this.intensity *= amount
    draw()
    this.intensity = prev
  }
  local(a: Point): Point {
    this.point.set(...a).applyMatrix4(this.frame)
    return [this.point.x, this.point.y, this.point.z]
  }
  move(mode: number, seed: number, draw: () => void, center: Point = [0, 0, 0]) {
    const prev = this.motion
    this.motion = [...this.local(center), mode + Math.abs(seed % 1) * 0.998]
    draw()
    this.motion = prev
  }
  quad(a: Point, b: Point, c: Point, d: Point, p: Paint, gain = 1, area: Band = full) {
    const flat = typeof p === 'number'
    const rgb = flat ? p : p.rgb,
      slot = flat ? 0 : p.slot,
      kind = flat ? 0 : p.style
    const amount = this.intensity * gain
    const r = Math.min(255, ((rgb >> 16) & 255) * amount),
      g = Math.min(255, ((rgb >> 8) & 255) * amount),
      blue = Math.min(255, (rgb & 255) * amount)
    const v = this.position.length / 3
    for (const point of [a, b, c, d]) {
      const q = this.point.set(...point).applyMatrix4(this.frame)
      this.position.push(q.x, q.y, q.z)
      this.joint.push(...this.motion)
      this.dye.push(r, g, blue, kind)
    }
    const edge = 147,
      span = 16383 - edge * 2
    const u = (slot % 4) * 16384 + edge,
      t = (3 - (slot >> 2)) * 16384 + edge
    const u0 = u + area[0] * span,
      v0 = t + area[1] * span,
      u1 = u + area[2] * span,
      v1 = t + area[3] * span
    this.uv.push(u0, v0, u1, v0, u1, v1, u0, v1)
    this.order.push(v, v + 1, v + 2, v, v + 2, v + 3)
  }
  face(x: number, y: number, z: number, w: number, h: number, p: Paint, gain = 1, area: Band = full) {
    const a = x - w * 0.5,
      b = x + w * 0.5
    this.quad([a, y, z], [b, y, z], [b, y + h, z], [a, y + h, z], p, gain, area)
  }
  side(x: number, y: number, z: number, d: number, h: number, p: Paint, gain = 1) {
    const a = z + d * 0.5,
      b = z - d * 0.5
    this.quad([x, y, a], [x, y, b], [x, y + h, b], [x, y + h, a], p, gain)
  }
  top(x: number, y: number, z: number, w: number, d: number, p: Paint, gain = 1) {
    const a = x - w * 0.5,
      b = x + w * 0.5,
      q = z + d * 0.5,
      r = z - d * 0.5
    this.quad([a, y, q], [b, y, q], [b, y, r], [a, y, r], p, gain)
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, p: Paint, corners = false) {
    this.face(x, y, z + d * 0.5, w, h, p)
    this.top(x, y + h, z, w, d, p, 1.27)
    if (corners) {
      this.side(x + w * 0.5, y, z, d, h, p, 0.773)
      this.side(x - w * 0.5, y, z, -d, h, p, 0.859)
    }
  }
  // Tubular rails, clothes and heads use the same tapered sections. Skip
  // hidden bottoms, and only close caps that face the elevated camera.
  lathe(rows: Level[], p: Paint, n = 8) {
    const ring = (row: Level, i: number): Point => {
      const [y, rx, rz = rx, x = 0, z = 0] = row
      return [x + rx * Math.sin((i * turn) / n), y, z + rz * Math.cos((i * turn) / n)]
    }
    for (let i = 0; i < n; i++) {
      const left = Math.cos(((i + 0.5) * turn) / n - 0.568)
      for (let j = 1; j < rows.length; j++) {
        const a = rows[j - 1],
          b = rows[j]
        const shade = b[1] < a[1] ? 1.127 : b[1] > a[1] ? 0.872 : 1
        this.quad(ring(a, i), ring(a, i + 1), ring(b, i + 1), ring(b, i), p, shade * (0.814 + 0.254 * left))
      }
      const top = rows[rows.length - 1]
      if (top[1] > 0.0001) {
        const center: Point = [top[3] ?? 0, top[0], top[4] ?? 0]
        this.quad(ring(top, i), ring(top, i + 1), center, center, p, 1.18)
      }
    }
  }
  barrel(x: number, y: number, z: number, r: number, h: number, p: Paint, n = 8, tip = r) {
    this.lathe(
      [
        [y, r, r, x, z],
        [y + h, tip, tip, x, z],
      ],
      p,
      n
    )
  }
  // A bevel along the visible side survives an oblique orthographic view.
  bar(a: Point, b: Point, w: number, p: Paint, tip = w, bevel = false) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2]
    const len = Math.hypot(dx, dy - 0.246 * dz)
    const u = len > 1e-5 ? (dy - 0.246 * dz) / len : 1,
      v = len > 1e-5 ? -dx / len : 0
    const pt = (q: Point, k: number, h = 0): Point => [q[0] + u * k * 0.5, q[1] + v * k * 0.5, q[2] + h]
    if (!bevel || (this.low && w < 0.041)) {
      this.quad(pt(a, -w), pt(a, w), pt(b, tip), pt(b, -tip), p)
      return
    }
    this.quad(pt(a, -w), pt(a, 0, w * 0.5), pt(b, 0, tip * 0.5), pt(b, -tip), p, 1.126)
    this.quad(pt(a, 0, w * 0.5), pt(a, w), pt(b, tip), pt(b, 0, tip * 0.5), p, 0.704)
  }
  cord(a: Point, b: Point, drop: number, w: number, p: Paint, steps = 12) {
    let last = a
    for (let i = 1; i <= steps; i++) {
      const f = i / steps
      const next: Point = [
        a[0] * (1 - f) + b[0] * f,
        a[1] * (1 - f) + b[1] * f - drop * f * (1 - f) * 4,
        a[2] * (1 - f) + b[2] * f,
      ]
      this.bar(last, next, w, p)
      last = next
    }
  }
  hoop(x: number, y: number, z: number, r: number, w: number, p: Paint, n = 24, start = 0, span = turn) {
    const pt = (i: number, d: number): Point => [
      x + Math.sin(start + (i * span) / n) * d,
      y + Math.cos(start + (i * span) / n) * d,
      z,
    ]
    for (let j = 0; j < n; j++)
      this.quad(pt(j, r - w * 0.5), pt(j, r + w * 0.5), pt(j + 1, r + w * 0.5), pt(j + 1, r - w * 0.5), p)
  }
  geometry(indexed = true) {
    const mesh = new T.BufferGeometry()
    mesh.setAttribute('position', new T.Float32BufferAttribute(this.position, 3))
    mesh.setAttribute('dye', new T.Uint8BufferAttribute(this.dye, 4, true))
    mesh.setAttribute('uv', new T.Uint16BufferAttribute(this.uv, 2, true))
    mesh.setAttribute('joint', new T.Float32BufferAttribute(this.joint, 4))
    if (indexed) mesh.setIndex(this.order)
    return mesh
  }
  emit(scene: T.Scene, air: Air, sheet: T.Texture, name: string, scroll = 1, glow = false) {
    if (!this.position.length) return () => {}
    const mesh = this.geometry(false)
    const select =
      scroll === 1 && !glow && !air.uniforms.roof.value ? quayWindow(mesh, this.position, this.order, air) : undefined
    if (!select) mesh.setIndex(this.order)
    const mat = new T.ShaderMaterial({
      uniforms: { ...air.uniforms, sheet: { value: sheet }, scroll: { value: scroll } },
      side: T.DoubleSide,
      defines: glow ? { GLOW: 1 } : {},
      transparent: glow,
      depthWrite: !glow,
      blending: glow ? T.AdditiveBlending : T.NormalBlending,
      vertexShader,
      fragmentShader,
    })
    mat.forceSinglePass = true
    const surface = new T.Mesh(mesh, mat)
    surface.frustumCulled = false
    surface.name = '89.9 / ' + name
    if (select) surface.onBeforeRender = select
    if (glow) surface.renderOrder = 1
    scene.add(surface)
    this.position = []
    this.dye = []
    this.uv = []
    this.joint = []
    this.order = []
    return () => {
      surface.removeFromParent()
      mesh.dispose()
      mat.dispose()
    }
  }
}
