import * as T from 'three'
import { Batch, type Vec } from './architecture-mesh'
import type { Port } from './tide'

// The new pier is lined up with the old receiver outside the playable
// quay. Neither tower is part of the passenger barge's generator choice.
const ink = 0x1b1734,
  steel = 0x495379,
  blue = 0x6786aa,
  cherry = 0xcc2954,
  scarlet = 0xff4a61,
  milk = 0xffdbbe,
  warm = 0xff9a5d,
  navy = 0x312944,
  aqua = 0x7affee
const phi = Math.PI * 2
const at = (r: number, h: number, n: number): Vec => [Math.cos((n * phi) / 18) * r, h, Math.sin((n * phi) / 18) * r]
function station(far: boolean) {
  const m = new Batch()
  function band(r: number, y: number, d: number, tint: number) {
    m.drum(0, y, 0, r, d, tint, 18)
  }
  function ring(r: number, y: number, w: number, tint: number) {
    for (let i = 0; i < 18; i++) m.beam(at(r, y, i), at(r, y, i + 1), w, tint)
  }
  function rail(y: number, r: number) {
    for (let i = 0; i < 18; i++) {
      m.beam(at(r, y, i), at(r, y + 0.58, i), 0.034, i % 3 === 0 ? scarlet : steel)
      if (i % 3 === 2) m.beam(at(r, y + 0.55, i), at(r, y + 0.55, i + 1), 0.027, milk)
    }
    ring(r, y + 0.53, 0.047, warm)
    ring(r, y + 0.27, 0.018, steel)
  }
  for (let i = 0; i < 18; i++) {
    const [x, , z] = at(2.3, 0, i)
    m.drum(x, -0.3, z, 0.29, 1.08, ink, 8)
    m.drum(x, 0.23, z, 0.302, 0.13, scarlet, 8)
    if (i % 2 === 0) m.beam(at(1.05, 2.4, i), at(2, 0.76, i), 0.145, steel, 5)
  }
  band(2.48, 0.63, 0.3, navy)
  band(2.56, 0.86, 0.092, warm)
  band(2.44, 0.95, 0.15, steel)
  rail(1.1, 2.38)
  // Inset galleries, painted ceramic bands and steel ligatures.
  band(1.63, 1.08, 0.56, ink)
  band(1.53, 1.53, 0.1, blue)
  for (let row = 0; row < 5; row++) {
    const r = 1.41 - row * 0.105,
      y = 1.61 + row * 0.98
    band(r, y, 0.935, row % 2 ? (far ? blue : cherry) : milk)
    band(r + 0.018, y + 0.9, 0.064, navy)
    band(r + 0.026, y + 0.854, 0.038, row % 2 ? scarlet : warm)
    for (let j = 0; j < 18; j += 3) {
      m.beam(at(r, y, j), at(r, y + 0.96, j), 0.029, ink)
      if ((j + row) % 3 === 1) {
        const p = (n: number, d: number) => at(r + 0.015, y + d, n)
        m.quad(p(j + 0.17, 0.18), p(j + 0.75, 0.18), p(j + 0.75, 0.7), p(j + 0.17, 0.7), ink)
        m.quad(p(j + 0.25, 0.26), p(j + 0.65, 0.26), p(j + 0.65, 0.6), p(j + 0.25, 0.6), far ? aqua : warm)
      }
    }
  }
  for (const i of [1, -1]) {
    m.beam([-1.67, 1.06, i * 0.231], [-1.16, 6.6, i * 0.231], 0.038, steel)
    m.beam([-1.61, 1.06, i * 0.231], [-1.1, 6.6, i * 0.231], 0.023, warm)
  }
  for (let n = 0; n < 19; n++) {
    const x = -1.67 + 0.025 * n
    m.beam([x, 1.28 + 0.277 * n, -0.24], [x, 1.28 + 0.277 * n, 0.24], 0.031, blue)
  }
  for (let i = 0; i < 18; i += 2) m.beam(at(1, 5.62, i), at(1.64, 6.56, i), 0.051, cherry)
  band(1.47, 6.38, 0.13, ink)
  band(1.77, 6.51, 0.19, navy)
  band(1.8, 6.66, 0.08, far ? warm : aqua)
  rail(6.75, 1.67)
  band(0.92, 6.73, 0.19, steel)
  band(0.74, 6.91, 0.37, ink)
  for (let i = 0; i < 18; i += 2) m.beam(at(0.8, 7.19, i), at(0.8, 8.35, i), 0.043, navy)
  for (const h of [7.28, 7.87, 8.21]) ring(0.805, h, 0.019, warm)
  band(1.09, 8.27, 0.1, ink)
  for (let i = 0; i < 18; i++)
    m.quad(at(1.11, 8.37, i), at(1.11, 8.37, i + 1), at(0.22, 8.99, i + 1), at(0.22, 8.99, i), i % 4 ? cherry : scarlet)
  band(0.19, 8.96, 0.21, steel)
  band(0.042, 9.1, 1.24, navy)
  band(0.068, 10.22, 0.13, scarlet)
  const mesh = new T.Mesh(m.finish(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  const optics = new Batch()
  optics.drum(0, -0.52, 0, 0.369, 0.98, 0xfffcf0, 16)
  for (let a = -4; a <= 4; a++) optics.drum(0, 0.1 * a, 0, 0.48 - Math.abs(a) * 0.015, 0.034, 0xfff2ae, 16)
  const lens = new T.Mesh(
    optics.finish(),
    new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, side: T.DoubleSide, fog: false })
  )
  lens.position.y = 7.76
  mesh.add(lens)
  const col = new T.Color(far ? 0xffcc79 : 0x91ffff)
  const lamp = { value: 0 }
  const ray = new T.Mesh(
    new T.CylinderGeometry(0.32, 4.35, 48, 20, 1, true).rotateZ(-Math.PI / 2).translate(-24, 0, 0),
    new T.ShaderMaterial({
      uniforms: { col: { value: col }, lamp },
      blending: T.AdditiveBlending,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform vec3 col;uniform float lamp;
   void main(){float ray=pow(v.y,2.)*(.084+.013*sin(75.*v.x)+.046*pow(v.y,7.));
   gl_FragColor=vec4(col,ray*lamp);}`,
    })
  )
  ray.position.copy(lens.position)
  ray.rotation.z = 0.035
  mesh.add(ray)
  const halo = new T.Mesh(
    new T.PlaneGeometry(6.85, 6.85),
    new T.ShaderMaterial({
      uniforms: { col: { value: col }, lamp },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v;void main(){v=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xyz+=vec3(position.xy,0.)*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec2 v;uniform vec3 col;uniform float lamp;void main(){
    float r=length(v);
    float h=pow(max(0.,1.-r),4.)+pow(max(0.,1.-abs(v.y)*18.),2.)*.43*max(0.,1.-r);
    gl_FragColor=vec4(col,h*lamp);
   }`,
    })
  )
  halo.position.copy(lens.position)
  mesh.add(halo)
  // The beam crawls on the final drive home, not tied to elapsed wall time.
  mesh.scale.setScalar(far ? 2.75 : 1)
  mesh.position.set(far ? 161 : 103, 0, far ? -34 : -14)
  return {
    mesh,
    update(p: Port, reduced: boolean) {
      const on = p.rangeLights >= (far ? 1 : 2)
      const angle = reduced ? (far ? -0.25 : 0.4) : Math.sin(p.clock * 0.76) * 0.79 + (far ? -0.4 : 0.13)
      lens.material.color.setHex(on ? 0xffffed : 0x5d456c)
      ray.visible = halo.visible = on
      ray.rotation.y = angle
      lamp.value = on ? (reduced ? 0.84 : 0.68 + 0.44 * Math.cos(angle * 2.7)) : 0
    },
  }
}
export function rangeLights(scene: T.Scene, reduced: boolean) {
  const a = station(true),
    b = station(false)
  scene.add(a.mesh, b.mesh)
  return (p: Port) => {
    a.mesh.visible = b.mesh.visible = p.x > -34
    if (a.mesh.visible) {
      a.update(p, reduced)
      b.update(p, reduced)
    }
  }
}
