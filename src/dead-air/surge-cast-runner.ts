import * as T from 'three'
import { createActor, actionPose, type ActionMotion } from './actors'
import type { Surge } from './surge-model'
import { colors } from './surge-sim'
import { outfit } from './surge-cast-outfit'

const cap = (x: number) => Math.max(0, Math.min(x, 1))

// Keep the per-pixel ink and the full street face shader. Only this instance
// receives reflective rescue bands and the wash of a strike or a shield.
export function runner(scene: T.Scene, id: number, low: boolean, reduced: boolean, hero: T.Vector3) {
  const actor = createActor(id)
  const { root, body } = actor
  const mesh = body.pelvis.parent as T.SkinnedMesh
  const signal = new T.Vector4()
  const kit = outfit(mesh, id, body)
  mesh.geometry = kit
  const base = mesh.material as T.ShaderMaterial
  const mat = base.clone()
  mat.uniforms.inkTransfer.value = base.uniforms.inkTransfer.value
  mat.uniforms.signal = { value: signal }
  mat.uniforms.hero = { value: hero }
  mat.uniforms.localPlayer = { value: 1 }
  mat.vertexShader = mat.vertexShader
    .replace('varying vec3 vBind;', 'varying vec3 vBind; varying vec3 eye;')
    .replace('vBind = position;', 'vBind = position; eye=mvPosition.xyz;')
  mat.uniforms.team = { value: new T.Color(colors[id]) }
  mat.fragmentShader = mat.fragmentShader
    .replace(
      'uniform sampler2D inkTransfer;',
      'uniform sampler2D inkTransfer; uniform vec4 signal; uniform vec3 team; uniform float localPlayer; uniform vec3 hero; varying vec3 eye;'
    )
    .replace(
      'gl_FragColor = vec4(paint, 1.0);',
      `
      if(localPlayer<.5&&cameraPosition.y>0.){
        vec3 axis=(viewMatrix*vec4(hero,1.)).xyz;
        float projection=dot(eye,axis)/max(.001,dot(axis,axis));
        float radial=length(eye-projection*axis);
        float mask=(1.-smoothstep(.42,.93,radial))*(1.-smoothstep(.88,.99,projection));
        mask=max(mask,1.-smoothstep(.41,1.85,-eye.z));
        if(mask>.001&&fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<mask*.947)discard;
      }
      if(vPaint.a>1.91)paint=vPaint.a>2.21?vec3(1.,.98,.92):team*(.91+.31*key);
      float rimmed=pow(1.-clamp(abs(n.z),0.,1.),1.69);
      paint+=team*(.08+.22*signal.x+.61*signal.y+.53*signal.w)*rimmed;
      paint+=team*(signal.y*.14+signal.w*.19);
      paint=mix(paint,vec3(1.38,.116,.133),.64*signal.z);
      gl_FragColor = vec4(paint, 1.0);`
    )
  mesh.material = mat
  scene.add(root)
  const state: ActionMotion = { dt: 0, progress: 0, move: 'idle', reduced: low || reduced }
  const look = { x: 0, y: 1.55, z: 0 }
  const feet = [new T.Vector3(), new T.Vector3()]
  let wasVisible = false
  let velocity = 0
  function update(sim: Surge, t: number, dt: number) {
    const p = sim.runners[id]
    root.visible = !!p && !p.voted
    if (!root.visible) {
      wasVisible = false
      return
    }
    // Steering against an obstacle can leave the commanded speed high.
    // Use observed travel as well so the gait settles instead of freezing midair.
    const ds = Math.hypot(p.x - root.position.x, p.z - root.position.z)
    const speed = wasVisible && dt > 0 && ds < 1.4 ? Math.min(Math.abs(p.speed), ds / dt) : Math.abs(p.speed)
    velocity = speed
    root.position.set(p.x, 0.011, p.z)
    root.rotation.y = p.yaw
    state.move = speed > 0.36 ? 'run' : 'idle'
    state.speed = speed
    state.dt = wasVisible ? dt : 0
    state.progress = 0
    state.ko = false
    state.strafe = p.speed < 0 ? -1 : 0
    state.look = undefined
    if (p.down) {
      state.move = 'down'
      state.ko = true
      state.progress = cap((8 - p.down) / 0.71)
    } else if (p.stun || p.hurt > 0.19) {
      state.move = 'hurt'
      state.progress = cap((0.5 - p.hurt) / 0.31)
    } else if (p.rush && speed > 0.63) {
      state.move = 'dash'
      state.progress = cap(1 - p.rush / 0.48)
    } else if (p.wave > 0.32 && speed < 2.8) {
      state.move = 'parry'
      state.progress = cap((0.75 - p.wave) / 0.43)
      state.impact = 0.29
    } else if (p.charge > 0.005) {
      state.move = 'charge'
      state.progress = cap(p.charge)
      state.impact = 0.92
    } else if (speed < 0.54 && p.link >= 0 && sim.runners[p.link]) {
      const mate = sim.runners[p.link]
      look.x = mate.x
      look.z = mate.z
      state.look = look
    }
    actionPose(actor, t * 60, state)
    for (let i = 0; i < 2; i++) body.limbs[i].ankle.localToWorld(feet[i].set(0, -7.5, 4.7))
    wasVisible = true
    signal.set(cap(speed / 11), cap(p.shell * 2), cap(p.hurt * 2), cap(p.wave * 2.7 + p.charge))
  }
  return {
    root,
    feet,
    get speed() {
      return velocity
    },
    update,
    focus(local: boolean) {
      mat.uniforms.localPlayer.value = local ? 1 : 0
    },
    dispose() {
      actor.dispose()
      root.removeFromParent()
      kit.dispose()
      mat.dispose()
    },
  }
}
