import { button } from './menus.ts'
import { tunes, type Channel, type preferences } from './music.ts'

export function mixer(mix: ReturnType<typeof preferences>, active: string, muted: boolean, tr: (k: string) => string) {
  const controls = (Object.keys(mix.levels) as Channel[])
    .map((field, i) => {
      const value = mix.levels[field]
      return `<label class="volume"><span>${['💬', '🎵', '✨', '🎙️'][i]} ${tr('volume' + field)}</span><output for="mix-${field}">${value}%</output>
      <input type="range" min="0" max="100" step="1" value="${value}" id="mix-${field}" aria-label="${tr('volume' + field)}" data-channel="${field}"></label>`
    })
    .join('')
  const playlist = ['auto', ...tunes]
    .map((tune, i) =>
      button(
        'tune:' + tune,
        '<b>' +
          ['♫', '🎡', '🏮', '🌈', '🐚'][i] +
          '</b><span>' +
          tr(tune) +
          '</span>' +
          (active === tune && !muted && mix.levels.music ? '<i aria-hidden="true">▂▅▃</i>' : ''),
        (mix.pick === tune ? 'picked ' : '') + 'tune',
        tr(tune),
      ),
    )
    .join('')
  return (
    (muted ? button('unmute', '🔊 ' + tr('unmute'), 'primary') : '') +
    '<div class="faders">' +
    controls +
    '</div><div class="trackList">' +
    playlist +
    '</div>' +
    (muted ? '' : button('voiceTest', '► ' + tr('testVoice'), 'choice'))
  )
}
