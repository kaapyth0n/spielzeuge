import type { Body } from './actors-motion'
import type { Pattern } from './actors-mesh'
import { forge } from './actors-forge'
import { fox, periscope, effigy } from './actors-rival-face'
import { torso } from './actors-rival-body'
import { arms } from './actors-rival-arm'
import { legs } from './actors-rival-leg'

// No base costume under the new pieces. Use a single draw and identical
// animation links on the full outfits and the lighter distant variants.
export function kit(g: Pattern, id: number, body: Body, compact: boolean) {
  const f = forge(g, compact)
  if (id === 3) fox(f, body)
  else if (id === 4) periscope(f, body)
  else effigy(f, body)
  torso(f, body, id)
  for (const limb of body.limbs) {
    arms(f, body, limb, id)
    legs(f, body, limb, id)
  }
}
