export type Input = {
  x: number
  z: number
  yaw: number
  pitch: number
  zoom: number
  jump: boolean
  held: boolean
  down: boolean
}
export function controls(
  canvas: HTMLCanvasElement,
  paused: () => boolean,
  tap: (x: number, y: number) => void,
  use: () => void,
) {
  const input: Input = { x: 0, z: 0, yaw: 0, pitch: 0.19, zoom: 1, jump: false, held: false, down: false }
  const keys = new Set<string>()
  const stick = document.querySelector<HTMLElement>('#stick')!
  const knob = stick.firstElementChild as HTMLElement
  const jump = document.querySelector<HTMLButtonElement>('#jump')!
  let drag: number | undefined,
    look: number | undefined,
    px = 0,
    py = 0,
    distance = 0,
    centerX = 0,
    centerY = 0
  let vx = 0,
    vz = 0
  function move(e: PointerEvent) {
    const dx = e.clientX - centerX,
      dz = e.clientY - centerY
    const radius = stick.clientWidth * 0.33,
      length = Math.hypot(dx, dz)
    vx = dx / Math.max(radius, length)
    vz = dz / Math.max(radius, length)
    knob.style.transform = 'translate(' + vx * radius + 'px,' + vz * radius + 'px)'
  }
  function stop() {
    drag = undefined
    vx = vz = 0
    knob.style.transform = ''
    stick.classList.remove('moving')
    stick.style.left = stick.style.top = ''
  }
  function start(e: PointerEvent) {
    if (paused() || drag !== undefined || e.button !== 0) return
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    drag = e.pointerId
    if (el === canvas) {
      stick.style.left = e.clientX - stick.offsetWidth / 2 + 'px'
      stick.style.top = e.clientY - stick.offsetHeight / 2 + 'px'
    }
    const box = stick.getBoundingClientRect()
    centerX = box.left + box.width / 2
    centerY = box.top + box.height / 2
    stick.classList.add('moving')
    move(e)
  }
  stick.onpointerdown = start
  stick.onpointermove = (e) => {
    if (e.pointerId === drag) move(e)
  }
  stick.onlostpointercapture = stop
  canvas.onpointerdown = (e) => {
    if (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.4 && e.clientY > innerHeight * 0.58) return start(e)
    if (look !== undefined || paused() || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    look = e.pointerId
    px = e.clientX
    py = e.clientY
    distance = 0
  }
  canvas.onpointermove = (e) => {
    if (e.pointerId === drag) return move(e)
    if (e.pointerId !== look) return
    const dx = e.clientX - px,
      dy = e.clientY - py
    distance += Math.hypot(dx, dy)
    if (distance > 5) {
      input.yaw -= dx * 0.006
      input.pitch = Math.max(0.035, Math.min(1.23, input.pitch + dy * 0.004))
    }
    px = e.clientX
    py = e.clientY
  }
  canvas.onpointerup = (e) => {
    if (e.pointerId === look && distance < 7) tap(e.clientX, e.clientY)
  }
  canvas.onlostpointercapture = (e) => {
    if (e.pointerId === look) look = undefined
    if (e.pointerId === drag) stop()
  }
  canvas.onwheel = (e) => {
    input.zoom = Math.max(0.72, Math.min(1.85, input.zoom + e.deltaY * 0.001))
  }
  jump.onpointerdown = (e) => {
    jump.setPointerCapture(e.pointerId)
    input.held = input.jump = true
    e.preventDefault()
  }
  jump.onlostpointercapture = () => {
    input.held = false
  }
  jump.onclick = (e) => {
    if (!e.detail) input.jump = true
  }
  window.addEventListener('keydown', (e) => {
    if (paused() || e.metaKey || e.ctrlKey || e.altKey || e.target instanceof HTMLInputElement) return
    if (['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault()
    if (!e.repeat && e.code === 'Space') input.jump = true
    if (!e.repeat && e.code === 'KeyE') use()
    keys.add(e.code)
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  function clear() {
    stop()
    keys.clear()
    look = undefined
    input.jump = input.held = input.down = false
    input.x = input.z = 0
  }
  window.addEventListener('blur', clear)
  const pressed = (a: string, b?: string) => Number(keys.has(a) || (!!b && keys.has(b)))
  function read(dt: number) {
    input.x = vx + pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft')
    input.z = vz + pressed('KeyS', 'ArrowDown') - pressed('KeyW', 'ArrowUp')
    input.yaw += dt * 2.7 * (pressed('KeyQ') - pressed('KeyR'))
    const down = !!pressed('ShiftLeft', 'ShiftRight')
    return { ...input, down: down || input.down, held: input.held || keys.has('Space') }
  }
  return { input, read, clear }
}
