export const img = (url: string, style = '') => '<img alt="" class="' + style + '" src="' + url + '">'
export function button(action: string, label: string, style = '', aria = '') {
  return (
    '<button data-do="' +
    action +
    '" class="' +
    style +
    '" ' +
    (aria ? 'aria-label="' + aria + '" title="' + aria + '"' : '') +
    '>' +
    label +
    '</button>'
  )
}
