import { hairLighting, hairVertex, packTangents } from './hair-lustre'
import {
  Bone,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  ShaderMaterial,
  Uint16BufferAttribute,
  UniformsLib,
  UniformsUtils,
  Vector3,
} from 'three'
import { illustration, gazeFragment, gazeVertex } from './actors-gaze'
import { insignia } from './actors-print'

// All patterns are in centimetres, +Z is the front. Each cut of cloth, strand
// or piece of armour goes into the same indexed, rigidly skinned mesh.
export type V = [number, number, number]
export type Band = [height: number, radiusX: number, radiusZ: number, z?: number, x?: number]
export type Tone = number
export const ink = 0x100f27,
  black = 0x22243c,
  steel = 0x545e80,
  silver = 0xb4bad0,
  pearl = 0xfff1de
export const sides = [-1, 1]
export const tau = Math.PI * 2

export class Pattern {
  private positions: number[] = []
  private faces: number[] = []
  private transfers: number[] = []
  private colors: number[] = []
  private joints: number[] = []
  private weights: number[] = []
  civilian = false
  pilot = false
  private bind = new Vector3()
  private index = 0
  private color = new Color()
  rim = 1
  dye?: Map<number, number>
  private bones: Bone[]

  constructor(bones: Bone[]) {
    this.bones = bones
  }

  at(bone: Bone, origin = bone) {
    this.index = this.bones.indexOf(bone)
    origin.getWorldPosition(this.bind)
  }

  private vertex(c: Tone, x: number, y: number, z: number) {
    this.positions.push(x + this.bind.x, y + this.bind.y, z + this.bind.z)
    this.color.setHex(this.dye?.get(c) ?? c)
    this.colors.push(this.color.r, this.color.g, this.color.b, this.rim)
    this.transfers.push(0, 0)
    this.joints.push(this.index, 0, 0, 0)
    this.weights.push(1, 0, 0, 0)
    return this.positions.length / 3 - 1
  }

  // Winding runs from +Z to +X around the Y axis. Separate caps give flat
  // normals at a cuff even when it touches a smoothly tapering sleeve.
  loft(c: Tone, bands: Band[], n = 12, flat = 1) {
    if (this.civilian) n = Math.min(n, 8)
    const start = this.positions.length / 3
    for (const [y, rx, rz, z = 0, x = 0] of bands) {
      for (let i = 0; i < n; i++) {
        const a = (i * tau) / n
        const sn = Math.sin(a),
          cs = Math.cos(a)
        this.vertex(
          c,
          x + rx * Math.sign(sn) * Math.pow(Math.abs(sn), flat),
          y,
          z + rz * Math.sign(cs) * Math.pow(Math.abs(cs), flat)
        )
      }
    }
    this.joinRings(start, bands.length, n)
  }

  private joinRings(first: number, length: number, n: number) {
    const last = first + (length - 1) * n
    for (let j = first; j < last; j += n) {
      for (let i = 0; i < n; i++) {
        const a = j + i,
          b = j + ((i + 1) % n)
        this.faces.push(a, b, a + n, a + n, b, b + n)
      }
    }
    for (let i = 1; i < n - 1; i++) {
      this.faces.push(first, first + i + 1, first + i, last, last + i, last + i + 1)
    }
  }

  panel(c: Tone, ...corners: V[]) {
    const first = this.positions.length / 3
    for (const p of corners) this.vertex(c, ...p)
    for (let i = 1; i < corners.length - 1; i++) this.faces.push(first, first + i, first + i + 1)
  }

  // Parametric patch with optional four-way skinning, used where one strip
  // spans several joints (the open mouth and the corners of the lips).
  patch(
    c: Tone,
    across: number,
    down: number,
    point: (u: number, v: number) => V,
    weights?: (u: number, v: number) => [Bone, number][],
    flow?: (u: number, v: number) => [number, number]
  ) {
    const first = this.positions.length / 3
    for (let i = 0; i <= down; i++)
      for (let j = 0; j <= across; j++) {
        const u = j / across,
          v = i / down
        const k = 4 * this.vertex(c, ...point(u, v))
        if (flow) {
          const [a, b] = flow(u, v)
          this.transfers[k / 2] = a
          this.transfers[k / 2 + 1] = b
        }
        if (weights) {
          const source = weights(u, v)
          for (let l = 0; l < source.length; l++) {
            this.joints[k + l] = this.bones.indexOf(source[l][0])
            this.weights[k + l] = source[l][1]
          }
        }
      }
    if (flow && this.transfers[first * 2] > 1.5) packTangents(this.positions, this.transfers, first, across, down)
    for (let i = 0; i < down; i++)
      for (let j = 0; j < across; j++) {
        const a = first + i * (across + 1) + j,
          b = a + across + 1
        this.faces.push(a, b, a + 1, b, b + 1, a + 1)
      }
  }

  eye(
    color: Tone,
    lid: Bone,
    pupil: Bone,
    head: Bone,
    surface: (u: number, v: number) => V,
    cx: number,
    cy: number,
    radius: number
  ) {
    const start = this.positions.length / 3
    this.at(lid, head)
    const columns = this.civilian ? 8 : 20,
      rows = this.civilian ? 2 : 5
    this.patch(color, columns, rows, surface)
    const gaze = this.bones.indexOf(pupil)
    for (let i = start; i < this.positions.length / 3; i++) {
      this.joints[4 * i + 1] = gaze
      this.colors[4 * i + 3] = 0.025 + (0.024 * Math.floor((i - start) / (columns + 1))) / rows
      this.transfers[2 * i] = (this.positions[3 * i] - this.bind.x - cx) / radius - 10
      this.transfers[2 * i + 1] = (this.positions[3 * i + 1] - this.bind.y - cy) / radius
    }
  }

  stamp(tile: number, surface: (u: number, v: number) => V, cols = 8, rows = 5) {
    const first = this.positions.length / 3
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const u = i / cols,
          v = j / rows
        const k = this.vertex(ink, ...surface(u, v))
        this.transfers[2 * k] = ((tile % 2) + 0.008 + u * 0.984) * 0.5
        this.transfers[2 * k + 1] = 1 - (Math.floor(tile / 2) + 0.008 + v * 0.984) * 0.5
      }
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const a = first + j * (cols + 1) + i,
          b = a + cols + 1
        this.faces.push(a, b, a + 1, b, b + 1, a + 1)
      }
  }

  // Sweep an elliptical section along a seam, hair lock or cable. Variable
  // widths let locks of hair split into fine points and fabric gather in folds.
  line(c: Tone, points: V[], radii: number | number[], normal: V = [0, 0, 1], depth = 1, n = 6) {
    if (this.civilian && n !== 4) n = Math.min(3, n)
    const start = this.positions.length / 3
    const path = points.map((p) => new Vector3(...p))
    const u = new Vector3(),
      v = new Vector3(),
      d = new Vector3()
    for (let i = 0; i < path.length; i++) {
      const t = path[i],
        r = typeof radii === 'number' ? radii : radii[i]
      d.subVectors(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]).normalize()
      u.set(...normal).cross(d)
      if (u.lengthSq() < 0.0001) u.set(0, 1, 0).cross(d)
      u.normalize()
      v.crossVectors(d, u)
      for (let j = 0; j < n; j++) {
        const a = Math.cos((j * tau) / n) * r,
          b = Math.sin((j * tau) / n) * r * depth
        this.vertex(c, t.x + u.x * a + v.x * b, t.y + u.y * a + v.y * b, t.z + u.z * a + v.z * b)
      }
    }
    this.joinRings(start, path.length, n)
  }

  // Smooth the silhouette of the leading hair strands without tessellating
  // all the smaller locks and highlights.
  lock(c: Tone, points: V[], radii: number[], normal: V = [0, 0, 1], depth = 1) {
    if (this.civilian) return this.line(c, points, radii, normal, depth, 5)
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
    const path = curve.getPoints(points.length * 2 - 2).map((p) => p.toArray() as V)
    const widths = path.map((_, i) => (radii[i >> 1] + radii[(i + 1) >> 1]) / 2)
    this.line(c, path, widths, normal, depth, 7)
  }

  gem(c: Tone, [x, y, z]: V, w: number, h = w, d = w, n = 8) {
    if (this.civilian) n = Math.min(5, n)
    this.loft(
      c,
      [
        [y - h, w * 0.24, d * 0.24, z, x],
        [y - h * 0.6, w * 0.83, d * 0.83, z, x],
        [y, w, d, z, x],
        [y + h * 0.6, w * 0.83, d * 0.83, z, x],
        [y + h, w * 0.24, d * 0.24, z, x],
      ],
      n
    )
  }

  // Weight vertices near a joint across the two adjacent bones. Local-space
  // masks keep hard armour plates rigid while the fabric underneath folds.
  bindSeam(source: Bone, neighbor: Bone, mask: (y: number, x: number, z: number) => number) {
    const from = this.bones.indexOf(source),
      to = this.bones.indexOf(neighbor)
    const p = source.getWorldPosition(new Vector3())
    for (let k = 0, j = 0; k < this.joints.length; k += 4, j += 3) {
      if (this.joints[k] !== from || this.weights[k + 1]) continue
      const w = Math.min(1, mask(this.positions[j + 1] - p.y, this.positions[j] - p.x, this.positions[j + 2] - p.z))
      if (w <= 0) continue
      this.joints[k + 1] = to
      this.weights[k] = 1 - w
      this.weights[k + 1] = w
    }
  }

  finish() {
    const geo = new BufferGeometry()
    geo.setIndex(this.faces)
    geo.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(this.transfers, 2))
    geo.setAttribute('pigment', new Float32BufferAttribute(this.colors, 4))
    geo.setAttribute('skinIndex', new Uint16BufferAttribute(this.joints, 4))
    geo.setAttribute('skinWeight', new Float32BufferAttribute(this.weights, 4))
    geo.computeVertexNormals()
    return geo
  }
}

// A fixed key and two contrasting kickers keep the model readable in both
// the dark city and the orthographic sprite pass. Use the scene's own fog.
export function celMaterial() {
  return new ShaderMaterial({
    uniforms: { ...UniformsUtils.clone(UniformsLib.fog), inkTransfer: { value: insignia() }, level: { value: 0 } },
    fog: true,
    side: DoubleSide,
    forceSinglePass: true,
    toneMapped: false,
    vertexShader: `
      #include <common>
      #include <skinning_pars_vertex>
      #include <fog_pars_vertex>
      attribute vec4 pigment;
      varying vec4 vPaint;
      varying vec3 vN;
      varying vec2 vPatch;
      varying vec3 vBind;
      varying vec3 vHairPoint;
      ${gazeVertex}
      ${hairVertex}
      void main() {
        #include <skinbase_vertex>
        #include <beginnormal_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vPatch = aim(transformed, uv, pigment.a, boneMatX, boneMatY);
        brushDirection(vPatch,mat3(modelViewMatrix)*mat3(skinMatrix));
        #include <project_vertex>
        #include <fog_vertex>
        vBind = position;
        vHairPoint = mvPosition.xyz;
        vN = transformedNormal;
        vPaint = pigment;
      }
    `,
    fragmentShader: `
      #include <common>
      #include <fog_pars_fragment>
      ${gazeFragment}
      ${illustration}
      ${hairLighting}
      uniform sampler2D inkTransfer;
      uniform float level;
      varying vec4 vPaint;
      varying vec3 vN;
      varying vec2 vPatch;
      varying vec3 vBind;
      varying vec3 vHairPoint;
      void main() {
        vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
        vec3 pigment=vPaint.rgb;
        if(vPatch.x<0.) pigment=iris(vPatch,pigment);
        if(vPatch.x>0.0&&vPatch.x<1.5){
          vec4 transfer=texture2D(inkTransfer,vPatch);
          if(transfer.a<0.44) discard;
          pigment=transfer.rgb;
        }
        // The skin's painted shadow under the fringe, cheeks and chin
        // follows the bind surface through the jaw and brow deformations.
        float rimPower=vPaint.a;
        if(vPaint.a< -2.5){
          rimPower=.08;
          // Shadow of the chin over the throat and the two tendons.
          float throat=vBind.y-103.-.23*abs(vBind.x);
          float occlusion=smoothstep(39.2,46.,throat);
          pigment*=mix(vec3(1.),vec3(.55,.35,.46),occlusion);
          vec2 neck=vec2(abs(vBind.x)*(vPaint.a< -3.5?.67:1.),vBind.y-103.);
          float trace=neck.x-(neck.y-31.)*.37;
          float taper=smoothstep(36.1,40.5,neck.y)*(1.-smoothstep(42.,47.,neck.y))*smoothstep(1.7,4.6,vBind.z);
          float tendon=(1.-smoothstep(.0,.93,abs(trace)))*taper;
          pigment*=mix(vec3(1.),vec3(.62,.42,.49),tendon);
          pigment+=vec3(.079,.045,.02)*(1.-smoothstep(.0,.53,abs(trace+.96)))*taper;
        }else if(vPaint.a<0.){
          rimPower=.08;
          vec2 p=vec2(abs(vBind.x),vBind.y-148.);
          float cheeks=length((p-vec2(7.5,11.3))*vec2(.24,.43));
          float fringe=smoothstep(12.9,22.6,p.y+.26*p.x);
          float malar=(1.-smoothstep(.0,1.3,cheeks))*smoothstep(2.,6.,vBind.z);
          float shave=1.-smoothstep(3.2,6.65,p.y-.036*p.x*p.x);
          pigment*=mix(vec3(1.),vec3(.67,.54,.73),fringe);
          if(vPaint.a< -1.5){
            pigment*=mix(vec3(1.),vec3(.46,.51,.73),shave*.74);
            pigment*=mix(vec3(1.),vec3(.88,.77,.91),malar);
          }else{
            pigment*=mix(vec3(1.),vec3(1.03,.69,.88),malar);
            pigment*=mix(vec3(1.),vec3(.94,.88,.92),shave*.5);
          }
        }
        vec3 lamp=(viewMatrix*vec4(-.44,.76,.411,0.)).xyz;
        float key = dot(n, normalize(mix(vec3(-0.49, 0.64, 0.59),lamp,.34)));
        float lit = smoothstep(-0.15, 0.19, key);
        float shine = smoothstep(0.771, 0.91, key);
        float fill = clamp(dot(n, vec3(0.5, 0.1, 0.86)), 0.0, 1.0);
        vec3 shadow = vec3(0.32,0.24,0.46) + 0.16 * fill;
        vec3 paint = pigment * mix(shadow, vec3(0.94,0.89,0.98) + 0.1 * key, lit);
        paint += shine * (vec3(0.026,0.026,0.037) + pigment * 0.23) * (vPaint.a<0.?.46:1.);
        float edge = 1.0 - smoothstep(0.125, 0.32, abs(n.z));
        vec3 rim = mix(vec3(1.0,0.045,0.35), vec3(0.03,0.86,1.0), smoothstep(-0.2,0.2,n.x));
        paint += rim * edge * smoothstep(-0.92, 0.22, n.y) * (rimPower * 0.46);
        paint += rim * smoothstep(0.75, 0.95, abs(n.x)) * rimPower * 0.055;
        paint=unvarnish(paint,pigment,vBind,n,abs(n.z),key,vPaint.a,vPatch);
        if(vPatch.x>1.5)paint=hairSurface(pigment,vPatch,n,
          normalize(mix(vec3(-.49,.64,.59),lamp,.38)),normalize(-vHairPoint),rim,vec3(.99,.88,1.),0.);
        // The clipped deck and its shoulder repeaters share this draw.
        // Each luminous segment carries its threshold in the finish channel.
        if(vPaint.a>=4.0){
          float t=vPaint.a-4.;
          paint=pigment*mix(.096,1.82,smoothstep(t-.06,t+.04,level));
        }
        gl_FragColor = vec4(paint, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  })
}
