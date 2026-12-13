import { activate, fx, say, t } from './ui'
import { clamp } from './port'
import type { View } from './port-hud'
import type { Tide } from './tide'
import './port-photo.css'

export const photoName = () => t('Снять кадр', 'Fotomodus', 'Photo mode')
export const help = () =>
  t(
    'Коснись точки фокусировки. Потяни, чтобы повернуть камеру. Сведи два пальца или прокрути колесо, чтобы изменить расстояние.',
    'Tippe zum Scharfstellen, ziehe zum Drehen. Zoome mit zwei Fingern oder dem Mausrad.',
    'Tap to focus, drag to orbit. Pinch or scroll to zoom.'
  )
const stocks = () => [
  t('Аврора', 'Aurora', 'Aurora'),
  t('Ультрафиолет', 'Ultraviolett', 'Ultraviolet'),
  t('Кармин', 'Karmin', 'Carmine'),
  t('Лето 89', 'Sommer 89', 'Summer 89'),
]
const camera =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 7h5l2-3h6l2 3h5v13H2Z"/><circle cx="12" cy="13" r="4.3"/></svg>'
export function photoLink() {
  return `<button type="button" class="pic-link" data-action="film" aria-keyshortcuts="P" title="${photoName()} · P">${camera} <span>${photoName()}</span> <kbd>P</kbd></button>`
}
const focusName = (on: boolean) => (on ? t('Портрет', 'Porträt', 'Portrait') : t('Панорама', 'Panorama', 'Panorama'))
const capture = () => t('Сохранить кадр', 'Bild speichern', 'Save frame')
const angle = () => t('Поворот камеры', 'Kamera drehen', 'Orbit camera')
const framingName = (follow: boolean) =>
  follow ? t('За героем', 'Verfolgung', 'Chase cam') : t('Вокруг героя', 'Umlauf', 'Orbit')
const chaseScene = (g: Tide) => g.leap.air || g.loft.active || !!g.p.ride || !!g.battle.active || !!g.battle.outcome
function settings(chase = false) {
  return {
    chase,
    base: undefined as number | undefined,
    yaw: 0,
    slope: 0.07,
    distance: 1.55,
    height: 0,
    tilt: 0,
    stock: 0,
    focus: !chase,
    full: false,
    aim: undefined as { x: number; y: number } | undefined,
  }
}
export type Exposure = ReturnType<typeof settings>
function control(id: string, label: string, text = label, extra = '') {
  return `<button type="button" data-shot="${id}" aria-label="${label}" title="${label}" ${extra}>${text}</button>`
}
function frame(district: string) {
  return `<div class="pic-room pr-sheet" role="dialog" aria-modal="true" aria-label="${photoName()}">
 <div class="pic-touch" role="group" aria-label="${angle()}" tabindex="0">
 <i></i><i></i><i></i><i></i><div class="pic-aim"></div>
 <div class="pic-corners"><b>89.9</b> / ${district} <span data-shot-read></span></div>
 </div>
 ${control(
   'frame',
   framingName(false),
   '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 11a9 7 0 0 1 16-4l1.5 2m.5 4a9 7 0 0 1-16 4l-1.5-2M21 4v5h-5m-8 6H3v5"/><circle cx="12" cy="12" r="2.7"/></svg>',
   'aria-keyshortcuts="V"'
 )}
 <div class="pic-status" role="status" hidden></div>
 <div class="pic-board">
 <div class="pic-nudge">
 ${control('left', t('Повернуть влево', 'Nach links drehen', 'Orbit left'), '←')}
 ${control('closer', t('Приблизить', 'Näher', 'Zoom in'), '+')}
 ${control('farther', t('Отдалить', 'Weiter', 'Zoom out'), '−')}
 ${control('right', t('Повернуть вправо', 'Nach rechts drehen', 'Orbit right'), '→')}
 ${control('lower', t('Кадр ниже', 'Ausschnitt nach unten', 'Frame lower'), '↓')}
 ${control('higher', t('Кадр выше', 'Ausschnitt nach oben', 'Frame higher'), '↑')}
 ${control('reset', t('Вернуть ракурс', 'Winkel zurücksetzen', 'Reset view'), '↺')}
 </div>
 <div class="pic-film">
 ${control('stock', t('Сменить плёнку', 'Film wechseln', 'Change film'), stocks()[0])}
 ${control('focus', focusName(true))}
 ${control('shoot', capture(), camera + '<span>' + capture() + '</span>')}
 ${control('exit', t('Выйти из камеры', 'Kamera schließen', 'Close camera'), '×')}
 </div>
 </div></div>`
}
export function darkroom(
  view: NonNullable<View>,
  game: Tide,
  el: HTMLElement,
  district: string,
  exit: () => void,
  state = settings(chaseScene(game))
) {
  el.innerHTML = frame(district)
  const scene = el.querySelector<HTMLElement>('.pic-room')!
  const sensor = scene.querySelector<HTMLElement>('.pic-touch')!
  const status = scene.querySelector<HTMLElement>('.pic-status')!
  const read = scene.querySelector<HTMLElement>('[data-shot-read]')!
  const button = (id: string) => scene.querySelector<HTMLButtonElement>('[data-shot="' + id + '"]')!
  let dirty = true,
    blocked = false,
    w = 0,
    h = 0,
    clearAt = 0
  const focusRing = scene.querySelector<HTMLElement>('.pic-aim')!
  const fingers = new Map<number, { x: number; y: number }>()
  let tap: { x: number; y: number } | undefined
  const stop = (message: string) => {
    say(message)
    status.innerText = message
    status.hidden = false
    clearAt = performance.now() + 1780
  }
  function update() {
    dirty = true
    const name = stocks()[state.stock]
    button('stock').innerText = name
    button('stock').ariaLabel = t('Плёнка', 'Film', 'Film') + ' · ' + name
    focusRing.hidden = !state.aim
    if (state.aim) {
      focusRing.style.left = state.aim.x * 100 + '%'
      focusRing.style.top = state.aim.y * 100 + '%'
    }
    const focus = focusName(state.focus)
    button('focus').innerText = focus
    button('focus').ariaLabel = focus
    button('focus').title = focus
    button('focus').setAttribute('aria-pressed', String(state.focus))
    const alternate = framingName(!state.chase)
    button('frame').title = alternate + ' · V'
    button('frame').ariaLabel = alternate
    button('frame').setAttribute('aria-pressed', String(state.chase))
    const metric = state.chase
      ? (1.55 / state.distance).toFixed(1) + '×'
      : state.distance.toFixed(1) + ' ' + t('м', 'm', 'm')
    read.innerText = metric + '    /    ' + (state.focus ? 'ƒ 1.8' : 'ƒ 16')
  }
  const motion = (turn: number, rise: number, zoom = 0, shift = 0, tilt = 0) => {
    state.aim = undefined
    state.yaw += turn
    state.slope = clamp(state.slope + rise, -0.83, 1.34)
    state.distance = clamp(state.distance * Math.exp(zoom), state.chase ? 0.4 : 0.76, state.chase ? 2.45 : 8.35)
    state.height = clamp(state.height + shift, -1.34, 2.1)
    state.tilt = clamp(state.tilt + tilt, -0.49, 0.49)
    update()
  }
  function paint(full = false) {
    try {
      state.full = full
      const image = view.photograph(game, state, el.clientWidth, el.clientHeight)
      if (!image) throw Error('frame')
      dirty = false
      return image
    } catch {
      if (!blocked) stop(t('Кадр недоступен', 'Foto nicht verfügbar', 'Photo unavailable'))
      blocked = true
      dirty = false
    } finally {
      state.full = false
    }
  }
  function snap() {
    const canvas = paint(true)
    if (!canvas) return
    try {
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      if (link.href.length < 1024) throw Error('empty')
      link.download = 'DEAD-AIR-89-9-' + String(Math.round(game.p.clock * 60)) + '-' + (state.stock + 1) + '.png'
      link.click()
      fx('snap')
      stop(t('Кадр готов', 'Aufnahme bereit', 'Shot ready') + ' · ' + canvas.width + ' × ' + canvas.height)
    } catch {
      stop(t('Не удалось записать кадр', 'Bild konnte nicht gespeichert werden', 'Could not save frame'))
    }
  }
  function action(id: string, element?: HTMLElement) {
    activate()
    if (id === 'shoot') return snap()
    fx('select')
    if (id === 'exit') return exit()
    if (id === 'stock') state.stock = (state.stock + 1) % stocks().length
    if (id === 'focus') {
      state.focus = !state.focus
      state.aim = undefined
    }
    if (id === 'frame') Object.assign(state, settings(!state.chase), { stock: state.stock })
    if (id === 'reset') Object.assign(state, settings(chaseScene(game)))
    if (id === 'left' || id === 'right') motion(id === 'left' ? -0.31 : 0.31, 0)
    if (id === 'closer' || id === 'farther') motion(0, 0, id === 'closer' ? -0.22 : 0.22)
    if (id === 'lower' || id === 'higher') motion(0, 0, 0, id === 'lower' ? -0.137 : 0.137)
    update()
    say(
      id === 'stock'
        ? stocks()[state.stock]
        : id === 'focus'
        ? focusName(state.focus)
        : id === 'frame'
        ? framingName(state.chase)
        : element?.ariaLabel || read.innerText
    )
  }
  scene.onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-shot]')
    if (b) action(b.dataset.shot!, b)
  }
  sensor.onpointerdown = (e) => {
    if (fingers.size > 1 || e.button !== 0) return
    const here = { x: e.clientX, y: e.clientY }
    tap = fingers.size === 0 ? here : undefined
    fingers.set(e.pointerId, here)
    sensor.setPointerCapture(e.pointerId)
    sensor.focus({ preventScroll: true })
  }
  sensor.onpointermove = (e) => {
    const drag = fingers.get(e.pointerId)
    if (!drag) return
    if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 4) return
    tap = undefined
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (fingers.size === 2) {
      const other = [...fingers.entries()].find(([id]) => id !== e.pointerId)![1]
      const dx = drag.x - other.x,
        dy = drag.y - other.y,
        x = e.clientX - other.x,
        y = e.clientY - other.y
      const old = Math.hypot(dx, dy),
        next = Math.hypot(x, y)
      if (Math.min(old, next) > 19) motion(0, 0, Math.log(old / next), 0, Math.atan2(y * dx - x * dy, x * dx + y * dy))
    } else
      motion(
        ((drag.x - e.clientX) * 5.11) / Math.max(371, el.clientWidth),
        ((e.clientY - drag.y) * 1.9) / Math.max(320, el.clientHeight)
      )
  }
  sensor.onpointerup = (e) => {
    if (!tap || !fingers.has(e.pointerId)) return
    const { x, y, width, height } = sensor.getBoundingClientRect()
    state.aim = { x: clamp((e.clientX - x) / width, 0.001, 0.999), y: clamp((e.clientY - y) / height, 0.001, 0.999) }
    state.focus = true
    update()
    activate()
    fx('select')
    say(t('Фокус', 'Fokus', 'Focus'))
  }
  sensor.onlostpointercapture = (e) => {
    fingers.delete(e.pointerId)
    tap = undefined
  }
  sensor.onwheel = (e) => {
    if (e.ctrlKey || e.metaKey) return
    e.preventDefault()
    motion(0, 0, clamp(e.deltaY * 0.0025, -0.4, 0.4))
  }
  function key(e: KeyboardEvent) {
    const code = e.code
    if (e.type !== 'keydown') return
    const actions: Record<string, string> = {
      KeyP: 'exit',
      KeyV: 'frame',
      KeyM: 'exit',
      KeyE: 'exit',
      KeyC: 'stock',
      KeyF: 'focus',
      KeyR: 'reset',
      Equal: 'closer',
      Minus: 'farther',
      KeyS: 'lower',
      KeyW: 'higher',
    }
    const id = actions[code]
    if (id) {
      e.preventDefault()
      if (!e.repeat || id === 'lower' || id === 'higher' || id === 'closer' || id === 'farther') action(id, button(id))
    } else if (code.startsWith('Arrow') || code === 'KeyQ' || code === 'KeyD') {
      e.preventDefault()
      motion(
        0.09 * (Number(code === 'ArrowRight') - Number(code === 'ArrowLeft')),
        0.055 * (Number(code === 'ArrowUp') - Number(code === 'ArrowDown')),
        0,
        0,
        0.043 * (Number(code === 'KeyD') - Number(code === 'KeyQ'))
      )
    } else if ((code === 'Space' || code === 'Enter') && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault()
      if (!e.repeat) action('shoot')
    }
  }
  function pad(now: number, axis: (i: number) => number) {
    if (now & 2) return exit()
    if (now & 1024) action('frame')
    else if (now & 1) action('shoot')
    else if (now & 4) action('stock')
    else if (now & 8) action('focus')
    else if (now & 16) action('closer')
    else if (now & 32) action('farther')
    else if (axis(0) || axis(1) || axis(2) || axis(3))
      motion(axis(0) * 0.042, axis(1) * 0.025, axis(3) * 0.016, 0, axis(2) * 0.011)
  }
  update()
  sensor.focus({ preventScroll: true })
  return {
    state,
    key,
    pad,
    step() {
      if (!status.hidden && performance.now() > clearAt) status.hidden = true
      if (w !== el.clientWidth || h !== el.clientHeight) {
        w = el.clientWidth
        h = el.clientHeight
        dirty = true
      }
      if (dirty) paint()
    },
  }
}
