import { Bone, Color, DoubleSide, LessDepth, ShaderMaterial, Skeleton, SkinnedMesh, Vector3, type Scene } from 'three'
import { trim } from './street-sprites'
import type { Fighter } from './street-fight'
import { clamp, ramp } from './actors-pose'
import type { Cue } from './ring-cast-moves'

// A moving dash exposes the fighter's *previous* joint transforms. Reusing the
// current pose translated backwards would leave a rigid clone in mid-air.
// Capture only the brief actions that need it, and only on full quality.
export function exposure(scene: Scene, source: SkinnedMesh, f: Fighter) {
  const root = source.parent!
  const { bones, boneInverses } = source.skeleton
  const count = 7
  const frames = Array.from({ length: count }, () => ({
    age: -99,
    point: new Vector3(),
    data: new Float32Array(bones.length * 16),
  }))
  const color = new Color(trim[f.id])
  let next = 0
  const sheets = [2, 5].map((delay) => {
    const anchor = new Vector3()
    const material = new ShaderMaterial({
      uniforms: { tint: { value: color }, anchor: { value: anchor }, strength: { value: 0 } },
      side: DoubleSide,
      forceSinglePass: true,
      transparent: true,
      depthWrite: true,
      depthFunc: LessDepth,
      vertexShader: `
       #include <common>
       #include <skinning_pars_vertex>
       uniform vec3 anchor;
       void main(){
         #include <skinbase_vertex>
         #include <begin_vertex>
         #include <skinning_vertex>
         vec4 v=modelViewMatrix*vec4(transformed,1.);
         // A single depth for the exposure keeps the figure translucent
         // even where several folds of cloth or locks of hair coincide.
         v.z=(viewMatrix*vec4(anchor,1.)).z;
         gl_Position=projectionMatrix*v;
       }`,
      fragmentShader: `
       uniform vec3 tint;
       uniform float strength;
       void main(){
         float scan=step(.5,fract(gl_FragCoord.y*.25));
         gl_FragColor=vec4(tint*(.53+.47*scan),strength*(.68+.32*scan));
         #include <colorspace_fragment>
       }`,
    })
    const limbs = bones.map(() => new Bone())
    const body = new SkinnedMesh(source.geometry, material)
    body.name = 'Delayed exposure'
    body.frustumCulled = false
    body.visible = false
    body.renderOrder = delay === 2 ? 2 : 1
    body.bind(new Skeleton(limbs, boneInverses), source.bindMatrix)
    scene.add(body)
    return { anchor, body, material, delay, limbs }
  })
  let last = -99
  return {
    draw(t: number, cue: Cue) {
      const roll = cue.arc === 'roll'
      const enabled =
        roll || f.swing?.signature || cue.arc === 'dash' || (f.skill === 'super' && f.swing && cue.arc !== 'none')
      if (!enabled) {
        for (const s of sheets) s.body.visible = false
        return
      }
      if (t - last > 7 || t < last) for (const snapshot of frames) snapshot.age = -99
      last = t
      const snap = frames[next]
      next = (next + 1) % count
      snap.point.copy(root.position)
      snap.age = t
      for (let j = 0; j < bones.length; j++) bones[j].matrixWorld.toArray(snap.data, 16 * j)
      for (const { body, material, anchor, delay, limbs } of sheets) {
        let captured = frames[(next + count - 1) % count]
        for (const frame of frames) {
          if (frame.age > t - delay || frame.age <= t - delay - 4) continue
          if (captured === snap || captured.age < frame.age) captured = frame
        }
        const distance = captured.point.distanceTo(root.position)
        const exposure = roll ? cue.charge * 2 : cue.flare
        const weight = (delay === 2 ? 0.37 : 0.25) * clamp(exposure) * ramp(0.04, 0.31, distance)
        body.visible = weight > 0.018 && distance < 1.6 && captured !== snap
        if (!body.visible) continue
        material.uniforms.strength.value = weight
        anchor.copy(captured.point)
        anchor.z -= 0.36 + 0.07 * delay
        for (let j = 0; j < limbs.length; j++) limbs[j].matrixWorld.fromArray(captured.data, 16 * j)
      }
    },
    dispose() {
      for (const s of sheets) {
        s.body.removeFromParent()
        s.body.skeleton.dispose()
        s.material.dispose()
      }
    },
  }
}
