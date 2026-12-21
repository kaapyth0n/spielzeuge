import { translations } from './voice-lines'
import { lang, t } from './ui'
import { contacts } from './story'
import { exchange } from './cab-lines'

export const speakerNames = () => ({
  mother: t('Мама Руслана', 'Ruslans Mutter', 'Ruslan’s mum'),
  rita: t('Рита', 'Rita', 'Rita'),
  recordlock: t('Эхо · шлюз', 'Echo · Schleuse', 'Echo · Lock'),
  recorddock: t('Эхо · причал', 'Echo · Kai', 'Echo · Quay'),
  recordhall: t('Эхо · зал', 'Echo · Saal', 'Echo · Auditorium'),
  medic: t('Врач', 'Ärztin', 'Doctor'),
  projectionist: t('Киномеханик', 'Filmvorführer', 'Projectionist'),
  stevedore: t('Докер', 'Hafenarbeiter', 'Dock worker'),
  tamara: exchange[0].caller[lang],
  raf: exchange[1].caller[lang],
  yun: exchange[2].caller[lang],
  sol: contacts[3][0][lang],
  grom: contacts[4][0][lang],
  nika: contacts[5][0][lang],
  vera: t('Вера', 'Vera', 'Vera'),
  ruslan: contacts[1][0][lang],
  lada: t(...translations('bus-stop-lada')),
  warden: t('Смотритель', 'Wächter', 'Warden'),
  kira: contacts[2][0][lang],
  vega: contacts[0][0][lang],
})
