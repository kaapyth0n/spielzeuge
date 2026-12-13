import * as T from 'three'
import { blocks, clamp } from './port'
import { roofs } from './loft-plan'
import { glider } from './loft-art-wing'
import { decks } from './loft-art-decks'
import { windArt } from './loft-art-air'
import { rooftopMail } from './loft-art-mail'
import { portBay } from './loft-art-bay'
import { approachLights } from './loft-art-route'
import { projection } from './loft-art-screen'
import { clearance, loftCut } from './loft-view-camera'
import type { createActor } from './actors'
import type { Tide } from './tide'

export const terraces = new Map(roofs.map((r) => [blocks[r.block], r.y]))
export function loftView(scene: T.Scene, city: T.Group, reduced: boolean) {
  const cut = loftCut(city)
  const pose = glider(scene, reduced)
  const floors = decks(scene)
  const route = approachLights(scene, reduced)
  const bay = portBay(scene, reduced)
  const currents = windArt(scene, reduced)
  const mail = rooftopMail(scene, reduced)
  const show = projection(scene, reduced)
  const trim = loftCut(floors.group)
  function update(g: Tide, actor: ReturnType<typeof createActor>, dt: number, _night: number, _low: boolean) {
    cut(g)
    trim(g)
    floors.update(g)
    route(g)
    bay(g)
    currents(g)
    mail(g, dt)
    show.update(g)
    const { loft, p } = g
    const flying = loft.active && loft.gliding
    const thrust = clamp(g.speed / 18 + (loft.flare > 0 ? 0.3 : 0), 0, 1)
    pose(actor, p.clock, dt, flying, loft.bank, loft.pitch, thrust, flying ? clearance(g) : 6)
  }
  return {
    update,
    dispose() {
      floors.dispose()
      show.dispose()
    },
  }
}
