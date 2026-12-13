import * as T from 'three'
import { Batch, gold, ink, iron, sides } from './architecture-mesh'
import { model } from './traffic'
import { rng } from './engine'
import { roofs } from './loft-plan'
import { dist } from './port'
import type { Tide } from './tide'

// Thirty-two sheets stitched into one screen. Nora keeps the embroidered
// star in the top corner. The silent waltz is drawn at twelve frames/sec.
function waltz() {
  const page = document.createElement('canvas'),
    matte = document.createElement('canvas')
  page.width = matte.width = 512
  page.height = matte.height = 288
  let c = matte.getContext('2d')!
  const black = '#231c2e',
    mid = '#745357',
    light = '#fff9cf'
  const ellipse = (x: number, y: number, a: number, b: number, color: string) => {
    c.beginPath()
    c.ellipse(x, y, a, b, 0, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  const path = (color: string, w: number, ...points: number[]) => {
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    if (w > 0) {
      c.strokeStyle = color
      c.lineWidth = w
      c.lineCap = c.lineJoin = 'round'
      c.stroke()
    } else {
      c.closePath()
      c.fillStyle = color
      c.fill()
    }
  }
  const haze = c.createLinearGradient(0, 0, 0, 288)
  haze.addColorStop(0, '#705361')
  haze.addColorStop(0.51, '#f3c781')
  haze.addColorStop(1, '#674657')
  c.fillStyle = haze
  c.fillRect(0, 0, 512, 288)
  ellipse(253, 119, 99, 99, light)
  const r = rng(695)
  for (let i = 0; i < 100; i++) {
    const x = r() * 512,
      h = 6 + r() ** 3 * 77
    c.fillStyle = mid
    c.fillRect(x, 168 - h, 12, h)
    if (i % 3) c.fillRect(x + 4, 156 - h, 1, 16)
    c.fillStyle = light
    for (let j = 0; j < h - 14; j += 7) if (r() < 0.6) c.fillRect(x + 3, 160 - j, 5, 3)
  }
  for (const s of sides) {
    const x = 256 + 178 * s
    path(black, 6, x, 241, x, 77)
    path(black, 3, x, 109, x - s * 28, 89, x - s * 54, 97)
    ellipse(x - s * 53, 105, 6, 9, light)
    path(black, 0, x - s * 41, 101, x - s * 53, 92, x - s * 64, 101)
    path(black, 1.3, x, 86, x + s * 33, 106, x + s * 78, 119)
    for (let j = 0; j < 4; j++) ellipse(x + s * (13 + j * 18), 95 + j * 7.9, 2, 2, light)
  }
  for (let i = 0; i < 170; i++) {
    c.fillStyle = i % 4 ? '#ffc88377' : '#ffe6adbc'
    c.fillRect(r() * 512, 169 + r() * 61, 1 + r() * 28, 1 + r() * 2)
  }
  c.fillStyle = black
  c.fillRect(0, 240, 512, 52)
  for (let i = 0; i < 17; i++) path(black, 3, i * 34, 240, i * 34, 207)
  path(black, 4, 0, 209, 512, 209)

  c = page.getContext('2d')!
  const texture = new T.CanvasTexture(page)
  texture.colorSpace = T.SRGBColorSpace
  texture.generateMipmaps = false
  texture.minFilter = T.LinearFilter
  function frame(n: number) {
    const t = n / 12,
      beat = t * 3.1,
      pulse = Math.sin(beat)
    c.drawImage(matte, 0, 0)
    const boat = 512 - ((n * 1.67) % 555)
    path(mid, 0, boat, 188, boat + 45, 188, boat + 38, 195, boat + 6, 195)
    path(mid, 0, boat + 24, 185, boat + 23, 154, boat + 3, 185)
    for (let j = 0; j < 4; j++) {
      const x = ((t * 41 + j * 19) % 560) - 20,
        y = 34 + j * 9 + Math.sin(beat * 0.46 + j) * 3.1
      path(mid, 1.6, x - 6, y + pulse * 3, x, y + 2, x + 7, y + pulse * 3)
    }
    const axis = 256 + Math.sin(beat * 0.34) * 45
    // Partners transfer their weight in counterphase. The two linked hands
    // meet at a common world coordinate even during the turn.
    const facing = Math.cos(0.72 * beat)
    const clasp = axis + Math.sin(0.72 * beat) * 28
    const lift = 109 + 9 * Math.sin(beat * 0.39)
    for (const s of sides) {
      const x = axis + s * facing * 27
      const y = 150 + (s > 0 ? 7 : 0) - Math.abs(pulse) * 3
      const root = x + s * pulse * 3
      const sway = 24 * s * Math.sin(beat * 0.67)
      const foot = x + s * pulse * 14
      path(black, 10, x, y + 14, foot - s * 3, 203, foot, 235)
      path(black, 9, x, y + 12, x - s * 6, 204, x + s * 17 - s * pulse * 13, 236 - Math.max(0, -s * pulse) * 8)
      path(black, 14, root, y + 7, x, y - 24)
      ellipse(x, y - 42, 10, 14, black)
      path(black, 7, x, y - 27, x, y - 36)
      if (s > 0) {
        ellipse(x + 8, y - 48, 8, 7, black)
        path(
          black,
          0,
          root - 8,
          y,
          root + 9,
          y,
          root + 36 + sway,
          y + 51,
          root - 0.4 * sway,
          y + 62,
          root - 36 + 0.56 * sway,
          y + 51
        )
      } else {
        path(black, 0, x - 12, y - 27, x + 13, y - 25, root + 9, y + 29, root - 12, y + 36)
        path(black, 0, x - 12, y - 47, x - 9, y - 61, x + 8, y - 61, x + 11, y - 47)
        path(black, 3, x - 16, y - 46, x + 15, y - 47)
      }
      path(black, 6, x, y - 21, x + s * 17, y - 5, clasp, lift)
      path(black, 6, x, y - 18, x - s * 14, y - 11, axis - s * 15, 148)
    }
    // Projector grain, weave and perforation shadow.
    const dust = rng(214 + n)
    c.globalAlpha = 0.122
    for (let i = 0; i < 56; i++) {
      c.fillStyle = i % 2 ? light : black
      c.fillRect(dust() * 512, dust() * 288, 2 + dust() * 4, 1)
    }
    if (dust() > 0.71) c.fillRect(dust() * 512, 0, 1.23, 288)
    c.globalAlpha = 0.24
    for (let i = 1; i < 8; i++) path(mid, 1.38, i * 64, 0, i * 64, 288)
    for (let i = 1; i < 4; i++) path(mid, 1.28, 0, i * 72, 512, i * 72)
    c.globalAlpha = 1
    const star = []
    for (let j = 0; j < 10; j++) {
      const r = j % 2 ? 6 : 14
      star.push(478 + Math.sin(j * 0.6283) * r, 24 - Math.cos(j * 0.6283) * r)
    }
    path('#ffca48', 0, ...star)
    c.lineWidth = 7
    c.strokeStyle = '#ffdeaa'
    c.strokeRect(0, 0, 512, 288)
    texture.needsUpdate = true
  }
  return { texture, frame }
}

export function projection(scene: T.Scene, reduced: boolean) {
  const roof = roofs[3]
  let canvas: ReturnType<typeof waltz> | undefined
  let panel: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined
  const cables = new Batch(),
    group = new T.Group()
  group.position.set(roof.x, roof.y, roof.z - roof.b - 0.264)
  scene.add(group)
  for (const s of sides) {
    cables.beam([s * 3.16, -0.6, 0], [s * 3.16, 4.586, 0], 0.077, iron)
    cables.beam([s * 3.16, 4.51, 0], [s * 2.452, 3.98, 0], 0.033, gold)
    cables.beam([s * 3.16, 0.52, 0], [s * 2.452, 1.28, 0], 0.043, ink)
  }
  cables.box(0, 1.221, 0, 4.99, 0.062, 0.083, ink)
  cables.box(0, 4.048, 0, 4.99, 0.062, 0.083, ink)
  group.add(model(cables))
  let previous = -1
  const time = { value: 0 }
  return {
    update(g: Tide) {
      group.visible = g.p.loft.quests === 15 && dist(roof, g.p) < 74
      if (!group.visible) return
      if (!panel) {
        canvas = waltz()
        const m = new T.MeshBasicMaterial({ map: canvas.texture, side: T.DoubleSide })
        m.onBeforeCompile = (shader) => {
          shader.uniforms.reel = time
          shader.vertexShader =
            'uniform float reel;\n' +
            shader.vertexShader.replace(
              '#include <project_vertex>',
              `
          transformed.z+=.13*sin(uv.y*3.14159)*(.5+.5*cos(reel*2.+uv.x*9.));
          #include <project_vertex>
        `
            )
        }
        panel = new T.Mesh(new T.PlaneGeometry(4.96, 2.795, 18, 8), m)
        panel.position.y = 2.65
        group.add(panel)
      }
      time.value = reduced ? 0 : g.p.clock
      const frame = Math.floor(time.value * 12)
      if (frame !== previous) {
        canvas!.frame(frame)
        previous = frame
      }
    },
    dispose() {
      canvas?.texture.dispose()
    },
  }
}
