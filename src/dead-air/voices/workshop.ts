import { forRecording } from './recording'

export const linesWorkshop = [
  {
    id: 'slot-custom',
    speaker: 'guide',
    ru: 'Своя схема',
    de: 'Eigene Wahl',
    en: 'Custom',
    ...(forRecording && {
      spoken: { ru: 'Своя сборка.', de: 'Eigene Ausrüstung.', en: 'Custom build.' },
    }),
  },
  {
    id: 'slot-route',
    speaker: 'guide',
    ru: 'Совмести три модуля под свой маршрут.',
    de: 'Wähle die Module passend zu deiner Route.',
    en: 'Mix modules to suit your route.',
  },
  {
    id: 'slot-base',
    speaker: 'guide',
    ru: 'База',
    de: 'Serie',
    en: 'Stock',
    ...(forRecording && {
      spoken: { ru: 'Базовая сборка.', de: 'Serienausstattung.', en: 'Stock build.' },
    }),
  },
  {
    id: 'slot-keep',
    speaker: 'guide',
    ru: 'Обычные правила. Купленные улучшения сохраняются в любой сборке.',
    de: 'Normale Regeln. Gekaufte Upgrades gelten für alle Kombinationen.',
    en: 'Standard rules. Purchased upgrades stay active in every build.',
  },
  {
    id: 'slot-courier',
    speaker: 'guide',
    ru: 'Курьер',
    de: 'Kurier',
    en: 'Courier',
    ...(forRecording && {
      spoken: { ru: 'Сборка «Курьер».', de: 'Ausrüstung für Kuriere.', en: 'Courier build.' },
    }),
  },
  {
    id: 'slot-jobs',
    speaker: 'guide',
    ru: 'Оставь приманку перед поворотом. Заряди дубль в заносе и смани погоню снова.',
    de: 'Köder vor der Kurve setzen. Im Drift nachladen und die Verfolger erneut ablenken.',
    en: 'Drop a decoy before the bend. Recharge in a drift and mislead the pursuit again.',
  },
  {
    id: 'slot-escort',
    speaker: 'guide',
    ru: 'Эскорт',
    de: 'Geleit',
    en: 'Escort',
    ...(forRecording && {
      spoken: { ru: 'Сборка «ЭскОрт».', de: 'Ausrüstung fürs Geleit.', en: 'Escort build.' },
    }),
  },
  {
    id: 'slot-crew',
    speaker: 'guide',
    ru: 'Подтяни группу на бегу. Повторным импульсом прикрой хвост на выходе из метро.',
    de: 'Die Gruppe im Sprint mitziehen. Am Ausgang mit dem zweiten Puls Nachzügler schützen.',
    en: 'Tow the group at a sprint. Use a second pulse to protect the stragglers leaving the metro.',
    ...(forRecording && {
      spoken: { ru: 'Подтяни группу на бегу. На выходе из метро прикрой хвост повторным импульсом.' },
    }),
  },
  {
    id: 'slot-shade',
    speaker: 'guide',
    ru: 'Тень',
    de: 'Schatten',
    en: 'Shade',
    ...(forRecording && {
      spoken: { ru: 'Сборка «Тень».', de: 'Ausrüstung Schatten.', en: 'Shade build.' },
    }),
  },
  {
    id: 'slot-weak',
    speaker: 'guide',
    ru: 'Оставь маяк у люка Смотрителя, дождись замаха и уйди в фазу. Старайся действовать ночью.',
    de: 'Köder an der Luke platzieren, den Schlag abwarten und in die Phase wechseln. Nutze die Nacht.',
    en: 'Plant the decoy by the Warden’s hatch. Wait for the windup, then phase away. Phase lasts longer at night.',
  },
  {
    id: 'slot-duel',
    speaker: 'guide',
    ru: 'Дуэль',
    de: 'Duell',
    en: 'Duel',
    ...(forRecording && {
      spoken: { ru: 'Сборка «Дуэль».', de: 'Ausrüstung fürs Duell.', en: 'Duel build.' },
    }),
  },
  {
    id: 'slot-parry',
    speaker: 'guide',
    ru: 'Парируй первый удар вручную. Зеркало поймает второй. Перед третьим включи фазу.',
    de: 'Ersten Treffer parieren. Den zweiten fängt der Spiegel ab. Kurz vor dem dritten in die Phase wechseln.',
    en: 'Parry the first hit manually. Let the mirror catch the second. Phase just before the third.',
  },
  {
    id: 'slot-power-0',
    speaker: 'guide',
    ru: 'Тяга Штатная',
    de: 'Antrieb Serie',
    en: 'Drive Stock',
    ...(forRecording && {
      spoken: { ru: 'Штатная тяга.', de: 'Serienantrieb.', en: 'Standard drive.' },
    }),
  },
  {
    id: 'slot-power-1',
    speaker: 'guide',
    ru: 'Тяга Гироскоп',
    de: 'Antrieb Kreisel',
    en: 'Drive Gyro',
    ...(forRecording && {
      spoken: { ru: 'Тяга с гироскопом.', de: 'Antrieb mit Kreisel.', en: 'Gyro drive.' },
    }),
  },
  {
    id: 'slot-power-2',
    speaker: 'guide',
    ru: 'Тяга Лебёдка',
    de: 'Antrieb Winde',
    en: 'Drive Winch',
    ...(forRecording && {
      spoken: { ru: 'Тяга с лебёдкой.', de: 'Antrieb mit Winde.', en: 'Winch drive.' },
    }),
  },
  {
    id: 'slot-pulse-0',
    speaker: 'guide',
    ru: 'Импульс Штатный',
    de: 'Puls Serie',
    en: 'Pulse Stock',
    ...(forRecording && {
      spoken: { ru: 'Обычный импульс.', de: 'Normaler Puls.', en: 'Basic pulse.' },
    }),
  },
  {
    id: 'slot-pulse-1',
    speaker: 'guide',
    ru: 'Импульс Зеркало',
    de: 'Puls Spiegel',
    en: 'Pulse Mirror',
    ...(forRecording && {
      spoken: { ru: 'Зеркальный импульс.', de: 'Puls mit Spiegel.', en: 'Mirror pulse.' },
    }),
  },
  {
    id: 'slot-pulse-2',
    speaker: 'guide',
    ru: 'Импульс Приманка',
    de: 'Puls Köder',
    en: 'Pulse Decoy',
    ...(forRecording && {
      spoken: { ru: 'Импульс с приманкой.', de: 'Puls mit Köder.', en: 'Decoy pulse.' },
    }),
  },
  {
    id: 'slot-cell-0',
    speaker: 'guide',
    ru: 'Накопитель Нет',
    de: 'Speicher Keiner',
    en: 'Bank None',
    ...(forRecording && {
      spoken: { ru: 'Без накопителя.', de: 'Kein Speicher.', en: 'No bank installed.' },
    }),
  },
  {
    id: 'slot-cell-1',
    speaker: 'guide',
    ru: 'Накопитель Дубль',
    de: 'Speicher Doppel',
    en: 'Bank Replay',
    ...(forRecording && {
      spoken: { ru: 'Накопитель «Дубль».', de: 'Doppelspeicher.', en: 'Replay bank.' },
    }),
  },
  {
    id: 'slot-cell-2',
    speaker: 'guide',
    ru: 'Накопитель Фаза',
    de: 'Speicher Phase',
    en: 'Bank Phase',
    ...(forRecording && {
      spoken: { ru: 'Накопитель «Фаза».', de: 'Phasenspeicher.', en: 'Phase bank.' },
    }),
  },
  {
    id: 'upgrade-engine-1',
    speaker: 'guide',
    ru: 'Мотор улучшен до первого уровня. На счету',
    de: 'Der Motor ist jetzt auf Stufe 1. Guthaben',
    en: 'Engine upgraded to level 1. Balance',
    ...(forRecording && {
      spoken: {
        ru: 'Мотор улучшен до первого уровня. На счету,',
        de: 'Der Motor ist jetzt auf Stufe eins. Guthaben,',
        en: 'Engine upgraded to level one. Balance,',
      },
    }),
  },
  {
    id: 'upgrade-engine-2',
    speaker: 'guide',
    ru: 'Мотор улучшен до второго уровня. На счету',
    de: 'Der Motor ist jetzt auf Stufe 2. Guthaben',
    en: 'Engine upgraded to level 2. Balance',
    ...(forRecording && {
      spoken: {
        ru: 'Мотор улучшен до второго уровня. На счету,',
        de: 'Der Motor ist jetzt auf Stufe zwei. Guthaben,',
        en: 'Engine upgraded to level two. Balance,',
      },
    }),
  },
  {
    id: 'upgrade-engine-3',
    speaker: 'guide',
    ru: 'Мотор улучшен до третьего уровня. На счету',
    de: 'Der Motor ist jetzt auf Stufe 3. Guthaben',
    en: 'Engine upgraded to level 3. Balance',
    ...(forRecording && {
      spoken: {
        ru: 'Мотор улучшен до третьего уровня. На счету,',
        de: 'Der Motor ist jetzt auf Stufe drei. Guthaben,',
        en: 'Engine upgraded to level three. Balance,',
      },
    }),
  },
  {
    id: 'upgrade-pulse-1',
    speaker: 'guide',
    ru: 'Импульс улучшен до первого уровня. На счету',
    de: 'Der Puls ist jetzt auf Stufe 1. Guthaben',
    en: 'Pulse upgraded to level 1. Balance',
    ...(forRecording && {
      spoken: {
        ru: 'Импульс улучшен до первого уровня. На счету,',
        de: 'Der Puls ist jetzt auf Stufe eins. Guthaben,',
        en: 'Pulse upgraded to level one. Balance,',
      },
    }),
  },
  {
    id: 'upgrade-pulse-2',
    speaker: 'guide',
    ru: 'Импульс улучшен до второго уровня. На счету',
    de: 'Der Puls ist jetzt auf Stufe 2. Guthaben',
    en: 'Pulse upgraded to level 2. Balance',
    ...(forRecording && {
      spoken: {
        ru: 'Импульс улучшен до второго уровня. На счету,',
        de: 'Der Puls ist jetzt auf Stufe zwei. Guthaben,',
        en: 'Pulse upgraded to level two. Balance,',
      },
    }),
  },
  {
    id: 'upgrade-pulse-3',
    speaker: 'guide',
    ru: 'Импульс улучшен до третьего уровня. На счету',
    de: 'Der Puls ist jetzt auf Stufe 3. Guthaben',
    en: 'Pulse upgraded to level 3. Balance',
    ...(forRecording && {
      spoken: {
        ru: 'Импульс улучшен до третьего уровня. На счету,',
        de: 'Der Puls ist jetzt auf Stufe drei. Guthaben,',
        en: 'Pulse upgraded to level three. Balance,',
      },
    }),
  },
  {
    id: 'upgrade-chassis-1',
    speaker: 'guide',
    ru: 'Вы улучшили каркас до первого уровня. На счету',
    de: 'Der Rahmen ist jetzt auf Stufe 1. Guthaben',
    en: 'Frame upgraded to level 1. Balance',
    ...(forRecording && {
      spoken: {
        ru: 'Вы улучшили каркас до первого уровня. На счету,',
        de: 'Der Rahmen ist jetzt auf Stufe eins. Guthaben,',
        en: 'Frame upgraded to level one! Balance,',
      },
    }),
  },
  {
    id: 'upgrade-chassis-2',
    speaker: 'guide',
    ru: 'Вы улучшили каркас до второго уровня. На счету',
    de: 'Der Rahmen ist jetzt auf Stufe 2. Guthaben',
    en: 'Frame upgraded to level 2. Balance',
    ...(forRecording && {
      spoken: {
        ru: 'Вы улучшили каркас до второго уровня. На счету,',
        de: 'Der Rahmen ist jetzt auf Stufe zwei. Guthaben,',
        en: 'Frame upgraded to level two. Balance,',
      },
    }),
  },
  {
    id: 'upgrade-chassis-3',
    speaker: 'guide',
    ru: 'Вы улучшили каркас до третьего уровня. На счету',
    de: 'Der Rahmen ist jetzt auf Stufe 3. Guthaben',
    en: 'Frame upgraded to level 3. Balance',
    ...(forRecording && {
      spoken: {
        ru: 'Вы улучшили каркас до третьего уровня. На счету,',
        de: 'Der Rahmen ist jetzt auf Stufe drei. Guthaben,',
        en: 'Frame upgraded to level three. Balance,',
      },
    }),
  },
] as const
