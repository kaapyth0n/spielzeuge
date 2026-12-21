import { gate, line, seconds, quiet, drop } from './edit.mjs'

const blue = '#8afff6'
const amber = '#ffd696'
const mono = '"IBM Plex Mono"'
const sans = '"Manrope Variable"'
const out = (n) => 1 - (1 - gate(n)) ** 3
const fade = (now, start, end, ramp = 0.1) => gate((now - start) / ramp) * gate((end - now) / ramp)

function subtitles(script) {
  // Divide at spoken pauses. Keep the text attached to the shipped line.
  const part = (id, first, last) => script[id].ru.split(' ').slice(first, last).join(' ')
  return [
    [line.window - 0.09, 2.77, script.window.ru, 'ВЕРА  /  СЕСТРА НИКИ', amber],
    [line.morning - 0.04, 6.36, part('morning', 0, 5)],
    [6.36, 8.2, part('morning', 5, 7)],
    [8.22, 9.64, part('morning', 7, 11)],
    [9.64, 11.31, part('morning', 11)],
    [line.tide - 0.08, 13.27, part('tide', 0, 3)],
    [13.27, 15.46, part('tide', 3, 8).replace('цехе', 'цеху')],
    [15.46, 17.64, part('tide', 8).replace('сорок два', 'сорок\u00a0два')],
    [line['in-drive'] - 0.06, 18.64, part('in-drive', 0, 1)],
    [18.64, 20.64, part('in-drive', 1)],
    [line['after-fly'] - 0.1, quiet / 60 + 2.88, script['after-fly'].ru],
  ]
}

async function signature() {
  const logo = new Image()
  logo.src = '/dead-air/art/logo.svg'
  await logo.decode()
  // Resolve the vector artwork at print size before adding the light pass.
  const plate = document.createElement('canvas')
  plate.width = 1920
  plate.height = 726
  const glint = plate.getContext('2d')
  return (pos) => {
    const w = plate.width,
      h = plate.height
    glint.clearRect(0, 0, w, h)
    glint.drawImage(logo, 0, 0, w, h)
    if (pos < 1) {
      glint.save()
      glint.globalCompositeOperation = 'source-atop'
      const x = (pos * 1.72 - 0.43) * w
      const ray = glint.createLinearGradient(x, 0, x + 0.21 * w, 0.12 * w)
      for (const [a, b] of [
        [0, 0],
        [0.45, 0.16],
        [0.52, 0.62],
        [0.648, 0.15],
        [1, 0],
      ])
        ray.addColorStop(a, 'rgba(215,253,255,' + b + ')')
      glint.fillStyle = ray
      glint.fillRect(0, 0, w, h)
      glint.restore()
    }
    return plate
  }
}

export async function finish(cut, w, h, script) {
  const film = document.createElement('canvas')
  film.width = w
  film.height = h
  const c = film.getContext('2d', { alpha: false })
  c.imageSmoothingQuality = 'high'
  const { id } = cut
  const tall = h > w
  const width = tall ? 1080 : 1920,
    height = tall ? 1920 : 1080
  c.scale(w / width, h / height)
  const center = width / 2
  const captions = subtitles(script)
  const logo = id === 'signoff' ? await signature() : null
  function tint(ink, amount) {
    if (amount <= 0) return
    c.save()
    c.globalAlpha *= amount
    c.fillStyle = ink
    c.fillRect(0, 0, width, height)
    c.restore()
  }

  function type(text, x, y, size, ink, spacing = 0, font = sans, weight = 760) {
    c.font = weight + ' ' + size + 'px ' + font
    c.letterSpacing = spacing + 'px'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = ink
    c.fillText(text, x, y)
    return c.measureText(text).width
  }

  // Break long portrait lines at a space, keeping both lines balanced.
  function subtitle(copy, t) {
    if (!copy) return
    const [start, end, text, speaker, color] = copy
    const size = tall ? 57 : 53
    const y = tall ? height * 0.807 : id === 'window' ? height * 0.929 : height * 0.897
    c.save()
    c.font = '760 ' + size + 'px ' + sans
    c.letterSpacing = '0px'
    const limit = width * 0.865
    let rows = [text]
    const measure = (s) => c.measureText(s).width
    if (measure(text) > limit) {
      const words = text.split(' ')
      let best = Infinity
      for (let i = 1; i < words.length; i++) {
        const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
        const cost = Math.max(...pair.map(measure)) + (pair[0].split(' ').at(-1).length < 3 ? 55 : 0)
        if (cost < best) {
          best = cost
          rows = pair
        }
      }
    }
    if (rows.some((row) => measure(row) > limit)) throw Error('Caption exceeds title safe area: ' + text)
    const alpha = fade(t, start, end, 0.061)
    c.globalAlpha = alpha
    const first = y - (rows.length - 1) * size * 1.25
    c.shadowColor = '#030110'
    c.shadowBlur = (15 * w) / width
    c.shadowOffsetY = (3 * w) / width
    if (speaker) type(speaker, center, first - 64, tall ? 32 : 27, color, 3.8, mono, 600)
    rows.forEach((s, i) => type(s, center, first + i * size * 1.25, size, '#fffdfa'))
    c.restore()
  }

  function slug(year, place, p) {
    if (!p) return
    c.save()
    const x = tall ? 68 : 104,
      y = tall ? 187 : 102
    const size = tall ? 45 : 33
    c.globalAlpha = p
    c.translate(x - 16 * (1 - out(p)), y)
    c.shadowBlur = (16 * w) / width
    c.shadowColor = '#07021e'
    c.shadowOffsetY = (3 * w) / width
    c.font = '600 ' + size + 'px ' + mono
    c.letterSpacing = '2px'
    const length = c.measureText(year).width
    type(year, length / 2, 1, size, blue, 2, mono, 600)
    type('/', length + size * 0.87, -1, size, amber, 0, mono, 600)
    const sub = tall ? 34 : 27
    c.font = '600 ' + sub + 'px ' + mono
    c.letterSpacing = '3.7px'
    type(place, length + size * 1.62 + c.measureText(place).width / 2, 0, sub, '#fffaf3', 3.7, mono, 600)
    c.restore()
  }
  function signoff(dt) {
    tint('#0a0624', 0.41)
    const b = out(dt * 3.4)
    const size = (tall ? 992 : 1260) * (1.14 - b * 0.14 - 0.016 * dt)
    const y = height * (tall ? 0.368 : 0.385)
    c.save()
    c.globalAlpha = gate(dt * 10)
    c.shadowColor = '#160731'
    c.shadowBlur = (30 * w) / width
    c.shadowOffsetY = (13 * w) / width
    c.drawImage(logo(gate((dt - 0.22) * 1.17)), center - size / 2, y - size * 0.19, size, (size * 242) / 640)
    c.shadowBlur = (10 * w) / width
    c.shadowOffsetY = (4 * w) / width
    c.globalAlpha = out((dt - 0.21) * 3.2)
    type(
      '1–3 ИГРОКА     /     В БРАУЗЕРЕ     /     16+',
      center,
      height * (tall ? 0.531 : 0.65) + 12 * (1 - c.globalAlpha),
      tall ? 31 : 34,
      blue,
      tall ? 1.5 : 3.3,
      mono,
      600
    )
    c.globalAlpha = out((dt - 0.39) * 3)
    const label = 'spielzeuge.kapitonov.su/dead-air/'
    type(label, center, height * (tall ? 0.77 : 0.865), tall ? 41 : 39, '#fffaf3', 0.57, mono, 600)
    c.restore()
  }

  return (source, frame, p, t) => {
    const dt = frame / 60
    let zoom = 1,
      x = 0.5,
      y = 0.5
    if (id === 'glass') {
      zoom = 1 + 0.046 * gate(t / 3)
      y = 0.39
    }
    if (id === 'bay') {
      zoom = 1 + 0.088 * p
      y = 0.61
    }
    if (id === 'nika') {
      zoom = 1 + 0.054 * p
      y = 0.36
    }
    if (id === 'vega') {
      zoom = tall ? 1.09 + 0.09 * p : 1.28 + 0.09 * p
      x = tall ? 0.9 : 1
      y = 0.31
    }
    if (cut.rider !== undefined) {
      zoom = 1 + 0.058 * p
      y = 0.4
    }
    c.drawImage(source, width * (1 - zoom) * x, height * (1 - zoom) * y, width * zoom, height * zoom)
    if (id === 'glass' || id === 'bay' || id === 'nika' || id === 'vega') {
      const shade = c.createRadialGradient(0, 0, 0, 0, 0, tall ? 790 : 735)
      shade.addColorStop(0, '#0e051ed9')
      shade.addColorStop(1, '#0e051e00')
      tint(shade, 0.81)
      if (id === 'glass') slug('2086', 'ПОРТ АВРОРА', fade(t, 0.05, 3.05, 0.24))
      if (id === 'bay') slug('2089', 'ТРИ ГОДА СПУСТЯ', fade(dt, 0, 2.3, 0.19))
      if (id === 'nika') slug('НИКА', 'РАДИО «АВРОРА»', fade(dt, 0, 3.1, 0.19))
      if (id === 'vega') slug('ВЕГА', 'ГОНЩИЦА', fade(dt, -0.06, 1.1, 0.14))
    }
    if (t < drop / 60 || id === 'window') {
      const shade = c.createLinearGradient(0, height * (tall ? 0.58 : id === 'window' ? 0.783 : 0.662), 0, height)
      shade.addColorStop(0, '#09051b00')
      shade.addColorStop(tall ? 0.53 : 0.75, '#080319b3')
      shade.addColorStop(1, '#050419e6')
      const alpha = id === 'glass' ? gate((3.36 - t) / 0.55) : id === 'window' ? gate((3.05 - dt) / 0.38) : 1
      tint(shade, alpha)
      subtitle(
        captions.find(([a, b]) => t >= a && t < b),
        t
      )
    }
    if (id === 'signoff') signoff(dt)
    tint('#070213', 1 - gate((seconds - t - 0.04) / 0.28))
    return film
  }
}
