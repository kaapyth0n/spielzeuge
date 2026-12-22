import type { Lang } from '../languages.ts'
import { lines, type Cue } from './voice-lines.ts'
import type { Game } from './game.ts'
import { wish, request, targets } from './wishes.ts'
import { canFly, hasWings } from './pets.ts'
import './guide.css'

type Step = { selector: string; cue: Cue; next?: boolean; wait?: boolean }
const tap = (name: string, cue: Cue): Step => ({ selector: '[data-do="' + name + '"]', cue })
const net = (name: string, cue: Cue): Step => ({ selector: '[data-net="' + name + '"]', cue, wait: true })
export const lessons = [
  ['sound', '🎵', 'sound'],
  ['friends', '💌', 'invite'],
  ['mic', '🎙️', 'micTest'],
  ['radio', '📻', 'volumeradio'],
  ['home', '🛋️', 'decorate'],
  ['levels', '☁️', 'levels'],
  ['jobs', '⭐', 'jobs'],
  ['lab', '⚗️', 'machine'],
  ['fly', '🪽', 'fly'],
  ['wedding', '💐', 'wedding'],
]
export function flyingFriend(g: Game) {
  if (canFly(g.pets[g.active])) return g.active
  const adult = g.pets.findIndex(canFly)
  if (adult >= 0) return adult
  if (g.pets[g.active] && hasWings(g.pets[g.active].kind, g.pets[g.active].mix)) return g.active
  return g.pets.findIndex((p) => hasWings(p.kind, p.mix))
}
function tutorial(id: string, g: Game, connected: boolean, muted: boolean): Step[] {
  const map = tap('map', 'pointMap')
  const sound = tap('sound', 'pointSound')
  const friends = tap('friends', 'pointFriends')
  const invite = connected ? [friends] : [friends, net('create', 'invite')]
  const jobs = [tap('quest', 'pointQuest'), tap('jobs', 'jobs')]
  switch (id) {
    case 'sound':
      return [
        sound,
        { selector: '#mix-voice', cue: 'pointVoice', next: true },
        { selector: '.trackList', cue: 'pointSong' },
      ]
    case 'friends':
      return [...invite, net('sendlink', 'share')]
    case 'radio':
      return [
        ...invite,
        net('radio', 'pointRadio'),
        ...(muted ? [tap('unmute', 'pointUnmute')] : []),
        net('on', 'pointRadio'),
        net('hold', 'radio'),
      ]
    case 'mic':
      return [sound, ...(muted ? [tap('unmute', 'pointUnmute')] : []), tap('micTest', 'pointMic')]
    case 'home':
      return [
        map,
        tap('visit:home', 'pointHome'),
        tap('decorate', 'pointDecor'),
        { selector: '#markers .slot', cue: 'decor' },
        tap('place:1', 'pointFurniture'),
      ]
    case 'levels':
      return [map, tap('visit:park', 'levels'), tap('level:1', 'pointLevel')]
    case 'jobs':
      return jobs
    case 'lab':
      return [map, tap('house:0', 'pointLab'), { selector: '#playbar [data-do="machine"]', cue: 'machine' }]
    case 'wedding':
      return [map, tap('visit:wedding', 'guests'), { selector: '.audience [data-do]', cue: 'pointParty' }]
    case 'fly': {
      const k = flyingFriend(g)
      if (k < 0) {
        if (g.orders[2] === 3) {
          if (g.orders.every((s) => s === 3)) return [...jobs, tap('resetJobs', 'againOwl'), tap('job:2', 'findOwl')]
          return [tap('quest', 'pointQuest'), tap('jobs', 'againOwl')]
        }
        return [...jobs, tap('job:2', g.orders[2] === 2 ? 'returnJob' : 'findOwl')]
      }
      const adult = canFly(g.pets[k])
      const cue = adult ? 'pointWings' : 'growWings'
      const next = targets[wish(g.pets[k])][0]
      return [
        tap('pets', cue),
        ...(g.active === k ? [] : [tap('pet:' + k, cue)]),
        adult ? tap('ride:4', 'wings') : tap(next, request(g.pets[k])),
      ]
    }
    default:
      return []
  }
}

export function guide(g: Game, lang: () => Lang, tr: (key: string) => string, say: (cue?: Cue) => void) {
  const card = document.getElementById('coach')!
  const halo = document.getElementById('spotlight')!
  const pointer = document.getElementById('guideArrow')!
  let lesson = ''
  let steps: Step[] = []
  let index = 0,
    frame = 0,
    last = 0
  let anchor: HTMLElement | undefined,
    spoken = false
  const active = () => !!steps[index]
  function clear() {
    cancelAnimationFrame(frame)
    anchor = undefined
    spoken = false
    halo.hidden = pointer.hidden = card.hidden = true
  }
  function stop() {
    clear()
    lesson = ''
    steps = []
    index = 0
  }
  function label() {
    const step = steps[index]
    card.innerHTML =
      '<button data-hint="repeat" aria-label="' +
      tr('again') +
      '">↻</button>' +
      '<span>' +
      lines[step.cue][lang()] +
      '</span>' +
      (step.next ? '<button data-hint="next" aria-label="' + tr('next') + '">→</button>' : '') +
      '<button data-hint="stop" aria-label="' +
      tr('close') +
      '">×</button>'
  }
  function layout() {
    if (!active()) return
    const step = steps[index]
    const node = Array.from(document.querySelectorAll<HTMLElement>(step.selector)).find(
      (el) => el.offsetWidth && el.offsetHeight,
    )
    if (!node) {
      if (step.cue === 'pointRadio' && document.querySelector('[data-net="hold"]')) return advance()
      if (performance.now() - last > (step.wait ? 10500 : 1800)) return stop()
      card.hidden = halo.hidden = pointer.hidden = true
      frame = requestAnimationFrame(layout)
      return
    }
    if (anchor !== node) {
      anchor = node
      node.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
    }
    card.hidden = halo.hidden = pointer.hidden = false
    const r = node.getBoundingClientRect()
    const mid = r.left + r.width / 2
    const h = innerHeight,
      w = innerWidth
    const qr = step.cue === 'share' ? document.querySelector('.kr-qr')?.getBoundingClientRect() : undefined
    const placeBelow = !qr && r.top < h - r.bottom
    const top = placeBelow ? r.bottom + 43 : r.top - 43 - card.offsetHeight
    const move = (el: HTMLElement, x: number, y: number) => {
      el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'
    }
    // The map captions intentionally extend beyond their icon on small screens.
    const caption = node.matches('.kv-pin') ? node.querySelector('span')?.getBoundingClientRect() : undefined
    const width = Math.max(r.width, caption?.width ?? 0)
    move(halo, mid - width * 0.5 - 5, r.top - 5)
    halo.style.width = width + 10 + 'px'
    halo.style.height = (qr ? Math.min(qr.bottom, h) - r.top : r.height) + 11 + 'px'
    const edge = (x: number, width: number) => Math.max(8, Math.min(x - width * 0.5, w - width - 8))
    move(card, edge(mid, card.offsetWidth), Math.max(6, Math.min(top, h - card.offsetHeight - 6)))
    move(pointer, edge(mid, 36), placeBelow ? r.bottom + 6 : r.top - 41)
    pointer.classList.toggle('up', placeBelow)
    if (!spoken) {
      spoken = true
      say(step.cue)
    }
    frame = requestAnimationFrame(layout)
  }
  function show() {
    clear()
    if (!active()) return stop()
    last = performance.now()
    label()
    frame = requestAnimationFrame(layout)
  }
  function start(id: string, connected: boolean, muted: boolean) {
    stop()
    lesson = id
    steps = tutorial(id, g, connected, muted)
    show()
  }
  function advance() {
    index++
    show()
  }
  card.onclick = (e) => {
    const action = (e.target as HTMLElement).closest<HTMLElement>('[data-hint]')?.dataset.hint
    if (!action || !active()) return
    e.stopPropagation()
    if (action === 'stop') {
      stop()
      say()
    }
    if (action === 'next') advance()
    if (action === 'repeat') say(steps[index].cue)
  }
  function clicked(element: HTMLElement, value?: string) {
    if (!active() || value?.startsWith('guide:')) return
    if (value === 'language') {
      show()
      return
    }
    const step = steps[index]
    // Range inputs can fire change followed by a click on the previous step.
    if (step.cue === 'pointSong' && element.id === 'mix-voice') return
    if (element.closest(step.selector) || anchor?.contains(element)) {
      if (step.next) return
      advance()
    } else if (value !== 'mute' && value !== 'unmute') stop()
  }
  function talking() {
    if (active() && steps[index].cue === 'radio') {
      stop()
      say()
    }
  }
  function adjusted() {
    if (active() && steps[index].next) {
      advance()
      return true
    }
    return false
  }
  return {
    start,
    clicked,
    active,
    stop,
    adjusted,
    talking,
    get lesson() {
      return lesson
    },
  }
}
