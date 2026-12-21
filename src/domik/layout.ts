import {
  type Home,
  type Loose,
  type Piece,
  type Room,
  type Food,
  flowers,
  food,
  heldByMila,
  outfits,
  location,
} from './home.ts'
import { dot, g, stroke, times } from './draw.ts'
import { type Page, type Picture, picture, windowArt } from './scenery.ts'
import { bed, blanket, bunny, cleaner, lamp, mess, petGift, radio, sideTable, yarn } from './bedroom.ts'
import { breakfastTable, dish, fridge, meal } from './kitchen.ts'
import { hanger, mirror, ribbon, wardrobe } from './closet.ts'
import { basket, butterfly, flower, swing, wateringCan } from './garden.ts'
import { kitten, mila } from './characters.ts'

export type Prop = {
  id: Piece | 'table-leg' | 'duvet' | 'hooks'
  x: number
  y: number
  w: number
  h: number
  art: Picture
  z: number
  tilt: number
  shadow: boolean
  decoration: boolean
}

export function prop(
  id: Prop['id'],
  art: Picture,
  x: number,
  y: number,
  w: number,
  z = 10,
  shadow = false,
  tilt = 0
): Prop {
  return {
    id,
    art,
    x,
    y,
    w,
    h: (w * art[1]) / art[0],
    z,
    tilt,
    shadow,
    decoration: ['duvet', 'table-leg', 'hooks'].includes(id),
  }
}

export const bounds = (value: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, value))
export const middle = (piece: Prop) => ({ x: piece.x, y: piece.y - piece.h * 0.5 })

function bedroom(s: Home, { h, portrait: tall }: Page, props: Prop[]) {
  const scale = Math.min(1, h / (tall ? 910 : 640))
  if (tall) {
    props.push(
      prop('window', windowArt(s.night), 442, h * 0.33, 330 * scale, 2),
      prop('table-leg', picture(176, 163, sideTable()), 338, h * 0.59, 129, 4, true),
      prop('lamp', lamp(s.lamp), 343, h * 0.59 - 110, 93 * scale, 8),
      prop('music', radio(s.music), 145, h * (h < 960 ? 0.26 : 0.29) + 4, 97 * scale, 5)
    )
  } else {
    props.push(
      prop('window', windowArt(s.night), 655, h * 0.48, 330 * scale, 2),
      prop('table-leg', picture(176, 163, sideTable()), 890, h * 0.72, 199 * scale, 4, true),
      prop('lamp', lamp(s.lamp), 862, h * 0.72 - 162 * scale, 102 * scale, 5),
      prop('music', radio(s.music), 951, h * 0.72 - 162 * scale, 91 * scale, 5)
    )
  }
  // Keep the middle of the blanket reachable behind Mila on squarer tablets.
  const b = prop(
    'bed',
    bed(),
    tall ? 189 : 265,
    tall ? bounds(h * 0.895 - 250, h * 0.625, h * 0.674) : h * 0.787,
    tall ? 358 : 470,
    6,
    true
  )
  props.push(b)
  if (s.places.girl?.dock === 'bed')
    props.push(prop('duvet', picture(488, 290, g('translate(69 0) scale(.84 1)', blanket())), b.x, b.y, b.w, 20))
  const hookX = tall ? 518 : 1095
  const y = h * (tall ? 0.665 : 0.741)
  const k = tall ? 0.96 * scale : scale
  props.push(
    prop(
      'hooks',
      picture(
        198,
        50,
        stroke('M22 18H174', '#86503d', 25) +
          stroke('M22 17H174', '#ffbc74', 18) +
          stroke('M51 18V32M147 18V32', '#ab6e40', 12) +
          stroke('M51 18V29M147 18V29', '#ffdf93', 6)
      ),
      hookX,
      y - 224 * k,
      198 * k,
      3
    )
  )
}

function patches(s: Home, { h, portrait: tall }: Page, props: Prop[]) {
  if (s.leaves && location(s, 'broom') === s.room)
    props.push(prop('leaves', mess(false), tall ? 86 : 179, h * (tall ? 0.961 : 0.928), tall ? 128 : 155, 9))
  if (s.tracks && location(s, 'mop') === s.room)
    props.push(prop('tracks', mess(true), tall ? 541 : 1081, h * (tall ? 0.965 : 0.922), tall ? 136 : 149, 9))
}

const people: Record<Room, [number, number, number, number]> = {
  room: [582, 765, 242, 426],
  kitchen: [829, 1024, 217, 446],
  closet: [723, 929, 216, 429],
  garden: [497, 687, 245, 441],
}

export function layout(s: Home, page: Page, happy = false) {
  const { w, h, portrait: tall } = page
  const list: Prop[] = []
  const k = Math.min(1, h / (tall ? 915 : 644))
  if (s.room === 'room') bedroom(s, page, list)
  patches(s, page, list)
  const find = (id: Prop['id']) => list.find((piece) => piece.id === id)
  const bedPiece = find('bed')
  function item(id: Loose, art: Picture, x: number, y: number, width: number, z = 35, shadow = true, tilt = 0) {
    if (location(s, id) !== s.room) return
    const saved = s.places[id]
    const slot = prop(id, art, x, y, width, z, shadow, tilt)
    const table = saved?.dock === 'table' && find('table')
    if (table) {
      slot.x = table.x + ((saved?.x ?? 0.5) - 0.5) * table.w
      slot.y = table.y - table.h * 0.57
      slot.z = 37
      slot.shadow = false
    } else if (saved?.x != null && saved.y != null) {
      slot.x = bounds(saved.x * w, width * 0.5 + 6, w - width * 0.5 - 6)
      slot.y = bounds(saved.y * h, Math.max(h * (tall ? 0.62 : 0.66), slot.h + 8), h * 0.96)
      slot.tilt = 0
      slot.shadow = true
      slot.z = id === 'cat' ? 45 : id === 'girl' ? 30 : 47
    }
    list.push(slot)
    return slot
  }
  if (s.room === 'kitchen') {
    const fridgeW = tall ? 270 * k : 298 * k
    const f = prop('fridge', fridge(s.fridge), tall ? 146 : 162, h * (tall ? 0.593 : 0.763), fridgeW, 6, true)
    const table = prop(
      'table',
      breakfastTable(),
      tall ? 448 : 526,
      h * (tall ? 0.666 : 0.791),
      tall ? 354 : 448 * k,
      19,
      true
    )
    list.push(
      f,
      table,
      prop('bowl', dish(), tall ? 551 : 1133, h * 0.955, tall ? 108 : 112, 46, true),
      prop('window', windowArt(s.night), tall ? 446 : 655, h * (tall ? 0.333 : 0.421), (tall ? 303 : 287) * k, 2)
    )
    function stock(id: Food, where: 'fridge' | 'table', x: number, y: number, size: number) {
      const wasMoved = s.places[id]
      if (!wasMoved && ((!s.fridge && where === 'fridge') || (id === 'berry' && s.topped))) return
      const surface = where === 'fridge' ? f : table
      item(id, meal(id, s.topped), surface.x + x * surface.w, surface.y - y * surface.h, size * k, 28, false)
    }
    stock('water', 'fridge', 0.105, 0.395, 83)
    stock('fish', 'fridge', 0.105, 0.167, 127)
    stock('apple', 'table', -0.294, 0.683, 92)
    stock('waffle', 'table', 0.023, 0.568, 148)
    stock('berry', 'table', 0.301, 0.678, 102)
  }

  if (s.room !== 'kitchen') {
    for (const id of food) {
      if (location(s, id) !== s.room) continue
      const drawing = meal(id, s.topped)
      item(id, drawing, w * 0.2, h * 0.9, drawing[0] * 0.85 * k)
    }
  }
  if (s.room !== 'closet' && location(s, 'ribbon') === s.room) item('ribbon', ribbon(), 100, h * 0.9, 104 * k)
  if (s.room !== 'garden' && location(s, 'can') === s.room) item('can', wateringCan(), 90, h * 0.9, 135 * k)
  if (s.room === 'closet') {
    const rack = prop(
      'wardrobe',
      wardrobe(s.wardrobe),
      tall ? 211 : 301,
      h * (tall ? 0.593 : 0.806),
      (tall ? 411 : 501) * k,
      6,
      true
    )
    const glass = prop(
      'mirror',
      mirror(s),
      tall ? 526 : 1018,
      h * (tall ? 0.569 : 0.748),
      (tall ? 191 : 239) * k,
      8,
      true
    )
    list.push(rack, glass)
    if (s.wardrobe)
      outfits.forEach((id, i) => {
        list.push(
          prop(
            id,
            hanger(id, s.outfit === id),
            rack.x + ((i % 3) - 1) * rack.w * 0.253,
            rack.y - rack.h * (0.515 - Math.floor(i / 3) * 0.329),
            rack.w * 0.248,
            14
          )
        )
      })
    item('ribbon', ribbon(), tall ? 527 : 854, tall ? glass.y - glass.h - 9 : h * 0.286, 104 * k, 25, false, -9)
  }

  if (s.room === 'garden') {
    const tower = tall && s.gifts.includes('tower') && !s.places.tower
    const seat = prop(
      'swing',
      swing(),
      tall ? 145 : 248,
      h * (tower ? 0.478 : tall ? 0.574 : 0.723),
      (tall ? 226 : 281) * k,
      6,
      true
    )
    list.push(seat)
    if (seat.y - seat.h > 0) {
      const rope = times(
        2,
        (i) => stroke(`M${28 + 222 * i} 0v500`, '#835534', 12) + stroke(`M${28 + 222 * i} 0v500`, '#ffdd91', 7)
      )
      list.push(prop('hooks', picture(283, 500, rope), seat.x, seat.y - seat.h + 3, seat.w, 5))
    }
    list.push(
      prop('butterfly', butterfly(), tall ? 319 : 531, h * (tall ? 0.284 : 0.228), 90 * k, 20, false, 14),
      prop('basket', basket(s.picked), tall ? 526 : 1010, h * (tall ? 0.349 : 0.949), 171 * k, 26, !tall)
    )
    if (tall) {
      const height = h * 0.349 - 126 * k
      list.push(
        prop(
          'table-leg',
          picture(
            80,
            height,
            stroke('M40 0V' + (height - 26), '#855243', 7) +
              stroke('M40 0V' + (height - 26), '#fbd78c', 3) +
              stroke('M40 ' + (height - 38) + 'v17q0 17 10 5', '#684143', 9)
          ),
          526,
          height,
          80,
          14
        )
      )
    }
    flowers.forEach((id, i) =>
      list.push(
        prop(
          id,
          flower(id, s.picked.includes(id) ? 'cut' : s.bloomed.includes(id) ? 'open' : 'bud'),
          (tall ? 319 : 736) + i * (tall ? 121 : 138),
          h * (tall ? 0.619 : 0.691),
          tall ? 116 * k : 132 * k,
          12
        )
      )
    )
    item('can', wateringCan(), tall ? 82 : 319, h * (tower ? 0.934 : tall ? 0.901 : 0.888), (tall ? 135 : 157) * k, 31)
  }
  const hooks = tall ? 518 : 1095
  const hw = tall ? 0.96 * k : k
  const hy = h * (tall ? 0.665 : 0.741)
  item('broom', cleaner(false), hooks - 48 * hw, hy, 109 * hw, 13, false, 3)
  item('mop', cleaner(true), hooks + 48 * hw, hy, 109 * hw, 13, false, -3)
  const pillow = s.room === 'room' && s.places.girl?.dock !== 'bed'
  item(
    'bunny',
    bunny(),
    bedPiece ? bedPiece.x + bedPiece.w * (pillow ? -0.265 : 0.36) : tall ? 66 : 356,
    bedPiece ? bedPiece.y - bedPiece.w * 0.165 : h * 0.85,
    tall ? 88 : 105,
    23,
    !bedPiece,
    -10
  )
  item('yarn', yarn(), tall ? 87 : 920, h * 0.827, tall ? 100 : 108, 36)
  if (s.gifts.includes('ball')) item('ball', petGift('ball'), tall ? 315 : 961, h * 0.954, tall ? 74 : 81, 37)
  if (s.gifts.includes('cushion'))
    item('cushion', petGift('cushion'), tall ? 392 : 385, h * (tall ? 0.698 : 0.939), tall ? 165 : 195, 17)
  if (s.gifts.includes('brush')) item('brush', petGift('brush'), tall ? 94 : 476, h * 0.86, 116)
  if (s.gifts.includes('tower'))
    item('tower', petGift('tower'), tall ? 75 : 1128, h * (tall ? 0.765 : 0.746), tall ? 116 * k : 119, 15)
  if (s.gifts.includes('bubbles')) item('bubbles', petGift('bubbles'), tall ? 542 : 147, h * (tall ? 0.955 : 0.894), 76)
  const pair = people[s.room]
  const pose = s.places.girl?.dock
  const hold = s.places.cat?.dock === 'arms'
  const sleep = pose === 'bed' && bedPiece
  const girl = item(
    'girl',
    picture(240, 342, mila(s, sleep ? 'sleep' : hold ? 'hug' : pose === 'swing' ? 'sit' : 'stand')),
    pair[tall ? 2 : 0],
    h * (tall ? 0.895 : 0.877),
    (tall ? 239 : 253) * k,
    30
  )!
  if (sleep) {
    girl.w = bedPiece.w * 0.355
    girl.h = (girl.w * 342) / 240
    girl.x = bedPiece.x - bedPiece.w * 0.049
    girl.y = bedPiece.y - bedPiece.w * 0.182
    girl.tilt = -64
    girl.shadow = false
    girl.z = 18
  }
  const seat = find('swing')
  if (seat && pose === 'swing') {
    girl.x = seat.x
    girl.y = seat.y - seat.h * 0.016
    girl.shadow = false
  }
  const hand = heldByMila(s)
  const carried = hand && find(hand)
  if (carried) {
    // The doll grips the shaft near its middle. Keep her face clear.
    const facing = girl.x > w * 0.6 ? -1 : 1
    const tool = hand === 'mop' || hand === 'broom'
    const ratio = tool ? 0.38 : hand === 'can' ? 0.48 : 0.365
    carried.w = girl.w * ratio
    carried.h = (carried.w * carried.art[1]) / carried.art[0]
    carried.x = girl.x + facing * girl.w * (tool ? 0.325 : 0.344)
    carried.y = girl.y - girl.h * 0.24 + carried.h * 0.51
    carried.z = 44
    carried.shadow = false
    carried.tilt = tool ? 7 * facing : 5 * facing
    const [iw, ih, art] = carried.art
    carried.art = picture(
      iw,
      ih,
      art + dot(iw * (0.5 - facing * (tool ? 0.06 : 0.27)), ih * 0.55, iw * 0.126, 'url(#skin)')
    )
  }
  const catDock = s.places.cat?.dock
  const cat = item(
    'cat',
    picture(210, 176, kitten(s, catDock === 'bed' || catDock === 'cushion', happy)),
    pair[tall ? 3 : 1],
    h * 0.9,
    (tall ? 155 : 165) * k * (1 + s.stage * 0.104),
    42
  )!
  const support = catDock && catDock !== 'hand' && find(catDock === 'arms' ? 'girl' : catDock)
  if (support) {
    const tucked = catDock === 'bed'
    const ratio = hold ? 0.43 : tucked ? 0.25 : catDock === 'tower' ? 0.89 : 0.7
    cat.w = Math.min(cat.w, support.w * ratio * (1 + s.stage * 0.104))
    cat.h = (cat.w * 176) / 210
    cat.x = support.x + support.w * (tucked ? 0.109 : hold ? 0.038 : -0.013)
    cat.x = bounds(cat.x, cat.w / 2 + 3, w - cat.w / 2 - 3)
    cat.y =
      support.y -
      support.h * (tucked ? 0.5 : hold ? 0.139 : catDock === 'tower' ? 0.835 : catDock === 'swing' ? 0.16 : 0.4)
    cat.shadow = false
  }
  return list
}
