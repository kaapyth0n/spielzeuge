import { coastline } from './viaduct-causeway'
import { liner } from './viaduct-liner'
import { barrage } from './viaduct-dam'
import { shoals } from './viaduct-whales'
import { buoyLights } from './viaduct-surf'
import { aquarium } from './viaduct-feedgate'
import type { Kit } from './viaduct-kit'
export function breakwater(k: Kit, m: Kit, low: boolean) {
  liner(k, m, low)
  barrage(k, m, low)
  shoals(m, low)
  buoyLights(k)
  aquarium(k, m, low)
  coastline(k, m, low)
}
