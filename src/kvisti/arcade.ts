const flavours = ['berry', 'lime', 'blueberry', 'choco', 'lemon'] as const
const fruit = ['🍓', '🥝', '🫐', '🍫', '🍋']

function shuffle(list: number[]) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

export function pairsGame() {
  const pets = shuffle([0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14]).slice(0, 6)
  const deck = shuffle([...pets, ...pets])
  const found = new Set<number>()
  const open: number[] = []
  let turns = 0
  function flip(i: number) {
    if (open.length >= 2 || found.has(i) || open.includes(i) || deck[i] === undefined) return
    open.push(i)
    if (open.length === 1) return 'first'
    turns++
    if (deck[open[0]] !== deck[i]) return 'miss'
    found.add(open[0])
    found.add(i)
    open.length = 0
    return found.size === deck.length ? 'win' : 'pair'
  }
  return {
    deck,
    found,
    open,
    flip,
    get turns() {
      return turns
    },
  }
}

export function sundaeGame() {
  const orders = [2, 3, 4].map((n) => shuffle(flavours.map((_, i) => i)).slice(0, n))
  const made: number[] = []
  let n = 0,
    miss = -1,
    mistakes = 0
  function scoop(i: number) {
    if (n === orders.length || !flavours[i] || made.length === orders[n].length) return
    if (orders[n][made.length] !== i) {
      miss = i
      mistakes++
      return 'miss'
    }
    miss = -1
    made.push(i)
    if (made.length < orders[n].length) return 'added'
    return n === orders.length - 1 ? 'win' : 'served'
  }
  function advance() {
    if (made.length !== orders[n].length || n >= orders.length - 1) return
    n++
    made.length = 0
    miss = -1
  }
  return {
    orders,
    made,
    scoop,
    advance,
    get n() {
      return n
    },
    get miss() {
      return miss
    },
    get mistakes() {
      return mistakes
    },
  }
}

type Button = (act: string, label: string, style?: string, aria?: string) => string
type Tr = (key: string) => string
export function cards(
  game: ReturnType<typeof pairsGame>,
  tr: Tr,
  btn: Button,
  mini: (k: number) => string,
  animal: (k: number) => string,
  best: number,
) {
  const done = game.found.size === game.deck.length
  const grid = game.deck
    .map((k, i) => {
      const seen = game.found.has(i)
      const shown = seen || game.open.includes(i)
      const title = tr('card') + ' ' + (i + 1) + (shown ? ' · ' + animal(k) : '') + (seen ? ' ✓' : '')
      return btn(
        'card:' + i,
        shown ? mini(k) + (seen ? '<b>✓</b>' : '') : '<span>?</span>',
        seen ? 'found' : shown ? 'revealed' : 'facedown',
        title,
      )
    })
    .join('')
  return (
    '<div class="cardTable">' +
    grid +
    '</div><div class="result"><b>♥ ' +
    game.found.size / 2 +
    ' / 6</b><span>' +
    tr('moves') +
    ' ' +
    game.turns +
    '</span>' +
    (best ? '<b>🏆 ' + best + '</b>' : '') +
    '</div>' +
    (done ? btn('pairs', '★ ' + tr('again'), 'primary') : '')
  )
}

function cone(items: number[], tr: Tr) {
  return (
    '<div class="cone"><i></i>' +
    items
      .map(
        (k, i) =>
          '<b class="scoop ' +
          flavours[k] +
          '" style="z-index:' +
          (10 + i) +
          '"><span aria-label="' +
          tr(flavours[k]) +
          '">' +
          fruit[k] +
          '</span></b>',
      )
      .join('') +
    '</div>'
  )
}
export function parlour(game: ReturnType<typeof sundaeGame>, tr: Tr, btn: Button, best: number) {
  const order = game.orders[game.n]
  const served = game.made.length === order.length
  const win = served && game.n === game.orders.length - 1
  const title =
    '<div class="menuStand"><strong>' +
    tr('order') +
    ' ' +
    (game.n + 1) +
    ' / 3</strong><strong>' +
    tr('yourCone') +
    '</strong>'
  const cones = cone(order, tr) + cone(game.made, tr) + '</div>'
  const tray = flavours
    .map((k, i) =>
      btn(
        'flavour:' + i,
        '<b class="scoop ' + k + '"><span>' + fruit[i] + '</span></b>',
        game.miss === i ? 'wrong' : '',
        tr(k),
      ),
    )
    .join('')
  return (
    title +
    cones +
    (win
      ? btn('scoop', '★ ' + tr('again'), 'primary')
      : served
        ? btn('serve', tr('serve') + ' →', 'primary')
        : '<div class="chiller">' + tray + '</div>') +
    '<div class="result">' +
    tr('misses') +
    ' ' +
    game.mistakes +
    (best ? '<b>🏆 ' + (best - 1) + '</b>' : '') +
    '</div>'
  )
}
