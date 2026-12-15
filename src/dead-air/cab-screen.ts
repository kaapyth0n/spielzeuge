import * as T from 'three'

// The neighbour's seaside memory, hand drawn at 12 fps. Forty-two palms in
// three rows or one shared kite. Only the small projector surface updates.
export function printScreen(stage: T.Group) {
  const sheet = document.createElement('canvas')
  sheet.width = 448
  sheet.height = 280
  const c = sheet.getContext('2d')!
  const reel = new T.CanvasTexture(sheet)
  reel.colorSpace = T.SRGBColorSpace
  reel.minFilter = T.LinearFilter
  reel.generateMipmaps = false
  const screen = new T.Mesh(new T.PlaneGeometry(1.26, 0.79), new T.MeshBasicMaterial({ map: reel }))
  screen.position.set(0.468, 1.634, -0.21)
  stage.add(screen)
  const sky = c.createLinearGradient(0, 0, 0, 280)
  sky.addColorStop(0, '#2a1858')
  sky.addColorStop(0.27, '#a33079')
  sky.addColorStop(0.66, '#ff7745')
  sky.addColorStop(1, '#ffca68')
  const { sin, cos } = Math
  function box(tone: string, x: number, y: number, w: number, h: number) {
    c.fillStyle = tone
    c.fillRect(x, y, w, h)
  }
  function line(tone: string, size: number, x: number, y: number, u: number, v: number) {
    c.strokeStyle = tone
    c.lineWidth = size
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  }
  // Rita recognises herself running along the quay in the original reel.
  // Draw the raised hand first so the line can stay taut as she runs.
  function runner(t: number) {
    const x = 107 + 39 * sin(0.91 * t)
    const step = sin(t * 8)
    const y = 206 - 5 * step ** 2
    const shadow = '#18152f'
    c.save()
    c.lineCap = 'round'
    for (const s of [-1, 1]) {
      const leg = step * s
      line(shadow, 8, x, y, x + 12 * leg + 3, y + 14)
      line(shadow, 6, x + 12 * leg + 3, y + 14, x + 21 * leg - 4, 240 + Math.min(0, leg) * 16)
    }
    line('#ffb857', 16, x, y, x + 6, y - 22)
    line(shadow, 12, x - 2, y, x + 4, y - 22)
    line(shadow, 17, x + 7, y - 36, x + 9, y - 36)
    line(shadow, 9, x, y - 39, x - 12, y - 34 + step * 4)
    line(shadow, 5, x + 6, y - 21, x + 24, y - 34)
    line('#fff6aa', 3, x + 12, y - 23, x + 24, y - 33)
    line(shadow, 5, x + 6, y - 21, x - 15, y - 14 + 11 * step)
    line('#ec3152', 5, x + 10, y - 26, x - 11, y - 25)
    line('#ec3152', 5, x - 11, y - 25, x - 26, y - 24 + 3 * sin(t * 11))
    c.restore()
    return [x + 24, y - 34]
  }
  function pennant(t: number, full: boolean, age: number) {
    const gust = full ? Math.exp(-(((age - 2.15) / 0.58) ** 2)) : 0
    const x = 246 + 76 * sin(0.79 * t) + 66 * gust,
      y = 96 + 24 * cos(1.48 * t) - 198 * gust
    const [u, v] = full ? [70, 307] : runner(t)
    c.lineWidth = full ? 3 : 2
    c.strokeStyle = '#ffede0'
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo((x + u) * 0.5 + 31, (y + v) * 0.5 + 36, u, v)
    c.stroke()
    c.save()
    c.translate(x, y)
    c.rotate(0.26 + 0.28 * cos(0.88 * t))
    const k = full ? 1.48 : 0.63
    c.scale(k, k)
    for (const s of [-1, 1]) {
      c.fillStyle = s < 0 ? '#fff3aa' : '#64fcff'
      c.beginPath()
      c.moveTo(0, -40)
      c.lineTo(43 * s, -4)
      c.lineTo(0, 62)
      c.fill()
      c.fillStyle = s < 0 ? '#fc4c50' : '#b92d61'
      c.beginPath()
      c.moveTo(0, -4)
      c.lineTo(s * 37, -4)
      c.lineTo(0, 53)
      c.fill()
    }
    line('#fdfad9', 2, 0, -40, 0, 62)
    let prev = 0
    for (let i = 1; i < 20; i++) {
      const dx = sin(2.71 * t - i * 0.54) * i
      line('#edfaff', 1.4, prev, 55 + i * 7, dx, 62 + i * 7)
      if (i % 3 === 0) {
        line('#ffd996', 5, dx - 6, 58 + i * 7, dx + 6, 66 + i * 7)
        line('#33f7ff', 3, dx - 6, 66 + i * 7, dx + 6, 58 + i * 7)
      }
      prev = dx
    }
    c.restore()
  }
  function chorus(t: number) {
    for (let i = 0; i < 42; i++) {
      const row = Math.floor(i / 14)
      const skin = ['#ffc384', '#f18169', '#572849'][row]
      const x = 16 + (i % 14) * 32
      const y = 78 + row * 77 + 19 * cos(3.7 * i) + 7 * sin(i * 71 + 2 * t)
      c.save()
      c.translate(x, y)
      c.rotate(0.21 * cos(68 * i + t * 1.79))
      line(skin, 11, -1, 105, 0, 0)
      line(skin, 18, 0, 0, 0, 13)
      c.lineCap = 'round'
      for (let j = -2; j < 2; j++) line(skin, 3.7, 5 * j + 2, 1, 7 * j + 3, -19 + 2.7 * Math.abs(j))
      line(skin, 5, 6, 8, 16, -2)
      line('#ffc870', 1.8, -6, 21, 5, 20)
      c.restore()
    }
  }
  let changed = -10,
    last = -1,
    previous = -1
  function update(choice: number, time: number) {
    const stamp = Math.floor(time * 12)
    if (last === stamp && previous === choice) return
    if (previous !== choice && previous >= 0) changed = time
    last = stamp
    previous = choice
    const t = stamp / 12
    c.fillStyle = sky
    c.fillRect(0, 0, 448, 280)
    c.fillStyle = '#ffe498'
    c.beginPath()
    c.arc(240, 163, 115, 0, Math.PI * 2)
    c.fill()
    for (let y = 110; y < 266; y += 9) {
      const x = Math.sqrt(Math.max(0, 115 * 115 - (y - 163) ** 2))
      box('#fb6855', 240 - x, y, x * 2, (y - 84) / 33)
    }
    for (let i = 0; i < 63; i++) {
      const x = ((47 * i + 6 * t) % 490) - 21,
        h = 24 + 35 * Math.sin(7.5 * i) ** 2
      box('#6e2452', x, 210 - h, 16, h)
      box('#ffb848', x + 2, 223 - h, 6, 3)
    }
    box('#382760', 0, 210, 448, 70)
    for (let i = 0; i < 140; i++)
      box(
        i % 3 ? '#9e4475' : '#ffb05f',
        ((i * 13.5 + 13 * t) % 497) - 49,
        209 + ((i * 41) % 72),
        4 + 46 * cos(i * 18) ** 4,
        2
      )
    if (choice === 1) chorus(t)
    else pennant(t, choice === 2, t - changed)
    for (let y = 0; y < 280; y += 5) box('#190e3833', 0, y, 448, 1.5)
    for (const x of [0, 432]) {
      box('#211839', x, 0, 16, 280)
      for (let y = -20; y < 280; y += 23) box('#ffc49d', x + 4, y + ((stamp * 6) % 23), 8, 12)
    }
    reel.needsUpdate = true
  }
  return { update, dispose: () => reel.dispose() }
}
