import { Group, Vector3, type PerspectiveCamera } from 'three'
import { Kit, discardScenery, pi, snow, gold } from './village-kit.ts'
import { bed, tub, shell, wall, furnishing, stations } from './room-art.ts'
import { walls, furniture } from './adventures.ts'
import { createPet } from './pets.ts'
import { createPerson, styleFor } from './people.ts'
import { shadow } from './actor.ts'
import type { PetData } from './game.ts'

// The eighteen front doors around the two outer streets, in lot order.
export const doors: {
  x: number
  z: number
  yaw: number
  type: 'lab' | 'parlour' | 'studio' | 'playhouse'
  host: number
}[] = []
function door(x: number, z: number, yaw: number) {
  const n = doors.length
  doors.push({
    x,
    z,
    yaw,
    type: (['lab', 'parlour', 'studio', 'playhouse'] as const)[n % 4],
    host: [11, 4, 9, 12, 15, 2, 0, 1, 6, 5, 7, 3, 14, 10, 8, 13, 9, 12][n],
  })
}
for (let i = 0; i < 5; i++) {
  door(-22 + i * 10, -22.12, 0)
  door(-22 + i * 10, 22.12, pi)
}
for (let i = 0; i < 4; i++) {
  door(-22.21, i * 10 - 15, pi / 2)
  door(36.09, i * 10 - 15, -pi / 2)
}

export type RoomFocus = 'bath' | 'sleep' | 'decorate' | 'theatre' | 'piano' | 'machine' | ''
export type Site = { key: string; x: number; y: number; z: number; yaw: number }
export const tubZ = -3.63,
  bedX = -4.711,
  tubX = 4.704
export const centre = (x: number, z: number, yaw: number, d: number) => ({
  x: x + d * Math.sin(yaw),
  z: z + d * Math.cos(yaw),
})
export function createRoom(area: number, layout: number[], colour: number) {
  const root = new Group()
  const back = area === 7
  const house = doors[area - 8]
  const walls3d: Group[] = []
  const b = new Kit()
  shell(b)
  const sites: Site[] = []
  const occupied: number[][] = []
  const add = (key: string, x: number, z: number, y: number, yaw = 0, w = 1.41, d = 1.2) => {
    sites.push({ key, x, y, z, yaw })
    if (w) occupied.push([x, z, w, d])
  }
  for (let i = 0; i < 4; i++) {
    const wallPart = wall(i % 2 ? 11.33 : 13.33, walls[back ? colour : (area + 1) % walls.length], i === 2)
    wallPart.rotation.y = (i * pi) / 2
    const here = centre(0, 0, (i * pi) / 2, i % 2 ? -6.5 : -5.5)
    wallPart.position.set(here.x, 0, here.z)
    walls3d.push(wallPart)
    root.add(wallPart)
  }
  const guest = house && createPerson(styleFor(house.host + 1))
  const activity =
    house && ({ parlour: 'scoop', lab: 'machine', studio: 'pairs', playhouse: 'theatre' } as const)[house.type]
  if (back) {
    b.place(bedX, 0, tubZ, 0, () => bed(b))
    b.place(tubX, 0, tubZ, 0, () => tub(b))
    add('sleep', bedX, tubZ, 2.14)
    add('bath', tubX, tubZ, 2.313)
  } else if (guest) {
    b.place(0, 0, -3.315, 0, () => furnishing(b, activity))
    add(activity, 0, -3.315, activity === 'machine' ? 3.631 : 2.99, 0, 1.52, 1.418)
    guest.root.position.set(-2.828, 0, -2.36)
    guest.root.rotation.y = 0.512
    root.add(guest.root)
    add('npc' + house.host, -2.828, -2.36, 2.227, 0, 0.41, 0.42)
    for (const s of [-1, 1]) {
      b.place(s * 4.62, 0, tubZ, 0, () =>
        furnishing(b, (['sofa', 'cake', 'flowers', 'aquarium', 'disco', 'telescope'] as const)[(s + area) % 6]),
      )
      occupied.push([s * 4.62, tubZ, 1.39, 1.11])
    }
  }
  add('leave', 0, 4.88, 2.18, pi, 0)
  const set = back ? layout : [4, 3, 0, 0, 6 + (area % 4), 2]
  for (const [i, [x, z, yaw]] of stations.entries()) {
    if (!set[i]) continue
    const item = furniture[set[i]]
    b.place(x, 0, z, yaw, () => furnishing(b, item))
    if (
      item === 'theatre' ||
      item === 'piano' ||
      item === 'disco' ||
      item === 'telescope' ||
      item === 'bookcase' ||
      item === 'cake'
    ) {
      add(item + ':' + i, x, z, item === 'theatre' ? 3.158 : 2.391, yaw, yaw ? 0.97 : 1.324, yaw ? 1.31 : 0.921)
    } else occupied.push([x, z, yaw ? 0.92 : 1.324, yaw ? 1.31 : 0.911])
  }
  root.add(b.finish())
  const bubbles = new Group(),
    curtains = new Group(),
    puppets = new Group(),
    stars = new Group()
  const shade = shadow(1, 1)
  root.add(bubbles, curtains, puppets, stars, shade)
  // Small moving props are kept in separate batches from the static room.
  for (let j = 0; j < 4; j++) {
    const soap = new Kit()
    for (let i = 0; i < 8; i++) {
      const x = Math.cos(i * 2.7 + j * 0.784),
        z = Math.sin(i * 2.7 + j * 0.784)
      const r = 0.238 + 0.074 * (i % 3)
      soap.shape('ball', i % 2 ? 0xa9eeff : snow, x * 0.927, 0, z * 0.687, r)
      soap.shape('light', snow, x * 0.927 - 0.051, 0.072, z * 0.687 + 0.099, 0.056)
    }
    bubbles.add(soap.finish())
  }
  const rain = new Kit()
  for (let i = 0; i < 20; i++)
    rain.shape(
      'light',
      0x91e5ff,
      0.706 + Math.cos(i) * 0.182,
      (i * 0.285) % 1.451,
      0.029 + Math.sin(i) * 0.18,
      0.042,
      0.217,
      0.042,
    )
  const drops = rain.finish()
  root.add(drops)
  for (const s of [-1, 1]) {
    const drape = new Kit()
    for (let j = 0; j < 6; j++)
      drape.box(j % 2 ? 0xa33062 : 0xdb224a, s * (0.094 + 0.169 * j), 1.612, 0.414, 0.178, 1.419, 0.121)
    curtains.add(drape.finish())
    const star = new Kit()
    star.shape('star', gold, 0, 0, 0, 0.295, 0.295, 0.121)
    stars.add(star.finish())
  }
  const cast: ReturnType<typeof createPet>[] = []
  let focus: RoomFocus = '',
    actionAt = 0,
    foam = 0,
    move = 0,
    now = 0
  let spot: Site | undefined
  let pet: ReturnType<typeof createPet> | undefined
  let petData: PetData | undefined
  let sceneAction = ''
  function inspect(next: RoomFocus, friend?: PetData, id?: string) {
    focus = next
    spot = sites.find((p) => p.key === (id || focus))
    actionAt = now
    sceneAction = ''
    foam = move = 0
    refreshPet(friend)
    if (next === 'theatre' && spot) {
      for (const actor of cast) actor.dispose()
      cast.length = 0
      for (const kind of [friend?.kind ?? 2, friend?.kind === 9 ? 10 : 9]) {
        const actor = createPet(kind, 1, 0, false, friend?.kind === kind ? friend.mix : undefined)
        actor.root.scale.setScalar(0.614)
        cast.push(actor)
        puppets.add(actor.root)
      }
      for (const part of [puppets, curtains]) {
        part.position.set(spot.x, 0, spot.z)
        part.rotation.y = spot.yaw
      }
    }
  }
  // Growth can happen during a bath. Keep the soap, water and camera in place.
  function refreshPet(friend?: PetData) {
    pet?.dispose()
    pet = undefined
    petData = friend
    if ((focus === 'bath' || focus === 'sleep' || focus === 'machine') && friend) {
      pet = createPet(friend.kind, friend.stage, friend.wear, focus === 'sleep', friend.mix)
      root.add(pet.root)
      if (friend.stage === 2) pet.root.scale.setScalar(0.713)
    }
  }
  function direct(key: string) {
    sceneAction = key
    move = now
    if (key === 'soap') foam++
  }
  function update(t: number, cam: PerspectiveCamera) {
    now = t
    const dt = t - move
    if (guest) guest.animate(t, 0, false, t % 6 < 1, false, false)
    const duration = t - actionAt
    if (focus === 'decorate') {
      cam.position.set(0, Math.max(14, 11.3 / cam.aspect), 5.31)
      cam.lookAt(0, 0, 1)
    } else if (focus === 'sleep') {
      const view = centre(bedX, tubZ, 0.438, Math.max(2.334, 1.583 / cam.aspect))
      cam.position.set(view.x, 2.46, view.z)
      cam.lookAt(bedX, 1.138, tubZ + 0.131)
    } else if (spot) {
      const yaw = spot.yaw + (focus === 'bath' ? -0.34 : 0)
      const at = centre(spot.x, spot.z, yaw, Math.max(focus === 'theatre' ? 3.21 : 4.15, 3.682 / cam.aspect))
      cam.position.set(at.x, focus === 'theatre' ? 2.18 : focus === 'machine' ? 3.15 : 4.1, at.z)
      const h = focus === 'machine' ? 1.942 : focus === 'theatre' ? 1.338 : 0.68
      cam.lookAt(spot.x, h, spot.z)
    }
    for (const [i, part] of walls3d.entries()) {
      part.visible =
        cam.position.dot(new Vector3(Math.sin((i * pi) / 2), 0, Math.cos((i * pi) / 2))) > -(i % 2 ? 6.14 : 5.11)
    }
    bubbles.visible = !!(focus === 'bath' && foam && !(sceneAction === 'rinse' && dt > 1.3))
    drops.visible = focus === 'bath' && sceneAction === 'rinse' && dt < 1.6
    if (drops.visible) drops.position.set(tubX, 1.012 - ((dt * 4) % 0.352), tubZ)
    shade.visible = focus === 'sleep'
    stars.visible = focus === 'sleep' || focus === 'machine'
    if (stars.visible)
      stars.children.forEach((v, i) => {
        const h = (t * 0.57 + 0.5 * i) % 1
        if (focus === 'machine') v.position.set((i ? 1 : -1) * (0.644 + 0.477 * h), 1.53 + h * 1.806, -2.613)
        else v.position.set(bedX + 0.571 + 0.425 * h, 1.628 + h * 0.87, tubZ + 0.256)
        v.scale.setScalar(Math.sin(h * pi))
        v.rotation.z = t
      })
    if (bubbles.visible) {
      bubbles.children.forEach((v, j) => {
        v.visible = j <= foam
        v.position.set(tubX, 0.978 + ((t * 0.657 + j * 0.275) % 0.84) * (drops.visible ? 0.421 : 1), tubZ)
        v.rotation.y = t * 0.612 + j
        v.scale.setScalar(sceneAction === 'rinse' ? Math.max(0.01, 1 - dt / 1.3) : 0.859 + 0.091 * Math.sin(t * 5 + j))
      })
    }
    if (pet && focus === 'machine' && spot) {
      const f = Math.min(1, duration / 1.39)
      const egg = petData?.stage === 0
      const scale = egg ? 1.65 : petData?.stage === 1 ? 1.14 : 0.796
      pet.root.position.set(
        spot.x,
        (egg ? 1.53 : 1.337) + Math.sin(t * 2) * 0.11 + 0.505 * Math.sin(f * pi),
        spot.z + 0.578,
      )
      pet.root.rotation.y = f * pi * 2 + 0.263
      pet.root.scale.setScalar(scale * Math.max(0.015, 1 - (1 - f) ** 2))
      pet.animate(t, 0, false, f < 1)
    } else if (pet && petData) {
      const washing = focus === 'bath'
      if (washing) {
        pet.root.position.set(tubX, petData.stage === 2 ? 0.667 : 0.837, tubZ)
        pet.root.rotation.y = -0.31
      } else {
        const r = petData.stage === 2 ? 0.71 : petData.stage === 1 ? 0.534 : 0.316
        shade.position.set(bedX - r * 0.067, 0.786, tubZ + r * 0.321)
        shade.scale.set(r * 0.587, 1, r * 0.998)
        pet.root.position.set(bedX + r * 0.091, 0.79, tubZ)
        shade.rotation.y = pet.root.rotation.y = petData.stage === 0 ? 0.437 : -0.353
      }
      pet.animate(t, 0, false, washing && dt < 1.5)
    }
    puppets.visible = curtains.visible = focus === 'theatre'
    if (puppets.visible) {
      curtains.children.forEach((v, i) => {
        v.scale.x = Math.max(0.032, 1 - duration * 0.625)
        v.position.x = (1 - v.scale.x) * (i ? 1 : -1)
      })
      cast.forEach((actor, i) => {
        const hop = sceneAction === 'puppet' + i || sceneAction === 'duet'
        const wave = hop && dt < 2
        actor.root.position.set(
          (i ? 1 : -1) * 0.471,
          1.019 + Math.sin(t * 3 + i) * 0.047 + (wave ? 0.36 * Math.abs(Math.sin(dt * 8)) : 0),
          0.053,
        )
        actor.root.rotation.y = wave ? dt * pi : Math.sin(t * 2 + i) * 0.27
        actor.animate(t, 0, false, wave)
      })
    }
  }
  function blocked(x: number, z: number, r = 0.41) {
    return (
      Math.abs(x) > 6.34 - r ||
      Math.abs(z) > 5.36 - r ||
      occupied.some(([a, b, w, d]) => Math.abs(x - a) < w + r && Math.abs(z - b) < d + r)
    )
  }
  function dispose() {
    guest?.dispose()
    pet?.dispose()
    for (const actor of cast) actor.dispose()
    discardScenery(root)
  }
  return {
    root,
    dispose,
    sites,
    blocked,
    update,
    inspect,
    refreshPet,
    direct,
    activity,
    get focus() {
      return focus
    },
    get key() {
      return sceneAction
    },
    get foam() {
      return foam
    },
  }
}
