import * as T from 'three'
import { clock, grain, firmament } from './ring-stage-air'
import { deck } from './ring-stage-floor'
import { press } from './ring-stage-print'
import { floodgate } from './ring-stage-lock'
import { market } from './ring-stage-market'
import { cinema } from './ring-stage-cinema'
import { rooftop } from './ring-stage-roof'
import { BandMesh } from './ring-stage-kit'
import { harbour } from './ring-stage-city'
import { feeders } from './ring-stage-grid'

export function stadium(scene: T.Scene, duel: boolean, low: boolean) {
  const air = clock(duel),
    silk = grain(low)
  const sky = firmament(scene, air, silk)
  const sheet = press(duel, low)
  const city = harbour(scene, duel, low, air, sheet)
  const near = new BandMesh(low),
    bloom = new BandMesh(low)
  if (duel) rooftop(near, bloom)
  else {
    cinema(near, bloom)
    market(near, bloom)
    floodgate(near, bloom)
    feeders(near, bloom)
  }
  const furniture = near.emit(scene, air, sheet, 'Quay')
  const glow = bloom.emit(scene, air, sheet, 'Beacons', 1, true)
  const ground = deck(scene, duel, air, silk)
  return {
    update: air.update,
    focus: air.uniforms.focus.value,
    turbine: air.uniforms.turbine.value,
    dispose() {
      sky()
      ground()
      city()
      furniture()
      glow()
      sheet.dispose()
      silk.dispose()
    },
  }
}
