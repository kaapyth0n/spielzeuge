import { translations } from './voice-lines'
import type { Lang } from './engine'
import { words } from './street-art'
export const styleName = (i: number, lang: Lang) =>
  [
    words(lang, 'Сквозняк', 'Durchzug', 'Slipstream'),
    words(lang, ...translations('champ-catapult')),
    words(lang, 'Ласточка', 'Schwalbe', 'Swallow'),
  ][i % 3]
export const styleHint = (i: number, lang: Lang) =>
  [
    words(
      lang,
      'Пройди насквозь. Развернись для удара.',
      'Durchstoßen, umdrehen und zuschlagen.',
      'Pass through. Turn for the next hit.'
    ),
    words(
      lang,
      'Брось спиной в стену или в толпу.',
      'Gegen die Wand oder in die Menge werfen.',
      'Toss them into the wall or crowd.'
    ),
    words(
      lang,
      'Взлети следом. Добей в воздухе кнопкой A.',
      'Mit abheben. In der Luft noch einmal A.',
      'Rise with them. Tap A in midair.'
    ),
  ][i % 3]
