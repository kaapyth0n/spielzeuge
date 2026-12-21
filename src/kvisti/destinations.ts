import { icon } from './icons.ts'
import type { button } from './menus.ts'

// Tiny travel posters repeat the silhouettes and colours of the two islands.
const bay =
  '<path fill="#65dced" d="M0 49H132V93H0Z"/><circle fill="#ffef80" cx="98" cy="24" r="13"/><ellipse fill="#ffd47a" cx="61" cy="63" rx="47" ry="12"/><path stroke="#a56033" stroke-width="8" d="M40 60Q43 38 32 26"/><path fill="#14a66f" d="M31 25Q15 16 6 36L29 27Q16 32 22 47L33 27Q46 27 53 39Q54 22 36 22Q51 19 58 27Q54 10 34 19Q28 9 18 12Z"/><path fill="#fffdf4" d="M66 58L70 25H84L88 58Z"/><path fill="#ed4564" d="M68 39H86L87 47H67ZM65 23L77 12L89 23Z"/><path fill="#37508e" d="M68 30H86V34H68ZM74 58V50H80V58Z"/><rect x="70" y="23" width="13" height="7" fill="#ffec62"/><path stroke="white" stroke-width="3" d="M13 72H25M44 76H67M104 69H125"/>'
const grove =
  '<circle fill="#fff4b1" cx="88" cy="22" r="16"/><path fill="#664693" d="M0 44L22 26L46 48L78 37L119 25L132 51V90H0Z"/><ellipse fill="#509698" cx="65" cy="77" rx="76" ry="21"/><path stroke="#542f52" stroke-width="6" d="M25 67L30 29M106 68L104 41"/><g fill="#e676b7"><circle cx="15" cy="39" r="14"/><circle cx="37" cy="31" r="16"/><circle cx="98" cy="43" r="14"/><circle cx="116" cy="37" r="14"/></g><g fill="#ffb5d7"><circle cx="22" cy="22" r="18"/><circle cx="104" cy="28" r="10"/></g><path stroke="#fe5a66" stroke-width="5" d="M49 66V37M82 66V37M38 40H93"/><path stroke="#341f5b" stroke-width="6" d="M37 34Q66 39 94 34"/><path stroke="#fff390" stroke-dasharray="1 9" stroke-linecap="round" stroke-width="5" d="M7 56L23 45M49 43Q66 57 82 43M98 62L121 52M65 70L47 63"/>'
export function destinations(tr: (k: string) => string, btn: typeof button, records: number[]) {
  const posters = ['bay', 'grove']
    .map((key, i) =>
      btn(
        'travel:' + key,
        '<svg viewBox="0 0 132 82" aria-hidden="true">' +
          [bay, grove][i] +
          '</svg><strong>' +
          tr(key) +
          '</strong><small>' +
          (records[i]
            ? '🏆 ' + (records[i] / 10).toFixed(1) + ' s'
            : (i ? '✨ ' : '🐚 ') + tr(i ? 'fireflies' : 'shells')) +
          '</small>',
      ),
    )
    .join('')
  const homes = ['lab', 'parlour', 'studio', 'playhouse']
    .map((place, i) => btn('house:' + i, icon(place) + '<b>' + tr(place) + '</b>'))
    .join('')
  return (
    '<div class="posters">' +
    posters +
    '</div><div class="houses" role="group" aria-label="' +
    tr('visit') +
    '">' +
    homes +
    '</div>'
  )
}
