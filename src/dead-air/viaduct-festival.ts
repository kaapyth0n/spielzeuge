import * as T from 'three'
import { rng } from './engine'
import type { Driver, Race } from './races'
import { clearWidth, roadFrame } from './viaduct-course'
import {
  art,
  gold,
  ice,
  ink,
  iron,
  lit,
  night,
  pink,
  sides,
  silver,
  snow,
  steel,
  type Kit,
  type Vec,
} from './viaduct-kit'

// The television gallery wraps around the run-out. It has a real reverse
// face so the camera crane can orbit the car after the timing line.
export function gallery(k: Kit, m: Kit, low: boolean) {
  const goal = k.race.finish
  const bulbs = lit(0xffcc88, 7)
  const ribbon = lit(0x54f7ef, 8)
  const plum = 0x5e2041
  const flags = art(12, 0xffdb9c, 4)
  k.place(goal)
  k.front(0, 6.935, -0.47, -16.19, 0.114, snow)
  k.front(0, 7.035, -0.476, -15.99, 1.63, flags)
  k.box(0, 6.908, -0.601, 5.25, 3.349, 1.119, ink)
  k.front(0, 7.102, -1.23, -4.95, 3.05, art(7, 0xffffff, 4))
  for (const d of sides) {
    k.front(d * 8.295, 1.89, -0.957, -0.86, 4.479, flags)
    k.front(d * 7.65, 0.351, -1.061, -0.237, 8.35, bulbs)
    k.front(d * 8.295, 8.964, -0.681, -1.25, 3.378, art(26, 0xffffff, 4))
    for (const z of [-1.57, 1.57]) {
      k.box(d * 7.145, 0.2, z, 0.36, 2.1, 0.69, ink)
      k.box(d * 7.145, 1.79, z, 0.34, 0.363, 0.731, ribbon)
      k.top(d * 7.145, 2.32, z, 0.372, 0.691, silver)
    }
  }
  // Banked portals and small ball-jointed stadium lights. Only the finish
  // gate itself reaches down towards the driving lanes.
  const stations = [-15, 13, 36, 59, 82, 105]
  for (const [j, gap] of stations.entries()) {
    const s = goal + gap
    const width = Math.max(clearWidth(k.race, s, 1), clearWidth(k.race, s, -1)) + 2.15
    k.place(s)
    m.place(s)
    for (const d of sides) {
      const x = d * width
      const base: Vec = [x, 0, 0],
        fold: Vec = [x * 1.03, 7.18, 0],
        top: Vec = [x * 0.79, 11.31, 0],
        centre: Vec = [0, 12.58, 0]
      k.beam(base, fold, 0.658, iron)
      k.beam(fold, top, 0.702, ink)
      k.beam([x * 1.18, 5.211, 0], top, 0.491, steel)
      k.beam([x * 1.122, 1.05, 0], [x, 6.2, 0], 0.28, plum)
      k.beam(top, centre, 0.434, ink)
      k.beam([x * 0.955, 7.04, 0], [x * 0.75, 10.96, 0], 0.152, ribbon)
      k.beam([x * 0.755, 11, 0], [0, 12.188, 0], 0.109, j % 2 ? pink : ice)
      k.beam([x - d * 0.453, 0, 0], [x - d * 0.117, 7.13, 0], 0.169, bulbs)
      k.box(x * 0.821, 9.64, 0.24, 2.57, 0.82, 0.914, ink, true)
      for (const q of sides) {
        for (let l = -1; l <= 1; l++) k.front(x * 0.821 + l * 0.731, 9.77, 0.72 * q, 0.615, 0.54, bulbs)
        k.front(x, 3.87, 0.511 * q, 2.479, 1.943, flags)
        k.front(x, 5.821, 0.535 * q, 2.479, 0.136, snow)
      }
      // A hanging race number and the pairs of flags are outside the
      // silhouette of the car on the low angle camera.
      k.box(d * 7.81, -1.528, 0, 0.283, 7.93, 0.36, iron)
      const shade = (j + d) % 3 ? flags : art(7, 0xffffff, 4)
      m.at(d * 7.81, 4.47, 0, d * 0.28, () =>
        m.spin(8, () => {
          m.front(d * 1.415, 0, 0.083, 2.764, 1.68, shade)
          m.front(d * 1.407, 1.665, 0.083, 2.761, 0.119, ribbon)
        })
      )
      if (!low)
        for (let l = 0; l < 7; l++) {
          const a = l * 0.141,
            b = a + 0.139
          k.beam([x * (1.027 - 0.237 * a), 7.3 + 4 * a, 0], [x * (1.21 - 0.421 * b), 7.3 + 4 * b, 0], 0.126, silver)
        }
      k.box(d * 7.29, -3.76, 0, 0.791, 4.67, 1.29, iron)
      k.box(d * 7.22, 0.911, 0, 0.658, 0.47, 1.053, gold)
    }
    const a = roadFrame(k.race, s),
      b = roadFrame(k.race, s + 23)
    if (j === 0 || j === stations.length - 1) continue
    k.stage(s)
    for (const d of sides) {
      k.rail(a, b, d * 7.177, -1.32, d * 7.17, 0.327, night)
      k.rail(a, b, d * 7.122, 0.301, d * 7.121, 0.567, ribbon)
      k.rail(a, b, d * 7.124, -0.124, d * 7.125, 0.177, flags)
      k.rail(a, b, d * 7.161, 0.768, d * 7.161, 0.849, snow)
      k.rail(a, b, d * 8.708, 11.41, d * 8.759, 11.548, bulbs)
      if (!low)
        for (let l = 0; l < 7; l++) {
          const q = roadFrame(k.race, s + l * 3.23)
          k.rail(q, roadFrame(k.race, s + l * 3.23 + 1.482), d * 7.084, 0.321, d * 7.081, 0.541, l % 2 ? gold : pink)
        }
    }
  }
}

// A bank of small launchers fires cut metallic tape as the driver crosses.
// Every piece starts at an actual emitter, banks in the air under drag and
// drops behind the car. Ticks are replayable and independent per viewport.
export function streamers(scene: T.Scene, race: Race, low: boolean) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return
  const waves = [-2, 13, 36, 59, 82, 105]
  const count = waves.length * (low ? 66 : 168)
  const random = rng(731)
  const source: number[] = [],
    shot: number[] = [],
    dye: number[] = []
  const point = new T.Vector3(),
    color = new T.Color()
  const colors = [0xff3d8e, 0x93f8ff, 0xffffee, 0xffffdd, 0xffbd41, 0xff9120, 0xa882ff]
  for (let i = 0; i < count; i++) {
    const j = i % waves.length,
      d = random() > 0.5 ? 1 : -1
    point.set((j ? 7.42 : 7.145) * d, 1.34, 0).applyMatrix4(roadFrame(race, race.finish + waves[j]))
    source.push(...point.toArray(), j * 0.287 + random() * 0.208)
    shot.push(d * (random() * 12.1 - 9.17), 7.77 + random() * 11.33, random() * 14 - 9.8, random())
    color.setHex(colors[Math.floor(random() * colors.length)])
    dye.push(color.r, color.g, color.b)
  }
  const geo = new T.InstancedBufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  geo.setAttribute('launch', new T.InstancedBufferAttribute(new Float32Array(source), 4))
  geo.setAttribute('speed', new T.InstancedBufferAttribute(new Float32Array(shot), 4))
  geo.setAttribute('tint', new T.InstancedBufferAttribute(new Float32Array(dye), 3))
  geo.instanceCount = count
  const moment = { value: 0 }
  const mat = new T.ShaderMaterial({
    uniforms: { moment },
    side: T.DoubleSide,
    vertexShader: `
    attribute vec4 launch, speed;
    attribute vec3 tint;
    uniform float moment;
    varying vec3 color;
    void main(){
      float t=moment-launch.w;
      vec3 p=launch.xyz+speed.xyz*t;
      p.x+=sin(t*6.+speed.w*7.)*.4;
      p.y-=t*t*6.78;
      float angle=t*(12.+speed.w*6.2)+speed.w*11.4;
      vec2 side=vec2(cos(angle),sin(angle));
      vec2 shift=side*position.x*(.021+.039*abs(cos(angle*.72)))+.109*vec2(-side.y,side.x)*position.y;
      float visible=step(.0,t)*smoothstep(launch.y-1.,launch.y+.3,p.y)*(1.-smoothstep(1.42,2.64,t));
      vec4 view=viewMatrix*vec4(p,1.);
      view.xy+=visible*shift*smoothstep(.72,2.26,-view.z);
      gl_Position=projectionMatrix*view;
      color=tint*(.611+abs(sin(angle*.83))*.62);
    }`,
    fragmentShader: `
    varying vec3 color;
    void main(){
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.name = 'Aurora • photo finish'
  scene.add(mesh)
  return {
    update(s: number, t: number, pilot?: Driver & { arrived?: number }) {
      moment.value = pilot?.arrived == null ? (s - race.finish) / 49 : (t - pilot.arrived) / 60
      mesh.visible = s >= race.finish - 1 && moment.value >= 0 && moment.value < 4.4
    },
    dispose() {
      mesh.removeFromParent()
      geo.dispose()
      mat.dispose()
    },
  }
}
