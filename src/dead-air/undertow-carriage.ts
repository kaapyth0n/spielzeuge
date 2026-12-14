import * as T from 'three'
import { grates } from './undertow'
import { track, type Waves } from './undertow-motion'

// The shutter pattern repeats in the wet ground. This is the upper deck of
// an old underground coach, not a landmark floating above the road. Only the
// condensation catches it for a moment, with one adult hand against the glass.
function glass() {
  const board = document.createElement('canvas')
  board.width = 1536
  board.height = 256
  const g = board.getContext('2d')!
  const ink = '#231535',
    lamp = '#fff3c9',
    hot = '#ffa337',
    iron = '#773d41'
  const rect = (x: number, y: number, w: number, h: number, c: string | CanvasGradient, r = 0) => {
    g.fillStyle = c
    if (!r) g.fillRect(x, y, w, h)
    else {
      g.beginPath()
      g.roundRect(x, y, w, h, r)
      g.fill()
    }
  }
  const stroke = (x: number, y: number, x2: number, y2: number, w: number, c: string) => {
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x2, y2)
    g.stroke()
  }
  const oval = (x: number, y: number, w: number, h: number, t: number, c: string) => {
    g.beginPath()
    g.fillStyle = c
    g.ellipse(x, y, w, h, t, 0, Math.PI * 2)
    g.fill()
  }
  const walls = g.createLinearGradient(0, 0, 0, 256)
  walls.addColorStop(0, '#2d1538')
  walls.addColorStop(0.22, '#774036')
  walls.addColorStop(0.44, '#341d39')
  walls.addColorStop(0.8, '#422338')
  walls.addColorStop(1, '#130d27')
  rect(0, 0, 1536, 256, walls)
  rect(0, 8, 1536, 3, hot)
  rect(0, 19, 1536, 1, lamp)
  rect(0, 28, 1536, 8, ink)
  rect(0, 38, 1536, 2, hot)
  rect(0, 158, 1536, 4, iron)
  rect(0, 168, 1536, 9, hot)
  rect(0, 181, 1536, 2, lamp)
  for (let x = 0; x < 1536; x += 12) {
    rect(x, 11, 6, 6, ink)
    rect(x, 23, 4, 2, hot)
  }
  const sunrise = g.createLinearGradient(0, 44, 0, 158)
  sunrise.addColorStop(0, '#e4651e')
  sunrise.addColorStop(0.38, '#ffb32a')
  sunrise.addColorStop(0.68, '#fff6b8')
  sunrise.addColorStop(1, '#e97c1c')
  function pane(x: number, w: number, h: number, occupant = false) {
    rect(x, 43, w, h, hot, 9)
    rect(x + 1.5, 44, w - 3, h - 2, ink, 8)
    rect(x + 6, 47, w - 12, h - 8, sunrise, 6)
    g.save()
    g.beginPath()
    g.roundRect(x + 6, 47, w - 12, h - 8, 6)
    g.clip()
    for (let px = x + 17; px < x + w - 9; px += 42) {
      rect(px, 47, 3, 16, iron)
      g.strokeStyle = iron
      g.lineWidth = 2.2
      g.beginPath()
      g.arc(px + 1, 69, 6.6, 0, Math.PI * 2)
      g.stroke()
    }
    rect(x + 9, 48, w * 0.35, 2, lamp)
    rect(x + w - 13, 43, 3, h, iron)
    if (occupant) {
      const b = x + w * 0.43
      oval(b, 96, 14, 18, 0.26, ink)
      oval(b - 3, 90, 16, 15, 0.29, ink)
      oval(b - 7, 135, 32, 28, 0.26, ink)
      oval(b + 6, 128, 19, 18, 0.2, ink)
      rect(b - 5, 106, 11, 27, ink)
      stroke(b + 8, 137, b + 34, 137, 16, ink)
      stroke(b + 34, 136, b + 43, 95, 11, ink)
      oval(b + 45, 92, 7, 9, 0.2, ink)
      for (let i = 0; i < 5; i++) {
        const dx = (i - 2) * 3
        stroke(b + 45 + dx, 92, b + 47 + dx * 1.54, 76 + Math.abs(i - 2) * 2.65, 2.4, ink)
      }
      stroke(b + 14, 111, b + 24, 105, 4, ink)
    }
    g.restore()
  }
  for (let x = 0; x < 1280; x += 640) {
    pane(x + 11, 137, 105, x === 640)
    pane(x + 158, 139, 105)
    rect(x + 314, 30, 162, 225, hot, 7)
    rect(x + 316, 32, 158, 220, ink, 7)
    for (const n of [x + 318, x + 396]) {
      rect(n, 33, 76, 216, walls, 4)
      pane(n + 6, 64, 91)
      rect(n + 1, 165, 75, 10, hot)
    }
    rect(x + 395, 40, 2, 170, hot)
    pane(x + 489, 137, 105, x === 0)
    rect(x + 319, 13, 51, 10, hot)
    rect(x + 321, 14, 13, 8, lamp)
    for (let a = 0; a < 8; a++) rect(x + 433 + a * 5, 10, 3, 15, ink)
  }
  rect(1280, 0, 256, 256, ink, 17)
  rect(1311, 13, 194, 16, hot, 3)
  for (let i = 0; i < 2; i++) {
    const x = 1289 + i * 116
    pane(x, 122, 98)
    stroke(x + 17, 137, x + 79, 65, 4, ink)
    rect(x, 158, 122, 28, hot)
    oval(x + 61, 172, 26, 17, 0, lamp)
  }
  rect(1280, 196, 256, 3, hot)
  const tex = new T.CanvasTexture(board)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

export function carriage(scene: T.Scene, uniforms: Waves) {
  const windows = glass()
  const p: number[] = [],
    u: number[] = [],
    faces: number[] = []
  const profile = [
    [-1.16, -0.6, 256],
    [-1.16, 1.71, 38],
    [-1.13, 1.88, 21],
    [-0.94, 2.05, 4],
    [0, 2.1, 0],
    [0.94, 2.05, 4],
    [1.13, 1.88, 21],
    [1.16, 1.71, 38],
    [1.16, -0.6, 256],
  ]
  for (const [z, y, v] of profile) {
    const n = p.length / 3,
      nose = Math.max(0, y - 0.2) * 0.23
    p.push(nose, y, z, 12.8 - nose * 0.27, y, z)
    u.push(0, 1 - v / 256, 1280 / 1536, 1 - v / 256)
    if (n) faces.push(n - 2, n, n - 1, n - 1, n, n + 1)
  }
  for (const x of [0, 12.8]) {
    const n = p.length / 3
    for (const [z, y] of profile) {
      p.push(x + Math.max(0, y - 0.2) * (x === 0 ? 0.23 : -0.23 * 0.27), y, z)
      u.push((1408 + z * 109) / 1536, (y + 0.6) / 2.7)
    }
    for (let i = 2; i < profile.length; i++)
      if (x === 0) faces.push(n, n + i, n + i - 1)
      else faces.push(n, n + i - 1, n + i)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(u, 2))
  geo.setIndex(faces)
  const veil = { value: 0 }
  const ghost = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { clock: uniforms.clock, windows: { value: windows }, veil },
      vertexShader: `
    varying vec2 cell;
    varying vec3 local;
    varying vec3 world;
    void main(){
      cell=uv; local=position;
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
      fragmentShader: `
   uniform sampler2D windows;
   uniform float clock,veil;
   varying vec2 cell;
   varying vec3 local;
   varying vec3 world;
   void main(){
     float d=distance(cameraPosition,world);
     float phase=clock*6.28;
     float rain=sin(world.x*3.+phase+sin(world.y*13.-phase))+sin(phase-world.y*8.+1.47*world.x);
     float warp=(.22+smoothstep(1.35,1.96,local.y)+1.-smoothstep(.0,.85,local.y));
     vec2 q=vec2(.002*rain*warp,0.);
     vec4 pane=texture2D(windows,cell+q);
     float glint=smoothstep(.57,.98,pane.r);
     float bars=sin(world.y*133.-phase*4.);
     float curtain=sin(local.x*1.7+2.*sin(phase+local.x*.37)+2.4*rain*.2)+rain*.63;
     float alpha=veil*smoothstep(1.63,4.2,d)*(1.-smoothstep(12.1,12.8,local.x));
     alpha*=smoothstep(-.4,.53,world.y)*(1.-smoothstep(1.74,2.37,local.y));
     alpha*=.84+.16*bars;
     float beam=(.34+glint*.69)*(.88+.08*curtain);
     vec3 tint=mix(vec3(.12,.059,.17),pane.rgb,.82)+vec3(1.,.276,.03)*.12;
     gl_FragColor=vec4(tint,alpha*beam);
   }`,
      transparent: true,
      depthWrite: false,
    })
  )
  ghost.scale.y = 1.18
  ghost.renderOrder = -3
  scene.add(ghost)
  return {
    update(elapsed: number, route: number, origin: number, reply: boolean) {
      const t = elapsed
      const direction = Math.sign(route - origin)
      veil.value =
        T.MathUtils.smoothstep(t, 0.12, 0.58) * (1 - T.MathUtils.smoothstep(t, reply ? 1 : 1.55, reply ? 1.41 : 2.22))
      ghost.visible = veil.value > 0.001
      if (!ghost.visible) return
      ghost.rotation.y = direction < 0 ? Math.PI : 0
      const launch = reply ? track(origin).x : 0
      const pace = reply ? Math.max(14, Math.abs(route - origin) / 1.44) : 14.9
      ghost.position.set(launch + direction * (7.86 - t * pace), -1.09 + 1.09 * veil.value, grates[1].z)
    },
    hide() {
      ghost.visible = false
    },
    dispose() {
      windows.dispose()
    },
  }
}
