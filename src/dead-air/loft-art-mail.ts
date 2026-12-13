import * as T from 'three'
import { Batch, aqua, dark, edge, gold, ink, iron, pink, sides, white } from './architecture-mesh'
import { contact } from './port-light'
import { model } from './traffic'
import { dist, turn } from './port'
import { locals } from './loft-plan'
import { createResident } from './actors'
import type { Tide } from './tide'

// One practical object per rooftop resident. Model units under an actor's
// bones are centimetres, whereas the rest of the city is in metres.
function keepsake(actor: ReturnType<typeof createResident>, id: number) {
  const b = new Batch(),
    { head, chest, limbs } = actor.body
  let joint: T.Bone = chest
  if (id === 0) {
    // Lina's viewfinder, red record tally and shoulder strap.
    for (const s of sides) b.beam([s * 11, 39, 9], [s * 7, 16, 16], 1, ink)
    b.box(0, 7, 17, 17, 11, 6, dark)
    b.box(0, 17, 17, 6, 3, 5, iron)
    b.box(5.1, 14.2, 20, 3.8, 2.4, 1.3, pink)
    b.beam([0, 12, 20], [0, 12, 26], 4.6, edge, 10)
    b.front(0, 8.9, 26.2, 6.1, 6.1, ink)
    b.front(-1.1, 12.1, 26.3, 1.64, 1.82, aqua)
  } else if (id === 1) {
    // The lamp swings on the end of Ivo's left wrist.
    joint = limbs[0].wrist
    for (const s of sides) b.beam([0, -3, 3], [s * 6, -15, 4], 0.67, iron)
    b.drum(0, -29, 4, 6.47, 2, dark, 8)
    b.drum(0, -27, 4, 5.47, 11, 0xffcb71, 8)
    b.drum(0, -16, 4, 6.47, 2, dark, 8)
    for (const s of sides) b.box(5.21 * s, -27, 4, 0.83, 12, 1.42, ink)
  } else if (id === 2) {
    // Film can on a strap, with an old oriel star punch in its lid.
    for (const s of sides) b.beam([s * 11, 38, 8], [s * 5 - 6, 9, 16], 0.91, 0x563740)
    b.beam([-7, 6, 15], [-7, 6, 21], 9.2, iron, 14)
    b.beam([-7, 6, 19], [-7, 6, 22], 7.7, edge, 14)
    b.front(-7, -1, 22.12, 12, 14, ink)
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4
      b.beam([-7, 6, 22.36], [-7 + Math.sin(a) * 5.7, 6 + Math.cos(a) * 5.7, 22.35], 1.22, gold)
    }
  } else {
    joint = head
    b.drum(0, 18, 0, 13.24, 6.17, 0xe55724, 16)
    b.drum(0, 23, 0, 10.96, 2.9, gold, 16)
    b.box(0, 17.3, 11, 24.26, 1.36, 9.17, gold)
    b.box(0, 17.81, 10, 7.36, 5.464, 6.51, dark)
    b.box(0, 19.1, 13.11, 4.2, 2.8, 0.67, white)
  }
  joint.add(model(b))
}
function icon() {
  const m = new Batch()
  m.box(0, -0.146, 0, 0.54, 0.35, 0.053, ink)
  for (const s of sides) {
    m.beam([0.254 * s, 0.181, 0.036], [0.254 * s, -0.138, 0.036], 0.023, white)
    m.beam([0.254 * s, 0.181, 0.036], [0, -0.009, 0.036], 0.021, white)
    m.beam([0.254 * s, -0.133, 0.036], [0.086 * s, 0.044, 0.036], 0.016, white)
    m.beam([s * 0.079, -0.219, 0], [0, -0.298, 0], 0.024, white)
  }
  for (const y of [-0.133, 0.181]) m.box(0, y, 0.031, 0.54, 0.028, 0.028, white)
  m.box(0, -0.027, 0.049, 0.079, 0.087, 0.024, 0xff5b62)
  return model(m)
}
export function rooftopMail(scene: T.Scene, reduced: boolean) {
  const plate = icon()
  const cast = locals.map((q) => {
    const actor = createResident(q.actor)
    const { root } = actor
    root.position.set(q.x, q.y + 0.023, q.z)
    root.rotation.y = -0.428
    keepsake(actor, q.id)
    root.add(contact(1.11, 1.28))
    const mark = plate.clone()
    mark.material = plate.material.clone()
    mark.layers.set(2)
    scene.add(root, mark)
    return { actor, q, mark }
  })
  return (g: Tide, dt: number) => {
    const { p, loft } = g
    const t = reduced ? 0 : p.clock
    const state = p.loft
    for (const { q, actor, mark } of cast) {
      const d = dist(q, p),
        root = actor.root
      root.visible = d < 54
      mark.visible = false
      if (!root.visible) continue
      const here = loft.roof === q.roof
      const near = here && d < 5
      const done = state.quests & (1 << q.id)
      const recipient = state.mail >= 0 && q.id === (state.mail + 1) % locals.length
      const look = near ? Math.atan2(p.x - q.x, p.z - q.z) : -0.51
      root.rotation.y = turn(root.rotation.y, look, 1 - Math.exp(-dt * 5.41))
      actor.animate(
        near ? (d < 2 ? 'talk' : 'listen') : Math.sin(t * 0.86 + q.id) > 0.813 ? 'hail' : 'idle',
        t * 60 + 71 * q.id,
        { dt, look: near ? p : undefined }
      )
      if (!loft.active || d > 36 || (!recipient && (done || state.mail >= 0))) continue
      mark.visible = true
      mark.material.color.setHex(recipient ? 0xffbe38 : 0x70fff1)
      mark.position.set(q.x, q.y + 2.322 + 0.077 * Math.sin(t * 2.15), q.z)
      mark.rotation.y = Math.atan2(p.x - Math.sin(p.bearing) * 4.6 - q.x, p.z + Math.cos(p.bearing) * 4.6 - q.z)
      mark.scale.setScalar(Math.max(0.86, Math.min(3.47, d * 0.133)) * (recipient ? 1.31 : 1))
    }
  }
}
