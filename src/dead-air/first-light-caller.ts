import * as T from 'three'
import { Batch, dark, iron, white, ink, gold, sides } from './architecture-mesh'
import { gestureRig } from './actors-gesture'
import { createActor } from './actors'
import type { FirstLightFrame } from './first-light-view'
import type { pier } from './first-light-pier'

const smooth = T.MathUtils.smoothstep

function receiver() {
  const b = new Batch()
  b.box(0, -0.116, 0, 0.033, 0.234, 0.041, ink)
  b.box(0.012, -0.111, 0, 0.018, 0.218, 0.048, 0xc43841)
  for (const s of sides) {
    b.beam([0.012, s * 0.081, 0], [-0.016, s * 0.113, 0], 0.029, dark, 8)
    b.beam([0.019, s * 0.115, 0], [-0.024, s * 0.115, 0], 0.051, 0x972748, 10)
    b.beam([0.021, s * 0.115, 0], [0.027, s * 0.115, 0], 0.041, 0xe04446, 10)
    b.beam([-0.021, s * 0.115, 0], [-0.042, s * 0.115, 0], 0.043, iron, 10)
    b.beam([-0.042, s * 0.115, 0], [-0.047, s * 0.115, 0], 0.032, ink, 10)
    b.box(0.03, s * 0.115 - 0.01, 0, 0.005, 0.021, 0.047, s > 0 ? white : gold)
  }
  return b
}

// A lightweight cord driven by two sockets. As Vera lets go its far end
// follows the same pendulum as the handset, rather than vanishing mid-shot.
function coil(scene: T.Scene) {
  const slices = 88
  const geometry = new T.BufferGeometry()
  const positions = new T.Float32BufferAttribute(new Float32Array((slices + 1) * 6), 3)
  positions.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', positions)
  const idx: number[] = []
  for (let i = 0; i < slices; i++) {
    const j = i * 2
    idx.push(j, j + 1, j + 2, j + 3, j + 2, j + 1)
  }
  geometry.setIndex(idx)
  const flex = new T.Mesh(geometry, new T.MeshBasicMaterial({ color: 0x271634, side: T.DoubleSide }))
  flex.frustumCulled = false
  scene.add(flex)
  return (a: T.Vector3, b: T.Vector3, time: number, release: number) => {
    const sag = 0.307 + 0.17 * Math.sin(time * 1.6) * release * 0.16
    for (let i = 0; i <= slices; i++) {
      const u = i / slices,
        v = Math.sin(u * Math.PI)
      const x = a.x + (b.x - a.x) * u + 0.006 * Math.sin(i * 1.85) * v
      const y = a.y + (b.y - a.y) * u - v * sag + 0.005 * v * Math.cos(i * 1.85)
      const z = a.z + (b.z - a.z) * u + v * (0.137 + 0.031 * Math.sin(time * 0.91))
      positions.setXYZ(i * 2, x - 0.008, y + 0.007, z)
      positions.setXYZ(i * 2 + 1, x + 0.008, y - 0.007, z)
    }
    positions.needsUpdate = true
  }
}

export function caller(scene: T.Scene, quay: ReturnType<typeof pier>) {
  const vera = createActor(9)
  scene.add(vera.root)
  const { chest, head, limbs } = vera.body
  const hold = gestureRig(limbs[1], false)
  const wave = gestureRig(limbs[0], false)
  const set = quay.install(receiver())
  const base = quay.phone.localToWorld(new T.Vector3(-0.14, 1.255, 0.32))
  const grip = new T.Vector3()
  const fall = new T.Vector3()
  const hanging = new T.Quaternion()
  const turn = new T.Euler()
  const cord = new T.Vector3()
  const flex = coil(scene)
  let old = 0
  function animate(frame: FirstLightFrame, clock: number) {
    const { flood, reduced } = frame
    const dt = T.MathUtils.clamp(clock - old, 0, 0.11)
    old = clock
    const root = vera.root
    const speaking = frame.speaker === 'vera' && frame.future === 0
    const photo = speaking ? frame.spoken ?? 0 : Math.max(0, clock - 8)
    const start = smooth(flood, 0.028, 0.088)
    const release = smooth(flood, 0.074, 0.134)
    const turnAway = smooth(flood, 0.113, 0.226)
    const rise = smooth(flood, 0.207, 0.28)
    const distance = 26 * Math.max(0, flood - 0.239) * rise
    const step = smooth(flood, 0.244, 0.301)
    root.visible = distance < 9.5 && flood < 0.52
    if (root.visible) {
      // Feet clear the booth and the kerb on the way to the steps.
      root.position.set(0.521 - distance, 0.154 - 0.146 * step, 0.218 + 0.12 * rise + 0.685 * step)
      root.rotation.y = 0.078 + start * 0.449 - turnAway * 3.23 + rise * 1.75 - step * 0.618
      if (flood < 0.229) {
        const now = frame.spoken ?? photo
        vera.animate('idle', clock * 60, {
          dt,
          speed: 0,
          performance: {
            role: speaking ? 'speak' : 'listen',
            mood: flood > 0.01 ? 'urgent' : 'warm',
            elapsed: speaking ? now : clock,
            duration: speaking ? frame.duration ?? 2.3 : 1000,
            text: speaking ? frame.text : undefined,
            reduced,
            focus: { yaw: -0.12 + 0.071 * Math.sin(clock * 1.6) + start * 0.58, pitch: 0.031 - 0.13 * start },
          },
        })
        chest.rotation.x -= 0.081 * start
        head.rotation.z += 0.116 * (1 - start)
        head.rotation.y += start * 0.43 - turnAway * 0.71
        const u = speaking ? smooth(photo, 0, 0.49) * (1 - smooth(photo, 1.28, 1.94)) : 0
        // On the second knock she raises her free hand, raps the booth
        // once and nods. The timing follows the player, not the voice clip.
        const reply = reduced ? -1 : frame.reply ?? -1
        const hand = smooth(reply, -0.68, -0.23) * (1 - smooth(reply, 0.24, 0.8))
        const contact = smooth(reply, -0.16, -0.04) * (1 - smooth(reply, 0.02, 0.18))
        const lift = (0.098 + Math.max(u, hand) * 0.88) * (1 - start)
        head.rotation.x += 0.12 * smooth(reply, 0.14, 0.35) * (1 - smooth(reply, 0.35, 0.64))
        wave.actuate(
          'stop',
          lift,
          0,
          10 + Math.sin(photo * 6) * 4 * (1 - hand),
          6 + hand * 5,
          -6 + 14 * contact,
          dt,
          false
        )
        // The wrist follows the voice actor's actual ear during head turns.
        head.localToWorld(grip.set(19, 1, 7))
        chest.worldToLocal(grip)
        hold.actuate('headset', 1 - release, 0, grip.x - 23.3, grip.y - 52.6, grip.z - 5.3, dt, true)
        head.localToWorld(grip.set(17.6, 5.25, 4.76))
        set.position.copy(grip)
        head.getWorldQuaternion(set.quaternion)
        set.rotateX(-0.74)
        set.rotateZ(-0.13)
      } else {
        vera.animate('run', clock * 60, { dt, speed: 3.71 * rise })
      }
    }
    quay.uniforms.actor.value.set(root.visible ? root.position.x : 60, root.position.z)
    if (release > 0) {
      const u = Math.max(0, (flood - 0.077) * 7)
      const pendulum = -0.51 * Math.sin(u * 4.86 + 0.92) * Math.exp(-1.3 * u)
      fall.set(base.x + pendulum, 0.642 + pendulum * pendulum * 0.81, 0.304 + 0.16 * Math.cos(u * 6.2) * Math.exp(-u))
      if (flood > 0.43) fall.y += 0.21 * smooth(flood, 0.43, 0.69) + 0.05 * Math.sin(clock * 1.24)
      if (!root.visible || flood >= 0.134) set.position.copy(fall)
      else set.position.lerp(fall, release)
      turn.set(-0.42 + 0.4 * Math.cos(5 * u) * Math.exp(-u), u * 0.51, Math.PI - pendulum)
      hanging.setFromEuler(turn)
      if (!root.visible || flood >= 0.134) set.quaternion.copy(hanging)
      else set.quaternion.slerp(hanging, release)
    }
    set.localToWorld(cord.set(0, -0.154, 0))
    flex(base, cord, clock, release)
  }
  return {
    animate,
    dispose() {
      vera.root.removeFromParent()
      vera.dispose()
    },
  }
}
