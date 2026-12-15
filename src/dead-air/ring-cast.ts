import { keepsake } from './ring-cast-mercy'
import { relay } from './ring-cast-relay'
import type { Scene, SkinnedMesh, BufferGeometry } from 'three'
import { createActor, createFighter } from './actors'
import type { Fighter } from './street-fight'
import { performance } from './ring-cast-motion'
import { feedback } from './ring-cast-flash'
import { exposure } from './ring-cast-echo'
import { kit } from './ring-cast-kit'
import { lightRig } from './ring-cast-ink'

export function company(scene: Scene, duel: boolean, low: boolean, stencil = false) {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const gift = duel ? undefined : keepsake(scene)
  const uniforms = new Map<number, BufferGeometry>()
  function outfit(f: Fighter, field: Fighter[]) {
    const id = f.id
    const a = id < 3 ? createActor(id) : createFighter(id, low && !duel)
    const { root, body } = a
    const mesh = body.pelvis.parent as SkinnedMesh
    let shift = 0
    if (!duel && (id === 3 || id === 4)) {
      // The tail of the last wave may still be on screen. Count only the
      // current line-up on this side of the players.
      for (let i = field.indexOf(f) - 1; i >= 0 && field[i].ai; i--) {
        if (field[i].id === id) shift++
      }
    }
    if (id < 3 || shift) {
      const key = id + shift * 6
      if (!uniforms.has(key)) uniforms.set(key, kit(mesh, id, body, shift))
      mesh.geometry = uniforms.get(key)!
    }
    const ink = lightRig(mesh, body, id, duel, low, stencil)
    root.scale.setScalar(id === 5 ? 1.23 : 1)
    scene.add(root, ink.contact)
    const play = performance(body, f, duel)
    const gear = id === 5 ? relay(scene, body, f, !!reduce) : undefined
    const marks = feedback(scene, body, f, duel, low || reduce)
    const echoes = low || reduce ? undefined : exposure(scene, mesh, f)
    return {
      body,
      draw(field: Fighter[], elapsed: number, victor?: Fighter, transition = 0, offset = 0) {
        const beat = play(field, elapsed, victor, transition, offset)
        if (!beat) return
        const { cue, damage, shield, flare } = beat
        ink.update(f, elapsed, damage, cue.charge, flare, shield, field, transition)
        marks.draw(elapsed, beat, offset)
        gear?.draw(elapsed, offset)
        echoes?.draw(elapsed, cue)
      },
      dispose() {
        root.removeFromParent()
        ink.dispose()
        marks.dispose()
        echoes?.dispose()
        gear?.dispose()
        a.dispose()
      },
    }
  }
  const actors = new Map<Fighter, ReturnType<typeof outfit>>()
  function update(field: Fighter[], elapsed: number, victor?: Fighter, transition = 0, offset = 0) {
    for (const [f, a] of actors)
      if (!field.includes(f)) {
        a.dispose()
        actors.delete(f)
      }
    for (const f of field) {
      let a = actors.get(f)
      if (!a) {
        a = outfit(f, field)
        actors.set(f, a)
      }
      a.draw(field, elapsed, victor, transition, offset)
    }
    if (gift) {
      const boss = field.find((f) => f.id === 5 && f.graceBeat)
      const player = boss && field.find((f) => f.id < 3 && f.graceBeat)
      gift.update(boss, boss && actors.get(boss)?.body, player && actors.get(player)?.body)
    }
  }
  return {
    update,
    dispose: () => {
      gift?.dispose()
      for (const a of actors.values()) a.dispose()
      actors.clear()
      for (const part of uniforms.values()) part.dispose()
      uniforms.clear()
    },
  }
}
