import * as T from 'three'
import { aqua, Batch, dark, edge, gold, ink, iron, pink, sides, white, type Vec } from './architecture-mesh'
import { model } from './traffic'
import type { Sky } from './surge-scene-sky'

const orange = 0xee542e,
  marine = 0x143566,
  porcelain = 0xbeb9d1,
  sodium = 0xffd484
const quarter = Math.PI * 0.5

// The east and north roads end in deep water. Railings follow the limits of
// the navigable quay. X is along the wall, +Z points towards the city.
function seawall(radius: number, even: boolean) {
  const b = new Batch()
  const n = 2 * Math.ceil(radius / 4.15),
    length = (radius * 2) / n
  for (let i = 0; i < n; i++) {
    const x = -radius + length * i
    if (even && Math.abs(x + length * 0.5) < 7.79) continue
    const paint = i % 4 ? edge : orange
    b.box(x + length * 0.5, 0, 0, length - 0.024, 0.233, 0.333, iron)
    b.front(x + length * 0.5, 0.144, 0.17, length - 0.17, 0.048, paint)
    b.box(x, 0, 0, 0.19, 0.913, 0.242, dark)
    b.box(x, 0.794, 0, 0.203, 0.149, 0.257, paint)
    b.beam([x, 0.882, 0], [x + length, 0.882, 0], 0.052, iron)
    b.beam([x, 0.674, 0], [x + length * 0.5, 0.442, 0.07], 0.029, ink)
    b.beam([x + length * 0.5, 0.442, 0.07], [x + length, 0.674, 0], 0.029, ink)
    if (i % 3 === 0) {
      b.box(x, 0.941, 0, 0.159, 0.112, 0.162, i % 2 ? pink : aqua)
      b.box(x, 0.681, 0.09, 0.38, 0.081, 0.21, dark)
      for (let j = 0; j < 4; j++)
        b.beam([x + 0.09 + j * 0.49, 0.367, 0.2], [x + 0.497 + j * 0.49, 0.748, 0.209], 0.084, j % 2 ? gold : ink)
    }
    if (i % 9 === 1) {
      // A cadmium float and the staff of a tide gauge.
      b.drum(x + 0.47, 0.0, -3.18, 0.56, 0.52, orange, 8)
      b.drum(x + 0.47, 0.51, -3.18, 0.34, 0.11, gold, 8)
      b.box(x + 0.47, 0.61, -3.18, 0.152, 2.1, 0.147, ink)
      for (let j = 0; j < 8; j++) b.front(x + 0.47, 0.649 + j * 0.25, -3.101, 0.134, 0.188, j % 2 ? white : orange)
      b.box(x + 0.47, 2.57, -3.18, 0.239, 0.21, 0.23, pink)
    }
  }
  return model(b)
}

function gantry(b: Batch) {
  b.box(0, 0, 0, 9.3, 0.81, 4.45, dark)
  b.box(0, 0.343, 0, 9.44, 0.115, 4.51, orange)
  for (const d of sides) {
    for (const f of sides) {
      b.beam([d * 3, 0.74, f * 1.72], [d * 0.63, 6.17, f * 0.786], 0.294, iron)
      b.box(d * 3, 0.63, f * 1.72, 0.84, 0.83, 0.68, marine)
      b.front(d * 3, 1.289, f * 2.08, 0.731, 0.08, aqua)
    }
    b.beam([0, 5.86, d * 0.7], [-2.08, 14.1, d * 0.39], 0.241, iron)
    b.beam([-5, 7.4, d * 0.6], [-2.08, 14.1, d * 0.39], 0.056, gold)
    b.beam([-2.08, 14.1, d * 0.39], [12, 11.73, d * 0.36], 0.059, gold)
    b.beam([-2.7, 6.8, d * 0.7], [13.2, 11.76, d * 0.31], 0.187, orange)
    b.beam([-2.7, 7.62, d * 0.7], [13.2, 12.58, d * 0.31], 0.117, edge)
    for (let i = 0; i < 13; i++) {
      const x = -2.7 + i * 1.23,
        y = 6.8 + i * 0.383,
        z = d * (0.7 - i * 0.03)
      b.beam([x, y + (i % 2 ? 0.82 : 0), z], [x + 1.23, y + 0.383 + (i % 2 ? 0 : 0.82), z], 0.101, iron)
    }
  }
  b.drum(0, 5.86, 0, 1.52, 0.62, iron)
  b.box(-1.54, 6.39, 0, 7.5, 1.11, 1.82, dark)
  b.box(1.13, 6.83, 0, 2.13, 1.84, 2.49, orange)
  b.box(1.46, 7.49, 0, 1.57, 0.745, 2.54, sodium)
  b.box(-4.11, 5.71, 0, 2, 2.01, 2.7, marine)
  for (let i = 0; i < 7; i++) b.box(-4.95 + i * 0.279, 6.61, 0, 0.158, 0.791, 2.77, gold)
  b.box(-2.08, 14.08, 0, 0.312, 0.31, 0.29, pink)
  b.box(13.13, 12.49, 0, 0.249, 0.207, 0.66, aqua)
  for (const x of [10.6, 11.13]) b.beam([x, 11.1, 0], [x, 4.33, 0], 0.041, ink)
  b.box(10.855, 4, 0, 0.916, 0.66, 0.5, orange)
  b.beam([10.855, 4.15, 0], [10.855, 3.54, 0], 0.11, ink)
  b.beam([10.855, 3.54, 0], [10.51, 3.39, 0], 0.11, ink)
}

// A patrol cutter. Its sides taper in three bands. No textures are allocated
// for the distant flotilla, all four launches share this geometry.
function rescue() {
  const b = new Batch()
  const contours = [
    [-6, 1.41, 0.03],
    [-4.8, 1.68, 0],
    [2.67, 1.68, 0.0],
    [5.01, 1.12, 0.32],
    [6.9, 0.05, 0.79],
  ]
  const vertex = (j: number, d: number, h: number): Vec => {
    const [x, z, r] = contours[j]
    return [x - (j === 4 ? 1.13 : 0) * Math.max(0, 1 - h), -0.28 + h + r * h * 0.7, z * d]
  }
  for (const d of sides) {
    for (let j = 0; j < 4; j++) {
      const band = (l: number, h: number, color: number) =>
        b.quad(vertex(j, d, l), vertex(j + 1, d, l), vertex(j + 1, d, h), vertex(j, d, h), color)
      band(0, 0.48, marine)
      band(0.48, 0.59, white)
      band(0.59, 1.3, orange)
      band(1.3, 1.44, ink)
      if (d > 0)
        b.quad(vertex(j, 1, 1.44), vertex(j + 1, 1, 1.44), vertex(j + 1, -1, 1.44), vertex(j, -1, 1.44), iron)
    }
    for (let i = 0; i < 5; i++) {
      const x = -4.31 + i * 1.59
      b.box(x, 0.729, d * 1.688, 0.386, 0.421, 0.17, ink)
      b.beam([x, 1.13, d * 1.529], [x, 1.69, d * 1.529], 0.039, edge)
    }
    b.beam([-4.29, 1.69, d * 1.529], [2.05, 1.69, d * 1.529], 0.047, edge)
    b.front(-0.37, 0.844, d * 1.689, 3.51, 0.071, aqua)
  }
  b.box(-5.903, 0.016, 0, 0.221, 1.17, 2.856, ink)
  b.box(-0.61, 1.082, 0, 4.65, 1.11, 2.61, porcelain)
  b.box(-0.15, 2.13, 0, 3.15, 0.88, 2.51, orange)
  b.box(0.017, 2.346, 0, 2.92, 0.557, 2.56, sodium)
  b.box(-0.14, 2.98, 0, 3.438, 0.189, 2.88, dark)
  for (const f of sides) {
    for (const x of [-1.25, -0.52, 0.14, 0.81, 1.413]) b.box(x, 2.32, f * 1.3, 0.076, 0.658, 0.067, ink)
    for (let k = 0; k < 4; k++) b.front(k * 0.9 - 1.944, 1.39, f * 1.315, 0.67, 0.322, marine)
    b.box(0.58, 3.19, f * 1.23, 0.26, 0.23, 0.26, f === 1 ? pink : aqua)
    b.beam([-1.83, 3.059, f * 0.96], [-2.05, 5.17, 0], 0.076, iron)
  }
  b.box(1.45, 3.156, 0, 0.312, 0.487, 1.32, iron)
  b.box(1.61, 3.277, 0, 0.254, 0.273, 1.04, white)
  b.box(-1.94, 3.126, 0, 0.129, 2.72, 0.126, dark)
  b.box(-1.94, 5.19, 0, 1.27, 0.146, 0.24, edge)
  b.box(-1.94, 5.77, 0, 0.162, 0.213, 0.162, pink)
  b.drum(-0.78, 3.132, 0.27, 0.374, 0.626, iron, 8)
  b.drum(-0.78, 3.729, 0.27, 0.383, 0.18, orange, 8)
  return model(b)
}

function searchlight(sky: Sky) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      uniforms: { ...sky.at },
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
    varying vec2 uv0;
    varying float alpha;
    void main(){
      uv0=vec2(uv.x*2.-1.,uv.y);
      vec4 beam=modelViewMatrix*vec4(vec3(43.*uv.y,-3.32*uv.y,0.),1.);
      vec2 axis=(modelViewMatrix*vec4(vec3(1.,-.08,.0),.0)).xy;
      beam.xy+=vec2(axis.y,-axis.x)/max(.001,length(axis))*uv0.x*(.52+uv.y*4.8);
      alpha=1.-smoothstep(27.,73.,-beam.z);
      gl_Position=projectionMatrix*beam;
    }`,
      fragmentShader: `
    uniform vec4 fronts;
    varying vec2 uv0;
    varying float alpha;
    void main(){
      float a=1.-smoothstep(.0,.98,abs(uv0.x));
      float b=1.-smoothstep(.0,1.,uv0.y);
      float intensity=a*a*b*b*alpha*(.22+.22*fronts.x+.16*fronts.y);
      gl_FragColor=vec4(vec3(.58,.8,1.)*intensity,1.);
      #include <colorspace_fragment>
    }`,
    })
  )
  mesh.material.forceSinglePass = true
  mesh.frustumCulled = false
  mesh.position.set(1.68, 3.368, 0)
  return mesh
}

export function harbour(scene: T.Scene, sky: Sky) {
  const wall = seawall(93.15, false),
    side = seawall(84.18, true)
  const ship = rescue(),
    light = searchlight(sky)
  const fleet: { even: boolean; dir: number; yaw: number; boat: T.Mesh; ray: T.Mesh }[] = []
  for (let i = 0; i < 4; i++) {
    const even = i % 2 === 0
    const dir = i < 2 ? 1 : -1
    const pier = (even ? side : wall).clone()
    const yaw = quarter * (even ? dir : dir - 1)
    const x = even ? -93.17 * dir : 0,
      z = even ? 0 : -84.163 * dir
    pier.position.set(x, 0, z)
    pier.rotation.y = yaw
    const cranes = new Batch()
    for (const a of [-1, 1]) {
      cranes.origin({ x: a * (even ? 30 : 57), z: -44, yaw: a > 0 ? Math.PI - 0.158 : 0.28 })
      gantry(cranes)
    }
    pier.add(model(cranes))
    const boat = ship.clone()
    const ray = new T.Mesh(light.geometry, light.material)
    ray.position.copy(light.position)
    ray.frustumCulled = false
    boat.add(ray)
    fleet.push({ even, dir, yaw, boat, ray })
    scene.add(pier, boat)
  }
  return () => {
    const time = sky.at.moment.value
    const energy = sky.at.fronts.value.x
    for (const [i, { boat, ray, even, dir, yaw }] of fleet.entries()) {
      const phase = time * 0.047 + i * 2.17
      const x = Math.sin(phase) * (even ? 73 : 84),
        z = 18 + 3.1 * Math.cos(phase * 1.8)
      boat.position.set(
        even ? -dir * (93 + z) : dir * x,
        0.04 + Math.sin(time * 1.83 + i) * (0.082 + energy * 0.14),
        even ? -dir * x : -dir * (84 + z)
      )
      const face = Math.atan2(0.119, Math.cos(phase))
      boat.rotation.set(
        (0.039 + energy * 0.091) * Math.sin(time * 1.67 + i),
        yaw + face,
        0.023 * Math.cos(time * 2.33 + i),
        'YXZ'
      )
      ray.rotation.y = Math.sin(i + time * 0.73) * 0.57 - 0.14
    }
  }
}
