import type { Line } from './voice-lines.ts'

export const rooms = ['room', 'kitchen', 'closet', 'garden'] as const
export type Room = (typeof rooms)[number]
export const outfits = ['strawberry', 'fairy', 'sailor', 'bee', 'dino', 'pajamas'] as const
export type Outfit = (typeof outfits)[number]
export const care = ['pet', 'feed', 'play', 'nap'] as const
export type Care = (typeof care)[number]
export const flowers = ['tulip', 'daisy', 'rose'] as const
export type Flower = (typeof flowers)[number]
export const food = ['water', 'fish', 'berry', 'waffle', 'apple'] as const
export type Food = (typeof food)[number]
export const prices = { bow: 3, ball: 5, cushion: 7, brush: 9, bubbles: 12, tower: 15 } as const
export type Gift = keyof typeof prices
export const gifts = Object.keys(prices) as Gift[]
export const loose = [
  'girl',
  'cat',
  'yarn',
  'bunny',
  'broom',
  'mop',
  'can',
  'ball',
  'cushion',
  'brush',
  'bubbles',
  'tower',
  'ribbon',
  ...food,
] as const
export type Loose = (typeof loose)[number]
export type Piece =
  | Loose
  | Flower
  | Outfit
  | 'leaves'
  | 'tracks'
  | 'bed'
  | 'window'
  | 'lamp'
  | 'music'
  | 'table'
  | 'fridge'
  | 'wardrobe'
  | 'mirror'
  | 'swing'
  | 'basket'
  | 'butterfly'
  | 'bowl'
export const handheld = ['bunny', 'yarn', 'ball', 'brush', 'can', 'mop', 'broom', 'bubbles'] as const
export type Handheld = (typeof handheld)[number]
export type Dock = 'hand' | 'bed' | 'arms' | 'cushion' | 'tower' | 'swing' | 'table'
export type Place = { room: Room; x?: number; y?: number; dock?: Dock }
export type Levels = { music: number; speech: number; effects: number }
export type Home = {
  room: Room
  places: Partial<Record<Loose, Place>>
  outfit: Outfit
  hair: number
  ribbon: boolean
  bow: boolean
  night: boolean
  lamp: boolean
  fridge: boolean
  wardrobe: boolean
  topped: boolean
  bloomed: Flower[]
  picked: Flower[]
  leaves: boolean
  tracks: boolean
  coins: number
  gifts: Gift[]
  hearts: Care[]
  stage: number
  met: boolean
  music: boolean
  muted: boolean
  levels: Levels
}

export const address: Partial<Record<Loose, Room>> = {
  yarn: 'room',
  bunny: 'room',
  broom: 'room',
  mop: 'room',
  water: 'kitchen',
  fish: 'kitchen',
  berry: 'kitchen',
  apple: 'kitchen',
  waffle: 'kitchen',
  can: 'garden',
  ribbon: 'closet',
  ball: 'room',
  brush: 'closet',
  cushion: 'room',
  tower: 'garden',
  bubbles: 'garden',
}
export const isMember = <T extends string>(choices: readonly T[], key: unknown): key is T =>
  choices.some((item) => item === key)
export function fresh(): Home {
  return {
    room: 'room',
    places: {},
    outfit: 'strawberry',
    hair: 0,
    ribbon: false,
    bow: false,
    night: false,
    lamp: false,
    fridge: true,
    wardrobe: true,
    topped: false,
    bloomed: [],
    picked: [],
    leaves: true,
    tracks: true,
    coins: 0,
    gifts: [],
    hearts: [],
    stage: 0,
    met: false,
    muted: false,
    music: false,
    levels: { music: 24, speech: 72, effects: 54 },
  }
}

export function location(s: Home, id: Loose): Room {
  return s.places[id]?.room ?? address[id] ?? s.room
}

export function heldByMila(s: Home) {
  return handheld.find((id) => s.places[id]?.dock === 'hand')
}

export function letGo(s: Home) {
  const held = heldByMila(s)
  if (held) s.places[held] = { room: s.room, x: 0.17, y: 0.89 }
}

export function hold(s: Home, id: Handheld) {
  letGo(s)
  if (s.places.girl?.dock === 'bed') delete s.places.girl
  s.places[id] = { room: s.room, dock: 'hand' }
}

export function turn(s: Home, next: Room, carrying?: Loose) {
  if (s.room === next) return
  const hug = s.places.cat?.dock === 'arms'
  const held = heldByMila(s)
  s.room = next
  if (held) s.places[held] = { room: next, dock: 'hand' }
  delete s.places.girl
  delete s.places.cat
  if (hug) s.places.cat = { room: next, dock: 'arms' }
  if (carrying && carrying !== 'girl' && carrying !== 'cat') {
    if (isMember(handheld, carrying)) hold(s, carrying)
    else s.places[carrying] = { room: next, x: 0.2, y: 0.932 }
  }
}

export function move(s: Home, piece: Loose, dest: Omit<Place, 'room'>) {
  s.places[piece] = { ...dest, room: s.room }
  if ((piece === 'tower' || piece === 'cushion') && s.places.cat?.dock === piece) delete s.places.cat
}

export function buy(s: Home, gift: Gift): boolean {
  if (s.gifts.includes(gift) || s.coins < prices[gift]) return false
  s.coins -= prices[gift]
  s.gifts.push(gift)
  if (gift === 'bow') s.bow = true
  return true
}

export type Prize = { coins?: number; heart?: Care; line?: Line; grew?: boolean }
export function earn(s: Home, coins: number, line: Line): Prize {
  s.coins += coins
  return { coins, line }
}

// A different memory for each petal. No decay, deadline or repeated-tap grind.
export function tend(s: Home, heart: Care, line: Line): Prize {
  if (s.hearts.includes(heart)) return { line }
  s.hearts.push(heart)
  if (s.hearts.length < care.length) return { heart, line }
  s.hearts = []
  if (s.stage === 3) return { ...earn(s, 4, 'happy'), heart }
  s.stage++
  return { ...earn(s, 5, s.stage === 3 ? 'big' : 'grow'), grew: true, heart }
}

export function tidy(s: Home, patch: 'leaves' | 'tracks'): Prize {
  if (!s[patch]) return {}
  s[patch] = false
  return earn(s, 3, 'sweep')
}

export function harvest(s: Home, flower: Flower): Prize {
  if (!s.bloomed.includes(flower)) return { line: 'water' }
  s.bloomed = s.bloomed.filter((f) => f !== flower)
  s.picked.push(flower)
  if (s.picked.length < flowers.length) return { line: 'pick' }
  s.picked = []
  return earn(s, 8, 'bouquet')
}

const clamp = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback

export function restore(record: unknown): Home {
  const s = fresh()
  if (!record || typeof record !== 'object') return s
  const r = record as Partial<Home>
  if (isMember(rooms, r.room)) s.room = r.room
  if (isMember(outfits, r.outfit)) s.outfit = r.outfit
  for (const key of [
    'night',
    'lamp',
    'fridge',
    'wardrobe',
    'ribbon',
    'bow',
    'tracks',
    'leaves',
    'music',
    'muted',
    'met',
    'topped',
  ] as const)
    if (typeof r[key] === 'boolean') s[key] = r[key]
  const valid = <T extends string>(options: readonly T[], list: unknown) =>
    options.filter((x) => Array.isArray(list) && list.includes(x))
  s.gifts = valid(gifts, r.gifts)
  s.bow &&= s.gifts.includes('bow')
  s.hearts = valid(care, r.hearts).slice(0, 3)
  s.picked = valid(flowers, r.picked).slice(0, 2)
  s.bloomed = valid(flowers, r.bloomed).filter((f) => !s.picked.includes(f))
  s.coins = Math.floor(clamp(r.coins, 0, 999999, 0))
  s.stage = Math.floor(clamp(r.stage, 0, 3, 0))
  s.hair = Math.floor(clamp(r.hair, 0, 2, 0))
  for (const key of ['speech', 'music', 'effects'] as const)
    s.levels[key] = clamp(r.levels?.[key], 0, 100, s.levels[key])
  // Resolve furniture before a pet asleep on it, even when it moved rooms.
  for (const id of [...loose.filter((x) => x !== 'cat'), 'cat' as const]) {
    const p = r.places?.[id]
    if (!p || !isMember(rooms, p.room)) continue
    const actor = id === 'cat' || id === 'girl'
    if (actor && p.room !== s.room) continue
    const dock = p.dock
    if (dock === 'hand' && isMember(handheld, id) && p.room === s.room && !heldByMila(s)) {
      s.places[id] = { room: s.room, dock }
    } else if (
      actor &&
      ((dock === 'bed' && p.room === 'room') ||
        (dock === 'swing' && p.room === 'garden') ||
        (id === 'cat' &&
          (dock === 'arms' ||
            ((dock === 'tower' || dock === 'cushion') && s.gifts.includes(dock) && location(s, dock) === p.room))))
    ) {
      s.places[id] = { room: s.room, dock }
    } else if (p.dock === 'table' && p.room === 'kitchen' && (isMember(food, id) || isMember(handheld, id))) {
      s.places[id] = { room: p.room, dock: 'table', x: clamp(p.x, 0.07, 0.93, 0.5) }
    } else if (Number.isFinite(p.x) && Number.isFinite(p.y)) {
      s.places[id] = { room: p.room, x: clamp(p.x, 0.04, 0.96, 0.5), y: clamp(p.y, 0.52, 0.97, 0.87) }
    }
  }
  return s
}

export const saveKey = 'spielzeuge.domik.1'
export function loadHome() {
  try {
    return restore(JSON.parse(localStorage.getItem(saveKey) || 'null'))
  } catch {
    return fresh()
  }
}
export function saveHome(s: Home) {
  try {
    localStorage.setItem(saveKey, JSON.stringify(s))
  } catch {
    /* The book still works for this visit. */
  }
}
