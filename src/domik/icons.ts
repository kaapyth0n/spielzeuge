import { D, at, bare, berry, bow, box, cream, daisy, dot, g, heart, ink, o, p, paw, shine, star, stroke, svg } from './draw.ts'
import { bed, cleaner, petGift, yarn } from './bedroom.ts'
import { garment, kitten } from './characters.ts'
import type { Gift } from './home.ts'

const arrow = p('M26 9L46 27Q52 32 46 37L26 55Q17 61 14 51Q13 47 17 42L29 32L17 22Q10 10 20 8Q23 7 26 9Z', '#925646', 'stroke-width="2.7"')
const house =
  p('M9 29L32 10L55 29V51Q55 57 49 57H15Q9 57 9 51Z', '#ffdd91') +
  p('M5 26L27 6Q32 2 37 6L59 26C65 32 58 39 52 35L32 17L12 35C6 39-2 32 5 26Z', 'url(#rose)') +
  p('M23 56V43A9 9 0 0 1 41 43V56Z', '#7bd2c2') +
  D(36, 47, 2, ink)
const camera =
  box(10, 10, 17, 15, 5, '#78cfc3') +
  box(4, 17, 56, 38, 9, 'url(#gold)') +
  box(7, 26, 50, 16, 2, '#fff3d4', bare) +
  dot(32, 35, 15, '#fff7de') +
  dot(32, 35, 10, '#68618c') +
  D(29, 32, 4, '#fff') +
  D(51, 24, 3, '#ff6073')
const coin =
  dot(32, 32, 28, '#e78c2f') +
  dot(32, 29, 25, 'url(#gold)', 'stroke="#c47829" stroke-width="2.5"') +
  dot(32, 29, 18, 'none', 'stroke="#e39431" stroke-width="3"') +
  shine('M13 21Q16 13 24 11', 4) +
  star(32, 29, 13, '#fffaaf', 'stroke="#e69a35" stroke-width="2.5"')
const shop =
  box(10, 19, 44, 38, 6, 'url(#butter)') +
  box(17, 34, 15, 22, 3, 'url(#mint)') +
  box(37, 34, 12, 12, 2, '#98dbea') +
  p('M11 8H53L61 23C61 31 51 35 46 26C44 34 34 33 32 26Q25 37 18 26C14 35 4 31 3 23Z', 'url(#rose)') +
  p('M21 10H30L30 24Q24 35 19 24ZM42 10H35V24Q40 35 45 24Z', cream, bare) +
  D(27, 45, 1.8, ink)
const sound = p('M14 21H6V43H15L31 55Q35 57 35 49V13Q35 7 30 9Z', '#ffc350')
const shapes = {
  back: house,
  help: stroke('M20 21C20 4 49 5 46 22Q45 28 37 31Q31 34 31 40', ink, 9) + D(31, 53, 5, ink),
  mute: sound + stroke('M44 21Q53 32 44 43M52 13Q68 32 52 51', '#7c5151', 4.6),
  unmute: sound + stroke('M44 23L60 42M44 42L60 23', '#d94b55', 6),
  language: dot(32, 32, 26, 'url(#mint)') + o(32, 32, 11, 26, 'none') + p('M6 32H58M12 16Q32 26 52 16M12 48Q32 38 52 48'),
  prev: g('translate(64 0) scale(-1 1)', arrow),
  next: arrow,
  camera,
  coin,
  shop,
  close: stroke('M16 16L48 48M48 16L16 48', ink, 9),
  heart: heart(32, 34, 53, 'url(#rose)', 'stroke-width="1.8"') + shine('M13 22Q15 16 21 17', 3),
  empty: heart(32, 34, 53, '#e4d1bb', 'stroke="#b8967c" stroke-width="1.4"'),
  pet: paw(32, 34, 49, '#e67069', -6),
  play: at(1, 5, 0.52, yarn()[2]),
  feed: g(
    'translate(0 1)',
    p('M3 32C22 7 34 14 46 26L59 19V47L46 39Q22 59 3 32Z', 'url(#sky)') +
      D(16, 30, 3.2, ink) +
      p('M25 19Q35 32 25 46') +
      stroke('M33 28L38 32L33 36', cream, 3)
  ),
  nap: p('M37 6A26 26 0 1 0 57 43Q19 50 37 6Z', 'url(#gold)') + star(48, 21, 12),
  room: g('translate(0 12) scale(.13)', bed()[2], 'stroke-width="12"'),
  kitchen: at(32, 32, 1, berry(0, 0, 49, 9)),
  closet: g('translate(32 9) scale(.44)', garment('fairy'), 'stroke-width="4"') + bow(32, 12, 29),
  garden:
    stroke('M32 29V55', '#4b9e6d', 4) +
    p('M31 55Q8 58 5 38Q19 35 31 55M33 55Q54 59 59 38Q40 34 33 55Z', '#8cc96a') +
    daisy(32, 24, 20, '#fffbe3', true),
  move: heart(25, 30, 40, '#ff95a5', 'stroke-width="2"') + heart(45, 40, 30, '#ffbd48', 'stroke-width="2"'),
  earn: at(19, 34, 0.2, g('translate(-57 -145)', cleaner(false)[2], 'stroke-width="10"'), 19) + at(26, 22, 0.61, coin),
  carry: g('translate(2 2)', p('M11 9H49V56L30 43L11 56Z', 'url(#mint)') + star(30, 24, 12)),
  sound: p('M24 37V14L51 7V33L45 31V17L30 22V42Z', '#85daca') + o(18, 44, 12, 9, '#85daca') + o(44, 35, 12, 9, '#ff9bac'),
  arrange: stroke('M47 14A24 24 0 1 0 54 38', ink, 6) + p('M32 20L52 21L50 4Z', '#f9ae3d'),
  check: stroke('M12 34L26 48L52 15', '#268273', 8),
}
export type Icon = keyof typeof shapes
export const icon = (id: Icon) => svg(64, 64, shapes[id], 3.8)
export const catIcon = (stage: number, bow: boolean) => svg(64, 64, g('translate(-4 7) scale(.38)', kitten({ stage, bow }), 'stroke-width="5.6"'))
export const giftImage = (id: Gift) => (id === 'bow' ? svg(70, 50, bow(35, 25, 61)) : svg(...petGift(id)))
