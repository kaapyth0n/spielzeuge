import { canPick, receivers } from './actions.ts'
import { food, handheld, heldByMila, isMember, loose, type Home, type Loose, type Piece, type Room } from './home.ts'
import { bounds, type Prop } from './layout.ts'
import { leaf, page, pieceNode, props, root } from './view.ts'

type Handlers = {
  prime: () => void
  press: (id: Piece) => void
  drop: (id: Piece, target: Piece | undefined, x: number, y: number) => void
  floor: (x: number, y: number) => void
  go: (room: Room | number, carrying?: Loose) => void
  ready: (id?: Piece) => void
  selected: () => Piece | undefined
  pop: (bubble: HTMLElement) => void
}

type Gesture = {
  owner: number
  startX: number
  startY: number
  lastX: number
  lastY: number
  distance: number
  art?: Prop
  object?: HTMLElement
  picked?: Piece
  dragging: boolean
  target?: Piece
  tab?: Room
  wiped?: Piece
  companions?: HTMLElement[]
  sprig?: SVGGElement | null
}

const still = matchMedia('(prefers-reduced-motion: reduce)')

// Drag positions are in page units. Inside each SVG the eyes only travel a
// few drawing units, irrespective of how large the doll is on the screen.
function follow(id: Piece, x: number, y: number) {
  if (still.matches) return
  for (const actor of ['cat', 'girl'] as const) {
    if (actor === id) continue
    const body = props.find((obj) => obj.id === actor)!
    const eyes = pieceNode(actor)?.querySelector<SVGGElement>('.blink')
    if (!eyes) continue
    const dx = x - body.x,
      dy = y - body.y + body.h * 0.6
    const scale = (actor === 'cat' ? 6 : 4) / Math.max(100, Math.hypot(dx, dy))
    eyes.style.translate = `${dx * scale}px ${dy * scale}px`
  }
}

const closest = (e: Event, q: string) => (e.target as Element)?.closest<HTMLElement>(q)
const setLit = (selector: string, value: boolean) => root.querySelector(selector)?.classList.toggle('over', value)

// Measure a drop against logical boxes. A finger can cover a small toy completely,
// and the lifted picture is offset from the glass, especially on a small phone.
function hit(s: Home, id: Piece, x: number, y: number, px: number): Piece | undefined {
  const valid = receivers(s, id)
  const choices = props.flatMap((art) => {
    if (art.id === id || art.decoration || !valid.includes(art.id as Piece)) return []
    const dx = (x - art.x) / Math.max(art.w * 0.49, 22 * px)
    const dy = (y - art.y + art.h * 0.5) / Math.max(art.h * 0.5, 22 * px)
    return Math.max(Math.abs(dx), Math.abs(dy)) < 1.12 ? [{ id: art.id as Piece, distance: dx ** 2 + dy ** 2 }] : []
  })
  return choices.sort((a, b) => a.distance - b.distance)[0]?.id
}

export function controls(s: Home, handlers: Handlers) {
  let drag: Gesture | undefined
  const stop = () => {
    const d = drag
    if (!d) return
    drag = undefined
    if (d.object) {
      d.object.style.removeProperty('translate')
      d.sprig?.style.removeProperty('translate')
      d.object.classList.remove('dragging')
    }
    if (d.dragging)
      root.querySelectorAll<SVGGElement>('#pieces .blink').forEach((n) => n.style.removeProperty('translate'))
    d.companions?.forEach((node) => {
      node.style.removeProperty('translate')
      node.classList.remove('dragging')
    })
    for (const el of Array.from(root.querySelectorAll('.over, .possible'))) el.classList.remove('over', 'possible')
    root.classList.remove('drag')
    if (leaf.hasPointerCapture?.(d.owner)) leaf.releasePointerCapture(d.owner)
  }
  const track = (event: PointerEvent) => {
    const d = drag
    if (!d || d.owner !== event.pointerId) return
    const { clientX: x, clientY: y } = event
    const sx = x - d.lastX,
      sy = y - d.lastY
    d.distance += Math.hypot(sx, sy)
    d.lastX = x
    d.lastY = y
    if (d.distance < 9 && !d.dragging) return
    if (!d.dragging && d.picked) {
      d.dragging = true
      handlers.ready()
      d.object?.classList.add('dragging')
      d.sprig = d.object?.querySelector<SVGGElement>('.sprig')
      if (d.picked === 'girl') {
        const held = heldByMila(s)
        d.companions = []
        if (held) d.companions.push(pieceNode(held))
        if (s.places.cat?.dock === 'arms') d.companions.push(pieceNode('cat'))
        d.companions.forEach((node) => node?.classList.add('dragging'))
      }
      root.classList.add('drag')
      receivers(s, d.picked).forEach((id) => pieceNode(id)?.classList.add('possible'))
    }
    const rect = leaf.getBoundingClientRect()
    const dx = x - d.startX,
      dy = y - d.startY
    if (!d.dragging || !d.picked || !d.art || !d.object) return
    const px = page.w / rect.width
    const toolbar = root.querySelectorAll<HTMLElement>('.tab')
    let tab: Room | undefined
    if (y >= rect.bottom - 4 && isMember(loose, d.picked)) {
      for (const bookmark of Array.from(toolbar)) {
        const area = bookmark.getBoundingClientRect()
        if (x >= area.left - 4 && x <= area.right + 4 && y <= area.bottom + 14) tab = bookmark.dataset.page as Room
      }
    }
    const lift = dy - (event.pointerType === 'touch' ? 13 : 3)
    if (d.sprig) {
      const units = (px * d.art.art[0]) / d.art.w
      d.sprig.style.translate = `${dx * units}px ${lift * units}px`
    } else d.object.style.translate = `${dx}px ${lift}px`
    d.companions?.forEach((node) => {
      if (node) node.style.translate = d.object!.style.translate
    })
    const mx = (x - rect.left) * px,
      my = (y - rect.top) * px
    follow(d.picked, mx, my)
    let target = tab ? undefined : hit(s, d.picked, mx, my, px)
    if (!target && !tab && (isMember(food, d.picked) || isMember(handheld, d.picked))) {
      const table = props.find((obj) => obj.id === 'table')
      if (table && Math.abs(table.x - mx) < table.w * 0.5 && my > table.y - table.h && my < table.y - table.h * 0.32)
        target = 'table'
    }
    if (d.picked === 'broom' || d.picked === 'mop') {
      // A sweep can run through the patch. Cover a long coalesced move too.
      const bx = d.art.x + dx * px
      const by = d.art.y - d.art.h * 0.08 + dy * px
      const steps = Math.min(42, Math.max(1, Math.ceil(Math.hypot(sx, sy) / 16)))
      const patch = d.picked === 'broom' ? 'leaves' : 'tracks'
      if (target === patch) d.wiped = patch
      for (let i = 0; i < steps && !d.wiped; i++) {
        const ox = (sx * px * i) / steps,
          oy = (sy * px * i) / steps
        if (hit(s, d.picked, bx - ox, by - oy, px) === patch || hit(s, d.picked, mx - ox, my - oy, px) === patch)
          d.wiped = patch
      }
    }
    const active = (!tab && d.wiped) || target
    if (tab !== d.tab || active !== d.target) {
      if (d.tab) setLit(`[data-page="${d.tab}"]`, false)
      if (d.target) pieceNode(d.target)?.classList.remove('over')
      d.tab = tab
      d.target = active || undefined
      if (tab) setLit(`[data-page="${tab}"]`, true)
      if (d.target) pieceNode(d.target)?.classList.add('over')
    }
  }

  leaf.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || drag || closest(e, '.bubble')) return
    handlers.prime()
    const elem = closest(e, '[data-piece]')
    const id = elem?.dataset.piece as Piece | undefined
    const art = id && props.find((it) => it.id === id)
    if (id && !art) return
    drag = {
      owner: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      distance: 0,
      art,
      object: elem ?? undefined,
      picked: id && canPick(id) ? id : undefined,
      dragging: false,
    }
    try {
      leaf.setPointerCapture(e.pointerId)
    } catch {
      stop()
    }
  })
  leaf.addEventListener('pointermove', track)
  leaf.addEventListener('pointerup', (e) => {
    const d = drag
    if (!d || d.owner !== e.pointerId) return
    track(e)
    stop()
    handlers.prime()
    const rect = leaf.getBoundingClientRect()
    const dx = e.clientX - d.startX,
      dy = e.clientY - d.startY
    if (d.dragging && d.art && d.picked) {
      // Short back-and-forth strokes that end on the kitten count as petting.
      // A one-way move, even a small one, is still a free placement.
      const travelled = Math.hypot(dx, dy)
      if (
        d.picked === 'cat' &&
        !d.tab &&
        d.distance > 28 &&
        d.distance > travelled * 2.7 &&
        travelled < ((d.art.w * rect.width) / page.w) * 0.44
      )
        handlers.press('cat')
      else if (d.tab && isMember(loose, d.picked) && d.tab !== s.room) handlers.go(d.tab, d.picked)
      else if (
        e.clientX >= rect.left - 12 &&
        e.clientX <= rect.right + 12 &&
        e.clientY >= rect.top - 12 &&
        e.clientY <= rect.bottom + 12
      ) {
        const x = d.target === 'table' ? (e.clientX - rect.left) / rect.width : d.art.x / page.w + dx / rect.width
        const y = d.art.y / page.h + dy / rect.height
        handlers.drop(d.picked, d.target, bounds(x, 0.055, 0.945), bounds(y, 0.52, 0.953))
      }
    } else if (d.distance < 9) {
      if (d.art) handlers.press(d.art.id as Piece)
      else handlers.floor((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height)
    } else if (Math.abs(dx) >= Math.min(68, rect.width * 0.16) && Math.abs(dx) > Math.abs(dy) * 1.6) {
      handlers.go(dx < 0 ? 1 : -1)
    }
  })
  for (const type of ['pointercancel', 'lostpointercapture'] as const) {
    leaf.addEventListener(type, (e) => {
      if (drag?.owner === e.pointerId) stop()
    })
  }
  leaf.addEventListener('click', (e) => {
    const burst = closest(e, '.bubble')
    if (burst) return handlers.pop(burst)
    const id = closest(e, '[data-piece]')?.dataset.piece as Piece | undefined
    // Captured touch/mouse ends above. Native keyboard and accessibility clicks have no pointer.
    if (id && e.detail === 0) {
      handlers.prime()
      handlers.press(id)
    }
  })
  leaf.addEventListener('contextmenu', (e) => e.preventDefault())
  window.addEventListener('blur', stop)
  window.addEventListener('keydown', (e) => {
    if (root.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return
    if (e.key === 'Escape') {
      stop()
      handlers.ready()
      return
    }
    const active = handlers.selected()
    if (e.key.startsWith('Arrow') && active && isMember(loose, active)) {
      const current = props.find((obj) => obj.id === active)
      if (!current) return
      e.preventDefault()
      const x = (current.x + (e.key === 'ArrowLeft' ? -42 : e.key === 'ArrowRight' ? 42 : 0)) / page.w
      const y = (current.y + (e.key === 'ArrowUp' ? -38 : e.key === 'ArrowDown' ? 38 : 0)) / page.h
      handlers.drop(active, undefined, bounds(x, 0.055, 0.945), bounds(y, 0.52, 0.953))
      handlers.ready(active)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      handlers.prime()
      handlers.go(e.key === 'ArrowRight' ? 1 : -1)
    }
  })
  return stop
}
