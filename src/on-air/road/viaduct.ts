import { lighthouse } from './viaduct-beacon'
import { breakwater } from './viaduct-breakwater'
import { seaWalls } from './viaduct-surf'
import { tunnels } from './viaduct-tunnels'
import { searchlights } from './viaduct-search'
import { harbourFlight } from './viaduct-salvage'
import { gallery, streamers } from './viaduct-festival'
import { squall } from './viaduct-squall'
import { roadMirrors, wetRoad } from './viaduct-mirror'
import * as T from 'three'
import type { Race, Driver } from './types'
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
  const wet = wetRoad(race, low)
  if (wet) roadMirrors.set(scene, wet)
  const sweep = searchlights(scene, race, day)
  const weather = squall(scene, race, day, low, wet)
  const road = ribbon(scene, race, day, low, wet)
  const spray = race.breakwater ? seaWalls(scene, race, day, low, road.floor) : null
  const labels = signage(low, race.breakwater)
  const structure = new Kit(race),
    moves = new Kit(race)
  deck(structure, moves, low)
  if (!race.breakwater) tunnels(structure, moves, low)
  gallery(structure, moves, low)
  const finish = streamers(scene, race, low)
  const rail = district(scene, day, structure, labels, 'Aurora • viaduct', false, wet)
  if (race.breakwater) breakwater(structure, moves, low)
  else {
    quarter(structure, low)
    port(structure, moves, low)
  }
  harbourFlight(moves, low)
  const lamp = race.breakwater ? lighthouse(structure, scene, day, low) : null
  const blocks = district(scene, day, structure, labels, 'Aurora • east bank', !low, wet)
  const animation = district(scene, day, moves, labels, 'Aurora • tide', !low, wet)
  function update(s: number, t: number, reverse = false, pilot?: Driver) {
    wet?.view(s, reverse)
    day.update(s, t)
    sweep.update(s)
    weather.update(s, reverse, pilot)
    spray?.update(s, reverse)
    lamp?.update(s, pilot)
    finish?.update(s, t, pilot)
    atmosphere.color.copy(day.uniforms.fog.value)
    road.update(s, reverse, pilot)
    rail.update(s, reverse)
    blocks.update(s, reverse)
    animation.update(s, reverse)
  }
  update(0, race.t)
  return {
    update,
    wetGlass: weather.wetGlass,
    reflect(renderer: T.WebGLRenderer, camera: T.Camera, garage?: T.Group[]) {
      wet?.reflect(renderer, camera, garage)
    },
    dispose() {
      finish?.dispose()
      sweep.dispose()
      spray?.dispose()
      lamp?.dispose()
      weather.dispose()
      roadMirrors.delete(scene)
      wet?.dispose()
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
