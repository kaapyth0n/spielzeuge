import {
  Bone,
  BoxGeometry,
  BufferGeometry,
  Color,
  ConeGeometry,
  Euler,
  Float32BufferAttribute,
  Group,
  Matrix3,
  Matrix4,
  MeshLambertMaterial,
  Skeleton,
  SkinnedMesh,
  Sphere,
  SphereGeometry,
  Uint8BufferAttribute,
  Vector3,
} from 'three'

// Each toy is a single draw call. A piece has one rigid joint, so the blocks
// keep their shape at the knees and elbows, even in a deep riding pose.
const box = new BoxGeometry()
const softBox = new BoxGeometry(1, 1, 1, 3, 3, 3)
const egg = new SphereGeometry(0.5, 10, 7)
const bead = new SphereGeometry(0.5, 8, 5)
const cone = new ConeGeometry(0.5, 1, 7)

export function tint(color: string, light: number) {
  return '#' + new Color(color).multiplyScalar(light).getHexString()
}

// Move the outer grid onto the bevel. Store only corner signs in the
// template so the same grid can produce any size and radius.
const signs = softBox.getAttribute('position')
const directions = softBox.getAttribute('normal')
for (let i = 0; i < signs.count; i++) {
  const corner = new Vector3().fromBufferAttribute(signs, i)
  const normal = corner.clone()
  for (const axis of ['x', 'y', 'z'] as const) {
    corner[axis] = Math.sign(corner[axis])
    normal[axis] = Math.abs(normal[axis]) > 0.3 ? corner[axis] : 0
  }
  normal.normalize()
  signs.setXYZ(i, corner.x, corner.y, corner.z)
  directions.setXYZ(i, normal.x, normal.y, normal.z)
}

export class Figure {
  private bones: Bone[] = []
  private points: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  private joints: number[] = []
  private weights: number[] = []

  // Positions here and in the primitives are in the same rest-pose space.
  joint(parent: Bone | null, x: number, y: number, z: number) {
    const bone = new Bone()
    bone.position.set(x, y, z)
    if (parent) {
      parent.worldToLocal(bone.position)
      parent.add(bone)
    }
    this.bones.push(bone)
    return bone
  }

  private add(
    template: BufferGeometry,
    bone: Bone,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roll: number,
    pitch: number,
    yaw: number,
    bevel = 0,
  ) {
    const index = template.index!
    const start = this.points.length / 3
    for (let i = 0; i < index.count; i++) this.indices.push(start + index.getX(i))
    const joint = this.bones.indexOf(bone)
    const rgb = new Color(color)
    const p = template.getAttribute('position')
    const n = template.getAttribute('normal')
    const v = new Vector3(),
      normal = new Vector3()
    const rotation = new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromEuler(new Euler(pitch, yaw, roll)))
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      normal.fromBufferAttribute(n, i)
      if (bevel) {
        v.set(v.x * (w / 2 - bevel), v.y * (h / 2 - bevel), v.z * (d / 2 - bevel)).addScaledVector(normal, bevel)
      } else {
        v.set(v.x * w, v.y * h, v.z * d)
        normal.set(normal.x / w, normal.y / h, normal.z / d).normalize()
      }
      v.applyMatrix3(rotation)
      normal.applyMatrix3(rotation)
      this.points.push(v.x + x, v.y + y, v.z + z)
      this.normals.push(normal.x, normal.y, normal.z)
      this.colors.push(rgb.r, rgb.g, rgb.b)
      this.joints.push(joint, 0, 0, 0)
      this.weights.push(1, 0, 0, 0)
    }
  }

  box(
    bone: Bone,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    bevel = 0,
    roll = 0,
    pitch = 0,
    yaw = 0,
  ) {
    this.add(
      bevel ? softBox : box,
      bone,
      color,
      x,
      y,
      z,
      w,
      h,
      d,
      roll,
      pitch,
      yaw,
      Math.min(bevel, w * 0.49, h * 0.49, d * 0.49),
    )
  }

  oval(
    bone: Bone,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roll = 0,
    pitch = 0,
    yaw = 0,
  ) {
    this.add(Math.max(w, h, d) > 0.3 ? egg : bead, bone, color, x, y, z, w, h, d, roll, pitch, yaw)
  }

  point(
    bone: Bone,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roll = 0,
    pitch = 0,
    yaw = 0,
  ) {
    this.add(cone, bone, color, x, y, z, w, h, d, roll, pitch, yaw)
  }

  star(bone: Bone, color: string, x: number, y: number, z: number, size: number) {
    for (let i = 0; i < 5; i++) {
      const t = i * Math.PI * 0.4
      this.point(
        bone,
        color,
        x - Math.sin(t) * size * 0.2,
        y + Math.cos(t) * size * 0.2,
        z,
        size * 0.57,
        size * 0.62,
        size * 0.25,
        t,
      )
    }
  }

  finish() {
    const geometry = new BufferGeometry()
    geometry.setIndex(this.indices)
    geometry.setAttribute('position', new Float32BufferAttribute(this.points, 3))
    geometry.setAttribute('normal', new Float32BufferAttribute(this.normals, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(this.colors, 3))
    geometry.setAttribute('skinIndex', new Uint8BufferAttribute(this.joints, 4))
    geometry.setAttribute('skinWeight', new Uint8BufferAttribute(this.weights, 4))
    const root = new Group()
    const material = new MeshLambertMaterial({ vertexColors: true })
    const mesh = new SkinnedMesh(geometry, material)
    root.add(mesh)
    mesh.add(this.bones[0])
    const skeleton = new Skeleton(this.bones)
    mesh.bind(skeleton)
    // Keep an allowance for jumping arms and swishing tails without scanning
    // thousands of posed vertices during frustum culling.
    geometry.computeBoundingSphere()
    const sphere = geometry.boundingSphere!
    mesh.boundingSphere = new Sphere(sphere.center.clone(), sphere.radius + 0.45)
    mesh.castShadow = true
    function dispose() {
      root.removeFromParent()
      skeleton.dispose()
      geometry.dispose()
      material.dispose()
    }
    return { root, dispose }
  }
}
