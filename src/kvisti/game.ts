import {
  accessories,
  bottomColors,
  cuts,
  faces,
  hairColors,
  irisColors,
  outfitColors,
  skinColors,
  styleFor,
  type Style,
} from './people.ts'
import { jobs, initialRoom, furniture, ordinaryKinds, walls } from './adventures.ts'
import { petWear, species } from './pets.ts'
import { wingHelper, type PetData, type Wish } from '../../server/kvisti/companion.ts'
import { eggPlan, nextPlan, restorePet, wish } from './wishes.ts'
export type { PetData } from '../../server/kvisti/companion.ts'

export const looks = {
  cut: cuts,
  hair: hairColors,
  face: faces,
  iris: irisColors,
  skin: skinColors,
  outfit: outfitColors,
  bottom: bottomColors,
  accessory: accessories,
}
export const tasks = ['fish', 'games', 'race'] as const
export type Task = (typeof tasks)[number]
export const phoenix = 7
export const seasonNow = (d = new Date()) => Math.floor(((d.getMonth() + 1) % 12) / 3)
export const dateKey = (d: Date) => 10000 * d.getFullYear() + 100 * (d.getMonth() + 1) + d.getDate()
export const finalDay = (d: Date) => d.getMonth() === 1 && d.getDate() === new Date(d.getFullYear(), 2, 0).getDate()

export function newGame() {
  return {
    style: styleFor(0),
    pets: [] as PetData[],
    active: 0,
    daily: 0,
    xp: 0,
    quest: [] as Task[],
    advent: [] as number[],
    trophy: 0,
    best: 0,
    lights: false,
    wall: 0,
    room: [...initialRoom],
    orders: jobs.map(() => 0),
    cloudWins: [0, 0, 0, 0],
    records: [0, 0, 0, 0],
    eggNumber: 0,
    friends: [] as number[],
  }
}
export type Game = ReturnType<typeof newGame>
const saveKey = 'spielzeuge.kvisti.1'
export function save(game: Game) {
  try {
    localStorage.setItem(saveKey, JSON.stringify(game))
  } catch {
    /* session play */
  }
}
const index = (x: number, max: number) => Number.isInteger(x) && x >= 0 && x < max
function validPet(p: PetData) {
  return p && index(p.kind, species.length) && index(p.stage, 3) && index(p.wear, petWear.length)
}
export function load(): Game {
  const g = newGame()
  try {
    const data = JSON.parse(localStorage.getItem(saveKey) || 'null')
    if (!data) return g
    for (const k of Object.keys(looks) as (keyof Style)[]) {
      if (index(data.style?.[k], looks[k].length)) g.style[k] = data.style[k]
    }
    if (Array.isArray(data.pets)) {
      for (const p of data.pets.filter(validPet)) {
        g.pets.push(restorePet(p, g.pets.length))
      }
    }
    if (index(data.active, g.pets.length)) g.active = data.active
    for (const k of ['daily', 'xp', 'trophy', 'wall'] as const) if (index(data[k], 1e9)) g[k] = data[k]
    for (const [list, max] of [
      ['room', furniture.length],
      ['orders', 4],
      ['cloudWins', 1000000],
      ['records', 1000000],
    ] as const) {
      g[list] = g[list].map((v, i) => (index(data[list]?.[i], max) ? data[list][i] : v))
    }
    if (!index(g.wall, walls.length)) g.wall = 0
    g.eggNumber = index(data.eggNumber, 1e9) ? data.eggNumber : g.pets.length
    if (data.best > 0 && Number.isFinite(data.best)) g.best = data.best
    g.lights = data.lights === true
    if (Array.isArray(data.quest)) g.quest = tasks.filter((t) => data.quest.includes(t))
    if (Array.isArray(data.advent)) g.advent = data.advent.filter((v: number) => index(v, 1e8))
    if (Array.isArray(data.friends)) g.friends = data.friends.filter((v: number) => index(v, 32))
  } catch {
    /* corrupt or unavailable save */
  }
  return g
}
export function pet(g: Game) {
  return g.pets[g.active]
}
export function need(g: Game) {
  const p = pet(g)
  return p ? wish(p) : undefined
}
export function care(g: Game, action: Exclude<Wish, 'wantLights'>, donor?: number) {
  const p = pet(g)
  if (!p) return
  const target = wish(p)
  if (target === 'wantLights' && action === 'tree') {
    if (!p.lit) {
      p.lit = 1
      return 'againLights'
    }
    delete p.lit
  } else if (target !== action) return
  if (action === 'wantMix') {
    if (p.stage !== 0 || p.mix || !wingHelper(donor) || p.kind === donor) return
    p.mix = donor
  }
  const was = p.stage
  p.progress = ((p.progress || 0) + 1) % 4
  if (p.stage === 0 && p.progress === 2) p.stage = 1
  if (p.stage === 1 && !p.progress) p.stage = 2
  if (!p.progress) p.plan = nextPlan(target)
  g.xp += 10
  if (was !== p.stage) return p.stage === 1 ? 'hatch' : 'grown'
  return 'heart'
}
export function egg(g: Game, kind = ordinaryKinds[g.eggNumber % ordinaryKinds.length]) {
  g.pets.push({ kind, stage: 0, wear: 0, progress: 0, plan: eggPlan(g.eggNumber++) })
}
export function claim(g: Game, d: Date) {
  if (g.daily >= dateKey(d) && g.pets.length) return false
  egg(g)
  if (g.pets.length === 1) g.active = 0
  g.daily = dateKey(d)
  return true
}
export function advent(g: Game, d: Date, day: number) {
  const stamp = d.getFullYear() * 10000 + 1200 + day
  if (!index(day - 1, 24) || d.getMonth() !== 11 || d.getDate() < day || g.advent.includes(stamp)) return false
  g.advent.push(stamp)
  if (day % 3 === 0) egg(g, (day / 3) % phoenix)
  g.xp += day % 3 ? 10 : 20
  return true
}
export function winterPrize(g: Game, d: Date, rivals: number[]) {
  if (!finalDay(d) || g.trophy === d.getFullYear() || g.pets.length < Math.max(1, ...rivals)) return false
  g.trophy = d.getFullYear()
  egg(g, phoenix)
  return true
}
export function reward(g: Game) {
  if (!tasks.every((t) => g.quest.includes(t))) return false
  for (let i = 0; i < 5; i++) egg(g)
  g.quest = []
  g.xp += 50
  return true
}

const triples = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]
export function winner(board: number[]) {
  for (const [a, b, c] of triples) if (board[a] && board[a] === board[b] && board[b] === board[c]) return board[a]
  return board.includes(0) ? 0 : 3
}
export function bot(board: number[]) {
  const open = [4, 0, 8, 2, 6, 1, 3, 5, 7].filter((i) => !board[i])
  for (const side of [2, 1]) {
    const choice = open.find((i) => winner(board.map((v, j) => (i === j ? side : v))) === side)
    if (choice !== undefined) return choice
  }
  return open[Math.floor(Math.random() * open.length)]
}
