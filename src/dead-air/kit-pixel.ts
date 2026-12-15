import type { Tide } from './tide'

// A compact top-down view for machines without WebGL. Paint the fixed
// silhouette once. The lamps, sockets and cargo are live in world space.
const runner = [
  '.......kkkk.......',
  '......ksllsk......',
  '......ksllsk......',
  '.....krrrrrrk.....',
  '....krwwwwwwrk....',
  '....krcttttcrk....',
  '...kgktbbbctkgk...',
  '..kkkklttttlkkkk..',
  '.ksrskkkkkkkksrsk.',
  '.kkkkrkcccckrkkkk.',
  '...krktcccctkrk...',
  '...krktbbbbtkrk...',
  '...krktbbbbtkrk...',
  '..ksrrkttttkrrsk..',
  '..klrrrkkkkrrrlk..',
  '..kkhrrrggrrrhkk..',
  '...khhggwwgghhk...',
  '...klhrhgghrhlk...',
  '...kskhrrrrhksk...',
  '...kskrhhhhrksk...',
  '...klkkkkkkkklk...',
  '...ksksllllsksk...',
  '...krlkkkkkklrk...',
  '...krlkkkkkklrk...',
  '...kclkkkkkklck...',
  '...krlkkkkkklrk...',
  '...krhkkkkkkhrk...',
  '...klrhhhhhhrlk...',
  '...kckkkkkkkkck...',
  '....kksllllskk....',
  '......ksllsk......',
  '......ksllsk......',
  '.......kkkk.......',
]
const colors: Record<string, string> = {
  k: '#100c24',
  l: '#343251',
  s: '#797295',
  w: '#fffdea',
  t: '#2a668d',
  c: '#6bfff6',
  b: '#123252',
  r: '#ff3a5c',
  h: '#a21950',
  g: '#ffbd53',
}
let body: HTMLCanvasElement | undefined
function sprite() {
  if (body) return body
  const canvas = document.createElement('canvas')
  canvas.width = 18
  canvas.height = runner.length
  const pen = canvas.getContext('2d')!
  runner.forEach((line, y) => {
    for (let x = 0; x < line.length; x++) {
      if (line[x] === '.') continue
      pen.fillStyle = colors[line[x]]
      pen.fillRect(x, y, 1, 1)
    }
  })
  return (body = canvas)
}

const parcel = ['#69ffe5', '#ffbd53', '#ff6ead']
export function ridePixel(c: CanvasRenderingContext2D, g: Tide, scale: number) {
  const k = g.kit,
    p = g.p
  const unit = Math.max(1.16 / scale, 0.123)
  const draw = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  c.save()
  c.translate(p.x, p.z)
  c.rotate(Math.PI - p.yaw)
  c.scale(unit, unit)
  c.imageSmoothingEnabled = false
  // A white chevron points along the forks under free camera rotation.
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) draw(d * i - 2, -25 + i, 4, 4, colors.k)
  draw(-1, -24, 2, 2, colors.w)
  for (const d of [-1, 1]) {
    for (let i = 1; i < 4; i++) draw(d * i - 1, -24 + i, 2, 2, colors.w)
    if (g.speed > 1) draw(d * 5 - 1, 12, 2, Math.min(7, g.speed * 0.37), g.sprint ? '#fff4b9' : '#71ffee99')
  }
  c.drawImage(sprite(), -9, -16)
  draw(-3, 11, 6, 2, g.braking || g.speed < 1 ? '#ffbcc1' : '#ff1958')
  if (k.motion) {
    draw(-10, 4, 6, 7, colors.k)
    if (k.motion === 1) {
      draw(-9, 5, 4, 5, colors.g)
      draw(-8, 6, 2, 3, k.launch || k.drift ? colors.w : colors.h)
    } else {
      draw(-9, 6, 4, 3, colors.g)
      draw(-8, 5, 1, 5, colors.w)
    }
  }
  if (k.pulse) {
    draw(4, 4, 6, 7, colors.k)
    if (k.pulse === 1) {
      draw(5, 5, 4, 3, colors.c)
      draw(6, 7, 2, 3, k.mirror ? colors.w : colors.t)
    } else {
      for (const x of [5, 8]) draw(x, 2, 1, 5, colors.c)
      draw(5, 8, 4, 2, k.lure ? colors.w : colors.c)
    }
  }
  if (k.buffer)
    for (let i = 0; i < 3; i++) {
      draw(i * 2 - 3, 9, 2, 2, k.charge > i ? colors.w : k.buffer === 2 ? '#ad8bf8' : '#ff6ead')
      draw(i * 2 - 3, 9, 1, 2, colors.k)
    }
  if (p.job >= 0) for (let i = 0; i < 3 - p.moves; i++) draw(-3, 7 - 2 * i, 6, 1, parcel[p.job])
  c.restore()
}
