// The book, its toys and its little pictograms share one palette and brush.
export const ink = '#603a41'
export const dark = '#412936'
export const cream = '#fff6db'
export const pink = '#ff7380'
export const teal = '#59c9bb'
export const svg = (width: number, height: number, body: string, weight = 3.2, view = `0 0 ${width} ${height}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="${view}" stroke="${ink}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</svg>`

export const g = (transform: string, body: string, more = '') => `<g transform="${transform}" ${more}>${body}</g>`
export const at = (x: number, y: number, scale: number, body: string, a = 0) => g(`translate(${x} ${y}) rotate(${a}) scale(${scale})`, body)
export const p = (d: string, color = 'none', more = '') => `<path d="${d}" fill="${color}" ${more}/>`
export const o = (x: number, y: number, rx: number, ry: number, fill: string, more = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`
export const dot = (x: number, y: number, r: number, fill: string, more = '') => o(x, y, r, r, fill, more)
export const box = (x: number, y: number, w: number, h: number, r: number, fill: string, more = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`
export const stroke = (d: string, colour: string, width: number, more = '') =>
  `<path d="${d}" stroke="${colour}" stroke-width="${width}" fill="none" ${more}/>`
export const shine = (d: string, width = 3) => stroke(d, '#fffdf1', width, 'opacity=".68"')
export const bare = 'stroke="none"'
export const D = (x: number, y: number, r: number, fill: string) => dot(x, y, r, fill, bare)
export const flat = (path: string, fill: string) => p(path, fill, bare)
export const times = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join('')
export const heart = (x: number, y: number, size: number, fill = pink, more = '') =>
  at(x, y, size / 24, p('M0 10C-3 8-12 3-12-4C-12-11-4-13 0-7C4-13 12-11 12-4Q12 3 0 10Z', fill, more))
export const star = (x: number, y: number, r: number, fill = '#ffcf52', more = '') =>
  at(x, y, r / 12, p('M-2-10Q0-14 2-10L5-5L10-4Q14-3 11 0L8 4L8 9Q8 13 4 11L0 9L-5 11Q-9 12-8 8L-8 4L-11 0Q-14-4-10-4L-5-5Z', fill, more))
export const glint = (x: number, y: number, r: number, color = '#fff4bd') =>
  at(x, y, r / 10, flat('M0-12Q1-2 9 0Q1 1 0 12Q-1 1-9 0Q-1-2 0-12Z', color))
export const daisy = (x: number, y: number, r: number, tint = '#fffdf2', outlined = false) =>
  at(x, y, r / 15, times(6, (i) => g(`rotate(${i * 60})`, o(0, -8, 5, 7.5, tint))) + dot(0, 0, 5.2, '#ffbe3d')).replace(
    '<g ',
    `<g ${outlined ? 'stroke-width="1.8"' : bare} `
  )
export function bow(x: number, y: number, size: number, colour = 'url(#rose)', angle = 0) {
  return at(
    x,
    y,
    size / 56,
    p('M-2-5C-21-19-29-19-27-4C-35 15-17 19-1 6C17 19 34 15 27-4Q29-25 2-5Z', colour) +
      stroke('M-16-3L-6 1M9 0L16-3', '#914557', 2) +
      shine('M-22-9Q-19-11-15-8M15-8L18-10', 2.4) +
      box(-6, -7, 13, 15, 5, '#ff9da1'),
    angle
  )
}
export function berry(x: number, y: number, size: number, angle = 0) {
  return at(
    x,
    y,
    size / 64,
    p('M-30-10C-30-27-12-29 0-24C15-30 31-23 30-7C29 8 10 34 0 33C-10 34-30 8-30-10Z', 'url(#berry)') +
      p('M-5-24Q-17-35-23-26L-14-22Q-27-20-24-11L-8-16Q-7-10 0-7L6-18Q15-11 23-13Q21-22 13-23L21-28Q11-33 3-25L5-35L-2-36Z', '#7fc778') +
      g(
        '',
        times(3, (i) => o(-16 + i * 16, -1, 2.1, 3.3, '#ffe29b')) +
          o(-8, 10, 2.1, 3.3, '#ffe29b') +
          o(8, 10, 2.1, 3.3, '#ffe29b') +
          o(0, 21, 2, 3, '#ffe29b'),
        bare
      ) +
      shine('M-24-6L-23-2', 4),
    angle
  )
}
export const paw = (x: number, y: number, w: number, color = ink, angle = 0) =>
  at(
    x,
    y,
    w / 32,
    flat('M-10 9Q-13 5-7 0Q0-8 7 0Q16 10 7 12Q0 10-6 12Q-10 12-10 9', color) +
      D(-12, -3, 3.7, color) +
      D(-5, -10, 4.1, color) +
      D(5, -10, 4.1, color) +
      D(12, -3, 3.7, color),
    angle
  )

function gradient(id: string, ...colours: string[]) {
  return `<linearGradient id="${id}" x1="30%" y1="0%" x2="46%" y2="100%">${colours
    .map((c, i) => `<stop offset="${i / (colours.length - 1)}" stop-color="${c}"/>`)
    .join('')}</linearGradient>`
}
export function definitions() {
  return `<defs>${[
    gradient('gold', '#ffe784', '#ffc64a', '#f89739'),
    gradient('rose', '#ffadb0', '#ff7387', '#ee536b'),
    gradient('berry', '#ff7574', '#fa4c5c', '#d73752'),
    gradient('mint', '#96e9d4', '#54cab7', '#3fabaa'),
    gradient('sky', '#98e0fc', '#67bbeb', '#518acc'),
    gradient('lilac', '#e2ccff', '#be91ef', '#9d71cd'),
    gradient('butter', '#fffef3', '#fff2cd', '#f6d5aa'),
    gradient('bread', '#ffda90', '#f8ae60', '#d77f51'),
    gradient('white', '#fff', '#fff9f0', '#f3dece'),
    gradient('fur', '#ffc56d', '#ffae56', '#e98139'),
    gradient('wood', '#ffdaa1', '#f8b776', '#dc874b'),
    gradient('walnut', '#bc7457', '#98503e'),
    gradient('hair', '#99563e', '#733d37', '#512f37'),
    gradient('skin', '#ffce9c', '#ffe1b9', '#ffc294'),
    gradient('glass', '#91dbf1', '#c4f6fb', '#fbffff'),
    gradient('nightglass', '#373265', '#7362ad', '#f695aa'),
    gradient('foliage', '#a8de73', '#74c986', '#42a484'),
    gradient('eye', '#352435', '#442839', '#855038'),
  ].join('')}
  <radialGradient id="blush"><stop offset="0" stop-color="#ff796e" stop-opacity=".85"/><stop offset="1" stop-color="#fc7c73" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#fff5a9" stop-opacity=".8"/><stop offset="1" stop-color="#ffda75" stop-opacity="0"/></radialGradient>
  <pattern id="dots" width="27" height="27" patternUnits="userSpaceOnUse" stroke="none"><circle cx="7" cy="7" r="3" fill="#fffdf3" opacity=".6"/><circle cx="20" cy="20" r="3" fill="#fffdf3" opacity=".6"/></pattern>
  <pattern id="checks" width="30" height="30" patternUnits="userSpaceOnUse" stroke="none"><path fill="#fffbee" opacity=".22" d="M0 0h15v30H0zM0 0h30v15H0z" fill-rule="evenodd"/><path fill="#fffbee" opacity=".5" d="M0 0h15v15H0z"/></pattern>
  </defs>`
}
