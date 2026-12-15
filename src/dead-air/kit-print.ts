import { unpack } from './kit'

// Ink drawing for the workshop glass. The printed chassis stays visible
// on machines without WebGL, and while the garage is loading.
export function bikePrint(code: number, stars: number) {
  const [drive, field, bank] = unpack(code)
  const wheel = (x: number) => `<g transform="translate(${x} 123)">
    <circle r="42" fill="#0c0919" stroke="#40334f" stroke-width="2"/>
    <circle r="37" fill="none" stroke="#392642" stroke-width="6" stroke-dasharray="2 4"/>
    <circle r="29" fill="#160f29" stroke="#ff5579" stroke-width="3"/>
    <circle r="24" fill="#20162b" stroke="#51e9f6"/>
    ${Array.from(
      { length: 8 },
      (_, j) => '<path transform="rotate(' + 45 * j + ')" fill="#775e96" d="M-3-24H3L7-18 3 0H0L2-16Z"/>'
    ).join('')}
    <circle r="13" stroke="#9a93ab" stroke-width="5"/>
    <circle r="6" fill="#312842" stroke="#e5849d"/>
  </g>`
  return `<svg viewBox="0 0 360 184" aria-hidden="true">
    <defs><pattern id="k-grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 0H18V18" stroke="#8973b942" fill="none"/></pattern>
      <linearGradient id="k-red" x2="0" y2="1"><stop stop-color="#ffac76"/><stop offset=".28" stop-color="#fc486f"/><stop offset=".84" stop-color="#bf133d"/><stop offset="1" stop-color="#501143"/></linearGradient>
    </defs>
    <rect x="-280" width="930" height="185" fill="url(#k-grid)"/>
    <path d="M-220 146H600M-220 157H600M-220 174H600" stroke="#e462ad4d"/>
    <ellipse cx="174" cy="164" rx="161" ry="10" fill="#100b23"/>
    ${wheel(69)}${wheel(286)}
    <g stroke-linejoin="round" stroke="#100d24" stroke-width="3">
      <path d="M44 61L153 91 198 56 239 58 208 126 167 135 115 119 69 126 63 118 106 86Z" fill="#352b42"/>
      <path d="M69 122L160 110M102 60L161 113 223 61" fill="none" stroke="#7c7997" stroke-width="9"/>
      <path d="M237 37L288 124" stroke="#ccb8f3" stroke-width="11"/>
      <path d="M237 50L281 117" stroke="#51334a" stroke-width="5"/>
      <path d="M181 68L221 24H240L264 53 240 86 222 119 199 137 144 132 134 120 186 113 204 89 163 83 125 91 88 75 18 54 17 40 83 46 117 62Z" fill="url(#k-red)"/>
      <path d="M235 26L248 12 275 39 268 46Z" fill="#564477"/>
      <path d="M222 35L260 29 284 49 268 84 228 73Z" fill="url(#k-red)"/>
      <path d="M282 48L276 65 254 53Z" fill="#a9ffff" stroke="#fff2bf" stroke-width="2"/>
      <path d="M250 27L217 19 202 27" stroke="#776487" stroke-width="6" fill="none"/>
      <path d="M210 33L167 62 113 57 96 39H70L94 65 157 74Z" fill="#1a142f"/>
      <path d="M52 111L137 106 153 117 60 128 38 118Z" fill="#6a5373"/>
      <path d="M62 116L134 111" stroke="#69eff4"/>
      <path d="M246 94L278 74 312 86 328 109 291 94 269 91Z" fill="#ec3d75"/>
      <path d="M21 51L76 67" stroke="#fffa86" stroke-width="4"/>
      <path d="M217 47L178 66 219 55Z M69 50L98 58 102 64Z" fill="#ffedc7" stroke="none"/>
    </g>
    <g transform="translate(164 96)">
      <circle r="24" stroke="#0a0b1d" stroke-width="5" fill="#2c2340"/>
      ${
        drive === 1
          ? '<g fill="none" stroke="#ffc966" stroke-width="3"><ellipse rx="22" ry="13" transform="rotate(-37)"/><ellipse rx="22" ry="13" transform="rotate(37)"/></g><circle r="6" fill="#feeec9"/>'
          : drive === 2
          ? '<rect x="-18" y="-15" width="36" height="26" rx="6" fill="#d5792e"/><path d="M-12-14V9M-6-14V9M0-14V9M6-14V9M12-14V9M4 10V18A5 5 0 1 1-6 18" stroke="#ffcb6e" stroke-width="4" fill="none"/>'
          : '<circle r="13" fill="none" stroke="#7d6896" stroke-width="4"/>'
      }
    </g>
    ${
      field
        ? '<g fill="#182344" stroke="#55ecfa" stroke-width="3" transform="translate(221 67)">' +
          (field === 1
            ? '<path d="M0-15L14-8 11 6 0 16-11 6-14-8Z"/><path d="M0-11V11"/>'
            : '<circle r="5"/><path d="M-9-9Q-18 0-9 9M9-9Q18 0 9 9M-14-14Q-28 0-14 14M14-14Q28 0 14 14" fill="none"/>') +
          '</g>'
        : ''
    }
    ${
      bank
        ? '<g transform="translate(20 22)" stroke="#a5a2c4"><rect width="53" height="27" rx="4" fill="#17152a"/>' +
          [6, 20, 34]
            .map(
              (x) =>
                '<rect x="' +
                x +
                '" y="6" width="10" height="15" rx="' +
                (bank === 1 ? 2 : 5) +
                '" fill="' +
                (bank === 1 ? '#fb6ccf' : '#9277ff') +
                '"/>'
            )
            .join('') +
          '</g>'
        : ''
    }
    ${[0, 1, 2]
      .map((j) =>
        stars & (1 << j)
          ? '<path transform="translate(' +
            (90 + 14 * j) +
            ' 72)" fill="' +
            ['#69ffe5', '#ffbd53', '#ff6ead'][j] +
            '" d="M0-6L2-2H6L3 1 4 6 0 3-4 6-3 1-6-2H-2Z"/>'
          : ''
      )
      .join('')}
  </svg>`
}
