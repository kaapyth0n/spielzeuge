import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three'

export type V = [x: number, y: number, z: number]
export type Paint = number | [rgb: number, finish: number]
export const sides = [-1, 1]
export const tau = 2 * Math.PI
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export const curve = (x: number) => {
  const a = clamp(x)
  return a * a * (3 - 2 * a)
}

// Opaque trim, glazing and individual lamp lenses all share a single pass.
// Finish codes are consumed in interceptor-paint.ts.
export const rubber: Paint = [0x100f19, 0]
export const ink: Paint = [0x0b0917, 0]
export const carbon: Paint = [0x201e34, 10]
export const metal: Paint = [0x3c3a55, 1]
export const steel: Paint = [0x605e79, 3]
export const chrome: Paint = [0xbcbfd6, 3]
export const porcelain: Paint = [0xe8ecf1, 2]
export const glass: Paint = [0x121026, 4]
export const red: Paint = [0xff133c, 7]
export const brake: Paint = [0xff2036, 8]
export const white: Paint = [0xe8fcff, 6]
export const amber: Paint = [0xff8a26, 5]
export const glow = (c: number): Paint => [c, 5]

/** A small indexed panel builder. Each patch has smooth shading internally
 * and a crisp boundary at a fold, seam, or change of finish. */
export class Panels {
  private xyz: number[] = []
  private pigment: number[] = []
  private faces: number[] = []
  private color = new Color()
  // The driver shares the body draw. Batches marked 16 and 32 are
  // articulated about the helmet and steering column in the vertex stage.
  pivot = 0

  private point(style: Paint, [x, y, z]: V) {
    const code = typeof style === 'number' ? 1 : style[1]
    this.color.setHex(typeof style === 'number' ? style : style[0])
    this.xyz.push(x, y, z)
    this.pigment.push(this.color.r, this.color.g, this.color.b, code + this.pivot)
  }
  face(c: Paint, ...pts: V[]) {
    const start = this.xyz.length / 3
    for (const p of pts) this.point(c, p)
    for (let j = 2; j < pts.length; j++) this.faces.push(start, start + j - 1, start + j)
  }
  grid(c: Paint, n: number, m: number, where: (u: number, v: number, i: number, j: number) => V) {
    const start = this.xyz.length / 3
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) this.point(c, where(i / n, j / m, i, j))
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const a = start + j * (n + 1) + i,
          b = a + n + 1
        this.faces.push(a, a + 1, b, b, a + 1, b + 1)
      }
  }
  // Join a pair of sections. Separate normals make a hard crease along the edges.
  join(c: Paint, a: V[], b: V[], close = true) {
    for (let i = 1; i < a.length; i++) this.face(c, a[i - 1], a[i], b[i], b[i - 1])
    if (close) this.face(c, a.at(-1)!, a[0], b[0], b.at(-1)!)
  }
  box(c: Paint, x: number, y: number, z: number, w: number, h: number, d: number) {
    const section = (z: number): V[] => [
      [x - w / 2, y - h / 2, z],
      [x + w / 2, y - h / 2, z],
      [x + w / 2, y + h / 2, z],
      [x - w / 2, y + h / 2, z],
    ]
    const a = section(z - d / 2),
      b = section(z + d / 2)
    this.join(c, a, b)
    this.face(c, ...a)
    this.face(c, ...b)
  }
  // Chamfered lens or casting. The section tapers away from the mounting face.
  lens(c: Paint, x: number, y: number, z: number, w: number, h: number, d: number, r: number, step = 0.004) {
    const loop = (t: number): V[] => {
      const a = w / 2 - t * step,
        b = h / 2 - t * step,
        q = z + d * t,
        k = Math.min(r, b * 0.95, a * 0.95)
      return [
        [x - a + k, y - b, q],
        [x + a - k, y - b, q],
        [x + a, y - b + k, q],
        [x + a, y + b - k, q],
        [x + a - k, y + b, q],
        [x - a + k, y + b, q],
        [x - a, y + b - k, q],
        [x - a, y - b + k, q],
      ]
    }
    const a = loop(0),
      b = loop(1)
    this.join(c, a, b)
    this.face(c, ...b)
  }
  // Rod normal to the two endpoints, also used to emboss fine pinstriping.
  rod(c: Paint, a: V, b: V, r: number, steps = 6, cap = false) {
    const delta = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
    const across = (Math.abs(delta.y) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0)).cross(delta).normalize()
    const up = new Vector3().crossVectors(delta, across)
    const start: V[] = [],
      end: V[] = []
    this.grid(c, steps, 1, (t, f, i, j) => {
      const p = f ? b : a,
        cs = Math.cos(t * tau) * r,
        sn = Math.sin(t * tau) * r
      const v: V = [
        p[0] + across.x * cs + up.x * sn,
        p[1] + across.y * cs + up.y * sn,
        p[2] + across.z * cs + up.z * sn,
      ]
      if (cap && i < steps) (j ? end : start).push(v)
      return v
    })
    if (cap) {
      this.face(c, ...start)
      this.face(c, ...end)
    }
  }
  // Lathe a ring around an axle (+X) or the longitudinal axis (+Z).
  ring(
    c: Paint,
    center: V,
    profile: [radius: number, offset: number][],
    steps: number,
    axle = false,
    arc = tau,
    begin = 0
  ) {
    this.grid(c, steps, profile.length - 1, (u, _v, _i, j) => {
      const [rad, d] = profile[j]
      const a = u * arc + begin,
        s = Math.sin(a) * rad,
        q = Math.cos(a) * rad
      return [center[0] + (axle ? d : q), center[1] + s, center[2] + (axle ? q : d)]
    })
  }
  finish() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(this.xyz, 3))
    geo.setAttribute('enamel', new Float32BufferAttribute(this.pigment, 4))
    geo.setIndex(this.faces)
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    return geo
  }
}
