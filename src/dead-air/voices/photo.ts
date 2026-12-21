import { forRecording } from './recording'

export const linesPhoto = [
  {
    id: 'photo-open',
    speaker: 'guide',
    ru: 'Снять кадр',
    de: 'Fotomodus',
    en: 'Photo mode',
    ...(forRecording && {
      spoken: { de: 'Der Fotomodus.', ru: 'Снять кадр.', en: 'Photo mode.' },
    }),
  },
  {
    id: 'photo-help',
    speaker: 'guide',
    ru: 'Коснись точки фокусировки. Потяни, чтобы повернуть камеру. Сведи два пальца или прокрути колесо, чтобы изменить расстояние.',
    de: 'Tippe zum Scharfstellen, ziehe zum Drehen. Zoome mit zwei Fingern oder dem Mausrad.',
    en: 'Tap to focus, drag to orbit. Pinch or scroll to zoom.',
  },
  {
    id: 'photo-aurora',
    speaker: 'guide',
    ru: 'Аврора',
    de: 'Aurora',
    en: 'Aurora',
    ...(forRecording && {
      spoken: { de: 'Der Filter Aurora.', ru: 'Аврора.', en: 'Aurora.' },
    }),
  },
  {
    id: 'photo-ultraviolet',
    speaker: 'guide',
    ru: 'Ультрафиолет',
    de: 'Ultraviolett',
    en: 'Ultraviolet',
    ...(forRecording && {
      spoken: { ru: 'Ультрафиолет.', de: 'Ultraviolett.', en: 'Ultraviolet.' },
    }),
  },
  {
    id: 'photo-scarlet',
    speaker: 'guide',
    ru: 'Кармин',
    de: 'Karmin',
    en: 'Carmine',
    ...(forRecording && {
      spoken: { de: 'Der karminrote Filter.', ru: 'Кармин.', en: 'Carmine.' },
    }),
  },
  {
    id: 'photo-summer',
    speaker: 'guide',
    ru: 'Лето 89',
    de: 'Sommer 89',
    en: 'Summer 89',
    ...(forRecording && {
      spoken: { ru: 'Лето восемьдесят девятого.', de: 'Sommer neunundachtzig.', en: 'Summer of eighty-nine.' },
    }),
  },
  {
    id: 'photo-portrait',
    speaker: 'guide',
    ru: 'Портрет',
    de: 'Porträt',
    en: 'Portrait',
    ...(forRecording && {
      spoken: { ru: 'Портрет.', de: 'Porträt.', en: 'Portrait.' },
    }),
  },
  {
    id: 'photo-wide',
    speaker: 'guide',
    ru: 'Панорама',
    de: 'Panorama',
    en: 'Panorama',
    ...(forRecording && {
      spoken: { de: 'Das ist die Panoramaansicht.', ru: 'Панорама.', en: 'Panorama mode.' },
    }),
  },
  {
    id: 'photo-chase',
    speaker: 'guide',
    ru: 'За героем',
    de: 'Verfolgung',
    en: 'Chase cam',
    ...(forRecording && {
      spoken: { ru: 'За героем.', de: 'Verfolgung.', en: 'Chase cam.' },
    }),
  },
  {
    id: 'photo-orbit',
    speaker: 'guide',
    ru: 'Вокруг героя',
    de: 'Umlauf',
    en: 'Orbit',
    ...(forRecording && {
      spoken: { de: 'Die Kamera kreist um dich.', ru: 'Вокруг героя.', en: 'Orbit.' },
    }),
  },
  {
    id: 'photo-left',
    speaker: 'guide',
    ru: 'Повернуть влево',
    de: 'Nach links drehen',
    en: 'Orbit left',
    ...(forRecording && {
      spoken: { ru: 'Повернуть влево.', de: 'Nach links drehen.', en: 'Orbit left.' },
    }),
  },
  {
    id: 'photo-in',
    speaker: 'guide',
    ru: 'Приблизить',
    de: 'Näher heran',
    en: 'Zoom in',
    ...(forRecording && {
      spoken: { de: 'Näher heran.', ru: 'Приблизить.', en: 'Zoom in.' },
    }),
  },
  {
    id: 'photo-out',
    speaker: 'guide',
    ru: 'Отдалить',
    de: 'Weiter weg',
    en: 'Zoom out',
    ...(forRecording && {
      spoken: { ru: 'Отдалить камеру.', de: 'Weiter weg.', en: 'Zoom out.' },
    }),
  },
  {
    id: 'photo-right',
    speaker: 'guide',
    ru: 'Повернуть вправо',
    de: 'Nach rechts drehen',
    en: 'Orbit right',
    ...(forRecording && {
      spoken: { ru: 'Повернуть вправо.', de: 'Nach rechts drehen.', en: 'Orbit right.' },
    }),
  },
  {
    id: 'photo-down',
    speaker: 'guide',
    ru: 'Кадр ниже',
    de: 'Ausschnitt nach unten',
    en: 'Frame lower',
    ...(forRecording && {
      spoken: { ru: 'Кадр ниже.', de: 'Ausschnitt nach unten.', en: 'Frame lower.' },
    }),
  },
  {
    id: 'photo-up',
    speaker: 'guide',
    ru: 'Кадр выше',
    de: 'Ausschnitt nach oben',
    en: 'Frame higher',
    ...(forRecording && {
      spoken: { ru: 'Кадр выше.', de: 'Ausschnitt nach oben.', en: 'Frame higher.' },
    }),
  },
  {
    id: 'photo-reset',
    speaker: 'guide',
    ru: 'Вернуть ракурс',
    de: 'Winkel zurücksetzen',
    en: 'Reset view',
    ...(forRecording && {
      spoken: { ru: 'Вернуть исходный ракурс.', de: 'Winkel zurücksetzen.', en: 'Reset view.' },
    }),
  },
  {
    id: 'photo-unavailable',
    speaker: 'guide',
    ru: 'Кадр недоступен',
    de: 'Foto nicht verfügbar',
    en: 'Photo unavailable',
    ...(forRecording && {
      spoken: { de: 'Das Foto ist nicht verfügbar.', ru: 'Кадр недоступен.', en: 'Photo unavailable.' },
    }),
  },
  {
    id: 'photo-saved',
    speaker: 'guide',
    ru: 'Кадр готов',
    de: 'Aufnahme bereit',
    en: 'Shot ready',
    ...(forRecording && {
      spoken: { ru: 'Кадр готов.', de: 'Aufnahme bereit.', en: 'Shot ready.' },
    }),
  },
  {
    id: 'photo-failed',
    speaker: 'guide',
    ru: 'Не удалось записать кадр',
    de: 'Bild konnte nicht gespeichert werden',
    en: 'Could not save frame',
    ...(forRecording && {
      spoken: {
        de: 'Das Bild konnte nicht gespeichert werden.',
        ru: 'Не удалось записать кадр.',
        en: 'Could not save frame.',
      },
    }),
  },
  {
    id: 'photo-focus',
    speaker: 'guide',
    ru: 'Фокус',
    de: 'Fokus',
    en: 'Focus',
    ...(forRecording && {
      spoken: { de: 'Der Fokus.', ru: 'Фокус.', en: 'Focus.' },
    }),
  },
  {
    id: 'photo-dimensions',
    speaker: 'guide',
    ru: '×',
    de: '×',
    en: '×',
    ...(forRecording && {
      spoken: { ru: 'На.', de: 'Mal.', en: 'By.' },
    }),
  },
  {
    id: 'photo-aperture',
    speaker: 'guide',
    ru: 'ƒ',
    de: 'ƒ',
    en: 'ƒ',
    ...(forRecording && {
      spoken: { ru: 'Диафрагма.', de: 'Die Blende.', en: 'Aperture.' },
    }),
  },
] as const
