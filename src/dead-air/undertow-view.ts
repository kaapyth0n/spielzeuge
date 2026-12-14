import { bounceLight, shafts } from './undertow-beams'
import type * as T from 'three'
import { carriage } from './undertow-carriage'
import { drains } from './undertow-lids'
import { drive, stillOnGrid } from './undertow-motion'
import { spray } from './undertow-spray'
import { crowns, ribbon } from './undertow-water'
import type { Tide } from './tide'

export function pressure(scene: T.Scene, city: T.Group, reduced: boolean) {
  const { uniforms, update } = drive(reduced)
  const glow = shafts(scene, uniforms)
  const cast = reduced ? null : bounceLight(city, uniforms)
  const hatches = drains(scene, uniforms)
  const wake = ribbon(scene, uniforms)
  const mist = reduced ? null : spray(scene, uniforms)
  const spill = reduced ? null : crowns(scene, uniforms)
  const train = reduced ? null : carriage(scene, uniforms)
  return {
    update(game: Tide, low: boolean, pitch: number) {
      const p = game.p
      const visible = p.x > -100 && p.x < 77 && p.z > 0 && p.z < 108
      hatches.mesh.visible = visible
      const phase = update(game)
      wake.visible = visible && !reduced && (phase.live || phase.train > 0)
      if (mist) mist.mesh.visible = phase.live && visible
      if (spill) spill.visible = phase.live && visible
      if (train) {
        if (visible) train.update(phase.elapsed, phase.route, phase.origin, phase.reply)
        else train.hide()
      }
      if (mist) mist.detail(low)
      glow.visible = visible
      cast?.(visible)
      return phase.quiet && stillOnGrid(game, pitch)
    },
    dispose() {
      hatches.dispose()
      mist?.dispose()
      train?.dispose()
    },
  }
}
