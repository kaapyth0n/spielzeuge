import './village-lake.css'

function cabin(x: number, y: number, scale: number, walls: string, roof: string) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M12 -43V-59H21V-43" fill="#955356"/><path d="M11 -57H22" stroke="white" stroke-width="4"/>
    <path d="M-25 0V-30L0 -53L25 -30V0Z" fill="${walls}"/>
    <path d="M-28 -29L0 -53L28 -29" fill="none" stroke="${roof}" stroke-width="9"/>
    <path d="M-30 -33L0 -58L30 -33" fill="none" stroke="white" stroke-width="6"/>
    <path d="M-5 0V-18H5V0" fill="#975051"/>
    <path d="M-20 -21H-11V-10H-20ZM20 -21H11V-10H20Z" fill="#ffdd62" stroke="#fff9cd" stroke-width="3"/>
    <circle cy="-34" r="5" fill="#ffe576" stroke="white" stroke-width="3"/>
  </g>`
}

const pines = [
  [-3, 104, 1.65],
  [76, 100, 1.2],
  [95, 106, 0.74],
  [157, 111, 0.55],
  [299, 112, 0.68],
  [332, 111, 0.87],
  [426, 108, 1.1],
  [463, 100, 1.36],
  [7, 159, 1.37],
  [42, 138, 0.78],
  [422, 141, 1.31],
  [455, 159, 1.05],
]

const shore = `
  <path fill="#8dbfe6" d="M0 110H180Q138 135 97 143T0 190ZM460 110H290Q331 134 390 150T460 193Z"/>
  <path fill="#fff" d="M0 89Q90 104 185 106Q148 129 88 136Q42 145 0 174ZM460 90L284 105Q327 130 378 138Q421 141 460 177Z"/>
  ${pines
    .slice(0, 8)
    .map(([x, y, s]) => `<use href="#kv-fir" transform="translate(${x} ${y}) scale(${s})"/>`)
    .join('')}
  ${cabin(39, 114, 1.18, '#ffd067', '#e33e66')}
  ${cabin(132, 106, 0.78, '#fa959e', '#6b5ec7')}
  ${cabin(375, 111, 1.1, '#ffa973', '#885ad2')}
  ${cabin(456, 112, 1.22, '#59cec7', '#e73c56')}
  <path d="M0 120Q71 99 118 115M315 111Q383 103 460 120" stroke="#f8ffff" stroke-width="11" fill="none"/>
  ${pines
    .slice(8)
    .map(([x, y, s]) => `<use href="#kv-fir" transform="translate(${x} ${y}) scale(${s})"/>`)
    .join('')}
  <path fill="#125280" d="M161 120V100H310V121H294C283 98 193 98 177 120Z"/>
  <path stroke="#11a5bd" stroke-width="5" d="M167 121L181 126M304 121L292 126"/>
  <path d="M160 101H311M162 90H309" stroke="#d54c5e" stroke-width="5"/>
  ${Array.from(
    { length: 10 },
    (_, n) => `<g transform="translate(${164 + 16 * n} 0)">
    <path stroke="#a93553" stroke-width="4" d="M0 101V88"/><circle cy="87" r="3" fill="#ffed87"/></g>`,
  ).join('')}
  <path stroke="#fff" stroke-width="2.5" d="M160 98H311"/>
`

const rod = `
  <path d="M60 196Q152 33 259 71Q156 46 69 201Z" fill="#36315a" stroke="#251e4b" stroke-width="2"/>
  <path d="M72 179Q136 73 202 65" fill="none" stroke="#8388b7" stroke-width="2.6"/>
  <path d="M85 206L105 151L166 91L220 71L258 75" stroke="#34325d" stroke-width="1.6" fill="none"/>
  <g stroke="#402946" stroke-width="2">
    <circle cx="105" cy="148" r="5" fill="#ffdc68"/>
    <circle cx="166" cy="89" r="4" fill="#ffdc68"/>
    <circle cx="220" cy="70" r="3.6" fill="#ffdc68"/>
    <circle cx="258" cy="73" r="3.6" fill="#ffdc68"/>
  </g>
  <g transform="translate(78 175) rotate(33)">
    <rect x="-12" y="0" width="24" height="152" rx="8" fill="#df7551" stroke="#592948" stroke-width="4"/>
    <path d="M-7 12V141" stroke="#ffb965" stroke-width="5"/>
    <path d="M-12 13H12M-12 76H12M-12 87H12" stroke="#6b3549" stroke-width="6"/>
    <path d="M-14 3H14M-14 31H14M-14 68H14" stroke="#ffc450" stroke-width="6"/>
    <circle cx="23" cy="45" r="21" fill="#373763"/>
    <circle cx="23" cy="45" r="15" fill="#49cee9" stroke="#c7edff" stroke-width="3"/>
    <path d="M23 45L40 55" stroke="#573352" stroke-width="6"/>
    <circle cx="40" cy="55" r="7" fill="#ffbe30" stroke="#522842" stroke-width="3"/>
  </g>`

const float = `
  <path d="M0 -43V-11" stroke="#392c57" stroke-width="4"/>
  <path d="M0 -47V-37" stroke="#ff3d57" stroke-width="6"/>
  <ellipse cy="-11" rx="11" ry="17" fill="#fff" stroke="#5d2f58" stroke-width="2"/>
  <path d="M-11 -11A11 17 0 0 1 11 -11Z" fill="#ff355c"/>
  <path d="M-6 -15L-4 -21" stroke="#ffc4b1" stroke-width="3"/>
`

export function lake(mode: string, loot: string) {
  const pulling = mode === 'pull',
    caught = mode === 'caught'
  const y = pulling ? 223 : 193
  const spray = [0, 1, 2, 3, 4, 5]
    .map((i) => {
      const x = 278 + (i < 3 ? -1 : 1) * (17 + (i % 3) * 12)
      return `<ellipse cx="${x}" cy="${156 + (i % 3) * 11}" rx="3" ry="7" transform="rotate(${i < 3 ? -36 : 36} ${x} 165)" fill="#efffff"/>`
    })
    .join('')
  return `<div class="kv-lake" aria-hidden="true">
  <svg viewBox="0 0 460 270" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <clipPath id="kv-surface"><rect width="460" height="197"/></clipPath>
      <linearGradient id="kv-air" x2="0" y2="1"><stop stop-color="#6acaff"/><stop offset="1" stop-color="#fff5c3"/></linearGradient>
      <linearGradient id="kv-blue" x2="0" y2="1"><stop stop-color="#48eadf"/><stop offset="1" stop-color="#2874cd"/></linearGradient>
      <g id="kv-fir">
        <ellipse rx="23" ry="4" fill="#78a8d7" opacity=".37"/>
        <path stroke="#765167" stroke-width="6" d="M0 0V-26"/>
        <path fill="#197c8e" d="M0 -72L-19 -29H-13L-24 -9H24L13 -29H19Z"/>
        <path fill="#f3ffff" d="M0 -73L-16 -35L-2 -40L12 -34L17 -36ZM-14 -27L-22 -13L-6 -18L7 -15L20 -17L15 -27Z"/>
      </g>
    </defs>
    <path fill="url(#kv-air)" d="M0 0H460V115H0Z"/>
    <circle cx="286" cy="36" r="23" fill="#fff7bf"/>
    <path fill="#92bbef" d="M0 104L55 52L77 74L132 21L181 72L223 29L283 87L333 37L401 89L459 48L475 115H0Z"/>
    <path fill="white" d="M104 48L132 21L162 52L134 41L125 49L118 44ZM198 54L223 29L250 55L225 48L213 55L210 49ZM313 57L333 37L362 59L337 50L326 57Z"/>
    <path fill="#7196cc" d="M0 101Q110 58 220 86Q372 60 460 96V112H0Z"/>
    <path fill="url(#kv-blue)" d="M0 104H460V270H0Z"/>
    <g class="kv-river">
      ${Array.from({ length: 41 }, (_, i) => `<path stroke="#bafcff" stroke-width="${1 + (i % 3)}" opacity=".57" d="M${(i * 181) % 432} ${113 + ((i * 53) % 157)}h${7 + ((i * 7) % 25)}"/>`).join('')}
    </g>
    ${shore}
    <path class="kv-fish" fill="#155bad" opacity=".47" d="M265 204Q299 174 341 202L366 188L356 205L366 222L341 210Q299 235 265 204Z"/>
    <path class="kv-wave" stroke="white" fill="none" stroke-width="3.5" d="M319 193A41 10 0 1 1 237 193A41 10 0 1 1 319 193Z"/>
    ${rod}
    ${
      mode === 'cast'
        ? `<path d="M258 75L257 103" stroke="#40365a" stroke-width="2"/><g transform="translate(257 149)">${float}</g>`
        : `<path d="M258 75Q275 95 278 ${caught ? 103 : y - 45}" stroke="#40365a" stroke-width="2" fill="none"/>
       ${caught ? '' : `<g clip-path="url(#kv-surface)"><g transform="translate(278 ${y})"><g class="${pulling ? 'kv-dive' : 'kv-bob'}">${float}</g></g></g>`}
       <path d="M251 195Q279 202 305 195" stroke="#c5ffff" stroke-width="4" fill="none"/>
       ${pulling ? `<g class="kv-splash">${spray}</g>` : ''}`
    }
    ${
      caught
        ? `<g class="kv-prize"><circle cx="278" cy="131" r="71" fill="#fff5c9" stroke="#ffd14c" stroke-width="7"/>
      <path d="M192 65V83M183 74H201M354 180V202M343 191H365M343 43V59M335 51H351" stroke="#fff578" stroke-width="6"/></g>`
        : ''
    }
  </svg>
  ${caught ? `<strong>${loot.replace(/[<>&]/g, '')}</strong>` : ''}
  </div>`
}
