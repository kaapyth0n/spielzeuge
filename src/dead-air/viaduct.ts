import * as T from 'three'
import type { Race } from './races'
import { daylight, seascape } from './viaduct-sky'
import { ribbon } from './viaduct-surface'
import { Kit } from './viaduct-kit'
import { quarter } from './viaduct-blocks'
import { port } from './viaduct-harbor'
import { deck } from './viaduct-deck'
import { signage } from './viaduct-print'
import { district } from './viaduct-material'

export { roadFrame } from './viaduct-course'

export function viaduct(race: Race, scene: T.Scene, low: boolean) {
  const before = scene.fog
  const atmosphere = new T.FogExp2(0xf45c91, 0.00381)
  scene.fog = atmosphere
  const day = daylight(race, low)
  const sky = seascape(scene, day, low)
  const road = ribbon(scene, race, day, low)
  const labels = signage(low)
  const structure = new Kit(race),
    moves = new Kit(race)
  deck(structure, moves, low)
  const rail = district(scene, day, structure, labels, 'Aurora • viaduct')
  quarter(structure, low)
  port(structure, moves, low)
  const blocks = district(scene, day, structure, labels, 'Aurora • east bank', !low)
  const animation = district(scene, day, moves, labels, 'Aurora • tide', !low)
  function update(s: number, t: number, reverse = false) {
    day.update(s, t)
    atmosphere.color.copy(day.uniforms.fog.value)
    road.update(s, reverse)
    rail.update(s, reverse)
    blocks.update(s, reverse)
    animation.update(s, reverse)
  }
  update(0, race.t)
  return {
    update,
    dispose() {
      sky()
      road.dispose()
      rail.dispose()
      blocks.dispose()
      animation.dispose()
      labels.dispose()
      if (scene.fog === atmosphere) scene.fog = before
    },
  }
}
