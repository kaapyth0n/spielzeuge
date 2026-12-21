import type { Home, Piece } from './home.ts'
import type { Reaction } from './actions.ts'
import { D, glint, ink, o, p, shine, star, stroke, svg, times } from './draw.ts'
import { icon } from './icons.ts'
import { middle, type Prop } from './layout.ts'
import { book, get, leaf, page, pieceNode, props, root } from './view.ts'

const still = matchMedia('(prefers-reduced-motion: reduce)')
const effects = get('#fx')
const label = get('.caption')
let hideLabel = 0

export function caption(words = '') {
  clearTimeout(hideLabel)
  label.hidden = !words
  label.textContent = words
  if (words)
    hideLabel = window.setTimeout(() => {
      label.hidden = true
    }, Math.min(7800, 2650 + 49 * words.length))
}

export function forget() {
  caption()
  // Only transient gestures belong to the old page. Idle CSS loops continue.
  for (const motion of leaf.getAnimations({ subtree: true })) if (motion.id === 'reaction') motion.cancel()
  root.querySelectorAll('.cue, .bubble, .reward, .spark, .flight, .turning').forEach((el) => el.remove())
  root.querySelectorAll('.pointed, .hint-page').forEach((el) => el.classList.remove('pointed', 'hint-page'))
}

function put(node: HTMLElement, x: number, y: number, size: number, h = size) {
  node.style.left = ((x - size / 2) / page.w) * 100 + '%'
  node.style.top = ((y - h / 2) / page.h) * 100 + '%'
  node.style.width = (size / page.w) * 100 + '%'
  node.style.height = (h / page.h) * 100 + '%'
}

function tween(el: Element, frames: Keyframe[], duration = 530, remove = false, delay = 0) {
  if (still.matches || !el.animate) {
    if (remove) window.setTimeout(() => el.remove(), 650)
    return
  }
  const motion = el.animate(frames, { duration, delay, easing: 'ease-in-out', fill: 'backwards' })
  motion.id = 'reaction'
  if (remove) motion.onfinish = motion.oncancel = () => el.remove()
}

export function flip(direction: number) {
  if (still.matches || !leaf.animate) return
  const sheet = leaf.cloneNode(true) as HTMLElement
  sheet.removeAttribute('id')
  sheet.className = 'turning'
  sheet.inert = true
  sheet.setAttribute('aria-hidden', 'true')
  sheet.querySelectorAll('button').forEach((b) => (b.tabIndex = -1))
  sheet.querySelectorAll<HTMLElement>('[id]').forEach((n) => {
    n.classList.add('old-' + n.id)
    n.removeAttribute('id')
  })
  sheet.style.transformOrigin = direction > 0 ? 'left center' : 'right center'
  book.append(sheet)
  const angle = direction > 0 ? -1 : 1
  const a = sheet.animate(
    [
      { transform: 'perspective(1850px) rotateY(0)', opacity: 1 },
      { transform: `perspective(1850px) rotateY(${angle * 23}deg)`, opacity: 0.93, offset: 0.39 },
      { transform: `perspective(1850px) rotateY(${angle * 90}deg)`, opacity: 0.18 },
    ],
    { duration: 385, easing: 'cubic-bezier(.27,.53,.42,1)' }
  )
  a.onfinish = a.oncancel = () => sheet.remove()
  setTimeout(() => sheet.remove(), 550)
}

const hand = svg(
  76,
  84,
  p(
    'M17 56L7 43Q1 33 11 30Q17 28 26 40L26 12Q26-2 38 6Q42 8 41 28Q51 22 54 32Q64 29 65 39Q75 40 71 55L63 70L60 79L32 78L30 71Z',
    '#fffef3'
  ) +
    stroke('M41 25V41M53 32V42M65 39L64 46', ink, 3) +
    p('M29 70H63L61 81H30Z', 'url(#gold)'),
  4
)

export function point(id: Piece | undefined, to?: Piece | 'tab') {
  effects.querySelectorAll('.cue').forEach((el) => el.remove())
  root.querySelectorAll('.pointed, .hint-page').forEach((el) => el.classList.remove('pointed', 'hint-page'))
  if (!id) return
  const from = props.find((obj) => obj.id === id)
  const dest = props.find((obj) => obj.id === to)
  if (!from) return
  pieceNode(id)?.classList.add('pointed')
  if (to === 'tab') get('.tab.kitchen').classList.add('hint-page')
  const cue = document.createElement('span')
  cue.className = 'cue'
  const center = middle(from)
  const w = page.portrait ? 66 : 63
  put(cue, Math.min(page.w - w * 0.5, center.x + w * 0.31), Math.min(page.h - w * 0.6, center.y + w * 0.57), w)
  cue.innerHTML = hand
  effects.append(cue)
  if (!still.matches && cue.animate) {
    const k = leaf.clientWidth / page.w
    const x = dest ? middle(dest).x : to === 'tab' ? page.w * 0.41 : center.x - 5
    const y = dest ? middle(dest).y : to === 'tab' ? page.h - w * 0.43 : center.y - 15
    cue.animate(
      [
        { transform: 'translate(0,0) scale(1)', opacity: 0 },
        { transform: 'scale(.86)', opacity: 0.99, offset: 0.21 },
        {
          transform: `translate(${(x - center.x) * k}px,${(y - center.y) * k}px) rotate(-8deg)`,
          opacity: 1,
          offset: 0.72,
        },
        { transform: `translate(${(x - center.x) * k}px,${(y - center.y) * k}px) scale(.98)`, opacity: 0 },
      ],
      { duration: dest || to === 'tab' ? 2040 : 1350, iterations: 3, easing: 'ease-in-out' }
    )
  }
  window.setTimeout(() => {
    if (!cue.isConnected) return
    cue.remove()
    pieceNode(id)?.classList.remove('pointed')
    get('.tab.kitchen').classList.remove('hint-page')
  }, 5700)
}

function waterPlant(plant: Prop) {
  const target = pieceNode(plant.id as Piece)?.querySelector('.blossom')
  if (!target) return
  const k = leaf.clientWidth / page.w
  for (let i = 0; i < 7; i++) {
    const drop = document.createElement('span')
    drop.className = 'flight'
    drop.innerHTML = svg(
      20,
      25,
      p('M10 1Q1 12 2 17C3 27 17 27 18 17Q19 13 10 1', '#80dbff', 'stroke="#4b9ab2" stroke-width="2"') +
        D(7, 15, 2, 'white')
    )
    put(drop, plant.x + Math.sin(4 * i) * plant.w * 0.21, plant.y - plant.h * 0.86, 17, 22)
    effects.append(drop)
    tween(
      drop,
      [
        { transform: 'scale(.3)', opacity: 0 },
        { opacity: 1, offset: 0.12 },
        { transform: `translateY(${plant.h * k * 0.45}px)`, opacity: 0 },
      ],
      340,
      true,
      260 + 45 * i
    )
  }
  tween(
    target,
    [0.15, 0.34, 1.22, 0.95, 1].map((n) => ({ transform: `scale(${n})`, transformOrigin: '68px 63px' })),
    610,
    false,
    320
  )
}

function fly(from: Prop, to: Prop, id: Piece, released: boolean) {
  if (still.matches) return
  const k = leaf.clientWidth / page.w
  const copy = document.createElement('span')
  copy.className = 'flight'
  const start = middle(from),
    end = middle(to)
  const dx = (end.x - start.x) * k,
    dy = (end.y - start.y) * k
  put(copy, start.x, start.y, from.w, from.h)
  copy.innerHTML = svg(...from.art)
  copy.querySelector('.plate')?.remove()
  const sprig = copy.querySelector('.sprig')
  if (sprig) copy.querySelector('svg')!.replaceChildren(sprig)
  effects.append(copy)
  const tool = id === 'broom' || id === 'mop' || id === 'can' || id === 'brush'
  const butterfly = id === 'butterfly'
  const toy = id === 'yarn' || id === 'ball' || id === 'bunny'
  const rotate = (deg: number, y: number, x = dx, scale = 1) => ({
    transform: `translate(${x}px,${y}px) rotate(${deg}deg) scale(${scale})`,
  })
  const rise = Math.min(75, k * 94)
  const duration = butterfly ? 1600 : tool ? 850 : released ? 410 : 710
  const select = pieceNode(id)
  if (select && !sprig) tween(select, [{ opacity: 0.04 }, { opacity: 0.04, offset: 0.81 }, { opacity: 1 }], duration)
  const startPose = released ? rotate(-4, dy, dx) : rotate(0, 0, 0)
  if (tool) {
    if (id === 'can') {
      const top = dy - to.h * k * 0.64,
        right = dx + from.w * k * 0.37
      tween(
        copy,
        [startPose, rotate(-8, top, right), rotate(-43, top, right), rotate(-35, top, right), rotate(0, 0, 0)],
        duration,
        true
      )
      waterPlant(to)
    } else {
      const top = dy - Math.min(119, from.h * 0.35 * k)
      tween(
        copy,
        [startPose, rotate(18, top, dx - 18), rotate(-12, top, dx + 18), rotate(14, top, dx - 19), rotate(0, 0, 0)],
        duration,
        true
      )
    }
  } else if (butterfly) {
    tween(
      copy,
      [
        rotate(15, 0, 0),
        rotate(-25, dy / 2 - rise, dx / 3),
        rotate(8, dy, dx, 0.58),
        rotate(0, dy, dx, 0.57),
        rotate(15, 0, 0),
      ],
      duration,
      true
    )
  } else if (toy) {
    const path = released ? [startPose] : [startPose, rotate(122, dy * 0.44 - rise, dx * 0.5)]
    tween(
      copy,
      [...path, rotate(253, dy, dx), rotate(306, dy * 0.5 - rise * 0.36, dx * 0.51), rotate(360, 0, 0)],
      duration,
      true
    )
  } else {
    const path = released ? [startPose] : [startPose, rotate(19, dy * 0.4 - rise, dx * 0.44, 0.9)]
    tween(copy, [...path, rotate(-8, dy, dx, 0.58), rotate(12, dy, dx, 0)], duration, true)
  }
}

export function sparkle(origin: Prop, many = false) {
  const pos = middle(origin)
  const fx = document.createElement('span')
  fx.className = 'spark'
  const size = many ? 420 : Math.max(128, Math.min(350, origin.w * 1.52))
  put(fx, pos.x, pos.y, size)
  fx.innerHTML = svg(
    200,
    200,
    times(many ? 20 : 10, (i) => {
      const a = i * 2.4
      const r = i % 2 ? 56 : 92
      const x = 100 + r * Math.sin(a),
        y = 100 + r * Math.cos(a)
      return i % 4 === 1
        ? star(x, y, 10, '#ffde66', 'stroke="#de813d" stroke-width="2"')
        : i % 2
        ? D(x, y, 5, '#fff6bb')
        : glint(x, y, 10)
    })
  )
  effects.append(fx)
  tween(
    fx,
    [
      { transform: 'scale(.3)', opacity: 0 },
      { opacity: 1, offset: 0.29 },
      { transform: 'scale(1.13) rotate(20deg)', opacity: 0 },
    ],
    many ? 1370 : 760,
    true
  )
}

export function reward(origin: Prop, amount?: number) {
  const fx = document.createElement('span')
  fx.className = 'reward'
  fx.innerHTML = amount ? icon('coin') + `<b>+${amount}</b>` : icon('heart')
  put(
    fx,
    Math.min(page.w - 63, Math.max(63, origin.x)),
    Math.max(63, origin.y - origin.h * 0.82),
    amount ? 123 : 74,
    65
  )
  effects.append(fx)
  const dst = get(amount ? '.money' : '.progress').getBoundingClientRect()
  const src = fx.getBoundingClientRect()
  tween(
    fx,
    [
      { transform: 'scale(.25)', opacity: 0 },
      { transform: 'translateY(-13px) scale(1.16)', opacity: 1, offset: 0.18 },
      { transform: 'translateY(-20px)', opacity: 1, offset: 0.57 },
      { transform: `translate(${dst.x - src.x}px,${dst.y - src.y}px) scale(.24)`, opacity: 0 },
    ],
    1320,
    true
  )
}
function bubbles() {
  effects.querySelectorAll('.bubble').forEach((n) => n.remove())
  for (let i = 0; i < 6; i++) {
    const b = document.createElement('button')
    b.className = 'bubble'
    b.setAttribute('aria-label', pieceNode('bubbles').getAttribute('aria-label')!)
    b.innerHTML = svg(
      100,
      100,
      o(50, 50, 45, 45, '#a4e7e9a1', 'stroke="#fff8d8" stroke-width="4"') +
        o(50, 50, 41, 41, 'none', 'stroke="#b17ae3" stroke-width="2"') +
        shine('M19 48Q24 24 44 19', 8) +
        D(55, 17, 4, '#fff') +
        stroke('M81 61Q78 75 60 81', '#ffaadd', 6) +
        glint(67, 41, 11, '#fff')
    )
    const size = page.portrait ? 90 : 98
    put(b, page.w * (0.13 + i * 0.147), page.h * (0.28 + ((i * 37) % 31) * 0.009), size)
    b.style.animationDelay = -i * 0.6 + 's'
    effects.append(b)
    window.setTimeout(() => b.remove(), 15000)
  }
}

export function feedback(s: Home, result: Reaction, before: Prop[], released?: Piece) {
  const { to, fly: path, act } = result
  const origin = props.find((p) => p.id === to) || before.find((p) => p.id === to) || props.find((p) => p.id === 'cat')!
  const node = to && pieceNode(to)
  if (path) {
    const a = before.find((p) => p.id === path[0]),
      b = props.find((p) => p.id === path[1]) || before.find((p) => p.id === path[1])
    if (a && b) fly(a, b, path[0], released === path[0])
  }
  if (act === 'swing') {
    for (const id of ['swing', 'girl', 'cat'] as const) {
      if (id !== 'swing' && s.places[id]?.dock !== 'swing') continue
      const rider = pieceNode(id)
      if (!rider) continue
      const horizon = rider.getBoundingClientRect().top - leaf.getBoundingClientRect().top
      tween(
        rider,
        [0, 5, -4, 3, -2, 0].map((a) => ({ transform: `rotate(${a}deg)`, transformOrigin: `50% -${horizon}px` })),
        2600
      )
    }
  } else if (act === 'bubbles') bubbles()
  else if (node) {
    const art = node.querySelector('svg')!
    if (act === 'turn')
      tween(
        art,
        [1, 0.19, -1, -0.12, 1.08, 1].map((n) => ({ transform: `scaleX(${n}) translateY(${n === 1 ? 0 : -5}%)` })),
        670
      )
    else if (act === 'eat') {
      if (result.line === 'fed') {
        const crumbs = document.createElementNS('http://www.w3.org/2000/svg', 'g')
        crumbs.innerHTML = D(98, 87, 5, '#fc9959') + D(100, 86, 2, '#ffe79d') + D(115, 93, 3, '#eb9346')
        art.querySelector('.kitty-head')?.append(crumbs)
        tween(
          crumbs,
          [
            { opacity: 0 },
            { opacity: 1, offset: 0.12 },
            { opacity: 1, offset: 0.8 },
            { opacity: 0, transform: 'translateY(12px)' },
          ],
          1840,
          true,
          400
        )
      }
      const bowl = path?.[1] === 'bowl' && props.find((item) => item.id === 'bowl')
      if (bowl) {
        const k = leaf.clientWidth / page.w
        const dx = (bowl.x - origin.x - bowl.w * 0.26) * k
        const dy = (bowl.y - bowl.h * 0.72 - origin.y + origin.h * 0.31) * k
        const sip = (angle: number) => ({ transform: `translate(${dx}px,${dy}px) rotate(${angle}deg)` })
        tween(art, [{ transform: 'none' }, sip(6), sip(16), sip(11), sip(16), sip(5), { transform: 'none' }], 1370)
      } else
        tween(
          art,
          [1, 0.95, 1, 0.96, 1].map((n) => ({ transform: `scaleY(${n})` })),
          500,
          false,
          released ? 105 : 400
        )
    } else if (act === 'wave') {
      const arm = art.querySelector('.arm')
      if (arm)
        tween(
          arm,
          [0, -67, -38, -74, 0].map((n) => ({ transform: `rotate(${n}deg)`, transformOrigin: '40px 224px' })),
          1000
        )
      else
        tween(
          art,
          [0, -4, 4, 0].map((n) => ({ transform: `rotate(${n}deg)` })),
          880
        )
    } else if (act === 'leap') {
      const old = before.find((p) => p.id === to)
      const k = leaf.clientWidth / page.w
      const dx = old && released !== to ? (old.x - origin.x) * k : 0
      const dy = old && released !== to ? (old.y - origin.y) * k : 0
      tween(
        art,
        [
          `translate(${dx}px,${dy}px) scaleY(.9)`,
          `translate(${dx * 0.54}px,${dy * 0.45 - origin.h * k * 0.21}px) rotate(-5deg)`,
          'scale(1.04,.94)',
          'none',
        ].map((transform) => ({ transform })),
        590
      )
    } else tween(art, [{ transform: 'none' }, { transform: 'scale(1.07) rotate(4deg)' }, { transform: 'none' }], 390)
  }
  if (result.grew) {
    const cat = pieceNode('cat')
    tween(
      cat,
      [0.9, 0.92, 1.14, 1].map((n) => ({ scale: String(n), transformOrigin: '50% 92%' })),
      1120
    )
    tween(
      get('.progress'),
      [1, 1.15, 0.97, 1.08, 1].map((n) => ({ scale: String(n) })),
      920
    )
    sparkle(props.find((p) => p.id === 'cat')!, true)
  } else if (result.heart || result.coins || act === 'turn' || result.cue === 'magic' || result.cue === 'hug')
    sparkle(origin)
  if (result.coins) reward(origin, result.coins)
  else if (result.heart) reward(origin)
  if (result.point) point(result.point)
}
