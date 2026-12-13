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
  private colors: number[] = []
  private joints: number[] = []
  private bind = new Vector3()
  private index = 0
  private color = new Color()
  rim = 1
  dye?: Map<number, number>
  private bones: Bone[]

  constructor(bones: Bone[]) {
    this.bones = bones
  }

  at(bone: Bone) {
    this.index = this.bones.indexOf(bone)
    bone.getWorldPosition(this.bind)
  }

  private vertex(c: Tone, x: number, y: number, z: number) {
    this.positions.push(x + this.bind.x, y + this.bind.y, z + this.bind.z)
    this.color.setHex(this.dye?.get(c) ?? c)
    this.colors.push(this.color.r, this.color.g, this.color.b, this.rim)
    this.joints.push(this.index, 0, 0, 0)
    return this.positions.length / 3 - 1
  }

  // Winding runs from +Z to +X around the Y axis. Separate caps give flat
  // normals at a cuff even when it touches a smoothly tapering sleeve.
  loft(c: Tone, bands: Band[], n = 12, flat = 1) {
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

  // Sweep an elliptical section along a seam, hair lock or cable. Variable
  // widths let locks of hair split into fine points and fabric gather in folds.
  line(c: Tone, points: V[], radii: number | number[], normal: V = [0, 0, 1], depth = 1, n = 6) {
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
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
    const path = curve.getPoints(points.length * 2 - 2).map((p) => p.toArray() as V)
    const widths = path.map((_, i) => (radii[i >> 1] + radii[(i + 1) >> 1]) / 2)
    this.line(c, path, widths, normal, depth, 7)
  }

  gem(c: Tone, [x, y, z]: V, w: number, h = w, d = w, n = 8) {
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

  finish() {
    const geo = new BufferGeometry()
    geo.setIndex(this.faces)
    geo.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('pigment', new Float32BufferAttribute(this.colors, 4))
    geo.setAttribute('skinIndex', new Uint16BufferAttribute(this.joints, 4))
    const weights = new Float32Array(this.joints.length)
    for (let i = 0; i < weights.length; i += 4) weights[i] = 1
    geo.setAttribute('skinWeight', new Float32BufferAttribute(weights, 4))
    geo.computeVertexNormals()
    return geo
  }
}

// A fixed key and two contrasting kickers keep the model readable in both
// the dark city and the orthographic sprite pass. Use the scene's own fog.
export function celMaterial() {
  return new ShaderMaterial({
    uniforms: UniformsUtils.clone(UniformsLib.fog),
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
      void main() {
        #include <skinbase_vertex>
        #include <beginnormal_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
        #include <fog_vertex>
        vN = transformedNormal;
        vPaint = pigment;
      }
    `,
    fragmentShader: `
      #include <common>
      #include <fog_pars_fragment>
      varying vec4 vPaint;
      varying vec3 vN;
      void main() {
        vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
        float key = dot(n, vec3(-0.49, 0.64, 0.59));
        float lit = smoothstep(0.01, 0.10, key);
        float shine = smoothstep(0.765, 0.82, key);
        float fill = clamp(dot(n, vec3(0.5, 0.1, 0.86)), 0.0, 1.0);
        vec3 shadow = vec3(0.38,0.27,0.49) + 0.10 * fill;
        vec3 paint = vPaint.rgb * mix(shadow, vec3(0.94,0.89,0.98) + 0.1 * key, lit);
        paint += shine * (vec3(0.026,0.026,0.037) + vPaint.rgb * 0.23);
        float edge = 1.0 - smoothstep(0.19, 0.34, abs(n.z));
        vec3 rim = mix(vec3(1.0,0.045,0.35), vec3(0.03,0.86,1.0), smoothstep(-0.2,0.2,n.x));
        paint += rim * edge * smoothstep(-0.92, 0.22, n.y) * (vPaint.a * 0.62);
        paint += rim * smoothstep(0.75, 0.95, abs(n.x)) * vPaint.a * 0.055;
        gl_FragColor = vec4(paint, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  })
}
