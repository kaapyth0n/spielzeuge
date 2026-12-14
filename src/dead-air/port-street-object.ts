import { Vector3, AdditiveBlending, Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import { Batch, aqua, edge, ink, iron, gold, sides, type Vec } from './architecture-mesh'
import type { createResident } from './actors'
import { gestureRig } from './actors-gesture'
import { model } from './traffic'
import { clamp, mix } from './port'
import type { Take } from './port-stage'
import type { Neighbour } from './street-life'

const pearl = 0xffeed9,
  red = 0xff4a43,
  darkGreen = 0x1e5266,
  jade = 0x35ccad,
  lemon = 0xffe691
function lantern(b: Batch) {
  // A service reel, its cage and a working test bulb in the hub.
  b.drum(0, -7, 11, 6.6, 13, iron, 14)
  for (let i = 0; i < 8; i++) b.drum(0, -6 + i * 1.35, 11, 7.3, 1.14, i % 3 === 0 ? 0xfc5a29 : gold, 16)
  for (const y of [-7.3, 5]) {
    b.drum(0, y, 11, 8.5, 1.57, ink, 16)
    b.drum(0, y + 0.53, 11, 8.6, 0.47, aqua, 16)
    b.drum(0, y + 1.55, 11, 5.1, 0.65, iron, 16)
  }
  b.drum(0, 7.1, 11, 3.8, 1.25, ink, 14)
  b.drum(0, 8.3, 11, 3.2, 6, lemon, 14)
  b.drum(0, 8.8, 11, 3.21, 4.7, pearl, 14)
  for (let i = 0; i < 6; i++) {
    const x = 4 * Math.cos(i * 1.0472),
      z = 11 + 4 * Math.sin(i * 1.0472)
    b.beam([x, 7.7, z], [x, 15, z], 0.36, edge, 5)
  }
  b.drum(0, 14.4, 11, 4.34, 1, ink, 14)
  b.drum(0, 15.4, 11, 2.38, 0.47, aqua, 14)
  b.box(6.7, -1, 16, 2, 7, 2, ink)
  b.box(7.7, 1, 16, 1.2, 2, 1.4, aqua)
}

function flask(b: Batch) {
  // Thick painted enamel, a cup screwed over the top and the old salt star.
  b.drum(0, -14, 10, 5.53, 23, darkGreen, 18)
  b.drum(0, -12.1, 10, 5.66, 17, jade, 18)
  b.drum(0, 4.7, 10, 5.67, 1.3, lemon, 18)
  b.drum(0, 9, 10, 3.82, 1.05, iron, 16)
  b.drum(0, 10, 10, 3.36, 0.63, lemon, 16)
  for (const s of sides) {
    b.box(s * 5.61, -2.36, 10, 0.37, 9.3, 6.1, pearl)
    for (const a of [-1, 0, 1]) {
      const y = 2.86 * Math.cos(a * 1.0472),
        z = 2.86 * Math.sin(a * 1.0472)
      b.beam([s * 5.91, -2 - y, 10 - z], [s * 5.91, -2 + y, 10 + z], 0.55, red, 6)
    }
    b.box(s * 5.91, -5.58, 10, 0.45, 0.58, 4.2, darkGreen)
  }
}

function tackle(b: Batch) {
  // Boat line with an orange cork float, crimped ferrule and spring shackle.
  const curve = (i: number, j: number): Vec => [
    j * 1.25 - 2.5,
    -4 + 12 * Math.cos(i * 0.31416),
    12 + 8.1 * Math.sin(i * 0.31416),
  ]
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 20; i++) b.beam(curve(i, j), curve(i + 1, j), 0.78, (i + j) % 3 === 1 ? 0xb58a5d : 0xf3cb87, 5)
  for (const s of sides) {
    b.box(0, -4 + s * 12, 12, 8.1, 2.8, 3.5, darkGreen)
    b.box(0, -4 + s * 12, 11.4, 7.9, 3, 1, aqua)
  }
  b.beam([1, 8, 11], [7, 4, 14], 0.51, pearl)
  b.beam([7, 4, 14], [7, -9, 14], 1.18, ink)
  b.drum(7, -8.7, 14, 2.83, 10.6, red)
  b.drum(7, -5.4, 14, 2.92, 2.74, pearl)
  b.drum(7, 1.9, 14, 1.63, 1.5, lemon)
  b.beam([7, -9, 14], [7, -15, 11], 0.43, edge)
  b.beam([7, -15, 11], [7, -15, 8], 0.53, edge)
  b.beam([7, -15, 8], [7, -13, 7], 0.52, pearl)
}

// The cup is both the thermos lid and the thing Taya turns over to
// show its maker's mark. The uncovered bottle has its own metal stopper.
function enamel() {
  const b = new Batch()
  b.drum(0, -3, 0, 4.93, 6, pearl, 18)
  b.drum(0, -2.58, 0, 5.05, 0.81, red, 18)
  b.drum(0, -3.04, 0, 4.44, 0.08, darkGreen, 18)
  b.drum(0, 3, 0, 3.56, 0.36, jade, 16)
  for (const a of [-1, 0, 1]) {
    const x = Math.sin(a * 1.0472) * 2.3,
      z = Math.cos(a * 1.0472) * 2.3
    b.beam([x, 3.44, z], [-x, 3.44, -z], 0.35, pearl, 5)
  }
  return model(b)
}

function dynamo() {
  const b = new Batch()
  b.beam([0.62, 0, 0], [-1.85, 0, 0], 1.3, ink, 10)
  b.beam([-1.85, 0, 0], [-1.85, 3.8, 0], 0.78, gold, 8)
  b.beam([-1.85, 3.8, 0], [-6.3, 3.8, 0], 0.85, edge, 8)
  b.beam([-3.05, 3.8, 0], [-6.28, 3.8, 0], 1.11, red, 8)
  const crank = model(b)
  crank.position.set(-7.09, 0, 11)
  return crank
}

function serviceBulb() {
  const halo = new Mesh(
    new PlaneGeometry(42, 42),
    new ShaderMaterial({
      uniforms: { intensity: { value: 0 } },
      vertexShader: `varying vec2 v;
      void main(){
       v=uv*2.-1.;
       vec4 origin=modelViewMatrix*vec4(0.,0.,0.,1.);
       origin.xy+=position.xy*length(modelViewMatrix[1].xyz);
       origin.z+=.046;
       gl_Position=projectionMatrix*origin;
      }`,
      fragmentShader: `varying vec2 v;
      uniform float intensity;
      void main(){
       float d=dot(v,v);
       float bulb=exp(-d*6.)*.77+exp(-d*64.)*1.4;
       gl_FragColor=vec4(1.,.77,.25,bulb*intensity);
      }`,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    })
  )
  halo.position.set(0, 11.3, 11)
  return halo
}

function smooth(x: number) {
  const a = clamp(x, 0, 1)
  return a * a * (3 - 2 * a)
}

// Distinct jobs, with the same full arm and finger chains used for speech.
// The left hand checks the bulb, the thermos seal or a knot in the line.
// Lev has both hands free and monitors his receiver between calls.
function inspection(actor: ReturnType<typeof createResident>, id: number) {
  const { limbs } = actor.body
  const free = gestureRig(limbs[id === 1 ? 1 : 0], id === 1 || id === 3)
  let progress = 0,
    blend = 0
  return (n: Neighbour, dt: number, reduced: boolean, take?: Take) => {
    const serving = !take && n.work && n.stop === n.choice && n.choice >= 2
    if (take) blend = progress = 0
    else if (serving) progress += dt
    else if (blend < 0.002) progress = 0
    blend = mix(blend, serving ? 1 : 0, reduced ? 1 : 1 - Math.exp(-dt * 7))
    const listen = take?.human && take.listen && take.elapsed < 1.46
    if (blend < 0.002 && !listen) return 0
    const stage = reduced ? 1 : progress % [5.7, 6.6, 4.2, 5.3][id]
    const t = listen ? take.elapsed : 0
    const lean = listen
      ? smooth(t / 0.31) * smooth((1.43 - t) / 0.32)
      : smooth(stage / 0.54) * smooth((3.44 - stage) / 0.67) * blend
    const action = listen
      ? smooth(t / 0.32) * smooth((1.41 - t) / 0.33)
      : smooth((stage - 0.35) / 0.54) * smooth((3.14 - stage) / 0.64) * blend
    const test = reduced ? 0 : Math.sin(listen ? t * 12 : stage * 6.2) * 0.5
    if (listen && dt > 0) {
      actor.body.head.rotation.x += lean * (id === 1 ? 0.047 : id === 3 ? 0.14 : 0.24)
      actor.body.head.rotation.y += lean * (id === 2 ? -0.11 : id === 1 ? 0 : 0.14)
      actor.body.pupils.rotation.x += lean * (id === 1 ? 0.01 : 0.062)
      actor.body.head.rotation.z += lean * (id === 3 ? -0.166 : id === 1 ? -0.112 : 0.063)
    }
    if (action > 0.001) {
      if (id === 1) free.actuate('headset', action, 0.04, -6.9, -0.3, 6.7, dt, true)
      else if (id === 0 && listen)
        free.actuate('fist', action, test, -13.7, -8.7 + (reduced ? 0 : Math.cos(t * 12) * 3.2), 7 + test * 4, dt, true)
      else if (id === 0) free.actuate('point', action, test, -11.9, -6.3, -9.1, dt, true)
      else if (id === 2 && listen) {
        const lift = smooth((t - 0.24) / 0.28) * smooth((1.18 - t) / 0.26)
        free.actuate('fist', action, 0, -18.5 + lift * 9.5, -8.3 + lift * 8.6, 6.1 + lift, dt, true)
      } else if (id === 2) free.actuate('open', action, test, -20.4, -9.6, 1, dt, true)
      else if (listen) free.actuate('point', action, test, -11, -6.8, -8, dt, true)
      else free.actuate('fist', action, test, -13.1 + test * 3, -20.1, 6.1, dt, true)
    }
    return lean
  }
}

export function workpiece(actor: ReturnType<typeof createResident>, id: number) {
  const service = inspection(actor, id)
  // Lev's insulated carrier is part of his silhouette.
  if (id === 1)
    return (n: Neighbour, _age: number, dt: number, reduced: boolean, take?: Take) => service(n, dt, reduced, take)
  const b = new Batch()
  if (!id) lantern(b)
  else if (id === 2) flask(b)
  else tackle(b)
  const wide = id === 3
  for (const s of sides) b.beam([0, s * 5.63, 0], [0, s * 5.63, 6], 0.97, iron)
  b.beam([0, -6.5, 0], [0, 6.5, 0], 1.36, ink, 9)
  const item = model(b)
  const cup = id === 2 ? enamel() : undefined
  const handle = id === 0 ? dynamo() : undefined
  if (handle) item.add(handle)
  const halo = id === 0 ? serviceBulb() : undefined
  if (halo) item.add(halo)
  if (cup) item.add(cup)
  const { chest, limbs } = actor.body
  const hand = limbs[1]
  const gesture = gestureRig(hand, wide)
  chest.add(item)
  const grip = new Vector3()
  let lifted = 0
  return function show(n: Neighbour, age: number, dt: number, reduced: boolean, take?: Take, alarm = 0) {
    const lean = service(n, dt, reduced, take)
    const cue = take?.human && take.listen ? lean : id === 0 ? alarm : 0
    const show = !!take && take.elapsed < take.duration
    const talk = show && !take?.human
    const phase = take ? take.elapsed : age
    const beat = Math.pow(Math.max(0, Math.sin(phase * 3.1 - 0.71)), 4)
    const lift = take ? (talk ? 0.76 + 0.24 * beat : 0.57) : n.work ? 0.38 + 0.15 * beat : n.gaze ? 0.29 : 0
    lifted = mix(lifted, Math.max(lift, alarm * 0.72), reduced ? 1 : 1 - Math.exp(-dt * 5.34))
    const f = clamp(lifted, 0, 1)
    const bounce = reduced ? 0 : Math.sin(age * 3.8) * 0.49
    // In rib-cage space. Solve the arm first, then attach the grip to the
    // knuckles, including the small rotation introduced by the wrist.
    const x = mix(mix(22, 16.3, f), id === 0 ? 11.6 : id === 2 ? 10.3 : 12.45, lean)
    const y =
      mix(mix(2.4, 32.4, f), id === 0 ? 25.6 : id === 2 ? 16.9 : 15.8, lean) +
      bounce +
      (id === 3 ? 17.2 : id === 0 ? 1.8 : 0) * cue
    const z = mix(mix(18, 30, f), 27.4, lean)
    hand.elbow.rotation.y = hand.elbow.rotation.z = 0
    gesture.actuate('fist', 1, 0, x - (wide ? 19.04 : 17), y - 37, z - 27 - (wide ? 1.4 : 0), dt, true)
    grip.set(-2.7, -6.67, 0)
    for (const bone of [hand.wrist, hand.elbow, hand.shoulder]) grip.applyQuaternion(bone.quaternion).add(bone.position)
    item.position.copy(grip)
    item.rotation.set(
      0.08 - f * 0.17 + bounce * 0.04,
      -0.23 + 0.16 * f + lean * bounce * 0.33,
      0.07 - 0.16 * f + lean * (id === 0 ? 0.19 : id === 2 ? 0.22 : 0.41) - cue * (id === 3 ? 0.29 : 0)
    )
    if (handle) handle.rotation.x = reduced || !take ? 0 : Math.PI * 4 * smooth((phase - 0.13) / 1.14) * Number(cue > 0)
    if (halo) {
      halo.visible = cue > 0.001
      halo.material.uniforms.intensity.value = cue * (reduced ? 0.74 : 0.97 + 0.19 * Math.sin(phase * 12))
    }
    if (cup) {
      const show = cue * smooth((phase - 0.24) / 0.28) * smooth((1.18 - phase) / 0.26)
      cup.position.set(-15.8 * show, 11 + 12.9 * show, 10 - 1.6 * show)
      cup.rotation.set(-1.07 * show, 0, 1.66 * show)
    }
  }
}
