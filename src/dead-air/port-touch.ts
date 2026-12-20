import { clamp, turn } from './port'
import { portMouse } from './port-mouse'
import type { Tide } from './tide'

// Assign the finger once, on contact. Crossing the centre of the screen
// cannot change roles, and the steering thumb never counts towards a pinch.
type Finger = { x: number; y: number; time: number; moved: boolean; mouse: boolean }

export function portTouch(root: HTMLElement, game: Tide, playing: () => boolean, canLook: () => boolean) {
  const { p } = game
  const pad = root.querySelector<HTMLElement>('#pr-stick')!
  const knob = pad.querySelector('i')!
  const field = root.querySelector<HTMLCanvasElement>('#pr-glass')!
  const stick = { x: 0, z: 0, outer: false }
  const boosts = new Set<number>()
  const orbit = new Map<number, Finger>()
  let hand: { id: number; x: number; y: number; radius: number; left: number; top: number } | undefined
  let tap: Finger | undefined, centre: number | undefined
  let yawPerPixel = 0,
    pitchPerPixel = 0,
    vertical = 0,
    pinch = 0
  let distance = game.cameraDistance
  const mouse = portMouse(root, field, () => playing() && canLook(), (dx, dy) => {
    centre = undefined
    // Positive mouse movement looks right / down. Dragging in cursor
    // mode still pulls the scenery in the opposite direction.
    rotate(dx * 0.0036, dy * 0.0028)
  })

  function rotate(delta: number, tilt: number) {
    if (p.room) p.ra += delta
    else p.bearing += delta
    vertical += tilt
    game.cameraFree = 0.9
  }

  function place() {
    if (!hand) return
    pad.style.left = hand.x - hand.left + 'px'
    pad.style.top = hand.y - hand.top + 'px'
  }

  function release() {
    hand = undefined
    stick.x = stick.z = 0
    stick.outer = false
    pad.classList.remove('pr-grip', 'pr-aim', 'pr-fast')
    pad.style.removeProperty('left')
    pad.style.removeProperty('top')
    pad.style.removeProperty('--turn')
    knob.style.removeProperty('transform')
  }

  function steer(e: PointerEvent) {
    if (!hand) return
    const dx = e.clientX - hand.x,
      dy = e.clientY - hand.y
    const r = hand.radius
    const d = Math.hypot(dx, dy)
    const dead = r * 0.11
    const reach = r * 0.67
    const amount = clamp((d - dead) / (reach - dead), 0, 1)
    const x = dx / (d || 1),
      y = dy / (d || 1)
    // Let the base follow a long stroke. It only takes another thumb's
    // breadth to stop or reverse, even after dragging across the screen.
    if (d > r * 1.33) {
      hand.x = e.clientX - x * r * 1.33
      hand.y = e.clientY - y * r * 1.33
      place()
    }
    stick.x = amount * x
    stick.z = amount * y
    stick.outer = d > r * (stick.outer ? 0.92 : 1.08)
    pad.classList.toggle('pr-fast', !p.ride && stick.outer)
    pad.classList.toggle('pr-aim', amount > 0)
    pad.style.setProperty('--turn', Math.atan2(dx, -dy) + 'rad')
    knob.style.transform = `translate(${stick.x * r * 0.59}px, ${stick.z * r * 0.59}px)`
  }
  function span() {
    const [a, b] = orbit.values()
    return Math.max(22, Math.hypot(a.x - b.x, a.y - b.y))
  }
  function start(e: PointerEvent) {
    if (!playing() || e.button !== 0 || mouse.locked()) return
    const target = (e.target as Element).closest<HTMLElement>('[data-port],#pr-glass,#pr-stick')
    if (!target) return
    if (target.dataset.port) {
      if (target.dataset.port !== 'sprint') return
      boosts.add(e.pointerId)
    } else {
      const area = field.getBoundingClientRect()
      const isMouse = e.pointerType === 'mouse'
      const fixed = pad.getBoundingClientRect()
      let edge = area.left + area.width / 3
      // On short screens the FM deck occupies the corner. Keep a thumb's
      // reach on either side of the relocated marker, clear of its buttons.
      if (!hand && root.classList.contains('pr-listen') && area.width > area.height)
        edge = Math.max(edge, fixed.left + fixed.width / 2 + area.width / 6)
      const left = !isMouse && e.clientX <= edge && e.clientY >= area.top + area.height / 2
      if (left || target === pad) {
        if (hand) return
        pad.classList.add('pr-grip')
        hand = {
          id: e.pointerId,
          x: isMouse ? fixed.left + fixed.width / 2 : e.clientX,
          y: isMouse ? fixed.top + fixed.height / 2 : e.clientY,
          radius: pad.offsetWidth / 2,
          left: area.left,
          top: area.top,
        }
        place()
        steer(e)
      } else {
        if (!canLook() || orbit.size >= 2) return
        const size = Math.min(area.width, area.height)
        yawPerPixel = Math.PI / clamp(size * 0.72, 240, 360)
        pitchPerPixel = 1.7 / clamp(size * 0.67, 230, 340)
        centre = undefined
        orbit.set(e.pointerId, { x: e.clientX, y: e.clientY, time: e.timeStamp, moved: false, mouse: isMouse })
        if (orbit.size === 2) {
          tap = undefined
          for (const f of orbit.values()) f.moved = true
          pinch = span() * distance
        }
      }
    }
    if (e.isTrusted) target.setPointerCapture(e.pointerId)
  }

  function move(e: PointerEvent) {
    if (!playing()) return
    if (hand?.id === e.pointerId) return steer(e)
    const f = orbit.get(e.pointerId)
    if (!f || !canLook()) return
    const dx = e.clientX - f.x,
      dy = e.clientY - f.y
    if (!f.moved && Math.hypot(dx, dy) < (f.mouse ? 2 : 4)) return
    f.x = e.clientX
    f.y = e.clientY
    f.moved = true
    tap = undefined
    if (orbit.size === 2) {
      distance = clamp(pinch / span(), 0.75, 1.62)
      return
    }
    // A swipe turns the player's gaze. A mouse still drags the scene.
    rotate(dx * (f.mouse ? -0.006 : yawPerPixel), dy * (f.mouse ? -0.003 : pitchPerPixel))
  }

  function finish(e: PointerEvent) {
    if (hand?.id === e.pointerId) release()
    boosts.delete(e.pointerId)
    const f = orbit.get(e.pointerId)
    if (!f) return
    orbit.delete(e.pointerId)
    if (e.type === 'pointerup' && f.mouse && !f.moved && e.button === 0) mouse.acquire()
    if (e.type !== 'pointerup' || f.mouse || f.moved || e.timeStamp - f.time > 250 || !canLook()) {
      tap = undefined
      return
    }
    if (tap && f.time - tap.time < 340 && Math.hypot(f.x - tap.x, f.y - tap.y) < 38) {
      centre = Math.PI - (p.room ? p.ry : p.yaw)
      distance = 1
      tap = undefined
    } else tap = f
  }
  root.addEventListener('pointerdown', start)
  root.addEventListener('pointermove', move)
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) root.addEventListener(name, finish)

  return {
    stick,
    mouse,
    get sprint() {
      return boosts.size > 0
    },
    reset() {
      mouse.release()
      if (hand) release()
      boosts.clear()
      orbit.clear()
      tap = centre = undefined
      vertical = 0
    },
    step(dt: number, pitch: number, override: boolean) {
      const ease = 1 - Math.exp(-dt * 19)
      game.cameraDistance += (distance - game.cameraDistance) * ease
      if (Math.abs(distance - game.cameraDistance) < 0.001) game.cameraDistance = distance
      if (override) centre = undefined
      if (orbit.size || centre !== undefined) game.cameraFree = 0.9
      pitch = clamp(pitch + vertical, -0.56, 1.32)
      vertical = 0
      if (centre !== undefined) {
        const a = p.room ? p.ra : p.bearing
        const done = Math.abs(turn(a, centre, 1) - a) + Math.abs(pitch) < 0.006
        const angle = turn(a, centre, done ? 1 : ease)
        if (p.room) p.ra = angle
        else p.bearing = angle
        pitch *= done ? 0 : 1 - ease
        if (done) centre = undefined
      }
      return pitch
    },
  }
}
