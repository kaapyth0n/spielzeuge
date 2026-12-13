import { CanvasTexture, SRGBColorSpace } from 'three'

// One shared embroidered-patch sheet. Coordinates are drawn at 256 units
// across per patch; the cloth carrying them is skinned with the character.
export function insignia() {
  if (typeof document === 'undefined') return null
  const cv = document.createElement('canvas')
  cv.width = cv.height = 1024
  const g = cv.getContext('2d')!
  if (!g) return null
  const black = '#170e29',
    cream = '#fff8d5',
    aqua = '#61fff6',
    pink = '#ff4280',
    orange = '#ff7334'
  g.scale(2, 2)
  function path(color: string, d: string, outline?: string, width = 3) {
    const p = new Path2D(d)
    if (outline) {
      g.strokeStyle = outline
      g.lineWidth = width
      g.stroke(p)
    }
    g.fillStyle = color
    g.fill(p)
  }
  function disk(x: number, y: number, r: number, color: string) {
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fillStyle = color
    g.fill()
  }
  function sun(x: number, y: number, r: number) {
    g.save()
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.clip()
    const c = g.createLinearGradient(0, y - r, 0, y + r)
    c.addColorStop(0, '#fffba3')
    c.addColorStop(0.35, '#ffb444')
    c.addColorStop(0.58, '#ff5874')
    c.addColorStop(1, '#c340ad')
    g.fillStyle = c
    g.fillRect(x - r, y - r, 2 * r, 2 * r)
    g.fillStyle = black
    for (let i = 0; i < 10; i++) g.fillRect(x - r, y + r * (i * 0.14 - 0.31), 2 * r, 0.6 + i * 0.87)
    g.restore()
  }
  function star(x: number, y: number, r: number, color: string) {
    g.save()
    g.translate(x, y)
    g.scale(r, r)
    path(color, 'M0 -1 L.19 -.18 L1 0 L.2 .18 L0 1 L-.2 .17 L-1 0 L-.19 -.18Z')
    g.restore()
  }
  function repeatMirror(fn: () => void) {
    g.save()
    fn()
    g.translate(256, 0)
    g.scale(-1, 1)
    fn()
    g.restore()
  }
  // Vega. A diving thunderbird, cut away to reveal the horizon inside.
  disk(128, 117, 96, black)
  disk(128, 117, 92, cream)
  disk(128, 117, 90, black)
  sun(128, 117, 78)
  repeatMirror(() => {
    path(
      black,
      'M126 145 L4 47 L18 104 L33 110 L27 115 L42 148 L57 150 L49 157 L67 177 L113 176 L102 195 L128 248 L128 145Z',
      cream,
      5
    )
    path(cream, 'M14 64 L105 126 L33 93 L24 90 L64 112 L25 102Z')
    path(cream, 'M36 116 L101 139 L46 139Z')
    path(aqua, 'M59 153 L103 149 L66 165Z')
    path(orange, 'M53 183 L87 187 L75 191 L86 209 L65 201 L70 199Z')
    star(43, 54, 10, aqua)
    star(66, 32, 5, cream)
  })
  path(
    black,
    'M163 119 Q153 81 126 86 Q110 84 78 71 L109 98 L92 95 L113 117 L98 112 L123 160 L134 170 L156 122 L140 129 L145 113 Z',
    black,
    5
  )
  path(cream, 'M159 114 Q155 86 130 90 L92 79 L129 106 L108 100 L133 120 L119 117 L133 146 L144 130 L134 132 L138 111Z')
  path(pink, 'M106 173 L149 159 L128 189 L145 184 L125 230 L126 198 L114 204 L128 171Z')
  path(aqua, 'M133 100 L147 98 L144 104Z')
  star(166, 60, 8, cream)
  star(92, 56, 4, cream)
  // Kira. Lucky cat and crossed chequer flags.
  g.translate(256, 0)
  repeatMirror(() => {
    path(black, 'M16 49 L82 73 L115 161 L34 132Z')
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        if ((i + j) % 2 === 0) {
          const x = 17 + i * 16.5 + j * 4.5,
            y = 50 + 6 * i + 20.5 * j
          path(cream, `M${x} ${y}l16.5 6 4.5 20.5 -16.5 -6Z`)
        }
    path(pink, 'M13 146 L73 155 L76 170 L35 159 L47 172 L11 160 L31 159Z', black)
  })
  disk(128, 133, 98, black)
  disk(128, 133, 94, cream)
  disk(128, 133, 91, black)
  sun(128, 133, 86)
  path(
    black,
    'M51 31 L112 87 L142 83 L191 19 L197 128 L208 138 L189 147 L202 154 L185 159 Q137 230 75 174 L50 164 L59 154 L41 143 L60 133Z',
    cream,
    5
  )
  path(pink, 'M61 55 L97 90 L79 91 L67 115Z M186 48 L183 106 L173 91 L155 89Z')
  repeatMirror(() => {
    path(cream, 'M72 120 Q113 118 120 150 Q83 151 72 120Z')
    path(pink, 'M73 151 L101 156 L65 155Z M68 161 L96 159 L75 165Z')
    path(black, 'M95 121 L106 142 L108 123Z')
  })
  path(pink, 'M120 152 L136 152 L129 159Z')
  path(cream, 'M91 164 Q129 178 165 159 Q138 210 91 164Z')
  path(black, 'M100 163 L108 177 L114 165 L141 164 L147 177 L155 161Z')
  star(163, 123, 17, aqua)
  star(149, 136, 6, cream)
  star(109, 55, 14, cream)
  // Ruslan's transit number and service chevrons.
  g.translate(-256, 256)
  path(black, 'M5 10H251V246H5Z')
  path('#e9c056', 'M12 17H244V239H12Z')
  path(black, 'M19 24H237V232H19Z')
  path(cream, 'M45 47H112V148H45Z M67 66V129H89V66Z M140 47H215V70L170 148H142L189 70H140Z')
  for (let i = 0; i < 5; i++) {
    const x = 37 + i * 36
    path('#e9c056', `M${x} 208l21 -40h20l-21 40Z`)
  }
  g.translate(256, 0)
  disk(128, 128, 119, black)
  disk(128, 128, 110, cream)
  disk(128, 128, 100, black)
  sun(128, 128, 81)
  path(black, 'M30 127 L128 168 L226 127 L128 222Z')
  path(aqua, 'M48 143 L128 178 L208 143 L128 203Z')
  const texture = new CanvasTexture(cv)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
