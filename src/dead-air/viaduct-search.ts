import * as T from 'three'
import { half, rise } from './viaduct-course'
import type { Race } from './races'
import type { Day } from './viaduct-sky'

// Narrow camera-facing shafts in the suspended water vapour. The spots on
// the banked surface use the same end points, including on the relay leg.
export function searchlights(scene: T.Scene, race: Race, day: Day) {
  const pos: number[] = [],
    indices: number[] = []
  for (const d of [-1, 1]) {
    const j = pos.length / 3
    pos.push(-1, 0, d, 1, 0, d, 1, 1, d, -1, 1, d)
    indices.push(j, j + 1, j + 2, j, j + 2, j + 3)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(indices)
  const bridge = { value: new T.Vector3() }
  const mat = new T.ShaderMaterial({
    uniforms: { bridge, beam: day.uniforms.beam },
    blending: T.AdditiveBlending,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexShader: `
    uniform vec4 beam;
    uniform vec3 bridge;
    varying vec2 axis;
    void main(){
      vec3 a=bridge+vec3(position.z*6.92,-12.43,.95);
      vec3 b=vec3(position.z>0.?beam.z:beam.x,bridge.y-24.5,position.z>0.?beam.w:beam.y);
      vec3 sight=normalize(cameraPosition-a);
      vec3 side=normalize(cross(sight,b-a));
      float u=position.y*1.527;
      vec3 world=mix(a,b,u)+side*position.x*(.852+u*3.13);
      axis=vec2(position.x,u);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader: `
    varying vec2 axis;
    void main(){
      float reach=clamp(1.-axis.y*.65,0.,1.);
      float cone=1.-abs(axis.x);
      float filaments=.65+.35*sin(axis.x*28.);
      gl_FragColor=vec4(.321,.867,1.,cone*(reach*.284+.073*filaments)+.47*pow(reach*cone,8.));
      #include <colorspace_fragment>
    }`,
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.name = 'Aurora • harbour patrol'
  scene.add(mesh)
  return {
    update(s: number) {
      const centre = s > 3000 && race.relay ? 3872 : 1394
      const { beam, time } = day.uniforms
      mesh.visible = Math.abs(s - centre) < 251
      if (!mesh.visible) return
      const t = time.value
      const near = centre - 18 + Math.cos(t * 1.12) * 19
      const far = centre - 26 + Math.sin(t * 1.59) * 13
      const sweep = Math.sin(t * 0.922) * 7.5
      bridge.value.set(
        race.course(centre) * half + Math.sin(t * 0.486 - 10) * 21,
        rise(centre) + 24.5 + 1.29 * Math.sin(t * 0.95),
        -centre
      )
      beam.value.set(race.course(near) * half - 5.67 + sweep, -near, race.course(far) * half + 5.67 + sweep, -far)
    },
    dispose() {
      mesh.removeFromParent()
      geo.dispose()
      mat.dispose()
    },
  }
}
