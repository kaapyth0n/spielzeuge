import { spots } from './village.ts'
import './village-map.css'

type Place = keyof typeof spots
const stops: [Place, number, number][] = [
  ['park', 177, 41],
  ['hospital', 58, 98],
  ['mall', 292, 76],
  ['tree', 161, 167],
  ['fish', 344, 176],
  ['home', 54, 209],
  ['wedding', 259, 208],
  ['games', 54, 312],
  ['advent', 256, 312],
  ['race', 347, 302],
  ['spawn', 155, 336],
]

const heart = '<path fill="#ff4576" d="M32 49Q8 31 16 22Q23 15 32 23Q41 15 48 22Q56 31 32 49Z"/>'
const art: Record<Place, string> = {
  park: `<path stroke="#f55c91" stroke-width="20" d="M10 44A22 22 0 0 1 54 44"/>
    <path stroke="#ffda54" stroke-width="13" d="M12 44A20 20 0 0 1 52 44"/>
    <path stroke="#21cec7" stroke-width="7" d="M14 44A18 18 0 0 1 50 44"/>
    <path fill="#fff" d="M6 54A6 6 0 0 1 5 42A8 8 0 0 1 21 41A7 7 0 1 1 22 54ZM58 54A6 6 0 0 0 59 42A8 8 0 0 0 43 41A7 7 0 1 0 42 54Z"/> `,
  hospital: `<path fill="#a9f5ff" d="M6 55V26H58V55Z"/><path fill="#fff" d="M16 55V9H48V55Z"/>
    <path stroke="#f23951" stroke-width="7" d="M32 15V31M24 23H40"/><path fill="#51a4e7" d="M23 55V38H41V55ZM32 39V55M6 35H16M48 35H58"/> `,
  mall: `<rect x="6" y="24" width="52" height="32" fill="#ffb6e0" rx="4"/><path fill="#9651da" d="M4 23L10 11H54L60 23V29H4Z"/>
    <path stroke="#fff" stroke-width="6" d="M18 15L17 25M32 15V25M46 15L47 25"/><path fill="#fffdeb" d="M24 56V37H40V56ZM11 36H18V47H11ZM46 36H53V47H46Z"/> `,
  tree: `<path fill="#8b4242" d="M25 42H39V59H25Z"/><path fill="#15bb87" d="M32 9L13 34H20L8 51H56L44 34H51Z"/>
    <path fill="#ffe063" d="M32 2L36 9L44 10L38 16L39 23L32 19L25 23L26 16L20 10L28 9Z"/>
    <path stroke="#ff657c" stroke-width="6" d="M26 31h.1M39 37h.1"/><path stroke="#ffde60" stroke-width="6" d="M23 43h.1M36 28h.1"/> `,
  home: `<path fill="#ffd172" d="M10 55V28L32 7L54 28V55Z"/><path fill="#ff6364" d="M4 28L32 4L60 28L55 34L32 15L9 34Z"/>
    <path fill="#8e5559" d="M25 55V37H39V55Z"/><circle fill="#fff" cx="32" cy="27" r="5"/> `,
  wedding: `<circle cx="23" cy="37" r="17" stroke="#f29230" stroke-width="9"/><circle cx="41" cy="37" r="17" stroke="#f29230" stroke-width="9"/>
    <circle cx="23" cy="37" r="17" stroke="#ffe066" stroke-width="5"/><circle cx="41" cy="37" r="17" stroke="#ffe066" stroke-width="5"/>
    <g transform="translate(0,-14)">${heart}</g> `,
  fish: `<path fill="#3baef3" d="M3 32Q24 1 45 27L58 17V47L45 37Q24 63 3 32Z"/><path stroke="#94f2ff" stroke-width="5" d="M31 21Q40 31 31 43"/>
    <path stroke-width="6" d="M18 30h.1"/><path stroke="#049bcf" stroke-width="5" d="M8 53Q14 58 20 53T32 53T44 53T56 53"/> `,
  games: `<path fill="#895adc" d="M4 43L9 21C11 12 20 12 26 17H38C44 12 53 12 55 21L60 43C61 52 50 57 44 49L39 42H25L20 49C14 57 3 52 4 43Z"/>
    <path stroke="#fff" stroke-width="5" d="M16 30H28M22 24V36"/><circle fill="#ffd552" cx="47" cy="27" r="4.3"/><circle fill="#ff7bac" cx="40" cy="34" r="4.3"/> `,
  advent: `<path fill="#ff4968" d="M10 56V29H54V56ZM6 32V20H58V32Z"/><path fill="#ffda4b" d="M27 21H37V55H27ZM32 20Q11 19 14 9Q18 -2 32 20Q46 -2 50 9Q53 19 32 20Z"/> `,
  race: `<path fill="#fff" d="M10 58V8H58V40H10Z"/><path fill="#332959" stroke="none" d="M10 8H26V24H10ZM42 8H58V24H42ZM26 24H42V40H26Z"/><circle fill="#ffac46" cx="10" cy="7" r="4"/> `,
  spawn: `<path fill="#a3e6ff" d="M5 46L32 35L59 46L32 58Z"/><path stroke-width="4" d="M20 46V8"/><path fill="#ff6372" d="M20 8H54L45 19L54 30H20Z"/> `,
}

// The central streets are enlarged, like a children's illustrated town plan.
// Leave room for labels under the landmarks in all three languages.
export function villageMap(x: number, z: number, name: (place: Place) => string, target?: string) {
  if (x > 60) [x, z] = spots.park
  const pos = (a: number) => Math.min(388, Math.max(12, a))
  let px = pos(164 + x * 9.1),
    py = pos(188 + z * 10.1),
    nearest = 3.2
  let here: Place | undefined
  for (const [place, cx, cy] of stops) {
    const [sx, sz] = spots[place]
    const distance = Math.hypot(sx - x, sz - z)
    if (distance < nearest) {
      nearest = distance
      here = place
      px = cx + 23
      py = cy + 10
    }
  }

  return `<div class="kv-map">
    <svg viewBox="0 0 400 408" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke-linecap="round">
      <path d="M0 0H400V408H0Z" fill="#ceecfa"/>
      <path d="M0 37Q55 0 104 31T208 26T310 35T400 24V0H0Z M0 352Q56 344 100 380T232 370T400 361V408H0Z" fill="#f3fbff"/>
      <path d="M374 -20C290 92 430 183 362 271Q315 344 392 427" stroke="white" stroke-width="61"/>
      <path d="M374 -20C290 92 430 183 362 271Q315 344 392 427" stroke="#61d3f0" stroke-width="51"/>
      <path d="M374 -20C290 92 430 183 362 271Q315 344 392 427" stroke="#d0fcfc" stroke-width="4" stroke-dasharray="9 16"/>
      <rect x="22" y="47" width="289" height="310" rx="43" fill="#d2e7fb" stroke="#fff" stroke-width="22"/>
      <rect x="22" y="47" width="289" height="310" rx="43" stroke="#99b7e0" stroke-width="16"/>
      <rect x="22" y="47" width="289" height="310" rx="43" stroke="#fff" stroke-width="2.5" stroke-dasharray="9 10"/>
      <path d="M43 117H274V225L62 227V117M164 39V348M50 326L160 279L255 320M53 210L167 171L253 205L342 176" stroke="#fffbed" stroke-width="12"/>
      <circle cx="165" cy="173" r="46" stroke="#fff" stroke-width="5" fill="#a9dbfa"/>
      <circle cx="165" cy="173" r="36" stroke="#fff3ba" stroke-width="6" stroke-dasharray="4 12"/>
      ${[
        [42, 40],
        [72, 27],
        [127, 121],
        [205, 259],
        [361, 60],
        [343, 78],
        [304, 203],
        [39, 388],
        [265, 364],
        [282, 371],
        [234, 36],
        [117, 233],
        [101, 255],
        [375, 371],
      ]
        .map(
          ([x, z]) =>
            `<g transform="translate(${x} ${z})"><ellipse cy="7" rx="9" ry="3" fill="#9dbddb"/><path fill="#53b7af" d="M0 -13L-8 0H-5L-10 7H10L5 0H8Z"/><path fill="white" d="M0 -13L-5 -5L0 -3L5 -5Z"/></g>`,
        )
        .join('')}
    </svg>
    ${stops
      .map(
        ([
          place,
          cx,
          cy,
        ]) => `<button type="button" class="kv-pin${target === place ? ' kv-wish' : ''}" data-do="visit:${place}"
      style="left:${cx / 4}%;top:${cy / 4.08}%"${place === here ? ' aria-current="location"' : ''}>
      <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#493166" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${art[place]}</svg>
      <span>${name(place)}</span>
    </button>`,
      )
      .join('')}
    <i aria-hidden="true" style="left:${px / 4}%;top:${py / 4.08}%"></i>
  </div>`
}
