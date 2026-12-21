import * as T from 'three'
import { Batch, ink, iron, white, sides } from './architecture-mesh'
import { model } from './traffic'
import { parcelColors } from './kit-rig'
import { dist, sites } from './port'
import { jobs, type Tide } from './tide'

export function packageCase(i: number) {
  const b = new Batch()
  const color = parcelColors[i]
  // Sealed cells, a stack of letter packets, or a metal case for the master.
  b.box(0, 0, 0, 0.417, 0.053, 0.35, ink)
  b.top(0, 0, 0, 0.417, -0.35, ink)
  b.box(0, 0.006, 0, 0.406, 0.046, 0.374, color)
  for (const s of sides) {
    b.box(s * 0.19, 0.009, 0, 0.045, 0.071, 0.379, iron)
    b.box(s * 0.148, 0.053, 0, 0.022, 0.027, 0.379, white)
    b.box(s * 0.148, 0.022, -0.191, 0.022, 0.023, 0.011, white)
  }
  if (i === 0) {
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.091
      b.box(x, 0.054, 0.008, 0.073, 0.014, 0.228, color)
      b.box(x, 0.057, 0.123, 0.026, 0.01, 0.041, color)
      b.box(x, 0.019, -0.193, 0.061, 0.022, 0.011, ink)
    }
  } else if (i === 1) {
    for (const s of sides) b.beam([s * 0.118, 0.064, 0.111], [0, 0.068, -0.047], 0.012, color)
    b.box(0, 0.064, -0.048, 0.064, 0.01, 0.033, 0xff2a4a)
    b.box(0, 0.009, -0.191, 0.055, 0.034, 0.009, 0xff3a42)
  } else {
    for (const s of sides) {
      b.drum(s * 0.06, 0.063, 0.028, 0.052, 0.006, color, 12)
      b.drum(s * 0.06, 0.07, 0.028, 0.022, 0.003, ink, 8)
      b.box(s * 0.071, 0.012, -0.191, 0.052, 0.032, 0.011, ink)
    }
    b.box(0, 0.063, -0.085, 0.15, 0.01, 0.031, white)
  }
  return model(b)
}

// The outside edge is the actual 4 m collection radius. Keep the
// venue's own sign and walking chevrons visible through the centre.
function landingPad() {
  const tint = { value: new T.Color() },
    tick = { value: 0 },
    burst = { value: 0 }
  const pad = new T.Mesh(
    new T.PlaneGeometry(8, 8).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { tint, tick, burst },
      vertexShader: `varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 q;uniform vec3 tint;uniform float tick,burst;
     void main(){
       float d=length(q);
       float angle=atan(q.y,q.x)/6.283185+.5;
       float gate=smoothstep(.85,.91,d)*(1.-smoothstep(.98,1.,d));
       float ripple=fract(angle*3.+tick*.17);
       float light=smoothstep(.86,.94,d)*gate;
       float slit=1.-smoothstep(.026,.043,abs(.965-d));
       float marks=smoothstep(.27,.32,fract(angle*60.+.2))*slit;
       float wedge=1.-smoothstep(.018,.026,abs(.82+.086*abs(fract(angle*12.)-.5)-d));
       float wake=1.-smoothstep(.03,.1,abs(d-burst));
       float a=.21*light+.77*marks+gate*.21+.71*wedge;
       vec3 c=mix(tint,vec3(1.),.4*marks);
       if(burst>0.){a=(wake+a)*(1.-burst);c=mix(c,vec3(1.),wake*.55);}
       else c*=mix(.62,1.27,smoothstep(.12,.24,ripple));
       gl_FragColor=vec4(c,a);
       #include <colorspace_fragment>
     }`,
    })
  )
  pad.layers.set(2)
  pad.name = 'Delivery radius'
  pad.visible = false
  return { pad, tint, tick, burst }
}
export function cargo(scene: T.Scene, bike: T.Object3D, reduced: boolean) {
  let cases: ReturnType<typeof packageCase>[] = []
  let active = -1
  const target = landingPad(),
    trail = landingPad()
  scene.add(target.pad, trail.pad)
  function clear() {
    for (const box of cases) {
      box.removeFromParent()
      box.geometry.dispose()
      box.material.dispose()
    }
    cases = []
  }
  const source = new T.Vector3(),
    end = new T.Vector3(),
    side = new T.Vector3()
  let mark: Tide['lastHandoff'],
    start = 0,
    yaw = 0
  return {
    dispose() {
      clear()
      for (const { pad } of [target, trail]) {
        pad.removeFromParent()
        pad.geometry.dispose()
        pad.material.dispose()
      }
    },
    update(g: Tide, blocked: boolean) {
      const p = g.p,
        t = p.clock
      target.pad.visible = trail.pad.visible = false
      if (blocked || p.below) {
        for (const box of cases) box.visible = false
        return
      }
      const transfer = g.lastHandoff
      const sent = transfer && transfer.until > t
      const job = p.job >= 0 ? p.job : sent ? transfer.job : -1
      if (active !== job) {
        clear()
        active = job
        if (job >= 0)
          cases = Array.from({ length: 3 }, () => {
            const box = packageCase(job)
            bike.add(box)
            return box
          })
      }
      if (job < 0) return
      const tint = parcelColors[job]
      const n = p.job >= 0 ? 3 - p.moves : 0
      const targetSite = sites[g.destination]
      if (n && targetSite && dist(p, targetSite) < 48) {
        target.pad.visible = true
        target.pad.position.set(targetSite.x, 0.072, targetSite.z)
        target.tick.value = reduced ? 0 : t
        target.tint.value.setHex(tint)
      }
      const height = (i: number) => (g.kit.buffer ? 1.129 : 0.977) + i * 0.08
      const pass = sent && transfer.job === job && transfer.move === 3 - n
      const pickup = pass && transfer.move === 1
      const movingCase = pickup ? n - 1 : n
      if (pass && mark !== transfer) {
        mark = transfer
        start = t
        const site = sites[jobs[job][transfer.move - 1]]
        end.set(site.x, 1.37, site.z)
        // Throw to the nearer side, clear of the rider, even while
        // leaning through a hand-off at full speed.
        bike.localToWorld(source.set(0, height(movingCase), -0.827))
        yaw = p.yaw
        side.set(Math.cos(yaw), 0, -Math.sin(yaw))
        if (side.dot(end) < side.dot(source)) side.negate()
      }
      const phase = Math.min(1, Math.max(0, (t - start) / 0.54))
      if (pass && phase < 1) {
        trail.pad.visible = true
        trail.pad.position.set(end.x, 0.074, end.z)
        trail.tint.value.setHex(tint).multiplyScalar(transfer.boost ? 1.62 : 1)
        trail.burst.value = reduced ? 0.49 : Math.max(0.01, phase)
      }
      const flying = pass && p.ride && !reduced && phase < 1
      for (const [i, box] of cases.entries()) {
        const flight = flying && i === movingCase
        box.visible = i < n || !!flight
        if (flight) {
          if (box.parent !== scene) scene.add(box)
          // The first stop is a pickup. Aim at the moving rack, including
          // steering and lean, so the case lands without a snap.
          const travel = pickup ? 1 - phase : phase
          if (pickup) {
            bike.localToWorld(source.set(0, height(i), -0.827))
            yaw = p.yaw
          }
          box.position.lerpVectors(source, end, travel).addScaledVector(side, phase * (1 - phase) * 4.1)
          box.position.y += phase * (1 - phase) * 3.3
          box.rotation.set(-travel * 0.62, yaw + travel * 0.8, travel * 0.31 + (pickup ? g.lean * phase : 0), 'YXZ')
          box.scale.setScalar(1 - travel ** 5)
        } else {
          if (box.parent !== bike) bike.add(box)
          box.rotation.set(0, 0, 0)
          box.position.set(0, height(i), -0.827)
          box.scale.setScalar(1)
        }
      }
    },
  }
}
