import * as T from 'three'
import { createActor, pilotMeter } from './actors'
import { gestureRig } from './actors-gesture'
import { Panels, curve } from './interceptor-mesh'
import { blueprint } from './interceptor-shell'
import { crashHelmet } from './interceptor-helmet'
import { coachwork } from './interceptor-paint'
import { weather } from './interceptor-weather'
import { interceptor } from './interceptor'
import { playerColors } from './race-art'

// This inspection uses the road car itself, while the seat remains empty.
// The helmet handle is constrained to the closed hand, not to the forearm.
export function pairing(id: number, slot: number) {
  const scene = new T.Group()
  const car = interceptor(slot, false, id, false, true)
  const pilot = createActor(id, true)
  const [free, grip] = pilot.body.limbs.map((l) => gestureRig(l, id === 1))
  const g = new Panels()
  crashHelmet(g, blueprint(id, playerColors[slot], false), 0, 0, 0, true)
  const climate = weather()
  climate.flash.value.w = 0
  climate.traffic.value.w = 0
  const drive = new T.Vector4(0, 0, 0, 0)
  const helmet = new T.Mesh(g.finish(), coachwork(drive, new T.Vector2(), false, false, climate))
  helmet.scale.setScalar(1.13)
  const pose = id === 1 ? -2.02 : id === 2 ? -2.48 : -2.27
  scene.add(car.group, pilot.root, helmet)
  pilot.root.position.set(-1.54, id === 1 ? 0.003 : 0, -1.98)
  pilot.root.rotation.y = pose
  const strap = new T.Vector3(),
    look = new T.Vector3()
  const boots = [new T.Vector4(), new T.Vector4()]
  const stepPoint = new T.Vector3()
  const wrist = new T.Quaternion(),
    axis = new T.Vector3(0, 1, 0)
  const hook = new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(
      new T.Vector3(0, 0.64, 0.768).normalize(),
      new T.Vector3(0, 0.768, -0.64).normalize(),
      new T.Vector3(-1, 0, 0)
    )
  )
  let start = -1
  const wide = id === 1
  const kira = id === 2
  function step(t: number, dt: number, eye: T.Vector3, course: number, reduced: boolean) {
    const initial = start < 0
    if (initial) start = t
    const age = t - start
    const beat = reduced ? 0.7 : (age + 0.22) % 8.83
    const signal = curve(beat / 0.61) * (1 - curve((beat - 1.92) / 0.89))
    const listen = curve((beat - 4.1) / 0.65) * (1 - curve((beat - 5.22) / 1))
    const answer = curve((beat - 4.59) / 0.32) * (1 - curve((beat - 5.06) / 0.32))
    const nod = Math.sin(beat * 7.8) * 0.04 * signal + answer * 0.16
    const wave = Math.sin(beat * 8.46) * signal
    const ease = Math.sin(t * 2.7 + id)
    const wind = Math.sin(t * 0.85) + 0.43 * Math.sin(t * 3.1)
    car.display(t, course, reduced ? 1 : age)
    drive.x = t * 1.6
    climate.district.value.set(course ? 0.78 : 0.28, 0.55, 0, 0)
    if (!initial && dt === 0) return
    // The pilot watches the inspection on the near side and listens to
    // the radio, rather than twisting a full turn if the camera goes aft.
    const facing = Math.atan2(eye.x + 1.54, eye.z + 1.98) - pose
    const side = Math.sin(facing) * curve(Math.cos(facing) + 0.45)
    const yaw = pose + side * 0.88 + listen * 0.5
    look.set(-1.54 + Math.sin(yaw) * 4, 1.58 + 0.18 * signal - 0.94 * listen + 0.08 * ease, -1.98 + Math.cos(yaw) * 4)
    pilot.animate('idle', t * 60, {
      dt,
      speed: 0,
      look,
      respond(body, feet) {
        body.pelvis.rotation.y += wide ? 0.14 : kira ? -0.21 : 0.18
        body.pelvis.position.y -= wide ? 1.88 : 1
        body.pelvis.position.x += wide ? -0.4 : kira ? 2.36 : -2.1
        body.chest.rotation.y += (wide ? -0.28 : kira ? 0.29 : -0.2) + 0.066 * signal
        body.chest.rotation.z += wide ? 0.045 : kira ? 0.085 : -0.071
        body.chest.rotation.x += 0.048 + 0.036 * listen
        body.head.rotation.z += wide ? -0.047 : kira ? -0.147 : 0.098
        body.head.rotation.x += nod - 0.031
        feet[0].ankle.z -= wide ? 3.5 : 5.4
        feet[1].ankle.z += wide ? 5.3 : kira ? 9.2 : 7.7
        feet[0].ankle.x -= wide ? 3.63 : kira ? 1.83 : 2.4
        feet[1].ankle.x += wide ? 3.6 : kira ? 1.74 : 3.74
        if (wide) {
          free.actuate('heart', 0.28 + 0.58 * signal + 0.54 * listen, signal, -1.6, -1.6 + signal * 2.8, 1.61, dt, true)
        } else if (kira) {
          free.actuate('stop', signal, 0, 6.8 + wave * 4.1, 4.8 + wave, -15.8 + 2 * wave, dt, true)
          // Kira's two-finger sign. Curl the last two fingers under the
          // thumb and separate the index and middle fingers at the palm.
          const left = body.limbs[0].hand
          if (left) {
            for (let i = 0; i < 2; i++) {
              left.digits[i].base.rotation.z = signal * 1.14
              left.digits[i].tip.rotation.z = signal * 1.37
            }
            left.digits[2].base.rotation.x = signal * 0.213
            left.digits[3].base.rotation.x = -signal * 0.238
            left.thumb.rotation.y = -0.14 * signal
          }
        } else {
          free.actuate('headset', 0.972 * signal + 0.63 * listen, 0, -2.16, -2.31 - 0.91 * ease, 1.66, dt, true)
        }
        // Keep the carried helmet away from the unloaded thigh and let
        // it rise with the elbow as the driver tightens the strap.
        grip.actuate(
          'fist',
          1,
          0,
          wide ? 15.6 : 13.6,
          -40.2 + (wide ? 6 : kira ? 2 : 0) + signal * 6.2 + ease * 0.98,
          (wide ? -0.3 : -5.4) + signal * 5.58,
          dt,
          true
        )
        return 0.182 * wind
      },
    })
    const face = pilot.body.face
    if (face) {
      // A glance before raising the visor. Each driver settles back into
      // their own neutral expression. No implied dialogue or random timers.
      const grin = wide ? 0.053 + 0.47 * signal : kira ? 0.27 + 0.43 * signal : 0.137 + 0.41 * signal
      const part = kira ? 0.047 + signal * 0.29 + 0.08 * wave : 0.023 + 0.108 * signal
      face.upper.position.y = 7 + part * 0.1
      face.lower.position.y = 7 - part
      face.jaw.rotation.x = 0.066 * part
      const tease = curve((beat - 0.41) / 0.31) * (1 - curve((beat - 1.11) / 0.62))
      for (let i = 0; i < 2; i++) {
        const side = i === 0 ? -1 : 1
        face.corners[i].position.set(
          side * (3.48 + grin * 0.32),
          7 + grin * (1 + side * 0.19) - part * 0.19 - 0.146 * listen,
          11.72 - 0.079 * grin
        )
        face.brows[i].position.y = 17.42 + (i === 0 ? 0.73 : 0.18) * tease + 0.21 * listen
        face.brows[i].rotation.z = side * ((wide ? 0.06 : kira ? -0.033 : 0.057) - 0.097 * tease + 0.061 * listen)
      }
    }
    pilotMeter(0.32 + 0.45 * signal + 0.21 * listen)
    for (let i = 0; i < 2; i++) {
      const foot = pilot.body.limbs[i].ankle
      const contact = boots[i]
      foot.localToWorld(stepPoint.set(0, -5, -5.7))
      contact.set(stepPoint.x, stepPoint.z, 0, 0)
      foot.localToWorld(stepPoint.set(0, -5, 13.2))
      contact.z = stepPoint.x
      contact.w = stepPoint.z
    }
    const hand = pilot.body.limbs[1]
    // Seat the carrying bar across the palm along the four knuckles.
    // The fingers remain curled as the grip rises with the elbow.
    const facingGrip = pose + (wide ? 0.19 : -0.22) + 0.121 * Math.sin(t * 1.8)
    hand.elbow.getWorldQuaternion(wrist)
    hand.wrist.quaternion.setFromAxisAngle(axis, facingGrip).multiply(hook).premultiply(wrist.invert())
    if (hand.hand)
      for (const digit of hand.hand.digits) {
        digit.base.rotation.z = -1.38
        digit.tip.rotation.z = -1.41
      }
    strap.set(-2.39, 0.58, 0.08)
    hand.fingers.localToWorld(strap)
    helmet.rotation.set(-0.03 + 0.086 * signal + 0.025 * ease, facingGrip + Math.PI, 0.044 * wind, 'YXZ')
    helmet.position.set(0, -0.225, 0.021).multiplyScalar(1.13).applyQuaternion(helmet.quaternion).add(strap)
  }
  return {
    scene,
    id,
    slot,
    boots,
    step,
    dispose() {
      scene.removeFromParent()
      pilot.dispose()
      car.dispose()
      helmet.geometry.dispose()
      helmet.material.dispose()
    },
  }
}
