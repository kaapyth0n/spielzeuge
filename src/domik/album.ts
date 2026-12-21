import { restore, saveKey, type Home } from './home.ts'
import { box, bare, definitions, g, o, svg } from './draw.ts'
import { layout } from './layout.ts'
import { scene, type Page } from './scenery.ts'

// Keep six tiny scene descriptions. Nothing includes camera input, a player
// name or a remote URL. Recreate the same orientation even after rotation.
type Photo = { home: Home; page: Page }
const albumKey = saveKey + '.photos'
function openAlbum(): Photo[] {
  try {
    const raw = JSON.parse(localStorage.getItem(albumKey) || '[]')
    if (!Array.isArray(raw)) return []
    return raw.slice(0, 6).flatMap((entry) => {
      const w = entry?.page?.w,
        h = entry?.page?.h
      if ((w !== 640 && w !== 1200) || !Number.isInteger(h) || h < 450 || h > 1250) return []
      return [{ home: restore(entry.home), page: { w, h, portrait: w === 640 } }]
    })
  } catch {
    return []
  }
}

export const photos = openAlbum()
export function takePhoto(home: Home, page: Page) {
  photos.unshift({ home: restore(home), page: { ...page } })
  photos.length = Math.min(6, photos.length)
  try {
    localStorage.setItem(albumKey, JSON.stringify(photos))
  } catch {
    /* Keep this session's photos in memory. */
  }
}

export function printPhoto(index: number) {
  const { home, page } = photos[index]
  const toys = layout(home, page)
    .sort((a, b) => a.z - b.z)
    .map((piece) => {
      const { art, x, y, w, h, shadow, tilt, id } = piece
      const weight = id === 'girl' || id === 'cat' ? 4.1 : 3.3
      return g(
        `translate(${x - w / 2} ${y - h}) rotate(${tilt} ${w * 0.5} ${h * 0.8}) scale(${w / art[0]})`,
        (shadow ? o(art[0] / 2, art[1] * 0.964, art[0] * 0.39, art[1] * 0.07, '#81403333', bare) : '') +
          g('', art[2], `stroke-width="${weight}"`)
      )
    })
    .join('')
  const clip = `<clipPath id="frame">${box(0, 0, page.w, page.h, 0, 'white', bare)}</clipPath>`
  const shot = scene(home, page) + toys + (home.night ? box(0, 0, page.w, page.h, 0, '#42336e38', bare) : '')
  const image = svg(page.w, page.h, definitions() + clip + g('', shot, 'clip-path="url(#frame)"'))
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(image).replaceAll("'", '%27')
}
