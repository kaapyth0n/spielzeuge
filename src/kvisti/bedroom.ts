export const wallColors = ['#96dcd3', '#ffafb9', '#fac174', '#a8cffa', '#c4b1f5', '#b7df82']

const books = ['#f05059', '#2a8cad', '#ffc649', '#66bbb2', '#935a8e']
const bulbs = ['#ffda58', '#fffce3', '#ff8975', '#83edcc']

function garland(sleeping: boolean) {
  return [0, 200]
    .map(
      (x) => `<g transform="translate(${x})">
    <path d="M-1 -5Q100 56 201 -5" fill="none" stroke="#714967" stroke-width="2"/>
    ${Array.from({ length: 10 }, (_, i) => {
      const t = (i + 0.5) / 10
      const color = sleeping ? '#c1cbec' : bulbs[i % bulbs.length]
      return `<g transform="translate(${200 * t} ${122 * t * (1 - t) - 5})">
        <path d="M0 0v5" stroke="#6b5064" stroke-width="2.8"/>
        ${sleeping ? '' : '<circle cy="7" r="13" fill="url(#kv-lamp)"/>'}
        <ellipse cy="7" rx="3" ry="4.3" fill="${color}"/>
      </g>`
    }).join('')}
  </g>`,
    )
    .join('')
}

function windowView(sleeping: boolean) {
  return `<g transform="translate(18 39)">
    <rect x="-7" y="-4" width="93" height="106" rx="15" fill="#57364e" opacity=".21"/>
    <rect x="-4" y="-6" width="88" height="104" rx="14" fill="#fff1d2"/>
    <rect width="80" height="92" rx="10" fill="${sleeping ? '#333b8a' : '#63beed'}"/>
    ${
      sleeping
        ? '<path d="M22 8a12 12 0 1 0 11 19A15 15 0 0 1 22 8" fill="#fff5a8"/><use href="#kv-star" transform="translate(59 16) scale(.43)" fill="#fffbd3"/>'
        : '<circle cx="23" cy="21" r="11" fill="#ffe781"/><path d="M43 32q0-5 7-5q6-15 17-2q10 0 10 7" fill="#fff4e0"/>'
    }
    <path d="M0 66Q26 42 46 58L80 50V92H0" fill="#c2ebff"/>
    <path d="M0 76Q30 68 45 76L80 68V92H0" fill="white"/>
    <use href="#kv-fir" transform="translate(59 73) scale(1.2)"/>
    <use href="#kv-fir" transform="translate(29 86) scale(.72)"/>
    <path d="M40 0v94M0 42h80" stroke="#ffedc8" stroke-width="5"/>
    <path d="M-11 0H91" stroke="#85556c" stroke-width="5" stroke-linecap="round"/>
    ${[0, 1]
      .map(
        (side) => `<g transform="translate(${side * 80} 0) scale(${side ? -1 : 1} 1)">
      <path d="M-8 -3H23Q24 29 6 55Q17 68 13 90Q4 98 -9 91Z" fill="#df6171"/>
      <path d="M2 1Q6 24 0 52L3 88M15 1Q12 26 5 42" stroke="#fc8d86" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="-11" y="52" width="21" height="7" rx="3.5" fill="#ffd158"/>
    </g>`,
      )
      .join('')}
    <rect x="-13" y="93" width="106" height="7" rx="3" fill="#fff7df"/>
  </g>`
}

function nightstand(sleeping: boolean) {
  return `<g transform="translate(40 154)">
    <ellipse rx="39" ry="8" cy="42" fill="#733355" opacity=".22"/>
    <path d="M-24 0v41M24 0v41" stroke="#94524e" stroke-width="7" stroke-linecap="round"/>
    <rect x="-29" width="58" height="34" rx="7" fill="#a45755"/>
    <rect x="-26" y="6" width="52" height="23" rx="5" fill="#f3a965"/>
    <circle cy="18" r="4" fill="#8f4e4b"/>
    <rect x="-33" y="-3" width="66" height="10" rx="5" fill="#ffc187"/>
    <ellipse cy="-5" rx="14" ry="5" fill="#367889"/>
    <path d="M0 -4v-29" stroke="#604968" stroke-width="4"/>
    ${sleeping ? '' : '<circle cy="-34" r="83" fill="url(#kv-lamp)"/>'}
    <path d="M-25 -22L-15 -51Q0 -57 15 -51L25 -22Q0 -16 -25 -22" fill="${sleeping ? '#af6693' : '#ffba43'}"/>
    <path d="M-24 -22Q0 -17 24 -22" fill="none" stroke="${sleeping ? '#dfa1bd' : '#fff1ab'}" stroke-width="4" stroke-linecap="round"/>
    <use href="#kv-star" transform="translate(0 -35)" fill="${sleeping ? '#edafd3' : '#fff8c6'}"/>
  </g>`
}

function bookshelf() {
  return `<g transform="translate(297 63)">
    ${books
      .map(
        (color, i) => `<g transform="translate(${i * 10} 0) rotate(${i === 4 ? 16 : 0})">
      <rect width="9" y="${(i % 2) * 4 - 26}" height="${26 - (i % 2) * 4}" rx="2" fill="${color}"/>
      <path d="M2 -17h5M2 -5h5" stroke="#fff9cd" stroke-width="2"/>
    </g>`,
      )
      .join('')}
    <g transform="translate(72 -7)">
      <path d="M0 -4Q-4 -21 -16 -21Q-17 -5 0 -4M0 -4Q21 -23 15 -27Q2 -27 0 -4M-2 -5Q-13 -32 0 -34Q10 -25 -2 -5" fill="#259379"/>
      <path d="M-10 -10H10L7 6H-7Z" fill="#fb7257"/>
      <rect x="-12" y="-13" width="24" height="5" rx="2" fill="#fff7e2"/>
    </g>
    <rect x="-8" width="101" height="9" rx="4" fill="#ae6557"/>
    <rect x="-8" width="101" height="5" rx="2.5" fill="#ffc382"/>
    <g transform="translate(51 37)">
      <rect x="-18" y="-22" width="46" height="53" rx="5" fill="#ad6b58"/>
      <rect x="-14" y="-18" width="38" height="44" rx="3" fill="#fff1d4"/>
      <path d="M-11 17V11L2-2L7 4L12 0L21 11V17Z" fill="#60b6bd"/>
      <circle cx="11" cy="-7" r="5" fill="#ffb448"/>
    </g>
  </g>`
}

export function bedroom(petPortrait: string, wall: number, sleeping: boolean): string {
  const color = wallColors[wall] ?? wallColors[0]
  const top = sleeping ? 153 : 182
  const portrait = petPortrait.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 400 255" width="400" height="255" style="display:block;width:100%;height:auto;border-radius:18px">
    <defs>
      <path id="kv-star" d="M0-10L3-3L10-3L5 2L6 9L0 5L-6 9L-5 2L-10-3L-3-3Z"/>
      <path id="kv-fir" d="M0-32L-10-17H-6L-14-6H-9L-16 3H16L9-6H14L6-17H10Z" fill="#409fa7"/>
      <pattern id="kv-paper" width="34" height="34" patternUnits="userSpaceOnUse">
        <path d="M17 7Q18 15 24 17Q18 18 17 27Q16 18 10 17Q16 15 17 7" fill="#fff9de" opacity=".36"/>
        <circle cx="3" cy="3" r="1.5" fill="#fff7df" opacity=".5"/>
      </pattern>
      <pattern id="kv-quilt" width="54" height="38" patternUnits="userSpaceOnUse">
        <rect width="54" height="38" fill="#e24f63"/>
        <path d="M0 0L54 38M0 38L54 0" stroke="#f67678" stroke-width="1.7"/>
        <use href="#kv-star" transform="translate(27 19) scale(.72)" fill="#ffe0a2"/>
      </pattern>
      <radialGradient id="kv-lamp"><stop stop-color="#fff5a9"/><stop offset="1" stop-color="#ffde73" stop-opacity="0"/></radialGradient>
      <linearGradient id="kv-night" x2="0" y2="1">
        <stop stop-color="#0d154c" stop-opacity=".54"/><stop offset="1" stop-color="#301857" stop-opacity=".35"/>
      </linearGradient>
      <linearGradient id="kv-wood" x2="0" y2="1">
        <stop stop-color="#f8ac75"/><stop offset="1" stop-color="#bf634d"/>
      </linearGradient>
    </defs>
    <rect width="400" height="160" fill="${color}"/>
    <rect width="400" height="160" fill="url(#kv-paper)"/>
    <path d="M0 148H400V166H0" fill="#fff1d1"/>
    <rect y="160" width="400" height="95" fill="#edb178"/>
    <path d="M0 177H400M0 201H400M0 231H400M47 160L-29 255M78 160L5 255M330 160L397 255M371 160L450 255" stroke="#d88a64" stroke-width="2"/>
    <ellipse cx="198" cy="220" rx="193" ry="33" fill="#ab5960" opacity=".34"/>
    <ellipse cx="198" cy="217" rx="186" ry="31" fill="#438e94" stroke="#f2ffe1" stroke-width="6"/>
    <ellipse cx="198" cy="216" rx="171" ry="25" fill="none" stroke="#97dcc3" stroke-width="2.5" stroke-dasharray="7 7"/>
    ${windowView(sleeping)}
    ${garland(sleeping)}
    ${bookshelf()}
    ${nightstand(sleeping)}
    <g transform="translate(200 0)">
      <ellipse cy="216" rx="146" ry="22" fill="#512b50" opacity=".36"/>
      <path d="M-98 169V91Q-95 54 -63 62Q0 21 63 62Q95 54 98 91V169Z" fill="url(#kv-wood)" stroke="#ae5d4c" stroke-width="3"/>
      <path d="M-80 126V88Q-79 70 -58 73Q0 37 58 73Q79 70 80 88V126" fill="#ffdc98" stroke="#ffe8b3" stroke-width="5"/>
      ${[-1, 1]
        .map(
          (s) => `<g transform="scale(${s} 1)">
        <rect x="88" y="78" width="17" height="93" rx="6" fill="#c87356"/>
        <circle cx="96" cy="75" r="13" fill="#f6ad66"/>
        <circle cx="96" cy="72" r="8" fill="#ffda87"/>
        <rect x="117" y="204" width="22" height="30" rx="8" fill="#8a4853"/>
      </g>`,
        )
        .join('')}
      <path d="M-99 114Q-94 100 -70 100H70Q94 100 99 114L139 194Q146 214 126 222H-126Q-146 214 -139 194Z" fill="#fdf2d5" stroke="#c76f51" stroke-width="4"/>
      <path d="M-104 128Q0 149 104 128L134 194H-134Z" fill="#92d7d0"/>
      <rect x="-84" y="89" width="168" height="60" rx="26" fill="#ebb891"/>
      <rect x="-84" y="84" width="168" height="59" rx="26" fill="#fff9ed"/>
      <rect x="-77" y="90" width="154" height="47" rx="20" stroke="#ffd199" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
      <ellipse cy="157" rx="55" ry="10" fill="#65587b" opacity=".28"/>
      <g transform="translate(0 ${sleeping ? -5 : 0}) rotate(${sleeping ? -13 : 0} 0 125)">
        <image x="-71" y="25" width="151" height="151" href="${portrait}"/>
        ${sleeping ? '<animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 2;0 0" dur="3s" repeatCount="indefinite"/>' : ''}
      </g>
      <g>
        <path d="M-115 ${top}Q0 ${top - 16} 115 ${top}L147 204Q151 226 127 226H-127Q-151 226 -147 204Z" fill="url(#kv-quilt)"/>
        <path d="M-117 ${top}Q0 ${top - 18} 117 ${top}" fill="none" stroke="#b53f5c" stroke-width="24" stroke-linecap="round"/>
        <path d="M-118 ${top - 2}Q0 ${top - 22} 118 ${top - 2}" fill="none" stroke="#ffefe0" stroke-width="19" stroke-linecap="round"/>
        ${sleeping ? '<animateTransform attributeName="transform" type="translate" values="0 29;0 -2;0 0" dur=".45s"/>' : ''}
      </g>
      <rect x="-148" y="212" width="296" height="15" rx="7" fill="#a54c4a"/>
      <rect x="-148" y="208" width="296" height="13" rx="6" fill="#f59f62"/>
      <use href="#kv-star" transform="translate(0 214)" fill="#fff0b0"/>
    </g>
    ${
      sleeping
        ? `<rect width="400" height="255" fill="url(#kv-night)"/>
      <path d="M40 47a12 12 0 1 0 11 19A15 15 0 0 1 40 47" fill="#fff5a8"/>
      <g fill="#fff7bc">
        <use href="#kv-star" transform="translate(255 78) scale(.55)"/>
        <use href="#kv-star" transform="translate(275 47) scale(.7)"/>
        <use href="#kv-star" transform="translate(256 57) scale(.35)"/>
      </g>`
        : ''
    }
  </svg>`
}
