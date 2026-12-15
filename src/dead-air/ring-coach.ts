import type { Cue } from './ring-log'
import type { Lang } from './engine'
import { line } from './story'

const hints = {
  pulse: line(
    'Красная полоса замирает. Выйди из неё по диагонали или перескочи рывком.',
    'Das rote Feld bleibt stehen. Weiche diagonal oder mit einem Sprint aus.',
    'The red strip locks in place. Move diagonally out, or dash through it.'
  ),
  throw: line(
    'Захват. Оставь шаг между вами. Вернись с ударом после промаха.',
    'Griff. Halte einen Schritt Abstand und schlag nach dem Fehlgriff zurück.',
    'Throw. Stay a step away. Come back in as the grab misses.'
  ),
  guard: line(
    'Блок сломан. Отпусти защиту на разрыве дистанции.',
    'Deckung gebrochen. Löse den Block, sobald Abstand da ist.',
    'Guard broken. When you get some space, release your guard.'
  ),
  sweep: line(
    'Подсечка. Взлетай на замахе, на спуске жми A.',
    'Feger. Spring beim Ausholen und drücke im Fallen A.',
    'Sweep. Jump on the windup, then press A on the way down.'
  ),
  launch: line(
    'Апперкот. Отойди до замаха, затем вернись за ответом.',
    'Aufwärtshaken. Geh vorher zurück und nutze die Lücke.',
    'Uppercut. Step back early, then close in as the arm falls.'
  ),
  overhead: line(
    'Удар сверху. Дай сопернику приземлиться перед тобой.',
    'Angriff von oben. Lass den Gegner vor dir landen.',
    'Diving kick. Make them land just short.'
  ),
  run: line(
    'Рывок. На красный прыгай. На жёлтый можно отразить.',
    'Ansturm. Bei Rot springen, bei Gelb parieren.',
    'Rush. Jump on red. A yellow flash can be parried.'
  ),
  punish: line(
    'Контрудар. Задержи второе нажатие, дай противнику раскрыться.',
    'Konter. Warte vor dem zweiten Schlag, bis die Deckung fällt.',
    'Counter. Delay the follow-up until their guard opens.'
  ),
  fury: line(
    'Смотритель разворачивается. Уйди с линии и дождись обратного прохода.',
    'Der Wächter wendet. Weiche aus und warte auf den Rückweg.',
    'The Warden turns. Leave the lane and wait for the return.'
  ),
  normal: line(
    'Поймай жёлтую вспышку кнопкой B или смени полосу заранее.',
    'Bei Gelb B drücken oder vorher die Spur wechseln.',
    'Press B on yellow or change lanes early.'
  ),
  duel: line(
    'Когда метка станет жёлтой, нажми ↓. На отражении ответь кнопкой A.',
    'Bei Gelb ↓, nach der Parade mit A kontern.',
    'Tap ↓ on yellow, then press A to counter.'
  ),
  link: line(
    'Следующий удар пришёл в ритм. После попадания отпусти A и пробуй B.',
    'Der Treffer saß im Takt. Lass nach dem Treffer A los und versuch B.',
    'That hit was on beat. Release A after contact and try B.'
  ),
  save: line(
    'Помощь. Вдвоём рядом с павшим поднимете его быстрее.',
    'Rettung. Zu zweit helft ihr dem Gefallenen schneller hoch.',
    'Rescue. Two helpers can get a fallen teammate up faster.'
  ),
  finish: line(
    'Конец раунда. Разбери последние секунды.',
    'Rundenende. Schau dir die letzten Sekunden an.',
    'End of the round. Review the last few seconds.'
  ),
  friend: line(
    'Следи за дистанцией между бойцами и моментом, когда цель меняется.',
    'Achte auf den Abstand und den Zielwechsel.',
    'Watch the spacing and the moment the target changes.'
  ),
  landed: line(
    'Твоё попадание. Сравни дистанцию до замаха и в момент контакта.',
    'Dein Treffer. Vergleiche den Abstand vor dem Schlag und beim Kontakt.',
    'Your hit. Compare the gap before the swing and at contact.'
  ),
}
export function advice(cue: Cue, duel: boolean, slot: number) {
  if (cue.kind === 'save') return hints.save
  if (cue.kind === 'final') return hints.finish
  if (cue.kind === 'pulse' && cue.source < 0) return hints.pulse
  if (cue.owned) return cue.kind === 'link' ? hints.link : hints.landed
  if (cue.target !== slot) return hints.friend
  if (!duel) return cue.kind === 'fury' ? hints.fury : hints.normal
  if (cue.kind === 'normal' || cue.kind === 'link') return hints.duel
  return cue.kind in hints ? hints[cue.kind as keyof typeof hints] : hints.duel
}
export function quickTip(cue: Cue | undefined, duel: boolean, lang: Lang) {
  if (!cue) return hints.finish[lang]
  const kind = cue.kind
  if (kind === 'pulse') return (cue.owned ? hints.landed : cue.source >= 0 ? hints.friend : hints.pulse)[lang]
  if (!duel) return kind === 'fury' ? hints.fury[lang] : hints.normal[lang]
  if (kind === 'normal' || kind === 'link') return hints.duel[lang]
  return kind in hints ? hints[kind as keyof typeof hints][lang] : hints.duel[lang]
}
