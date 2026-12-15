import * as T from 'three'
import type { RoomId } from './room-plan'
import { cabinetShader } from './room-light'

export type Vec = [number, number, number]
export type Tile = readonly [number, number, number, number]
export type Paint = number | { tint: number; tile?: Tile; emit?: number; gloss?: number; motion?: number }
export const rgb = {
  black: 0x100e20,
  ink: 0x1d182d,
  lead: 0x423e53,
  metal: 0x726983,
  steel: 0xb8b7c8,
  white: 0xffffff,
  milk: 0xffe6c1,
  red: 0xff334e,
  pink: 0xff3a96,
  cold: 0x2bedff,
  blue: 0x429cee,
  gold: 0xffad48,
  orange: 0xff6330,
  rust: 0x9b443a,
  teal: 0x347378,
  brass: 0xcc965c,
  wood: 0x733e3d,
  green: 0x4ff1ad,
}
export const glow = (tint: number, emit = 1.3, motion = 0): Paint => ({ tint, emit, motion })
export const shine = (tint: number, gloss = 0.74): Paint => ({ tint, gloss })
export const art = (tile: Tile, tint = rgb.white, emit = 0, motion = 0, gloss = 0.1): Paint => ({
  tile,
  tint,
  emit,
  motion,
  gloss,
})
const paper: Tile = [0, 0, 32, 32]
const TAU = Math.PI * 2
export const sides = [-1, 1]
export type Clocks = {
  time: { value: number }
  night: { value: number }
  power: { value: number }
  day: { value: number }
  lane: { value: number }
  props: { value: number }
}
type Spin = (clock: number, props: number) => number
type Motor = { frame: T.Matrix4; body: Kit; axis: 'x' | 'y' | 'z'; angle: Spin }
const origin = () => new T.Matrix4()

// Bake the furniture, stage lights and small props directly into one static
// buffer. Only genuinely moving objects (turntables, tape reels) need a mesh.
export class Kit {
  private m = origin()
  private pt = new T.Vector3()
  private rgb = new T.Color()
  private pos: number[] = []
  private uv: number[] = []
  private faceUV: number[] = []
  private color: number[] = []
  private style: number[] = []
  private indices: number[] = []
  private lamps: number[] = []
  private motors: Motor[] = []
  private variants: { body: Kit; show: (keepsakes: number) => boolean }[] = []
  private loose?: { body: Kit; pivot: T.Group }[]

  // Handled props have their own pivot but share the room's one material.
  piece(draw: (body: Kit) => void) {
    const body = new Kit()
    const pivot = new T.Group()
    draw(body)
    this.loose ??= []
    this.loose.push({ body, pivot })
    return pivot
  }

  when(show: (keepsakes: number) => boolean, draw: (body: Kit) => void) {
    const body = new Kit()
    body.m = this.m.clone()
    draw(body)
    this.variants.push({ body, show })
  }

  at(x: number, y: number, z: number, yaw: number, draw: () => void, rx = 0, rz = 0) {
    const old = this.m
    const basis = origin()
      .makeRotationFromEuler(new T.Euler(rx, yaw, rz, 'YXZ'))
      .setPosition(x, y, z)
    this.m = origin().multiplyMatrices(old, basis)
    draw()
    this.m = old
  }
  spin(x: number, y: number, z: number, axis: Motor['axis'], angle: Spin, draw: (body: Kit) => void) {
    const frame = this.m.clone().multiply(origin().makeTranslation(x, y, z))
    const body = new Kit()
    draw(body)
    this.motors.push({ frame, body, axis, angle })
  }
  quad(a: Vec, b: Vec, c: Vec, d: Vec, paint: Paint, gain = 1) {
    const spec = typeof paint === 'number' ? null : paint
    const [x, y, w, h] = spec?.tile || paper
    const l = (x + 1.4) / 2048,
      r = (x + w - 1.4) / 2048,
      t = 1 - (y + 1.4) / 2048,
      f = 1 - (y + h - 1.4) / 2048
    const tint = this.rgb.setHex(spec ? spec.tint : (paint as number)).multiplyScalar(gain)
    const first = this.pos.length / 3
    for (const v of [a, b, c, d]) {
      const q = this.pt.set(...v).applyMatrix4(this.m)
      this.pos.push(q.x, q.y, q.z)
      this.color.push(tint.r, tint.g, tint.b)
      this.style.push(spec?.emit || 0, spec?.gloss ?? 0.12, spec?.motion ?? 0)
    }
    this.uv.push(l, f, r, f, r, t, l, t)
    this.faceUV.push(0, 0, 1, 0, 1, 1, 0, 1)
    this.indices.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }
  front(x: number, y: number, z: number, w: number, h: number, p: Paint) {
    const l = x - w * 0.5,
      r = x + w * 0.5
    this.quad([l, y, z], [r, y, z], [r, y + h, z], [l, y + h, z], p)
  }
  top(x: number, y: number, z: number, w: number, d: number, p: Paint) {
    const l = x - w * 0.5,
      r = x + w * 0.5,
      f = z + d * 0.5,
      b = z - d * 0.5
    this.quad([l, y, f], [r, y, f], [r, y, b], [l, y, b], p)
  }
  // Coordinates use the bottom of the object for Y. A positive bevel clips
  // the four corners in plan without adding a separate chamfer material.
  box(x: number, y: number, z: number, w: number, h: number, d: number, p: Paint, bevel = 0) {
    const l = x - w * 0.5,
      r = x + w * 0.5,
      b = z - d * 0.5,
      f = z + d * 0.5,
      u = y + h
    if (!bevel) {
      this.front(x, y, f, w, h, p)
      this.front(x, y, b, -w, h, p)
      this.quad([l, y, b], [l, y, f], [l, u, f], [l, u, b], p, 0.89)
      this.quad([r, y, f], [r, y, b], [r, u, b], [r, u, f], p, 0.92)
      this.top(x, u, z, w, d, p)
      if (y > 0.01) this.top(x, y, z, w, -d, p)
      return
    }
    const cut = Math.min(bevel, w * 0.43, d * 0.43)
    const outline = [
      [l + cut, f],
      [r - cut, f],
      [r, f - cut],
      [r, b + cut],
      [r - cut, b],
      [l + cut, b],
      [l, b + cut],
      [l, f - cut],
    ]
    for (let i = 0; i < 8; i++) {
      const [x1, z1] = outline[i],
        [x2, z2] = outline[(i + 1) % 8]
      this.quad([x1, y, z1], [x2, y, z2], [x2, u, z2], [x1, u, z1], p, i % 2 ? 1.13 : 1)
    }
    for (const yy of y > 0.01 ? [y, u] : [u]) {
      this.top(x, yy, z, w - 2 * cut, d, p)
      this.quad([l, yy, f - cut], [l + cut, yy, f], [l + cut, yy, b], [l, yy, b + cut], p)
      this.quad([r - cut, yy, f], [r, yy, f - cut], [r, yy, b + cut], [r - cut, yy, b], p)
    }
  }
  tube(a: Vec, b: Vec, r: number, p: Paint, n = 6, end = r) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2]
    const len = Math.hypot(dx, dy, dz)
    if (len < 0.00001) return
    const horiz = Math.hypot(dx, dz),
      ux = horiz ? dz / horiz : 1,
      uz = horiz ? -dx / horiz : 0
    const vx = (dy * uz) / len,
      vy = horiz / len,
      vz = (-dy * ux) / len
    const edge = (q: Vec, i: number, rad: number): Vec => {
      const angle = (i * TAU) / n
      const u = Math.cos(angle) * rad,
        v = Math.sin(angle) * rad
      return [q[0] + u * ux + v * vx, q[1] + v * vy, q[2] + u * uz + v * vz]
    }
    for (let i = 0; i < n; i++) this.quad(edge(a, i, r), edge(a, i + 1, r), edge(b, i + 1, end), edge(b, i, end), p)
  }
  wire(points: Vec[], r: number, p: Paint, n = 5) {
    for (let i = 1; i < points.length; i++) this.tube(points[i - 1], points[i], r, p, n)
  }
  disc(x: number, y: number, z: number, r: number, p: Paint, n = 16, vertical = false, inner = 0) {
    const edge = (i: number, rad: number): Vec => {
      const co = rad * Math.cos((i * TAU) / n),
        si = rad * Math.sin((i * TAU) / n)
      return vertical ? [x + co, y + si, z] : [x + co, y, z - si]
    }
    // A very small centre keeps the smoothed quad normals well defined.
    const inset = Math.max(inner, 0.00009)
    for (let i = 0; i < n; i++) this.quad(edge(i, r), edge(i + 1, r), edge(i + 1, inset), edge(i, inset), p)
  }
  drum(x: number, y: number, z: number, r: number, h: number, p: Paint, n = 12, top = r) {
    this.tube([x, y, z], [x, y + h, z], r, p, n, top)
    this.disc(x, y + h, z, top, p, n)
  }
  dial(x: number, y: number, z: number, r: number, d: number, p: Paint, n = 16) {
    this.tube([x, y, z], [x, y, z + d], r, p, n)
    this.disc(x, y, z + d, r, p, n, true)
  }
  halo(x: number, y: number, z: number, w: number, h: number, color: number, intensity: number, steam = 0) {
    const pt = this.pt.set(x, y, z).applyMatrix4(this.m)
    const { r, g, b } = this.rgb.setHex(color)
    this.lamps.push(pt.x, pt.y, pt.z, w, h, r * intensity, g * intensity, b * intensity, steam)
  }
  private geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('localUV', new T.Float32BufferAttribute(this.faceUV, 2))
    g.setAttribute('pigment', new T.Float32BufferAttribute(this.color, 3))
    g.setAttribute('finish', new T.Float32BufferAttribute(this.style, 3))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    this.pos = []
    this.uv = []
    this.faceUV = []
    this.color = []
    this.style = []
    this.indices = []
    return g
  }
  private lampGeometry() {
    const pos: number[] = [],
      tint: number[] = [],
      offset: number[] = [],
      indices: number[] = [],
      uv: number[] = []
    for (let i = 0; i < this.lamps.length; i += 9) {
      const [x, y, z, w, h, r, g, b, steam] = this.lamps.slice(i, i + 9)
      const first = pos.length / 3
      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        pos.push(x, y, z)
        tint.push(r, g, b)
        offset.push(u * w * 0.5, v * h * 0.5, steam)
        uv.push(u, v)
      }
      indices.push(first, first + 1, first + 2, first, first + 2, first + 3)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('pigment', new T.Float32BufferAttribute(tint, 3))
    g.setAttribute('offset', new T.Float32BufferAttribute(offset, 3))
    g.setIndex(indices)
    return g
  }
  build(root: T.Group, id: RoomId, texture: T.Texture, clocks: Clocks) {
    const material = cabinetShader(id, texture, clocks)
    const stage = new T.Mesh(this.geometry(), material)
    root.add(stage)
    if (this.loose) {
      for (const { body, pivot } of this.loose) {
        pivot.add(new T.Mesh(body.geometry(), material))
        root.add(pivot)
      }
      this.loose = undefined
    }
    const movers = this.motors.map(({ frame, axis, angle, body }) => {
      const pivot = new T.Group()
      pivot.matrixAutoUpdate = false
      pivot.matrix.copy(frame)
      const mesh = new T.Mesh(body.geometry(), material)
      pivot.add(mesh)
      root.add(pivot)
      return (t: number, flags: number) => {
        mesh.rotation[axis] = angle(t, flags)
      }
    })
    const variants = this.variants.map(({ body, show }) => {
      const mesh = new T.Mesh(body.geometry(), material)
      mesh.visible = show(0)
      root.add(mesh)
      return (keepsakes: number) => {
        mesh.visible = show(keepsakes)
      }
    })
    const haze = new T.Mesh(
      this.lampGeometry(),
      new T.ShaderMaterial({
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
        uniforms: { time: clocks.time },
        vertexShader: `
      attribute vec3 pigment; attribute vec3 offset;
      varying vec3 hue; varying vec2 v; varying float steam;
      void main(){
        hue=pigment; v=uv; steam=offset.z;
        vec4 pt=modelViewMatrix*vec4(position,1.);
        pt.xy+=offset.xy;
        gl_Position=projectionMatrix*pt;
      }`,
        fragmentShader: `
      uniform float time;
      varying vec3 hue; varying vec2 v; varying float steam;
      void main(){
        float t=dot(v,v),falloff=max(0.,1.-t);
        float a=falloff*falloff*(.41+.6*exp(-7.*t));
        if(steam>.01){
          float y=v.y*.5+.5;
          float d=v.x-sin(y*7.-time*2.7+steam)*(.09+.33*y);
          float d2=v.x-.28*cos(y*12.-time*1.94+steam);
          a=(exp(-d*d*17.)+.36*exp(-d2*d2*51.))*sin(3.14*y)*(.68+.32*cos(time*2.15-y*9.));
        }
        gl_FragColor=vec4(hue*a,1.);
        #include <colorspace_fragment>
      }`,
      })
    )
    haze.frustumCulled = false
    haze.renderOrder = 4
    root.add(haze)
    this.motors = []
    this.lamps = []
    this.variants = []
    return (clock: number, keepsakes: number) => {
      for (const move of movers) move(clock, keepsakes)
      for (const apply of variants) apply(keepsakes)
    }
  }
}
