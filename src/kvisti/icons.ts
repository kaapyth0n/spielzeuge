const drawings: Record<string, string> = {
  fly: '<path fill="#8deafa" d="M24 37Q8 38 3 8L18 15Q24 17 24 23Q24 17 30 15L45 8Q40 38 24 37Z"/><path d="M7 21l8 3m26-3-8 3" fill="none"/><path d="M24 16l4 7 8 1-6 6 1 8-7-4-7 4 1-8-6-6 8-1z" fill="#ff98cc"/>',
  land: '<path fill="#9adfff" d="M18 5h12v15h10L24 36 8 20h10Z"/><path d="M7 42h34"/>',
  sound:
    '<path fill="#9d7afb" d="M17 33V10L40 5V29H35V15L22 18V33Z"/><ellipse fill="#ff83bf" cx="14" cy="35" rx="8" ry="7"/><ellipse fill="#ffcb44" cx="32.5" cy="30" rx="8" ry="7"/>',
  map: '<path fill="#66dda0" d="M4 13 17 7 31 12 44 6v29l-13 6-14-5-13 6Z"/><path fill="#fff3a7" d="M17 7v29l14 5V12Z"/><path d="M6 33Q17 22 21 29t16-7" stroke="white" fill="none" stroke-dasharray="3 5"/><path fill="#ff5177" d="M40 13q0 6-10 15-10-10-10-15a10 10 0 1 1 20 0Z"/><circle fill="#fff" cx="30" cy="13" r="3.6" stroke="none"/>',
  wardrobe:
    '<path fill="#b093ff" d="M16 7Q24 20 32 7q8 1 13 11l-8 7-4-4v20H15V21l-4 4-8-7Q8 8 16 7Z"/><path fill="#fff" stroke="none" d="M24 33c-15-9-5-16 0-11 5-5 15 2 0 11Z"/>',
  garage:
    '<path fill="#a2edff" d="m8 24 6-14q10-3 20 0l6 14Z"/><path d="M11 33v6m26-6v6" stroke-width="8"/><rect x="4" y="21" width="40" height="14" rx="6" fill="#ff6168"/><path d="M5 19H3m42 0h-2M20 30h8"/><path d="M11 28h2m22 0h2" stroke="#fffacc" stroke-width="5"/>',
  pets: '<g fill="#ffb452"><ellipse cx="9" cy="21" rx="5" ry="6" transform="rotate(-24 9 21)"/><ellipse cx="18" cy="12" rx="5" ry="7"/><ellipse cx="31" cy="12" rx="5" ry="7"/><ellipse cx="40" cy="21" rx="5" ry="6" transform="rotate(24 40 21)"/><path d="M10 36C10 30 18 21 24 21S38 30 38 36 32 43 24 40Q10 45 10 36Z"/></g><path stroke="#fffadf" d="m17 32 3-3"/>',
  friends:
    '<g fill="#5ed5fb"><path d="M4 40v-4a14 14 0 0 1 28 0v4Z"/><circle cx="18" cy="15" r="10"/></g><g fill="#ff8db1"><path d="M23 41v-4a11 11 0 0 1 22 0v4Z"/><circle cx="34" cy="21" r="8"/></g><path d="M15 15v1m6-1v1m10 5v1m6-1v1"/>',
  quest:
    '<rect x="8" y="7" width="32" height="37" rx="5" fill="#ffa849"/><rect x="12" y="12" width="24" height="27" rx="2" fill="#fffbeb" stroke="none"/><rect x="17" y="4" width="14" height="9" rx="3" fill="#a3d8ff"/><path d="m17 26 5 5 10-11" stroke="#28b586" stroke-width="5"/>',
  gift: '<path d="M23 17C-1 16 11-7 24 14 37-7 49 16 25 17" fill="#ffd643"/><rect x="7" y="17" width="34" height="26" rx="4" fill="#ff557d"/><rect x="4" y="15" width="40" height="9" rx="3" fill="#ff87a2"/><rect x="20" y="15" width="8" height="28" fill="#ffda54" stroke-width="2"/>',
  photo:
    '<path fill="#68cffe" d="M4 18q0-5 6-5h4l4-6h12l4 6h4q6 0 6 6v16q0 6-6 6H10q-6 0-6-6Z"/><circle cx="24" cy="26" r="10" fill="white"/><circle cx="24" cy="26" r="5" fill="#8973dc"/><path stroke="white" d="M37 19h1"/>',
  emotes:
    '<circle cx="24" cy="24" r="20" fill="#ffda54"/><path d="M16 19v3m14-1 3-2m-3 2 3 1M16 29q9 11 17 0" fill="none"/><path d="M8 17q2-6 8-8" stroke="#fffaca" fill="none"/>',
  help: '<path d="M14 16a10 10 0 1 1 16 8l-6 4v2M24 39v-1" fill="none" stroke-width="5"/>',
  mute: '<path fill="currentColor" d="M6 18h8L24 9v30L14 30H6Z"/><path d="M31 17q6 7 0 14m6-20q11 13 0 26" fill="none" stroke-width="4"/>',
  unmute:
    '<path fill="currentColor" d="M6 18h8L24 9v30L14 30H6Z"/><path d="m32 18 11 12m0-12L32 30" stroke-width="4"/>',
  boost: '<path fill="#ffeb52" d="M29 2 7 28h13l-2 17 23-26H28Z"/>',
  jump: '<path fill="white" d="M16 39V24H6Q4 24 6 21L21 5Q24 2 27 5L42 21Q44 24 42 24H32V39Q32 43 28 43H20Q16 43 16 39Z"/>',
  star: '<path fill="#ffd13c" stroke="#d68126" d="m24 3 7 13 14 3-10 10 2 15-13-7-13 7 2-15L3 19l14-3Z"/><path d="m12 21 7-1 4-8" stroke="white" fill="none"/>',
  exit: '<path d="M39 36v-7q0-7-8-7H9m13 13L9 22 22 9" stroke-width="5" fill="none"/>',
}
const signs: Record<string, string> = {
  spawn: '🏘️',
  tree: '🌟',
  hospital: '🏥',
  fish: '🎣',
  home: '🏡',
  mall: '🛍️',
  park: '☁️',
  race: '🏁',
  wedding: '💐',
  games: '🎮',
  advent: '🎁',
  ride: '🐾',
  walk: '👟',
  plane: '✈️',
  dance: '🕺',
  wave: '👋',
  duel: '🏆',
  match: '❌',
  add: '💜',
  light: '✨',
  heal: '🩹',
  sleep: '🌙',
  leave: '🚪',
  bath: '🛁',
  soap: '🫧',
  rinse: '🚿',
  decorate: '🛋️',
  sofa: '🛋️',
  bookcase: '📚',
  theatre: '🎭',
  piano: '🎹',
  aquarium: '🐠',
  flowers: '🌷',
  cake: '🍰',
  telescope: '🔭',
  disco: '🪩',
  empty: '✕',
  jobs: '⭐',
  bay: '🏝️',
  grove: '🏮',
  lab: '⚗️',
  parlour: '🍨',
  studio: '🃏',
  playhouse: '🎭',
  pairs: '🃏',
  scoop: '🍦',
  machine: '⚗️',
}
export function icon(name: string) {
  if (drawings[name])
    return (
      '<svg aria-hidden="true" viewBox="0 0 48 48" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round">' +
      drawings[name] +
      '</svg>'
    )
  return '<span aria-hidden="true" class="ico">' + (signs[name] || '') + '</span>'
}
