import {
  earn,
  flowers,
  food,
  handheld,
  harvest,
  hold,
  letGo,
  isMember,
  loose,
  move,
  outfits,
  tend,
  tidy,
  type Flower,
  type Food,
  type Home,
  type Loose,
  type Piece,
  type Prize,
} from './home.ts'

export type Cue =
  | 'tap'
  | 'cloth'
  | 'page'
  | 'purr'
  | 'meow'
  | 'hug'
  | 'jump'
  | 'munch'
  | 'swish'
  | 'pour'
  | 'open'
  | 'close'
  | 'coin'
  | 'dream'
  | 'magic'
  | 'bell'
  | 'pop'
  | 'shutter'
  | 'grow'
export type Reaction = Prize & {
  cue?: Cue
  to?: Piece
  select?: Piece
  point?: Piece
  fly?: [Piece, Piece]
  act?: 'turn' | 'eat' | 'leap' | 'bubbles' | 'butterfly' | 'swing' | 'wave'
}

export function canPick(id: Piece) {
  return isMember(loose, id) || isMember(outfits, id) || isMember(flowers, id)
}

export function receivers(s: Home, id: Piece): Piece[] {
  if (isMember(outfits, id) || id === 'ribbon') return ['girl', 'mirror']
  if (isMember(food, id)) {
    if (id === 'fish' || id === 'water') return ['cat', 'bowl', ...(id === 'water' ? ['girl' as const] : [])]
    if (id === 'berry' && !s.topped) return ['girl', 'waffle']
    if (id === 'waffle' && !s.topped) return ['girl', 'berry']
    return ['girl']
  }
  if (isMember(flowers, id)) return s.bloomed.includes(id) ? ['basket'] : ['can']
  switch (id) {
    case 'cat':
      return ['girl', 'bed', 'swing', 'cushion', 'tower', 'yarn', 'bunny', 'ball', 'brush', 'fish', 'water', 'bowl']
    case 'girl':
      return ['cat', 'bed', 'swing', 'mirror', ...handheld, ...outfits, 'ribbon', 'apple', 'waffle', 'berry', 'water']
    case 'broom':
      return ['leaves', 'girl']
    case 'mop':
      return ['tracks', 'girl']
    case 'can':
      return ['girl', ...flowers.filter((f) => !s.picked.includes(f) && !s.bloomed.includes(f))]
    case 'cushion':
    case 'tower':
      return ['cat']
    case 'brush':
    case 'yarn':
    case 'ball':
    case 'bunny':
    case 'bubbles':
      return ['cat', 'girl']
    default:
      return []
  }
}

function bedTime(s: Home, who: 'cat' | 'girl', bed: 'bed' | 'cushion'): Reaction {
  const up = s.places[who]?.dock === bed
  if (up) {
    delete s.places[who]
    return { line: 'wake', cue: 'bell', to: who, act: 'leap' }
  }
  if (who === 'girl' && s.places.cat?.dock === 'arms') move(s, 'cat', { dock: 'bed' })
  if (who === 'girl') letGo(s)
  move(s, who, { dock: bed })
  if (who === 'cat' || s.places.cat?.dock === 'bed') return { ...tend(s, 'nap', 'tucked'), cue: 'dream', to: 'cat' }
  return { line: 'sleep', cue: 'dream', to: 'girl' }
}

function dress(s: Home, id: Piece): Reaction {
  if (isMember(outfits, id)) {
    s.outfit = id
    return { line: id, cue: 'cloth', act: 'turn', to: 'girl' }
  }
  s.ribbon = !s.ribbon
  return { line: s.ribbon ? 'ribbon' : 'dress', cue: 'cloth', to: 'girl' }
}

function eat(s: Home, id: Food, who: 'cat' | 'girl' | 'bowl'): Reaction {
  const target = who === 'bowl' ? 'cat' : who
  const drinking = id === 'water'
  if (target === 'cat' && !drinking && id !== 'fish') {
    s.fridge = true
    delete s.places.fish
    return { line: 'catfood', cue: 'meow', point: 'fish', to: 'cat' }
  }
  if (target === 'girl' && id === 'fish') return { line: 'fish', select: id, to: id, point: 'cat' }
  const action: Reaction = { cue: drinking ? 'pour' : 'munch', act: 'eat', to: target, fly: [id, who] }
  delete s.places[id]
  if (id === 'waffle') s.topped = false
  if (who === 'bowl' || (s.places[target]?.dock && s.places[target]?.dock !== 'arms')) delete s.places[target]
  if (target === 'cat') {
    s.tracks = true
    return { ...action, ...tend(s, 'feed', drinking ? 'drink' : 'fed') }
  }
  return { ...action, line: drinking ? 'drink' : 'yum' }
}

function growFlower(s: Home, f: Flower): Reaction {
  if (s.picked.includes(f)) return { line: 'pick', point: flowers.find((other) => !s.picked.includes(other)) }
  if (s.bloomed.includes(f)) {
    return { ...harvest(s, f), cue: 'bell', fly: [f, 'basket'], to: 'basket' }
  }
  s.bloomed.push(f)
  return { cue: 'pour', line: 'bloom', to: f, point: 'basket', select: f, fly: ['can', f] }
}

function catchToy(s: Home, id: 'yarn' | 'ball' | 'bunny'): Reaction {
  s.leaves = true
  if (s.places.cat?.dock) delete s.places.cat
  return {
    ...tend(s, 'play', id === 'bunny' ? 'bunny' : 'play'),
    to: 'cat',
    act: 'leap',
    cue: 'meow',
    fly: [id, 'cat'],
  }
}

export function clean(s: Home, patch: 'tracks' | 'leaves'): Reaction {
  return { ...tidy(s, patch), cue: 'swish', to: patch, fly: [patch === 'leaves' ? 'broom' : 'mop', patch] }
}

function tool(s: Home, id: 'broom' | 'mop', armed: boolean): Reaction {
  const patch = id === 'broom' ? 'leaves' : 'tracks'
  const reply: Reaction = { cue: 'swish', point: patch, select: id, to: id }
  if (!s[patch]) {
    s[patch] = true
    return { ...reply, line: patch }
  }
  if (armed) return clean(s, patch)
  return { ...reply, line: id }
}

function ride(s: Home, id: 'cat' | 'girl'): Reaction {
  if (s.places[id]?.dock === 'swing') {
    delete s.places[id]
    return { line: 'wake', cue: 'jump', act: 'leap', to: id }
  }
  const other = id === 'girl' ? 'cat' : 'girl'
  if (s.places[other]?.dock === 'swing') delete s.places[other]
  move(s, id, { dock: 'swing' })
  return { ...(id === 'cat' ? tend(s, 'play', 'swing') : { line: 'swing' }), cue: 'jump', to: id, act: 'swing' }
}

// Combine in either order. The gesture layer supplies intent, the same action
// works for drag, tap-then-tap, Enter and Space.
export function combine(s: Home, a: Piece, b: Piece): Reaction | undefined {
  const has = (id: Piece) => a === id || b === id
  if (has('girl') && has('cat')) {
    if (s.places.girl?.dock === 'bed') return bedTime(s, 'cat', 'bed')
    move(s, 'cat', { dock: 'arms' })
    return { ...tend(s, 'pet', 'cuddle'), cue: 'hug', to: 'cat' }
  }
  const gift = handheld.find(has)
  if (has('girl') && gift) {
    hold(s, gift)
    return { line: 'carry', cue: 'tap', to: gift }
  }
  if (has('bed') && (has('cat') || has('girl'))) return bedTime(s, has('cat') ? 'cat' : 'girl', 'bed')
  if (has('swing') && (has('cat') || has('girl'))) return ride(s, has('cat') ? 'cat' : 'girl')
  if (has('cat')) {
    if (has('cushion')) return bedTime(s, 'cat', 'cushion')
    if (has('bubbles')) return touch(s, 'bubbles')
    if (has('tower') || has('brush') || has('bowl'))
      return touch(s, has('tower') ? 'tower' : has('brush') ? 'brush' : 'bowl')
    for (const id of ['ball', 'bunny', 'yarn'] as const) if (has(id)) return catchToy(s, id)
  }
  if (has('broom') && has('leaves')) return clean(s, 'leaves')
  if (has('mop') && has('tracks')) return clean(s, 'tracks')
  const snack = food.find(has)
  if (has('berry') && has('waffle') && !s.topped) {
    s.topped = true
    delete s.places.berry
    return { ...earn(s, 4, 'waffle'), cue: 'bell', to: 'waffle', fly: ['berry', 'waffle'] }
  }
  if (snack && (has('cat') || has('girl') || has('bowl')))
    return eat(s, snack, has('cat') ? 'cat' : has('girl') ? 'girl' : 'bowl')
  const clothes = outfits.find(has)
  if ((clothes || has('ribbon')) && (has('girl') || has('mirror'))) return dress(s, clothes ?? 'ribbon')
  if (has('girl') && has('mirror')) return touch(s, 'mirror')
  const plant = flowers.find(has)
  if (plant && (s.bloomed.includes(plant) ? has('basket') : has('can'))) return growFlower(s, plant)
}

export function touch(s: Home, id: Piece, armed = false): Reaction {
  if (isMember(outfits, id) || id === 'ribbon') return dress(s, id)
  if (isMember(flowers, id)) return growFlower(s, id)
  if (isMember(food, id)) {
    if (armed) return eat(s, id, id === 'fish' || id === 'water' ? 'cat' : 'girl')
    const line = id === 'fish' ? 'fish' : id === 'water' ? 'drink' : id === 'berry' ? 'berry' : 'snack'
    return {
      line,
      select: id,
      cue: 'tap',
      to: id,
      point: id === 'fish' || id === 'water' ? 'cat' : id === 'berry' ? 'waffle' : 'girl',
    }
  }
  switch (id) {
    case 'cat':
      if (
        s.places.cat?.dock === 'arms' ||
        s.places.cat?.dock === 'bed' ||
        s.places.cat?.dock === 'cushion' ||
        s.places.cat?.dock === 'swing' ||
        s.places.cat?.dock === 'tower'
      ) {
        delete s.places.cat
        return { cue: 'meow', line: 'wake', to: id, act: 'leap', select: id }
      }
      return { ...tend(s, 'pet', armed ? 'happy' : 'pet'), cue: 'purr', to: id, select: armed ? undefined : id }
    case 'girl': {
      if (s.places.girl?.dock) {
        delete s.places.girl
        return { cue: 'jump', line: 'wake', to: id, act: 'leap' }
      }
      const first = !s.met
      s.met = true
      return {
        line: first ? 'hello' : 'tickle',
        act: first ? 'wave' : 'leap',
        cue: 'tap',
        to: id,
        select: armed ? undefined : id,
      }
    }
    case 'bed':
      return bedTime(s, 'girl', 'bed')
    case 'window':
      s.night = !s.night
      if (!s.night) s.leaves = true
      return { line: s.night ? 'moon' : 'daylight', cue: s.night ? 'dream' : 'bell', to: id }
    case 'lamp':
      s.lamp = !s.lamp
      return { line: s.lamp ? 'lamp' : 'quiet', cue: 'tap', to: id }
    case 'music':
      s.music = !s.music
      if (s.music && !s.levels.music) s.levels.music = 24
      return { cue: 'bell', line: s.music ? 'melody' : 'quiet', to: 'girl', act: s.music ? 'turn' : undefined }
    case 'yarn':
    case 'bunny':
    case 'ball':
      return { ...catchToy(s, id), select: armed ? undefined : id }
    case 'mop':
    case 'broom':
      return tool(s, id, armed)
    case 'leaves':
    case 'tracks':
      return clean(s, id)
    case 'fridge':
      s.fridge = !s.fridge
      if (s.fridge) {
        delete s.places.fish
        delete s.places.water
      }
      return {
        line: s.fridge ? 'fridge' : 'close',
        cue: s.fridge ? 'open' : 'close',
        point: s.fridge ? 'fish' : undefined,
      }
    case 'table':
      if (!s.topped) delete s.places.berry
      delete s.places.waffle
      return {
        line: s.topped ? 'snack' : 'berry',
        cue: 'bell',
        select: s.topped ? 'waffle' : 'berry',
        point: s.topped ? 'girl' : 'waffle',
      }
    case 'bowl':
      return eat(s, 'water', 'bowl')
    case 'wardrobe':
      s.wardrobe = !s.wardrobe
      return { line: s.wardrobe ? 'dress' : 'close', cue: s.wardrobe ? 'open' : 'close' }
    case 'mirror':
      s.hair = (s.hair + 1) % 3
      return { line: 'mirror', cue: 'magic', to: 'girl', act: 'turn' }
    case 'swing':
      return ride(s, 'girl')
    case 'butterfly':
      return { line: 'butterfly', to: 'girl', act: 'butterfly', cue: 'magic', fly: ['butterfly', 'girl'] }
    case 'can': {
      const first = flowers.find((f) => !s.bloomed.includes(f) && !s.picked.includes(f))
      if (!first) return { cue: 'tap', line: 'pick', point: s.bloomed[0] }
      if (armed) return growFlower(s, first)
      return { cue: 'pour', line: 'water', point: first, select: id, to: id }
    }
    case 'basket':
      return s.bloomed[0] ? growFlower(s, s.bloomed[0]) : { line: 'water', cue: 'bell', point: 'can' }
    case 'tower':
      move(s, 'cat', { dock: 'tower' })
      return { ...tend(s, 'play', 'tower'), to: 'cat', cue: 'meow', act: 'leap' }
    case 'brush':
      return { ...tend(s, 'pet', 'brush'), to: 'cat', cue: 'purr', fly: ['brush', 'cat'] }
    case 'bubbles':
      return { ...tend(s, 'play', 'bubbles'), cue: 'pop', act: 'bubbles', to: id }
    case 'cushion':
      return bedTime(s, 'cat', 'cushion')
    default:
      return {}
  }
}

export function putDown(s: Home, id: Loose, x: number, y: number): Reaction {
  const released = s.places[id]?.dock === 'hand'
  move(s, id, { x, y })
  if (released) return { cue: 'tap', line: 'place', to: id }
  if (id === 'yarn' || id === 'ball') {
    const landing = x > 0.54 ? x - 0.2 : x + 0.2
    move(s, 'cat', { x: landing, y })
    return { ...tend(s, 'play', 'play'), cue: 'jump', to: 'cat', act: 'leap' }
  }
  if (id === 'cat') return { cue: 'meow', to: id }
  if (id === 'broom' || id === 'mop')
    return { cue: 'swish', line: id, select: id, point: id === 'mop' ? 'tracks' : 'leaves' }
  return { cue: 'tap', to: id }
}
