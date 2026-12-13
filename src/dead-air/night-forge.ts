import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const tau = 2 * Math.PI
export type V = [number, number, number]
export const gold = 0xc98a4f,
  edge = 0xffcd85,
  black = 0x171326,
  wood = 0x511f24,
  steel = 0x8794b1
export const brass = 1,
  luminous = 2
export const lampX = -53,
  lampZ = 44
export function seed(initial: number) {
  let n = initial
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}

export function print(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d')!)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function label(
  group: T.Object3D,
  map: T.Texture,
  at: V,
  w: number,
  h: number,
  rotation: V = [0, 0, 0],
  opacity = 1
) {
  const mat = new T.MeshBasicMaterial({
    map,
    transparent: true,
    opacity,
    depthWrite: false,
    alphaTest: 0.008,
    toneMapped: false,
  })
  const obj = new T.Mesh(new T.PlaneGeometry(w, h), mat)
  obj.position.set(...at)
  obj.rotation.set(...rotation, 'YXZ')
  group.add(obj)
  return obj
}

// Static metalwork, lacquer, ceramics and point lights share one indexed
// draw per assembly. Coordinates are in the same centimetres as the skeleton.
export class Forge {
  private p: number[] = []
  private normal: number[] = []
  private pigment: number[] = []
  private indices: number[] = []
  private color = new T.Color()
  private point = new T.Vector3()
  private q = new T.Quaternion()
  private ang = new T.Euler()

  private cast(geo: T.BufferGeometry, c: number, kind: number, pos: V, rot?: V | T.Quaternion) {
    const p = geo.getAttribute('position'),
      n = geo.getAttribute('normal'),
      i = geo.index
    const base = this.p.length / 3,
      a = this.point
    const q = rot && ('isQuaternion' in rot ? rot : this.q.setFromEuler(this.ang.set(...rot, 'YXZ')))
    const tint = this.color.setHex(c)
    for (let k = 0; k < p.count; k++) {
      a.fromBufferAttribute(p, k)
      if (q) a.applyQuaternion(q)
      this.p.push(a.x + pos[0], a.y + pos[1], a.z + pos[2])
      a.fromBufferAttribute(n, k)
      if (q) a.applyQuaternion(q)
      this.normal.push(a.x, a.y, a.z)
      this.pigment.push(tint.r, tint.g, tint.b, kind)
    }
    for (let k = 0; k < (i?.count ?? p.count); k++) this.indices.push(base + (i ? i.getX(k) : k))
    geo.dispose()
  }
  box(c: number, pos: V, size: V, kind = 0, radius = 0, rot?: V) {
    this.cast(radius ? new RoundedBoxGeometry(...size, 2, radius) : new T.BoxGeometry(...size), c, kind, pos, rot)
  }
  lathe(c: number, pos: V, profile: [number, number][], kind = 0, n = 48) {
    this.cast(
      new T.LatheGeometry(
        profile.map((p) => new T.Vector2(p[0], p[1])),
        n
      ),
      c,
      kind,
      pos
    )
  }
  disc(c: number, pos: V, r: number, h: number, kind = 0, rot?: V, n = 32) {
    this.cast(new T.CylinderGeometry(r, r, h, n), c, kind, pos, rot)
  }
  ring(c: number, pos: V, r: number, t: number, kind = 0, rot: V = [Math.PI / 2, 0, 0], n = 48) {
    this.cast(new T.TorusGeometry(r, t, 8, n), c, kind, pos, rot)
  }
  rod(c: number, from: V, to: V, r: number, kind = 0, n = 10) {
    const v = new T.Vector3(...to).sub(new T.Vector3(...from))
    const len = v.length()
    this.cast(
      new T.CylinderGeometry(r, r, len, n),
      c,
      kind,
      [from[0] + v.x / 2, from[1] + v.y / 2, from[2] + v.z / 2],
      this.q.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
    )
  }
  tube(c: number, points: V[], r: number, kind = 0, n = 36) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    this.cast(new T.TubeGeometry(path, n, r, 7), c, kind, [0, 0, 0])
  }
  bead(c: number, at: V, r: number, kind = 0) {
    this.cast(new T.SphereGeometry(r, 12, 8), c, kind, at)
  }
  mount(group: T.Object3D, mat: T.Material) {
    const geo = new T.BufferGeometry()
    geo.setIndex(this.indices)
    for (const [name, data, size] of [
      ['position', this.p, 3],
      ['normal', this.normal, 3],
      ['pigment', this.pigment, 4],
    ] as const) {
      geo.setAttribute(name, new T.Float32BufferAttribute(data, size))
    }
    const mesh = new T.Mesh(geo, mat)
    group.add(mesh)
    return mesh
  }
}

export function interiorLight(time: { value: number }) {
  return new T.ShaderMaterial({
    uniforms: { time, raking: { value: new T.Vector3() } },
    side: T.DoubleSide,
    vertexShader: `
    attribute vec4 pigment;
    varying vec4 paint;
    varying vec3 normalW,world;
    void main() {
      world=(modelMatrix*vec4(position,1.)).xyz;
      normalW=mat3(modelMatrix)*normal;
      paint=pigment;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader: `
    uniform float time;
    uniform vec3 raking;
    varying vec4 paint;
    varying vec3 normalW,world;
    void main() {
      vec3 n=normalize(normalW) * (gl_FrontFacing?1.:-1.);
      vec3 eye=normalize(cameraPosition-world);
      vec3 source=vec3(${lampX}.,39.,${lampZ}.)-world;
      float hot=4200./(1800.+dot(source,source));
      vec3 lamp=normalize(source);
      float sun=clamp(dot(n,lamp),0.,1.);
      float sky=clamp(dot(n,vec3(.67,.68,-.3)),0.,1.);
      vec3 c=paint.rgb;
      float metal=step(.5,paint.a);
      vec3 bounce=vec3(.15,.089,.16)+max(n.y,0.)*vec3(.4,.26,.23)+max(n.z,0.)*vec3(.22,.15,.13);
      vec3 light=bounce+vec3(1.,.51,.22)*(sun*1.35+.3)*hot+vec3(.21,.5,1.3)*sky;
      vec3 surface=c*light;
      vec3 ray=reflect(-eye,n);
      float stripe=sin(ray.x*12.+ray.z*2.+ray.y*5.);
      vec3 highlight=vec3(.95,.44,.17)*hot*pow(max(0.,dot(ray,lamp)),20.+metal*39.);
      float right=smoothstep(.15,.97,ray.x);
      float edge=pow(1.-clamp(dot(eye,n),0.,1.),4.);
      vec3 window=mix(vec3(.94,.22,.059),vec3(.16,.53,1.09),right);
      float metalBand=pow(.5+.5*stripe,13.)*.85+pow(.5+.5*sin(ray.y*11.),4.)*.52;
      float washer=smoothstep(.47,1.,sin(time*.61+world.x*.014));
      surface+=highlight*(.16+1.92*metal)+window*(.061*edge+metal*metalBand*(c+vec3(.15))*(.64+.24*washer));
      surface+=edge*metal*vec3(.29,.181,.14);
      if(paint.a>1.5) surface=c*(paint.a-1.);
      vec2 offset=world.xz-raking.xy;
      float falloff=exp(-.027*dot(offset,offset));
      surface+=raking.z*falloff*vec3(1.,.75,.29)*(.096+c*.57+metal*.21)*(.83+.17*n.y);
      gl_FragColor=vec4(surface,1.);
      #include <colorspace_fragment>
    }`,
  })
}
