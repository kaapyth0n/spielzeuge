import * as T from 'three'
import { roadFrame } from './viaduct-course'
import type { Race } from './races'

export type WetRoad = ReturnType<typeof wetRoad>
export const roadMirrors = new WeakMap<T.Scene, WetRoad>()
type Span = (start: number, end: number) => void

// The mirror is local to the current bank of the road. It borrows the
// nearest index pages and the cars' existing distance meshes. No additional
// buffers per car, picture per player, lights, sky or post-processing.
export function wetRoad(race: Race, low: boolean) {
  if (low) return
  const scene = new T.Scene()
  const origin = new T.Vector3(),
    normal = new T.Vector3()
  const plane = { value: new T.Vector4() }
  const frame = new T.WebGLRenderTarget(384, 176, { depthBuffer: true })
  const asphalt = { mirrored: { value: 0 }, pool: { value: frame.texture } }
  const district: { geo: T.BufferGeometry; range: Span; start: number; count: number; mat: T.ShaderMaterial }[] = []
  const clear = new T.Color()
  const cars: (T.Mesh | undefined)[] = []
  const coat = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `
    attribute vec4 enamel;
    varying vec3 tint;
    void main(){
      float mode=enamel.a;
      vec3 color=sqrt(enamel.rgb);
      tint=color*(mode>=5.&&mode<=8.?1.86:.66);
      if(mode==7.||mode==8.)tint.g*=.37;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec3 tint;
    void main(){gl_FragColor=vec4(tint,1.);}
    `,
  })
  let at = 0,
    back = false
  scene.matrixAutoUpdate = false
  return {
    asphalt,
    plane,
    add(geo: T.BufferGeometry, range: Span, mat: T.ShaderMaterial) {
      const mesh = new T.Mesh(geo, mat)
      mesh.frustumCulled = false
      scene.add(mesh)
      district.push({ geo, range, start: 0, count: 0, mat })
    },
    view(s: number, reverse: boolean) {
      at = s
      back = reverse
      asphalt.mirrored.value = 0
    },
    reflect(renderer: T.WebGLRenderer, camera: T.Camera, garage?: T.Group[]) {
      const grade = roadFrame(race, at)
      origin.setFromMatrixPosition(grade)
      normal.setFromMatrixColumn(grade, 1)
      const { x, y, z } = normal
      const d = -normal.dot(origin)
      plane.value.set(x, y, z, d)
      scene.matrix.set(
        1 - 2 * x * x,
        -2 * x * y,
        -2 * x * z,
        -2 * x * d,
        -2 * y * x,
        1 - 2 * y * y,
        -2 * y * z,
        -2 * y * d,
        -2 * z * x,
        -2 * z * y,
        1 - 2 * z * z,
        -2 * z * d,
        0,
        0,
        0,
        1
      )
      scene.matrixWorldNeedsUpdate = true
      for (const car of cars) if (car) car.visible = false
      for (let i = 0; i < (garage?.length || 0); i++) {
        const source = garage![i]
        if (!source.visible || Math.abs(race.cars[i].s - at) > 38) continue
        let image = cars[i]
        if (!image) {
          const lod = source.children.find((g): g is T.LOD => g instanceof T.LOD)
          const shape = lod?.levels.at(-1)?.object
          if (!(shape instanceof T.Mesh) || !shape.geometry.hasAttribute('enamel')) continue
          image = cars[i] = new T.Mesh(shape.geometry, coat)
          scene.add(image)
        }
        image.visible = true
        image.position.copy(source.position)
        image.quaternion.copy(source.quaternion)
        image.scale.copy(source.scale)
      }
      const target = renderer.getRenderTarget()
      const alpha = renderer.getClearAlpha()
      renderer.getClearColor(clear)
      for (const districtPart of district) {
        const { start, count } = districtPart.geo.drawRange
        districtPart.start = start
        districtPart.count = count
        districtPart.range(at - (back ? 90 : 23), at + (back ? 23 : 90))
      }
      try {
        renderer.setRenderTarget(frame)
        renderer.setClearColor(0, 0)
        renderer.render(scene, camera)
        asphalt.mirrored.value = 1
      } finally {
        for (const { geo, start, count } of district) geo.setDrawRange(start, count)
        renderer.setClearColor(clear, alpha)
        renderer.setRenderTarget(target)
      }
    },
    dispose() {
      for (const { mat } of district) mat.dispose()
      frame.dispose()
      coat.dispose()
      scene.clear()
    },
  }
}
