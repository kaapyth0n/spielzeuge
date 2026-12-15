import * as T from 'three'
import { readKit } from './kit'
import { badges, socketRack } from './kit-rig'
import { motor } from './traffic'

// Render only the small inspection bay. The 2D drawing underneath stays in
// place during loading and if this particular WebGL context is unavailable.
function pedestal() {
  const base = new T.Mesh(
    new T.PlaneGeometry(14, 14).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      vertexShader: `varying vec2 at;
     void main(){ at=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 at;
     void main(){
       float d=length(at);
       float stepSize=max(.002, fwidth(d));
       vec2 grid=abs(fract(at*2.+.5)-.5);
       vec2 fine=fwidth(at*2.);
       vec2 lines=1.-smoothstep(vec2(0.),fine*1.4,grid);
       vec3 base=vec3(.005,.003,.018)+vec3(.041,.014,.064)*max(lines.x,lines.y);
       float disc=1.-smoothstep(1.47-stepSize,1.47+stepSize,d);
       float rim=1.-smoothstep(.005,.005+stepSize,abs(d-1.43));
       float marks=step(.71,fract(atan(at.y,at.x)*12.7324));
       float band=1.-smoothstep(.023,.023+stepSize,abs(d-1.33));
       vec3 paint=mix(vec3(.95,.06,.2),vec3(.04,.92,1.),smoothstep(-.98,.98,at.y));
       base=mix(base,vec3(.04,.025,.075),disc);
       base+=paint*(.065*disc+rim*.6+marks*band*.15+.22*exp(-19.*abs(1.43-d)));
       float shadow=length(vec2(at.x*2.1,at.y));
       base*=.32+.68*smoothstep(.65,1.34,shadow);
       float tyre=length(vec2(at.x,abs(at.y-.04)-.88));
       base*=.07+.93*smoothstep(.11,.31,tyre);
       gl_FragColor=vec4(base,1.);
       #include <colorspace_fragment>
     }`,
    })
  )
  base.position.y = -0.005
  return base
}
function showroom(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false, antialias: true })
  const lens = new T.PerspectiveCamera(24, 1, 0.05, 22)
  const scene = new T.Scene()
  scene.background = new T.Color(0x100c24)
  const bike = motor()
  const rack = socketRack(bike),
    medals = badges(bike)
  bike.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    o.geometry.computeVertexNormals()
    o.material.dispose()
    o.material = new T.MeshStandardMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      roughness: 0.35,
      metalness: 0.27,
      flatShading: true,
    })
  })
  const key = new T.DirectionalLight(0xffc3b3, 2.26),
    rim = new T.DirectionalLight(0x83f7ff, 3.1)
  key.position.set(1.82, 4.6, -3)
  rim.position.set(-1.59, 2.35, 3.75)
  scene.add(key, rim, new T.HemisphereLight(0xd8deff, 0xdd7fe2, 2.18))
  scene.add(pedestal(), bike)
  let focus = -1,
    yaw = 0,
    bearing = 0,
    dolly = 0,
    offset = 0,
    framed = false,
    dragX = 0,
    grabbed = -1,
    last = 0,
    frame = 0
  let host: HTMLElement | undefined
  let size = 0,
    aspect = 1,
    wasNear = true,
    clock = 0
  const quiet = matchMedia('(prefers-reduced-motion: reduce)')
  const state = { code: 0, charge: 0, mirror: 0, launch: 0, drift: 0 }
  function paint(dt: number) {
    if (!host?.isConnected || !size || gl.isContextLost()) return
    const still = quiet.matches
    clock += still || grabbed >= 0 ? 0 : dt
    state.charge = still ? 2 : 1.36 + 1.34 * Math.sin(clock * 1.4)
    rack.update(state, dt, still)
    const bend = focus === 0 ? 0.69 : focus === 1 ? -0.69 : focus === 2 ? 0.28 : 0.92
    // Take the short way around to a new part. When orbiting past the
    // handlebars, pull back so the windscreen never fills the view.
    const blend = !framed || still ? 1 : 1 - Math.exp(-17 * dt)
    const turn = bend + yaw - bearing
    bearing += Math.atan2(Math.sin(turn), Math.cos(turn)) * blend
    dolly += (Number(focus >= 0) - dolly) * blend
    offset += ((focus === 0 ? 0.098 : focus === 1 ? -0.098 : 0) - offset) * blend
    framed = true
    const angle = bearing + (!still ? 0.13 * Math.sin(clock * 0.76) : 0)
    const close = dolly * T.MathUtils.smoothstep(Math.cos(angle), -0.66, 0.33)
    const span = T.MathUtils.lerp(Math.max(1.86, 2.97 / aspect), Math.max(0.92, 1.38 / aspect), close)
    const distance = span / (2 * Math.tan((Math.PI * lens.fov) / 360))
    const elevation = 0.282 + 0.088 * close
    const targetY = 0.629 + 0.279 * close
    const targetZ = 0.038 - 0.84 * close
    const x = offset * close
    lens.position.set(
      x + Math.sin(angle) * distance * Math.cos(elevation),
      targetY + Math.sin(elevation) * distance,
      targetZ - Math.cos(angle) * distance * Math.cos(elevation)
    )
    lens.lookAt(x, targetY, targetZ)
    renderer.render(scene, lens)
  }
  function resize() {
    if (!host?.isConnected) return
    const scale = Math.min(2, devicePixelRatio || 1, 960 / Math.max(1, host.clientWidth))
    const w = Math.round(host.clientWidth * scale),
      h = Math.round(host.clientHeight * scale)
    if (!w || !h) {
      size = 0
      return
    }
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)
    size = w
    aspect = lens.aspect = w / h
    lens.updateProjectionMatrix()
    resume()
  }
  function tick(t: number) {
    frame = 0
    if (!host?.isConnected || quiet.matches || !wasNear || document.hidden || gl.isContextLost()) return
    // Half-rate on 60 Hz displays. Allow for rounded animation timestamps.
    if (t - last >= 1000 / 30 - 0.4) {
      paint(Math.min(0.08, Math.max(0, t - last) / 1000))
      last = t
    }
    frame = requestAnimationFrame(tick)
  }
  function resume() {
    paint(0)
    if (!frame) frame = requestAnimationFrame(tick)
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    grabbed = e.pointerId
    dragX = e.clientX
    canvas.setPointerCapture(grabbed)
  }
  canvas.onpointermove = (e) => {
    if (grabbed !== e.pointerId) return
    const delta = ((e.clientX - dragX) * 4.2) / Math.max(1, canvas.clientWidth)
    yaw += delta
    bearing += delta
    dragX = e.clientX
    paint(0)
  }
  canvas.onlostpointercapture = () => {
    grabbed = -1
  }
  const resizeObserver = new ResizeObserver(resize)
  const observer = new IntersectionObserver(([entry]) => {
    wasNear = entry.isIntersecting
    resume()
  })
  const removal = new MutationObserver(() => {
    if (!host?.isConnected && !document.querySelector('#kit-cycle')) dispose()
  })
  removal.observe(document.body, { subtree: true, childList: true })
  // Discard the old GPU bindings before WebKit switches contexts.
  // Three retains the CPU-side data and uploads it again on restore.
  function releaseBuffers() {
    scene.traverse((item) => {
      if (item instanceof T.InstancedMesh) item.dispose()
      if (item instanceof T.Mesh) {
        item.material.dispose()
        item.geometry.dispose()
      }
    })
  }
  const lost = () => {
    canvas.style.visibility = 'hidden'
    releaseBuffers()
  }
  const restored = () => {
    canvas.style.visibility = ''
    resume()
  }
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', restored)
  document.addEventListener('visibilitychange', resume)
  quiet.addEventListener('change', resume)
  function dispose() {
    host = undefined
    cancelAnimationFrame(frame)
    observer.disconnect()
    resizeObserver.disconnect()
    removal.disconnect()
    document.removeEventListener('visibilitychange', resume)
    quiet.removeEventListener('change', resume)
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('webglcontextrestored', restored)
    rack.dispose()
    medals.dispose()
    releaseBuffers()
    renderer.dispose()
    if (!gl.isContextLost()) renderer.forceContextLoss()
    canvas.remove()
    active = undefined
  }
  return {
    dispose,
    bind(parent: HTMLElement) {
      host = parent
      const code = readKit(Number(parent.dataset.bikeCode))
      const slot = Number(parent.dataset.bikeSlot)
      const next = slot === 0 || slot === 1 || slot === 2 ? slot : -1
      if (next !== focus || code !== state.code) {
        yaw = 0
        clock = 0
      }
      state.code = code
      focus = next
      medals.update(Number(parent.dataset.bikeStars) & 7)
      parent.append(canvas)
      resizeObserver.disconnect()
      observer.disconnect()
      resizeObserver.observe(parent)
      observer.observe(parent)
      resize()
    },
  }
}

let active: ReturnType<typeof showroom> | undefined
export function previewBike(host: HTMLElement) {
  if (!host.isConnected) return false
  try {
    if (!active) {
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' })
      if (!gl) return false
      canvas.setAttribute('aria-hidden', 'true')
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab'
      active = showroom(canvas, gl)
    }
    active.bind(host)
    return true
  } catch {
    active?.dispose()
    return false
  }
}
