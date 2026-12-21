import * as T from 'three'
import type { SceneCue } from './cut-list'
import { isExhibit, storyShot } from './film-stock'

export type CameraMove = ((progress: number, seconds: number) => void) & { dispose?(): void }
let screen: T.WebGLRenderer | undefined

function renderTarget() {
  if (screen && !screen.getContext().isContextLost()) return screen
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' })
  if (!context) throw Error('Use the print')
  screen = new T.WebGLRenderer({ canvas, context, alpha: false, antialias: true })
  return screen
}

function clear(scene: T.Scene) {
  const owned = new Set<{ dispose(): void }>()
  scene.traverse((object) => {
    const mesh = object as T.Mesh
    if (mesh instanceof T.InstancedMesh) owned.add(mesh)
    if (mesh instanceof T.SkinnedMesh) return // cached cast, released by its own rig
    if (mesh.geometry && !(mesh instanceof T.Sprite)) owned.add(mesh.geometry)
    if (!mesh.material) return
    for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      owned.add(mat)
      for (const prop of Object.values(mat)) if (prop instanceof T.Texture) owned.add(prop)
      if (mat instanceof T.ShaderMaterial)
        for (const { value } of Object.values(mat.uniforms)) if (value instanceof T.Texture) owned.add(value)
    }
  })
  if (scene.background instanceof T.Texture) owned.add(scene.background)
  for (const entry of owned) entry.dispose()
  scene.clear()
}

async function build(scene: T.Scene, camera: T.PerspectiveCamera, cue: SceneCue, current: () => boolean) {
  const { shot, phase } = cue
  if (shot === 'delivery') {
    const { parcel } = await import('./cut-exhibits')
    return current() && parcel(scene, camera, cue.parcel ?? 0)
  }
  if (phase === 'win' && storyShot(cue) && isExhibit(shot)) {
    const { exhibit } = await import('./cut-exhibits')
    return current() && exhibit(scene, camera, shot)
  }
  switch (shot) {
    case 'seat': {
      const { lastWindow } = await import('./last-window')
      return current() && lastWindow(scene, camera, phase === 'win')
    }
    case 'drive':
    case 'side':
    case 'top':
    case 'run':
    case 'fly': {
      const { motorShot } = await import('./cut-motor')
      return current() && motorShot(scene, camera, shot, phase, cue.actor ?? 0)
    }
    case 'studio':
    case 'garage':
    case 'diner':
    case 'cinema':
    case 'metro':
    case 'broadcast':
    case 'date': {
      const { placeShot } = await import('./cut-places')
      return current() && placeShot(scene, camera, shot, phase)
    }
    default: {
      const { quayShot } = await import('./cut-quay')
      return current() && quayShot(scene, camera, shot, phase, cue.actor ?? 0)
    }
  }
}

export async function shoot(cue: SceneCue, current: () => boolean) {
  if (!current()) return
  const renderer = renderTarget()
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(42, 1, 0.045, 240)
  let move: CameraMove | false
  try {
    move = await build(scene, camera, cue, current)
  } catch (e) {
    clear(scene)
    throw e
  }
  if (!move) return
  const canvas = renderer.domElement
  function draw(p: number, t: number, w: number, h: number) {
    if (renderer.getContext().isContextLost()) throw Error('Lost film context')
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1420000 / (w * h)), 1800 / Math.max(w, h))
    const width = Math.max(1, Math.round(w * scale)),
      height = Math.max(1, Math.round(h * scale))
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false)
    camera.aspect = width / height
    if (move) move(p, t)
    renderer.render(scene, camera)
  }
  return {
    canvas,
    draw,
    dispose() {
      if (move) move.dispose?.()
      clear(scene)
      renderer.renderLists.dispose()
    },
  }
}
