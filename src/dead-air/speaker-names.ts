import { lang, t } from './ui'
import { contacts } from './story'
import { exchange } from './cab-lines'

export const speakerNames = () => ({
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
  lada: t('Лада', 'Lada', 'Lada'),
  warden: t('Смотритель', 'Wächter', 'Warden'),
  kira: contacts[2][0][lang],
  vega: contacts[0][0][lang],
})
