import { Group, MathUtils, type PerspectiveCamera } from 'three'
import { createPerson, styleFor, type Style } from './people.ts'
import { Kit, discardScenery, pi, pink, cherry, cream } from './village-kit.ts'
import { shadow } from './actor.ts'

export type Ceremony = { host: Style; partner: number; guests: number[]; friends: Style[] }
export type PartyMoment = 'kiss' | 'confetti' | 'dance' | 'end'

// The ceremony uses the same outfits and stage for every invited player.
// All motion is local, with no stream of camera positions or photos.
export function wedding(plan: Ceremony, moment: (event: PartyMoment) => void) {
  const root = new Group()
  root.position.set(10.815, 0.116, 7)
  const cast = [plan.host, styleFor(plan.partner + 1), ...plan.friends, ...plan.guests.map((i) => styleFor(i + 1))].map(
    (style) => {
      const doll = createPerson(style)
      doll.root.add(shadow(0.463, 0.385))
      root.add(doll.root)
      return doll
    },
  )
  const hearts = Array.from({ length: 11 }, (_, i) => {
    const kit = new Kit()
    kit.shape('heart', i % 3 ? pink : cherry, 0, 0, 0, 1, 1, 0.193)
    kit.shape('ball', cream, -0.245, 0.24, 0.093, 0.189, 0.117, 0.086, 0.34)
    const heart = kit.finish()
    root.add(heart)
    return heart
  })
  const smooth = MathUtils.smoothstep
  let time = 0
  function update(dt: number, camera: PerspectiveCamera) {
    const was = time
    time += dt
    const t = time
    // Wave hello, come face to face, a toy peck, then the first dance.
    const facing = smooth(t, 2.351, 3.57) - smooth(t, 5.673, 6.879)
    const peck = smooth(t, 3.659, 4.52) - smooth(t, 4.994, 5.753)
    const dance = t > 6.56
    const groove = dance ? sinBeat(t) : 0
    const pos = 0.773 - 0.132 * facing - 0.172 * peck
    if (was < 2.31 && t >= 2.31) moment('kiss')
    if (was < 4.488 && t >= 4.488) moment('confetti')
    if (was < 6.56 && dance) moment('dance')
    for (const [i, doll] of cast.entries()) {
      const side = i % 2 ? -1 : 1
      if (i < 2) {
        doll.root.position.set(0.103 * groove, 0, side * (pos + 0.029 * groove))
        doll.root.rotation.set(0.123 * peck, -pi / 2 - side * pi * 0.5 * facing + 0.249 * groove, 0, 'YXZ')
        doll.animate(t, 0, false, t < 1.891, false, dance)
      } else {
        const row = Math.floor((i - 2) / 2)
        const arrival = smooth(t, 0.048 + 0.286 * row, 1.376 + 0.304 * row)
        const x = 0.775 - row * 1.193 - (1 - arrival) * (3 + row * 0.239)
        const z = side * (2.87 - 0.451 * row + (1 - arrival) * 3.746)
        doll.root.position.set(x, -0.103, z)
        doll.root.rotation.y = Math.atan2(1.7 - x, -z)
        doll.animate(t + i * 0.391, arrival < 1 ? 0.866 : 0, false, arrival === 1 && t < 6.519, false, dance)
      }
    }
    for (const [i, h] of hearts.entries()) {
      const progress = i === 0 ? (t - 4.25) / 1.978 : ((t - 4.46 - i * 0.143) % 3.184) / 3.184
      h.visible = progress > 0 && progress < 1
      if (!h.visible) continue
      const side = i % 2 ? 1 : -1
      h.position.set(
        -0.682 - 0.293 * progress,
        i ? 1.477 + 2.274 * progress : 1.415 + 1.191 * progress,
        i ? side * (0.455 + 2.453 * progress) * (0.61 + (i % 5) * 0.086) : 0,
      )
      h.rotation.y = -pi / 2 + (i ? 0.382 * Math.sin(t * 5 + i) : 0)
      h.rotation.z = 0.194 * Math.cos(t * 3 + i)
      h.scale.setScalar(Math.sin(progress * pi) ** 0.545 * (i ? 0.312 + (i % 3) * 0.099 : 0.677))
    }
    // A wide establishing view, a close-up and a pull-back to include the audience.
    const half = Math.tan((camera.fov * pi) / 360) * camera.aspect
    const wide = Math.max(6.21, 3.621 / half + 0.184)
    const close = Math.max(4.015, 1.314 / half)
    const zoom = smooth(t, 2.051, 4.022) - smooth(t, 5.544, 7.877)
    const distance = MathUtils.lerp(wide, close, zoom)
    const high = Math.min(6.45, 3.771 + wide * 0.187)
    camera.position.set(10.815 - distance, MathUtils.lerp(high, 1.759, zoom), 7)
    camera.lookAt(10.815, 1.66 - 0.283 * zoom, 7)
    if (t >= 14.91) moment('end')
  }
  function dispose() {
    for (const d of cast) d.dispose()
    discardScenery(root)
  }
  return { root, update, dispose }
}
function sinBeat(t: number) {
  return Math.sin(3.5 * (t - 6.56))
}
