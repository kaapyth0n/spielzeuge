import { Bone, BufferGeometry, Group, Skeleton, SkinnedMesh, Sphere, Vector3 } from 'three'
import { belt, boot, calf, costume, forearm, sleeve, thigh } from './actors-costume'
import { cast, sculptHead } from './actors-head'
import { Pattern, celMaterial, sides, tau } from './actors-mesh'
import type { Pose } from './street-sprites'

// Geometry and shader are shared across clones. Skeletons and clocks belong
// to the individual actor. A full rig occupies one draw call.
const models = new Map<number, BufferGeometry>()
const material = celMaterial()
const rad = Math.PI / 180
const clamp = (x: number) => Math.min(1, Math.max(-1, x))

type Boot = { z: number; height: number; pitch: number; spread: number }

function stride(phase: number, run: boolean): Boot {
  const t = phase % 1
  const stance = run ? 0.39 : 0.59
  const u = Math.min(1, t / stance)
  const v = (t - stance) / (1 - stance)
  const span = run ? 36 : 24
  const z = t < stance ? span * (1 - 2 * u) : -span * Math.cos(Math.PI * v) - Math.sin(tau * v) * 7
  const lift = t < stance ? 0 : (run ? 31 : 12) * Math.sin(Math.PI * v) ** 2 * (1.14 - v)
  const pitch = t < stance ? -0.22 * (1 - u) ** 6 + 0.63 * u ** 4 : 0.63 + 0.9 * Math.sin(Math.PI * v) - 0.85 * v
  return { z, height: 8 + lift + Math.max(0, Math.sin(pitch) * 15), pitch, spread: 0.022 }
}

// Planar two-link inverse kinematics. Both soles stay planted during a
// strike, and the same leg reaches a footrest or a raised platform.
function legPose(hip: Bone, knee: Bone, ankle: Bone, s: number, y: number, target: Boot) {
  const down = y - 2 - target.height
  const dist = Math.max(1, Math.min(82.95, Math.hypot(down, target.z)))
  const swing = -Math.atan2(target.z, down)
  const upper = swing - Math.acos(clamp((41 ** 2 + dist ** 2 - 42 ** 2) / (82 * dist)))
  const bend = Math.PI - Math.acos(clamp((41 ** 2 + 42 ** 2 - dist ** 2) / (2 * 41 * 42)))
  hip.rotation.set(upper, 0, target.spread * s, 'ZXY')
  knee.rotation.x = bend
  ankle.rotation.set(target.pitch - upper - bend, 0.12 * s, -target.spread * s, 'XYZ')
}

// Civilian palettes don't repeat the protagonists' silhouettes and uniforms
// verbatim. Each variant is built just once, independently of crowd size.
const uniforms = [
  [1, 0x4f3027, 0x916343, 0x32465e, 0xc3b987, 0xf1ba4a],
  [2, 0x392136, 0x7c496e, 0x514774, 0xaa798f, 0xff7482],
  [6, 0x231e36, 0x634969, 0x246976, 0xc0ad57, 0x94ffb6],
  [7, 0x35314d, 0x736582, 0x763147, 0xf99069, 0xfca071],
  [8, 0x7f3538, 0xc66251, 0x42545b, 0xa2dbce, 0xffaf52],
  [0, 0xc6834c, 0xffcd85, 0x40589c, 0x7e99d5, 0x8be4ff],
]

export function createActor(id: number) {
  return humanoid(cast[id] ? id : 0)
}

export function createResident(look: number) {
  return humanoid(uniforms[look][0], look)
}

export type Gesture = Pose | 'talk' | 'hail' | 'listen'

function humanoid(id: number, look?: number) {
  const key = look === undefined ? id : 9 + look
  const big = cast[id][7]
  const root = new Group()
  const bones: Bone[] = []
  function joint(parent: Bone | null, x: number, y: number, z: number) {
    const b = new Bone()
    b.position.set(x, y, z)
    parent?.add(b)
    bones.push(b)
    return b
  }

  const pelvis = joint(null, 0, 93, 0)
  const chest = joint(pelvis, 0, 10, 0)
  const head = joint(chest, 0, 45, 1.5)
  const locks = joint(head, 0, id === 6 ? 26 : 19, id === 6 ? -13 : -3)
  const eyes = joint(head, 0, 14.4, 0)
  const limbs = sides.map((s) => {
    const shoulder = joint(chest, s * (19.8 + big * 5), 30, 0)
    const elbow = joint(shoulder, 0, -28, 0)
    const hip = joint(pelvis, s * (9 + big * 1.2), -2, 0)
    const knee = joint(hip, 0, -41, 0)
    const ankle = joint(knee, 0, -42, 0)
    return { s, shoulder, elbow, hip, knee, ankle }
  })

  pelvis.updateMatrixWorld(true)
  let geometry = models.get(key)
  if (!geometry) {
    const g = new Pattern(bones)
    if (look !== undefined) {
      g.dye = new Map(uniforms[look].slice(1).map((tone, i) => [cast[id][2 + i], tone]))
    }
    g.at(pelvis)
    belt(g, id)
    g.at(chest)
    costume(g, id)
    if (look !== undefined && look % 2 === 0) {
      // Canvas courier satchel and diagonal straps, worn over the insignia.
      g.loft(
        0x282639,
        [
          [2, 13.4, 5, -15],
          [6.8, 14.6, 6, -16],
          [25, 14.6, 6, -16.3],
          [29.3, 10.4, 5.26, -16.1],
        ],
        8,
        0.62
      )
      g.line(
        0x796478,
        [
          [-12.4, 16, -21.2],
          [0, 13.8, -22.2],
          [12.4, 16, -21.2],
        ],
        1.3
      )
      for (const s of sides) {
        g.line(
          0x433345,
          [
            [s * 13, 23.7, -13.1],
            [s * 15, 36, -7.3],
            [s * 16.4, 37, 6.1],
            [s * 14, 23, 15.1],
            [s * 11.6, 6.7, 12.5],
          ],
          1.67
        )
        g.line(
          0xffc874,
          [
            [s * 8, 7.3, -22],
            [s * 8, 18.7, -21.9],
          ],
          1.07
        )
      }
    }
    sculptHead(g, id, head, locks, eyes)
    for (const { s, shoulder, elbow, hip, knee, ankle } of limbs) {
      g.at(shoulder)
      sleeve(g, id, s)
      g.at(elbow)
      forearm(g, id, s)
      g.at(hip)
      thigh(g, id, s)
      g.at(knee)
      calf(g, id, s)
      g.at(ankle)
      boot(g, id)
    }
    geometry = g.finish()
    models.set(key, geometry)
  }

  const mesh = new SkinnedMesh(geometry, material)
  mesh.add(pelvis)
  mesh.bind(new Skeleton(bones))
  mesh.boundingSphere = new Sphere(new Vector3(0, 93, 0), 158)
  mesh.scale.setScalar(0.01)
  root.add(mesh)

  function animate(pose: Gesture, time: number) {
    const aim = pose === 'aim' || pose === 'aimRise' || pose === 'aimFall' || pose === 'duck'
    const run = pose === 'run' || pose === 'aim',
      moving = run || pose === 'walk'
    const rising = pose === 'rise' || pose === 'aimRise'
    const falling = pose === 'fall' || pose === 'aimFall'
    const dash = pose === 'dash'
    // Strike poses receive the swing's active tick from the simulation.
    const impact = dash ? (time < 2 ? 0.62 : time < 10 ? 1 : 0.79) : time < 1 ? 0.7 : time < 5 ? 1 : 0.65
    const release = 1 - impact
    const ride = pose === 'ride'
    const cycle = (((time / (run ? 32 : 54)) % 1) + 1) % 1
    const swing = Math.cos(cycle * tau)
    const breath = Math.sin((time / 108) * tau + id)
    const bob = Math.sin((time / 54) * tau + id)
    const speaking = pose === 'talk',
      saluting = pose === 'hail',
      listening = pose === 'listen'
    const idle = pose === 'idle' || speaking || saluting || listening
    const phase = (((time + id * 41) % 217) + 217) % 217
    eyes.scale.y = phase > 209 ? Math.max(0.07, Math.abs(phase - 213) / 4) : 1

    let y = 91.8 + 0.55 * breath,
      lean = 0,
      turn = 0,
      roll = 0,
      tilt = -3
    if (moving) {
      y = run ? 87.6 + Math.cos(cycle * tau * 2 + 0.7) * 4.1 : 90 - Math.cos(cycle * tau * 2) * 1.27
      lean = run ? 19 : 6
      turn = swing * (run ? 13 : 7)
      roll = Math.sin(cycle * tau) * (run ? -3.4 : -2)
      tilt = run ? 6 : 1
    } else if (ride) {
      y = 90 + bob * 0.27
      lean = 23 + breath
      tilt = 4
    } else if (idle) {
      turn = 6 + 2.3 * bob
      lean = 1 + breath
      roll = -3.1
      if (speaking) {
        turn += bob * 7
        lean += 5
        tilt += Math.sin(time / 5.6) * 4
      }
      if (listening) {
        tilt += 6 + bob * 6
        roll = 2
      }
      if (saluting) {
        turn = -8
        tilt = -4
        lean = -3
      }
    } else {
      y = 86 + 1.35 * breath
      lean = 8
      turn = -23
      tilt = 2
      switch (pose) {
        case 'guard':
          y = 79
          lean = 15
          turn = -7
          tilt = 8
          break
        case 'wind':
          y = 75
          lean = -2
          turn = 36
          roll = -7
          break
        case 'jab':
          y = 86 - impact * 6
          lean = 8 + 15 * impact
          turn = 40 * impact
          break
        case 'cross':
          y = 86 - impact * 9
          lean = 8 + 22 * impact
          turn = -42 * impact
          break
        case 'kick':
          y = 91
          lean = -27 * impact
          turn = 21
          roll = 13
          break
        case 'hurt':
          y = 81
          lean = -31
          turn = 12
          tilt = -26
          break
        case 'aimRise':
        case 'rise':
          y = 89
          lean = 16
          turn = 13
          tilt = -12
          break
        case 'aimFall':
        case 'fall':
          y = 80
          lean = 23
          turn = -13
          tilt = 15
          break
        case 'dash':
          y = 66 + 34 * release
          lean = 54 * impact
          turn = 11
          tilt = 13
          break
        case 'duck':
          y = 49
          lean = 37
          turn = 0
          tilt = 7
          break
      }
    }
    if (aim) {
      turn = 1.5 * swing
      roll = 0
      tilt = 4
    }
    pelvis.position.set(idle ? 2 : 0, y, 0)
    chest.rotation.set(rad * lean, rad * turn, rad * roll, 'XYZ')
    head.rotation.set(
      rad * (-lean * 0.9 + tilt),
      rad * (-turn * 0.92 + (idle ? 4 * Math.sin(time / 97) : 0)),
      rad * (-roll * 0.76 + 1.1 * breath),
      'YXZ'
    )
    locks.rotation.set(
      rad * ((run ? 35 : ride ? 46 : moving ? 14 : 4) + (moving ? 6 * Math.sin(cycle * tau * 2) : bob * 3)),
      rad * (turn * 0.5 + bob * 4),
      rad * (moving ? swing * 6 : breath * 3)
    )

    for (const { s, shoulder, elbow, hip, knee, ankle } of limbs) {
      const near = s < 0
      let arm = (near ? 7 : -22) + breath * 4,
        bend = near ? -128 : -115
      let yaw = near ? 34 : -41,
        spread = near ? -2 : 17
      const phase = (cycle + (near ? 0 : 0.5)) % 1
      let foot: Boot = { z: near ? -25 : 24, height: 8, pitch: 0, spread: 0.141 }
      if (moving) {
        foot = stride(phase, run)
        arm = (run ? 29 : 14) + Math.cos(tau * phase) * (run ? 52 : 22)
        bend = (run ? -90 : -29) + 6 * Math.sin(tau * phase)
        yaw = -s * (run ? 11 : 4)
        spread = s * (run ? 13 : 10)
      } else if (idle) {
        foot.z = s * 6
        foot.spread = near ? 0.064 : 0.105
        arm = (near ? 17 : 9) + breath * 2
        bend = near ? -22 : -37
        spread = s * ((near ? 10.1 : 7.3) + breath)
        yaw = -s * 4
        if (speaking && !near) {
          arm = -15 + 13 * bob
          bend = -85 - 13 * Math.sin(time / 7.6)
          yaw = -29
          spread = 26
        } else if (saluting && near) {
          arm = -94 + 8 * bob
          bend = -65 + 19 * Math.cos(time / 5.5)
          spread = -16
          yaw = -38
        } else if (listening && !near) {
          arm = -31
          bend = -138
          yaw = -59
        }
      } else if (ride) {
        foot = { z: 11, height: 38, pitch: 0.17, spread: 0.193 }
        arm = -32
        bend = -72
        yaw = 0
        spread = s * (14 - big * 7)
      } else if (pose === 'guard') {
        arm = -33
        bend = -122
        yaw = -s * 16
        spread = s * 4
      } else if (pose === 'wind') {
        arm = near ? 66 : -44
        bend = near ? -90 : -66
        yaw = near ? -34 : -33
        foot.z = near ? -18 : 37
      } else if (pose === 'jab' || pose === 'cross') {
        const striking = pose === 'jab' ? near : !near
        arm = striking ? -96 - lean + release * 118 : 30
        bend = striking ? -6 - release * 185 : -118
        yaw = striking ? -turn - s * 5 : -s * 27
        spread = striking ? 0 : s * 22
        foot.z = near ? -39 : 34
        if (near) {
          foot.height = 15
          foot.pitch = 0.47
        }
      } else if (pose === 'kick') {
        arm = near ? 36 : -39
        bend = near ? -49 : -83
        if (near) foot = { z: 78 - release * 121, height: 115 - 81 * release, pitch: 0.54, spread: 0.02 }
        else {
          foot.z = -13
          foot.spread = 0.1
        }
      } else if (pose === 'hurt') {
        arm = near ? 9 : -42
        bend = -24
        spread = s * 33
        yaw = s * 13
      } else if (rising || falling) {
        const jump = rising
        arm = near ? (jump ? 47 : 24) : jump ? -81 : -48
        bend = near ? -66 : jump ? -53 : -23
        spread = s * (jump ? 18 : 52)
        yaw = s * 12
        foot = near
          ? { z: -35, height: jump ? 28 : 10, pitch: 0.77, spread: 0.13 }
          : { z: 29, height: jump ? 56 : 33, pitch: 0.12, spread: 0.26 }
      } else if (dash) {
        arm = near ? 22 : -134 + release * 108
        bend = near ? -23 : -9 - release * 163
        spread = s * 3
        yaw = -turn
        foot = near ? { z: -63, height: 18, pitch: 0.87, spread: 0.1 } : { z: 12, height: 8, pitch: 0, spread: 0.14 }
      }
      if (aim) {
        if (pose === 'duck') {
          foot = near ? { z: -35, height: 17, pitch: 1.16, spread: 0.25 } : { z: 25, height: 8, pitch: 0, spread: 0.11 }
        }
        arm = (near ? -22 : -42) - lean
        bend = near ? -78 : -45
        yaw = -s * (near ? 15 : 21)
        spread = s * 4
      }
      shoulder.rotation.set(arm * rad, yaw * rad, spread * rad, 'YZX')
      elbow.rotation.x = bend * rad
      legPose(hip, knee, ankle, s, y, foot)
    }
  }

  animate('idle', 0)
  return { root, animate, dispose: () => mesh.skeleton.dispose() }
}
