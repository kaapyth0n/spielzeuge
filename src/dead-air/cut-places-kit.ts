import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { rng } from './engine'

export const ink = 0x1a1529,
  pitch = 0x100b1b,
  tin = 0x777589,
  pearl = 0xffebc3,
  cherry = 0xd82343,
  teal = 0x59fbff,
  gold = 0xffac54,
  pink = 0xff236d
export const tau = Math.PI * 2
export const { smoothstep: ease, lerp } = T.MathUtils
export type Pos = [number, number, number]
type Paint = number | T.Material
export const light = (color: number) => new T.MeshBasicMaterial({ color })
export const metal = (color: number) => new T.MeshPhongMaterial({ color, specular: 0x9c8193, shininess: 54 })
export function paper(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const bitmap = document.createElement('canvas')
  bitmap.width = w
  bitmap.height = h
  draw(bitmap.getContext('2d')!)
  const map = new T.CanvasTexture(bitmap)
  map.colorSpace = T.SRGBColorSpace
  return map
}
export function decal(map: T.Texture, transparent = false) {
  return new T.MeshBasicMaterial({ map, transparent, depthWrite: !transparent })
}
export function print(
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
  font = 'monospace'
) {
  c.fillStyle = color
  c.font = '900 ' + size + 'px ' + font
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(text, x, y)
}

function blur() {
  return paper(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [r, a] of [
      [0, 1],
      [0.085, 0.76],
      [0.22, 0.38],
      [0.44, 0.14],
      [0.7, 0.04],
      [1, 0],
    ])
      g.addColorStop(r, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}

// A fresh kit per shot. Movable props (needles, shutters, wheels) have
// their own pivot, and share primitive geometry within the scene only.
export class Stage {
  scene: T.Scene
  camera: T.PerspectiveCamera
  private beam = blur()
  private shadowMap = paper(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [r, a] of [
      [0, 1],
      [0.48, 0.96],
      [0.58, 0.81],
      [0.68, 0.37],
      [0.79, 0.154],
      [1, 0],
    ])
      g.addColorStop(r, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  private paint = new Map<number, T.MeshPhongMaterial>()
  private flat = new T.PlaneGeometry()
  private cube = new T.BoxGeometry()
  private rod = new T.CylinderGeometry(1, 1, 1, 32)
  private sphere = new T.SphereGeometry(1, 20, 12)
  constructor(scene: T.Scene, camera: T.PerspectiveCamera) {
    this.scene = scene
    this.camera = camera
    scene.background = new T.Color(0x291937)
    camera.near = 0.04
    camera.far = 60
    scene.add(new T.HemisphereLight(0xffeadf, 0x85598d, 1.08))
    const key = new T.DirectionalLight(0xffcd97, 1.04)
    key.position.set(-2, 3, 2)
    scene.add(key)
    const rim = new T.DirectionalLight(0x45dfff, 2.1)
    rim.position.set(1.5, 1, -1.4)
    scene.add(rim)
  }
  get portrait() {
    return 1 - ease(this.camera.aspect, 0.48, 1.289)
  }
  lens(eye: Pos, target: Pos, fov = 31, bank = 0) {
    const c = this.camera
    c.fov = fov * (1 + 0.56 * (1 - ease(c.aspect, 0.42, 1.44)))
    c.position.set(...eye)
    c.lookAt(...target)
    c.rotateZ(bank)
    c.updateProjectionMatrix()
  }
  place<N extends T.Object3D>(owner: T.Object3D, o: N, x: number, y: number, z: number) {
    owner.add(o)
    o.position.set(x, y, z)
    return o
  }
  pivot(g: T.Object3D, x = 0, y = 0, z = 0) {
    return this.place(g, new T.Group(), x, y, z)
  }
  mesh(g: T.Object3D, geom: T.BufferGeometry, col: Paint, x: number, y: number, z: number) {
    if (typeof col === 'number') {
      if (!this.paint.has(col))
        this.paint.set(col, new T.MeshPhongMaterial({ color: col, specular: 0x281b2d, shininess: 21 }))
      col = this.paint.get(col)!
    }
    return this.place(g, new T.Mesh(geom, col), x, y, z)
  }
  box(g: T.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, col: Paint, r = 0) {
    if (r) return this.mesh(g, new RoundedBoxGeometry(w, h, d, 2, r), col, x, y, z)
    const o = this.mesh(g, this.cube, col, x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  face(g: T.Object3D, x: number, y: number, z: number, w: number, h: number, col: Paint) {
    const o = this.mesh(g, this.flat, col, x, y, z)
    o.scale.set(w, h, 1)
    return o
  }
  drum(g: T.Object3D, x: number, y: number, z: number, r: number, d: number, col: Paint, forward = true) {
    const o = this.mesh(g, this.rod, col, x, y, z)
    o.scale.set(r, d, r)
    if (forward) o.rotation.x = Math.PI / 2
    return o
  }
  bead(g: T.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, col: Paint) {
    const o = this.mesh(g, this.sphere, col, x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  ring(g: T.Object3D, x: number, y: number, z: number, r: number, d: number, col: Paint, arc = tau) {
    return this.mesh(g, new T.TorusGeometry(r, d, 8, 48, arc), col, x, y, z)
  }
  // Repeated station pylons and other fixed fittings share a transform
  // buffer. Keep the articulated children and light sprites independent.
  pack(owner: T.Object3D) {
    const parts = new Map<T.Material, T.Mesh[]>()
    for (const node of owner.children) {
      if (!(node instanceof T.Mesh) || node.geometry !== this.cube) continue
      const m = node.material
      if (!parts.has(m)) parts.set(m, [])
      parts.get(m)!.push(node)
    }
    for (const [m, meshes] of parts) {
      if (meshes.length < 3) continue
      const row = new T.InstancedMesh(this.cube, m, meshes.length)
      meshes.forEach((mesh, i) => {
        mesh.updateMatrix()
        row.setMatrixAt(i, mesh.matrix)
        owner.remove(mesh)
      })
      owner.add(row)
    }
  }
  spark(g: T.Object3D, x: number, y: number, z: number, w: number, h: number, color: number, opacity: number) {
    const halo = this.place(
      g,
      new T.Sprite(
        new T.SpriteMaterial({
          map: this.beam,
          color,
          opacity,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        })
      ),
      x,
      y,
      z
    )
    halo.scale.set(w, h, 1)
    return halo
  }
  shadow(g: T.Object3D, x: number, y: number, z: number, w: number, h: number) {
    const shade = this.face(
      g,
      x,
      y,
      z,
      w,
      h,
      new T.MeshBasicMaterial({
        map: this.shadowMap,
        color: 0x150a19,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      })
    )
    shade.rotation.x = -Math.PI * 0.5
    return shade
  }
  lamp(x: number, y: number, z: number, color: number, intensity: number) {
    return this.place(this.scene, new T.PointLight(color, intensity, 7, 1.65), x, y, z)
  }
}

// Windows are painted on two separated planes. The fine beads drift
// against the defocused port lights when the camera travels past.
export function harbour(s: Stage, evening = false) {
  const r = rng(87)
  const map = paper(1024, 512, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 490)
    const palette = evening
      ? ['#201452', '#723769', '#ff706b', '#ffb76a', '#402655']
      : ['#0b0c2d', '#362165', '#95317c', '#3848a0', '#252056']
    palette.forEach((v, i) => sky.addColorStop(i * 0.25, v))
    c.fillStyle = sky
    c.fillRect(0, 0, 1024, 512)
    const haze = (x: number, y: number, rad: number, col: string) => {
      const g = c.createRadialGradient(x, y, 0, x, y, rad)
      g.addColorStop(0, col)
      g.addColorStop(1, col.slice(0, 7) + '00')
      c.fillStyle = g
      c.fillRect(x - rad, y - rad, 2 * rad, 2 * rad)
    }
    if (evening) {
      haze(574, 219, 160, '#ffb03d99')
      c.fillStyle = '#ffecb3'
      c.beginPath()
      c.arc(574, 219, 58, 0, tau)
      c.fill()
      c.fillStyle = '#ff9271'
      for (let i = 0; i < 8; i++) c.fillRect(515, 193 + 10 * i, 118, 1 + i * 0.7)
    }
    const lights = ['#f54081', '#8aedff', '#ffbf71', '#686eff', '#fe6c5a']
    for (let k = 0; k < 3; k++) {
      let x = 0
      while (x < 1024) {
        const y = 191 + k * 63 + (r() - 0.5) * 122 + (Math.abs(519 - x) < 110 ? 47 : 0),
          w = 11 + r() * 32
        c.fillStyle = ['#482257', '#272050', '#16122d'][k]
        c.fillRect(x, y, w, 500)
        c.fillRect(x + 4, y - 8, w * 0.46, 9)
        c.fillRect(x + 5, y - 21, 1, 23)
        const col = lights[Math.floor(r() * lights.length)]
        c.fillStyle = col
        c.fillRect(x + 4, y - 22, 3, 3)
        haze(x + 5, y - 21, 10, col + '99')
        c.fillStyle = col
        for (let i = 0; i < w - 4; i += 5)
          for (let j = y + 5; j < 498; j += 7) if (r() > 0.72) c.fillRect(x + i + 2, j, 3, 2)
        if (r() > 0.5) c.fillRect(x + 1, y + 1, w - 2, 2)
        if (r() > 0.54) {
          c.fillRect(x + 1, y, 3, 56)
          haze(x + 1, y + 21, 41, col + '68')
        }
        x += w + r() * 4
      }
    }
    for (let i = 0; i < 310; i++) {
      const x = r() * 1024,
        y = 260 + r() * 246,
        col = lights[i % lights.length]
      haze(x, y, 12 + r() * 33, col + '68')
      c.fillStyle = col + 'a2'
      c.beginPath()
      c.arc(x, y, 1 + r() * 6, 0, tau)
      c.fill()
    }
  })
  // Slightly out of focus, with chromatic pools of light on the glass.
  const sky = decal(map)
  s.face(s.scene, 0, 1, -7, 26, 13, sky)
  const rain = paper(768, 512, (c) => {
    for (let i = 0; i < 1600; i++) {
      const x = r() * 768,
        y = r() * 512,
        w = 0.38 + r() ** 4 * 1.63
      c.fillStyle = '#1f143599'
      c.beginPath()
      c.arc(x, y, w, 0, tau)
      c.fill()
      c.fillStyle = '#b8ffff99'
      c.fillRect(x - w * 0.5, y, w, w * 0.6)
      if (i % 18 === 0) c.fillRect(x, y - r() * 64, 0.6, r() * 51)
    }
  })
  const wet = s.face(s.scene, 0, 2, -3.3, 15, 10, decal(rain, true))
  wet.material.opacity = 0.58
  for (const x of [-5, -2.62, 2.62, 5]) {
    s.box(s.scene, x, 1, -3, 0.12, 12, 0.24, ink)
    s.box(s.scene, x - 0.06, 1, -2.86, 0.017, 12, 0.022, 0xbf6388)
  }
  s.box(s.scene, 0, -0.07, -3, 15, 0.14, 0.3, ink)
  return { sky, wet }
}

// The chain at the lock and the key recovered in the ring are one prop.
export function brassKey(s: Stage, prop: T.Group) {
  const brass = metal(0xffbe53)
  s.ring(prop, -0.052, 0, 0.005, 0.028, 0.005, brass)
  s.ring(prop, -0.052, 0, 0.007, 0.021, 0.0016, metal(0xffe399))
  s.box(prop, 0.031, 0, 0.005, 0.119, 0.017, 0.009, brass, 0.002)
  s.box(prop, 0.029, 0.004, 0.01, 0.111, 0.002, 0.001, light(0xffedb5))
  for (const [i, h] of [0.013, 0.024, 0.016, 0.009, 0.025].entries())
    s.box(prop, 0.082 - i * 0.01, -h * 0.5 - 0.005, 0.005, 0.0078, h, 0.009, brass)
  const chain = metal(0x9ea0ce)
  for (let j = 0; j < 20; j++) {
    const link = s.ring(prop, -0.078 - j * 0.009, 0.019 * Math.sin(j * 0.36) - 0.002, 0.007, 0.0065, 0.0011, chain)
    link.rotation.x = j % 2 ? 1.06 : -0.14
  }
}
