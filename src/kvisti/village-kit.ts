import {
  BoxGeometry,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  Shape,
  TorusGeometry,
  Vector3,
} from 'three'

export type Point = [number, number, number]
export const pi = Math.PI
export const sides = [-1, 1]
export const cream = 0xfff6df,
  snow = 0xf3fbff,
  gold = 0xffbd34,
  cherry = 0xf73c5a
export const petrol = 0x16627a,
  plum = 0x483a6b,
  pine = 0x008c7c,
  pink = 0xff75b1
export const bulbs = [0xffe367, 0xff6273, 0x5effea, 0xff90d1, 0xfff8d7]

function prism(points: number[][]) {
  const shape = new Shape()
  for (const [i, [x, y]] of points.entries()) {
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  return new ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5)
}

function star() {
  const p: number[] = []
  const corners = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 0.265 : 0.55,
      a = (i * pi) / 5
    return [Math.sin(a) * r, Math.cos(a) * r, 0]
  })
  for (let i = 0; i < 10; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 10]
    p.push(...a, ...b, 0, 0, -0.5, ...b, ...a, 0, 0, 0.5)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(p, 3))
  geo.computeVertexNormals()
  return geo
}

// Small batch vocabulary. Every window, plank, tree and bauble using the
// same primitive shares one draw call, even across differently rotated lots.
const templates = {
  box: () => new BoxGeometry(),
  ball: () => new DodecahedronGeometry(0.5),
  bead: () => new IcosahedronGeometry(0.5),
  cone: () => {
    const cone = new ConeGeometry(0.5, 1, 10).toNonIndexed()
    cone.computeVertexNormals()
    return cone
  },
  drum: () => new CylinderGeometry(0.5, 0.5, 1, 12),
  gable: () =>
    prism([
      [-0.5, 0],
      [0.5, 0],
      [0, 1],
    ]),
  heart: () =>
    prism([
      [0, -0.48],
      [-0.46, -0.02],
      [-0.5, 0.24],
      [-0.35, 0.43],
      [-0.16, 0.43],
      [0, 0.29],
      [0.16, 0.43],
      [0.35, 0.43],
      [0.5, 0.24],
      [0.46, -0.02],
    ]),
  ring: () => new TorusGeometry(0.47, 0.03, 6, 32),
  star,
  light: () => new DodecahedronGeometry(0.5),
  pane: () => new BoxGeometry(),
}
type ShapeKey = keyof typeof templates
const up = new Vector3(0, 1, 0)
type Piece = { mesh: InstancedMesh; index: number; matrix: Matrix4 }
const outOfView = new Matrix4().makeTranslation(0, -250, 0)

export class Kit {
  private parts = new Map<ShapeKey, { matrix: Matrix4; color: number; tracked?: Piece[] }[]>()
  private tracked?: Piece[]
  private basis = new Matrix4()
  private piece = new Object3D()

  place(x: number, y: number, z: number, yaw: number, build: () => void) {
    const before = this.basis
    const here = new Matrix4().makeRotationY(yaw).setPosition(x, y, z)
    this.basis = before.clone().multiply(here)
    build()
    this.basis = before
  }

  // Toggle a prop inside the shared batches, without cloning geometries or
  // adding one draw call per tree. Update the matrices only on transitions.
  cutaway(build: () => void) {
    const pieces: Piece[] = []
    const before = this.tracked
    this.tracked = pieces
    build()
    this.tracked = before
    let visible = true
    return (show: boolean) => {
      if (visible === show) return
      visible = show
      for (const { mesh, index, matrix } of pieces) {
        mesh.setMatrixAt(index, show ? matrix : outOfView)
        mesh.instanceMatrix.needsUpdate = true
      }
    }
  }

  private add(key: ShapeKey, color: number) {
    this.piece.updateMatrix()
    if (!this.parts.has(key)) this.parts.set(key, [])
    this.parts.get(key)!.push({ matrix: this.basis.clone().multiply(this.piece.matrix), color, tracked: this.tracked })
  }

  shape(key: ShapeKey, color: number, x: number, y: number, z: number, w: number, h = w, d = w, roll = 0, yaw = 0) {
    this.piece.position.set(x, y, z)
    this.piece.rotation.set(0, yaw, roll, 'YXZ')
    this.piece.scale.set(w, h, d)
    this.add(key, color)
  }

  box(color: number, x: number, y: number, z: number, w: number, h: number, d: number, roll = 0) {
    this.shape('box', color, x, y, z, w, h, d, roll)
  }

  beam(a: Point, b: Point, diameter: number, color: number) {
    const start = new Vector3(...a),
      end = new Vector3(...b)
    this.piece.position.lerpVectors(start, end, 0.5)
    this.piece.scale.set(diameter, start.distanceTo(end) + diameter * 0.12, diameter)
    this.piece.quaternion.setFromUnitVectors(up, end.sub(start).normalize())
    this.add('box', color)
  }

  lights(a: Point, b: Point, dip: number, count: number) {
    let prev = a
    for (let i = 1; i <= count; i++) {
      const t = i / count
      const next: Point = [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t - dip * 4 * t * (1 - t),
        a[2] + (b[2] - a[2]) * t,
      ]
      this.beam(prev, next, 0.032, petrol)
      if (i < count) this.shape('light', bulbs[i % bulbs.length], next[0], next[1] - 0.095, next[2], 0.15, 0.235, 0.15)
      prev = next
    }
  }

  finish() {
    const group = new Group()
    const colors = new Color()
    const lit = new MeshLambertMaterial({ vertexColors: true })
    const bright = new MeshBasicMaterial()
    for (const [key, parts] of this.parts) {
      const geo = templates[key](),
        p = geo.getAttribute('position')
      const mat = key === 'light' || key === 'pane' ? bright : lit
      // Slight reflected coolness and contact shading at the foot of each form.
      const shades: number[] = []
      for (let i = 0; i < p.count; i++) {
        const f = Math.max(0, 0.5 - p.getY(i))
        shades.push(1 - f * 0.21, 1 - f * 0.16, 1 - f * 0.08)
      }
      geo.setAttribute('color', new Float32BufferAttribute(shades, 3))
      const mesh = new InstancedMesh(geo, mat, parts.length)
      for (const [i, part] of parts.entries()) {
        mesh.setMatrixAt(i, part.matrix)
        part.tracked?.push({ mesh, index: i, matrix: part.matrix })
        mesh.setColorAt(i, colors.setHex(part.color))
      }
      group.add(mesh)
    }
    this.parts.clear()
    return group
  }
}

// A room is rebuilt when its owner places a new piece. Only Kit-made
// scenery goes here, never shared character meshes or their shadow material.
export function discardScenery(root: Group) {
  const materials = new Set<MeshBasicMaterial | MeshLambertMaterial>()
  root.traverse((node) => {
    if (node instanceof InstancedMesh) {
      node.geometry.dispose()
      materials.add(node.material)
      node.dispose()
    }
  })
  for (const material of materials) material.dispose()
  root.removeFromParent()
}
