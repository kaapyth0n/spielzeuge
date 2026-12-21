import type { Lang } from '../languages.ts'
import { care, rooms, type Home, type Piece } from './home.ts'
import { label } from './copy.ts'
import { catIcon, icon } from './icons.ts'
import { type Page, scene } from './scenery.ts'
import { definitions, svg } from './draw.ts'
import { layout, type Prop } from './layout.ts'

export const root = document.querySelector<HTMLElement>('#domik')!
export const get = <T extends HTMLElement = HTMLElement>(q: string) => root.querySelector<T>(q)!
root.innerHTML = `<svg class="definitions" width="0" height="0" aria-hidden="true">${definitions()}
  <clipPath id="spread" clipPathUnits="objectBoundingBox"><path d="M.014 .024Q.25-.021 .5 .024Q.75-.021 .986 .024Q1 .026 1 .047V.97Q1 .997 .985 .995Q.75 .957 .5 .997Q.25 .957 .015 .995Q0 .997 0 .97V.047Q0 .026 .014 .024Z"/></clipPath>
  <clipPath id="single" clipPathUnits="objectBoundingBox"><path d="M.025 .02Q.5-.018 .975 .02Q1 .02 1 .048V.962Q1 .994 .978 .994Q.52 .961 .024 .994Q0 .994 0 .965V.05Q0 .022 .025 .02Z"/></clipPath>
</svg>
<header>
  <div class="left">
    <a class="round" data-label="back" href="/">${icon('back')}</a>
    <button class="round" data-do="mute"></button>
    <button class="round language" data-label="language" data-do="language">${icon('language')}<b></b></button>
    <button class="round" data-label="help" data-do="help">${icon('help')}</button>
  </div>
  <h1></h1>
  <div class="right">
    <button class="round" data-label="camera" data-do="camera">${icon('camera')}</button>
    <button class="round progress" data-do="heart"></button>
    <button class="round money" data-do="shop">${icon('coin')}<b></b>${icon('shop')}</button>
  </div>
</header>
<div id="space"><div id="book">
  <div class="cover"></div><div class="edges"></div>
  <div id="leaf">
    <div id="scene"></div>
    <div class="seam"></div>
    <div id="pieces"></div>
    <div class="shade"></div>
    <div id="fx"></div>
  </div>
  <nav>
    <button class="round prev" data-label="prev" data-do="prev">${icon('prev')}</button>
    ${rooms.map((r) => `<button class="tab ${r}" data-page="${r}">${icon(r)}<span></span></button>`).join('')}
    <button class="round next" data-label="next" data-do="next">${icon('next')}</button>
  </nav>
</div></div>
<div class="caption" role="status" aria-live="polite" hidden></div>
<dialog></dialog>`
export const book = get('#book')
export const leaf = get('#leaf')
const space = get('#space'),
  layer = get('#pieces')
export const page: Page = { w: 0, h: 0, portrait: false }
export let props: Prop[] = []
export const pieceNode = (id: Piece) => get<HTMLButtonElement>(`#pieces [data-piece="${id}"]`)

let lastWidth = -1,
  lastHeight = -1
export function resize(force = false) {
  const x = space.clientWidth,
    y = space.clientHeight
  if (!x || !y || (!force && x === lastWidth && y === lastHeight)) return false
  lastWidth = x
  lastHeight = y
  const portrait = x / y < 1.072
  root.classList.toggle('portrait', portrait)
  const width = Math.min(x, y * (portrait ? 0.89 : 2.12))
  const height = Math.min(y, width * (portrait ? 1.79 : 0.787))
  book.style.width = width + 'px'
  book.style.height = height + 'px'
  page.portrait = portrait
  page.w = portrait ? 640 : 1200
  page.h = Math.round((page.w * height) / Math.max(1, width))
  return true
}

let lastWall = ''
export function draw(s: Home, lang: Lang, happy = false) {
  const key = [s.room, s.night, page.w, page.h].join('/')
  if (lastWall !== key) {
    get('#scene').innerHTML = svg(page.w, page.h, scene(s, page))
    lastWall = key
  }
  root.classList.toggle('night', s.night)
  root.classList.toggle('lit', s.lamp && s.room === 'room')
  root.dataset.room = s.room
  props = layout(s, page, happy)
  const nodes = new Set(Array.from(layer.children))
  for (const piece of props) {
    const { id, art, x, y, w, h, z, tilt, shadow, decoration } = piece
    let node = layer.querySelector<HTMLElement>(`[data-art="${id}"]`)
    if (!node) {
      node = document.createElement(decoration ? 'div' : 'button')
      node.className = 'piece'
      node.dataset.art = id
      if (!decoration) node.dataset.piece = id
      layer.appendChild(node)
    }
    nodes.delete(node)
    if (!decoration) node.setAttribute('aria-label', label(id as Piece, lang))
    if (id === 'wardrobe' || id === 'fridge') node.setAttribute('aria-expanded', String(s[id]))
    if (id === 'window' || id === 'music' || id === 'lamp')
      node.setAttribute('aria-pressed', String(id === 'window' ? s.night : s[id]))
    node.classList.toggle('shadow', shadow)
    node.classList.toggle('decor', decoration)
    node.classList.toggle(
      'sleeping',
      id === 'girl'
        ? s.places.girl?.dock === 'bed'
        : id === 'cat' && ['bed', 'cushion'].includes(s.places.cat?.dock || '')
    )
    node.classList.toggle('playing', s.music && id === 'music')
    node.style.left = ((x - w / 2) / page.w) * 100 + '%'
    node.style.top = ((y - h) / page.h) * 100 + '%'
    node.style.width = (w / page.w) * 100 + '%'
    node.style.height = (h / page.h) * 100 + '%'
    node.style.zIndex = String(z)
    node.style.setProperty('--tilt', tilt + 'deg')
    const image = svg(...art, id === 'girl' || id === 'cat' ? 4.1 : 3.3)
    const graphic = node as HTMLElement & { lastImage?: string }
    if (graphic.lastImage !== image) {
      graphic.lastImage = image
      node.innerHTML = image
    }
  }
  for (const node of nodes) node.remove()
  const step = ['baby', 'growing', 'young', 'grown'] as const
  const meter = get('.progress')
  meter.innerHTML = catIcon(s.stage, s.bow) + care.map((_, i) => icon(i < s.hearts.length ? 'heart' : 'empty')).join('')
  meter.dataset.count = String(s.hearts.length)
  meter.setAttribute('aria-label', `${label('heart', lang)}. ${label(step[s.stage], lang)}. ${s.hearts.length}/4`)
  get('.money b').textContent = String(s.coins)
  get('.money').classList.toggle('many', s.coins > 999)
  get('.money').setAttribute('aria-label', `${label('shop', lang)}. ${label('coins', lang)} · ${s.coins}`)
  const mute = get('[data-do="mute"]'),
    id = s.muted ? 'unmute' : 'mute'
  mute.setAttribute('aria-label', label(id, lang))
  mute.setAttribute('aria-pressed', String(s.muted))
  mute.innerHTML = icon(id)
  for (const room of rooms) {
    const tab = get(`.tab.${room}`)
    tab.setAttribute('aria-current', room === s.room ? 'page' : 'false')
    tab.setAttribute('aria-label', label(room, lang))
    tab.querySelector('span')!.textContent = label(room, lang)
  }
  get('nav').setAttribute('aria-label', label('pages', lang))
  get('.language b').textContent = lang.toUpperCase()
  document.documentElement.lang = lang
  document.title = get('h1').textContent = label('title', lang)
  document.querySelector('meta[name=description]')!.setAttribute('content', label('blurb', lang))
  for (const btn of Array.from(root.querySelectorAll<HTMLElement>('[data-label]'))) {
    btn.setAttribute('aria-label', label(btn.dataset.label as Parameters<typeof label>[0], lang))
  }
}
