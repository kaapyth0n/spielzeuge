import { CanvasTexture, SRGBColorSpace } from 'three'

// Inside the sealed glass, a salt print and a chipped ferry token. Ink,
// cracks and sweat ridges are baked once; the shutter reveals the plate.
export function imprint() {
  const panel = document.createElement('canvas')
  panel.width = 512
  panel.height = 256
  const g = panel.getContext('2d')!
  const gold = '#ffc55b',
    pale = '#fff2b3',
    green = '#133640'
  g.fillStyle = '#160f22'
  g.fillRect(0, 0, 512, 256)
  for (const x of [0, 256]) {
    const shine = g.createLinearGradient(x, 0, x + 240, 242)
    shine.addColorStop(0, '#241736')
    shine.addColorStop(0.31, green)
    shine.addColorStop(0.34, '#31535a')
    shine.addColorStop(0.51, '#183943')
    shine.addColorStop(0.86, '#131d31')
    shine.addColorStop(1, '#482b31')
    g.fillStyle = shine
    g.fillRect(x + 6, 5, 244, 246)
    g.lineWidth = 3
    g.strokeStyle = '#e29130'
    g.strokeRect(x + 7, 5, 241, 245)
    for (const a of [23, 231])
      for (const b of [20, 236]) {
        g.fillStyle = '#97542a'
        g.fillRect(x + a - 4, b - 4, 9, 9)
        g.fillStyle = '#ffcf91'
        g.fillRect(x + a - 3, b - 3, 5, 4)
      }
  }
  g.save()
  g.translate(128, 136)
  g.rotate(-0.16)
  g.fillStyle = pale
  g.shadowColor = '#ff8313'
  g.shadowBlur = 14
  function spot(x: number, y: number, w: number, h: number, angle = 0) {
    g.beginPath()
    g.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
    g.fill()
  }
  // The missing parts of the print are deliberate: the hand pressed
  // harder along the outside edge and the pads of the fingers.
  for (const [x, y, a, l] of [
    [-42, -24, -0.25, 56],
    [-16, -30, -0.1, 83],
    [13, -31, 0.05, 94],
    [39, -27, 0.22, 78],
  ]) {
    g.save()
    g.translate(x, y)
    g.rotate(a)
    spot(0, -l + 13, 10.7, 14.5)
    spot(0.5, -l * 0.55, 9.1, l * 0.145)
    spot(0, -l * 0.215, 9.5, l * 0.143)
    g.restore()
  }
  spot(78, -3, 11.8, 17, 0.74)
  spot(58, 16, 10.8, 11, 0.8)
  const palm = new Path2D('M-54 -17 Q-28 -29 18 -25 L43 -21 C46 3 33 32 12 63 Q-7 79 -27 63 Q-49 57 -54 -17Z')
  g.fillStyle = gold
  g.fill(palm)
  spot(30, 46, 16.7, 37.5, 0.51)
  spot(-11, 77, 26, 10, 0.06)
  g.shadowBlur = 0
  g.strokeStyle = '#7d381c'
  g.lineWidth = 2.4
  g.stroke(new Path2D('M-49 -7 Q-11 -7 23 14 M-31 16 Q8 -7 34 -3 M-8 66 Q2 24 31 12'))
  g.restore()
  g.save()
  g.translate(384, 78)
  g.rotate(-0.38)
  g.shadowColor = '#f89c45'
  g.shadowBlur = 11
  g.fillStyle = pale
  g.fill(new Path2D('M18 -48 A53 53 0 1 0 37 37 C-11 38 -34 -21 18 -48Z'))
  g.restore()
  g.fillStyle = gold
  g.fill(new Path2D('M405 45 L410 65 L427 70 L410 74 L405 92 L400 74 L383 70 L400 65Z'))
  g.strokeStyle = pale
  g.lineWidth = 14
  g.lineJoin = 'round'
  g.stroke(
    new Path2D(
      'M306 222 V158 L348 222 V158 M368 158 H400 M384 158 V222 M368 222 H400 M422 151 V229 M462 154 L422 191 L463 227'
    )
  )
  g.strokeStyle = '#ffa336'
  g.lineWidth = 2
  g.stroke(new Path2D('M482 22L447 93 L468 127 L453 170 M447 93L454 57 L407 12'))
  // Fixed grain, so the same clues survive a reload.
  let s = 19
  const rand = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
  g.fillStyle = 'rgba(57,18,16,.47)'
  for (let i = 0; i < 5300; i++) g.fillRect(rand() * 512, rand() * 256, rand() * 3.2, 1.45)
  const tex = new CanvasTexture(panel)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
