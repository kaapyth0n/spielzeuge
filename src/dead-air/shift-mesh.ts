import type * as T from 'three'
import { createResident } from './actors'
import { Batch, ink, type Vec } from './architecture-mesh'
import { dist } from './port'
import { contact } from './port-light'
import { model } from './traffic'
import type { Tide } from './tide'
import type { Worker } from './works-shift'

const looks = [2, 12, 1, 8, 10, 3, 14, 6]

// The Works sleeve wraps the upper arm, so the same reflective chevrons
// read from the front, the side and down the line behind the player.
function sleeve() {
  const b = new Batch()
  const mint = 0x81ffda
  function point(i: number, y: number): Vec {
    const a = (i * Math.PI) / 8
    const r = 8.4 + (y + 18) * 0.158
    return [r * Math.sin(a), y, (r + 0.35) * Math.cos(a)]
  }
  const chevron = (j: number) => -13.7 + Math.abs((j % 4) - 2) * 1.28
  for (let i = 0; i < 16; i++) {
    const light = 0.74 + 0.21 * Math.cos((i * Math.PI) / 8 - 1)
    const a = chevron(i),
      c = chevron(i + 1)
    function panel(l: number, r: number, u: number, v: number, tint: number) {
      b.quad(point(i, l), point(i + 1, r), point(i + 1, v), point(i, u), tint, undefined, light)
    }
    panel(-18.5, -18.5, -17, -17, ink)
    panel(-17, -17, -15.8, -15.8, mint)
    panel(-15.8, -15.8, a, c, 0x184d56)
    panel(a, c, a + 3, c + 3, mint)
    panel(a + 3, c + 3, -7.1, -7.1, 0x21605c)
    panel(-7.1, -7.1, -5.8, -5.8, i % 8 < 2 ? 0xffbd57 : ink)
  }
  return model(b)
}

export function shiftMesh() {
  const pool: ReturnType<typeof createResident>[] = []
  let band: ReturnType<typeof sleeve>
  let shadow: ReturnType<typeof contact>
  function recruit(index: number) {
    const actor = createResident(looks[index])
    const { shoulder } = actor.body.limbs[index % 2]
    const patch = (band ??= sleeve()).clone()
    if (Math.abs(shoulder.position.x) > 22) patch.scale.set(1.17, 1, 1.17)
    shoulder.add(patch)
    actor.root.name = 'Works • ' + index
    actor.root.add((shadow ??= contact(1.23, 1, 0.69)).clone())
    actor.root.visible = false
    return actor
  }

  return (crew: readonly Worker[], scene: T.Scene, g: Tide, dt: number, low: boolean, reduced: boolean) => {
    for (const actor of pool) if (actor) actor.root.visible = false
    const range = low ? 23 : 33
    let warmed = false
    for (const m of crew) {
      const d = dist(m, g.p)
      // Spread cold rig construction over approach frames. A cut directly
      // to the group still shows everyone on the first rendered frame.
      if (d > range) {
        if (d < range + 6 && !warmed && !pool[m.index]) {
          pool[m.index] = recruit(m.index)
          warmed = true
        }
        continue
      }
      const actor = (pool[m.index] ??= recruit(m.index))
      const { root } = actor
      if (root.parent !== scene) scene.add(root)
      root.visible = true
      root.position.set(m.x, m.y, m.z)
      root.rotation.y = m.yaw
      const moving = m.speed > 0.21
      actor.animate(moving ? (m.speed > 2.66 ? 'run' : 'walk') : 'idle', g.p.clock * 60 + m.index * 29, {
        speed: m.speed,
        dt,
        look: !moving && !reduced && d < 6 ? g.p : undefined,
      })
    }
  }
}
