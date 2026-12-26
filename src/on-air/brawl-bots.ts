import { beatTicks, Brawl, waves } from './brawl'
import { SOLO } from './ride'
import { A, B, rng } from './road/types'

// Players for the fight who need no picture. They decide once per beat, like
// people do, and their fingers are as exact as `spread` says.
export interface Bot {
  // Usual distance from the beat in ticks, and a constant delay.
  spread: number
  late?: number
  // How often they see a blow coming, and how often they strike at all.
  sees: number
  strikes: number
  // Hammers instead, one press in so many ticks.
  mash?: number
}
export const bots: Record<'careful' | 'average' | 'beginner' | 'masher', Bot> = {
  careful: { spread: 1.8, sees: 0.97, strikes: 0.97 },
  average: { spread: 3.6, sees: 0.76, strikes: 0.82 },
  beginner: { spread: 5.2, late: 0.8, sees: 0.55, strikes: 0.62 },
  masher: { spread: 0, sees: 0, strikes: 1, mash: 8 },
}

export function pilot(bot: Bot, seed: number) {
  const rand = rng(seed)
  const bell = () => Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(6.2832 * rand())
  let planned = -1,
    at = Infinity,
    key = 0
  return (s: Brawl) => {
    if (bot.mash) return s.t % bot.mash < 2 ? (s.t % (bot.mash * 5) < 2 ? B : A) : 0
    const next = Math.floor(s.beat) + 1
    // Half a beat ahead they make up their minds.
    if (planned < next && s.beat > next - 0.52) {
      planned = next
      const blow = s.striker(next)
      key = blow ? (rand() < bot.sees ? B : rand() < 0.6 ? A : 0) : rand() < bot.strikes ? A : 0
      if (!blow && !s.prey()) key = 0
      at = next * beatTicks + bell() * bot.spread + (bot.late ?? 0)
      if (key === A && s.hero.drive >= 100 && s.foes.filter((f) => f.mood !== 'gone').length > 1) return SOLO
    }
    const now = s.beat * beatTicks
    return now >= at && now < at + 3 ? key : 0
  }
}

// Plays the whole room, or only up to the first defeat.
export function fight(bot: Bot, level: 0 | 1 | 2, seed: number, limit = 6 * 3600) {
  const s = new Brawl({ level, seed })
  const play = pilot(bot, seed * 31 + 7)
  while (!s.result && s.t < limit) s.tick(play(s))
  return s
}
export function rate(name: keyof typeof bots, level: 0 | 1 | 2, games = 200) {
  const all = Array.from({ length: games }, (_, i) => fight(bots[name], level, i + 1))
  const won = all.filter((s) => s.result === 'won')
  const mean = (f: (s: Brawl) => number, from = all) => (from.length ? from.reduce((n, s) => n + f(s), 0) / from.length : 0)
  return {
    won: (100 * won.length) / games,
    seconds: mean((s) => s.t / 60, won),
    percent: mean((s) => s.percent),
    hurts: mean((s) => s.hurts),
    solos: mean((s) => s.solos),
    volume: mean((s) => s.hero.volume, won),
    ranks: [0, 1, 2].map((r) => (100 * won.filter((s) => s.rank === r).length) / games),
    wave: mean((s) => Math.min(s.wave, waves.length)),
  }
}
