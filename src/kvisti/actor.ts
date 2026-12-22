import {
  CircleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  Scene,
  OrthographicCamera,
  HemisphereLight,
  DirectionalLight,
  WebGLRenderer,
} from 'three'
import { createPerson, type Style } from './people.ts'
import { createPet } from './pets.ts'
import { vehicle, wrapped } from './toys.ts'
import type { PetData } from './game.ts'
import type { PeerState } from './online.ts'

const shadowMaterial = new MeshBasicMaterial({ transparent: true, opacity: 0.22, color: 0x35336e, depthWrite: false })
const disk = new CircleGeometry(1, 24).rotateX(-Math.PI / 2)
export function shadow(w: number, d: number) {
  const shape = new Mesh(disk, shadowMaterial)
  shape.position.y = 0.045
  shape.scale.set(w, 1, d)
  return shape
}
export function illuminate(scene: Scene) {
  const sun = new DirectionalLight(0xffedcd, 2.1)
  sun.position.set(-18, 30, 16)
  scene.add(new HemisphereLight(0xfffaff, 0xcac9ff, 1.9), sun)
}
export function avatar(style: Style, p: PetData | undefined, ride: number, local: boolean) {
  const root = new Group()
  const doll = createPerson(style)
  const pet = p && createPet(p.kind, p.stage, p.wear, false, p.mix)
  const present = !p && local ? wrapped() : undefined
  const wheels = (ride === 1 || ride === 2) && vehicle(ride === 2)
  const size = ride ? 1.1 : 0.53
  const base = shadow(size, size * 0.81)
  const friend = pet?.root || present?.root
  const spot = shadow(p?.stage === 2 ? 0.86 : 0.5, p?.stage === 2 ? 0.75 : 0.39)
  const rider = new Group()
  root.add(base, rider)
  rider.add(doll.root)
  if (wheels) rider.add(wheels.root)
  if (ride) doll.root.position.set(0, ride >= 3 ? 0.6 : 0.355, -0.08)
  if (friend) {
    if (ride >= 3) rider.add(friend)
    else root.add(friend, spot)
    spot.visible = ride < 3
  }
  let phase = 0
  function pose(state: PeerState, t: number, floor: number) {
    const { x, y, z, yaw, speed, jump, wave, dance } = state
    root.position.set(x, floor, z)
    rider.rotation.y = yaw
    rider.position.y = y - floor
    const air = ride === 2 || ride === 4
    if (air) rider.rotation.z = 0.045 * Math.sin(t * 2)
    if (ride === 4) rider.position.y += 0.054 * Math.sin(t * 6.48 - 1.42)
    if (wheels) wheels.animate(t, speed)
    doll.animate(t, speed, jump, wave, !!ride, dance)
    if (!friend) return
    pet?.animate(t, speed, jump, wave || dance, ride === 4)
    if (ride >= 3) return
    const spread = (ride === 1 ? 1.7 : air ? 3 : 1.04) + (p?.stage === 2 ? 0.48 : 0)
    const fx = Math.cos(yaw) * spread - Math.sin(yaw) * 0.42,
      fz = -Math.sin(yaw) * spread - Math.cos(yaw) * 0.42
    const snap = phase++ === 0 ? 1 : 0.15
    friend.position.x += (fx - friend.position.x) * snap
    friend.position.z += (fz - friend.position.z) * snap
    friend.position.y = air ? y - floor + 0.15 : (y - floor) * 0.72
    if (present) friend.position.y += 0.16 + 0.1 * Math.sin(t * 2.5)
    friend.rotation.y = present ? t * 0.78 : yaw - 0.2
    spot.position.set(friend.position.x, 0.046, friend.position.z)
  }
  function dispose() {
    doll.dispose()
    pet?.dispose()
    present?.dispose()
    if (wheels) wheels.dispose()
    root.removeFromParent()
  }
  return { root, pose, dispose, friend }
}

// A small shared photo studio renders the actual toys for closet and pet cards.
const cache = new Map<string, string>()
let studio: WebGLRenderer
export function portrait(subject: Style | PetData | 'plane' | 'car' | 'gift', full = false) {
  const animal = typeof subject === 'object' && 'kind' in subject ? subject : undefined
  const key = JSON.stringify(animal ? [animal.kind, animal.stage, animal.wear, animal.mix] : subject) + full
  if (cache.has(key)) return cache.get(key)!
  if (!studio) {
    studio = new WebGLRenderer({ antialias: true, alpha: true })
    studio.setSize(224, 224)
  }
  const scene = new Scene()
  illuminate(scene)
  const human = typeof subject === 'object' && 'hair' in subject
  const model =
    typeof subject === 'string'
      ? subject === 'gift'
        ? wrapped()
        : vehicle(subject === 'plane')
      : 'kind' in subject
        ? createPet(subject.kind, subject.stage, subject.wear, false, subject.mix)
        : createPerson(subject)
  scene.add(model.root)
  const half = human
    ? full
      ? 1.1
      : 0.6
    : subject === 'plane'
      ? 2.54
      : subject === 'car'
        ? 1.65
        : subject === 'gift'
          ? 0.78
          : animal?.stage === 2
            ? animal.mix === 15
              ? 1.84
              : 1.48
            : animal?.mix === 15 && animal.stage === 1
              ? 0.96
              : 0.81
  const y = human ? (full ? 0.99 : 1.47) : half * 0.72
  const camera = new OrthographicCamera(-half, half, half, -half, 0.1, 30)
  camera.position.set(human ? 1.45 : 4, y + (human ? 0.5 : 2.8), 8)
  camera.lookAt(0, y, 0)
  studio.render(scene, camera)
  const url = studio.domElement.toDataURL()
  model.dispose()
  if (cache.size > 86) cache.delete(cache.keys().next().value!)
  cache.set(key, url)
  return url
}
