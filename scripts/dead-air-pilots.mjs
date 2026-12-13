import { streetReplay } from './dead-air-streets.mjs'
import { raceReplay } from './dead-air-races.mjs'
import { shootReplay } from './dead-air-shoot.mjs'

const order = ['brawl', 'side', 'jump', 'top', 'duel', 'run', 'drive', 'fly']
export async function pilot(mode, profile) {
  const level = order.indexOf(mode)
  const replay = ['side', 'top', 'drive'].includes(mode)
    ? raceReplay
    : mode === 'run' || mode === 'fly'
    ? shootReplay
    : streetReplay
  const setup = profile
    ? { count: 1, hero: profile.hero, power: profile.power, level: profile.chapter, seed: 42 }
    : { count: 1, hero: 0, power: 0, level: 0, seed: replay === raceReplay ? 42 : 899 }
  if (level < 0) throw new Error('No pilot for ' + mode)
  return replay(mode, setup)
}
