import { delivery } from './delivery'
import { activate, fx, lang, say, t } from './ui'
import { script } from './voice-lines'
import { pendingLine } from './voice-track'

// After a map or a cut, resume on the next walking gesture. An explicit
// unlock (even the browser's Escape gesture) selects cursor mode instead.
let lookOnWalk = true
const look = () => t('Обзор мышью', 'Mausblick', 'Mouse look')
const cursor = () => t('Курсор', 'Mauszeiger', 'Cursor')

function confirmMode(on: boolean) {
  fx('select')
  if (!pendingLine() && !delivery.speaking()) say(script[on ? 'mouse-look' : 'mouse-cursor'][lang])
}

export function mouseButton() {
  return `<div class="pr-mouse" hidden>
  <button type="button" class="pr-control" aria-keyshortcuts="G" aria-label="${look()}" aria-pressed="false">
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v7M5 10h14"/></svg>
  <kbd>G</kbd><span>${look()}</span></button>
  <small role="status" hidden></small></div>`
}

export function portMouse(
  root: HTMLElement,
  field: HTMLCanvasElement,
  active: () => boolean,
  rotate: (dx: number, dy: number) => void
) {
  const tool = root.querySelector<HTMLElement>('.pr-mouse')!
  const button = tool.querySelector('button')!
  const note = tool.querySelector('small')!
  const desktop = matchMedia('(pointer: fine)')
  const available = () => desktop.matches && !!field.requestPointerLock && !!document.exitPointerLock
  const locked = () => document.pointerLockElement === field
  const events = new AbortController()
  const { signal } = events
  let request: 'auto' | 'explicit' | undefined
  let wanted = false
  let browserExit = -Infinity
  let shift: number | undefined
  let warning: number | undefined

  function show() {
    tool.hidden = !available()
    const on = locked()
    button.setAttribute('aria-pressed', String(on))
    button.querySelector('span')!.textContent = on ? cursor() : look()
    button.title = on
      ? t('G или Esc — вернуть курсор', 'G oder Esc für den Mauszeiger', 'G or Esc to release the cursor')
      : t(
          'G или щелчок по городу — обзор мышью',
          'G oder Klick auf die Stadt für Mausblick',
          'G or click the street for mouse look'
        )
  }
  function release() {
    shift = undefined
    wanted = false
    request = undefined
    note.hidden = true
    clearTimeout(warning)
    if (locked()) document.exitPointerLock()
  }
  function failed() {
    if (!request) return
    lookOnWalk = false
    release()
    note.textContent = t(
      'Курсор свободен. Для обзора двигай мышь с зажатой левой кнопкой или жми Q/R.',
      'Maus frei. Zum Drehen ziehen oder Q/R drücken.',
      'Mouse free. Drag or press Q/R to look around.'
    )
    note.hidden = false
    warning = window.setTimeout(() => (note.hidden = true), 4200)
  }
  function acquire(auto = false) {
    if (!active() || !available() || request || document.pointerLockElement) return
    note.hidden = true
    wanted = true
    request = auto ? 'auto' : 'explicit'
    if (!auto) activate()
    try {
      // Older WebKit versions only send lock events and return void.
      field.requestPointerLock()?.catch(failed)
    } catch {
      failed()
    }
  }
  function toggle() {
    if (!active()) return
    if (!wanted && !locked()) return acquire()
    const on = locked()
    lookOnWalk = false
    release()
    if (on) {
      activate()
      confirmMode(false)
    }
  }
  document.addEventListener('pointerlockerror', failed, { signal })
  document.addEventListener(
    'pointerlockchange',
    () => {
      if (locked()) {
        // A dialogue or blur can arrive before the browser grants a request.
        if (!wanted || !active()) return release()
        lookOnWalk = true
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
        if (request === 'explicit') confirmMode(true)
      } else if (wanted) {
        // Some browsers consume Escape themselves. Others can also send
        // a keydown after pointerlockchange: don't let that leave the city.
        browserExit = performance.now()
        wanted = lookOnWalk = false
      }
      request = undefined
      show()
    },
    { signal }
  )
  field.addEventListener(
    'mousemove',
    (e) => {
      if (wanted && locked() && active() && (e.movementX || e.movementY)) rotate(e.movementX, e.movementY)
    },
    { signal }
  )
  desktop.addEventListener?.(
    'change',
    () => {
      if (!available()) release()
      show()
    },
    { signal }
  )
  button.onclick = toggle
  show()
  return {
    acquire,
    release,
    locked,
    available,
    dispose() {
      release()
      events.abort()
    },
    key(e: KeyboardEvent, standing: boolean) {
      const { code } = e
      if (
        e.type === 'keydown' &&
        (code === 'Escape' || code === 'Tab') &&
        (locked() || wanted || (code === 'Escape' && (e.repeat || performance.now() - browserExit < 180)))
      ) {
        lookOnWalk = false
        release()
        if (code === 'Tab') return false
        e.preventDefault()
        e.stopImmediatePropagation()
        return true
      }
      if (
        !available() ||
        !active() ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.isComposing ||
        (e.target as Element)?.closest?.('input:not([type=range]),textarea,select,[contenteditable]')
      ) {
        shift = undefined
        return false
      }
      // Shift stays a sprint / boost / dive button. Only an isolated tap
      // on foot while standing still also works as a camera switch.
      if (code === 'ShiftLeft' || code === 'ShiftRight') {
        if (e.type === 'keyup') {
          if (standing && shift !== undefined && e.timeStamp - shift < 250) toggle()
          shift = undefined
        } else if (!e.repeat) shift = standing ? e.timeStamp : undefined
        return false
      }
      shift = undefined
      if (e.type !== 'keydown') return false
      if (code === 'KeyG') {
        e.preventDefault()
        if (!e.repeat) toggle()
        return true
      }
      if (
        lookOnWalk &&
        e.isTrusted &&
        !e.repeat &&
        !(e.target instanceof HTMLInputElement) &&
        /^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(code)
      )
        acquire(true)
      return false
    },
  }
}
