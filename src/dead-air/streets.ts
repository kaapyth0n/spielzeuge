import type { Game, Mode, Setup } from './engine'
import { fight } from './street-fight'
import { jump } from './street-jump'

export function streets(mode: Mode, setup: Setup): Game {
  return mode === 'jump' ? jump(setup) : fight(mode === 'duel', setup)
}
